import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {DISPLAY_FONT, PIXEL_FONT} from '../fonts';

type TitlePlaqueProps = {
  readonly headlineAccent: string;
  readonly anchorSubtext: string;
  readonly isCoverStill?: boolean;
};

const HAZARD_STRIPE_BG =
  'repeating-linear-gradient(-45deg, #facc15 0px, #facc15 16px, #111827 16px, #111827 32px)';
const SUCCESS_STRIPE_BG =
  'repeating-linear-gradient(-45deg, #22c55e 0px, #22c55e 16px, #052e16 16px, #052e16 32px)';

export const TitlePlaque: React.FC<TitlePlaqueProps> = ({
  headlineAccent,
  anchorSubtext,
  isCoverStill = false,
}) => {
  const frame = useCurrentFrame();

  const isHook = isCoverStill || frame < 150;
  const isCelebration = !isCoverStill && frame >= 1478;
  if (!isHook && !isCelebration) {
    return null;
  }

  const hookOpacity = isCoverStill
    ? 1
    : interpolate(frame, [138, 149], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const celebEntry = interpolate(frame, [1478, 1494], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const boardOpacity = isHook ? hookOpacity : celebEntry;
  const boardScale = isHook ? 1 : 0.88 + 0.12 * celebEntry;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 252,
          left: 64,
          right: 64,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: boardOpacity,
          scale: String(boardScale),
          zIndex: 25,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            backgroundColor: isCelebration ? '#22c55e' : '#eab308',
            border: '7px solid #090d1a',
            borderRadius: 18,
            padding: 10,
            boxShadow: '0 12px 0 #090d1a, 0 20px 34px rgba(0,0,0,0.45)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'stretch',
              border: '5px solid #090d1a',
              borderRadius: 10,
              overflow: 'hidden',
              backgroundColor: '#fef9e7',
            }}
          >
            <div
              style={{
                width: 36,
                background: isCelebration ? SUCCESS_STRIPE_BG : HAZARD_STRIPE_BG,
                borderRight: '5px solid #090d1a',
              }}
            />

            <div
              style={{
                flex: 1,
                padding: '20px 18px 22px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
              }}
            >
              {isHook ? (
                <>
                  <div
                    style={{
                      fontFamily: DISPLAY_FONT,
                      fontSize: 48,
                      lineHeight: 1.08,
                      color: '#0f172a',
                      letterSpacing: 1.2,
                    }}
                  >
                    HOW TO BUILD AN
                  </div>
                  <div
                    style={{
                      fontFamily: DISPLAY_FONT,
                      fontSize: 52,
                      lineHeight: 1.08,
                      color: '#dc2626',
                      letterSpacing: 1.2,
                      marginTop: 4,
                    }}
                  >
                    {headlineAccent}
                  </div>
                </>
              ) : (
                <>
                  <div
                    style={{
                      fontFamily: PIXEL_FONT,
                      fontWeight: 700,
                      fontSize: 22,
                      color: '#15803d',
                      letterSpacing: 1.5,
                      marginBottom: 4,
                    }}
                  >
                    CONGRATS! MISSION COMPLETE
                  </div>
                  <div
                    style={{
                      fontFamily: DISPLAY_FONT,
                      fontSize: 46,
                      lineHeight: 1.08,
                      color: '#0f172a',
                      letterSpacing: 1.2,
                    }}
                  >
                    UNDERWATER TUNNEL
                  </div>
                  <div
                    style={{
                      fontFamily: DISPLAY_FONT,
                      fontSize: 54,
                      lineHeight: 1.08,
                      color: '#16a34a',
                      letterSpacing: 1.2,
                      marginTop: 4,
                    }}
                  >
                    BUILT!
                  </div>
                </>
              )}
            </div>

            <div
              style={{
                width: 36,
                background: isCelebration ? SUCCESS_STRIPE_BG : HAZARD_STRIPE_BG,
                borderLeft: '5px solid #090d1a',
              }}
            />
          </div>
        </div>

        {/* Hanging Steel Rods + Anchor Strip */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            width: 560,
          }}
        >
          <div
            style={{
              width: 10,
              height: 18,
              backgroundColor: '#cbd5e1',
              borderLeft: '3px solid #090d1a',
              borderRight: '3px solid #090d1a',
            }}
          />
          <div
            style={{
              width: 10,
              height: 18,
              backgroundColor: '#cbd5e1',
              borderLeft: '3px solid #090d1a',
              borderRight: '3px solid #090d1a',
            }}
          />
        </div>

        <div
          style={{
            backgroundColor: isCelebration ? '#15803d' : '#dc2626',
            border: '6px solid #090d1a',
            borderRadius: 10,
            padding: '10px 26px',
            boxShadow: '0 8px 0 #090d1a',
            fontFamily: PIXEL_FONT,
            fontWeight: 700,
            fontSize: 25,
            color: '#fefce8',
            letterSpacing: 0.8,
            textAlign: 'center',
            textShadow: '0 3px 0 rgba(0,0,0,0.4)',
          }}
        >
          {isHook ? anchorSubtext : 'DIG • SEAL • FLOAT • SINK • CONNECT!'}
        </div>
      </div>

      {/* CELEBRATORY ENDING CTA PLATE */}
      {isCelebration && (
        <div
          style={{
            position: 'absolute',
            bottom: 292,
            left: 72,
            right: 72,
            opacity: celebEntry,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 25,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              backgroundColor: '#0f172a',
              border: '6px solid #facc15',
              outline: '6px solid #090d1a',
              borderRadius: 12,
              padding: '14px 26px',
              boxShadow: '0 10px 0 #090d1a',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontFamily: DISPLAY_FONT,
                fontSize: 32,
                color: '#facc15',
                letterSpacing: 1.4,
                lineHeight: 1.15,
              }}
            >
              FOLLOW FOR MORE ENGINEERING
            </div>
          </div>
        </div>
      )}
    </>
  );
};
