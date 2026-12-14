#!/usr/bin/env python3
"""
1. Splits the 1-take AI Studio VO WAV into 8 natural-paced clips (vo-1.wav .. vo-8.wav)
   locked to the 53.0s (1590 frames @ 30fps) UnderwaterTunnel timeline.
2. Trims Upbeat Engineering Documentary Background Music.mp3 to 53.0s (bgm-53s.mp3).
3. Synthesizes a 53.0s stereo frame-locked ocean + construction SFX track (sfx-cues.wav):
   - Subtle ocean wave ambience
   - Heavy concrete snap/crack impact at Scene 2 impact (frame 218 = 7.27s)
   - Dredger cutter rumble during Scene 3 (frames 385..570)
   - Rushing seawater splash/flood bubbles during Scene 4 (frames 570..748)
   - Steel bulkhead clunk & ballast water fill during Scene 5 (frames 748..1040)
   - Watertight gasket seal lock & barrier lift during Scene 6 (frames 1040..1290)
   - Crisp pixel UI callout pings
   - Celebratory chime chord at Scene 8 (frame 1480 = 49.33s)
"""
import math
import random
import struct
import subprocess
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"

RAW_VO = AUDIO_DIR / "Generated Audio December 14, 2026 - 2_48PM.wav"
RAW_BGM = AUDIO_DIR / "Upbeat Engineering Documentary Background Music.mp3"

# (filename, start_sec, end_sec, max_dur_sec) matching 1590-frame timeline:
# Scene 1:   0..150  (vo from 3,    window 4.90s)
# Scene 2: 150..385  (vo from 154,  window 7.70s)
# Scene 3: 385..570  (vo from 389,  window 6.03s)
# Scene 4: 570..748  (vo from 574,  window 5.80s)
# Scene 5: 748..1040 (vo from 752,  window 9.60s)
# Scene 6: 1040..1290(vo from 1044, window 8.20s)
# Scene 7: 1290..1480(vo from 1294, window 6.20s)
# Scene 8: 1480..1590(vo from 1484, window 3.53s)
VO_SLICES = [
    ("vo-1.wav", 0.00, 5.70, 4.78),
    ("vo-2.wav", 6.08, 15.05, 7.55),
    ("vo-3.wav", 15.22, 22.12, 5.90),
    ("vo-4.wav", 22.68, 29.26, 5.65),
    ("vo-5.wav", 30.00, 39.66, 9.45),
    ("vo-6.wav", 40.02, 48.62, 8.05),
    ("vo-7.wav", 49.08, 55.92, 6.08),
    ("vo-8.wav", 56.22, 58.97, 3.20),
]

CALLOUT_FRAMES = [175, 224, 412, 470, 594, 646, 772, 878, 956, 1068, 1148]

SAMPLE_RATE = 44100
DURATION_SEC = 53.0
TOTAL_SAMPLES = int(SAMPLE_RATE * DURATION_SEC)


def ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    )
    return float(out.strip())


def split_and_fit_vo() -> None:
    print("Splitting & fitting 8 natural-paced VO clips...")
    for fname, t0, t1, max_dur in VO_SLICES:
        out_path = AUDIO_DIR / fname
        tmp_slice = AUDIO_DIR / f".tmp_{fname}"
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-i", str(RAW_VO),
                "-af",
                f"atrim=start={t0:.3f}:end={t1:.3f},asetpts=PTS-STARTPTS,"
                "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB,"
                "areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse",
                "-ar", "24000", "-ac", "1",
                str(tmp_slice),
            ],
            check=True,
        )
        dur = ffprobe_duration(tmp_slice)
        if dur > max_dur:
            tempo = min(1.22, (dur / max_dur) * 1.015)
            af = f"atempo={tempo:.3f},loudnorm=I=-16:TP=-1.5:LRA=11"
        else:
            af = "loudnorm=I=-16:TP=-1.5:LRA=11"
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-i", str(tmp_slice),
                "-af", af,
                "-ar", "24000", "-ac", "1",
                str(out_path),
            ],
            check=True,
        )
        tmp_slice.unlink()
        final_dur = ffprobe_duration(out_path)
        print(f"  -> {fname}: raw={dur:.2f}s => fitted={final_dur:.2f}s (max {max_dur:.2f}s)")


def prepare_bgm() -> None:
    out_bgm = AUDIO_DIR / "bgm-53s.mp3"
    print(f"Preparing 53.0s BGM track -> {out_bgm.name}")
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-ss", "1.0", "-t", "53.0",
            "-i", str(RAW_BGM),
            "-af", "afade=t=in:st=0:d=0.4,afade=t=out:st=51.0:d=2.0,loudnorm=I=-22:TP=-2:LRA=11",
            "-b:a", "192k",
            str(out_bgm),
        ],
        check=True,
    )
    print(f"  -> {out_bgm.name}: {ffprobe_duration(out_bgm):.2f}s")


def generate_sfx_cues() -> None:
    out_path = AUDIO_DIR / "sfx-cues.wav"
    print(f"Synthesizing ocean & engineering SFX cues -> {out_path.name}")
    rng = random.Random(2026)

    pings = [(f / 30.0, 520.0 + (i % 4) * 115.0, 0.14) for i, f in enumerate(CALLOUT_FRAMES)]
    buf = bytearray(TOTAL_SAMPLES * 4)
    lp_noise = 0.0
    phase_dredge = 0.0

    for i in range(TOTAL_SAMPLES):
        t = i / SAMPLE_RATE
        raw_n = rng.uniform(-1.0, 1.0)
        lp_noise = lp_noise + 0.045 * (raw_n - lp_noise)

        # 1. Gentle ocean wave ambience + stronger water rush in Scene 4 (19.0s..24.9s)
        wave_mod = 0.55 + 0.45 * math.sin(2.0 * math.pi * 0.28 * t)
        flood_boost = 0.24 if (19.0 <= t < 24.9) else 0.05
        ocean_sig = lp_noise * (flood_boost * wave_mod)

        # 2. Concrete crack / snap impact at t = 7.27s (frame 218)
        crack_sig = 0.0
        if 7.27 <= t < 8.15:
            dt = t - 7.27
            thud = math.sin(2.0 * math.pi * (120.0 * math.exp(-5.0 * dt)) * dt) * math.exp(-7.0 * dt) * 0.52
            crunch = raw_n * math.exp(-24.0 * dt) * 0.42
            crack_sig = thud + crunch

        # 3. Dredger cutter rumble during Scene 3 (12.83s..19.0s)
        dredge_sig = 0.0
        if 12.83 <= t < 19.0:
            phase_dredge += (2.0 * math.pi * 68.0) / SAMPLE_RATE
            chug = 0.55 + 0.45 * math.sin(2.0 * math.pi * 9.0 * t)
            dredge_sig = math.tanh(1.5 * math.sin(phase_dredge)) * chug * 0.11

        # 4. Bulkhead hydraulic seal clunk at t = 26.8s (frame 804) & Gasket lock at t = 36.7s (frame 1101)
        clunk_sig = 0.0
        for ct in (26.8, 36.7):
            dt = t - ct
            if 0.0 <= dt < 0.28:
                clunk_sig += math.sin(2.0 * math.pi * (165.0 * math.exp(-7.0 * dt)) * dt) * math.exp(-12.0 * dt) * 0.42

        # 5. Pixel UI callout pings
        ping_sig = 0.0
        for pt, pf, pamp in pings:
            dt = t - pt
            if 0.0 <= dt < 0.14:
                env = math.exp(-24.0 * dt)
                f_now = pf if dt < 0.04 else pf * 1.25
                sq = 1.0 if math.sin(2.0 * math.pi * f_now * dt) >= 0 else -1.0
                ping_sig += sq * env * pamp

        # 6. Celebratory major-chord chime at Scene 8 (t = 49.33s, frame 1480)
        chime_sig = 0.0
        if 49.33 <= t < 51.6:
            dt = t - 49.33
            # C5 - E5 - G5 - C6 bright arpeggiated bell chime
            for idx, freq in enumerate((523.25, 659.25, 783.99, 1046.50)):
                nt = dt - idx * 0.08
                if nt >= 0.0:
                    chime_sig += math.sin(2.0 * math.pi * freq * nt) * math.exp(-2.8 * nt) * 0.18

        mix_l = ocean_sig * 1.05 + crack_sig + dredge_sig + clunk_sig + ping_sig * 0.85 + chime_sig
        mix_r = ocean_sig * 0.95 + crack_sig + dredge_sig + clunk_sig + ping_sig * 1.05 + chime_sig

        s_l = max(-32767, min(32767, int(math.tanh(mix_l) * 29000)))
        s_r = max(-32767, min(32767, int(math.tanh(mix_r) * 29000)))
        struct.pack_into("<hh", buf, i * 4, s_l, s_r)

    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(buf)
    print(f"  -> {out_path.name}: {DURATION_SEC:.1f}s ready!")


if __name__ == "__main__":
    split_and_fit_vo()
    prepare_bgm()
    generate_sfx_cues()
    print("All underwater-tunnel audio tracks ready!")
