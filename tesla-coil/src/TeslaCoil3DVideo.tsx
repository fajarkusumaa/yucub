import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { BottomExplainerCard } from './components/BottomExplainerCard';
import { CalloutOverlay } from './components/CalloutOverlay';
import { HudTopBar } from './components/HudTopBar';
import {
  TeslaAudioTracks,
  type AudioMixProps,
} from './components/TeslaAudioTracks';
import { TitleBanner } from './components/TitleBanner';
import { TeslaCoilScene } from './three/TeslaCoilScene';

export type TeslaCoil3DProps = AudioMixProps & {
  readonly showHud?: boolean;
  readonly showCallouts?: boolean;
};

const PIXEL_WIDTH = 270;
const PIXEL_HEIGHT = 480;

export const TeslaCoil3DVideo: React.FC<TeslaCoil3DProps> = ({
  showHud = true,
  showCallouts = true,
  voVolume = 1.0,
  bgmVolume = 0.24,
  sfxVolume = 0.4,
}) => {
  const frame = useCurrentFrame();

  // Crisp transition flashes at Hard Brake (f=60), Breakthrough (f=600), and Real-Speed Snap (f=900)
  const brakeFlash = interpolate(frame, [58, 61, 70], [0, 0.55, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const breakthroughFlash = interpolate(frame, [598, 602, 612], [0, 0.42, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const payoffFlash = interpolate(frame, [898, 902, 912], [0, 0.6, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle EMI glitch scanlines during Scene 5 bursts
  const isEmiGlitch =
    frame >= 468 && frame < 592 && Math.sin(frame * 1.9) > 0.72;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0B1B2E',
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
          <TeslaCoilScene />
        </ThreeCanvas>
      </div>

      {/* EMI SCANLINE FLICKER OVERLAY (SCENE 5 NEW PROBLEM) */}
      {isEmiGlitch ? (
        <AbsoluteFill
          style={{
            background:
              'repeating-linear-gradient(0deg, rgba(239,68,55,0.32) 0px, rgba(239,68,55,0.32) 4px, transparent 4px, transparent 14px)',
            opacity: 0.35,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            zIndex: 12,
          }}
        />
      ) : null}

      {/* TRANSITION IMPACT FLASHES */}
      {brakeFlash > 0.01 ? (
        <AbsoluteFill
          style={{
            backgroundColor: '#38BDF8',
            opacity: brakeFlash,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            zIndex: 15,
          }}
        />
      ) : null}
      {breakthroughFlash > 0.01 ? (
        <AbsoluteFill
          style={{
            backgroundColor: '#2DD4BF',
            opacity: breakthroughFlash,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            zIndex: 15,
          }}
        />
      ) : null}
      {payoffFlash > 0.01 ? (
        <AbsoluteFill
          style={{
            backgroundColor: '#FDE68A',
            opacity: payoffFlash,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            zIndex: 15,
          }}
        />
      ) : null}

      {/* REF_2 DYNAMIC UI LAYER */}
      {showHud ? <HudTopBar /> : null}
      <TitleBanner />
      {showCallouts ? <CalloutOverlay /> : null}
      <BottomExplainerCard />

      {/* AUDIO TRACKS (VO 1–9 + BGM + SFX) */}
      <TeslaAudioTracks
        voVolume={voVolume}
        bgmVolume={bgmVolume}
        sfxVolume={sfxVolume}
      />
    </AbsoluteFill>
  );
};
