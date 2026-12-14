import React from 'react';
import {useCurrentFrame} from 'remotion';
import {getHudReading} from '../data/timeline';
import {DISPLAY_FONT, PIXEL_FONT} from '../fonts';

const STEP_COLORS = [
  '#38bdf8',
  '#ef4444',
  '#0ea5e9',
  '#ef4444',
  '#facc15',
  '#22c55e',
];

export const HudTopBar: React.FC = () => {
  const frame = useCurrentFrame();
  const hud = getHudReading(frame);

  const badgeBg = hud.isAlert
    ? '#ef4444'
    : hud.isSuccess
      ? '#22c55e'
      : '#facc15';
  const badgeStrip = hud.isAlert
    ? '#7f1d1d'
    : hud.isSuccess
      ? '#14532d'
      : '#0284c7';
  const badgeText = hud.isAlert || hud.isSuccess ? '#f8fafc' : '#0f172a';

  return (
    <div
      style={{
        position: 'absolute',
        top: 108,
        left: 48,
        right: 48,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      {/* LEFT: ENGINEERING PHASE BADGE */}
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          border: '6px solid #090d1a',
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 8px 0 #090d1a',
          backgroundColor: badgeBg,
          minWidth: 298,
          height: 82,
        }}
      >
        <div
          style={{
            width: 22,
            backgroundColor: badgeStrip,
            borderRight: '5px solid #090d1a',
          }}
        />
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 16px',
            fontFamily: DISPLAY_FONT,
            fontSize: 31,
            letterSpacing: 1,
            color: badgeText,
            whiteSpace: 'nowrap',
          }}
        >
          {hud.phaseLabel}
        </div>
      </div>

      {/* CENTER: 6-STEP ENGINEERING PROGRESS METER */}
      <div
        style={{
          width: 236,
          height: 86,
          backgroundColor: '#0f172a',
          border: '6px solid #090d1a',
          borderRadius: 12,
          boxShadow: '0 8px 0 #090d1a',
          padding: '8px 12px 10px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            height: 52,
            gap: 6,
          }}
        >
          {STEP_COLORS.map((barColor, idx) => {
            const lit = idx < hud.stepProgress;
            const barHeight = 16 + idx * 7;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  height: barHeight,
                  backgroundColor: lit ? barColor : '#1e293b',
                  border: '3px solid #090d1a',
                  boxShadow: lit ? `0 0 10px ${barColor}` : 'none',
                }}
              />
            );
          })}
        </div>
        <div
          style={{
            height: 8,
            backgroundColor: '#1e293b',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${Math.round(hud.barRatio * 100)}%`,
              height: '100%',
              background:
                'linear-gradient(90deg, #38bdf8 0%, #facc15 55%, #22c55e 100%)',
            }}
          />
        </div>
      </div>

      {/* RIGHT: OCEAN DEPTH GAUGE (-42M) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          height: 82,
          backgroundColor: '#facc15',
          border: '6px solid #090d1a',
          borderRadius: 12,
          boxShadow: '0 8px 0 #090d1a',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '0 10px',
            fontFamily: PIXEL_FONT,
            fontWeight: 700,
            fontSize: 18,
            lineHeight: 1.05,
            color: '#1e1b4b',
          }}
        >
          <span>SEA</span>
          <span>DEPTH</span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#062c24',
            borderLeft: '5px solid #090d1a',
            borderRight: '5px solid #090d1a',
            padding: '0 14px',
            minWidth: 132,
            fontFamily: PIXEL_FONT,
            fontWeight: 700,
            fontSize: 36,
            color: '#67e8f9',
            letterSpacing: 1,
          }}
        >
          {hud.depthMeters}
        </div>
        <div
          style={{
            width: 44,
            backgroundColor: '#1e293b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="24" height="28" viewBox="0 0 12 14">
            <path d="M5 0 H7 V8 H10 L6 13 L2 8 H5 Z" fill="#38bdf8" />
          </svg>
        </div>
      </div>
    </div>
  );
};
