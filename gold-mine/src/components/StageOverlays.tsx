import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {SCENES} from '../data/timeline';
import {DISPLAY_FONT, PIXEL_FONT} from '../fonts';

export const StageOverlays: React.FC = () => {
  const frame = useCurrentFrame();
  const activeScene = SCENES.find(
    (s) => frame >= s.startFrame && frame < s.endFrame,
  );

  if (!activeScene) {
    return null;
  }

  const localFrame = frame - activeScene.startFrame;
  const framesLeft = activeScene.endFrame - frame;

  const exitOpacity =
    activeScene.index === SCENES.length - 1
      ? 1
      : interpolate(framesLeft, [0, 10], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const bannerProgress = interpolate(localFrame, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const stripAppearDelay = 42;
  const stripProgress = interpolate(
    localFrame,
    [stripAppearDelay, stripAppearDelay + 14],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    },
  );

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 22,
        opacity: exitOpacity,
      }}
    >
      {/* STORY ACT / PROBLEM BANNER */}
      {activeScene.questionTitle && (
        <div
          style={{
            position: 'absolute',
            top: 196,
            left: 56,
            right: 56,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: bannerProgress,
            translate: `0px ${Math.round((1 - bannerProgress) * -20)}px`,
          }}
        >
          {activeScene.badge && (
            <div
              style={{
                backgroundColor: activeScene.badgeColor ?? '#ef4444',
                border: '4px solid #090d1a',
                borderRadius: 8,
                padding: '4px 16px',
                marginBottom: -8,
                zIndex: 2,
                fontFamily: PIXEL_FONT,
                fontWeight: 700,
                fontSize: 19,
                color: '#f8fafc',
                letterSpacing: 1,
                textShadow: '0 2px 0 rgba(0,0,0,0.45)',
              }}
            >
              {activeScene.badge}
            </div>
          )}
          <div
            style={{
              backgroundColor: '#fef3c7',
              border: '6px solid #090d1a',
              borderRadius: 14,
              padding: '14px 28px',
              boxShadow: '0 10px 0 #090d1a',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div
              style={{
                width: 16,
                height: 42,
                backgroundColor: activeScene.badgeColor ?? '#ef4444',
                border: '3px solid #090d1a',
              }}
            />
            <span
              style={{
                fontFamily: DISPLAY_FONT,
                fontSize: 42,
                color: '#0f172a',
                letterSpacing: 1.1,
                lineHeight: 1.05,
                textAlign: 'center',
              }}
            >
              {activeScene.questionTitle}
            </span>
          </div>
        </div>
      )}

      {/* SVG PIXEL LEADER LINES + PART CALLOUT LABELS */}
      {activeScene.callouts.length > 0 && (
        <>
          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{position: 'absolute', inset: 0}}
          >
            {activeScene.callouts.map((c) => {
              const pIn = interpolate(
                frame,
                [c.appearFrame, c.appearFrame + 12],
                [0, 1],
                {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: Easing.bezier(0.16, 1, 0.3, 1),
                },
              );
              const pOut =
                c.hideFrame !== undefined
                  ? interpolate(
                      frame,
                      [c.hideFrame - 10, c.hideFrame],
                      [1, 0],
                      {
                        extrapolateLeft: 'clamp',
                        extrapolateRight: 'clamp',
                      },
                    )
                  : 1;
              const p = Math.min(pIn, pOut);
              if (p <= 0.02) {
                return null;
              }
              const elbowX = c.boxX;
              const elbowY = c.targetY;
              const points = `${c.targetX},${c.targetY} ${elbowX},${elbowY} ${c.boxX},${c.boxY}`;
              return (
                <g key={c.id} opacity={p}>
                  <polyline
                    points={points}
                    fill="none"
                    stroke="#090d1a"
                    strokeWidth={11}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <polyline
                    points={points}
                    fill="none"
                    stroke={c.accentColor}
                    strokeWidth={5}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={c.targetX}
                    cy={c.targetY}
                    r={11}
                    fill={c.accentColor}
                    stroke="#090d1a"
                    strokeWidth={4}
                  />
                </g>
              );
            })}
          </svg>

          {activeScene.callouts.map((c) => {
            const pIn = interpolate(
              frame,
              [c.appearFrame, c.appearFrame + 12],
              [0, 1],
              {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              },
            );
            const pOut =
              c.hideFrame !== undefined
                ? interpolate(frame, [c.hideFrame - 10, c.hideFrame], [1, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })
                : 1;
            const p = Math.min(pIn, pOut);
            if (p <= 0.02) {
              return null;
            }
            return (
              <div
                key={`box-${c.id}`}
                style={{
                  position: 'absolute',
                  left: c.boxX,
                  top: c.boxY,
                  transform: `translate(-50%, -50%) scale(${0.86 + 0.14 * p})`,
                  opacity: p,
                  backgroundColor: 'rgba(9, 13, 26, 0.94)',
                  border: `4px solid ${c.accentColor}`,
                  outline: '4px solid #090d1a',
                  borderRadius: 10,
                  padding: '8px 14px',
                  boxShadow: '0 6px 0 #090d1a',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  whiteSpace: 'nowrap',
                }}
              >
                <span
                  style={{
                    fontFamily: PIXEL_FONT,
                    fontWeight: 700,
                    fontSize: 21,
                    color: '#f8fafc',
                    letterSpacing: 0.8,
                  }}
                >
                  {c.label}
                </span>
                {c.sublabel && (
                  <span
                    style={{
                      fontFamily: PIXEL_FONT,
                      fontWeight: 700,
                      fontSize: 15,
                      color: c.accentColor,
                      marginTop: 2,
                    }}
                  >
                    {c.sublabel}
                  </span>
                )}
              </div>
            );
          })}
        </>
      )}

      {/* BOTTOM TAKEAWAY STRIP */}
      {activeScene.conclusionStrip && (
        <div
          style={{
            position: 'absolute',
            bottom: 248,
            left: 60,
            right: 60,
            display: 'flex',
            justifyContent: 'center',
            opacity: stripProgress,
            translate: `0px ${Math.round((1 - stripProgress) * 18)}px`,
          }}
        >
          <div
            style={{
              backgroundColor: activeScene.conclusionColor ?? '#ef4444',
              border: '5px solid #090d1a',
              outline: '4px solid #fef08a',
              borderRadius: 12,
              padding: '10px 24px',
              boxShadow: '0 8px 0 #090d1a',
              fontFamily: PIXEL_FONT,
              fontWeight: 700,
              fontSize: 22,
              color: '#ffffff',
              letterSpacing: 0.9,
              textAlign: 'center',
            }}
          >
            {activeScene.conclusionStrip}
          </div>
        </div>
      )}
    </div>
  );
};
