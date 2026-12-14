import React from 'react';
import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, staticFile} from 'remotion';
import {HudTopBar} from './components/HudTopBar';
import {StageOverlays} from './components/StageOverlays';
import {SubtitleBar} from './components/SubtitleBar';
import {TitlePlaque} from './components/TitlePlaque';
import {MicrowaveStoryScene} from './three/MicrowaveStoryScene';

export type MicrowaveStoryProps = {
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

export const MicrowaveStoryVideo: React.FC<MicrowaveStoryProps> = ({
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
        backgroundColor: '#090d1a',
        overflow: 'hidden',
      }}
    >
      {/* 1/4-RES THREE.JS PIXEL-DITHERED 3D WORLD UPSCALED 4X NEAREST-NEIGHBOR */}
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
          <MicrowaveStoryScene />
        </ThreeCanvas>
      </div>

      {/* SUBTLE EDGE VIGNETTE FOR DEPTH & TEXT CONTRAST */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 52%, rgba(0,0,0,0) 56%, rgba(5,8,18,0.42) 100%)',
          pointerEvents: 'none',
          zIndex: 10,
        }}
      />

      {/* PERMANENT TOP HUD */}
      <HudTopBar />

      {/* HOOK & FINALE HAZARD-STRIPE STORY PLAQUES */}
      <TitlePlaque
        headlineAccent={headlineAccent}
        anchorSubtext={anchorSubtext}
        isCoverStill={isCoverStill}
      />

      {/* STORY ACT BANNERS, LEADER-LINE CALLOUTS & TAKEAWAY STRIPS */}
      {!isCoverStill && <StageOverlays />}

      {/* OPTIONAL VO GUIDE SUBTITLES (TOGGLEABLE IN STUDIO PROPS) */}
      {!isCoverStill && showSubtitles && <SubtitleBar />}

      {/* AUTHORED TIMELINE AUDIO TRACKS (EDITABLE IN REMOTION STUDIO) */}
      {!isCoverStill && (
        <>
          <Audio
            name="BGM - Retro Synthwave Documentary"
            src={staticFile('audio/bgm-42s.mp3')}
            volume={bgmVolume}
          />
          <Audio
            name="SFX - Radar, Popcorn, Brake & Microwave Ding"
            src={staticFile('audio/sfx-cues.wav')}
            volume={sfxVolume}
          />
          <Audio
            name="VO 1 - 1945 Melted Candy Hook"
            from={4}
            src={staticFile('audio/vo-1.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 2 - Popcorn Experiment"
            from={148}
            src={staticFile('audio/vo-2.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 3 - Time Brake Cutaway"
            from={290}
            src={staticFile('audio/vo-3.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 4 - Stage 1 Inside Magnetron"
            from={390}
            src={staticFile('audio/vo-4.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 5 - Stage 2 Dry Cloth vs Water"
            from={576}
            src={staticFile('audio/vo-5.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 6 - Stage 3 2.45B Flips Friction Heat"
            from={756}
            src={staticFile('audio/vo-6.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 7 - Stage 4 Metal Box Invention"
            from={966}
            src={staticFile('audio/vo-7.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 8 - Billion Kitchens Finale & CTA"
            from={1138}
            src={staticFile('audio/vo-8.wav')}
            volume={voVolume}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
