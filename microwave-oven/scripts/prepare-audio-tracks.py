#!/usr/bin/env python3
"""
1. Splits the 1-take AI Studio VO WAV into 8 clean clips (vo-1.wav .. vo-8.wav)
   and gently fits each clip to its exact Remotion scene window.
2. Trims the AI Studio BGM MP3 into a clean 42.0s track (bgm-42s.mp3) with smooth fade-in/out.
3. Synthesizes a 42.0s stereo frame-locked SFX cue track (sfx-cues.wav):
   - 1945 radar 60Hz hum
   - Crisp popcorn POP! POP! POP! locked to frames 182..240
   - Time-brake downshift at frame 285 (9.5s)
   - Pixel callout UI pings
   - Dipole friction pulse & speed ramp pings
   - Classic microwave oven DING! at frame 1134 (37.8s)
"""
import math
import random
import struct
import subprocess
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"

RAW_VO = AUDIO_DIR / "Generated Audio December 14, 2026 - 2_07PM.wav"
RAW_BGM = AUDIO_DIR / "Retro Synthwave Science Documentary Music.mp3"

# (filename, start_sec, end_sec, max_dur_sec)
VO_SLICES = [
    ("vo-1.wav", 0.00, 5.82, 4.45),    # Beat 1: frames 4..144 (4.67s window)
    ("vo-2.wav", 6.26, 12.70, 4.35),   # Beat 2: frames 148..285 (4.57s window)
    ("vo-3.wav", 13.35, 16.65, 2.95),  # Beat 3: frames 290..384 (3.13s window)
    ("vo-4.wav", 17.22, 24.25, 5.75),  # Beat 4: frames 390..570 (6.00s window)
    ("vo-5.wav", 24.54, 31.02, 5.55),  # Beat 5: frames 576..750 (5.80s window)
    ("vo-6.wav", 31.40, 38.45, 6.55),  # Beat 6: frames 756..960 (6.80s window)
    ("vo-7.wav", 39.10, 45.42, 5.35),  # Beat 7: frames 966..1134 (5.60s window)
    ("vo-8.wav", 46.04, 51.18, 3.85),  # Beat 8: frames 1138..1260 (4.07s window)
]

POPCORN_FRAMES = [182, 189, 196, 202, 208, 214, 220, 226, 233, 240]
CALLOUT_FRAMES = [158, 196, 404, 452, 500, 590, 642, 774, 834, 980, 1018, 1054]
RAMP_FRAMES = [960 + i * 29 for i in range(6)]

SAMPLE_RATE = 44100
DURATION_SEC = 42.0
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
    print("Splitting & fitting 8 VO clips from AI Studio recording...")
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
            tempo = min(1.42, (dur / max_dur) * 1.02)
            subprocess.run(
                [
                    "ffmpeg", "-y", "-loglevel", "error",
                    "-i", str(tmp_slice),
                    "-af", f"atempo={tempo:.3f},loudnorm=I=-16:TP=-1.5:LRA=11",
                    "-ar", "24000", "-ac", "1",
                    str(out_path),
                ],
                check=True,
            )
            tmp_slice.unlink()
        else:
            subprocess.run(
                [
                    "ffmpeg", "-y", "-loglevel", "error",
                    "-i", str(tmp_slice),
                    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                    "-ar", "24000", "-ac", "1",
                    str(out_path),
                ],
                check=True,
            )
            tmp_slice.unlink()
        final_dur = ffprobe_duration(out_path)
        print(f"  -> {fname}: raw={dur:.2f}s => fitted={final_dur:.2f}s (max {max_dur:.2f}s)")


def prepare_bgm() -> None:
    out_bgm = AUDIO_DIR / "bgm-42s.mp3"
    print(f"Preparing 42.0s BGM track -> {out_bgm.name}")
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-ss", "4.0", "-t", "42.0",
            "-i", str(RAW_BGM),
            "-af", "afade=t=in:st=0:d=0.4,afade=t=out:st=40.3:d=1.7,loudnorm=I=-22:TP=-2:LRA=11",
            "-b:a", "192k",
            str(out_bgm),
        ],
        check=True,
    )
    print(f"  -> {out_bgm.name}: {ffprobe_duration(out_bgm):.2f}s")


def generate_sfx_cues() -> None:
    out_path = AUDIO_DIR / "sfx-cues.wav"
    print(f"Synthesizing frame-locked SFX cues -> {out_path.name}")
    rng = random.Random(1945)

    pop_times = [f / 30.0 for f in POPCORN_FRAMES]
    pings = [(f / 30.0, 560.0 + (i % 4) * 120.0, 0.16) for i, f in enumerate(CALLOUT_FRAMES)]
    for i, f in enumerate(RAMP_FRAMES):
        pings.append((f / 30.0, 360.0 * (1.18 ** i), 0.19))

    buf = bytearray(TOTAL_SAMPLES * 4)
    phase_hum = 0.0
    phase_heat = 0.0

    for i in range(TOTAL_SAMPLES):
        t = i / SAMPLE_RATE

        # 1. Subtle 1945 Radar Magnetron 60Hz/120Hz electrical hum (Acts 1, 2, 4, 7)
        hum_gain = 0.07 if (t < 9.5 or (12.8 <= t < 19.0) or (32.0 <= t < 37.8)) else 0.02
        phase_hum += (2.0 * math.pi * 60.0) / SAMPLE_RATE
        hum_sig = (0.7 * math.sin(phase_hum) + 0.3 * math.sin(phase_hum * 2.0)) * hum_gain

        # 2. Popcorn POP! POP! POP! bursts at exact kernel pop frames
        pop_sig = 0.0
        for pt in pop_times:
            dt = t - pt
            if 0.0 <= dt < 0.085:
                # Crisp percussive pop: rapid pitch drop + filtered snap
                snap = rng.uniform(-1.0, 1.0) * math.exp(-75.0 * dt) * 0.42
                thump = math.sin(2.0 * math.pi * (520.0 * math.exp(-26.0 * dt)) * dt) * math.exp(-42.0 * dt) * 0.48
                pop_sig += snap + thump

        # 3. Hard-Brake Time-Slow Downshift at t = 9.50s (frame 285)
        brake_sig = 0.0
        if 9.50 <= t < 10.45:
            dt = t - 9.50
            f_sw = 460.0 * math.exp(-3.1 * dt)
            brake_sig = math.sin(2.0 * math.pi * f_sw * dt) * math.exp(-3.4 * dt) * 0.42

        # 4. High-frequency Dipole Friction Heat Vibrato Pulse (25.0s .. 32.0s)
        heat_sig = 0.0
        if 25.0 <= t < 32.0:
            k = (t - 25.0) / 7.0
            f_heat = 180.0 + 240.0 * k
            phase_heat += (2.0 * math.pi * f_heat) / SAMPLE_RATE
            trem = 0.5 + 0.5 * math.sin(2.0 * math.pi * (14.0 + 18.0 * k) * t)
            heat_sig = math.sin(phase_heat) * trem * (0.04 + 0.08 * k)

        # 5. Pixel Callout & Speed-Ramp UI Pings
        ping_sig = 0.0
        for pt, pf, pamp in pings:
            dt = t - pt
            if 0.0 <= dt < 0.14:
                env = math.exp(-24.0 * dt)
                f_now = pf if dt < 0.04 else pf * 1.25
                sq = 1.0 if math.sin(2.0 * math.pi * f_now * dt) >= 0 else -1.0
                ping_sig += sq * env * pamp

        # 6. Classic Microwave Oven Bell "DING!" at t = 37.80s (frame 1134)
        ding_sig = 0.0
        if 37.80 <= t < 39.60:
            dt = t - 37.80
            # Metallic bell harmonics (2120 Hz fundamental + bright overtones)
            bell = (
                0.62 * math.sin(2.0 * math.pi * 2120.0 * dt) * math.exp(-3.0 * dt)
                + 0.28 * math.sin(2.0 * math.pi * 4248.0 * dt) * math.exp(-5.2 * dt)
                + 0.14 * math.sin(2.0 * math.pi * 6380.0 * dt) * math.exp(-8.5 * dt)
            )
            strike = math.sin(2.0 * math.pi * 1100.0 * dt) * math.exp(-90.0 * dt) * 0.25
            ding_sig = (bell + strike) * 0.58

        mix_l = hum_sig + pop_sig * 1.05 + brake_sig + heat_sig + ping_sig * 0.85 + ding_sig
        mix_r = hum_sig + pop_sig * 0.95 + brake_sig + heat_sig + ping_sig * 1.05 + ding_sig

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
    print("All audio tracks processed and synced!")
