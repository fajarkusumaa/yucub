import React from 'react';
import {Composition, Still} from 'remotion';
import {OilRefineryVideo} from './OilRefineryVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="OilRefinery"
        component={OilRefineryVideo}
        durationInFrames={1140}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          headlineAccent: 'OIL REFINERY',
          anchorSubtext: '256 LITERS A SECOND • 1 OIL → 5 FUELS',
          showSubtitles: true,
          voVolume: 1,
          sfxVolume: 0.36,
        }}
      />
      <Still
        id="OilRefineryCover"
        component={OilRefineryVideo}
        width={1080}
        height={1920}
        defaultProps={{
          headlineAccent: 'OIL REFINERY',
          anchorSubtext: '256 LITERS A SECOND • 1 OIL → 5 FUELS',
          showSubtitles: false,
          voVolume: 0,
          sfxVolume: 0,
          isCoverStill: true,
        }}
      />
    </>
  );
};
