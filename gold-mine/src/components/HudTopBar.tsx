import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {SCENES} from '../data/timeline';
import {PIXEL_FONT} from '../fonts';

export const HudTopBar: React.FC = () => {
  const frame = useCurrentFrame();
  const activeScene =
    SCENES.find((s) => frame >= s.startFrame && frame < s.endFrame) ??
    SCENES[SCENES.length - 1];

  // Dynamic Scene 1 depth counter (0m -> 500m) and Scene 5 spiral grade drop (35% -> 9%)
  const depthMeters = Math.round(
    interpolate(frame, [30, 124], [0, 500], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  const spiralGrade = Math.round(
    interpolate(frame, [1015, 1185], [35, 9], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  const metricTop =
    frame < 150 ? `DEPTH: ${depthMeters}M` : activeScene.hudMetricTop;
  const metricBottom =
    frame >= 990 && frame < 1320
      ? `GRADE: ${spiralGrade}%${spiralGrade <= 10 ? ' SAFE' : ''}`
      : activeScene.hudMetricBottom;

  // Stress/Safety needle angle (-46deg safe green -> +56deg critical red)
  const stressNeedleDeg = interpolate(
    frame,
    [0, 145, 165, 232, 385, 425, 650, 695, 810, 985, 1060, 1190, 1800],
    [-46, -12, 22, 56, 54, -40, -38, 28, 55, 50, 10, -44, -48],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  const isAlert =
    (frame >= 150 && frame < 390) || (frame >= 660 && frame < 990);
  const alertBlink = isAlert ? 0.7 + 0.3 * Math.sin((frame / 30) * 10) : 1;

  return (
    <div
      style={{
        position: 'absolute',
        top: 62,
        left: 44,
        right: 44,
        height: 112,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      {/* LEFT: STAGE & STATUS BADGE */}
      <div
        style={{
          flex: 1,
          backgroundColor: 'rgba(9, 13, 26, 0.92)',
          border: `5px solid ${activeScene.hudStatusColor}`,
          outline: '4px solid #090d1a',
          borderRadius: 14,
          padding: '10px 16px',
          boxShadow: '0 7px 0 #090d1a',
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
        }}
      >
        <div
          style={{
            fontFamily: PIXEL_FONT,
            fontWeight: 700,
            fontSize: 15,
            color: '#94a3b8',
            letterSpacing: 0.9,
          }}
        >
          {activeScene.hudStageLabel}
        </div>
        <div
          style={{
            fontFamily: PIXEL_FONT,
            fontWeight: 700,
            fontSize: 21,
            color: activeScene.hudStatusColor,
            opacity: alertBlink,
            letterSpacing: 0.5,
          }}
        >
          {activeScene.hudStatusText}
        </div>
      </div>

      {/* CENTER: COMPACT ANALOG STRESS DIAL */}
      <div
        style={{
          width: 112,
          height: 112,
          borderRadius: '50%',
          backgroundColor: '#0f172a',
          border: '6px solid #090d1a',
          outline: `4px solid ${isAlert ? '#ef4444' : '#facc15'}`,
          boxShadow: '0 7px 0 #090d1a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        <svg width={96} height={96} viewBox="0 0 96 96">
          <path
            d="M 16 66 A 36 36 0 0 1 48 16"
            fill="none"
            stroke="#22c55e"
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d="M 48 16 A 36 36 0 0 1 69 27"
            fill="none"
            stroke="#facc15"
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d="M 69 27 A 36 36 0 0 1 80 66"
            fill="none"
            stroke="#ef4444"
            strokeWidth={7}
            strokeLinecap="round"
          />
          <g transform={`translate(48 56) rotate(${stressNeedleDeg})`}>
            <polygon points="-3,4 0,-34 3,4" fill="#f8fafc" />
            <circle
              cx={0}
              cy={0}
              r={6}
              fill="#facc15"
              stroke="#090d1a"
              strokeWidth={2}
            />
          </g>
          <text
            x={48}
            y={82}
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize={10}
            fontWeight={700}
            fontFamily="monospace"
          >
            LOAD
          </text>
        </svg>
      </div>

      {/* RIGHT: DEPTH / GRADE TELEMETRY */}
      <div
        style={{
          flex: 1,
          backgroundColor: 'rgba(9, 13, 26, 0.92)',
          border: `5px solid ${isAlert ? '#ef4444' : '#f59e0b'}`,
          outline: '4px solid #090d1a',
          borderRadius: 14,
          padding: '10px 16px',
          boxShadow: '0 7px 0 #090d1a',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 3,
        }}
      >
        <div
          style={{
            fontFamily: PIXEL_FONT,
            fontWeight: 700,
            fontSize: 15,
            color: '#94a3b8',
            letterSpacing: 0.9,
          }}
        >
          {metricTop}
        </div>
        <div
          style={{
            fontFamily: PIXEL_FONT,
            fontWeight: 700,
            fontSize: 21,
            color: isAlert ? '#f87171' : '#fde047',
            letterSpacing: 0.4,
          }}
        >
          {metricBottom}
        </div>
      </div>
    </div>
  );
};
