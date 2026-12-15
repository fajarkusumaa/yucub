import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  RAMP_SPEED_STEPS,
  STORYBOARD_SCENES,
  type StoryboardScene,
} from './data/storyboard';
import { PIXEL_FONT } from './fonts';

export type TeslaCoilAnimaticProps = {
  readonly animateMotion?: boolean;
  readonly showSpeedRampOverlay?: boolean;
};

const SceneCard: React.FC<{
  readonly scene: StoryboardScene;
  readonly animateMotion: boolean;
  readonly showSpeedRampOverlay: boolean;
}> = ({ scene, animateMotion, showSpeedRampOverlay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = frame / Math.max(1, scene.durationInFrames - 1);

  let scale = 1;
  let translateX = 0;
  let translateY = 0;
  let flashOpacity = 0;
  let flashColor = '#E0F7FF';
  let glitchOpacity = 0;

  if (animateMotion) {
    switch (scene.motionProfile) {
      case 'hook-energy': {
        scale = interpolate(progress, [0, 1], [1.0, 1.022]);
        const hit = Math.sin(frame * 1.4) > 0.82 ? 1 : 0;
        translateX = hit * Math.sin(frame * 9.3) * 3.5;
        translateY = hit * Math.cos(frame * 7.1) * 2.5;
        break;
      }
      case 'hard-brake': {
        const settle = spring({
          frame,
          fps,
          config: { damping: 16, stiffness: 190, mass: 0.8 },
        });
        scale = interpolate(settle, [0, 1], [1.032, 1.0]);
        flashOpacity = interpolate(frame, [0, 9], [0.65, 0], {
          extrapolateRight: 'clamp',
        });
        flashColor = '#38BDF8';
        break;
      }
      case 'problem-pull': {
        scale = interpolate(progress, [0, 1], [1.02, 1.0]);
        flashOpacity = interpolate(frame, [0, 8], [0.22, 0], {
          extrapolateRight: 'clamp',
        });
        flashColor = '#EF4437';
        break;
      }
      case 'upward-boost': {
        scale = interpolate(progress, [0, 1], [1.0, 1.024]);
        translateY = interpolate(progress, [0, 1], [6, -6]);
        break;
      }
      case 'emi-glitch': {
        const burst =
          (frame >= 6 && frame <= 14) ||
          (frame >= 68 && frame <= 75) ||
          (frame >= 112 && frame <= 118);
        scale = interpolate(progress, [0, 1], [1.006, 1.022]);
        translateX = burst ? Math.sin(frame * 17.5) * 6 : 0;
        translateY = burst ? Math.cos(frame * 13.2) * 4 : 0;
        glitchOpacity = burst ? 0.24 : 0;
        flashOpacity = interpolate(frame, [0, 7], [0.35, 0], {
          extrapolateRight: 'clamp',
        });
        flashColor = '#EF4437';
        break;
      }
      case 'breakthrough-calm': {
        const settle = spring({
          frame,
          fps,
          config: { damping: 18, stiffness: 120 },
        });
        scale = interpolate(settle, [0, 1], [1.024, 1.004]);
        flashOpacity = interpolate(frame, [0, 10], [0.4, 0], {
          extrapolateRight: 'clamp',
        });
        flashColor = '#2DD4BF';
        break;
      }
      case 'macro-push': {
        scale = interpolate(progress, [0, 1], [1.0, 1.022]);
        break;
      }
      case 'speed-ramp': {
        const stepLength = scene.durationInFrames / RAMP_SPEED_STEPS.length;
        const stepLocal = frame % stepLength;
        const pulse = interpolate(stepLocal, [0, 6], [0.018, 0], {
          extrapolateRight: 'clamp',
        });
        scale = 1.002 + pulse;
        flashOpacity = interpolate(stepLocal, [0, 5], [0.18, 0], {
          extrapolateRight: 'clamp',
        });
        flashColor = '#38BDF8';
        break;
      }
      case 'payoff-loop': {
        // Settle cleanly back to scale 1.000 in final 18 frames so frame 1019 loops seamlessly into frame 0
        scale = interpolate(progress, [0, 0.2, 0.85, 1], [1.025, 1.01, 1.0, 1.0]);
        flashOpacity = interpolate(frame, [0, 10], [0.65, 0], {
          extrapolateRight: 'clamp',
        });
        flashColor = '#FDE68A';
        break;
      }
    }
  }

  const rampStepIndex = Math.min(
    RAMP_SPEED_STEPS.length - 1,
    Math.floor((frame / scene.durationInFrames) * RAMP_SPEED_STEPS.length),
  );
  const activeRampSpeed = RAMP_SPEED_STEPS[rampStepIndex];

  return (
    <AbsoluteFill style={{ backgroundColor: '#0B1B2E', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          transform: `translate(${translateX}px, ${translateY}px) scale(${scale})`,
          transformOrigin: '50% 50%',
        }}
      >
        <Img
          src={staticFile(scene.imagePath)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </AbsoluteFill>

      {/* Dynamic live speed-ramp pill stepping 64X -> 2X SLOW during Scene 8 */}
      {scene.motionProfile === 'speed-ramp' && showSpeedRampOverlay ? (
        <div
          style={{
            position: 'absolute',
            top: 44,
            left: 42,
            width: 238,
            height: 68,
            backgroundColor: '#38BDF8',
            border: '5px solid #09131F',
            borderRadius: 10,
            boxShadow: '0 4px 0 #09131F',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: PIXEL_FONT,
            fontWeight: 700,
            fontSize: 29,
            letterSpacing: '0.02em',
            color: '#09131F',
          }}
        >
          {activeRampSpeed}
        </div>
      ) : null}

      {/* EMI scanline flicker overlay on Scene 5 */}
      {glitchOpacity > 0 ? (
        <AbsoluteFill
          style={{
            background:
              'repeating-linear-gradient(0deg, rgba(239,68,55,0.35) 0px, rgba(239,68,55,0.35) 4px, transparent 4px, transparent 14px)',
            opacity: glitchOpacity,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* Cut / energy impact flash */}
      {flashOpacity > 0.005 ? (
        <AbsoluteFill
          style={{
            backgroundColor: flashColor,
            opacity: flashOpacity,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const TeslaCoilAnimatic: React.FC<TeslaCoilAnimaticProps> = ({
  animateMotion = true,
  showSpeedRampOverlay = true,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0B1B2E' }}>
      {STORYBOARD_SCENES.map((scene) => (
        <Sequence
          key={scene.id}
          name={`${scene.index}. ${scene.beatLabel} (${scene.timeRange})`}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
        >
          <SceneCard
            scene={scene}
            animateMotion={animateMotion}
            showSpeedRampOverlay={showSpeedRampOverlay}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
