# Episode Plan: "WHAT IF TESLA'S COIL WORKED TODAY?" (9:16 3D Pixel Cutaway + VO + BGM)

- **Series:** Everyday Machines & Extreme Mechanics Deconstructed (6-Step Engineering Drama)
- **Format:** `1080 × 1920` (9:16 vertical), `30 fps`, `34.0s` (`1020 frames`)
- **Visual Pipeline:** Three.js 3D (`270 × 480` internal pixel canvas upscaled `4×` nearest-neighbor) + custom GLSL **Bayer 4×4 Ordered Dithering**, true 3D world-space blueprint floor & walls, inverted-hull dark pixel outlines, and dynamic `ref_2` React/SVG HUD
- **Narrative Arc:** `1. Idea → 2. Problem → 3. Improvement → 4. New Problem → 5. Breakthrough → 6. Result`
- **Anchor Numbers:** `12,000 V` • `200 HZ` • `12 MILLION VOLTS` • `< 1%` → `85% EFFICIENCY`
- **Total VO Length:** `100 words` (~`2.94 words/sec`, ideal 175 WPM YouTube Shorts pacing)

---

## 1. Frame-Accurate English Voiceover Script (`34.0s`)

| # | Time (Frames) | Drama Beat & HUD | English VO Script (Copy-Ready) | Delivery & Pacing Cue |
|---|---|---|---|---|
| **VO 1** | `00:00–00:02` (`0–60`) | **Hook** · `REAL SPEED` · `PEAK 12M V` | *"What if Tesla's giant tower worked today?"* | Punchy, curious, immediate hook — no dead air at `0.0s`. |
| **VO 2** | `00:02–00:05` (`60–150`) | **1. Idea** · `1024X SLOW` · `CHARGE 12,000 V` | *"Freeze time. His idea: beam massive power without cables."* | Crisp pause after *"Freeze time."* synced with the hard-brake flash at frame `60`. |
| **VO 3** | `00:05–00:10` (`150–300`) | **2. Problem** · `512X SLOW` · `RECEIVED < 1%` | *"The problem? Open-air power spreads everywhere—and ninety-nine percent vanishes before reaching one home."* | Slight drop in tone on *"The problem?"*, strong emphasis on *"ninety-nine percent"*. |
| **VO 4** | `00:10–00:15` (`300–450`) | **3. Improvement** · `256X SLOW` · `PULSE 200 HZ` → `12M V` | *"Tesla's fix: a tungsten spark gap and tuned coils—multiplying voltage up to twelve million volts."* | Rising energetic cadence tracking the upward hero camera; land *"twelve million volts"* near frame `415`. |
| **VO 5** | `00:15–00:20` (`450–600`) | **4. New Problem** · `1024X SLOW` · `EMI FIELD OVERLOAD` | *"Turn that on today, and massive fields fry phones, kill Wi-Fi, and create toxic ozone."* | Urgent, snappy staccato rhythm on *"fry phones, kill Wi-Fi, and create toxic ozone"*. |
| **VO 6** | `00:20–00:24` (`600–720`) | **5A. Breakthrough** · `128X SLOW` · `FREQ 150 KHZ` | *"The breakthrough? Shrink that tower to millimeters—keeping magnetic fields safe."* | Bright, relieving shift in tone as chaotic lightning transforms into calm teal rings. |
| **VO 7** | `00:24–00:26` (`720–780`) | **5B. Macro Link** · `64X SLOW` · `EFFICIENCY 85%` | *"Matched coils transfer clean power—zero lightning."* | Short, confident macro beat; emphasize *"zero lightning"*. |
| **VO 8** | `00:26–00:30` (`780–900`) | **6A. All Together** · `64X → 2X SLOW` · `DEVICES BILLIONS` | *"Tesla didn't fail—his resonance now powers phone chargers, EV pads, and Wi-Fi."* | Energetic upward momentum matching the `64X → 2X` speed ramp-up. |
| **VO 9** | `00:30–00:34` (`900–1020`) | **6B. Payoff & Loop** · `REAL SPEED` · `PEAK 12M V` | *"Smarter coils beat giant towers. Follow for more machines deconstructed!"* | Confident payoff + clean CTA, finishing by `33.4s` so `34.0s` loops seamlessly into `0.0s`. |

### Voice Direction (TTS / Human Recording)
- **Style:** Energetic, crisp science-explainer narrator (Veritasium / Cleo Abram / engineering Shorts vibe). Clear articulation, warm midrange, upbeat curiosity, zero robotic monotone.
- **Target Loudness:** `-14 dB` LUFS (peaks at `-1.5 dBTP`), high-pass at `80 Hz`, light presence boost around `3.5 kHz`.

---

## 2. Copy-Ready BGM Prompt (AI Studio / Suno / Music Gen)

```text
Instrumental modern synthwave-meets-industrial science documentary background track, 34 seconds exact duration, 126 BPM, strictly no vocals or lyrics, engineered for a seamless infinite loop and a 6-step engineering drama arc:
- 00:00–00:02 (Hook): Immediate punchy futuristic synth bass hit with crisp snare impact.
- 00:02–00:05 (Idea): Instant tape-brake filter sweep dropping into a deep, clean, curious minimalist electronic pulse.
- 00:05–00:10 (Problem): Dark minor-key tension swell with hollow muted sub-bass, conveying massive energy loss.
- 00:10–00:15 (Improvement): Confident driving analog bassline and ascending resonant synth arpeggio building momentum.
- 00:15–00:20 (New Problem): Sudden gritty glitch-percussion tension spike with tight staccato dark synths and electrical urgency.
- 00:20–00:26 (Breakthrough): Bright, clean harmonic release—crystalline uplifting arpeggios and warm wide pad chords unlocking smoothly.
- 00:26–00:30 (All Together Ramp-Up): Accelerating rhythmic riser with doubling hi-hats and climbing synth arpeggios every half-bar.
- 00:30–00:34 (Real-Speed Payoff & Loop): Triumphant, full-spectrum energetic electronic drop resolving cleanly onto beat 1 for a seamless loop.
Mix notes: Tight warm low-end, spacious stereo width, carved vocal pocket (1.5 kHz–4.5 kHz gently dipped) so voiceover and electric plasma SFX cut through cleanly.
```

---

## 3. SFX & Mixing Cue Sheet (Target Master: `-15 dB` LUFS)

| Frame | Timestamp | SFX Cue | Mix Level Guide |
|---|---|---|---|
| `0` | `00:00.0` | High-voltage Tesla plasma crackle + deep 60Hz hum | VO `1.00` · BGM `0.24` · SFX `0.42` |
| `60` | `00:02.0` | Heavy tape/vinyl brake + sub-bass drop + transformer hum | Hard-brake impact accents cut to Blueprint |
| `150` | `00:05.0` | Hollow sonar/radar wave fading out + power-down fizzle | Subtle tension bed under VO 3 |
| `300` | `00:10.0` | Rhythmic slow-mo metallic spark-gap snaps (`200 Hz` stretched) + rising coil whine | Builds intensity into `12M V` at frame `415` |
| `450` | `00:15.0` | Violent plasma air-tear + digital static glitch + microchip short-circuit pop | Synced to EMI scanline flicker bursts |
| `600` | `00:20.0` | Smooth hydraulic shrink-whoosh + clean harmonic chime + warm magnetic hum | Clean tension release |
| `720` | `00:24.0` | Soft futuristic magnetic pulse + green "charge locked" UI chime | Crisp minimal detail |
| `780` | `00:26.0` | 6 escalating UI ticks synced to `64X → 32X → 16X → 8X → 4X → 2X` + synth riser | Every 20 frames (`780, 800, 820, 840, 860, 880`) |
| `900` | `00:30.0` | Impact hit + full-speed electric crackle tail looping cleanly into frame `0` | Seamless loop handoff |
