import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {SCENES} from '../data/timeline';
import {PIXEL_FONT} from '../fonts';

export const SubtitleBar: React.FC = () => {
  const frame = useCurrentFrame();
  const activeScene = SCENES.find(
    (s) => frame >= s.guideStartFrame && frame < s.endFrame - 4,
  );

  if (!activeScene) {
    return null;
  }

  const fadeIn = interpolate(
    frame,
    [activeScene.guideStartFrame, activeScene.guideStartFrame + 8],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  const fadeOut = interpolate(
    frame,
    [activeScene.endFrame - 12, activeScene.endFrame - 4],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 112,
        left: 72,
        right: 72,
        display: 'flex',
        justifyContent: 'center',
        opacity: Math.min(fadeIn, fadeOut),
        pointerEvents: 'none',
        zIndex: 28,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(9, 13, 26, 0.9)',
          border: '4px solid #38bdf8',
          outline: '4px solid #090d1a',
          borderRadius: 12,
          padding: '14px 24px',
          boxShadow: '0 8px 0 #090d1a',
          fontFamily: PIXEL_FONT,
          fontWeight: 700,
          fontSize: 24,
          lineHeight: 1.32,
          color: '#f8fafc',
          textAlign: 'center',
          maxWidth: 920,
        }}
      >
        {activeScene.voGuideText}
      </div>
    </div>
  );
};
