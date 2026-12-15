import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { SCENES_3D } from '../data/timeline3d';
import { UI_FONT } from '../fonts';

export const BottomExplainerCard: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = SCENES_3D.find(
    (s) => frame >= s.startFrame && frame < s.endFrame,
  );
  if (!scene) return null;

  const localFrame = frame - scene.startFrame;
  const enter = interpolate(localFrame, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 48,
        left: 48,
        right: 48,
        zIndex: 30,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: enter,
        transform: `translateY(${(1 - enter) * 18}px)`,
      }}
    >
      {/* Overlapping Bright Red Micro-Headline Tab */}
      <div
        style={{
          backgroundColor: '#E53935',
          border: '4px solid #09131F',
          borderRadius: 6,
          padding: '7px 26px',
          marginBottom: -10,
          zIndex: 2,
          boxShadow: '0 4px 0 rgba(9, 19, 31, 0.65)',
          fontFamily: UI_FONT,
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: '0.04em',
          color: '#FFFFFF',
          textAlign: 'center',
          whiteSpace: 'nowrap',
        }}
      >
        {scene.bottomTab}
      </div>

      {/* Main Dark Navy Pixel-Notched Caption Box (STRICTLY 2 LINES) */}
      <div
        style={{
          width: '100%',
          backgroundColor: '#0B1B2E',
          border: '4px solid #E2E8F0',
          outline: '5px solid #09131F',
          borderRadius: 14,
          boxShadow: '0 10px 0 rgba(9, 19, 31, 0.78)',
          padding: '34px 28px 28px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
        }}
      >
        {scene.bottomLines.map((line, i) => (
          <div
            key={i}
            style={{
              fontFamily: UI_FONT,
              fontWeight: 700,
              fontSize: 33,
              lineHeight: 1.2,
              color: '#F8FAFC',
              letterSpacing: '0.025em',
              textAlign: 'center',
              whiteSpace: 'nowrap',
            }}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};
