import React from 'react';
import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, staticFile} from 'remotion';
import {HudTopBar} from './components/HudTopBar';
import {StageOverlays} from './components/StageOverlays';
import {SubtitleBar} from './components/SubtitleBar';
import {TitlePlaque} from './components/TitlePlaque';
import {UnderwaterTunnelScene} from './three/UnderwaterTunnelScene';

export type UnderwaterTunnelProps = {
  readonly headlineAccent: string;
  readonly anchorSubtext: string;
  readonly showSubtitles: boolean;
  readonly voVolume: number;
  readonly bgmVolume: number;
  readonly sfxVolume: number;
  readonly isCoverStill?: boolean;
};

const PIXEL_WIDTH = 270;
const PIXEL_HEIGHT = 480;

export const UnderwaterTunnelVideo: React.FC<UnderwaterTunnelProps> = ({
  headlineAccent,
  anchorSubtext,
  showSubtitles,
  voVolume,
  bgmVolume,
  sfxVolume,
  isCoverStill = false,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#071426',
        overflow: 'hidden',
      }}
    >
      {/* 1/4-RES THREE.JS PIXEL-DITHERED 3D OCEAN WORLD UPSCALED 4X NEAREST-NEIGHBOR */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: PIXEL_WIDTH,
          height: PIXEL_HEIGHT,
          transformOrigin: 'top left',
          scale: '4',
          imageRendering: 'pixelated',
        }}
      >
        <ThreeCanvas
          width={PIXEL_WIDTH}
          height={PIXEL_HEIGHT}
          dpr={1}
          flat
          gl={{
            antialias: false,
            powerPreference: 'high-performance',
          }}
          style={{
            width: PIXEL_WIDTH,
            height: PIXEL_HEIGHT,
            imageRendering: 'pixelated',
          }}
        >
          <UnderwaterTunnelScene />
        </ThreeCanvas>
      </div>

      {/* SUBTLE EDGE VIGNETTE FOR DEPTH & TEXT CONTRAST */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 52%, rgba(0,0,0,0) 56%, rgba(4,10,22,0.42) 100%)',
          pointerEvents: 'none',
          zIndex: 10,
        }}
      />

      {/* PERMANENT TOP OCEAN ENGINEERING HUD */}
      <HudTopBar />

      {/* HOOK & CELEBRATION HAZARD-STRIPE TITLE PLAQUES */}
      <TitlePlaque
        headlineAccent={headlineAccent}
        anchorSubtext={anchorSubtext}
        isCoverStill={isCoverStill}
      />

      {/* PROBLEM/SOLUTION BANNERS, LEADER-LINE CALLOUTS & TAKEAWAY STRIPS */}
      {!isCoverStill && <StageOverlays />}

      {/* OPTIONAL VO GUIDE SUBTITLES */}
      {!isCoverStill && showSubtitles && <SubtitleBar />}

      {/* AUTHORED TIMELINE AUDIO TRACKS */}
      {!isCoverStill && (
        <>
          <Audio
            name="BGM - Upbeat Engineering Documentary"
            src={staticFile('audio/bgm-53s.mp3')}
            volume={bgmVolume}
          />
          <Audio
            name="SFX - Ocean, Concrete Crack, Dredger & Chime"
            src={staticFile('audio/sfx-cues.wav')}
            volume={sfxVolume}
          />
          <Audio
            name="VO 1 - The Hook"
            from={3}
            src={staticFile('audio/vo-1.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 2 - Problem 1 Uneven Seabed"
            from={154}
            src={staticFile('audio/vo-2.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 3 - Step 1 Dig Seabed Trench"
            from={389}
            src={staticFile('audio/vo-3.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 4 - Problem 2 Seawater Flooding"
            from={574}
            src={staticFile('audio/vo-4.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 5 - The Breakthrough"
            from={752}
            src={staticFile('audio/vo-5.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 6 - Final Solution Watertight Joints"
            from={1044}
            src={staticFile('audio/vo-6.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 7 - Final Conclusion"
            from={1294}
            src={staticFile('audio/vo-7.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 8 - Celebratory Ending"
            from={1484}
            src={staticFile('audio/vo-8.wav')}
            volume={voVolume}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
