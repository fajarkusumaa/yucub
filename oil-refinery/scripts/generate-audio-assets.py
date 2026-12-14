#!/usr/bin/env python3
"""
Generates:
1. Procedural 38.0s stereo mechanical + retro-synth soundscape (public/audio/sfx-soundscape.wav)
   locked frame-accurately to the 30fps Remotion timeline milestones.
2. Fallback offline English VO clips via macOS `say` + `ffmpeg` ONLY if Gemini TTS WAVs
   do not exist yet, so Remotion Studio works immediately out of the box.
"""
import json
import math
import os
import random
import struct
import subprocess
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

SAMPLE_RATE = 44100
DURATION_SEC = 38.0
TOTAL_SAMPLES = int(SAMPLE_RATE * DURATION_SEC)

VO_LINES = [
    ("vo-1.wav", "How does an oil refinery turn black crude into five fuels, at two hundred fifty-six liters a second?"),
    ("vo-2.wav", "Let's brake a thousand times slower, and slice open the steel."),
    ("vo-3.wav", "Crude oil is a tangled mix of molecules. A heavy pump drives it straight toward the furnace."),
    ("vo-4.wav", "Inside a four-hundred-degree furnace, roaring burners superheat the pipe, flashing dark liquid into boiling vapor."),
    ("vo-5.wav", "That vapor rises up a cooling tower. Bubble-cap trays trap heavy liquids low, while lighter vapors climb higher."),
    ("vo-6.wav", "Each height taps off a fuel: asphalt at the bottom, diesel, jet fuel, gasoline, and gas out the top."),
    ("vo-7.wav", "Now put it all together, and ramp back up to full speed!"),
    ("vo-8.wav", "Two hundred fifty-six liters every second. Follow for more!"),
]

CALLOUT_PING_TIMES = [
    242 / 30.0, 295 / 30.0,
    404 / 30.0, 452 / 30.0,
    572 / 30.0, 622 / 30.0, 675 / 30.0,
    762 / 30.0, 790 / 30.0, 818 / 30.0, 846 / 30.0, 874 / 30.0,
]

RAMP_STEP_TIMES = [
    (924 + i * 21) / 30.0 for i in range(6)
] + [1050 / 30.0]


def generate_soundscape(out_path: Path) -> None:
    print(f"Synthesizing mechanical soundscape -> {out_path}")
    rng = random.Random(42)
    phase_motor = 0.0
    phase_sub = 0.0
    noise_lp = 0.0

    # Precompute ping table (time, freq_hz)
    pings = []
    for idx, pt in enumerate(CALLOUT_PING_TIMES):
        base_freq = 520.0 + (idx % 5) * 110.0
        pings.append((pt, base_freq, 0.14))
    for idx, rt in enumerate(RAMP_STEP_TIMES):
        pings.append((rt, 330.0 * (1.18 ** idx), 0.18))

    buf = bytearray(TOTAL_SAMPLES * 4)  # 16-bit stereo

    for i in range(TOTAL_SAMPLES):
        t = i / SAMPLE_RATE

        # Determine machine speed ratio (0..1) following timeline.ts
        if t < 4.2:
            spd = 1.0
        elif t < 4.866:
            k = (t - 4.2) / 0.666
            spd = 1.0 * (1.0 - k) + 0.08 * k
        elif t < 12.8:
            spd = 0.08
        elif t < 18.4:
            spd = 0.11
        elif t < 24.8:
            spd = 0.15
        elif t < 30.8:
            spd = 0.20
        elif t < 35.0:
            k = (t - 30.8) / 4.2
            step_k = math.floor(k * 6.0) / 6.0
            spd = 0.22 + (step_k ** 1.4) * 0.78
        else:
            spd = 1.0

        # 1. Mechanical turbine / pump pulse
        motor_freq = 42.0 + 78.0 * spd
        phase_motor += (2.0 * math.pi * motor_freq) / SAMPLE_RATE
        chug_rate = 2.5 + 13.5 * spd
        chug_env = 0.55 + 0.45 * math.sin(2.0 * math.pi * chug_rate * t)
        motor_sig = math.tanh(1.6 * math.sin(phase_motor)) * chug_env * (0.14 + 0.14 * spd)

        # 2. Subtle retro pixel-synth bass arpeggio (120 BPM = 2 Hz quarter, 8 Hz 16th)
        notes = [55.0, 55.0, 65.41, 73.42, 82.41, 73.42, 65.41, 49.0]
        step_idx = int(t * 4.0) % len(notes)
        note_freq = notes[step_idx] * (1.0 if (t < 4.2 or t >= 30.8) else 0.5)
        phase_sub += (2.0 * math.pi * note_freq) / SAMPLE_RATE
        gate = 1.0 - ((t * 4.0) % 1.0) * 0.65
        # Soft triangle/square hybrid
        sq = 1.0 if math.sin(phase_sub) >= 0 else -1.0
        synth_sig = (0.65 * math.sin(phase_sub) + 0.35 * sq) * gate * 0.11

        # 3. Filtered noise: steam / furnace fire roar (louder in Stage 2 furnace & Real Speed)
        raw_noise = rng.uniform(-1.0, 1.0)
        alpha = 0.18 if (12.8 <= t < 18.4 or t < 4.2 or t >= 35.0) else 0.06
        noise_lp = noise_lp + alpha * (raw_noise - noise_lp)
        fire_boost = 0.16 if (12.8 <= t < 18.4) else (0.12 if (t < 4.2 or t >= 35.0) else 0.04)
        steam_sig = noise_lp * fire_boost

        # 4. Hard-brake metallic impact & downsweep at t = 4.2s
        brake_sig = 0.0
        if 4.2 <= t < 4.95:
            dt = t - 4.2
            sweep_f = 420.0 * math.exp(-3.4 * dt)
            brake_sig = math.sin(2.0 * math.pi * sweep_f * dt) * math.exp(-4.0 * dt) * 0.38

        # 5. UI / Callout & Ramp-up pixel pings
        ping_sig = 0.0
        for pt, pf, pamp in pings:
            dt = t - pt
            if 0.0 <= dt < 0.16:
                env = math.exp(-22.0 * dt)
                # 2-tone chiptune blip
                f_now = pf if dt < 0.045 else pf * 1.25
                ping_sig += (1.0 if math.sin(2.0 * math.pi * f_now * dt) >= 0 else -1.0) * env * pamp

        mix_l = motor_sig + synth_sig + steam_sig * 1.05 + brake_sig + ping_sig * 0.9
        mix_r = motor_sig * 0.95 + synth_sig + steam_sig * 0.95 + brake_sig + ping_sig * 1.1

        # Soft clip
        s_l = max(-32767, min(32767, int(math.tanh(mix_l) * 28000)))
        s_r = max(-32767, min(32767, int(math.tanh(mix_r) * 28000)))
        struct.pack_into("<hh", buf, i * 4, s_l, s_r)

    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(buf)


def generate_fallback_vo_if_needed() -> None:
    meta_path = AUDIO_DIR / "vo-source.json"
    if meta_path.exists():
        try:
            meta = json.loads(meta_path.read_text())
            if meta.get("provider") == "gemini-3.8-flash-tts" and all((AUDIO_DIR / f).exists() for f, _ in VO_LINES):
                print("Gemini 3.8 TTS clips already present; skipping fallback VO generation.")
                return
        except Exception:
            pass

    print("Generating temporary offline English preview VO clips (macOS `say` + `ffmpeg`)...")
    for filename, text in VO_LINES:
        out_wav = AUDIO_DIR / filename
        with tempfile.NamedTemporaryFile(suffix=".aiff", delete=False) as tmp:
            tmp_aiff = tmp.name
        try:
            subprocess.run(
                ["say", "-v", "Daniel", "-r", "192", "-o", tmp_aiff, text],
                check=True,
            )
            subprocess.run(
                [
                    "ffmpeg", "-y", "-loglevel", "error",
                    "-i", tmp_aiff,
                    "-ar", "24000", "-ac", "1",
                    str(out_wav),
                ],
                check=True,
            )
            print(f"  -> {out_wav.name}")
        finally:
            if os.path.exists(tmp_aiff):
                os.remove(tmp_aiff)

    meta_path.write_text(
        json.dumps(
            {
                "provider": "macos-say-preview",
                "note": "Temporary offline preview VO. Set GEMINI_API_KEY in oil-refinery/.env and run `npm run generate:vo` to replace with Gemini 3.8 Flash TTS.",
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    generate_soundscape(AUDIO_DIR / "sfx-soundscape.wav")
    generate_fallback_vo_if_needed()
    print("Audio assets ready!")
