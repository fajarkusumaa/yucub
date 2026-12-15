import React from 'react';
import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, staticFile} from 'remotion';
import {HudTopBar} from './components/HudTopBar';
import {StageOverlays} from './components/StageOverlays';
import {SubtitleBar} from './components/SubtitleBar';
import {TitlePlaque} from './components/TitlePlaque';
import {GoldMineScene} from './three/GoldMineScene';

export type GoldMineVideoProps = {
  readonly headlineTop: string;
  readonly headlineAccent: string;
  readonly anchorSubtext: string;
  readonly showSubtitles: boolean;
  readonly enableSfx: boolean;
  readonly sfxVolume: number;
  readonly enableVoiceover?: boolean;
  readonly voVolume?: number;
  readonly enableBgm?: boolean;
  readonly bgmVolume?: number;
  readonly isCoverStill?: boolean;
};

const PIXEL_WIDTH = 270;
const PIXEL_HEIGHT = 480;

export const GoldMineVideo: React.FC<GoldMineVideoProps> = ({
  headlineTop,
  headlineAccent,
  anchorSubtext,
  showSubtitles,
  enableSfx,
  sfxVolume,
  enableVoiceover = false,
  voVolume = 1,
  enableBgm = false,
  bgmVolume = 0.24,
  isCoverStill = false,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0b1020',
        overflow: 'hidden',
      }}
    >
      {/* 1/4-RES THREE.JS PIXEL-DITHERED 3D GEOLOGICAL WORLD UPSCALED 4X NEAREST-NEIGHBOR */}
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
          <GoldMineScene />
        </ThreeCanvas>
      </div>

      {/* SUBTLE EDGE VIGNETTE FOR DEPTH & TEXT CONTRAST */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 52%, rgba(0,0,0,0) 56%, rgba(6,9,18,0.42) 100%)',
          pointerEvents: 'none',
          zIndex: 10,
        }}
      />

      {/* PERMANENT TOP MINING ENGINEERING HUD */}
      <HudTopBar />

      {/* SCENE 1 HAZARD-STRIPE TITLE PLAQUE & SCENE 8 ACHIEVEMENT CARD */}
      <TitlePlaque
        headlineTop={headlineTop}
        headlineAccent={headlineAccent}
        anchorSubtext={anchorSubtext}
        isCoverStill={isCoverStill}
      />

      {/* STAGE BANNERS, LEADER-LINE CALLOUTS & TAKEAWAY STRIPS */}
      {!isCoverStill && <StageOverlays />}

      {/* VO GUIDE SUBTITLES (OUTPUT 2 SCRIPT) */}
      {!isCoverStill && showSubtitles && <SubtitleBar />}

      {/* AUTHORED TIMELINE AUDIO TRACKS */}
      {!isCoverStill && enableSfx && (
        <Audio
          name="SFX - Mining Excavation, Collapse, Trucks, Spiral & Victory Chime"
          src={staticFile('audio/sfx-cues.wav')}
          volume={sfxVolume}
        />
      )}
      {!isCoverStill && enableBgm && (
        <Audio
          name="BGM - Retro Synthwave Engineering Documentary"
          src={staticFile('audio/bgm-60s.mp3')}
          volume={bgmVolume}
        />
      )}
      {!isCoverStill && enableVoiceover && (
        <>
          <Audio name="VO 1 - Simple Idea" from={4} src={staticFile('audio/vo-1.wav')} volume={voVolume} />
          <Audio name="VO 2 - Cliff Collapse" from={154} src={staticFile('audio/vo-2.wav')} volume={voVolume} />
          <Audio name="VO 3 - Stepped Benches" from={394} src={staticFile('audio/vo-3.wav')} volume={voVolume} />
          <Audio name="VO 4 - Steep Ramp Problem" from={664} src={staticFile('audio/vo-4.wav')} volume={voVolume} />
          <Audio name="VO 5 - Spiral Breakthrough" from={994} src={staticFile('audio/vo-5.wav')} volume={voVolume} />
          <Audio name="VO 6 - Berm & Drainage" from={1324} src={staticFile('audio/vo-6.wav')} volume={voVolume} />
          <Audio name="VO 7 - Conclusion" from={1564} src={staticFile('audio/vo-7.wav')} volume={voVolume} />
          <Audio name="VO 8 - Achievement" from={1684} src={staticFile('audio/vo-8.wav')} volume={voVolume} />
        </>
      )}
    </AbsoluteFill>
  );
};
