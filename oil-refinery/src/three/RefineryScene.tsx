import React, {useEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {getSimPhase} from '../data/timeline';
import {
  createDitherSkyMaterial,
  createPixelDitherMaterial,
  createPixelOutlineMaterial,
} from './PixelDitherMaterial';

type CameraKeyframe = {
  readonly frame: number;
  readonly pos: readonly [number, number, number];
  readonly target: readonly [number, number, number];
};

const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  {frame: 0, pos: [3.4, 0.85, 15.2], target: [-0.25, 0.1, 0]},
  {frame: 126, pos: [3.1, 0.8, 14.4], target: [-0.25, 0.1, 0]},
  {frame: 215, pos: [-2.35, -1.45, 6.4], target: [-2.85, -2.15, 0]},
  {frame: 375, pos: [-1.85, -1.55, 6.0], target: [-2.25, -2.2, 0]},
  {frame: 425, pos: [-0.9, -1.35, 5.7], target: [-1.0, -1.95, 0]},
  {frame: 545, pos: [-0.7, -1.25, 5.8], target: [-0.8, -1.85, 0]},
  {frame: 595, pos: [0.55, -0.55, 7.0], target: [0.35, -0.45, 0]},
  {frame: 738, pos: [0.55, 1.25, 7.2], target: [0.35, 0.95, 0]},
  {frame: 790, pos: [1.35, 0.25, 13.0], target: [1.05, 0.25, 0]},
  {frame: 918, pos: [1.4, 0.25, 13.1], target: [1.05, 0.25, 0]},
  {frame: 965, pos: [3.1, 0.75, 14.8], target: [-0.25, 0.1, 0]},
  {frame: 1055, pos: [3.3, 0.82, 15.05], target: [-0.25, 0.1, 0]},
  {frame: 1125, pos: [3.4, 0.85, 15.2], target: [-0.25, 0.1, 0]},
  {frame: 1140, pos: [3.4, 0.85, 15.2], target: [-0.25, 0.1, 0]},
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

  // Subtle high-speed machine vibration during Real Speed segments
  const isRealSpeed = frame < 126 || frame >= 1050;
  const loopFade =
    frame >= 1120
      ? interpolate(frame, [1120, 1140], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : frame <= 15
        ? interpolate(frame, [0, 15], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 1;
  const vibAmt = isRealSpeed ? 0.025 * loopFade : 0;
  const vx = Math.sin(frame * 1.9) * vibAmt;
  const vy = Math.cos(frame * 2.5) * vibAmt;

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

const CameraRig: React.FC<{frame: number}> = ({frame}) => {
  const camera = useThree((s) => s.camera);
  const {pos, target} = sampleCamera(frame);

  useEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(target[0], target[1], target[2]);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = 36;
      camera.near = 0.2;
      camera.far = 60;
      camera.updateProjectionMatrix();
    }
  }, [camera, pos, target]);

  return null;
};

type TraySpec = {
  readonly y: number;
  readonly color: string;
  readonly glowColor: string;
  readonly label: string;
};

const TRAYS: readonly TraySpec[] = [
  {y: -1.15, color: '#ea580c', glowColor: '#fb923c', label: 'Diesel 300C'},
  {y: -0.35, color: '#f97316', glowColor: '#fdba74', label: 'Kerosene 240C'},
  {y: 0.35, color: '#f59e0b', glowColor: '#fcd34d', label: 'Jet 200C'},
  {y: 1.35, color: '#eab308', glowColor: '#fef08a', label: 'Gasoline 120C'},
  {y: 2.35, color: '#0284c7', glowColor: '#7dd3fc', label: 'Top Reflux 50C'},
];

const OUTLETS: readonly {
  readonly y: number;
  readonly drumY: number;
  readonly color: string;
}[] = [
  {y: -2.05, drumY: -2.05, color: '#64748b'}, // Asphalt 370C
  {y: -1.1, drumY: -1.1, color: '#ea580c'}, // Diesel 300C
  {y: 0.35, drumY: 0.35, color: '#f59e0b'}, // Jet Fuel 200C
  {y: 1.35, drumY: 1.35, color: '#fde047'}, // Gasoline 120C
  {y: 2.85, drumY: 2.35, color: '#38bdf8'}, // LPG Gas 20C
];

function lerpHexColor(a: THREE.Color, b: THREE.Color, t: number): THREE.Color {
  return a.clone().lerp(b, Math.max(0, Math.min(1, t)));
}

export const RefineryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const simPhase = getSimPhase(frame);

  // Cutaway progress: opens at frame 126..170, closes back at frame 1018..1050
  const openIn = interpolate(frame, [126, 168], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const closeOut = interpolate(frame, [1016, 1048], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const cutaway = Math.max(0, Math.min(1, openIn - closeOut));

  // "ALL TOGETHER" energy surge wave (frames 928..1046)
  const surgeActive =
    frame >= 928 && frame <= 1046
      ? interpolate(frame, [928, 945, 1030, 1046], [0, 1, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  // Sweep two energetic pulses across the plant during ramp-up
  const surgeProgress = ((frame - 928) / 58) % 1;
  const surgeX = -3.6 + surgeProgress * 8.2;

  // Materials memoized once; uniforms updated deterministically from `frame`
  const mats = useMemo(() => {
    const sky = createDitherSkyMaterial();
    const outline = createPixelOutlineMaterial(0.055, '#080b16');
    const frontShellOutline = createPixelOutlineMaterial(0.055, '#080b16');

    const ground = createPixelDitherMaterial({
      baseHex: '#334155',
      shadowHex: '#151c2c',
      highlightHex: '#64748b',
      ditherStrength: 0.2,
    });
    const hazardYellow = createPixelDitherMaterial({
      baseHex: '#eab308',
      shadowHex: '#854d0e',
      highlightHex: '#fef08a',
    });
    const darkSteel = createPixelDitherMaterial({
      baseHex: '#3f4d63',
      shadowHex: '#192130',
      highlightHex: '#7c90ad',
    });
    const towerBack = createPixelDitherMaterial({
      baseHex: '#64748b',
      shadowHex: '#1e293b',
      highlightHex: '#cbd5e1',
      doubleSided: true,
    });
    const towerFront = createPixelDitherMaterial({
      baseHex: '#94a3b8',
      shadowHex: '#334155',
      highlightHex: '#f1f5f9',
    });
    const cutEdge = createPixelDitherMaterial({
      baseHex: '#e2e8f0',
      shadowHex: '#94a3b8',
      highlightHex: '#ffffff',
      ditherStrength: 0.1,
    });
    const redAccent = createPixelDitherMaterial({
      baseHex: '#dc2626',
      shadowHex: '#7f1d1d',
      highlightHex: '#f87171',
    });
    const pumpTeal = createPixelDitherMaterial({
      baseHex: '#0284c7',
      shadowHex: '#0c4a6e',
      highlightHex: '#38bdf8',
    });
    const brass = createPixelDitherMaterial({
      baseHex: '#f59e0b',
      shadowHex: '#92400e',
      highlightHex: '#fde68a',
    });
    const furnaceBody = createPixelDitherMaterial({
      baseHex: '#475569',
      shadowHex: '#1e293b',
      highlightHex: '#94a3b8',
      doubleSided: true,
    });
    const furnaceFront = createPixelDitherMaterial({
      baseHex: '#64748b',
      shadowHex: '#273449',
      highlightHex: '#cbd5e1',
    });
    const furnaceBrick = createPixelDitherMaterial({
      baseHex: '#2a1824',
      shadowHex: '#140a12',
      highlightHex: '#582f3e',
      doubleSided: true,
    });
    const hotCoil = createPixelDitherMaterial({
      baseHex: '#ea580c',
      shadowHex: '#7c2d12',
      highlightHex: '#fde047',
      emissiveHex: '#ff6b1a',
      emissiveStrength: 0.48,
    });
    const crudeLiquid = createPixelDitherMaterial({
      baseHex: '#291a12',
      shadowHex: '#0f0906',
      highlightHex: '#6b3e23',
    });
    const traySteel = createPixelDitherMaterial({
      baseHex: '#94a3b8',
      shadowHex: '#475569',
      highlightHex: '#e2e8f0',
      doubleSided: true,
    });
    const trayLiquids = TRAYS.map((t) =>
      createPixelDitherMaterial({
        baseHex: t.color,
        highlightHex: t.glowColor,
        emissiveHex: t.glowColor,
        emissiveStrength: 0.35,
      }),
    );
    const outletMats = OUTLETS.map((o) =>
      createPixelDitherMaterial({
        baseHex: o.color,
        emissiveHex: o.color,
        emissiveStrength: 0.25,
      }),
    );

    return {
      sky,
      outline,
      frontShellOutline,
      ground,
      hazardYellow,
      darkSteel,
      towerBack,
      towerFront,
      cutEdge,
      redAccent,
      pumpTeal,
      brass,
      furnaceBody,
      furnaceFront,
      furnaceBrick,
      hotCoil,
      crudeLiquid,
      traySteel,
      trayLiquids,
      outletMats,
    };
  }, []);

  // Deterministically update shader uniforms for the current frame
  const furnacePulse = 0.72 + 0.22 * Math.sin(simPhase * Math.PI * 16);
  mats.sky.uniforms.uCutawayBlend.value = cutaway;
  mats.towerFront.uniforms.uOpacity.value = 1 - cutaway;
  mats.furnaceFront.uniforms.uOpacity.value = 1 - cutaway;
  mats.frontShellOutline.uniforms.uOpacity.value = 1 - cutaway;
  mats.hotCoil.uniforms.uEmissiveStrength.value =
    0.38 + 0.22 * Math.sin(simPhase * Math.PI * 12);

  const allLitMats = [
    mats.ground,
    mats.hazardYellow,
    mats.darkSteel,
    mats.towerBack,
    mats.towerFront,
    mats.cutEdge,
    mats.redAccent,
    mats.pumpTeal,
    mats.brass,
    mats.furnaceBody,
    mats.furnaceFront,
    mats.furnaceBrick,
    mats.hotCoil,
    mats.crudeLiquid,
    mats.traySteel,
    ...mats.trayLiquids,
    ...mats.outletMats,
  ];
  for (const m of allLitMats) {
    m.uniforms.uFurnaceGlow.value = furnacePulse * (0.45 + 0.55 * cutaway);
    m.uniforms.uSurgeActive.value = surgeActive;
    m.uniforms.uSurgeX.value = surgeX;
  }

  // Deterministic particle list computed purely from `simPhase` and `frame`
  const particles = useMemo(() => {
    const list: Array<{
      pos: [number, number, number];
      scale: number;
      color: string;
    }> = [];

    // 1. Crude Oil Intake Droplets (Tank -> Pump -> Furnace Base)
    for (let i = 0; i < 22; i++) {
      const p = (simPhase * 1.4 + i / 22) % 1;
      let x = -3.5 + p * 2.2;
      let y = -2.62 + Math.sin(p * Math.PI * 6 + i) * 0.05;
      if (p < 0.22) {
        // Dropping out of crude tank
        x = -3.65 + p * 2.0;
        y = -2.0 - p * 2.6;
      }
      list.push({
        pos: [x, y, 0.22 + (i % 3) * 0.06],
        scale: i % 2 === 0 ? 0.095 : 0.075,
        color: i % 3 === 0 ? '#92400e' : '#29170e',
      });
    }

    // 2. Furnace Serpentine Heating Coil Flash Particles (5 horizontal passes)
    for (let i = 0; i < 28; i++) {
      const p = (simPhase * 1.7 + i / 28) % 1;
      const passFloat = p * 5;
      const passIdx = Math.floor(passFloat);
      const passFrac = passFloat - passIdx;
      const dir = passIdx % 2 === 0 ? 1 : -1;
      const x = -1.15 + (dir === 1 ? -0.42 + passFrac * 0.84 : 0.42 - passFrac * 0.84);
      const y = -2.55 + passIdx * 0.24 + passFrac * 0.06;
      const heatColor =
        p < 0.3
          ? '#78350f'
          : p < 0.6
            ? '#dc2626'
            : p < 0.85
              ? '#f97316'
              : '#fde047';
      list.push({
        pos: [x, y, 0.24],
        scale: 0.075 + p * 0.035,
        color: heatColor,
      });
    }

    // 3. Hot Transfer Line (Furnace -> Distillation Column Flash Zone)
    for (let i = 0; i < 12; i++) {
      const p = (simPhase * 2.2 + i / 12) % 1;
      const x = -0.65 + p * 0.95;
      const y = -2.25 + Math.sin(p * Math.PI * 4) * 0.05;
      list.push({
        pos: [x, y, 0.25],
        scale: 0.095,
        color: i % 2 === 0 ? '#fb923c' : '#fde047',
      });
    }

    // 4. Rising Distillation Vapor Bubbles inside the Column!
    // Heavier fractions condense lower; lighter fractions reach the top dome!
    const cBottom = new THREE.Color('#f97316');
    const cMid = new THREE.Color('#facc15');
    const cTop = new THREE.Color('#38bdf8');

    for (let i = 0; i < 64; i++) {
      // Max height this molecule species reaches before condensing
      const speciesTier = i % 5; // 0=diesel, 1=kerosene, 2=jet, 3=gasoline, 4=lpg gas
      const maxY = [-1.55, -0.5, 0.55, 1.6, 3.25][speciesTier];
      const p = (simPhase * (1.1 + speciesTier * 0.18) + i * 0.137) % 1;
      const y = -2.45 + p * (maxY - -2.45);
      const radial = ((i * 37) % 100) / 100;
      const x =
        0.35 +
        (radial - 0.5) * 1.15 +
        Math.sin(y * 3.8 + i) * 0.1;
      const z = 0.12 + ((i % 4) - 1.5) * 0.14;

      const normH = (y - -2.45) / (3.25 - -2.45);
      const col =
        normH < 0.5
          ? lerpHexColor(cBottom, cMid, normH * 2)
          : lerpHexColor(cMid, cTop, (normH - 0.5) * 2);

      list.push({
        pos: [x, y, z],
        scale: 0.07 + (1 - normH * 0.3) * 0.04,
        color: `#${col.getHexString()}`,
      });
    }

    // 5. Five Sorted Product Side-Draw Streams flowing into Right Drums
    OUTLETS.forEach((o, oIdx) => {
      for (let j = 0; j < 10; j++) {
        const p = (simPhase * (1.4 + oIdx * 0.15) + j / 10) % 1;
        const x = 1.2 + p * 1.45;
        const y =
          oIdx === 4
            ? 2.85 - p * 0.5 // Top LPG dome pipe slopes down cleanly to top drum
            : o.y;
        list.push({
          pos: [x, y, 0.18],
          scale: 0.08,
          color: o.color,
        });
      }
    });

    // 6. Flare Stack Fire & Ember Sparks (Top-left background flare stack at x=-4.4, y=3.7, z=-1.8)
    for (let i = 0; i < 16; i++) {
      const p = (simPhase * 3.0 + i / 16) % 1;
      const x = -4.4 + Math.sin(p * 10 + i) * 0.14 + p * 0.25;
      const y = 3.65 + p * 0.95;
      const z = -1.8 + Math.cos(p * 8 + i) * 0.1;
      list.push({
        pos: [x, y, z],
        scale: (1 - p * 0.65) * 0.16,
        color: p < 0.35 ? '#fef08a' : p < 0.7 ? '#f97316' : '#dc2626',
      });
    }

    return list;
  }, [simPhase]);

  const impellerAngle = -simPhase * Math.PI * 16;
  const frontPeelZ = cutaway * 0.65;

  return (
    <>
      <CameraRig frame={frame} />

      {/* Ordered-Dithered Pixel Sky / Blueprint Backdrop */}
      <mesh material={mats.sky} renderOrder={-10} frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
      </mesh>

      {/* ==================== GROUND PAD & BACKGROUND SILHOUETTES ==================== */}
      <group>
        {/* Main Concrete Refinery Foundation */}
        <mesh position={[0, -3.28, 0]} material={mats.ground}>
          <boxGeometry args={[14, 0.45, 6.5]} />
        </mesh>
        {/* Front Safety Hazard Curb */}
        <mesh position={[0, -3.07, 2.2]} material={mats.hazardYellow}>
          <boxGeometry args={[12.5, 0.1, 0.18]} />
        </mesh>

        {/* Background Flare Tower & Storage Silhouettes */}
        <group position={[-4.4, 0, -1.8]}>
          <mesh position={[0, 0.3, 0]} material={mats.darkSteel}>
            <cylinderGeometry args={[0.1, 0.18, 6.8, 8]} />
          </mesh>
          <mesh position={[0, 3.6, 0]} material={mats.redAccent}>
            <cylinderGeometry args={[0.16, 0.12, 0.35, 8]} />
          </mesh>
        </group>

        <mesh position={[-2.6, -2.15, -2.3]} material={mats.darkSteel}>
          <cylinderGeometry args={[1.05, 1.05, 1.8, 14]} />
        </mesh>
        <mesh position={[3.6, -2.25, -2.2]} material={mats.darkSteel}>
          <cylinderGeometry args={[0.9, 0.9, 1.6, 14]} />
        </mesh>
      </group>

      {/* ==================== STAGE 1: CRUDE TANK & FEED PUMP ==================== */}
      <group position={[-3.65, -2.05, 0]}>
        {/* Tank Back Half (Always Visible) */}
        <mesh rotation={[0, Math.PI, 0]} material={mats.darkSteel}>
          <cylinderGeometry args={[0.82, 0.82, 1.9, 16, 1, false, 0, Math.PI]} />
        </mesh>
        <mesh rotation={[0, Math.PI, 0]} material={mats.outline}>
          <cylinderGeometry args={[0.82, 0.82, 1.9, 16, 1, false, 0, Math.PI]} />
        </mesh>
        {/* Tank Roof & Base Caps */}
        <mesh position={[0, 0.96, 0]} material={mats.darkSteel}>
          <cylinderGeometry args={[0.85, 0.85, 0.12, 16]} />
        </mesh>
        <mesh position={[0, -0.96, 0]} material={mats.darkSteel}>
          <cylinderGeometry args={[0.86, 0.86, 0.12, 16]} />
        </mesh>
        {/* Dark Crude Oil Pool Inside Tank */}
        <mesh position={[0, -0.22, 0]} material={mats.crudeLiquid}>
          <cylinderGeometry args={[0.75, 0.75, 1.35, 14]} />
        </mesh>
        {/* Tank Front Cutaway Half */}
        {cutaway < 0.96 && (
          <group position={[0, 0, frontPeelZ]}>
            <mesh material={mats.furnaceFront}>
              <cylinderGeometry
                args={[0.82, 0.82, 1.9, 16, 1, false, 0, Math.PI]}
              />
            </mesh>
            {cutaway < 0.35 && (
              <mesh position={[0, 0.15, 0.01]} material={mats.hazardYellow}>
                <cylinderGeometry
                  args={[0.83, 0.83, 0.24, 16, 1, false, 0, Math.PI]}
                />
              </mesh>
            )}
          </group>
        )}
      </group>

      {/* Crude Intake Pipe (Tank -> Pump -> Furnace) */}
      <mesh
        position={[-2.4, -2.62, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={mats.darkSteel}
      >
        <cylinderGeometry args={[0.13, 0.13, 1.9, 10]} />
      </mesh>

      {/* Centrifugal Feed Pump with Spinning 6-Blade Impeller */}
      <group position={[-2.2, -2.62, 0.12]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.pumpTeal}>
          <cylinderGeometry args={[0.42, 0.42, 0.34, 14]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.outline}>
          <cylinderGeometry args={[0.42, 0.42, 0.34, 14]} />
        </mesh>
        {/* Pump Pedestal */}
        <mesh position={[0, -0.34, 0]} material={mats.darkSteel}>
          <boxGeometry args={[0.62, 0.22, 0.44]} />
        </mesh>
        {/* Spinning Brass Impeller Hub & 6 Blades */}
        <group position={[0, 0, 0.16]} rotation={[0, 0, impellerAngle]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
            <cylinderGeometry args={[0.11, 0.11, 0.12, 10]} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((bIdx) => (
            <mesh
              key={bIdx}
              rotation={[0, 0, (bIdx * Math.PI) / 3]}
              position={[
                Math.cos((bIdx * Math.PI) / 3) * 0.18,
                Math.sin((bIdx * Math.PI) / 3) * 0.18,
                0,
              ]}
              material={mats.brass}
            >
              <boxGeometry args={[0.22, 0.06, 0.08]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ==================== STAGE 2: 400°C FIRED HEATER FURNACE ==================== */}
      <group position={[-1.15, -2.05, 0]}>
        {/* Furnace Back & Side Walls (Open Front Box) */}
        <mesh position={[0, 0, -0.52]} material={mats.furnaceBrick}>
          <boxGeometry args={[1.28, 1.95, 0.14]} />
        </mesh>
        <mesh position={[-0.58, 0, 0]} material={mats.furnaceBody}>
          <boxGeometry args={[0.14, 1.95, 1.16]} />
        </mesh>
        <mesh position={[0.58, 0, 0]} material={mats.furnaceBody}>
          <boxGeometry args={[0.14, 1.95, 1.16]} />
        </mesh>
        <mesh position={[0, -0.92, 0]} material={mats.furnaceBody}>
          <boxGeometry args={[1.32, 0.16, 1.2]} />
        </mesh>
        {/* Conical Furnace Roof Hood & Exhaust Stack */}
        <mesh position={[0, 1.28, 0]} material={mats.furnaceBody}>
          <cylinderGeometry args={[0.24, 0.82, 0.65, 4]} />
        </mesh>
        <mesh position={[0, 2.05, 0]} material={mats.darkSteel}>
          <cylinderGeometry args={[0.18, 0.22, 1.0, 10]} />
        </mesh>

        {/* 3 Gas Burner Nozzles + Flickering 3D Pixel Flame Cones */}
        {[-0.32, 0, 0.32].map((bx, idx) => {
          const flameScale =
            0.85 + 0.32 * Math.sin(simPhase * Math.PI * 20 + idx * 2.1);
          return (
            <group key={idx} position={[bx, -0.8, 0.05]}>
              <mesh material={mats.brass}>
                <cylinderGeometry args={[0.07, 0.1, 0.16, 8]} />
              </mesh>
              {/* Outer Red-Orange Flame */}
              <mesh
                position={[0, 0.24 * flameScale, 0]}
                scale={[1, flameScale, 1]}
                material={mats.redAccent}
              >
                <coneGeometry args={[0.13, 0.42, 6]} />
              </mesh>
              {/* Inner Bright Yellow Flame Core */}
              <mesh
                position={[0, 0.18 * flameScale, 0.03]}
                scale={[0.65, flameScale * 0.85, 0.65]}
                material={mats.hazardYellow}
              >
                <coneGeometry args={[0.11, 0.34, 6]} />
              </mesh>
            </group>
          );
        })}

        {/* Glowing 400°C Serpentine Heating Coil (5 Horizontal Passes) */}
        {[0, 1, 2, 3, 4].map((pIdx) => (
          <mesh
            key={pIdx}
            position={[0, -0.46 + pIdx * 0.24, 0.08]}
            rotation={[0, 0, Math.PI / 2]}
            material={mats.hotCoil}
          >
            <cylinderGeometry args={[0.068, 0.068, 0.92, 8]} />
          </mesh>
        ))}

        {/* Cutaway Front Furnace Door */}
        {cutaway < 0.96 && (
          <group position={[0, 0, 0.55 + frontPeelZ]}>
            <mesh material={mats.furnaceFront}>
              <boxGeometry args={[1.28, 1.92, 0.1]} />
            </mesh>
            {cutaway < 0.35 && (
              <mesh position={[0, 0.35, 0.06]} material={mats.hazardYellow}>
                <boxGeometry args={[0.85, 0.2, 0.04]} />
              </mesh>
            )}
          </group>
        )}
      </group>

      {/* Hot Vapor Transfer Pipe (Furnace -> Tower Flash Zone) */}
      <mesh
        position={[-0.35, -2.25, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={mats.hotCoil}
      >
        <cylinderGeometry args={[0.14, 0.14, 0.9, 10]} />
      </mesh>

      {/* ==================== STAGE 3: FRACTIONAL DISTILLATION TOWER ==================== */}
      <group position={[0.35, 0.25, 0]}>
        {/* Back Half-Shell of the Tall Column (y = -3.1 to +3.1 local => -2.85 to +3.35 world) */}
        <mesh rotation={[0, Math.PI, 0]} material={mats.towerBack}>
          <cylinderGeometry args={[0.92, 0.92, 6.1, 20, 1, true, 0, Math.PI]} />
        </mesh>
        <mesh rotation={[0, Math.PI, 0]} material={mats.outline}>
          <cylinderGeometry args={[0.92, 0.92, 6.1, 20, 1, false, 0, Math.PI]} />
        </mesh>

        {/* Top Hemispherical Dome (Back Half) */}
        <mesh
          position={[0, 3.05, 0]}
          rotation={[0, Math.PI, 0]}
          material={mats.towerBack}
        >
          <sphereGeometry
            args={[0.92, 18, 12, 0, Math.PI, 0, Math.PI / 2]}
          />
        </mesh>

        {/* Bottom Support Skirt */}
        <mesh position={[0, -3.18, 0]} material={mats.darkSteel}>
          <cylinderGeometry args={[0.94, 1.04, 0.4, 18]} />
        </mesh>

        {/* Bright Steel Cutaway Cross-Section Edges (Left & Right Walls) */}
        {cutaway > 0.05 && (
          <>
            <mesh position={[-0.9, 0, 0]} material={mats.cutEdge}>
              <boxGeometry args={[0.07, 6.1, 0.08]} />
            </mesh>
            <mesh position={[0.9, 0, 0]} material={mats.cutEdge}>
              <boxGeometry args={[0.07, 6.1, 0.08]} />
            </mesh>
          </>
        )}

        {/* Bottom Heavy Asphalt Sump Pool (>370°C) */}
        <mesh position={[0, -2.82, 0]} material={mats.crudeLiquid}>
          <cylinderGeometry args={[0.86, 0.86, 0.42, 16]} />
        </mesh>

        {/* 5 Internal Bubble-Cap Trays + Color-Sorted Liquid Pools */}
        {TRAYS.map((tray, tIdx) => {
          const localY = tray.y - 0.25;
          return (
            <group key={tray.label} position={[0, localY, 0]}>
              {/* Perforated Steel Tray Deck */}
              <mesh material={mats.traySteel}>
                <cylinderGeometry args={[0.87, 0.87, 0.07, 16]} />
              </mesh>
              {/* Condensed Fraction Liquid Pool on Tray */}
              <mesh position={[0, 0.065, 0]} material={mats.trayLiquids[tIdx]}>
                <cylinderGeometry args={[0.85, 0.85, 0.08, 16]} />
              </mesh>
              {/* 4 Miniature 3D Bubble Caps on each Tray */}
              {[-0.48, -0.16, 0.16, 0.48].map((cx, cIdx) => {
                const bob =
                  Math.sin(simPhase * Math.PI * 14 + tIdx * 1.5 + cIdx) * 0.018;
                return (
                  <group key={cIdx} position={[cx, 0.13 + bob, 0.16]}>
                    <mesh material={mats.cutEdge}>
                      <cylinderGeometry args={[0.1, 0.12, 0.1, 8]} />
                    </mesh>
                  </group>
                );
              })}
              {/* Downcomer Pipe Alternating Left/Right */}
              <mesh
                position={[tIdx % 2 === 0 ? 0.68 : -0.68, -0.22, -0.1]}
                material={mats.darkSteel}
              >
                <cylinderGeometry args={[0.06, 0.06, 0.45, 8]} />
              </mesh>
            </group>
          );
        })}

        {/* Front Half-Shell of the Distillation Column (Peels open via Bayer Alpha Dither!) */}
        {cutaway < 0.96 && (
          <group position={[0, 0, frontPeelZ]}>
            <mesh material={mats.towerFront}>
              <cylinderGeometry
                args={[0.92, 0.92, 6.1, 20, 1, false, 0, Math.PI]}
              />
            </mesh>
            <mesh material={mats.frontShellOutline}>
              <cylinderGeometry
                args={[0.92, 0.92, 6.1, 20, 1, false, 0, Math.PI]}
              />
            </mesh>
            <mesh position={[0, 3.05, 0]} material={mats.towerFront}>
              <sphereGeometry
                args={[0.92, 18, 12, 0, Math.PI, 0, Math.PI / 2]}
              />
            </mesh>
            {/* External Reinforcing Steel Rings & Red/Yellow Hazard Stripes */}
            {cutaway < 0.35 &&
              [-2.0, -0.8, 0.4, 1.6, 2.7].map((ry, rIdx) => (
                <mesh
                  key={rIdx}
                  position={[0, ry, 0]}
                  material={rIdx === 2 ? mats.redAccent : mats.darkSteel}
                >
                  <cylinderGeometry
                    args={[0.96, 0.96, 0.12, 20, 1, false, 0, Math.PI]}
                  />
                </mesh>
              ))}
          </group>
        )}
      </group>

      {/* ==================== STAGE 4: 5 COLOR-CODED PRODUCT OUTLETS & DRUMS ==================== */}
      <group>
        {OUTLETS.map((o, oIdx) => {
          const isOverhead = oIdx === 4;
          return (
            <group key={oIdx}>
              {/* Horizontal Outlet Pipe from Tower Right Wall (x=1.25 -> x=2.55) */}
              <mesh
                position={[1.9, isOverhead ? 2.6 : o.y, 0]}
                rotation={[
                  0,
                  0,
                  isOverhead ? Math.PI / 2 + 0.36 : Math.PI / 2,
                ]}
                material={mats.outletMats[oIdx]}
              >
                <cylinderGeometry args={[0.095, 0.095, 1.35, 8]} />
              </mesh>
              <mesh
                position={[1.9, isOverhead ? 2.6 : o.y, 0]}
                rotation={[
                  0,
                  0,
                  isOverhead ? Math.PI / 2 + 0.36 : Math.PI / 2,
                ]}
                material={mats.outline}
              >
                <cylinderGeometry args={[0.095, 0.095, 1.35, 8]} />
              </mesh>

              {/* Product Receiver Drum on Right Manifold Rack */}
              <group position={[2.8, o.drumY, 0]}>
                <mesh
                  rotation={[0, 0, Math.PI / 2]}
                  material={mats.darkSteel}
                >
                  <cylinderGeometry args={[0.26, 0.26, 0.72, 12]} />
                </mesh>
                <mesh
                  rotation={[0, 0, Math.PI / 2]}
                  material={mats.outline}
                >
                  <cylinderGeometry args={[0.26, 0.26, 0.72, 12]} />
                </mesh>
                {/* Color-Coded Product Band on Receiver Drum */}
                <mesh
                  rotation={[0, 0, Math.PI / 2]}
                  material={mats.outletMats[oIdx]}
                >
                  <cylinderGeometry args={[0.275, 0.275, 0.26, 12]} />
                </mesh>
              </group>
            </group>
          );
        })}

        {/* Steel Manifold Support Frame under the 5 Product Drums */}
        <mesh position={[2.8, -0.35, -0.22]} material={mats.darkSteel}>
          <boxGeometry args={[0.12, 5.8, 0.12]} />
        </mesh>
      </group>

      {/* ==================== DETERMINISTIC 3D PIXEL FLOW PARTICLES ==================== */}
      <group>
        {particles.map((pt, idx) => (
          <mesh key={idx} position={pt.pos}>
            <boxGeometry args={[pt.scale, pt.scale, pt.scale]} />
            <meshBasicMaterial color={pt.color} />
          </mesh>
        ))}
      </group>
    </>
  );
};
