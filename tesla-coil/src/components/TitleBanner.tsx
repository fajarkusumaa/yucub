import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { SCENES_3D } from '../data/timeline3d';
import { PIXEL_FONT } from '../fonts';

export const TitleBanner: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = SCENES_3D.find(
    (s) => frame >= s.startFrame && frame < s.endFrame,
  );
  if (!scene) return null;

  const localFrame = frame - scene.startFrame;
  const enter = interpolate(localFrame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const isTwoLine = scene.bannerLines.length > 1;

  return (
    <div
      style={{
        position: 'absolute',
        top: 190,
        left: 72,
        right: 72,
        zIndex: 28,
        pointerEvents: 'none',
        opacity: enter,
        transform: `translateY(${(1 - enter) * -14}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          backgroundColor: '#0B1B2E',
          border: '4px solid #E2E8F0',
          outline: '4px solid #09131F',
          boxShadow: '0 10px 0 rgba(9, 19, 31, 0.72)',
          minHeight: isTwoLine ? 174 : 118,
        }}
      >
        {/* Dynamic Left Vertical Accent Bar (Yellow / Red / Cyan) */}
        <div
          style={{
            width: 24,
            backgroundColor: scene.bannerAccent,
            borderRight: '4px solid #09131F',
            flexShrink: 0,
          }}
        />
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px 24px',
            gap: 6,
          }}
        >
          {scene.bannerLines.map((line, i) => (
            <div
              key={i}
              style={{
                fontFamily: PIXEL_FONT,
                fontWeight: 700,
                fontSize: isTwoLine ? 43 : line.length > 29 ? 31 : 35,
                lineHeight: 1.15,
                color: '#FFFFFF',
                letterSpacing: '0.02em',
                textAlign: 'center',
                whiteSpace: 'nowrap',
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
