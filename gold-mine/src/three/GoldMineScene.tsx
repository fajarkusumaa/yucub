import React, {useEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {Scene3SteppedBenches, Scene4SteepRamp} from './BenchesAndRampScenes';
import {
  createGoldMineMaterials,
  mulberry32,
  STRATA,
  VoxelArrow,
  VoxelSurveyTruck,
} from './sharedAssets';
import {
  Scene6RoadSafety,
  SpiralPitAmphitheater,
} from './SpiralAndFinaleScenes';

type CameraKeyframe = {
  readonly frame: number;
  readonly pos: readonly [number, number, number];
  readonly target: readonly [number, number, number];
  readonly horizonWorldY: number;
};

const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  // Scene 1 (0..150): High 3/4 isometric wide view showing desert rim + 500m strata cutaway + gold vein
  {frame: 0, pos: [2.15, 1.55, 15.6], target: [0.0, -0.78, 0.0], horizonWorldY: 1.05},
  {frame: 132, pos: [1.55, 0.85, 14.2], target: [0.0, -0.92, 0.0], horizonWorldY: 1.05},
  {frame: 149, pos: [1.45, 0.72, 13.9], target: [0.0, -0.95, 0.0], horizonWorldY: 1.05},
  // Scene 2 (150..390): Push in onto sheer 90-degree cliff walls, cracks & collapse
  {frame: 150, pos: [1.25, 0.68, 13.7], target: [0.0, -0.7, 0.0], horizonWorldY: 1.05},
  {frame: 186, pos: [0.95, 0.65, 13.4], target: [0.0, -0.58, 0.0], horizonWorldY: 1.05},
  {frame: 270, pos: [0.85, 0.48, 13.6], target: [0.0, -0.72, 0.0], horizonWorldY: 1.05},
  {frame: 389, pos: [1.1, 0.58, 13.9], target: [0.0, -0.68, 0.0], horizonWorldY: 1.05},
  // Scene 3 (390..660): Wide 3/4 view pulling slightly back to show stepped terraces & catch ledges
  {frame: 390, pos: [1.6, 1.35, 15.2], target: [0.0, -0.68, 0.0], horizonWorldY: 1.05},
  {frame: 520, pos: [-1.45, 1.25, 15.0], target: [0.0, -0.68, 0.0], horizonWorldY: 1.05},
  {frame: 659, pos: [-0.85, 1.1, 14.6], target: [0.0, -0.74, 0.0], horizonWorldY: 1.05},
  // Scene 4 (660..990): Tight side-elevation cutaway of steep straight ramp + straining 400-ton haul trucks
  {frame: 660, pos: [0.35, 0.52, 12.8], target: [0.0, -0.56, 0.0], horizonWorldY: 1.05},
  {frame: 820, pos: [0.15, 0.35, 12.1], target: [0.05, -0.62, 0.0], horizonWorldY: 1.05},
  {frame: 989, pos: [0.25, 0.42, 12.4], target: [0.0, -0.6, 0.0], horizonWorldY: 1.05},
  // Scene 5 (990..1320): High orbiting crane shot overlooking full conical pit as spiral road unspools!
  {frame: 990, pos: [4.8, 7.6, 11.4], target: [0.0, -0.45, 0.0], horizonWorldY: 1.55},
  {frame: 1155, pos: [0.0, 7.8, 12.2], target: [0.0, -0.45, 0.0], horizonWorldY: 1.55},
  {frame: 1319, pos: [-4.6, 7.4, 11.2], target: [0.0, -0.45, 0.0], horizonWorldY: 1.55},
  // Scene 6 (1320..1560): Close-up 3/4 tracking shot of two-lane spiral road shelf (berm + inward drain!)
  {frame: 1320, pos: [-1.15, 1.18, 8.2], target: [0.08, -0.32, 0.0], horizonWorldY: 1.02},
  {frame: 1440, pos: [-0.65, 1.02, 7.8], target: [0.12, -0.38, 0.0], horizonWorldY: 1.02},
  {frame: 1559, pos: [-0.45, 0.96, 7.9], target: [0.15, -0.38, 0.0], horizonWorldY: 1.02},
  // Scene 7 (1560..1680): Grand sunlit isometric orbit over entire completed open-pit gold mine
  {frame: 1560, pos: [-3.8, 7.2, 12.0], target: [0.0, -0.42, 0.0], horizonWorldY: 1.55},
  {frame: 1679, pos: [0.8, 7.6, 12.6], target: [0.0, -0.42, 0.0], horizonWorldY: 1.55},
  // Scene 8 (1680..1800): Gentle celebratory orbit with achievement plaque & rim sparkles
  {frame: 1680, pos: [0.8, 7.6, 12.6], target: [0.0, -0.42, 0.0], horizonWorldY: 1.55},
  {frame: 1800, pos: [3.2, 7.8, 12.8], target: [0.0, -0.42, 0.0], horizonWorldY: 1.55},
];

function sampleCamera(frame: number): {
  pos: [number, number, number];
  target: [number, number, number];
  horizonWorldY: number;
} {
  let idx = 0;
  for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
    if (frame >= CAMERA_KEYFRAMES[i].frame) {
      idx = i;
    }
  }
  const a = CAMERA_KEYFRAMES[idx];
  const b = CAMERA_KEYFRAMES[Math.min(CAMERA_KEYFRAMES.length - 1, idx + 1)];
  const span = Math.max(1, b.frame - a.frame);
  const t =
    span <= 1
      ? 0
      : interpolate(frame, [a.frame, a.frame + span], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.32, 0, 0.24, 1),
        });

  // Tactile seismic micro-shake synced to Scene 2 cliff fracture & rubble impact (frames 228..304)
  const shakeAmp =
    frame >= 228 && frame <= 304
      ? interpolate(frame, [228, 240, 266, 304], [0, 0.11, 0.085, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const sx = Math.sin(frame * 4.1) * shakeAmp;
  const sy = Math.cos(frame * 5.3) * shakeAmp * 0.85;

  return {
    pos: [
      a.pos[0] + (b.pos[0] - a.pos[0]) * t + sx,
      a.pos[1] + (b.pos[1] - a.pos[1]) * t + sy,
      a.pos[2] + (b.pos[2] - a.pos[2]) * t,
    ],
    target: [
      a.target[0] + (b.target[0] - a.target[0]) * t,
      a.target[1] + (b.target[1] - a.target[1]) * t,
      a.target[2] + (b.target[2] - a.target[2]) * t,
    ],
    horizonWorldY: a.horizonWorldY + (b.horizonWorldY - a.horizonWorldY) * t,
  };
}

type DebrisChunk = {
  readonly id: number;
  readonly side: -1 | 1;
  readonly startFrame: number;
  readonly startX: number;
  readonly startY: number;
  readonly startZ: number;
  readonly endX: number;
  readonly endY: number;
  readonly endZ: number;
  readonly size: readonly [number, number, number];
  readonly rotSpeed: readonly [number, number, number];
  readonly stratumIdx: number;
};

type GoldNugget = {
  readonly pos: readonly [number, number, number];
  readonly size: readonly [number, number, number];
  readonly rotY: number;
};

type DustPuff = {
  readonly id: number;
  readonly startFrame: number;
  readonly x: number;
  readonly z: number;
  readonly riseHeight: number;
  readonly driftX: number;
  readonly maxScale: number;
};

const CameraRig: React.FC<{
  frame: number;
  skyMat: THREE.ShaderMaterial;
}> = ({frame, skyMat}) => {
  const camera = useThree((s) => s.camera);
  const {pos, target, horizonWorldY} = sampleCamera(frame);

  const dist = Math.hypot(
    pos[0] - target[0],
    pos[1] - target[1],
    pos[2] - target[2],
  );
  const halfH = dist * Math.tan((18 * Math.PI) / 180);
  const isHighOverhead =
    (frame >= 990 && frame < 1320) || frame >= 1560;
  const horizonUv = isHighOverhead
    ? 0.72
    : 0.5 + (horizonWorldY - target[1]) / (2 * halfH);

  skyMat.uniforms.uHorizonUv.value = Math.max(0.2, Math.min(0.86, horizonUv));
  skyMat.uniforms.uTime.value = frame / 30;
  const alertS2 = interpolate(
    frame,
    [150, 175, 250, 380, 392],
    [0, 0.55, 0.9, 0.5, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const alertS4 = interpolate(
    frame,
    [660, 690, 820, 980, 992],
    [0, 0.45, 0.72, 0.45, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  skyMat.uniforms.uAlertTint.value = Math.max(alertS2, alertS4);
  skyMat.uniforms.uGridOpacity.value = isHighOverhead ? 0.25 : 0.62;

  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 36;
    camera.near = 0.2;
    camera.far = 75;
    camera.updateProjectionMatrix();
  }
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(target[0], target[1], target[2]);
  camera.updateMatrixWorld(true);

  useEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(target[0], target[1], target[2]);
    camera.updateMatrixWorld(true);
  }, [camera, pos, target]);

  return null;
};

export const GoldMineScene: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / 30;
  const mats = useMemo(() => createGoldMineMaterials(), []);

  // Deterministic gold vein clusters for Scenes 1-2
  const goldNuggets = useMemo<readonly GoldNugget[]>(() => {
    const rng = mulberry32(7971);
    const items: GoldNugget[] = [];
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const x = -0.72 + t * 1.44 + (rng() - 0.5) * 0.14;
      const y = -2.14 + Math.sin(t * Math.PI) * 0.22 + (rng() - 0.5) * 0.14;
      const z = -0.22 + rng() * 1.12;
      const sx = 0.2 + rng() * 0.22;
      const sy = 0.16 + rng() * 0.22;
      const sz = 0.2 + rng() * 0.22;
      items.push({
        pos: [x, y, z],
        size: [sx, sy, sz],
        rotY: (rng() - 0.5) * 0.45,
      });
    }
    const seamCoords: readonly (readonly [number, number, number, number])[] = [
      [-0.68, -2.26, 0.34, 0.17],
      [-0.32, -2.18, 0.38, 0.2],
      [0.06, -2.24, 0.42, 0.22],
      [0.44, -2.19, 0.36, 0.19],
      [0.72, -2.29, 0.26, 0.16],
      [-1.08, -2.34, 0.24, 0.14],
      [1.06, -2.35, 0.22, 0.13],
    ];
    for (const [sx, sy, w, h] of seamCoords) {
      items.push({
        pos: [sx, sy, 1.01],
        size: [w, h, 0.18],
        rotY: 0,
      });
    }
    return items;
  }, []);

  // Deterministic falling rock chunks for Scene 2
  const debrisChunks = useMemo<readonly DebrisChunk[]>(() => {
    const rng = mulberry32(4209);
    const chunks: DebrisChunk[] = [];
    for (let i = 0; i < 46; i++) {
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
      const stratumIdx = Math.floor(rng() * 4);
      const stratum = STRATA[stratumIdx];
      const startY =
        stratum.yMin + rng() * (stratum.yMax - stratum.yMin) + 0.06;
      const startX = side * (0.86 + rng() * 0.52);
      const startZ = -0.45 + rng() * 1.32;
      const startFrame = 224 + Math.floor(rng() * 68);
      const spread = (rng() - 0.5) * 1.48;
      const domeBoost = Math.max(0, 1 - Math.abs(spread) / 0.85) * 0.72;
      const baseSize = 0.18 + rng() * 0.24;
      chunks.push({
        id: i,
        side,
        startFrame,
        startX,
        startY,
        startZ,
        endX: spread,
        endY: -2.02 + domeBoost * (0.45 + rng() * 0.55),
        endZ: -0.42 + rng() * 1.3,
        size: [
          baseSize * (0.85 + rng() * 0.45),
          baseSize * (0.75 + rng() * 0.45),
          baseSize * (0.85 + rng() * 0.4),
        ],
        rotSpeed: [
          (rng() - 0.5) * 7.5,
          (rng() - 0.5) * 6.0,
          (rng() - 0.5) * 7.5,
        ],
        stratumIdx,
      });
    }
    return chunks;
  }, []);

  // Deterministic dust puffs for Scene 2
  const dustPuffs = useMemo<readonly DustPuff[]>(() => {
    const rng = mulberry32(9912);
    return Array.from({length: 20}, (_, id) => ({
      id,
      startFrame: 252 + Math.floor(rng() * 58),
      x: (rng() - 0.5) * 1.45,
      z: -0.25 + rng() * 1.25,
      riseHeight: 1.05 + rng() * 1.35,
      driftX: (rng() - 0.5) * 0.6,
      maxScale: 0.28 + rng() * 0.34,
    }));
  }, []);

  // Dynamic shader uniform updates
  const goldPulse = 0.28 + 0.16 * Math.sin(timeSec * 4.2);
  mats.goldOre.uniforms.uEmissiveStrength.value =
    frame > 275 && frame < 390
      ? interpolate(frame, [275, 325], [goldPulse, 0.1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : goldPulse;

  mats.forceRed.uniforms.uEmissiveStrength.value =
    0.35 + 0.25 * Math.sin(timeSec * 8.5);
  mats.crackGlow.uniforms.uEmissiveStrength.value =
    0.55 + 0.35 * Math.sin(timeSec * 11.0);

  // Scene 1-2 Animation State
  const guideReveal = interpolate(frame, [28, 62], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const guideFade = interpolate(frame, [142, 152], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const guideOpacity = guideReveal * guideFade;

  const gravityArrowScale = interpolate(
    frame,
    [156, 170, 276, 296],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const shearArrowScale = interpolate(
    frame,
    [172, 188, 286, 306],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const arrowBob = Math.sin(timeSec * 9.0) * 0.065;

  const crackProgress = interpolate(frame, [194, 232], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.2, 0.85, 0.3, 1),
  });
  const crackFade = interpolate(frame, [252, 284], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  mats.crackGlow.uniforms.uOpacity.value = crackFade;

  const collapseEase = Easing.bezier(0.45, 0, 0.85, 0.68);
  const leftTierSlides = [
    interpolate(frame, [238, 304], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: collapseEase}),
    interpolate(frame, [230, 296], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: collapseEase}),
    interpolate(frame, [222, 286], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: collapseEase}),
  ];
  const rightTierSlides = [
    interpolate(frame, [244, 310], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: collapseEase}),
    interpolate(frame, [235, 300], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: collapseEase}),
    interpolate(frame, [227, 290], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: collapseEase}),
  ];
  const rightWedgeSlide = rightTierSlides[0];
  const tripodWobble =
    frame >= 202 && frame < 236 ? Math.sin(frame * 2.4) * 0.14 : 0;

  const wallDepth = 3.1;
  const wallCenterZ = -0.5;
  const backWallDepth = 1.4;
  const backWallCenterZ = -1.35;
  const shaftFrontDepth = 1.7;
  const shaftFrontCenterZ = 0.2;

  return (
    <>
      <CameraRig frame={frame} skyMat={mats.sky} />

      {/* Full-screen ordered-dithered Desert Sunset Sky & Subterranean Blueprint Backdrop */}
      <mesh frustumCulled={false} renderOrder={-100} material={mats.sky}>
        <planeGeometry args={[2, 2]} />
      </mesh>

      {/* ================================================================= */}
      {/* SCENES 1 & 2 (frames 0..389): Straight Shaft Idea & Cliff Collapse */}
      {/* ================================================================= */}
      {frame < 390 && (
        <group>
          <mesh
            position={[0, -2.535, wallCenterZ]}
            material={mats.bedrockFloor}
          >
            <boxGeometry args={[5.5, 0.83, wallDepth]} />
          </mesh>
          <mesh position={[0, -2.535, wallCenterZ]} material={mats.outline}>
            <boxGeometry args={[5.5, 0.83, wallDepth]} />
          </mesh>

          {STRATA.map((s, idx) => {
            const h = s.yMax - s.yMin;
            const cy = (s.yMin + s.yMax) / 2;
            const mat = mats.strataMats[idx];
            const isLowerWall = idx >= 3;

            return (
              <group key={s.id}>
                <mesh position={[-2.135, cy, wallCenterZ]} material={mat}>
                  <boxGeometry args={[1.23, h, wallDepth]} />
                </mesh>
                <mesh
                  position={[-2.135, cy, wallCenterZ]}
                  material={mats.outline}
                >
                  <boxGeometry args={[1.23, h, wallDepth]} />
                </mesh>

                <mesh position={[2.135, cy, wallCenterZ]} material={mat}>
                  <boxGeometry args={[1.23, h, wallDepth]} />
                </mesh>
                <mesh
                  position={[2.135, cy, wallCenterZ]}
                  material={mats.outline}
                >
                  <boxGeometry args={[1.23, h, wallDepth]} />
                </mesh>

                <mesh position={[0, cy, backWallCenterZ]} material={mat}>
                  <boxGeometry args={[3.04, h, backWallDepth]} />
                </mesh>
                <mesh
                  position={[0, cy, backWallCenterZ]}
                  material={mats.outline}
                >
                  <boxGeometry args={[3.04, h, backWallDepth]} />
                </mesh>

                {isLowerWall && (
                  <>
                    <mesh
                      position={[-1.17, cy, shaftFrontCenterZ]}
                      material={mat}
                    >
                      <boxGeometry args={[0.7, h, shaftFrontDepth]} />
                    </mesh>
                    <mesh
                      position={[-1.17, cy, shaftFrontCenterZ]}
                      material={mats.outline}
                    >
                      <boxGeometry args={[0.7, h, shaftFrontDepth]} />
                    </mesh>
                    <mesh
                      position={[1.17, cy, shaftFrontCenterZ]}
                      material={mat}
                    >
                      <boxGeometry args={[0.7, h, shaftFrontDepth]} />
                    </mesh>
                    <mesh
                      position={[1.17, cy, shaftFrontCenterZ]}
                      material={mats.outline}
                    >
                      <boxGeometry args={[0.7, h, shaftFrontDepth]} />
                    </mesh>
                  </>
                )}
              </group>
            );
          })}

          {STRATA.slice(0, 3).map((s, idx) => {
            const h = s.yMax - s.yMin;
            const baseY = (s.yMin + s.yMax) / 2;
            const mat = mats.strataMats[idx];
            const lSlide = leftTierSlides[idx];
            const rSlide = rightTierSlides[idx];
            const dropL = idx === 2 ? 1.38 : idx === 1 ? 1.72 : 2.12;
            const dropR = idx === 2 ? 1.34 : idx === 1 ? 1.66 : 2.04;
            const shiftX = idx === 2 ? 0.72 : idx === 1 ? 0.62 : 0.48;
            const rotL = -(0.52 + idx * 0.24) * lSlide;
            const rotR = (0.48 + idx * 0.26) * rSlide;

            return (
              <group key={`collapse-tier-${s.id}`}>
                <group
                  position={[
                    -1.17 + lSlide * shiftX,
                    baseY - lSlide * dropL,
                    shaftFrontCenterZ + lSlide * (idx === 1 ? 0.14 : -0.06),
                  ]}
                  rotation={[lSlide * 0.14, 0, rotL]}
                >
                  <mesh material={mat}>
                    <boxGeometry args={[0.7, h, shaftFrontDepth]} />
                  </mesh>
                  <mesh material={mats.outline}>
                    <boxGeometry args={[0.7, h, shaftFrontDepth]} />
                  </mesh>
                </group>

                <group
                  position={[
                    1.17 - rSlide * (shiftX + 0.04),
                    baseY - rSlide * dropR,
                    shaftFrontCenterZ + rSlide * (idx === 0 ? 0.12 : -0.08),
                  ]}
                  rotation={[-rSlide * 0.12, 0, rotR]}
                >
                  <mesh material={mat}>
                    <boxGeometry args={[0.7, h, shaftFrontDepth]} />
                  </mesh>
                  <mesh material={mats.outline}>
                    <boxGeometry args={[0.7, h, shaftFrontDepth]} />
                  </mesh>

                  {idx === 0 && (
                    <group
                      position={[0.04, h / 2, 0.25]}
                      rotation={[0, 0, tripodWobble + rightWedgeSlide * 0.85]}
                    >
                      <mesh
                        position={[-0.08, 0.14, 0]}
                        rotation={[0, 0, -0.22]}
                        material={mats.tripodOrange}
                      >
                        <boxGeometry args={[0.05, 0.3, 0.05]} />
                      </mesh>
                      <mesh
                        position={[0.08, 0.14, 0]}
                        rotation={[0, 0, 0.22]}
                        material={mats.tripodOrange}
                      >
                        <boxGeometry args={[0.05, 0.3, 0.05]} />
                      </mesh>
                      <mesh position={[0, 0.32, 0]} material={mats.truckYellow}>
                        <boxGeometry args={[0.16, 0.12, 0.12]} />
                      </mesh>
                      <mesh position={[0, 0.32, 0]} material={mats.thinOutline}>
                        <boxGeometry args={[0.16, 0.12, 0.12]} />
                      </mesh>
                    </group>
                  )}
                </group>
              </group>
            );
          })}

          {STRATA.map((s, idx) => {
            const sliceStart = 56 + idx * 12;
            const sliceEnd = sliceStart + 22;
            const opacity = interpolate(frame, [sliceStart, sliceEnd], [1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const liftY = interpolate(
              frame,
              [sliceStart, sliceEnd],
              [0, 0.24],
              {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: Easing.bezier(0.25, 0.8, 0.25, 1),
              },
            );
            mats.plugMats[idx].uniforms.uOpacity.value = opacity;
            if (opacity <= 0.02) {
              return null;
            }
            const h = s.yMax - s.yMin;
            const cy = (s.yMin + s.yMax) / 2;
            return (
              <mesh
                key={`plug-${s.id}`}
                position={[0, cy + liftY, shaftFrontCenterZ]}
                material={mats.plugMats[idx]}
              >
                <boxGeometry args={[1.64, h - 0.005, shaftFrontDepth]} />
              </mesh>
            );
          })}

          <VoxelSurveyTruck position={[-2.08, 1.05, 0.22]} mats={mats} />

          {[
            {pos: [-2.48, 1.13, -0.35] as const, size: [0.32, 0.18, 0.26] as const, shrub: false},
            {pos: [-1.72, 1.11, -0.68] as const, size: [0.22, 0.14, 0.22] as const, shrub: true},
            {pos: [2.12, 1.15, 0.18] as const, size: [0.36, 0.22, 0.28] as const, shrub: false},
            {pos: [2.42, 1.11, -0.42] as const, size: [0.24, 0.16, 0.24] as const, shrub: true},
            {pos: [1.85, 1.1, -0.95] as const, size: [0.28, 0.14, 0.22] as const, shrub: false},
          ].map((prop, i) => (
            <group key={`prop-${i}`} position={prop.pos}>
              <mesh
                material={prop.shrub ? mats.shrubGreen : mats.strataMats[1]}
              >
                <boxGeometry args={prop.size} />
              </mesh>
              <mesh material={mats.thinOutline}>
                <boxGeometry args={prop.size} />
              </mesh>
            </group>
          ))}

          <group>
            {goldNuggets.map((g, i) => (
              <group
                key={`gold-${i}`}
                position={g.pos}
                rotation={[0, g.rotY, 0]}
              >
                <mesh material={mats.goldOre}>
                  <boxGeometry args={g.size} />
                </mesh>
                <mesh material={mats.thinOutline}>
                  <boxGeometry args={g.size} />
                </mesh>
              </group>
            ))}

            {frame < 270 &&
              [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                const phase = (timeSec * 0.9 + i * 0.37) % 1;
                const x = -0.7 + ((i * 0.23) % 1.4);
                const y = -1.95 + phase * 0.95;
                const z = 0.25 + Math.sin(i * 2.1) * 0.45;
                const sc = Math.sin(phase * Math.PI) * 0.085;
                return (
                  <mesh
                    key={`glint-${i}`}
                    position={[x, y, z]}
                    scale={sc}
                    material={mats.goldOre}
                  >
                    <boxGeometry args={[1, 1, 1]} />
                  </mesh>
                );
              })}
          </group>

          {guideOpacity > 0.02 && (
            <group>
              {[-0.82, 0.82].map((gx, gi) => (
                <group key={`rail-${gi}`}>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((seg) => {
                    const segTop = 1.06 - seg * 0.32;
                    if (guideReveal < seg / 9.5) return null;
                    return (
                      <mesh
                        key={`seg-${seg}`}
                        position={[gx, segTop - 0.1, 1.09]}
                        material={mats.guideCyan}
                      >
                        <boxGeometry args={[0.065, 0.18, 0.065]} />
                      </mesh>
                    );
                  })}
                </group>
              ))}
            </group>
          )}

          {gravityArrowScale > 0.01 && (
            <group>
              <VoxelArrow
                position={[-1.38, 1.38 + arrowBob, 0.65]}
                scale={gravityArrowScale * 0.66}
                mat={mats.forceRed}
                outlineMat={mats.thinOutline}
              />
              <VoxelArrow
                position={[1.38, 1.38 - arrowBob, 0.65]}
                scale={gravityArrowScale * 0.66}
                mat={mats.forceRed}
                outlineMat={mats.thinOutline}
              />
            </group>
          )}

          {shearArrowScale > 0.01 && (
            <group>
              <VoxelArrow
                position={[-1.22 + arrowBob * 0.6, 0.12, 1.15]}
                rotation={[0, 0, Math.PI * 0.38]}
                scale={shearArrowScale * 0.76}
                mat={mats.forceRed}
                outlineMat={mats.thinOutline}
              />
              <VoxelArrow
                position={[-1.22 + arrowBob * 0.6, -0.78, 1.15]}
                rotation={[0, 0, Math.PI * 0.42]}
                scale={shearArrowScale * 0.72}
                mat={mats.forceRed}
                outlineMat={mats.thinOutline}
              />
              <VoxelArrow
                position={[1.22 - arrowBob * 0.6, 0.12, 1.15]}
                rotation={[0, 0, -Math.PI * 0.38]}
                scale={shearArrowScale * 0.76}
                mat={mats.forceRed}
                outlineMat={mats.thinOutline}
              />
              <VoxelArrow
                position={[1.22 - arrowBob * 0.6, -0.78, 1.15]}
                rotation={[0, 0, -Math.PI * 0.42]}
                scale={shearArrowScale * 0.72}
                mat={mats.forceRed}
                outlineMat={mats.thinOutline}
              />
            </group>
          )}

          {crackProgress > 0.01 && crackFade > 0.02 && (
            <group>
              {[-1, 1].map((side) =>
                [0, 1, 2, 3, 4, 5].map((step) => {
                  if (crackProgress < step / 5.5) return null;
                  const jitter = step % 2 === 0 ? 0.06 : -0.05;
                  const cx = side * (1.52 - step * 0.11 + jitter);
                  const cy = 0.96 - step * 0.31;
                  return (
                    <mesh
                      key={`crack-${side}-${step}`}
                      position={[cx, cy, 1.08]}
                      rotation={[0, 0, side * 0.34]}
                      material={mats.crackGlow}
                    >
                      <boxGeometry args={[0.09, 0.36, 0.07]} />
                    </mesh>
                  );
                }),
              )}
            </group>
          )}

          {frame >= 224 &&
            debrisChunks.map((c) => {
              if (frame < c.startFrame) return null;
              const fallDur = 36;
              const elapsed = frame - c.startFrame;
              const t = Math.min(1, elapsed / fallDur);
              const bounce =
                elapsed > fallDur && elapsed < fallDur + 12
                  ? Math.sin(((elapsed - fallDur) / 12) * Math.PI) * 0.14
                  : 0;
              const x = c.startX + (c.endX - c.startX) * Math.pow(t, 0.72);
              const y = c.startY + (c.endY - c.startY) * (t * t) + bounce;
              const z = c.startZ + (c.endZ - c.startZ) * t;
              const spinT = Math.min(1.15, elapsed / fallDur);
              return (
                <group
                  key={`debris-${c.id}`}
                  position={[x, y, z]}
                  rotation={[
                    c.rotSpeed[0] * spinT,
                    c.rotSpeed[1] * spinT,
                    c.rotSpeed[2] * spinT,
                  ]}
                >
                  <mesh material={mats.strataMats[c.stratumIdx]}>
                    <boxGeometry args={c.size} />
                  </mesh>
                  <mesh material={mats.thinOutline}>
                    <boxGeometry args={c.size} />
                  </mesh>
                </group>
              );
            })}

          {frame >= 252 &&
            dustPuffs.map((p) => {
              const age = frame - p.startFrame;
              if (age < 0 || age > 72) return null;
              const u = age / 72;
              const scale =
                p.maxScale *
                Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) *
                (1 - Math.max(0, (u - 0.55) / 0.45));
              if (scale <= 0.03) return null;
              return (
                <mesh
                  key={`dust-${p.id}`}
                  position={[
                    p.x + u * p.driftX,
                    -1.85 + u * p.riseHeight,
                    p.z,
                  ]}
                  scale={scale}
                  rotation={[u * 1.2, u * 1.6, 0]}
                  material={mats.dustMat}
                >
                  <boxGeometry args={[1, 1, 1]} />
                </mesh>
              );
            })}
        </group>
      )}

      {/* ================================================================= */}
      {/* SCENE 3 (390..659): Carving Giant Stepped Terraces (Benches)      */}
      {/* ================================================================= */}
      {frame >= 390 && frame < 660 && (
        <Scene3SteppedBenches frame={frame} timeSec={timeSec} mats={mats} />
      )}

      {/* ================================================================= */}
      {/* SCENE 4 (660..989): 400-Ton Haul Trucks on Steep Straight Ramp    */}
      {/* ================================================================= */}
      {frame >= 660 && frame < 990 && (
        <Scene4SteepRamp frame={frame} timeSec={timeSec} mats={mats} />
      )}

      {/* ================================================================= */}
      {/* SCENES 5, 7 & 8 (990..1319, 1560..1800): Full Spiral Open Pit     */}
      {/* ================================================================= */}
      {((frame >= 990 && frame < 1320) || frame >= 1560) && (
        <SpiralPitAmphitheater frame={frame} timeSec={timeSec} mats={mats} />
      )}

      {/* ================================================================= */}
      {/* SCENE 6 (1320..1559): Close-Up Berm, Two-Way Flow & Inward Drain  */}
      {/* ================================================================= */}
      {frame >= 1320 && frame < 1560 && (
        <Scene6RoadSafety frame={frame} timeSec={timeSec} mats={mats} />
      )}
    </>
  );
};
