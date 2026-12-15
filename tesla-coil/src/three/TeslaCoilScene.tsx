import React, { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { getSimPhase } from '../data/timeline3d';
import {
  createBlueprintFloorMaterial,
  createBlueprintWallMaterial,
  createPixelDitherMaterial,
  createPixelOutlineMaterial,
  createTeslaSkyMaterial,
  hexToSrgbVec3,
} from './PixelDitherMaterial';

type CameraKeyframe = {
  readonly frame: number;
  readonly pos: readonly [number, number, number];
  readonly target: readonly [number, number, number];
};

const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  // Scene 1 (0..59): Hook — Giant Tesla Tower in Warm Sunset Isometric City
  { frame: 0, pos: [6.8, 5.6, 8.2], target: [0, 1.35, 0] },
  { frame: 59, pos: [6.3, 5.3, 7.6], target: [0, 1.35, 0] },
  // Scene 2 (60..149): Beat 1B Idea — Cutaway Step-Up Transformer & High-Voltage Capacitor
  { frame: 60, pos: [5.8, 4.9, 7.6], target: [-0.4, 0.45, 0.1] },
  { frame: 149, pos: [5.3, 4.5, 7.0], target: [-0.35, 0.45, 0.1] },
  // Scene 3 (150..299): Beat 2 Problem — High-Angle Top-Down Inverse-Square Wall
  { frame: 150, pos: [5.8, 8.6, 5.8], target: [0, 0.55, 0] },
  { frame: 299, pos: [6.6, 9.4, 6.6], target: [0, 0.45, 0] },
  // Scene 4 (300..449): Beat 3 Improvement — Low-Angle Upward Hero View + Spark Gap
  { frame: 300, pos: [5.4, 1.65, 8.2], target: [-0.35, 1.6, 0] },
  { frame: 449, pos: [5.2, 1.9, 7.8], target: [-0.2, 1.9, 0] },
  // Scene 5 (450..599): Beat 4 New Problem — Macro Toroid + Frying Smartphone & Wi-Fi Router
  { frame: 450, pos: [3.9, 2.85, 5.1], target: [0.15, 0.85, 0.15] },
  { frame: 599, pos: [3.5, 2.55, 4.7], target: [0.22, 0.78, 0.2] },
  // Scene 6 (600..719): Beat 5A Breakthrough — Shrink Tower into Cutaway Qi Pad & Smartphone
  { frame: 600, pos: [4.4, 3.9, 5.4], target: [0, 0.85, 0] },
  { frame: 719, pos: [4.0, 3.65, 5.0], target: [0, 0.75, 0] },
  // Scene 7 (720..779): Beat 5B Macro Close-Up — Smooth push-in to 3mm Magnetic Near-Field Link
  { frame: 734, pos: [2.55, 1.5, 3.15], target: [0, 0.46, 0] },
  { frame: 779, pos: [2.35, 1.4, 2.9], target: [0, 0.48, 0] },
  // Scene 8 (780..899): Beat 6A Result — All Together Isometric Sync (Qi + EV + Wi-Fi)
  { frame: 780, pos: [6.9, 6.3, 7.7], target: [0, 0.25, 0] },
  { frame: 899, pos: [6.3, 5.8, 7.1], target: [0, 0.25, 0] },
  // Scene 9 (900..1020): Beat 6B Payoff & Seamless Loop matching Frame 0 identically
  { frame: 900, pos: [6.4, 5.35, 7.75], target: [0, 1.35, 0] },
  { frame: 1005, pos: [6.8, 5.6, 8.2], target: [0, 1.35, 0] },
  { frame: 1020, pos: [6.8, 5.6, 8.2], target: [0, 1.35, 0] },
];

function sampleCamera(frame: number): {
  pos: [number, number, number];
  target: [number, number, number];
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
  const t = interpolate(frame, [a.frame, a.frame + span], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.35, 0, 0.25, 1),
  });

  // Subtle vibration during Scene 1 Real-Speed hook and Scene 5 EMI overload bursts (steady on Scene 9 payoff)
  const isRealSpeedHook = frame < 56;
  const isEmiBurst =
    frame >= 468 &&
    frame < 592 &&
    Math.sin(frame * 1.9) > 0.72;
  const vib = isEmiBurst ? 0.055 : isRealSpeedHook ? 0.022 : 0;
  const vx = Math.sin(frame * 7.3) * vib;
  const vy = Math.cos(frame * 5.9) * vib;

  return {
    pos: [
      a.pos[0] + (b.pos[0] - a.pos[0]) * t + vx,
      a.pos[1] + (b.pos[1] - a.pos[1]) * t + vy,
      a.pos[2] + (b.pos[2] - a.pos[2]) * t,
    ],
    target: [
      a.target[0] + (b.target[0] - a.target[0]) * t,
      a.target[1] + (b.target[1] - a.target[1]) * t,
      a.target[2] + (b.target[2] - a.target[2]) * t,
    ],
  };
}

const CameraRig: React.FC<{ readonly frame: number }> = ({ frame }) => {
  const camera = useThree((s) => s.camera);
  const { pos, target } = sampleCamera(frame);

  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 36;
    camera.near = 0.15;
    camera.far = 80;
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

/** Deterministic pseudo-random helper for jittered 3D pixel lightning bolts */
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Reusable 3D jagged lightning bolt built from crisp pixel-art segments
 * between start and end points.
 */
const LightningBolt3D: React.FC<{
  readonly start: readonly [number, number, number];
  readonly end: readonly [number, number, number];
  readonly segments?: number;
  readonly jitter?: number;
  readonly thickness?: number;
  readonly seed: number;
  readonly material: THREE.Material;
}> = ({
  start,
  end,
  segments = 6,
  jitter = 0.24,
  thickness = 0.065,
  seed,
  material,
}) => {
  const pts = useMemo(() => {
    const arr: THREE.Vector3[] = [];
    const vStart = new THREE.Vector3(start[0], start[1], start[2]);
    const vEnd = new THREE.Vector3(end[0], end[1], end[2]);
    for (let i = 0; i <= segments; i++) {
      const f = i / segments;
      const p = vStart.clone().lerp(vEnd, f);
      if (i > 0 && i < segments) {
        p.x += (hash(seed + i * 13.7) - 0.5) * 2 * jitter;
        p.y += (hash(seed + i * 29.3) - 0.5) * 2 * jitter;
        p.z += (hash(seed + i * 47.1) - 0.5) * 2 * jitter;
      }
      arr.push(p);
    }
    return arr;
  }, [start, end, segments, jitter, seed]);

  return (
    <group>
      {pts.slice(0, -1).map((a, i) => {
        const b = pts[i + 1];
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const dir = b.clone().sub(a);
        const len = Math.max(0.01, dir.length());
        const quat = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          dir.clone().normalize(),
        );
        return (
          <mesh
            key={i}
            position={[mid.x, mid.y, mid.z]}
            quaternion={quat}
            material={material}
          >
            <boxGeometry args={[thickness, len + thickness * 0.4, thickness]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Helper to render a mesh plus its crisp extruded dark pixel outline */
const OutlinedBox: React.FC<{
  readonly args: [number, number, number];
  readonly position?: [number, number, number];
  readonly rotation?: [number, number, number];
  readonly material: THREE.Material;
  readonly outlineMat: THREE.Material;
}> = ({ args, position, rotation, material, outlineMat }) => (
  <group position={position} rotation={rotation}>
    <mesh material={material}>
      <boxGeometry args={args} />
    </mesh>
    <mesh material={outlineMat}>
      <boxGeometry args={args} />
    </mesh>
  </group>
);

const CITY_BUILDINGS: readonly {
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly h: number;
  readonly d: number;
  readonly tint: 'warm' | 'slate' | 'cream';
}[] = [
  { x: -3.2, z: -2.4, w: 1.05, h: 2.35, d: 1.05, tint: 'slate' },
  { x: -1.9, z: -3.4, w: 1.1, h: 2.95, d: 1.0, tint: 'warm' },
  { x: 0.4, z: -3.6, w: 0.95, h: 1.85, d: 0.95, tint: 'cream' },
  { x: 2.3, z: -3.0, w: 1.15, h: 2.65, d: 1.1, tint: 'slate' },
  { x: 3.4, z: -1.4, w: 1.0, h: 2.2, d: 1.0, tint: 'warm' },
  { x: 3.4, z: 0.6, w: 1.05, h: 1.45, d: 1.05, tint: 'cream' },
  { x: 2.8, z: 2.5, w: 1.0, h: 1.25, d: 1.0, tint: 'warm' },
  { x: -3.5, z: -0.4, w: 1.05, h: 1.55, d: 1.05, tint: 'cream' },
  { x: -3.1, z: 1.6, w: 1.05, h: 1.3, d: 1.05, tint: 'warm' },
  { x: -1.6, z: 3.1, w: 1.0, h: 1.15, d: 0.95, tint: 'slate' },
];

const DARK_HOUSES: readonly {
  readonly x: number;
  readonly z: number;
  readonly rotY: number;
}[] = [
  { x: -3.4, z: -1.8, rotY: 0.2 },
  { x: 3.0, z: -2.6, rotY: -0.4 },
  { x: 3.5, z: 0.4, rotY: 0.1 },
  { x: 2.6, z: 3.0, rotY: -0.3 },
  { x: -3.2, z: 2.2, rotY: 0.35 },
  { x: -0.4, z: -3.7, rotY: 0.0 },
];

export const TeslaCoilScene: React.FC = () => {
  const frame = useCurrentFrame();
  const simPhase = getSimPhase(frame);

  // Blueprint cutaway transition (0 = Warm Sunset Diorama in S1 & S9, 1 = Navy Blueprint in S2..S8)
  const cutaway = frame >= 60 && frame < 900 ? 1 : 0;

  // Exact non-overlapping scene visibility windows (aligned strictly to scene boundaries)
  const showWarmCity = frame < 60 || frame >= 900;
  const showHeroTower =
    frame < 60 || (frame >= 150 && frame < 450) || frame >= 900;
  const showScene2Cap = frame >= 60 && frame < 150;
  const showScene3Problem = frame >= 150 && frame < 300;
  const showScene4SparkGap = frame >= 300 && frame < 450;
  const showScene5NewProblem = frame >= 450 && frame < 600;
  const showScene67Breakthrough = frame >= 600 && frame < 780;
  const showScene8AllTogether = frame >= 780 && frame < 900;

  const isTension =
    (frame >= 150 && frame < 300) || (frame >= 450 && frame < 600);

  // Materials memoized once
  const mats = useMemo(() => {
    const sky = createTeslaSkyMaterial();
    const blueprintFloor = createBlueprintFloorMaterial();
    const blueprintWall = createBlueprintWallMaterial();
    const outline = createPixelOutlineMaterial(0.048, '#09131F');
    const thinOutline = createPixelOutlineMaterial(0.028, '#09131F');

    const silverToroid = createPixelDitherMaterial({
      baseHex: '#CBD5E1',
      shadowHex: '#475569',
      highlightHex: '#F8FAFC',
      ditherStrength: 0.24,
      flatFacets: true,
    });
    const steelBase = createPixelDitherMaterial({
      baseHex: '#7B8A9C',
      shadowHex: '#2F3B4C',
      highlightHex: '#B6C4D4',
      ditherStrength: 0.18,
    });
    const darkSteel = createPixelDitherMaterial({
      baseHex: '#334155',
      shadowHex: '#131C2B',
      highlightHex: '#64748B',
    });
    const copperCoil = createPixelDitherMaterial({
      baseHex: '#D97236',
      shadowHex: '#6E2B0E',
      highlightHex: '#FFB37A',
      emissiveHex: '#FFAE38',
      ditherStrength: 0.2,
    });
    const copperBright = createPixelDitherMaterial({
      baseHex: '#E5803A',
      shadowHex: '#7A3212',
      highlightHex: '#FFC285',
      emissiveHex: '#FFD25A',
      ditherStrength: 0.18,
    });
    const oliveTransformer = createPixelDitherMaterial({
      baseHex: '#6F8B69',
      shadowHex: '#2F402E',
      highlightHex: '#A6C29D',
    });
    const brassElectrode = createPixelDitherMaterial({
      baseHex: '#D89B3C',
      shadowHex: '#6E4713',
      highlightHex: '#FFE08A',
    });
    const ceramicBeige = createPixelDitherMaterial({
      baseHex: '#D9CBB0',
      shadowHex: '#7A6E58',
      highlightHex: '#FFF6E3',
    });
    const cityWarm = createPixelDitherMaterial({
      baseHex: '#C9855C',
      shadowHex: '#593326',
      highlightHex: '#F2B888',
    });
    const citySlate = createPixelDitherMaterial({
      baseHex: '#8E8E98',
      shadowHex: '#3E3E4B',
      highlightHex: '#C7C5CD',
    });
    const cityCream = createPixelDitherMaterial({
      baseHex: '#DFBE99',
      shadowHex: '#785B41',
      highlightHex: '#FFF0D6',
    });
    const roadGrey = createPixelDitherMaterial({
      baseHex: '#706562',
      shadowHex: '#3B3232',
      highlightHex: '#A3948F',
    });
    const darkHouse = createPixelDitherMaterial({
      baseHex: '#2B3E54',
      shadowHex: '#101B28',
      highlightHex: '#48607A',
    });
    const pcbGreen = createPixelDitherMaterial({
      baseHex: '#2A7B4F',
      shadowHex: '#0F3D24',
      highlightHex: '#59B881',
    });
    const whiteEv = createPixelDitherMaterial({
      baseHex: '#E2E8F0',
      shadowHex: '#64748B',
      highlightHex: '#FFFFFF',
      flatFacets: true,
    });
    const cyanPlasma = new THREE.MeshBasicMaterial({ color: '#7BE8FF' });
    const cyanRing = new THREE.MeshBasicMaterial({
      color: '#38BDF8',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const tealField = new THREE.MeshBasicMaterial({
      color: '#2DD4BF',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const goldEnergy = new THREE.MeshBasicMaterial({ color: '#FFCC42' });
    const orangeGlow = new THREE.MeshBasicMaterial({ color: '#FF8A2B' });
    const redFault = new THREE.MeshBasicMaterial({
      color: '#FF453A',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const ozoneCloud = new THREE.MeshBasicMaterial({
      color: '#C0446C',
      transparent: true,
      opacity: 0.45,
    });
    const greenBattery = new THREE.MeshBasicMaterial({ color: '#4ADE80' });
    const cyanWireframe = new THREE.MeshBasicMaterial({
      color: '#38BDF8',
      wireframe: true,
      transparent: true,
      opacity: 0.48,
    });

    return {
      sky,
      blueprintFloor,
      blueprintWall,
      outline,
      thinOutline,
      silverToroid,
      steelBase,
      darkSteel,
      copperCoil,
      copperBright,
      oliveTransformer,
      brassElectrode,
      ceramicBeige,
      cityWarm,
      citySlate,
      cityCream,
      roadGrey,
      darkHouse,
      pcbGreen,
      whiteEv,
      cyanPlasma,
      cyanRing,
      tealField,
      goldEnergy,
      orangeGlow,
      redFault,
      ozoneCloud,
      greenBattery,
      cyanWireframe,
    };
  }, []);

  // Update dynamic uniforms every frame
  mats.sky.uniforms.uCutawayBlend.value = cutaway;
  mats.sky.uniforms.uTensionRed.value = isTension ? 1 : 0;
  mats.blueprintFloor.uniforms.uTensionRed.value = isTension ? 1 : 0;
  // Tune orange floor band world position slightly per scene so it frames right under each hero foreground
  mats.blueprintFloor.uniforms.uBandCenterX.value =
    frame >= 780 && frame < 900
      ? 1.9 // Runs right underneath the EV charging pad in Scene 8!
      : frame >= 600 && frame < 780
        ? 0.45 // Runs right beneath the Qi charging pad in Scenes 6 & 7
        : frame >= 150 && frame < 300
          ? 2.15 // Foreground band in Top-Down Problem view
          : 0.95;
  mats.blueprintFloor.uniforms.uBandHalfWidth.value =
    frame >= 720 && frame < 780 ? 0.85 : 1.08;
  mats.blueprintFloor.uniforms.uGridScale.value =
    frame >= 720 && frame < 780 ? 0.65 : 1.0;
  mats.blueprintWall.uniforms.uGridScale.value =
    frame >= 720 && frame < 780 ? 0.65 : 1.0;

  // Dynamic bounce energy lighting color across beats
  const energyColorHex =
    frame >= 600 && frame < 900
      ? '#2DD4BF'
      : frame >= 450 && frame < 600
        ? '#EF4437'
        : frame >= 60 && frame < 150
          ? '#FF9E2C'
          : '#38BDF8';
  const energyVec = hexToSrgbVec3(energyColorHex);
  [mats.silverToroid, mats.steelBase, mats.copperCoil, mats.darkSteel].forEach(
    (m) => {
      m.uniforms.uEnergyColor.value.copy(energyVec);
    },
  );

  // Resonant coil glow boost during Scene 4
  mats.copperCoil.uniforms.uEmissiveStrength.value =
    frame >= 300 && frame < 450
      ? 0.25 + 0.25 * Math.sin(simPhase * 5.0)
      : 0.04;

  // Deterministic lightning step seed (updates faster at Real Speed, slower in Slow-Mo)
  const boltTick =
    frame < 60 || frame >= 900
      ? Math.floor(frame / 2)
      : Math.floor(frame / 7);

  // Speed ramp step pulse in Scene 8
  const rampProgress =
    frame >= 780 && frame < 900 ? (frame - 780) / 120 : 0;

  return (
    <>
      <CameraRig frame={frame} />

      {/* FULL-SCREEN BAYER-DITHERED SKY BACKDROP */}
      <mesh renderOrder={-100} frustumCulled={false} material={mats.sky}>
        <planeGeometry args={[2, 2]} />
      </mesh>

      {/* TRUE 3D WORLD-SPACE BLUEPRINT FLOOR & PERSPECTIVE GRID WALLS (SCENES 2..8) */}
      {cutaway > 0.5 && (
        <group>
          <mesh
            position={[0, -0.28, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={mats.blueprintFloor}
          >
            <planeGeometry args={[80, 80]} />
          </mesh>
          {/* Back-left and back-right world-space vertical drafting walls */}
          <mesh
            position={[0, 7.72, -10]}
            material={mats.blueprintWall}
          >
            <planeGeometry args={[48, 16]} />
          </mesh>
          <mesh
            position={[-10, 7.72, 0]}
            rotation={[0, Math.PI / 2, 0]}
            material={mats.blueprintWall}
          >
            <planeGeometry args={[48, 16]} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          WARM SUNSET ISOMETRIC CITY DIORAMA (SCENES 1 & 9 — SEAMLESS LOOP)
      ====================================================================== */}
      {showWarmCity && (
        <group position={[0, -0.35, 0]}>
          {/* Isometric City Plaza & Roads */}
          <OutlinedBox
            args={[9.2, 0.26, 9.2]}
            position={[0, -0.15, 0]}
            material={mats.roadGrey}
            outlineMat={mats.outline}
          />
          <mesh position={[0, 0.01, 0]} material={mats.steelBase}>
            <boxGeometry args={[3.4, 0.08, 3.4]} />
          </mesh>

          {/* Surrounding Modern Faceted Pixel City Buildings (ZERO power lines) */}
          {CITY_BUILDINGS.map((b, i) => {
            const bMat =
              b.tint === 'warm'
                ? mats.cityWarm
                : b.tint === 'slate'
                  ? mats.citySlate
                  : mats.cityCream;
            return (
              <group key={i} position={[b.x, b.h * 0.5, b.z]}>
                <OutlinedBox
                  args={[b.w, b.h, b.d]}
                  material={bMat}
                  outlineMat={mats.outline}
                />
                {/* Tiny warm sunset rooftop accent */}
                <mesh
                  position={[0, b.h * 0.5 + 0.08, 0]}
                  material={mats.darkSteel}
                >
                  <boxGeometry args={[b.w * 0.65, 0.14, b.d * 0.65]} />
                </mesh>
              </group>
            );
          })}

          {/* Tiny Pixel Cars Driving Along Isometric Streets */}
          {[
            { x: -1.9, z: 1.9, col: mats.goldEnergy },
            { x: 1.9, z: -1.9, col: mats.redFault },
            { x: 2.1, z: 1.6, col: mats.cyanRing },
          ].map((car, i) => (
            <mesh
              key={i}
              position={[
                car.x + Math.sin(simPhase * 0.4 + i) * 0.35,
                0.14,
                car.z,
              ]}
              material={car.col}
            >
              <boxGeometry args={[0.38, 0.18, 0.22]} />
            </mesh>
          ))}
        </group>
      )}

      {/* =====================================================================
          HERO GIANT FACETED TESLA COIL TOWER (SCENES 1, 3, 4, 9)
      ====================================================================== */}
      {showHeroTower && (
        <group position={[0, -0.2, 0]}>
          {/* Octagonal Heavy Base Pedestal */}
          <mesh position={[0, 0.28, 0]} material={mats.steelBase}>
            <cylinderGeometry args={[1.45, 1.68, 0.62, 8]} />
          </mesh>
          <mesh position={[0, 0.28, 0]} material={mats.outline}>
            <cylinderGeometry args={[1.45, 1.68, 0.62, 8]} />
          </mesh>

          {/* Copper Primary Helical Coil Rings + 4 Insulator Posts */}
          {[0, 1, 2, 3, 4].map((ring) => (
            <group key={ring} position={[0, 0.68 + ring * 0.14, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.copperBright}>
                <torusGeometry args={[1.08, 0.068, 6, 16]} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.thinOutline}>
                <torusGeometry args={[1.08, 0.068, 6, 16]} />
              </mesh>
            </group>
          ))}
          {[0, 1, 2, 3].map((p) => {
            const ang = (p * Math.PI) / 2 + Math.PI / 4;
            return (
              <OutlinedBox
                key={p}
                args={[0.14, 0.92, 0.14]}
                position={[Math.cos(ang) * 1.12, 0.95, Math.sin(ang) * 1.12]}
                material={mats.steelBase}
                outlineMat={mats.thinOutline}
              />
            );
          })}

          {/* Tall Resonant Copper Secondary Coil Tower */}
          <mesh position={[0, 1.85, 0]} material={mats.copperCoil}>
            <cylinderGeometry args={[0.56, 0.58, 2.55, 14]} />
          </mesh>
          <mesh position={[0, 1.85, 0]} material={mats.outline}>
            <cylinderGeometry args={[0.56, 0.58, 2.55, 14]} />
          </mesh>

          {/* Collar Below Toroid */}
          <mesh position={[0, 3.18, 0]} material={mats.darkSteel}>
            <cylinderGeometry args={[0.62, 0.58, 0.24, 10]} />
          </mesh>

          {/* ICONIC LOW-POLY FACETED SILVER TOROID (ref_2 signature!) */}
          <group
            position={[0, 3.55, 0]}
            rotation={[Math.PI / 2, 0, simPhase * 0.08]}
          >
            <mesh material={mats.silverToroid}>
              <torusGeometry args={[1.06, 0.39, 7, 12]} />
            </mesh>
            <mesh material={mats.outline}>
              <torusGeometry args={[1.06, 0.39, 7, 12]} />
            </mesh>
          </group>

          {/* Animated 3D Jagged Cyan Lightning Arcs Off Toroid (S1, S4, S9) */}
          {(frame < 60 || (frame >= 300 && frame < 450) || frame >= 900) && (
            <group position={[0, 3.55, 0]}>
              <LightningBolt3D
                start={[1.38, 0.08, 0.15]}
                end={[3.15, 0.95, -0.3]}
                seed={boltTick * 11 + 1}
                material={mats.cyanPlasma}
              />
              <LightningBolt3D
                start={[-1.35, 0.04, 0.25]}
                end={[-3.05, 0.65, 0.45]}
                seed={boltTick * 17 + 3}
                material={mats.cyanPlasma}
              />
              <LightningBolt3D
                start={[0.45, 0.32, -1.25]}
                end={[1.7, 1.45, -2.35]}
                seed={boltTick * 23 + 7}
                thickness={0.05}
                material={mats.cyanPlasma}
              />
              <LightningBolt3D
                start={[-0.55, 0.28, 1.2]}
                end={[-1.9, -0.1, 2.4]}
                seed={boltTick * 31 + 13}
                thickness={0.05}
                material={mats.cyanPlasma}
              />
              {/* Floating glowing square pixel sparks around toroid */}
              {[0, 1, 2, 3, 4, 5, 6, 7].map((s) => {
                const ang = s * 0.85 + simPhase * 1.4;
                const rad = 1.65 + (s % 3) * 0.48;
                return (
                  <mesh
                    key={s}
                    position={[
                      Math.cos(ang) * rad,
                      0.25 + Math.sin(simPhase * 2.1 + s) * 0.55,
                      Math.sin(ang) * rad,
                    ]}
                    material={mats.cyanPlasma}
                  >
                    <boxGeometry args={[0.11, 0.11, 0.11]} />
                  </mesh>
                );
              })}
            </group>
          )}
        </group>
      )}

      {/* =====================================================================
          SCENE 2 (BEAT 1B: IDEA) — STEP-UP TRANSFORMER + SLICED HV CAPACITOR
      ====================================================================== */}
      {showScene2Cap && (
        <group position={[0, 0, 0]}>
          {/* Left: Olive-Green Finned Step-Up Transformer */}
          <group position={[-1.75, 0.26, 0.2]}>
            <OutlinedBox
              args={[1.25, 1.05, 1.15]}
              material={mats.oliveTransformer}
              outlineMat={mats.outline}
            />
            {/* Cooling Fins on Left Side */}
            {[-0.32, -0.1, 0.12, 0.34].map((fz, i) => (
              <OutlinedBox
                key={i}
                args={[0.22, 0.72, 0.1]}
                position={[-0.68, -0.05, fz]}
                material={mats.oliveTransformer}
                outlineMat={mats.thinOutline}
              />
            ))}
            {/* Glowing Copper Core Window */}
            <mesh position={[0.1, -0.05, 0.56]} material={mats.copperBright}>
              <boxGeometry args={[0.68, 0.56, 0.12]} />
            </mesh>
            <mesh position={[0.1, -0.05, 0.62]} material={mats.goldEnergy}>
              <boxGeometry args={[0.32, 0.28, 0.08]} />
            </mesh>
          </group>

          {/* Animated Orange-Gold Pixel Electrons Streaming Into Capacitor */}
          {[0, 1, 2, 3, 4, 5, 6].map((p) => {
            const prog = ((simPhase * 1.15 + p / 7) % 1);
            const px = interpolate(prog, [0, 1], [-1.15, 0.28]);
            const py = 0.25 + Math.sin(prog * Math.PI) * 0.35 + (p % 2 ? 0.08 : -0.08);
            const pz = 0.55 - prog * 0.25;
            return (
              <mesh key={p} position={[px, py, pz]} material={mats.goldEnergy}>
                <boxGeometry args={[0.11, 0.11, 0.11]} />
              </mesh>
            );
          })}

          {/* Copper Feed Busbar */}
          <mesh position={[-0.72, 0.1, 0.4]} material={mats.copperBright}>
            <boxGeometry args={[1.15, 0.08, 0.08]} />
          </mesh>

          {/* Right: Sliced Cylindrical High-Voltage Capacitor + Base Coils */}
          <group position={[0.55, 0.67, 0.1]}>
            {/* Square Steel Base Plate */}
            <OutlinedBox
              args={[2.25, 0.24, 2.25]}
              position={[0, -0.82, 0]}
              material={mats.steelBase}
              outlineMat={mats.outline}
            />
            {/* Cutaway Outer Metal Cylinder (opening aimed directly toward +X/+Z camera!) */}
            <mesh rotation={[0, 1.62, 0]} material={mats.steelBase}>
              <cylinderGeometry
                args={[0.92, 0.92, 1.55, 16, 1, false, 0, Math.PI * 1.38]}
              />
            </mesh>
            {/* Glowing Stacked Amber Capacitor Plates Inside Cutaway */}
            {[-0.45, -0.15, 0.15, 0.45].map((cy, i) => {
              const lit =
                frame - 60 > i * 16 ? mats.goldEnergy : mats.orangeGlow;
              return (
                <mesh key={i} position={[0, cy, 0]} material={lit}>
                  <cylinderGeometry args={[0.68, 0.68, 0.16, 12]} />
                </mesh>
              );
            })}
            {/* Rising Spark Pixels Inside Core */}
            {[0, 1, 2, 3, 4].map((s) => {
              const yOff = ((simPhase * 1.2 + s * 0.22) % 1) * 1.3 - 0.55;
              return (
                <mesh
                  key={s}
                  position={[
                    Math.sin(s * 2.1 + simPhase) * 0.24,
                    yOff,
                    0.56,
                  ]}
                  material={mats.goldEnergy}
                >
                  <boxGeometry args={[0.1, 0.1, 0.1]} />
                </mesh>
              );
            })}
            {/* Base Copper Coil Turns Wrapping Lower Capacitor */}
            {[0, 1, 2, 3].map((t) => (
              <mesh
                key={t}
                position={[0, -0.55 + t * 0.14, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                material={mats.copperBright}
              >
                <torusGeometry args={[1.05, 0.06, 6, 18]} />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {/* =====================================================================
          SCENE 3 (BEAT 2: PROBLEM) — DARK HOUSES & FADING 360° RADIAL RINGS
      ====================================================================== */}
      {showScene3Problem && (
        <group position={[0, -0.2, 0]}>
          {/* Surrounding Dark Unlit Miniature Pixel Houses */}
          {DARK_HOUSES.map((h, i) => (
            <group key={i} position={[h.x, 0.28, h.z]} rotation={[0, h.rotY, 0]}>
              <OutlinedBox
                args={[0.82, 0.58, 0.72]}
                material={mats.darkHouse}
                outlineMat={mats.thinOutline}
              />
              {/* Pitched Roof */}
              <mesh
                position={[0, 0.48, 0]}
                rotation={[0, Math.PI / 4, 0]}
                material={mats.darkSteel}
              >
                <coneGeometry args={[0.64, 0.42, 4]} />
              </mesh>
            </group>
          ))}

          {/* 4 Expanding Radial Rings Fading From Cyan -> Weak Red Before Reaching Houses */}
          {[0, 1, 2, 3].map((r) => {
            const p = (simPhase * 0.55 + r / 4) % 1;
            const radius = 1.2 + p * 3.1;
            const isWeak = p > 0.55;
            return (
              <mesh
                key={r}
                position={[0, 2.2 - p * 1.4, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                material={isWeak ? mats.redFault : mats.cyanRing}
              >
                <ringGeometry args={[radius - 0.08, radius, 28]} />
              </mesh>
            );
          })}

          {/* Fizzling Red Pixel Dust Crumbling Midway */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((d) => {
            const ang = (d / 8) * Math.PI * 2 + simPhase * 0.3;
            const rad = 2.6 + ((simPhase * 0.8 + d * 0.13) % 0.8);
            return (
              <mesh
                key={d}
                position={[Math.cos(ang) * rad, 0.65, Math.sin(ang) * rad]}
                material={mats.redFault}
              >
                <boxGeometry args={[0.11, 0.11, 0.11]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* =====================================================================
          SCENE 4 (BEAT 3: IMPROVEMENT) — TWIN TUNGSTEN SPARK GAP + RISING PULSE
      ====================================================================== */}
      {showScene4SparkGap && (
        <group position={[0, -0.2, 0]}>
          {/* Twin Brass/Tungsten Electrodes on Left Base */}
          <group position={[-2.15, 0.48, 0.95]} rotation={[0, 0.32, 0]}>
            {/* Ceramic Mounts */}
            <OutlinedBox
              args={[0.35, 0.58, 0.45]}
              position={[-0.85, 0, 0]}
              material={mats.ceramicBeige}
              outlineMat={mats.thinOutline}
            />
            <OutlinedBox
              args={[0.35, 0.58, 0.45]}
              position={[0.85, 0, 0]}
              material={mats.ceramicBeige}
              outlineMat={mats.thinOutline}
            />
            {/* Left & Right Tungsten Cylinders */}
            <mesh
              position={[-0.48, 0.08, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.brassElectrode}
            >
              <cylinderGeometry args={[0.14, 0.14, 0.58, 10]} />
            </mesh>
            <mesh
              position={[0.48, 0.08, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.brassElectrode}
            >
              <cylinderGeometry args={[0.14, 0.14, 0.58, 10]} />
            </mesh>
            {/* Snapping 200Hz Orange-Gold Plasma Arc Between Electrodes */}
            <LightningBolt3D
              start={[-0.18, 0.08, 0]}
              end={[0.18, 0.08, 0]}
              segments={4}
              jitter={0.1}
              thickness={0.075}
              seed={boltTick * 19 + 5}
              material={mats.goldEnergy}
            />
          </group>

          {/* Blazing Golden Resonant Wave Rings Climbing the Secondary Coil */}
          {[0, 1, 2].map((w) => {
            const p = (simPhase * 0.95 + w / 3) % 1;
            const wy = 0.7 + p * 2.45;
            return (
              <mesh
                key={w}
                position={[0, wy, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                material={mats.goldEnergy}
              >
                <torusGeometry args={[0.68, 0.055, 6, 16]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* =====================================================================
          SCENE 5 (BEAT 4: NEW PROBLEM) — MACRO TOROID + FRYING PHONE & ROUTER
      ====================================================================== */}
      {showScene5NewProblem && (
        <group>
          {/* Huge Macro Faceted Silver Toroid Edge Looming Upper-Left */}
          <group
            position={[-1.45, 2.05, -0.35]}
            rotation={[Math.PI / 2 + 0.18, 0.2, 0]}
          >
            <mesh material={mats.silverToroid}>
              <torusGeometry args={[1.55, 0.58, 7, 12]} />
            </mesh>
            <mesh material={mats.outline}>
              <torusGeometry args={[1.55, 0.58, 7, 12]} />
            </mesh>
          </group>

          {/* Violent Cyan Plasma Streamer Ripping Off Toroid Down Into Smartphone */}
          <LightningBolt3D
            start={[-0.15, 1.75, 0.35]}
            end={[0.45, 0.35, 0.55]}
            segments={7}
            jitter={0.28}
            thickness={0.075}
            seed={boltTick * 29 + 2}
            material={mats.cyanPlasma}
          />
          <LightningBolt3D
            start={[-0.25, 2.25, -0.15]}
            end={[1.55, 2.75, -0.65]}
            segments={6}
            jitter={0.25}
            thickness={0.06}
            seed={boltTick * 13 + 9}
            material={mats.cyanPlasma}
          />

          {/* Red EMI Shockwave Rings Slamming Downward */}
          {[0, 1, 2].map((e) => {
            const p = (simPhase * 1.1 + e / 3) % 1;
            const ry = interpolate(p, [0, 1], [1.65, 0.2]);
            const rad = 0.4 + p * 1.15;
            return (
              <mesh
                key={e}
                position={[0.35, ry, 0.45]}
                rotation={[Math.PI / 2, 0.15, 0]}
                material={mats.redFault}
              >
                <torusGeometry args={[rad, 0.04, 6, 18]} />
              </mesh>
            );
          })}

          {/* Hazy Purple-Red Ozone Pixel Clouds */}
          {[0, 1, 2, 3, 4].map((o) => (
            <mesh
              key={o}
              position={[
                -0.15 + Math.sin(o * 1.7) * 0.75,
                1.5 + o * 0.25 + Math.sin(simPhase + o) * 0.12,
                -0.1 + Math.cos(o * 2.1) * 0.45,
              ]}
              material={mats.ozoneCloud}
            >
              <boxGeometry args={[0.42, 0.34, 0.34]} />
            </mesh>
          ))}

          {/* Isometric Cutaway Modern Smartphone Being Fried */}
          <group position={[0.45, 0.12, 0.55]} rotation={[0, -0.62, 0]}>
            <OutlinedBox
              args={[1.25, 0.14, 2.15]}
              material={mats.darkSteel}
              outlineMat={mats.thinOutline}
            />
            {/* Exposed Green Silicon PCB */}
            <mesh position={[0, 0.08, 0.2]} material={mats.pcbGreen}>
              <boxGeometry args={[1.05, 0.04, 1.35]} />
            </mesh>
            {/* Frying Black Microchips */}
            <OutlinedBox
              args={[0.34, 0.09, 0.34]}
              position={[0, 0.12, 0.25]}
              material={mats.darkSteel}
              outlineMat={mats.thinOutline}
            />
            {/* Red-Orange Short-Circuit Pixel Sparks */}
            {[0, 1, 2, 3, 4].map((sp) => {
              const p = (simPhase * 1.8 + sp / 5) % 1;
              return (
                <mesh
                  key={sp}
                  position={[
                    Math.cos(sp * 1.4) * p * 0.55,
                    0.18 + p * 0.55,
                    0.25 + Math.sin(sp * 1.9) * p * 0.45,
                  ]}
                  material={sp % 2 === 0 ? mats.redFault : mats.goldEnergy}
                >
                  <boxGeometry args={[0.09, 0.09, 0.09]} />
                </mesh>
              );
            })}
          </group>

          {/* Isometric Wi-Fi Router Smoking on Lower-Right */}
          <group position={[1.65, 0.05, 0.75]} rotation={[0, -0.5, 0]}>
            <OutlinedBox
              args={[0.78, 0.22, 0.56]}
              material={mats.darkSteel}
              outlineMat={mats.thinOutline}
            />
            <mesh position={[-0.25, 0.42, -0.18]} material={mats.darkSteel}>
              <boxGeometry args={[0.06, 0.65, 0.06]} />
            </mesh>
            <mesh position={[0.25, 0.42, -0.18]} material={mats.darkSteel}>
              <boxGeometry args={[0.06, 0.65, 0.06]} />
            </mesh>
            <mesh position={[0, 0.16, 0.28]} material={mats.redFault}>
              <boxGeometry args={[0.24, 0.06, 0.04]} />
            </mesh>
          </group>
        </group>
      )}

      {/* =====================================================================
          SCENES 6 & 7 (BEAT 5: BREAKTHROUGH & MACRO LINK) — QI COIL + PHONE
      ====================================================================== */}
      {showScene67Breakthrough && (
        <group position={[0, -0.1, 0]}>
          {/* Shrinking Cyan Wireframe Giant Tower Hologram Above (Scene 6 only) */}
          {frame < 726 && (
            <group
              position={[0, 2.35, -0.35]}
              scale={interpolate(frame, [600, 710], [0.58, 0.34], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })}
            >
              <mesh position={[0, 0.75, 0]} material={mats.cyanWireframe}>
                <cylinderGeometry args={[0.45, 0.48, 1.8, 10]} />
              </mesh>
              <mesh
                position={[0, 1.85, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                material={mats.cyanWireframe}
              >
                <torusGeometry args={[0.88, 0.32, 6, 10]} />
              </mesh>
            </group>
          )}

          {/* Sliced Circular Wireless Qi Charging Pad on Floor */}
          <group position={[0, 0.05, 0]}>
            <mesh rotation={[0, -0.5, 0]} material={mats.darkSteel}>
              <cylinderGeometry
                args={[1.38, 1.44, 0.32, 20, 1, false, 0, Math.PI * 1.55]}
              />
            </mesh>
            <mesh rotation={[0, -0.5, 0]} material={mats.outline}>
              <cylinderGeometry
                args={[1.38, 1.44, 0.32, 20, 1, false, 0, Math.PI * 1.55]}
              />
            </mesh>
            {/* Flat Copper Pancake Transmitter Spiral (5 concentric turns) */}
            {[0.38, 0.56, 0.74, 0.92, 1.1].map((rad, i) => (
              <mesh
                key={i}
                position={[0, 0.14, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                material={mats.copperBright}
              >
                <torusGeometry args={[rad, 0.055, 6, 20]} />
              </mesh>
            ))}
          </group>

          {/* Calm, Smooth Emerald-Teal Toroidal Magnetic Near-Field Loops */}
          {[0, 1, 2, 3].map((m) => {
            const p = (simPhase * 0.85 + m / 4) % 1;
            const ang = (m * Math.PI) / 2;
            const pulseScale = 0.85 + Math.sin(p * Math.PI) * 0.25;
            return (
              <mesh
                key={m}
                position={[Math.cos(ang) * 0.42, 0.55, Math.sin(ang) * 0.42]}
                rotation={[0, -ang, 0]}
                scale={pulseScale}
                material={mats.tealField}
              >
                <torusGeometry args={[0.42, 0.032, 6, 18]} />
              </mesh>
            );
          })}

          {/* Tidy Square Teal Energy Packets Crossing the 3mm Air Gap */}
          {[0, 1, 2, 3, 4, 5].map((pk) => {
            const p = (simPhase * 1.1 + pk / 6) % 1;
            const ang = pk * 1.05;
            return (
              <mesh
                key={pk}
                position={[
                  Math.cos(ang) * 0.45,
                  0.22 + p * 0.68,
                  Math.sin(ang) * 0.45,
                ]}
                material={mats.tealField}
              >
                <boxGeometry args={[0.075, 0.075, 0.075]} />
              </mesh>
            );
          })}

          {/* Hovering Cutaway Smartphone Revealing Receiver Coil & Glowing Green Battery */}
          <group
            position={[0, 1.02 + Math.sin(simPhase * 1.2) * 0.03, 0]}
            rotation={[0, -0.45, 0]}
          >
            <OutlinedBox
              args={[1.45, 0.16, 2.25]}
              material={mats.darkSteel}
              outlineMat={mats.thinOutline}
            />
            {/* Matching Flat Copper Receiver Coil Exposed Inside Phone */}
            {[0.28, 0.42, 0.56].map((rad, i) => (
              <mesh
                key={i}
                position={[0, 0.09, 0.18]}
                rotation={[Math.PI / 2, 0, 0]}
                material={mats.copperBright}
              >
                <torusGeometry args={[rad, 0.038, 6, 18]} />
              </mesh>
            ))}
            {/* Glowing Green Charging Battery Core */}
            <mesh position={[0, 0.1, -0.58]} material={mats.greenBattery}>
              <boxGeometry args={[0.72, 0.05, 0.48]} />
            </mesh>
          </group>
        </group>
      )}

      {/* =====================================================================
          SCENE 8 (BEAT 6A: ALL TOGETHER) — QI CHARGERS + EV PAD + WI-FI RF
      ====================================================================== */}
      {showScene8AllTogether && (
        <group position={[0, -0.2, 0]}>
          {/* Center: Glowing Resonant Copper Spiral Core */}
          <group position={[0, 0.35, 0]}>
            <OutlinedBox
              args={[1.35, 0.22, 1.35]}
              position={[0, -0.28, 0]}
              material={mats.steelBase}
              outlineMat={mats.thinOutline}
            />
            {[0, 1, 2, 3, 4].map((r) => (
              <mesh
                key={r}
                position={[0, -0.05 + r * 0.14, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                material={mats.copperBright}
              >
                <torusGeometry args={[0.52, 0.055, 6, 16]} />
              </mesh>
            ))}
            <mesh
              position={[0, 0.65, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={1 + Math.sin(simPhase * 4.0) * 0.12}
              material={mats.tealField}
            >
              <ringGeometry args={[0.58, 0.72, 20]} />
            </mesh>
          </group>

          {/* Node 1 (Left): Smartphone Qi Charger */}
          <group position={[-2.45, 0.15, 0.65]}>
            <mesh material={mats.darkSteel}>
              <cylinderGeometry args={[0.78, 0.82, 0.18, 16]} />
            </mesh>
            <mesh
              position={[0, 0.11, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.tealField}
            >
              <ringGeometry args={[0.45, 0.62, 18]} />
            </mesh>
            <OutlinedBox
              args={[0.85, 0.1, 1.35]}
              position={[0, 0.46, 0]}
              rotation={[0, -0.3, 0]}
              material={mats.darkSteel}
              outlineMat={mats.thinOutline}
            />
            <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.copperBright}>
              <torusGeometry args={[0.26, 0.035, 6, 14]} />
            </mesh>
          </group>

          {/* Node 2 (Bottom-Right): Faceted Cutaway EV Parked Over Glowing Teal Floor Pad */}
          <group position={[1.95, 0.0, 1.65]} rotation={[0, -0.62, 0]}>
            {/* Glowing Wireless EV Floor Charging Pad */}
            <OutlinedBox
              args={[1.55, 0.08, 1.05]}
              position={[0, -0.02, 0]}
              material={mats.darkSteel}
              outlineMat={mats.thinOutline}
            />
            <mesh position={[0, 0.04, 0]} material={mats.tealField}>
              <boxGeometry args={[1.15, 0.03, 0.75]} />
            </mesh>
            {/* Low-Poly Faceted Electric Car Body */}
            <OutlinedBox
              args={[2.15, 0.48, 1.05]}
              position={[0, 0.46, 0]}
              material={mats.whiteEv}
              outlineMat={mats.thinOutline}
            />
            <OutlinedBox
              args={[1.12, 0.36, 0.92]}
              position={[-0.08, 0.84, 0]}
              material={mats.darkSteel}
              outlineMat={mats.thinOutline}
            />
            {/* Glowing Cutaway Underbody EV Battery Pack */}
            <mesh position={[0, 0.32, 0.54]} material={mats.tealField}>
              <boxGeometry args={[1.15, 0.18, 0.06]} />
            </mesh>
            {/* 4 Wheels */}
            {[
              [-0.65, 0.22, 0.5],
              [0.65, 0.22, 0.5],
              [-0.65, 0.22, -0.5],
              [0.65, 0.22, -0.5],
            ].map((w, wi) => (
              <mesh
                key={wi}
                position={[w[0], w[1], w[2]]}
                rotation={[Math.PI / 2, 0, 0]}
                material={mats.darkSteel}
              >
                <cylinderGeometry args={[0.22, 0.22, 0.14, 10]} />
              </mesh>
            ))}
          </group>

          {/* Node 3 (Upper-Right): Wi-Fi / 5G RF Tower */}
          <group position={[2.15, 0.1, -1.75]}>
            <OutlinedBox
              args={[0.85, 0.18, 0.85]}
              material={mats.steelBase}
              outlineMat={mats.thinOutline}
            />
            <mesh position={[0, 1.05, 0]} material={mats.steelBase}>
              <cylinderGeometry args={[0.16, 0.42, 2.0, 4]} />
            </mesh>
            <OutlinedBox
              args={[0.52, 0.52, 0.52]}
              position={[0, 2.05, 0]}
              material={mats.whiteEv}
              outlineMat={mats.thinOutline}
            />
            {/* Pulsing Cyan RF Signal Rings */}
            {[0, 1, 2].map((rf) => {
              const p = (simPhase * 1.3 + rf / 3) % 1;
              return (
                <mesh
                  key={rf}
                  position={[0, 2.05, 0]}
                  rotation={[0, 0.4, 0]}
                  material={mats.cyanRing}
                >
                  <ringGeometry args={[0.45 + p * 0.95, 0.53 + p * 0.95, 18]} />
                </mesh>
              );
            })}
          </group>

          {/* Glowing Sync Energy Packets Racing Outward to All 3 Devices */}
          {[
            { target: [-2.45, 0.2, 0.65] as const },
            { target: [1.95, 0.1, 1.65] as const },
            { target: [2.15, 0.2, -1.75] as const },
          ].map((branch, bi) =>
            [0, 1, 2].map((pkt) => {
              const speed = 1.0 + rampProgress * 2.4;
              const p = (simPhase * speed + pkt / 3 + bi * 0.15) % 1;
              return (
                <mesh
                  key={`${bi}-${pkt}`}
                  position={[
                    branch.target[0] * p,
                    0.22,
                    branch.target[2] * p,
                  ]}
                  material={mats.tealField}
                >
                  <boxGeometry args={[0.14, 0.08, 0.14]} />
                </mesh>
              );
            }),
          )}
        </group>
      )}
    </>
  );
};
