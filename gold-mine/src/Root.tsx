import React from 'react';
import {Composition, Still} from 'remotion';
import {FPS, PREVIEW_TOTAL_FRAMES, TOTAL_FRAMES} from './data/timeline';
import {GoldMineVideo} from './GoldMineVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GoldMineStory"
        component={GoldMineVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          headlineTop: 'WHY DO GOLD MINES HAVE',
          headlineAccent: 'GIANT SPIRAL ROADS?',
          anchorSubtext: 'GOLD: 500M DOWN • WHY NOT DIG STRAIGHT?',
          showSubtitles: true,
          enableSfx: true,
          sfxVolume: 0.36,
          enableVoiceover: true,
          voVolume: 1,
          enableBgm: true,
          bgmVolume: 0.28,
        }}
      />
      <Composition
        id="GoldMinePreview"
        component={GoldMineVideo}
        durationInFrames={PREVIEW_TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          headlineTop: 'WHY DO GOLD MINES HAVE',
          headlineAccent: 'GIANT SPIRAL ROADS?',
          anchorSubtext: 'GOLD: 500M DOWN • WHY NOT DIG STRAIGHT?',
          showSubtitles: true,
          enableSfx: true,
          sfxVolume: 0.48,
        }}
      />
      <Still
        id="GoldMineCover"
        component={GoldMineVideo}
        width={1080}
        height={1920}
        defaultProps={{
          headlineTop: 'WHY DO GOLD MINES HAVE',
          headlineAccent: 'GIANT SPIRAL ROADS?',
          anchorSubtext: 'GOLD: 500M DOWN • WHY NOT DIG STRAIGHT?',
          showSubtitles: false,
          enableSfx: false,
          sfxVolume: 0,
          isCoverStill: true,
        }}
      />
    </>
  );
};
