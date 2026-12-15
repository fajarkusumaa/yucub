import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {DISPLAY_FONT, PIXEL_FONT} from '../fonts';

type TitlePlaqueProps = {
  readonly headlineTop: string;
  readonly headlineAccent: string;
  readonly anchorSubtext: string;
  readonly isCoverStill?: boolean;
};

const HAZARD_STRIPE_BG =
  'repeating-linear-gradient(-45deg, #facc15 0px, #facc15 16px, #111827 16px, #111827 32px)';
const SUCCESS_STRIPE_BG =
  'repeating-linear-gradient(-45deg, #22c55e 0px, #22c55e 16px, #052e16 16px, #052e16 32px)';

export const TitlePlaque: React.FC<TitlePlaqueProps> = ({
  headlineTop,
  headlineAccent,
  anchorSubtext,
  isCoverStill = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const isHook = isCoverStill || frame < 150;
  const isAchievement = !isCoverStill && frame >= 1680;
  if (!isHook && !isAchievement) {
    return null;
  }

  const hookEntry = isCoverStill
    ? 1
    : interpolate(frame, [0, 12], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      });

  const hookExit = isCoverStill
    ? 1
    : interpolate(frame, [138, 149], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const achieveSpring = isAchievement
    ? spring({
        frame: frame - 1680,
        fps,
        config: {damping: 13, stiffness: 150},
      })
    : 0;

  const opacity = isHook ? Math.min(hookEntry, hookExit) : Math.min(1, achieveSpring * 1.4);
  const translateY = isHook
    ? Math.round((1 - hookEntry) * -18)
    : Math.round((1 - achieveSpring) * -28);
  const scale = isHook ? 1 : 0.86 + 0.14 * achieveSpring;

  return (
    <div
      style={{
        position: 'absolute',
        top: isAchievement ? 218 : 212,
        left: 56,
        right: 56,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity,
        translate: `0px ${translateY}px`,
        scale: String(scale),
        zIndex: 25,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: '100%',
          backgroundColor: isAchievement ? '#22c55e' : '#eab308',
          border: '7px solid #090d1a',
          borderRadius: 18,
          padding: 9,
          boxShadow: '0 12px 0 #090d1a, 0 20px 32px rgba(0,0,0,0.48)',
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
              width: 32,
              background: isAchievement ? SUCCESS_STRIPE_BG : HAZARD_STRIPE_BG,
              borderRight: '5px solid #090d1a',
            }}
          />

          <div
            style={{
              flex: 1,
              padding: '16px 16px 18px',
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
                    fontSize: 40,
                    lineHeight: 1.08,
                    color: '#0f172a',
                    letterSpacing: 1.1,
                  }}
                >
                  {headlineTop}
                </div>
                <div
                  style={{
                    fontFamily: DISPLAY_FONT,
                    fontSize: 48,
                    lineHeight: 1.06,
                    color: '#dc2626',
                    letterSpacing: 1.1,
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
                    fontSize: 21,
                    color: '#15803d',
                    letterSpacing: 1.3,
                    marginBottom: 4,
                  }}
                >
                  ★ ACHIEVEMENT UNLOCKED ★
                </div>
                <div
                  style={{
                    fontFamily: DISPLAY_FONT,
                    fontSize: 44,
                    lineHeight: 1.08,
                    color: '#0f172a',
                    letterSpacing: 1.1,
                  }}
                >
                  OPEN-PIT GOLD MINE
                </div>
                <div
                  style={{
                    fontFamily: DISPLAY_FONT,
                    fontSize: 38,
                    lineHeight: 1.08,
                    color: '#16a34a',
                    letterSpacing: 1.1,
                    marginTop: 2,
                  }}
                >
                  SUCCESSFULLY BUILT!
                </div>
              </>
            )}
          </div>

          <div
            style={{
              width: 32,
              background: isAchievement ? SUCCESS_STRIPE_BG : HAZARD_STRIPE_BG,
              borderLeft: '5px solid #090d1a',
            }}
          />
        </div>
      </div>

      {/* ANCHOR STAT / VICTORY STRIP */}
      <div
        style={{
          marginTop: -6,
          backgroundColor: '#0f172a',
          border: '5px solid #090d1a',
          outline: `4px solid ${isAchievement ? '#22c55e' : '#facc15'}`,
          borderRadius: 10,
          padding: '8px 22px',
          boxShadow: '0 8px 0 #090d1a',
          fontFamily: PIXEL_FONT,
          fontWeight: 700,
          fontSize: 21,
          color: isAchievement ? '#4ade80' : '#fde047',
          letterSpacing: 1,
        }}
      >
        {isAchievement
          ? '45° BENCHES • 9% SPIRAL • 500M DEEP'
          : anchorSubtext}
      </div>
    </div>
  );
};
