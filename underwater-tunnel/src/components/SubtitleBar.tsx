import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {SCENES} from '../data/timeline';
import {PIXEL_FONT} from '../fonts';

export const SubtitleBar: React.FC = () => {
  const frame = useCurrentFrame();
  const activeScene = SCENES.find(
    (s) => frame >= s.guideStartFrame && frame < s.endFrame - 2,
  );

  if (!activeScene) {
    return null;
  }

  const fadeIn = interpolate(
    frame,
    [activeScene.guideStartFrame, activeScene.guideStartFrame + 7],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  const fadeOut = interpolate(
    frame,
    [activeScene.endFrame - 10, activeScene.endFrame - 2],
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
        bottom: 92,
        left: 64,
        right: 64,
        display: 'flex',
        justifyContent: 'center',
        opacity: Math.min(fadeIn, fadeOut),
        pointerEvents: 'none',
        zIndex: 28,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(9, 13, 26, 0.92)',
          border: '4px solid #38bdf8',
          outline: '4px solid #090d1a',
          borderRadius: 12,
          padding: '13px 22px',
          boxShadow: '0 8px 0 #090d1a',
          fontFamily: PIXEL_FONT,
          fontWeight: 700,
          fontSize: 22,
          lineHeight: 1.32,
          color: '#f8fafc',
          textAlign: 'center',
          maxWidth: 940,
        }}
      >
        {activeScene.voGuideText}
      </div>
    </div>
  );
};
