import React from 'react';
import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, staticFile} from 'remotion';
import {HudTopBar} from './components/HudTopBar';
import {StageOverlays} from './components/StageOverlays';
import {SubtitleBar} from './components/SubtitleBar';
import {TitlePlaque} from './components/TitlePlaque';
import {RefineryScene} from './three/RefineryScene';

export type OilRefineryProps = {
  readonly headlineAccent: string;
  readonly anchorSubtext: string;
  readonly showSubtitles: boolean;
  readonly voVolume: number;
  readonly sfxVolume: number;
  readonly isCoverStill?: boolean;
};

const PIXEL_WIDTH = 270;
const PIXEL_HEIGHT = 480;

export const OilRefineryVideo: React.FC<OilRefineryProps> = ({
  headlineAccent,
  anchorSubtext,
  showSubtitles,
  voVolume,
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
          <RefineryScene />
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

      {/* HOOK & FINALE HAZARD-STRIPE TITLE PLAQUES */}
      <TitlePlaque
        headlineAccent={headlineAccent}
        anchorSubtext={anchorSubtext}
        isCoverStill={isCoverStill}
      />

      {/* NUMBERED STAGE QUESTIONS, LEADER-LINE CALLOUTS & TAKEAWAY STRIPS */}
      {!isCoverStill && <StageOverlays />}

      {/* OPTIONAL SYNCED ENGLISH VO SUBTITLES */}
      {!isCoverStill && showSubtitles && <SubtitleBar />}

      {/* AUTHORED TIMELINE AUDIO TRACKS (EDITABLE IN REMOTION STUDIO) */}
      {!isCoverStill && (
        <>
          <Audio
            name="Mechanical & Synth Soundscape"
            src={staticFile('audio/sfx-soundscape.wav')}
            volume={sfxVolume}
          />
          <Audio
            name="VO 1 - Hook"
            from={4}
            src={staticFile('audio/vo-1.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 2 - Hard Brake Cutaway"
            from={130}
            src={staticFile('audio/vo-2.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 3 - Stage 1 Crude Intake"
            from={231}
            src={staticFile('audio/vo-3.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 4 - Stage 2 400C Furnace"
            from={390}
            src={staticFile('audio/vo-4.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 5 - Stage 3 Bubble-Cap Trays"
            from={558}
            src={staticFile('audio/vo-5.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 6 - Stage 4 Five Fuels Out"
            from={750}
            src={staticFile('audio/vo-6.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 7 - All Together Ramp-Up"
            from={930}
            src={staticFile('audio/vo-7.wav')}
            volume={voVolume}
          />
          <Audio
            name="VO 8 - Real Speed Finale & CTA"
            from={1053}
            src={staticFile('audio/vo-8.wav')}
            volume={voVolume}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
