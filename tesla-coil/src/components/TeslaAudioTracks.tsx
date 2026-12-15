import React from 'react';
import { Audio, Sequence, interpolate, staticFile } from 'remotion';
import { TOTAL_FRAMES } from '../data/timeline3d';

export type AudioMixProps = {
  readonly voVolume?: number;
  readonly bgmVolume?: number;
  readonly sfxVolume?: number;
};

type VoCue = {
  readonly id: string;
  readonly name: string;
  readonly file: string;
  readonly from: number;
  readonly durationInFrames: number;
  readonly playbackRate: number;
};

const VO_CUES: readonly VoCue[] = [
  {
    id: 'vo-1',
    name: 'VO 1 — Hook (What If Tesla Worked Today?)',
    file: 'audio/vo-1.wav',
    from: 0,
    durationInFrames: 60,
    playbackRate: 1.42,
  },
  {
    id: 'vo-2',
    name: 'VO 2 — Beat 1: The Idea (Wireless Grid)',
    file: 'audio/vo-2.wav',
    from: 62,
    durationInFrames: 88,
    playbackRate: 1.2,
  },
  {
    id: 'vo-3',
    name: 'VO 3 — Beat 2: Problem (99% Lost)',
    file: 'audio/vo-3.wav',
    from: 152,
    durationInFrames: 148,
    playbackRate: 1.22,
  },
  {
    id: 'vo-4',
    name: 'VO 4 — Beat 3: Improvement (12M V Boost)',
    file: 'audio/vo-4.wav',
    from: 302,
    durationInFrames: 148,
    playbackRate: 1.36,
  },
  {
    id: 'vo-5',
    name: 'VO 5 — Beat 4: New Problem (Tech Fries)',
    file: 'audio/vo-5.wav',
    from: 452,
    durationInFrames: 148,
    playbackRate: 1.17,
  },
  {
    id: 'vo-6',
    name: 'VO 6 — Beat 5A: Breakthrough (Shrink It)',
    file: 'audio/vo-6.wav',
    from: 602,
    durationInFrames: 118,
    playbackRate: 1.05,
  },
  {
    id: 'vo-7',
    name: 'VO 7 — Beat 5B: Macro Link (Zero Lightning)',
    file: 'audio/vo-7.wav',
    from: 721,
    durationInFrames: 59,
    playbackRate: 1.42,
  },
  {
    id: 'vo-8',
    name: 'VO 8 — Beat 6A: All Together (Chargers & Wi-Fi)',
    file: 'audio/vo-8.wav',
    from: 782,
    durationInFrames: 118,
    playbackRate: 1.2,
  },
  {
    id: 'vo-9',
    name: 'VO 9 — Beat 6B: Payoff & CTA',
    file: 'audio/vo-9.wav',
    from: 904,
    durationInFrames: 116,
    playbackRate: 1.0,
  },
];

export const TeslaAudioTracks: React.FC<AudioMixProps> = ({
  voVolume = 1.0,
  bgmVolume = 0.24,
  sfxVolume = 0.4,
}) => {
  return (
    <>
      {/* BGM — Synthwave Science Documentary Track with smooth fade-in/out */}
      {bgmVolume > 0 ? (
        <Sequence
          name="BGM — Synthwave Science Documentary Track"
          from={0}
          durationInFrames={TOTAL_FRAMES}
        >
          <Audio
            src={staticFile('Synthwave Science Documentary Track.mp3')}
            endAt={TOTAL_FRAMES}
            volume={(f) => {
              const fadeIn = interpolate(f, [0, 10], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const fadeOut = interpolate(
                f,
                [TOTAL_FRAMES - 42, TOTAL_FRAMES],
                [1, 0],
                {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                },
              );
              return bgmVolume * fadeIn * fadeOut;
            }}
          />
        </Sequence>
      ) : null}

      {/* SFX — Frame-Locked Tesla Plasma, Tape Brake, Spark Gap, EMI & Ramp Ticks */}
      {sfxVolume > 0 ? (
        <Sequence
          name="SFX — Plasma, Hard Brake, Spark Gap, EMI & Ramp"
          from={0}
          durationInFrames={TOTAL_FRAMES}
        >
          <Audio src={staticFile('audio/sfx-cues.wav')} volume={sfxVolume} />
        </Sequence>
      ) : null}

      {/* 9 Frame-Locked Voiceover Clips */}
      {voVolume > 0
        ? VO_CUES.map((cue) => (
            <Sequence
              key={cue.id}
              name={cue.name}
              from={cue.from}
              durationInFrames={cue.durationInFrames}
            >
              <Audio
                src={staticFile(cue.file)}
                playbackRate={cue.playbackRate}
                volume={voVolume}
              />
            </Sequence>
          ))
        : null}
    </>
  );
};
