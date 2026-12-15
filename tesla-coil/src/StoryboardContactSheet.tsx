import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { STORYBOARD_SCENES } from './data/storyboard';
import { PIXEL_FONT } from './fonts';

export const StoryboardContactSheet: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0B1B2E',
        backgroundImage:
          'linear-gradient(rgba(56,189,248,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.08) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        padding: 44,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 28,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#0E2238',
          border: '3px solid #E2E8F0',
          borderLeft: '14px solid #FACC15',
          padding: '18px 28px',
        }}
      >
        <div
          style={{
            fontFamily: PIXEL_FONT,
            fontSize: 34,
            fontWeight: 700,
            color: '#FFFFFF',
            letterSpacing: '0.03em',
          }}
        >
          TESLA COIL // 6-STEP DRAMA STORYBOARD (SCENES 1–9)
        </div>
        <div
          style={{
            fontFamily: PIXEL_FONT,
            fontSize: 24,
            color: '#FACC15',
          }}
        >
          34s · 1080x1920 · 30 FPS
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 28,
          flex: 1,
        }}
      >
        {STORYBOARD_SCENES.map((scene) => (
          <div
            key={scene.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#0E2238',
              border: '3px solid #334155',
              borderRadius: 10,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                borderBottom: `4px solid ${scene.accentColor}`,
                backgroundColor: '#091524',
                fontFamily: PIXEL_FONT,
                fontSize: 17,
                color: '#F8FAFC',
              }}
            >
              <span>
                S{scene.index} · {scene.beatLabel.toUpperCase()}
              </span>
              <span style={{ color: '#FACC15' }}>{scene.timeRange}</span>
            </div>
            <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
              <Img
                src={staticFile(scene.imagePath)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
