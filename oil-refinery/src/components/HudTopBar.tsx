import React from 'react';
import {useCurrentFrame} from 'remotion';
import {getHudReading} from '../data/timeline';
import {DISPLAY_FONT, PIXEL_FONT} from '../fonts';

const FRACTION_BAR_COLORS = [
  '#64748b', // Asphalt 370C
  '#ea580c', // Diesel 300C
  '#f97316', // Kerosene 240C
  '#f59e0b', // Jet 200C
  '#fde047', // Gasoline 120C
  '#38bdf8', // LPG Gas 20C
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
      {/* LEFT: SPEED BADGE ("REAL SPEED" / "1024x SLOW" .. "2x SLOW") */}
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          border: '6px solid #090d1a',
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 8px 0 #090d1a',
          backgroundColor: hud.isSlowMo ? '#0ea5e9' : '#facc15',
          minWidth: 308,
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
            fontSize: 33,
            letterSpacing: 1,
            color: hud.isSlowMo ? '#f8fafc' : '#450a0a',
            textShadow: hud.isSlowMo ? '0 3px 0 #082f49' : '0 2px 0 #fef08a',
            whiteSpace: 'nowrap',
          }}
        >
          {hud.speedLabel}
        </div>
      </div>

      {/* CENTER: THEMATIC 6-COLUMN DISTILLATION FRACTION GAUGE */}
      <div
        style={{
          width: 244,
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
          {FRACTION_BAR_COLORS.map((barColor, idx) => {
            const lit = idx < hud.activeTrays;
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
        {/* Bottom Thermal Bar */}
        <div
          style={{
            height: 8,
            backgroundColor: '#1e293b',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${Math.round(hud.gaugeRatio * 100)}%`,
              height: '100%',
              background:
                'linear-gradient(90deg, #dc2626 0%, #f59e0b 55%, #38bdf8 100%)',
            }}
          />
        </div>
      </div>

      {/* RIGHT: FLOW L/S COUNTER + CHANNEL WATERMARK */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
        }}
      >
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
              padding: '0 12px',
              fontFamily: PIXEL_FONT,
              fontWeight: 700,
              fontSize: 19,
              lineHeight: 1.05,
              color: '#1e1b4b',
            }}
          >
            <span>FLOW</span>
            <span>L/SEC</span>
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
              minWidth: 138,
              fontFamily: PIXEL_FONT,
              fontWeight: 700,
              fontSize: 38,
              color: '#86efac',
              letterSpacing: 1,
              textShadow: '0 0 10px rgba(134, 239, 172, 0.45)',
            }}
          >
            {hud.flowDisplay}
          </div>
          {/* Pixel Oil-Flame Icon Cap */}
          <div
            style={{
              width: 48,
              backgroundColor: '#1e293b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="26" height="32" viewBox="0 0 13 16">
              <path
                d="M6 0 H7 V2 H8 V4 H10 V7 H11 V12 H10 V14 H8 V15 H5 V14 H3 V12 H2 V7 H3 V4 H5 V2 H6 Z"
                fill="#f97316"
              />
              <path
                d="M6 5 H7 V7 H8 V9 H9 V12 H8 V13 H5 V12 H4 V9 H5 V7 H6 Z"
                fill="#fde047"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
