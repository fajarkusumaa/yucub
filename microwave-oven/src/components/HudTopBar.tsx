import React from 'react';
import {useCurrentFrame} from 'remotion';
import {getHudReading} from '../data/timeline';
import {DISPLAY_FONT, PIXEL_FONT} from '../fonts';

const WAVE_BAR_COLORS = [
  '#0284c7',
  '#38bdf8',
  '#22d3ee',
  '#facc15',
  '#fb923c',
  '#ef4444',
];

export const HudTopBar: React.FC = () => {
  const frame = useCurrentFrame();
  const hud = getHudReading(frame);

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
      {/* LEFT: SPEED / ERA BADGE ("1945 · REAL" / "1024x SLOW" .. "REAL SPEED") */}
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          border: '6px solid #090d1a',
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 8px 0 #090d1a',
          backgroundColor: hud.isSlowMo ? '#0ea5e9' : '#facc15',
          minWidth: 304,
          height: 82,
        }}
      >
        <div
          style={{
            width: 24,
            backgroundColor: hud.isSlowMo ? '#0369a1' : '#dc2626',
            borderRight: '5px solid #090d1a',
          }}
        />
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 18px',
            fontFamily: DISPLAY_FONT,
            fontSize: 32,
            letterSpacing: 1,
            color: hud.isSlowMo ? '#f8fafc' : '#450a0a',
            textShadow: hud.isSlowMo ? '0 3px 0 #082f49' : '0 2px 0 #fef08a',
            whiteSpace: 'nowrap',
          }}
        >
          {hud.speedLabel}
        </div>
      </div>

      {/* CENTER: 2.45 GHz WAVE-TO-HEAT SPECTRUM GAUGE */}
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
          {WAVE_BAR_COLORS.map((barColor, idx) => {
            const lit = idx < hud.activeWaveBars;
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
              width: `${Math.round(hud.heatRatio * 100)}%`,
              height: '100%',
              background:
                'linear-gradient(90deg, #38bdf8 0%, #facc15 55%, #ef4444 100%)',
            }}
          />
        </div>
      </div>

      {/* RIGHT: FREQUENCY / MOLECULE FLIPS COUNTER */}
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
          <span>{hud.counterUnitTop}</span>
          <span>{hud.counterUnitBottom}</span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#062c24',
            borderLeft: '5px solid #090d1a',
            borderRight: '5px solid #090d1a',
            padding: '0 12px',
            minWidth: 142,
            fontFamily: PIXEL_FONT,
            fontWeight: 700,
            fontSize: 35,
            color: '#67e8f9',
            letterSpacing: 0.5,
            textShadow: '0 0 10px rgba(103, 232, 249, 0.45)',
          }}
        >
          {hud.counterDisplay}
        </div>
        {/* Pixel Wave Lightning Icon Cap */}
        <div
          style={{
            width: 46,
            backgroundColor: '#1e293b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="24" height="30" viewBox="0 0 12 15">
            <path
              d="M7 0 H10 L6 6 H10 L3 15 L5 8 H2 Z"
              fill="#38bdf8"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
