import React from 'react';
import { useCurrentFrame } from 'remotion';
import { getHudReading } from '../data/timeline3d';
import { PIXEL_FONT, UI_FONT } from '../fonts';

const GAUGE_COLORS = [
  '#22C55E', // Bar 1: Green
  '#4ADE80', // Bar 2: Light Green
  '#FACC15', // Bar 3: Yellow
  '#FB923C', // Bar 4: Orange
  '#EF4444', // Bar 5: Red
] as const;

export const HudTopBar: React.FC = () => {
  const frame = useCurrentFrame();
  const hud = getHudReading(frame);
  const overloadBlink = hud.isOverload && Math.floor(frame / 4) % 2 === 0;

  return (
    <div
      style={{
        position: 'absolute',
        top: 44,
        left: 42,
        right: 42,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      {/* TOP LEFT: SPEED PILL */}
      <div
        style={{
          minWidth: 236,
          height: 66,
          padding: '0 20px',
          backgroundColor: hud.isRealSpeed ? '#F59E0B' : '#38BDF8',
          border: '5px solid #09131F',
          borderRadius: 12,
          boxShadow: '0 5px 0 #09131F',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: UI_FONT,
          fontWeight: 700,
          fontSize: 31,
          letterSpacing: '0.03em',
          color: '#09131F',
          whiteSpace: 'nowrap',
        }}
      >
        {hud.speedLabel}
      </div>

      {/* TOP CENTER: 5-SEGMENT PIXEL BAR GAUGE */}
      <div
        style={{
          width: 192,
          height: 46,
          backgroundColor: '#0B1626',
          border: '5px solid #09131F',
          outline: '2px solid #94A3B8',
          borderRadius: 6,
          boxShadow: '0 5px 0 #09131F',
          padding: 5,
          display: 'flex',
          gap: 4,
          alignItems: 'stretch',
        }}
      >
        {GAUGE_COLORS.map((color, idx) => {
          const lit = idx < hud.gaugeBars;
          const activeColor = overloadBlink && idx >= 3 ? '#FF2A2A' : color;
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                backgroundColor: lit ? activeColor : '#1E2D42',
                border: '2px solid #09131F',
                boxShadow: lit ? `inset 0 2px 0 rgba(255,255,255,0.35)` : 'none',
              }}
            />
          );
        })}
      </div>

      {/* TOP RIGHT: DYNAMIC METRIC LABEL + DIGITAL BOX */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            fontFamily: UI_FONT,
            fontWeight: 700,
            fontSize: 27,
            color: '#FACC15',
            letterSpacing: '0.03em',
            textShadow: '0 3px 0 #09131F',
            whiteSpace: 'nowrap',
          }}
        >
          {hud.metricLabel}
        </div>
        <div
          style={{
            minWidth: 176,
            height: 66,
            padding: '0 16px',
            backgroundColor: '#0B1B2E',
            border: '4px solid #CBD5E1',
            outline: '4px solid #09131F',
            borderRadius: 8,
            boxShadow: '0 5px 0 #09131F',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: PIXEL_FONT,
            fontWeight: 700,
            fontSize: hud.metricValue.length > 7 ? 24 : 30,
            color: hud.isOverload ? '#FB7185' : '#FACC15',
            letterSpacing: '0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          {hud.metricValue}
        </div>
      </div>
    </div>
  );
};
