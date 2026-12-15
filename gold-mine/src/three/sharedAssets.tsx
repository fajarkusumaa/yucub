import React from 'react';
import * as THREE from 'three';
import {
  createDesertSkyMaterial,
  createPixelDitherMaterial,
  createPixelOutlineMaterial,
} from './PixelDitherMaterial';

/** Deterministic PRNG for rockfall chunks, gold clusters, dust, water & confetti */
export function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type StratumDef = {
  readonly id: string;
  readonly yMin: number;
  readonly yMax: number;
  readonly baseHex: string;
  readonly shadowHex: string;
  readonly highlightHex: string;
};

export const STRATA: readonly StratumDef[] = [
  {
    id: 'topsoil',
    yMin: 0.76,
    yMax: 1.05,
    baseHex: '#d97736',
    shadowHex: '#7c3715',
    highlightHex: '#f5a864',
  },
  {
    id: 'sandstone',
    yMin: 0.06,
    yMax: 0.76,
    baseHex: '#b9592c',
    shadowHex: '#632912',
    highlightHex: '#df814f',
  },
  {
    id: 'shale',
    yMin: -0.76,
    yMax: 0.06,
    baseHex: '#8d4d31',
    shadowHex: '#462214',
    highlightHex: '#b87250',
  },
  {
    id: 'slate',
    yMin: -1.54,
    yMax: -0.76,
    baseHex: '#556078',
    shadowHex: '#232938',
    highlightHex: '#808ea9',
  },
  {
    id: 'bedrock',
    yMin: -2.12,
    yMax: -1.54,
    baseHex: '#333b50',
    shadowHex: '#151925',
    highlightHex: '#54607d',
  },
];

export function createGoldMineMaterials() {
  const sky = createDesertSkyMaterial();
  const outline = createPixelOutlineMaterial(0.036, '#090d1a');
  const thinOutline = createPixelOutlineMaterial(0.022, '#090d1a');

  const strataMats = STRATA.map((s) =>
    createPixelDitherMaterial({
      baseHex: s.baseHex,
      shadowHex: s.shadowHex,
      highlightHex: s.highlightHex,
      doubleSided: true,
    }),
  );

  const plugMats = STRATA.map((s) =>
    createPixelDitherMaterial({
      baseHex: s.baseHex,
      shadowHex: s.shadowHex,
      highlightHex: s.highlightHex,
      opacity: 1,
    }),
  );

  const bedrockFloor = createPixelDitherMaterial({
    baseHex: '#2c3447',
    shadowHex: '#131722',
    highlightHex: '#4b5773',
  });

  const goldOre = createPixelDitherMaterial({
    baseHex: '#facc15',
    shadowHex: '#a16207',
    highlightHex: '#fef08a',
    emissiveHex: '#fde047',
    emissiveStrength: 0.32,
    depthShade: false,
  });

  const guideCyan = createPixelDitherMaterial({
    baseHex: '#38bdf8',
    shadowHex: '#0284c7',
    highlightHex: '#e0f2fe',
    emissiveHex: '#38bdf8',
    emissiveStrength: 0.72,
    depthShade: false,
  });

  const forceRed = createPixelDitherMaterial({
    baseHex: '#ef4444',
    shadowHex: '#991b1b',
    highlightHex: '#fca5a5',
    emissiveHex: '#ff3b3b',
    emissiveStrength: 0.45,
    depthShade: false,
  });

  const safeGreen = createPixelDitherMaterial({
    baseHex: '#22c55e',
    shadowHex: '#15803d',
    highlightHex: '#86efac',
    emissiveHex: '#4ade80',
    emissiveStrength: 0.36,
    depthShade: false,
  });

  const crackGlow = createPixelDitherMaterial({
    baseHex: '#ff4d2e',
    shadowHex: '#991b1b',
    highlightHex: '#fde047',
    emissiveHex: '#ff5722',
    emissiveStrength: 0.85,
    depthShade: false,
  });

  const heatGlow = createPixelDitherMaterial({
    baseHex: '#ff5500',
    shadowHex: '#9a3412',
    highlightHex: '#fef08a',
    emissiveHex: '#ff6a00',
    emissiveStrength: 0.85,
    depthShade: false,
  });

  const truckYellow = createPixelDitherMaterial({
    baseHex: '#f59e0b',
    shadowHex: '#92400e',
    highlightHex: '#fde68a',
    depthShade: false,
  });

  const darkMetal = createPixelDitherMaterial({
    baseHex: '#2b3444',
    shadowHex: '#0f172a',
    highlightHex: '#56647a',
    depthShade: false,
  });

  const tireRubber = createPixelDitherMaterial({
    baseHex: '#1f2430',
    shadowHex: '#090c12',
    highlightHex: '#3f485c',
    depthShade: false,
  });

  const glassCyan = createPixelDitherMaterial({
    baseHex: '#7dd3fc',
    shadowHex: '#0369a1',
    highlightHex: '#f0f9ff',
    emissiveHex: '#7dd3fc',
    emissiveStrength: 0.25,
    depthShade: false,
  });

  const roadGravel = createPixelDitherMaterial({
    baseHex: '#737d8f',
    shadowHex: '#394150',
    highlightHex: '#a5b0c4',
    doubleSided: true,
    depthShade: false,
  });

  const spiralHighlight = createPixelDitherMaterial({
    baseHex: '#38bdf8',
    shadowHex: '#0369a1',
    highlightHex: '#bae6fd',
    emissiveHex: '#22d3ee',
    emissiveStrength: 0.45,
    doubleSided: true,
    depthShade: false,
  });

  const bermRock = createPixelDitherMaterial({
    baseHex: '#c48349',
    shadowHex: '#6b3e1b',
    highlightHex: '#f4be84',
    emissiveHex: '#f59e0b',
    emissiveStrength: 0,
    depthShade: false,
  });

  const waterBlue = createPixelDitherMaterial({
    baseHex: '#38bdf8',
    shadowHex: '#0284c7',
    highlightHex: '#e0f2fe',
    emissiveHex: '#38bdf8',
    emissiveStrength: 0.4,
    depthShade: false,
  });

  const shrubGreen = createPixelDitherMaterial({
    baseHex: '#658038',
    shadowHex: '#2f3d18',
    highlightHex: '#94b357',
    depthShade: false,
  });

  const tripodOrange = createPixelDitherMaterial({
    baseHex: '#f97316',
    shadowHex: '#9a3412',
    highlightHex: '#fed7aa',
    depthShade: false,
  });

  const dustMat = createPixelDitherMaterial({
    baseHex: '#d4b08c',
    shadowHex: '#8a6b4f',
    highlightHex: '#f5dec6',
    opacity: 0.85,
    depthShade: false,
  });

  const exhaustMat = createPixelDitherMaterial({
    baseHex: '#525b6b',
    shadowHex: '#1f2430',
    highlightHex: '#94a3b8',
    opacity: 0.88,
    depthShade: false,
  });

  return {
    sky,
    outline,
    thinOutline,
    strataMats,
    plugMats,
    bedrockFloor,
    goldOre,
    guideCyan,
    forceRed,
    safeGreen,
    crackGlow,
    heatGlow,
    truckYellow,
    darkMetal,
    tireRubber,
    glassCyan,
    roadGravel,
    spiralHighlight,
    bermRock,
    waterBlue,
    shrubGreen,
    tripodOrange,
    dustMat,
    exhaustMat,
  };
}

export type GoldMineMaterials = ReturnType<typeof createGoldMineMaterials>;

/** Chunky 3D Voxel Force Arrow pointing -Y by default */
export const VoxelArrow: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  mat: THREE.ShaderMaterial;
  outlineMat: THREE.ShaderMaterial;
}> = ({position, rotation = [0, 0, 0], scale = 1, mat, outlineMat}) => {
  if (scale <= 0.01) {
    return null;
  }
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.34, 0]} material={mat}>
        <boxGeometry args={[0.16, 0.58, 0.16]} />
      </mesh>
      <mesh position={[0, 0.34, 0]} material={outlineMat}>
        <boxGeometry args={[0.16, 0.58, 0.16]} />
      </mesh>
      <mesh position={[0, -0.02, 0]} material={mat}>
        <boxGeometry args={[0.42, 0.16, 0.22]} />
      </mesh>
      <mesh position={[0, -0.02, 0]} material={outlineMat}>
        <boxGeometry args={[0.42, 0.16, 0.22]} />
      </mesh>
      <mesh position={[0, -0.17, 0]} material={mat}>
        <boxGeometry args={[0.26, 0.15, 0.2]} />
      </mesh>
      <mesh position={[0, -0.17, 0]} material={outlineMat}>
        <boxGeometry args={[0.26, 0.15, 0.2]} />
      </mesh>
      <mesh position={[0, -0.3, 0]} material={mat}>
        <boxGeometry args={[0.12, 0.12, 0.16]} />
      </mesh>
      <mesh position={[0, -0.3, 0]} material={outlineMat}>
        <boxGeometry args={[0.12, 0.12, 0.16]} />
      </mesh>
    </group>
  );
};

/** Miniature Voxel Mining Survey Pickup Truck on the desert rim for instant 500m scale */
export const VoxelSurveyTruck: React.FC<{
  position: [number, number, number];
  mats: GoldMineMaterials;
}> = ({position, mats}) => {
  return (
    <group position={position} scale={0.78}>
      <mesh position={[0, 0.16, 0]} material={mats.truckYellow}>
        <boxGeometry args={[0.72, 0.18, 0.34]} />
      </mesh>
      <mesh position={[0, 0.16, 0]} material={mats.thinOutline}>
        <boxGeometry args={[0.72, 0.18, 0.34]} />
      </mesh>
      <mesh position={[0.14, 0.32, 0]} material={mats.truckYellow}>
        <boxGeometry args={[0.3, 0.18, 0.3]} />
      </mesh>
      <mesh position={[0.14, 0.32, 0]} material={mats.thinOutline}>
        <boxGeometry args={[0.3, 0.18, 0.3]} />
      </mesh>
      <mesh position={[0.28, 0.33, 0]} material={mats.glassCyan}>
        <boxGeometry args={[0.05, 0.11, 0.24]} />
      </mesh>
      {[
        [-0.22, 0.08, 0.16],
        [0.2, 0.08, 0.16],
        [-0.22, 0.08, -0.16],
        [0.2, 0.08, -0.16],
      ].map((p, i) => (
        <mesh
          key={i}
          position={p as [number, number, number]}
          material={mats.tireRubber}
        >
          <boxGeometry args={[0.16, 0.16, 0.08]} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Hero Ultra-Class Voxel Mining Haul Truck (Cat 797F inspired — 400-ton payload!).
 * Faces +X by default, grounded at local y = 0.
 */
export const VoxelHaulTruck: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  mats: GoldMineMaterials;
  loaded?: boolean;
  wheelSpin?: number;
  engineOverheat?: boolean;
  brakeOverheat?: boolean;
}> = ({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  mats,
  loaded = true,
  wheelSpin = 0,
  engineOverheat = false,
  brakeOverheat = false,
}) => {
  const wheelCoords: readonly (readonly [number, number, number, boolean])[] = [
    [-0.44, 0.28, 0.44, true],
    [0.44, 0.28, 0.44, false],
    [-0.44, 0.28, -0.44, true],
    [0.44, 0.28, -0.44, false],
  ];

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy Steel Chassis Frame */}
      <mesh position={[0, 0.32, 0]} material={mats.darkMetal}>
        <boxGeometry args={[1.38, 0.2, 0.72]} />
      </mesh>
      <mesh position={[0, 0.32, 0]} material={mats.thinOutline}>
        <boxGeometry args={[1.38, 0.2, 0.72]} />
      </mesh>

      {/* Massive Front Engine Hood / Radiator Deck (glows red-orange when straining!) */}
      <mesh
        position={[0.48, 0.56, 0]}
        material={engineOverheat ? mats.heatGlow : mats.truckYellow}
      >
        <boxGeometry args={[0.5, 0.32, 0.78]} />
      </mesh>
      <mesh position={[0.48, 0.56, 0]} material={mats.thinOutline}>
        <boxGeometry args={[0.5, 0.32, 0.78]} />
      </mesh>
      {/* Front Radiator Grille */}
      <mesh position={[0.74, 0.54, 0]} material={mats.darkMetal}>
        <boxGeometry args={[0.04, 0.22, 0.54]} />
      </mesh>

      {/* Upper Operator Cab on Left Front Deck */}
      <mesh position={[0.42, 0.84, 0.16]} material={mats.truckYellow}>
        <boxGeometry args={[0.32, 0.26, 0.34]} />
      </mesh>
      <mesh position={[0.42, 0.84, 0.16]} material={mats.thinOutline}>
        <boxGeometry args={[0.32, 0.26, 0.34]} />
      </mesh>
      <mesh position={[0.58, 0.85, 0.16]} material={mats.glassCyan}>
        <boxGeometry args={[0.04, 0.14, 0.26]} />
      </mesh>

      {/* Giant Yellow Dump Bed + Overhanging Canopy Shield */}
      <mesh position={[-0.22, 0.68, 0]} material={mats.truckYellow}>
        <boxGeometry args={[0.98, 0.44, 0.88]} />
      </mesh>
      <mesh position={[-0.22, 0.68, 0]} material={mats.thinOutline}>
        <boxGeometry args={[0.98, 0.44, 0.88]} />
      </mesh>
      {/* Canopy Visor extending over cab */}
      <mesh position={[0.34, 0.99, 0]} material={mats.truckYellow}>
        <boxGeometry args={[0.46, 0.08, 0.84]} />
      </mesh>
      <mesh position={[0.34, 0.99, 0]} material={mats.thinOutline}>
        <boxGeometry args={[0.46, 0.08, 0.84]} />
      </mesh>

      {/* Mounded Ore + Gold Flecks inside Dump Bed */}
      {loaded && (
        <group position={[-0.24, 0.94, 0]}>
          <mesh position={[0, 0.04, 0]} material={mats.strataMats[3]}>
            <boxGeometry args={[0.78, 0.22, 0.68]} />
          </mesh>
          <mesh position={[-0.08, 0.17, 0.04]} material={mats.strataMats[2]}>
            <boxGeometry args={[0.48, 0.14, 0.44]} />
          </mesh>
          {/* Gold Ore Chunks gleaming on top of load */}
          <mesh position={[0.14, 0.18, 0.14]} material={mats.goldOre}>
            <boxGeometry args={[0.16, 0.14, 0.16]} />
          </mesh>
          <mesh position={[-0.16, 0.22, -0.1]} material={mats.goldOre}>
            <boxGeometry args={[0.18, 0.12, 0.18]} />
          </mesh>
          <mesh position={[0.02, 0.26, 0.02]} material={mats.goldOre}>
            <boxGeometry args={[0.15, 0.12, 0.15]} />
          </mesh>
        </group>
      )}

      {/* 4 Giant Voxel Mining Tires (with glowing brake hubs on rear when overheating!) */}
      {wheelCoords.map(([wx, wy, wz, isRear], i) => (
        <group
          key={i}
          position={[wx, wy, wz]}
          rotation={[0, 0, -wheelSpin]}
        >
          <mesh material={mats.tireRubber}>
            <boxGeometry args={[0.52, 0.52, 0.24]} />
          </mesh>
          <mesh material={mats.thinOutline}>
            <boxGeometry args={[0.52, 0.52, 0.24]} />
          </mesh>
          {/* Hub / Brake Drum */}
          <mesh
            position={[0, 0, wz > 0 ? 0.11 : -0.11]}
            material={
              brakeOverheat && isRear ? mats.heatGlow : mats.truckYellow
            }
          >
            <boxGeometry args={[0.24, 0.24, 0.06]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
