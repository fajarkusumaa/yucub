#!/usr/bin/env python3
"""
Synthesizes a 60.0-second stereo frame-locked SFX track (public/audio/sfx-cues.wav)
synchronized to the 1800-frame @ 30fps GoldMineStory timeline.
"""
import math
import random
import struct
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
OUT_WAV = AUDIO_DIR / "sfx-cues.wav"

SAMPLE_RATE = 44100
DURATION_SEC = 60.0
TOTAL_SAMPLES = int(SAMPLE_RATE * DURATION_SEC)

CALLOUT_FRAMES = [16, 62, 164, 196, 278, 422, 520, 702, 778, 1048, 1130, 1382, 1445]


def add_tone(buf_l, buf_r, start_s, dur_s, freq0, freq1, amp, pan=0.0):
    i0 = max(0, int(start_s * SAMPLE_RATE))
    i1 = min(TOTAL_SAMPLES, int((start_s + dur_s) * SAMPLE_RATE))
    n = max(1, i1 - i0)
    gl = math.cos((pan + 1.0) * math.pi * 0.25)
    gr = math.sin((pan + 1.0) * math.pi * 0.25)
    phase = 0.0
    for idx in range(i0, i1):
        u = (idx - i0) / n
        env = math.sin(min(1.0, u * 12.0) * math.pi * 0.5) * ((1.0 - u) ** 1.45)
        f = freq0 + (freq1 - freq0) * u
        phase += 2.0 * math.pi * f / SAMPLE_RATE
        val = math.sin(phase) * amp * env
        buf_l[idx] += val * gl
        buf_r[idx] += val * gr


def add_noise_burst(buf_l, buf_r, start_s, dur_s, amp, lp_alpha=0.18, pan=0.0, seed=1):
    rng = random.Random(seed)
    i0 = max(0, int(start_s * SAMPLE_RATE))
    i1 = min(TOTAL_SAMPLES, int((start_s + dur_s) * SAMPLE_RATE))
    n = max(1, i1 - i0)
    gl = math.cos((pan + 1.0) * math.pi * 0.25)
    gr = math.sin((pan + 1.0) * math.pi * 0.25)
    filt = 0.0
    for idx in range(i0, i1):
        u = (idx - i0) / n
        env = math.sin(min(1.0, u * 16.0) * math.pi * 0.5) * ((1.0 - u) ** 1.2)
        raw = rng.uniform(-1.0, 1.0)
        filt = filt + lp_alpha * (raw - filt)
        val = filt * amp * env
        buf_l[idx] += val * gl
        buf_r[idx] += val * gr


def main() -> None:
    buf_l = [0.0] * TOTAL_SAMPLES
    buf_r = [0.0] * TOTAL_SAMPLES

    # 1. Subtle warm desert air ambience across entire 60s
    add_noise_burst(buf_l, buf_r, 0.0, 59.5, amp=0.04, lp_alpha=0.025, pan=0.0, seed=11)

    # 2. Scene 1 (0..5s): Crisp excavation slice pulses (frames 56..126) + gold shimmer
    for idx in range(5):
        t = (56 + idx * 12) / 30.0
        add_noise_burst(buf_l, buf_r, t, 0.35, amp=0.22, lp_alpha=0.12, pan=-0.1 + idx * 0.05, seed=100 + idx)
        add_tone(buf_l, buf_r, t, 0.22, 220 - idx * 18, 120 - idx * 8, amp=0.14)
    add_tone(buf_l, buf_r, 3.8, 0.45, 987.7, 1318.5, amp=0.09, pan=0.15)

    # 3. Scene 2 (5..13s): Rock fracture cracks (frames 196..234) + heavy landslide rumble (224..315)
    for k in range(6):
        t = (196 + k * 6) / 30.0
        add_noise_burst(buf_l, buf_r, t, 0.14, amp=0.42, lp_alpha=0.45, pan=(-0.4 if k % 2 == 0 else 0.4), seed=200 + k)
        add_tone(buf_l, buf_r, t, 0.12, 160, 55, amp=0.22)
    # Deep landslide rumble + boulder impacts
    add_noise_burst(buf_l, buf_r, 7.45, 3.2, amp=0.52, lp_alpha=0.06, pan=0.0, seed=299)
    for b in range(10):
        t = 7.6 + b * 0.24
        add_noise_burst(buf_l, buf_r, t, 0.28, amp=0.36, lp_alpha=0.16, pan=-0.45 + (b % 5) * 0.22, seed=310 + b)
        add_tone(buf_l, buf_r, t, 0.25, 110, 38, amp=0.26)

    # 4. Scene 3 (13..22s): Stepped bench architectural carving clicks + caught boulder taps
    for tier in range(5):
        t = (392 + tier * 14) / 30.0
        add_tone(buf_l, buf_r, t, 0.18, 280 + tier * 55, 340 + tier * 65, amp=0.15)
        add_noise_burst(buf_l, buf_r, t, 0.2, amp=0.14, lp_alpha=0.22, seed=400 + tier)
    for cb in [534, 542, 550, 560, 566]:
        t = cb / 30.0
        add_noise_burst(buf_l, buf_r, t, 0.12, amp=0.26, lp_alpha=0.28, pan=0.25, seed=cb)
        add_tone(buf_l, buf_r, t, 0.1, 180, 95, amp=0.16)

    # 5. Scene 4 (22..33s): Heavy diesel truck strain rumble + metallic brake overheat hiss
    add_tone(buf_l, buf_r, 22.8, 9.4, 72.0, 56.0, amp=0.18, pan=-0.2)
    add_tone(buf_l, buf_r, 23.0, 9.0, 108.0, 84.0, amp=0.11, pan=-0.15)
    add_noise_burst(buf_l, buf_r, 25.5, 6.2, amp=0.16, lp_alpha=0.08, pan=-0.2, seed=501)
    # High metallic brake heat whine/hiss on downhill truck
    add_tone(buf_l, buf_r, 25.8, 5.2, 1650.0, 1480.0, amp=0.055, pan=0.25)
    add_noise_burst(buf_l, buf_r, 26.0, 4.8, amp=0.11, lp_alpha=0.65, pan=0.25, seed=502)

    # 6. Scene 5 (33..44s): Ascending spiral unspool retro-synth arpeggio clicks (frames 1024..1212)
    scale_hz = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3, 784.0, 880.0, 1046.5]
    for step in range(18):
        t = (1026 + step * 10) / 30.0
        f = scale_hz[min(len(scale_hz) - 1, step // 2)] * (1.0 + 0.04 * (step % 2))
        add_tone(buf_l, buf_r, t, 0.22, f, f * 1.06, amp=0.12, pan=math.sin(step * 0.7) * 0.45)

    # 7. Scene 6 (44..52s): Smooth cruising truck hum + gentle water drainage shimmer
    add_tone(buf_l, buf_r, 44.2, 7.6, 86.0, 88.0, amp=0.09, pan=-0.1)
    add_noise_burst(buf_l, buf_r, 47.8, 4.0, amp=0.13, lp_alpha=0.52, pan=0.35, seed=601)
    for d in range(8):
        t = 48.0 + d * 0.44
        add_tone(buf_l, buf_r, t, 0.14, 1180 + (d % 3) * 140, 840, amp=0.045, pan=0.35)

    # 8. Scene 7 (52..56s): Warm synthesis harmonic pad swell
    for f in [261.6, 329.6, 392.0, 523.3]:
        add_tone(buf_l, buf_r, 52.1, 3.6, f, f, amp=0.075)

    # 9. Scene 8 (56..60s): Playful retro video-game achievement fanfare chord!
    fanfare = [
        (56.05, 523.25, 0.22),
        (56.18, 659.25, 0.24),
        (56.31, 783.99, 0.28),
        (56.45, 1046.50, 1.45),
        (56.45, 523.25, 1.35),
        (56.45, 783.99, 1.35),
    ]
    for t, f, d in fanfare:
        add_tone(buf_l, buf_r, t, d, f, f * 1.003, amp=0.16)

    # 10. Crisp pixel UI pings on callout pop-ins
    for cf in CALLOUT_FRAMES:
        t = cf / 30.0
        add_tone(buf_l, buf_r, t, 0.09, 880.0, 1320.0, amp=0.095)

    # Soft limiter & 16-bit PCM WAV export
    with wave.open(str(OUT_WAV), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for i in range(TOTAL_SAMPLES):
            l = math.tanh(buf_l[i] * 0.9)
            r = math.tanh(buf_r[i] * 0.9)
            frames.extend(struct.pack("<hh", int(l * 30000), int(r * 30000)))
        wf.writeframes(frames)

    print(f"Synthesized {DURATION_SEC:.1f}s stereo SFX track -> {OUT_WAV}")


if __name__ == "__main__":
    main()
