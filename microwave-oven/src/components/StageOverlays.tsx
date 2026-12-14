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

  const exitOpacity = interpolate(framesLeft, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const bannerProgress = interpolate(localFrame, [0, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const stripAppearDelay =
    activeScene.callouts.length > 0
      ? Math.max(
          34,
          activeScene.callouts[activeScene.callouts.length - 1].appearFrame -
            activeScene.startFrame +
            16,
        )
      : 22;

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

  const isInventionPayoff = activeScene.id === 'stage-4-metal-box';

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
      {/* STORY ACT / NUMBERED QUESTION BOARD */}
      {activeScene.questionTitle && (
        <div
          style={{
            position: 'absolute',
            top: 250,
            left: 64,
            right: 64,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: bannerProgress,
            translate: `0px ${Math.round((1 - bannerProgress) * -24)}px`,
          }}
        >
          {activeScene.storyBadge && (
            <div
              style={{
                backgroundColor: '#0ea5e9',
                border: '4px solid #090d1a',
                borderRadius: 8,
                padding: '4px 16px',
                marginBottom: -8,
                zIndex: 2,
                fontFamily: PIXEL_FONT,
                fontWeight: 700,
                fontSize: 19,
                color: '#082f49',
                letterSpacing: 1,
              }}
            >
              {activeScene.storyBadge}
            </div>
          )}
          <div
            style={{
              backgroundColor: isInventionPayoff ? '#facc15' : '#fef3c7',
              border: '6px solid #090d1a',
              borderRadius: 14,
              padding: '14px 30px',
              boxShadow: '0 10px 0 #090d1a',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div
              style={{
                width: 16,
                height: 44,
                backgroundColor: isInventionPayoff ? '#dc2626' : '#0284c7',
                border: '3px solid #090d1a',
              }}
            />
            <span
              style={{
                fontFamily: DISPLAY_FONT,
                fontSize: isInventionPayoff ? 46 : 44,
                color: '#0f172a',
                letterSpacing: 1.2,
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
              const p = interpolate(
                frame,
                [c.appearFrame, c.appearFrame + 12],
                [0, 1],
                {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: Easing.bezier(0.16, 1, 0.3, 1),
                },
              );
              if (p <= 0.01) return null;

              const elbowX = c.boxX + (c.targetX > c.boxX ? 85 : -85);
              const curTargetX = elbowX + (c.targetX - elbowX) * p;
              const curTargetY = c.boxY + (c.targetY - c.boxY) * p;

              return (
                <g key={c.id} opacity={p}>
                  <polyline
                    points={`${c.boxX},${c.boxY} ${elbowX},${c.boxY} ${curTargetX},${curTargetY}`}
                    fill="none"
                    stroke="#090d1a"
                    strokeWidth={12}
                    strokeLinejoin="miter"
                  />
                  <polyline
                    points={`${c.boxX},${c.boxY} ${elbowX},${c.boxY} ${curTargetX},${curTargetY}`}
                    fill="none"
                    stroke={c.accentColor}
                    strokeWidth={5}
                    strokeLinejoin="miter"
                  />
                  <rect
                    x={curTargetX - 11}
                    y={curTargetY - 11}
                    width={22}
                    height={22}
                    fill={c.accentColor}
                    stroke="#090d1a"
                    strokeWidth={5}
                  />
                </g>
              );
            })}
          </svg>

          {activeScene.callouts.map((c) => {
            const p = interpolate(
              frame,
              [c.appearFrame, c.appearFrame + 12],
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
                  transform: 'translate(-50%, -50%)',
                  opacity: p,
                  scale: String(0.85 + 0.15 * p),
                  backgroundColor: '#0f172a',
                  border: `5px solid ${c.accentColor}`,
                  outline: '5px solid #090d1a',
                  borderRadius: 10,
                  padding: '8px 16px',
                  boxShadow: '0 8px 0 #090d1a',
                  whiteSpace: 'nowrap',
                }}
              >
                <div
                  style={{
                    fontFamily: PIXEL_FONT,
                    fontWeight: 700,
                    fontSize: 24,
                    color: '#f8fafc',
                    letterSpacing: 0.8,
                    lineHeight: 1.1,
                  }}
                >
                  {c.label}
                </div>
                {c.sublabel && (
                  <div
                    style={{
                      fontFamily: PIXEL_FONT,
                      fontWeight: 700,
                      fontSize: 17,
                      color: c.accentColor,
                      letterSpacing: 0.8,
                      marginTop: 2,
                    }}
                  >
                    {c.sublabel}
                  </div>
                )}
              </div>
            );
          })}
        </>
      )}

      {/* ONE-LINE TAKEAWAY CONCLUSION STRIP */}
      {activeScene.conclusionStrip && stripProgress > 0.01 && (
        <div
          style={{
            position: 'absolute',
            bottom: 300,
            left: 64,
            right: 64,
            display: 'flex',
            justifyContent: 'center',
            opacity: stripProgress,
            translate: `0px ${Math.round((1 - stripProgress) * 18)}px`,
          }}
        >
          <div
            style={{
              backgroundColor: '#dc2626',
              border: '6px solid #090d1a',
              borderRadius: 10,
              padding: '11px 24px',
              boxShadow: '0 8px 0 #090d1a',
              fontFamily: PIXEL_FONT,
              fontWeight: 700,
              fontSize: 25,
              color: '#fefce8',
              letterSpacing: 0.8,
              textAlign: 'center',
              textShadow: '0 3px 0 #7f1d1d',
            }}
          >
            {activeScene.conclusionStrip}
          </div>
        </div>
      )}
    </div>
  );
};
