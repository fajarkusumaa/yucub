import React from 'react';
import {Composition, Still} from 'remotion';
import {MicrowaveStoryVideo} from './MicrowaveStoryVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MicrowaveStory"
        component={MicrowaveStoryVideo}
        durationInFrames={1260}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          headlineAccent: 'MICROWAVE',
          anchorSubtext: '2.45 BILLION FLIPS/SEC • RADAR TO KITCHEN',
          showSubtitles: true,
          voVolume: 1,
          bgmVolume: 0.24,
          sfxVolume: 0.42,
        }}
      />
      <Still
        id="MicrowaveStoryCover"
        component={MicrowaveStoryVideo}
        width={1080}
        height={1920}
        defaultProps={{
          headlineAccent: 'MICROWAVE',
          anchorSubtext: '2.45 BILLION FLIPS/SEC • RADAR TO KITCHEN',
          showSubtitles: false,
          voVolume: 0,
          bgmVolume: 0,
          sfxVolume: 0,
          isCoverStill: true,
        }}
      />
    </>
  );
};
