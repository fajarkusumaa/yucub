import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const AUDIO_OUT_DIR = path.join(PUBLIC_DIR, 'audio');

const RAW_VO = path.join(
  PUBLIC_DIR,
  'Generated Audio December 15, 2026 - 1_46AM.wav',
);

fs.mkdirSync(AUDIO_OUT_DIR, { recursive: true });

// Exact 9-sentence boundaries verified from silence analysis + listening
// [filename, startSec, endSec, maxWindowSec]
const VO_SLICES = [
  ['vo-1.wav', 0.0, 2.95, 1.92], // Scene 1 (0..60, 2.0s)
  ['vo-2.wav', 3.45, 7.38, 2.86], // Scene 2 (60..150, 3.0s)
  ['vo-3.wav', 7.66, 13.95, 4.82], // Scene 3 (150..300, 5.0s)
  ['vo-4.wav', 14.44, 21.24, 4.82], // Scene 4 (300..450, 5.0s)
  ['vo-5.wav', 21.64, 27.6, 4.82], // Scene 5 (450..600, 5.0s)
  ['vo-6.wav', 28.18, 32.48, 3.82], // Scene 6 (600..720, 4.0s)
  ['vo-7.wav', 33.02, 35.98, 1.92], // Scene 7 (720..780, 2.0s)
  ['vo-8.wav', 36.42, 41.32, 3.82], // Scene 8 (780..900, 4.0s)
  ['vo-9.wav', 41.7, 45.38, 3.65], // Scene 9 (900..1020, 4.0s)
];

function readMonoWav(filePath) {
  const b = fs.readFileSync(filePath);
  const channels = b.readUInt16LE(22);
  const sampleRate = b.readUInt32LE(24);
  let off = 12;
  while (off < b.length) {
    const id = b.toString('ascii', off, off + 4);
    const sz = b.readUInt32LE(off + 4);
    if (id === 'data') {
      const totalFrames = sz / (channels * 2);
      const samples = new Float32Array(totalFrames);
      for (let i = 0; i < totalFrames; i++) {
        samples[i] = b.readInt16LE(off + 8 + i * channels * 2) / 32768;
      }
      return { sampleRate, samples };
    }
    off += 8 + sz;
  }
  throw new Error('WAV data chunk not found');
}

function writeMonoWav(filePath, sampleRate, samples) {
  const dataSize = samples.length * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-0.98, Math.min(0.98, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

function splitAndNormalizeVo() {
  console.log('1) Splitting, trimming silence & normalizing 9 VO clips...');
  const { sampleRate, samples } = readMonoWav(RAW_VO);
  const results = [];

  for (const [fname, t0, t1, maxWindow] of VO_SLICES) {
    const iStart = Math.max(0, Math.floor(t0 * sampleRate));
    const iEnd = Math.min(samples.length, Math.floor(t1 * sampleRate));
    let raw = samples.subarray(iStart, iEnd);

    // Trim leading & trailing silence (threshold 0.012 with 15ms safety pad)
    const pad = Math.floor(sampleRate * 0.015);
    let first = 0;
    while (first < raw.length && Math.abs(raw[first]) < 0.014) first++;
    let last = raw.length - 1;
    while (last > first && Math.abs(raw[last]) < 0.014) last--;

    first = Math.max(0, first - pad);
    last = Math.min(raw.length - 1, last + pad);
    const sliced = raw.subarray(first, last + 1);

    // Gently compact long internal silences (> 0.20s -> 0.14s) so voice stays natural
    const winSz = Math.floor(sampleRate * 0.02);
    const maxSilentWins = 7; // 0.14s
    const keptChunks = [];
    let silentRun = 0;
    for (let pos = 0; pos < sliced.length; pos += winSz) {
      const end = Math.min(sliced.length, pos + winSz);
      let sSq = 0;
      for (let j = pos; j < end; j++) sSq += sliced[j] * sliced[j];
      const wRms = Math.sqrt(sSq / Math.max(1, end - pos));
      if (wRms < 0.011) {
        silentRun++;
        if (silentRun <= maxSilentWins) {
          keptChunks.push(sliced.subarray(pos, end));
        }
      } else {
        silentRun = 0;
        keptChunks.push(sliced.subarray(pos, end));
      }
    }
    const totalLen = keptChunks.reduce((acc, c) => acc + c.length, 0);
    const trimmed = new Float32Array(totalLen);
    let cursor = 0;
    for (const c of keptChunks) {
      trimmed.set(c, cursor);
      cursor += c.length;
    }

    // RMS loudness normalization to ~-15 dBFS with soft peak safety limiter
    let sumSq = 0;
    let peak = 0;
    for (let i = 0; i < trimmed.length; i++) {
      const v = trimmed[i];
      sumSq += v * v;
      if (Math.abs(v) > peak) peak = Math.abs(v);
    }
    const rms = Math.sqrt(sumSq / Math.max(1, trimmed.length));
    const targetRms = 0.178; // ~-15 dBFS
    const gain = Math.min(targetRms / Math.max(0.001, rms), 0.92 / Math.max(0.001, peak));

    // Apply gain + 8ms micro fade-in/out to prevent clicks
    const fadeLen = Math.floor(sampleRate * 0.008);
    for (let i = 0; i < trimmed.length; i++) {
      let env = 1;
      if (i < fadeLen) env = i / fadeLen;
      else if (i > trimmed.length - fadeLen) env = (trimmed.length - i) / fadeLen;
      trimmed[i] = trimmed[i] * gain * env;
    }

    const outPath = path.join(AUDIO_OUT_DIR, fname);
    writeMonoWav(outPath, sampleRate, trimmed);

    const dur = trimmed.length / sampleRate;
    const playbackRate =
      dur > maxWindow ? Number(Math.min(1.42, (dur / maxWindow) * 1.01).toFixed(3)) : 1.0;

    results.push({ fname, dur: Number(dur.toFixed(2)), maxWindow, playbackRate });
    console.log(
      `   -> ${fname}: dur=${dur.toFixed(2)}s | window=${maxWindow.toFixed(2)}s | playbackRate=${playbackRate}x`,
    );
  }
  return results;
}

function synthesizeSfx() {
  console.log('2) Synthesizing 34.0s frame-locked SFX track -> sfx-cues.wav');
  const SR = 44100;
  const DURATION = 34.0;
  const N = Math.floor(SR * DURATION);
  const L = new Float32Array(N);
  const R = new Float32Array(N);

  let seed = 133742;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  const add = (i, l, r = l) => {
    if (i >= 0 && i < N) {
      L[i] += l;
      R[i] += r;
    }
  };

  // A) Real-speed Tesla plasma crackle + 120Hz electric hum (Scene 1 & Scene 9)
  const addTeslaArcBed = (tStart, tEnd, gain) => {
    const i0 = Math.floor(tStart * SR);
    const i1 = Math.min(N, Math.floor(tEnd * SR));
    for (let i = i0; i < i1; i++) {
      const t = (i - i0) / SR;
      const env = Math.min(1, t / 0.08) * Math.min(1, (tEnd - tStart - t) / 0.12);
      const hum =
        Math.sin(2 * Math.PI * 120 * t) * 0.24 +
        Math.sin(2 * Math.PI * 240 * t) * 0.12;
      const crackleGate = Math.sin(2 * Math.PI * 19 * t) > 0.3 ? 1 : 0.25;
      const snap = rand() * (Math.abs(rand()) > 0.88 ? 0.82 : 0.12) * crackleGate;
      const v = (hum + snap) * env * gain;
      add(i, v * 0.95, v * 1.05);
    }
  };
  addTeslaArcBed(0.0, 2.02, 0.28);
  addTeslaArcBed(30.0, 33.95, 0.26);

  // B) Hard-brake tape downshift + sub-bass drop at frame 60 (2.00s)
  {
    const i0 = Math.floor(2.0 * SR);
    const dur = 0.62;
    let phase = 0;
    for (let k = 0; k < Math.floor(dur * SR); k++) {
      const t = k / SR;
      const p = t / dur;
      const freq = 420 * Math.pow(0.11, p);
      phase += (2 * Math.PI * freq) / SR;
      const env = Math.exp(-t * 4.5);
      const sub = Math.sin(2 * Math.PI * (72 - p * 34) * t) * Math.exp(-t * 3.8);
      const v = (Math.sin(phase) * 0.45 + sub * 0.7) * env * 0.62;
      add(i0 + k, v, v);
    }
  }

  // C) Scene 3 Problem: hollow fading sonar wave at 5.0s, 6.6s, 8.2s
  for (const t0 of [5.0, 6.6, 8.2]) {
    const i0 = Math.floor(t0 * SR);
    const dur = 0.75;
    for (let k = 0; k < Math.floor(dur * SR); k++) {
      const t = k / SR;
      const f = 320 - t * 140;
      const env = Math.sin(Math.min(1, t / 0.04) * Math.PI * 0.5) * Math.exp(-t * 4.2);
      const v = Math.sin(2 * Math.PI * f * t) * env * 0.22;
      add(i0 + k, v, v * 0.9);
    }
  }

  // D) Scene 4 Improvement: stretched slow-mo spark-gap snaps + rising resonant whine (10..15s)
  for (let s = 0; s < 9; s++) {
    const t0 = 10.1 + s * 0.52;
    const i0 = Math.floor(t0 * SR);
    for (let k = 0; k < Math.floor(0.14 * SR); k++) {
      const t = k / SR;
      const env = Math.exp(-t * 32);
      const v = (rand() * 0.6 + Math.sin(2 * Math.PI * 1450 * t) * 0.42) * env * 0.32;
      add(i0 + k, v, v * 0.85);
    }
  }
  {
    const i0 = Math.floor(10.0 * SR);
    const dur = 5.0;
    let ph = 0;
    for (let k = 0; k < Math.floor(dur * SR); k++) {
      const t = k / SR;
      const f = 140 + (t / dur) * 520;
      ph += (2 * Math.PI * f) / SR;
      const env = Math.min(1, t / 0.5) * Math.min(1, (dur - t) / 0.2);
      const v = Math.sin(ph) * env * 0.12;
      add(i0 + k, v, v);
    }
  }

  // E) Scene 5 New Problem: EMI glitch short-circuit zaps (15..20s)
  for (const t0 of [15.05, 16.3, 17.5, 18.85]) {
    const i0 = Math.floor(t0 * SR);
    for (let k = 0; k < Math.floor(0.24 * SR); k++) {
      const t = k / SR;
      const env = Math.exp(-t * 14);
      const buzz = Math.sign(Math.sin(2 * Math.PI * (220 + t * 900) * t)) * 0.35;
      const v = (rand() * 0.5 + buzz) * env * 0.34;
      add(i0 + k, v * 1.1, v * 0.85);
    }
  }

  // F) Scene 6 Breakthrough chime (20s) & Scene 7 Macro lock chime (24s)
  const addChime = (t0, freqs, gain) => {
    const i0 = Math.floor(t0 * SR);
    const dur = 0.85;
    for (let k = 0; k < Math.floor(dur * SR); k++) {
      const t = k / SR;
      const env = Math.min(1, t / 0.015) * Math.exp(-t * 4.2);
      let s = 0;
      for (const f of freqs) s += Math.sin(2 * Math.PI * f * t);
      const v = (s / freqs.length) * env * gain;
      add(i0 + k, v, v);
    }
  };
  addChime(20.0, [523.25, 659.25, 783.99, 1046.5], 0.34);
  addChime(24.0, [659.25, 987.77, 1318.5], 0.28);

  // G) Scene 8 All Together: 6 escalating power-of-2 speed-ramp ticks (frames 780..880)
  for (let step = 0; step < 6; step++) {
    const t0 = (780 + step * 20) / 30;
    const i0 = Math.floor(t0 * SR);
    const pitch = 520 * Math.pow(1.14, step);
    for (let k = 0; k < Math.floor(0.11 * SR); k++) {
      const t = k / SR;
      const env = Math.exp(-t * 30);
      const v = Math.sin(2 * Math.PI * pitch * t) * env * 0.34;
      add(i0 + k, v, v);
    }
  }

  // H) Scene 9 Payoff Impact Hit at 30.0s
  {
    const i0 = Math.floor(30.0 * SR);
    for (let k = 0; k < Math.floor(0.5 * SR); k++) {
      const t = k / SR;
      const env = Math.exp(-t * 7);
      const v =
        (Math.sin(2 * Math.PI * (95 - t * 55) * t) * 0.85 + rand() * 0.25 * Math.exp(-t * 20)) *
        env *
        0.58;
      add(i0 + k, v, v);
    }
  }

  // Write stereo 16-bit PCM WAV
  const dataSize = N * 4;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < N; i++) {
    const l = Math.max(-0.98, Math.min(0.98, L[i]));
    const r = Math.max(-0.98, Math.min(0.98, R[i]));
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
  }

  const outSfx = path.join(AUDIO_OUT_DIR, 'sfx-cues.wav');
  fs.writeFileSync(outSfx, buf);
  console.log(`   -> sfx-cues.wav (${DURATION.toFixed(1)}s stereo 44.1kHz)`);
}

splitAndNormalizeVo();
synthesizeSfx();
console.log('Done! All VO & SFX tracks ready in public/audio/');
