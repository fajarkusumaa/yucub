import React from 'react';
import { Composition, Still } from 'remotion';
import { FPS, TOTAL_FRAMES } from './data/timeline3d';
import { TeslaCoil3DVideo } from './TeslaCoil3DVideo';
import { TeslaCoilAnimatic } from './TeslaCoilAnimatic';
import { StoryboardContactSheet } from './StoryboardContactSheet';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TeslaCoil3D"
        component={TeslaCoil3DVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          showHud: true,
          showCallouts: true,
          voVolume: 1.0,
          bgmVolume: 0.24,
          sfxVolume: 0.4,
        }}
      />
      <Composition
        id="TeslaCoilAnimatic"
        component={TeslaCoilAnimatic}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          animateMotion: true,
          showSpeedRampOverlay: true,
        }}
      />
      <Still
        id="StoryboardAll9"
        component={StoryboardContactSheet}
        width={1800}
        height={3180}
      />
    </>
  );
};
