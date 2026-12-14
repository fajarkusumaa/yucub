import React from 'react';
import {Composition, Still} from 'remotion';
import {UnderwaterTunnelVideo} from './UnderwaterTunnelVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="UnderwaterTunnel"
        component={UnderwaterTunnelVideo}
        durationInFrames={1590}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          headlineAccent: 'UNDERWATER TUNNEL',
          anchorSubtext: 'DROP IT? NO — SEAL, FLOAT & SINK IT!',
          showSubtitles: true,
          voVolume: 1,
          bgmVolume: 0.24,
          sfxVolume: 0.42,
        }}
      />
      <Still
        id="UnderwaterTunnelCover"
        component={UnderwaterTunnelVideo}
        width={1080}
        height={1920}
        defaultProps={{
          headlineAccent: 'UNDERWATER TUNNEL',
          anchorSubtext: 'DROP IT? NO — SEAL, FLOAT & SINK IT!',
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
