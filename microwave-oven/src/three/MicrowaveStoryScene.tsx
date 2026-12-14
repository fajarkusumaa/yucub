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
  // Act 1: 1945 Radar Lab (Magnetron on left + Spencer's melting candy pocket on right)
  {frame: 0, pos: [0.15, 0.25, 13.4], target: [-0.05, -0.35, 0]},
  {frame: 132, pos: [0.35, 0.18, 12.6], target: [0.05, -0.35, 0]},
  // Act 2: The Popcorn Experiment (Horn + Exploding Corn Dish)
  {frame: 162, pos: [0.35, 0.05, 9.2], target: [0.35, -0.35, 0]},
  {frame: 278, pos: [0.42, 0.08, 8.9], target: [0.38, -0.32, 0]},
  // Act 3: Hard Brake & Cutaway Peel into Magnetron
  {frame: 325, pos: [-0.95, -0.15, 8.4], target: [-0.95, -0.35, 0]},
  // Act 4: Stage 1 Inside Cavity Magnetron
  {frame: 384, pos: [-0.95, -0.22, 8.2], target: [-0.95, -0.35, 0]},
  {frame: 558, pos: [-0.85, -0.22, 8.2], target: [-0.85, -0.35, 0]},
  // Act 5: Stage 2 Dry Pocket Cloth vs Chocolate Water Molecules
  {frame: 596, pos: [1.2, -0.22, 8.4], target: [1.2, -0.35, 0]},
  {frame: 740, pos: [1.28, -0.22, 8.3], target: [1.28, -0.35, 0]},
  // Act 6: Stage 3 Macro Zoom on Flipping H2O Dipoles & Friction Heat
  {frame: 778, pos: [1.85, -0.26, 5.4], target: [1.85, -0.35, 0]},
  {frame: 948, pos: [1.85, -0.24, 5.25], target: [1.85, -0.35, 0]},
  // Act 7: Stage 4 Pull-Out & Pan Right to Cutaway Steel Microwave Oven Box
  {frame: 992, pos: [5.35, 0.05, 11.4], target: [5.35, -0.35, 0]},
  {frame: 1126, pos: [5.35, 0.08, 11.2], target: [5.35, -0.35, 0]},
  // Act 8: Modern Microwave Finale -> Whip-Pan Match Loop back to 1945 Frame 0
  {frame: 1152, pos: [5.35, 0.15, 11.6], target: [5.35, -0.35, 0]},
  {frame: 1230, pos: [5.35, 0.15, 11.6], target: [5.35, -0.35, 0]},
  {frame: 1254, pos: [0.15, 0.25, 13.4], target: [-0.05, -0.35, 0]},
  {frame: 1260, pos: [0.15, 0.25, 13.4], target: [-0.05, -0.35, 0]},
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

  // Subtle popcorn/radar bench vibration during popcorn bursts & real-speed acts
  const isPopping = frame >= 184 && frame < 280;
  const vibAmt = isPopping ? 0.032 : 0;
  const vx = Math.sin(frame * 2.4) * vibAmt;
  const vy = Math.cos(frame * 3.1) * vibAmt;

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

  // Update camera synchronously during render so @remotion/three captures
  // the exact camera transform on frame 0 and random-access still renders!
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 36;
    camera.near = 0.2;
    camera.far = 60;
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

type KernelSpec = {
  readonly id: number;
  readonly baseX: number;
  readonly baseZ: number;
  readonly popFrame: number;
  readonly apexY: number;
  readonly driftX: number;
};

const POPCORN_KERNELS: readonly KernelSpec[] = [
  {id: 0, baseX: -0.28, baseZ: 0.14, popFrame: 182, apexY: 0.95, driftX: -0.16},
  {id: 1, baseX: 0.12, baseZ: -0.08, popFrame: 189, apexY: 1.15, driftX: 0.18},
  {id: 2, baseX: -0.08, baseZ: 0.22, popFrame: 196, apexY: 0.85, driftX: -0.06},
  {id: 3, baseX: 0.28, baseZ: 0.1, popFrame: 202, apexY: 1.25, driftX: 0.24},
  {id: 4, baseX: -0.22, baseZ: -0.16, popFrame: 208, apexY: 1.05, driftX: -0.22},
  {id: 5, baseX: 0.04, baseZ: 0.02, popFrame: 214, apexY: 1.32, driftX: 0.05},
  {id: 6, baseX: 0.22, baseZ: -0.2, popFrame: 220, apexY: 0.92, driftX: 0.15},
  {id: 7, baseX: -0.14, baseZ: -0.02, popFrame: 226, apexY: 1.18, driftX: -0.12},
  {id: 8, baseX: 0.32, baseZ: 0.18, popFrame: 233, apexY: 0.88, driftX: 0.2},
  {id: 9, baseX: -0.32, baseZ: 0.04, popFrame: 240, apexY: 1.1, driftX: -0.24},
];

const DIPOLE_OFFSETS: readonly {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly phaseOffset: number;
  readonly scale: number;
}[] = [
  {x: 0.0, y: 0.02, z: 0.24, phaseOffset: 0.0, scale: 1.25}, // Hero center H2O
  {x: -0.34, y: 0.36, z: 0.16, phaseOffset: 0.7, scale: 0.95},
  {x: 0.36, y: 0.34, z: 0.18, phaseOffset: 1.4, scale: 0.98},
  {x: -0.32, y: -0.36, z: 0.18, phaseOffset: 2.1, scale: 0.96},
  {x: 0.34, y: -0.34, z: 0.2, phaseOffset: 2.8, scale: 1.04},
  {x: 0.02, y: 0.56, z: 0.08, phaseOffset: 3.5, scale: 0.86},
  {x: -0.02, y: -0.58, z: 0.1, phaseOffset: 4.2, scale: 0.88},
];

export const MicrowaveStoryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const simPhase = getSimPhase(frame);

  // Cutaway mode: opens at frame 285..335, closes at frame 1114..1142
  const openIn = interpolate(frame, [285, 334], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const closeOut = interpolate(frame, [1114, 1142], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const cutaway = Math.max(0, Math.min(1, openIn - closeOut));

  // Staging visibility weights (Bayer dithered or smooth vertical/alpha staging)
  // 1) Spencer's torso & melting pocket candy: visible in Act 1 (0..144) and Loop Return (1232..1260)
  const spencerHookOut = interpolate(frame, [132, 152], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const spencerLoopIn = interpolate(frame, [1230, 1248], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const spencerOpacity = Math.max(spencerHookOut, spencerLoopIn);

  // 2) Popcorn Experiment Dish: visible in Act 2 (142..305)
  const dishIn = interpolate(frame, [140, 158], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dishOut = interpolate(frame, [286, 312], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dishOpacity = Math.min(dishIn, dishOut);

  // 3) Cloth Weave & Macro Chocolate H2O Cutaway Block: visible in Acts 5 & 6 (552..975)
  const scienceIn = interpolate(frame, [554, 578], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scienceOut = interpolate(frame, [956, 982], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scienceOpacity = Math.min(scienceIn, scienceOut);

  // Thermal friction intensity during Stage 3 (frames 750..960)
  const heatIntensity =
    frame >= 740 && frame <= 975
      ? interpolate(frame, [750, 860, 955, 975], [0.15, 1, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Speed ramp energy surge in Stage 4 (frames 965..1128)
  const surgeActive =
    frame >= 965 && frame <= 1128
      ? interpolate(frame, [965, 985, 1110, 1128], [0, 1, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const surgeProgress = ((frame - 965) / 54) % 1;
  const surgeX = 3.2 + surgeProgress * 4.6;

  // Materials memoized once
  const mats = useMemo(() => {
    const sky = createDitherSkyMaterial();
    const outline = createPixelOutlineMaterial(0.05, '#080b16');
    const magnetronFrontOutline = createPixelOutlineMaterial(0.05, '#080b16');
    const ovenDoorOutline = createPixelOutlineMaterial(0.05, '#080b16');

    const woodBench = createPixelDitherMaterial({
      baseHex: '#78472a',
      shadowHex: '#361c0e',
      highlightHex: '#b87a4b',
      ditherStrength: 0.22,
    });
    const darkSteel = createPixelDitherMaterial({
      baseHex: '#3f4d63',
      shadowHex: '#18202f',
      highlightHex: '#7c90ad',
    });
    const militaryOlive = createPixelDitherMaterial({
      baseHex: '#4d5e3c',
      shadowHex: '#222b1a',
      highlightHex: '#84996e',
    });
    const copperBody = createPixelDitherMaterial({
      baseHex: '#c25927',
      shadowHex: '#5c220c',
      highlightHex: '#f59e6c',
      doubleSided: true,
    });
    const copperFront = createPixelDitherMaterial({
      baseHex: '#d96b34',
      shadowHex: '#692910',
      highlightHex: '#fdba8c',
    });
    const copperCavity = createPixelDitherMaterial({
      baseHex: '#9a3f17',
      shadowHex: '#3d1505',
      highlightHex: '#ea7b44',
      doubleSided: true,
    });
    const hotCathode = createPixelDitherMaterial({
      baseHex: '#f97316',
      shadowHex: '#9a3412',
      highlightHex: '#fef08a',
      emissiveHex: '#facc15',
      emissiveStrength: 0.65,
    });
    const magnetRed = createPixelDitherMaterial({
      baseHex: '#dc2626',
      shadowHex: '#7f1d1d',
      highlightHex: '#f87171',
    });
    const magnetBlue = createPixelDitherMaterial({
      baseHex: '#2563eb',
      shadowHex: '#1e3a8a',
      highlightHex: '#60a5fa',
    });
    const cyanWave = createPixelDitherMaterial({
      baseHex: '#06b6d4',
      shadowHex: '#0e7490',
      highlightHex: '#a5f3fc',
      emissiveHex: '#38bdf8',
      emissiveStrength: 0.72,
      doubleSided: true,
    });
    const electronYellow = createPixelDitherMaterial({
      baseHex: '#facc15',
      shadowHex: '#a16207',
      highlightHex: '#fef9c3',
      emissiveHex: '#fde047',
      emissiveStrength: 0.8,
    });

    // Spencer lab coat, shirt pocket & melting candy bar
    const labCoat = createPixelDitherMaterial({
      baseHex: '#e2e8f0',
      shadowHex: '#64748b',
      highlightHex: '#ffffff',
    });
    const engineerShirt = createPixelDitherMaterial({
      baseHex: '#475569',
      shadowHex: '#1e293b',
      highlightHex: '#94a3b8',
    });
    const candyWrapper = createPixelDitherMaterial({
      baseHex: '#eab308',
      shadowHex: '#854d0e',
      highlightHex: '#fef08a',
    });
    const candyWrapperRed = createPixelDitherMaterial({
      baseHex: '#dc2626',
      shadowHex: '#7f1d1d',
      highlightHex: '#fca5a5',
    });
    const chocolate = createPixelDitherMaterial({
      baseHex: '#542c16',
      shadowHex: '#241006',
      highlightHex: '#8c4f2b',
    });

    // Popcorn dish, corn kernels, popped white puffs
    const glassDish = createPixelDitherMaterial({
      baseHex: '#93c5fd',
      shadowHex: '#1e3a8a',
      highlightHex: '#eff6ff',
    });
    const cornKernel = createPixelDitherMaterial({
      baseHex: '#f59e0b',
      shadowHex: '#92400e',
      highlightHex: '#fde68a',
    });
    const popcornPuff = createPixelDitherMaterial({
      baseHex: '#fef9c3',
      shadowHex: '#ca8a04',
      highlightHex: '#ffffff',
    });

    // Stage 2 & 3 Cloth weave, Macro Chocolate cutaway & H2O dipoles
    const clothFiber = createPixelDitherMaterial({
      baseHex: '#94a3b8',
      shadowHex: '#334155',
      highlightHex: '#e2e8f0',
    });
    const macroChocolate = createPixelDitherMaterial({
      baseHex: '#5c2e14',
      shadowHex: '#261005',
      highlightHex: '#9c552b',
      emissiveHex: '#ef4444',
      emissiveStrength: 0,
      doubleSided: true,
    });
    const oxygenAtom = createPixelDitherMaterial({
      baseHex: '#ef4444',
      shadowHex: '#7f1d1d',
      highlightHex: '#fca5a5',
      emissiveHex: '#fb7185',
      emissiveStrength: 0.25,
    });
    const hydrogenAtom = createPixelDitherMaterial({
      baseHex: '#38bdf8',
      shadowHex: '#0369a1',
      highlightHex: '#f0f9ff',
      emissiveHex: '#7dd3fc',
      emissiveStrength: 0.3,
    });
    const frictionSpark = createPixelDitherMaterial({
      baseHex: '#f97316',
      shadowHex: '#9a3412',
      highlightHex: '#fef08a',
      emissiveHex: '#ff5500',
      emissiveStrength: 0.82,
    });

    // Stage 4 & Finale Cutaway Microwave Oven
    const ovenExterior = createPixelDitherMaterial({
      baseHex: '#e2e8f0',
      shadowHex: '#64748b',
      highlightHex: '#ffffff',
      doubleSided: true,
    });
    const ovenSteelCavity = createPixelDitherMaterial({
      baseHex: '#64748b',
      shadowHex: '#1e293b',
      highlightHex: '#cbd5e1',
      doubleSided: true,
    });
    const ovenDoorFront = createPixelDitherMaterial({
      baseHex: '#cbd5e1',
      shadowHex: '#475569',
      highlightHex: '#ffffff',
    });
    const ovenWindowDark = createPixelDitherMaterial({
      baseHex: '#1e293b',
      shadowHex: '#090d1a',
      highlightHex: '#475569',
    });
    const ledGreen = createPixelDitherMaterial({
      baseHex: '#22c55e',
      shadowHex: '#14532d',
      highlightHex: '#bbf7d0',
      emissiveHex: '#4ade80',
      emissiveStrength: 0.75,
    });

    return {
      sky,
      outline,
      magnetronFrontOutline,
      ovenDoorOutline,
      woodBench,
      darkSteel,
      militaryOlive,
      copperBody,
      copperFront,
      copperCavity,
      hotCathode,
      magnetRed,
      magnetBlue,
      cyanWave,
      electronYellow,
      labCoat,
      engineerShirt,
      candyWrapper,
      candyWrapperRed,
      chocolate,
      glassDish,
      cornKernel,
      popcornPuff,
      clothFiber,
      macroChocolate,
      oxygenAtom,
      hydrogenAtom,
      frictionSpark,
      ovenExterior,
      ovenSteelCavity,
      ovenDoorFront,
      ovenWindowDark,
      ledGreen,
    };
  }, []);

  // Deterministically update material uniforms for this frame
  mats.sky.uniforms.uCutawayBlend.value = cutaway;
  mats.copperFront.uniforms.uOpacity.value = 1 - cutaway;
  mats.magnetronFrontOutline.uniforms.uOpacity.value = 1 - cutaway;
  mats.ovenDoorFront.uniforms.uOpacity.value = 1 - cutaway;
  mats.ovenWindowDark.uniforms.uOpacity.value = 1 - cutaway;
  mats.ovenDoorOutline.uniforms.uOpacity.value = 1 - cutaway;

  // Stage-specific dithered opacities
  mats.labCoat.uniforms.uOpacity.value = spencerOpacity;
  mats.engineerShirt.uniforms.uOpacity.value = spencerOpacity;
  mats.candyWrapper.uniforms.uOpacity.value = spencerOpacity;
  mats.candyWrapperRed.uniforms.uOpacity.value = spencerOpacity;
  mats.chocolate.uniforms.uOpacity.value = spencerOpacity;

  mats.glassDish.uniforms.uOpacity.value = dishOpacity;
  mats.clothFiber.uniforms.uOpacity.value = scienceOpacity;
  mats.macroChocolate.uniforms.uOpacity.value = scienceOpacity;
  mats.macroChocolate.uniforms.uEmissiveStrength.value = heatIntensity * 0.42;
  mats.oxygenAtom.uniforms.uOpacity.value = scienceOpacity;
  mats.oxygenAtom.uniforms.uEmissiveStrength.value =
    0.25 + heatIntensity * 0.55;
  mats.hydrogenAtom.uniforms.uOpacity.value = scienceOpacity;

  mats.hotCathode.uniforms.uEmissiveStrength.value =
    0.55 + 0.25 * Math.sin(simPhase * Math.PI * 16);

  const ovenMats = [
    mats.ovenExterior,
    mats.ovenSteelCavity,
    mats.ovenDoorFront,
    mats.ovenWindowDark,
    mats.ledGreen,
  ];
  for (const m of ovenMats) {
    m.uniforms.uSurgeActive.value = surgeActive;
    m.uniforms.uSurgeX.value = surgeX;
  }

  // Candy melting progress in Act 1 (loops cleanly back to unmelted at frame 1255..1260 -> 0)
  const candyMelt =
    frame < 160
      ? interpolate(frame, [12, 132], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Dipole oscillation angle: flips violently back & forth with the 2.45 GHz wave!
  const dipoleWaveFreq = frame >= 750 && frame < 960 ? 26 : 14;
  const baseDipoleFlip = Math.sin(simPhase * Math.PI * dipoleWaveFreq);

  const frontPeelZ = cutaway * 0.7;

  // Electron vortex particles inside Cavity Magnetron (8 cavities, swirling spoke-wheel)
  const electrons = useMemo(() => {
    const arr: Array<{x: number; y: number; z: number; size: number}> = [];
    for (let i = 0; i < 24; i++) {
      const spoke = i % 4;
      const radialFrac = ((i * 0.29 + simPhase * 3.2) % 1);
      const r = 0.24 + radialFrac * 0.42;
      const theta =
        (spoke * Math.PI) / 2 +
        simPhase * Math.PI * 14 +
        radialFrac * 1.15;
      arr.push({
        x: Math.cos(theta) * r,
        y: Math.sin(theta) * r,
        z: 0.12 + (i % 3) * 0.04,
        size: 0.048 + radialFrac * 0.022,
      });
    }
    return arr;
  }, [simPhase]);

  // Propagating 2.45 GHz Cyan Wave Rings shooting right out of the Radar Waveguide Horn
  const radarWaveRings = useMemo(() => {
    const rings: Array<{x: number; radius: number}> = [];
    const maxDist = frame >= 560 && frame < 970 ? 2.95 : 1.95;
    for (let i = 0; i < 6; i++) {
      const p = (simPhase * 2.4 + i / 6) % 1;
      rings.push({
        x: -0.35 + p * maxDist,
        radius: 0.22 + p * 0.42,
      });
    }
    return rings;
  }, [simPhase, frame]);

  // Bouncing Cyan Microwave Particles inside the Stage 4 Steel Microwave Oven Cavity
  const ovenBounceDots = useMemo(() => {
    // 3 multi-bounce ray paths inside cavity x=[-1.35..+0.95], y=[-0.85..+0.85] relative to oven center (5.35, -0.35, 0)
    const paths: readonly (readonly [number, number][])[] = [
      [
        [1.05, 0.35], // Magnetron feed port (right-top)
        [-1.28, 0.72], // Bounce off top-left steel ceiling/wall
        [-0.25, -0.58], // Hit turntable popcorn!
      ],
      [
        [1.05, 0.25],
        [-1.32, -0.15], // Bounce off left steel wall
        [-0.1, -0.62], // Hit turntable popcorn!
      ],
      [
        [1.05, 0.15],
        [0.15, 0.82], // Bounce off top steel ceiling
        [-0.85, -0.82], // Bounce off bottom steel floor
        [-0.2, -0.52], // Hit turntable popcorn!
      ],
    ];

    const dots: Array<{x: number; y: number; z: number}> = [];
    paths.forEach((pts, pIdx) => {
      const segs = pts.length - 1;
      for (let j = 0; j < 14; j++) {
        const u = ((simPhase * 2.8 + j / 14 + pIdx * 0.21) % 1) * segs;
        const sIdx = Math.min(segs - 1, Math.floor(u));
        const frac = u - sIdx;
        const a = pts[sIdx];
        const b = pts[sIdx + 1];
        dots.push({
          x: a[0] + (b[0] - a[0]) * frac,
          y: a[1] + (b[1] - a[1]) * frac,
          z: 0.18 + (pIdx - 1) * 0.16,
        });
      }
    });
    return dots;
  }, [simPhase]);

  return (
    <>
      <CameraRig frame={frame} />

      {/* Ordered-Dithered Pixel Lab Wall / Blueprint Backdrop */}
      <mesh material={mats.sky} renderOrder={-10} frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
      </mesh>

      {/* ==================== CONTINUOUS WORKBENCH / BLUEPRINT FLOOR ==================== */}
      <group>
        <mesh position={[2.0, -2.25, 0]} material={mats.woodBench}>
          <boxGeometry args={[16, 0.42, 5.5]} />
        </mesh>
        <mesh position={[2.0, -2.02, 2.1]} material={mats.darkSteel}>
          <boxGeometry args={[16, 0.08, 0.22]} />
        </mesh>
        {/* Background 1945 Oscilloscope Rack Silhouette */}
        <group position={[-3.4, -1.1, -1.9]}>
          <mesh material={mats.darkSteel}>
            <boxGeometry args={[1.4, 1.9, 0.9]} />
          </mesh>
          <mesh position={[0.1, 0.35, 0.46]} material={mats.ledGreen}>
            <cylinderGeometry args={[0.26, 0.26, 0.05, 12]} />
          </mesh>
        </group>
      </group>

      {/* ==================== LEFT STATION: 1945 WW2 CAVITY MAGNETRON ==================== */}
      <group position={[-1.55, -0.35, 0]}>
        {/* Heavy Military Olive Radar Pedestal & Cooling Fins */}
        <mesh position={[0, -1.35, 0]} material={mats.militaryOlive}>
          <boxGeometry args={[1.55, 0.78, 1.15]} />
        </mesh>
        <mesh position={[0, -1.35, 0]} material={mats.outline}>
          <boxGeometry args={[1.55, 0.78, 1.15]} />
        </mesh>
        {[-0.65, -0.45, 0.45, 0.65].map((fx, idx) => (
          <mesh key={idx} position={[fx, -0.82, -0.1]} material={mats.darkSteel}>
            <boxGeometry args={[0.08, 0.45, 0.95]} />
          </mesh>
        ))}

        {/* Red / Blue Permanent Horseshoe Magnet Poles Behind Copper Cylinder */}
        <mesh
          position={[-0.55, 0.55, -0.36]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.magnetRed}
        >
          <cylinderGeometry args={[0.42, 0.42, 0.32, 12]} />
        </mesh>
        <mesh
          position={[-0.55, -0.55, -0.36]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.magnetBlue}
        >
          <cylinderGeometry args={[0.42, 0.42, 0.32, 12]} />
        </mesh>

        {/* Main Copper Anode Cylinder (Facing Camera along +Z so interior is 100% readable!) */}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.copperBody}>
          <cylinderGeometry args={[0.92, 0.92, 0.64, 20, 1, true]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.outline}>
          <cylinderGeometry args={[0.92, 0.92, 0.64, 20]} />
        </mesh>
        {/* Copper Back Plate */}
        <mesh
          position={[0, 0, -0.31]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.copperCavity}
        >
          <cylinderGeometry args={[0.9, 0.9, 0.06, 20]} />
        </mesh>

        {/* 8 Radial Copper Resonant Cavities (Classic Magnetron 8-Lobe Interior!) */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((cIdx) => {
          const angle = (cIdx * Math.PI) / 4;
          const vaneAngle = angle + Math.PI / 8;
          return (
            <group key={cIdx}>
              {/* Copper Vane Divider Wall between cavities */}
              <mesh
                position={[
                  Math.cos(vaneAngle) * 0.58,
                  Math.sin(vaneAngle) * 0.58,
                  0,
                ]}
                rotation={[0, 0, vaneAngle]}
                material={mats.copperBody}
              >
                <boxGeometry args={[0.52, 0.13, 0.52]} />
              </mesh>
              {/* Dark Resonant Chamber Cylinder Hole */}
              <mesh
                position={[
                  Math.cos(angle) * 0.64,
                  Math.sin(angle) * 0.64,
                  0.04,
                ]}
                rotation={[Math.PI / 2, 0, 0]}
                material={mats.copperCavity}
              >
                <cylinderGeometry args={[0.15, 0.15, 0.48, 10]} />
              </mesh>
            </group>
          );
        })}

        {/* Glowing Central Hot Cathode Emitter */}
        <mesh
          position={[0, 0, 0.04]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.hotCathode}
        >
          <cylinderGeometry args={[0.2, 0.2, 0.54, 12]} />
        </mesh>

        {/* Swirling Yellow Electron Vortex Particles */}
        {electrons.map((el, idx) => (
          <mesh
            key={idx}
            position={[el.x, el.y, el.z]}
            material={mats.electronYellow}
          >
            <boxGeometry args={[el.size, el.size, el.size]} />
          </mesh>
        ))}

        {/* Right-Facing Copper Waveguide Horn Emitter */}
        <group position={[1.05, 0, 0]}>
          <mesh
            position={[-0.22, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={mats.copperBody}
          >
            <cylinderGeometry args={[0.2, 0.16, 0.48, 10]} />
          </mesh>
          {/* Flared Rectangular Radar Horn */}
          <mesh
            position={[0.16, 0, 0]}
            rotation={[0, 0, -Math.PI / 2]}
            material={mats.copperBody}
          >
            <cylinderGeometry args={[0.42, 0.18, 0.48, 4]} />
          </mesh>
          <mesh
            position={[0.16, 0, 0]}
            rotation={[0, 0, -Math.PI / 2]}
            material={mats.outline}
          >
            <cylinderGeometry args={[0.42, 0.18, 0.48, 4]} />
          </mesh>
        </group>

        {/* Cutaway Front Copper Cap (Peels open via Bayer Alpha Dither at frame 285!) */}
        {cutaway < 0.96 && (
          <group position={[0, 0, 0.33 + frontPeelZ]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.copperFront}>
              <cylinderGeometry args={[0.93, 0.93, 0.08, 20]} />
            </mesh>
            <mesh
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.magnetronFrontOutline}
            >
              <cylinderGeometry args={[0.93, 0.93, 0.08, 20]} />
            </mesh>
            <mesh
              position={[0, 0, 0.06]}
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.darkSteel}
            >
              <cylinderGeometry args={[0.28, 0.28, 0.08, 12]} />
            </mesh>
          </group>
        )}
      </group>

      {/* ==================== PROPAGATING 2.45 GHz CYAN MICROWAVE RINGS ==================== */}
      {frame < 972 || frame >= 1230 ? (
        <group position={[0, -0.35, 0]}>
          {radarWaveRings.map((ring, idx) => (
            <mesh
              key={idx}
              position={[ring.x, 0, 0.15]}
              rotation={[0, Math.PI / 2, 0]}
              material={mats.cyanWave}
            >
              <torusGeometry args={[ring.radius, 0.036, 6, 16]} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* ==================== ACT 1: PERCY SPENCER'S POCKET & MELTING CANDY BAR ==================== */}
      {spencerOpacity > 0.02 && (
        <group position={[1.38, -0.55, 0]}>
          {/* Engineer Shirt Torso */}
          <mesh position={[0.15, -0.25, -0.15]} material={mats.engineerShirt}>
            <boxGeometry args={[1.65, 2.35, 0.72]} />
          </mesh>
          {/* White Lab Coat Left & Right Lapels */}
          <mesh position={[-0.58, -0.25, -0.05]} material={mats.labCoat}>
            <boxGeometry args={[0.52, 2.38, 0.8]} />
          </mesh>
          <mesh position={[0.82, -0.25, -0.05]} material={mats.labCoat}>
            <boxGeometry args={[0.56, 2.38, 0.8]} />
          </mesh>

          {/* Shirt Breast Pocket */}
          <mesh position={[0.02, -0.18, 0.24]} material={mats.engineerShirt}>
            <boxGeometry args={[0.78, 0.84, 0.14]} />
          </mesh>
          <mesh position={[0.02, -0.18, 0.24]} material={mats.outline}>
            <boxGeometry args={[0.78, 0.84, 0.14]} />
          </mesh>

          {/* Candy Wrapper Half-Tucked Inside Pocket */}
          <mesh
            position={[0.02, 0.22, 0.26]}
            rotation={[0, 0, -0.12]}
            material={mats.candyWrapper}
          >
            <boxGeometry args={[0.48, 0.44, 0.14]} />
          </mesh>
          <mesh
            position={[0.02, 0.24, 0.34]}
            rotation={[0, 0, -0.12]}
            material={mats.candyWrapperRed}
          >
            <boxGeometry args={[0.49, 0.12, 0.03]} />
          </mesh>

          {/* Exposed Chocolate Top Sagging & Melting as Radar Waves Hit It! */}
          <mesh
            position={[
              0.0 - candyMelt * 0.08,
              0.54 - candyMelt * 0.18,
              0.27 + candyMelt * 0.05,
            ]}
            rotation={[0.15 * candyMelt, 0, -0.12 - candyMelt * 0.38]}
            scale={[1 + candyMelt * 0.22, 1 - candyMelt * 0.28, 1]}
            material={mats.chocolate}
          >
            <boxGeometry args={[0.44, 0.42, 0.13]} />
          </mesh>

          {/* Warm Melted Chocolate Goo Puddle & Falling Drips down the Pocket */}
          {candyMelt > 0.12 && (
            <>
              <mesh
                position={[-0.08, 0.26, 0.35]}
                scale={[0.5 + candyMelt * 0.8, 0.4 + candyMelt * 0.9, 1]}
                material={mats.chocolate}
              >
                <sphereGeometry args={[0.16, 10, 8]} />
              </mesh>
              {[0, 1, 2].map((dIdx) => {
                const dripP = ((simPhase * 1.8 + dIdx * 0.33) % 1) * candyMelt;
                return (
                  <mesh
                    key={dIdx}
                    position={[
                      -0.14 + dIdx * 0.11,
                      0.22 - dripP * 0.68,
                      0.36,
                    ]}
                    material={mats.chocolate}
                  >
                    <sphereGeometry args={[0.065, 8, 6]} />
                  </mesh>
                );
              })}
            </>
          )}
        </group>
      )}

      {/* ==================== ACT 2: RAW CORN KERNELS EXPLODING INTO POPCORN ==================== */}
      {dishOpacity > 0.02 && (
        <group position={[1.05, -0.82, 0]}>
          {/* Lab Stand Pedestal */}
          <mesh position={[0, -0.62, 0]} material={mats.darkSteel}>
            <cylinderGeometry args={[0.32, 0.46, 1.05, 12]} />
          </mesh>
          {/* Pyrex Glass Lab Dish */}
          <mesh position={[0, -0.04, 0]} material={mats.glassDish}>
            <cylinderGeometry args={[0.68, 0.52, 0.22, 16]} />
          </mesh>
          <mesh position={[0, -0.04, 0]} material={mats.outline}>
            <cylinderGeometry args={[0.68, 0.52, 0.22, 16]} />
          </mesh>

          {/* 10 Corn Kernels that Pop One-by-One into Fluffy 3D Pixel Popcorn! */}
          {POPCORN_KERNELS.map((k) => {
            const isPopped = frame >= k.popFrame;
            const dt = Math.max(0, frame - k.popFrame);
            // Parabolic hop on pop, settling into bouncy pile
            const hopT = Math.min(1, dt / 24);
            const bounceY = isPopped
              ? Math.sin(hopT * Math.PI) * k.apexY +
                (hopT >= 1 ? 0.14 + (k.id % 3) * 0.11 : 0.14 * hopT)
              : 0.08;
            const curX = k.baseX + (isPopped ? k.driftX * hopT : 0);
            const popScale = isPopped
              ? interpolate(dt, [0, 5, 10], [0.4, 1.35, 1.0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : 1;

            return (
              <group
                key={k.id}
                position={[curX, bounceY, k.baseZ]}
                scale={[popScale, popScale, popScale]}
              >
                {!isPopped ? (
                  <mesh material={mats.cornKernel}>
                    <sphereGeometry args={[0.095, 8, 6]} />
                  </mesh>
                ) : (
                  <group rotation={[dt * 0.08, dt * 0.11, 0]}>
                    <mesh material={mats.popcornPuff}>
                      <sphereGeometry args={[0.16, 8, 8]} />
                    </mesh>
                    <mesh position={[0.1, 0.08, 0.04]} material={mats.popcornPuff}>
                      <sphereGeometry args={[0.12, 8, 8]} />
                    </mesh>
                    <mesh position={[-0.09, 0.07, -0.04]} material={mats.popcornPuff}>
                      <sphereGeometry args={[0.125, 8, 8]} />
                    </mesh>
                    <mesh position={[0, -0.06, 0.09]} material={mats.cornKernel}>
                      <sphereGeometry args={[0.075, 6, 6]} />
                    </mesh>
                  </group>
                )}
              </group>
            );
          })}
        </group>
      )}

      {/* ==================== ACTS 5 & 6: DRY POCKET CLOTH MESH + H2O DIPOLES IN CHOCOLATE ==================== */}
      {scienceOpacity > 0.02 && (
        <group>
          {/* Left: Dry Cotton Pocket Weave Cross-Section (Waves pass straight through!) */}
          <group position={[0.55, -0.35, 0]}>
            {[-0.6, -0.3, 0, 0.3, 0.6].map((fy, idx) => (
              <mesh
                key={`h-${idx}`}
                position={[0, fy, (idx % 2) * 0.05]}
                rotation={[0, 0, Math.PI / 2]}
                material={mats.clothFiber}
              >
                <cylinderGeometry args={[0.045, 0.045, 0.55, 8]} />
              </mesh>
            ))}
            {[-0.16, 0, 0.16].map((fx, idx) => (
              <mesh
                key={`v-${idx}`}
                position={[fx, 0, 0.02]}
                material={mats.clothFiber}
              >
                <cylinderGeometry args={[0.045, 0.045, 1.58, 8]} />
              </mesh>
            ))}
          </group>

          {/* Right: Cutaway Chocolate Block Packed with Polar H2O Dipole Molecules */}
          <group position={[1.85, -0.35, 0]}>
            {/* Cutaway Chocolate Back Cavity */}
            <mesh position={[0, 0, -0.14]} material={mats.macroChocolate}>
              <boxGeometry args={[1.26, 1.65, 0.34]} />
            </mesh>
            <mesh position={[0, 0, -0.14]} material={mats.outline}>
              <boxGeometry args={[1.26, 1.65, 0.34]} />
            </mesh>

            {/* 7 Polar Water (H2O) Dipole Molecules Flipping Back & Forth with 2.45 GHz Wave! */}
            {DIPOLE_OFFSETS.map((d, idx) => {
              const flipAmp = frame >= 750 ? 1.45 : 0.45;
              const rotZ =
                Math.sin(simPhase * Math.PI * dipoleWaveFreq + d.phaseOffset) *
                flipAmp;
              const jitterX =
                heatIntensity *
                Math.sin(simPhase * Math.PI * 34 + idx * 1.9) *
                0.035;
              const jitterY =
                heatIntensity *
                Math.cos(simPhase * Math.PI * 30 + idx * 2.3) *
                0.035;

              return (
                <group
                  key={idx}
                  position={[d.x + jitterX, d.y + jitterY, d.z]}
                  rotation={[0, 0, rotZ]}
                  scale={[d.scale, d.scale, d.scale]}
                >
                  {/* Oxygen (-) Red Sphere */}
                  <mesh material={mats.oxygenAtom}>
                    <sphereGeometry args={[0.135, 12, 10]} />
                  </mesh>
                  <mesh material={mats.outline}>
                    <sphereGeometry args={[0.135, 12, 10]} />
                  </mesh>
                  {/* Two Hydrogen (+) Cyan-White Spheres at 104.5° Bond Angle */}
                  <mesh position={[-0.12, 0.11, 0.03]} material={mats.hydrogenAtom}>
                    <sphereGeometry args={[0.082, 10, 8]} />
                  </mesh>
                  <mesh position={[0.12, 0.11, 0.03]} material={mats.hydrogenAtom}>
                    <sphereGeometry args={[0.082, 10, 8]} />
                  </mesh>
                </group>
              );
            })}

            {/* Glowing Orange-Red Thermal Friction Sparks inside Stage 3 */}
            {heatIntensity > 0.05 &&
              Array.from({length: 20}).map((_, sIdx) => {
                const p = (simPhase * 3.2 + sIdx / 20) % 1;
                const angle = sIdx * 1.618 * Math.PI * 2;
                const rad = 0.15 + p * 0.62;
                return (
                  <mesh
                    key={sIdx}
                    position={[
                      Math.cos(angle) * rad * 0.85,
                      Math.sin(angle) * rad * 1.1,
                      0.28,
                    ]}
                    scale={[
                      heatIntensity * (1 - p * 0.5),
                      heatIntensity * (1 - p * 0.5),
                      heatIntensity,
                    ]}
                    material={
                      sIdx % 2 === 0 ? mats.frictionSpark : mats.electronYellow
                    }
                  >
                    <boxGeometry args={[0.085, 0.085, 0.085]} />
                  </mesh>
                );
              })}

            {/* Oscillating Sine-Wave Electric Field Indicator above Chocolate in Stage 3 */}
            {frame >= 748 && frame < 965 && (
              <group position={[0, 0.96, 0.2]}>
                {Array.from({length: 13}).map((_, wIdx) => {
                  const wx = -0.54 + wIdx * 0.09;
                  const wy =
                    Math.sin(wx * 5.2 - simPhase * Math.PI * dipoleWaveFreq) *
                    0.12;
                  return (
                    <mesh
                      key={wIdx}
                      position={[wx, wy, 0]}
                      material={
                        baseDipoleFlip > 0 ? mats.cyanWave : mats.electronYellow
                      }
                    >
                      <boxGeometry args={[0.065, 0.065, 0.065]} />
                    </mesh>
                  );
                })}
              </group>
            )}
          </group>
        </group>
      )}

      {/* ==================== ACTS 7 & 8: CUTAWAY STEEL MICROWAVE OVEN ==================== */}
      <group position={[5.35, -0.35, 0]}>
        {/* Outer Oven Chassis Back, Top, Bottom, Left & Right Control Column */}
        <mesh position={[0, 0, -0.92]} material={mats.ovenExterior}>
          <boxGeometry args={[3.55, 2.28, 0.14]} />
        </mesh>
        <mesh position={[0, 1.08, 0]} material={mats.ovenExterior}>
          <boxGeometry args={[3.55, 0.14, 1.96]} />
        </mesh>
        <mesh position={[0, -1.08, 0]} material={mats.ovenExterior}>
          <boxGeometry args={[3.55, 0.16, 1.96]} />
        </mesh>
        <mesh position={[-1.71, 0, 0]} material={mats.ovenExterior}>
          <boxGeometry args={[0.14, 2.28, 1.96]} />
        </mesh>
        <mesh position={[1.71, 0, 0]} material={mats.ovenExterior}>
          <boxGeometry args={[0.14, 2.28, 1.96]} />
        </mesh>

        {/* Reflective Steel Cage Inner Cavity Walls (Bounces Microwaves In!) */}
        <mesh position={[-0.35, 0, -0.82]} material={mats.ovenSteelCavity}>
          <boxGeometry args={[2.58, 1.92, 0.06]} />
        </mesh>
        <mesh position={[-1.58, 0, 0]} material={mats.ovenSteelCavity}>
          <boxGeometry args={[0.08, 1.92, 1.75]} />
        </mesh>
        <mesh position={[-0.35, 0.92, 0]} material={mats.ovenSteelCavity}>
          <boxGeometry args={[2.58, 0.08, 1.75]} />
        </mesh>
        <mesh position={[-0.35, -0.92, 0]} material={mats.ovenSteelCavity}>
          <boxGeometry args={[2.58, 0.08, 1.75]} />
        </mesh>
        {/* Steel Divider Wall Between Cavity and Side Magnetron Bay */}
        <mesh position={[0.92, 0, 0]} material={mats.ovenSteelCavity}>
          <boxGeometry args={[0.08, 1.92, 1.75]} />
        </mesh>

        {/* Side-Mounted Compact Magnetron Inside Right Tech Compartment */}
        <group position={[1.28, 0.25, 0.1]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.copperBody}>
            <cylinderGeometry args={[0.28, 0.28, 0.36, 12]} />
          </mesh>
          <mesh position={[0, -0.35, 0]} material={mats.magnetRed}>
            <boxGeometry args={[0.48, 0.28, 0.42]} />
          </mesh>
          {/* Waveguide port feeding into steel cavity */}
          <mesh
            position={[-0.28, 0.04, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={mats.copperBody}
          >
            <cylinderGeometry args={[0.11, 0.11, 0.38, 8]} />
          </mesh>
        </group>

        {/* Right Front Digital Timer & Start Button Panel (Mounted on Control Faceplate) */}
        {cutaway < 0.96 && (
          <group position={[1.32, 0, 0.96 + frontPeelZ]}>
            <mesh material={mats.ovenDoorFront}>
              <boxGeometry args={[0.74, 2.12, 0.12]} />
            </mesh>
            <mesh material={mats.ovenDoorOutline}>
              <boxGeometry args={[0.74, 2.12, 0.12]} />
            </mesh>
            <mesh position={[0, 0.58, 0.05]} material={mats.darkSteel}>
              <boxGeometry args={[0.56, 0.32, 0.08]} />
            </mesh>
            <mesh position={[0, 0.58, 0.1]} material={mats.ledGreen}>
              <boxGeometry args={[0.44, 0.18, 0.03]} />
            </mesh>
            <mesh position={[0, -0.45, 0.06]} material={mats.magnetRed}>
              <boxGeometry args={[0.46, 0.22, 0.08]} />
            </mesh>
          </group>
        )}

        {/* Spinning Glass Turntable + Overflowing Bowl of Fresh Popcorn! */}
        <group
          position={[-0.32, -0.78, 0.05]}
          rotation={[0, simPhase * Math.PI * 8, 0]}
        >
          {/* Glass Turntable Disc */}
          <mesh material={mats.glassDish}>
            <cylinderGeometry args={[0.78, 0.78, 0.06, 18]} />
          </mesh>
          {/* Red/Cream Popcorn Bowl */}
          <mesh position={[0, 0.2, 0]} material={mats.magnetRed}>
            <cylinderGeometry args={[0.48, 0.32, 0.34, 14]} />
          </mesh>
          {/* Mound of Fluffy Popped Popcorn Inside Bowl */}
          {[
            [0, 0.42, 0],
            [-0.2, 0.38, 0.14],
            [0.2, 0.39, 0.12],
            [-0.16, 0.38, -0.16],
            [0.18, 0.38, -0.14],
            [0, 0.48, 0.16],
            [-0.08, 0.49, -0.08],
          ].map((pos, pIdx) => (
            <mesh
              key={pIdx}
              position={[pos[0], pos[1], pos[2]]}
              material={pIdx % 3 === 0 ? mats.cornKernel : mats.popcornPuff}
            >
              <sphereGeometry args={[0.16, 8, 8]} />
            </mesh>
          ))}
        </group>

        {/* Bouncing Cyan 2.45 GHz Microwave Beams Ricocheting off Steel Walls! */}
        {cutaway > 0.1 &&
          ovenBounceDots.map((pt, bIdx) => (
            <mesh
              key={bIdx}
              position={[pt.x, pt.y, pt.z]}
              material={mats.cyanWave}
            >
              <boxGeometry args={[0.085, 0.085, 0.085]} />
            </mesh>
          ))}

        {/* Cutaway Front Microwave Oven Door (Closes at Finale DING! frame 1114..1142) */}
        {cutaway < 0.96 && (
          <group position={[-0.35, 0, 0.96 + frontPeelZ]}>
            <mesh material={mats.ovenDoorFront}>
              <boxGeometry args={[2.68, 2.12, 0.12]} />
            </mesh>
            <mesh material={mats.ovenDoorOutline}>
              <boxGeometry args={[2.68, 2.12, 0.12]} />
            </mesh>
            {/* Dark Mesh Viewing Window */}
            <mesh position={[-0.1, 0.04, 0.05]} material={mats.ovenWindowDark}>
              <boxGeometry args={[1.95, 1.38, 0.05]} />
            </mesh>
            {/* Door Handle */}
            <mesh position={[1.05, 0.04, 0.14]} material={mats.darkSteel}>
              <boxGeometry args={[0.12, 1.25, 0.14]} />
            </mesh>
          </group>
        )}
      </group>
    </>
  );
};
