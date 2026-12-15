import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { SCENES_3D } from '../data/timeline3d';
import { UI_FONT } from '../fonts';

export const CalloutOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = SCENES_3D.find(
    (s) => frame >= s.startFrame && frame < s.endFrame,
  );
  if (!scene || scene.callouts.length === 0) return null;

  const localFrame = frame - scene.startFrame;
  const exitFade = interpolate(scene.endFrame - frame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 25,
        opacity: exitFade,
      }}
    >
      {/* Orange Pointer Lines + Outlined Target Dots */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        {scene.callouts.map((c) => {
          const p = interpolate(
            localFrame,
            [c.appearOffset, c.appearOffset + 12],
            [0, 1],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            },
          );
          if (p <= 0.01) return null;

          const curX = c.boxX + (c.targetX - c.boxX) * p;
          const curY = c.boxY + (c.targetY - c.boxY) * p;

          return (
            <g key={c.id} opacity={p}>
              <line
                x1={c.boxX}
                y1={c.boxY}
                x2={curX}
                y2={curY}
                stroke="#09131F"
                strokeWidth={13}
                strokeLinecap="round"
              />
              <line
                x1={c.boxX}
                y1={c.boxY}
                x2={curX}
                y2={curY}
                stroke="#F59E0B"
                strokeWidth={6}
                strokeLinecap="round"
              />
              <circle
                cx={curX}
                cy={curY}
                r={12}
                fill="#F59E0B"
                stroke="#09131F"
                strokeWidth={5}
              />
            </g>
          );
        })}
      </svg>

      {/* Skewed Cream-White Isometric Parallelogram Tags (ref_2 signature) */}
      {scene.callouts.map((c) => {
        const p = interpolate(
          localFrame,
          [c.appearOffset, c.appearOffset + 12],
          [0, 1],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          },
        );
        if (p <= 0.01) return null;

        return (
          <div
            key={c.id}
            style={{
              position: 'absolute',
              left: c.boxX,
              top: c.boxY,
              transform: `translate(-50%, -50%) skewY(-9deg) scale(${0.84 + 0.16 * p})`,
              opacity: p,
              backgroundColor: '#FFF8E7',
              border: '5px solid #09131F',
              boxShadow: '7px 8px 0 rgba(9, 19, 31, 0.85)',
              padding: '10px 20px',
              whiteSpace: 'nowrap',
            }}
          >
            <div
              style={{
                fontFamily: UI_FONT,
                fontWeight: 700,
                fontSize: 31,
                lineHeight: 1.08,
                color: '#0B1524',
                letterSpacing: '0.02em',
              }}
            >
              {c.label}
            </div>
            {c.sublabel ? (
              <div
                style={{
                  fontFamily: UI_FONT,
                  fontWeight: 700,
                  fontSize: 31,
                  lineHeight: 1.08,
                  color: '#0B1524',
                  letterSpacing: '0.02em',
                }}
              >
                {c.sublabel}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
