import React, {useEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {
  createOceanSkyMaterial,
  createPixelDitherMaterial,
  createPixelOutlineMaterial,
} from './PixelDitherMaterial';

type CameraKeyframe = {
  readonly frame: number;
  readonly pos: readonly [number, number, number];
  readonly target: readonly [number, number, number];
};

const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  // Scene 1 (0..150): Hook — wide ocean cross-section showing sky, sea & dropping concrete tube
  {frame: 0, pos: [0.0, 0.2, 13.6], target: [0.0, -0.35, 0]},
  {frame: 142, pos: [0.0, -0.2, 12.8], target: [0.0, -0.65, 0]},
  // Scene 2 (150..385): Problem #1 — push in to uneven seabed & cracking concrete tube
  {frame: 178, pos: [0.0, -0.85, 9.6], target: [0.0, -1.25, 0]},
  {frame: 376, pos: [0.0, -0.95, 9.2], target: [0.0, -1.25, 0]},
  // Scene 3 (385..570): Dredger ship carving flat seabed trench
  {frame: 412, pos: [0.0, -0.1, 13.4], target: [0.0, -0.6, 0]},
  {frame: 562, pos: [0.0, -0.25, 13.0], target: [0.0, -0.7, 0]},
  // Scene 4 (570..748): Problem #2 — close-up on open-ended concrete tube flooding underwater
  {frame: 596, pos: [0.0, -0.35, 8.8], target: [0.0, -0.65, 0]},
  {frame: 740, pos: [0.0, -0.45, 8.6], target: [0.0, -0.65, 0]},
  // Scene 5a (748..865): Breakthrough — dry dock on land (sealing bulkheads)
  {frame: 774, pos: [-0.75, 0.7, 11.4], target: [-0.75, 0.25, 0]},
  {frame: 865, pos: [-0.25, 0.65, 11.8], target: [-0.25, 0.15, 0]},
  // Scene 5b (865..1040): Floating across ocean & controlled sinking into trench
  {frame: 900, pos: [0.15, 0.35, 12.8], target: [0.05, -0.3, 0]},
  {frame: 1030, pos: [0.0, -0.55, 11.8], target: [0.0, -1.0, 0]},
  // Scene 6 (1040..1290): Final Solution — close-up on watertight joint, removing barriers & dry highway cars!
  {frame: 1068, pos: [0.0, -1.05, 8.8], target: [0.0, -1.35, 0]},
  {frame: 1280, pos: [0.0, -1.0, 9.2], target: [0.0, -1.3, 0]},
  // Scene 7 (1290..1480): Final Conclusion — heroic wide ocean pull-back showing full underwater highway
  {frame: 1345, pos: [0.0, -0.35, 13.4], target: [0.0, -0.75, 0]},
  {frame: 1470, pos: [0.0, -0.25, 13.8], target: [0.0, -0.7, 0]},
  // Scene 8 (1480..1590): Celebratory Ending — full hero view with festive 3D pixel confetti
  {frame: 1515, pos: [0.0, -0.15, 14.0], target: [0.0, -0.65, 0]},
  {frame: 1590, pos: [0.0, -0.15, 14.0], target: [0.0, -0.65, 0]},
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

  // Slight shockwave camera shake when concrete tube cracks on rocky seabed (frames 214..248)
  const crackShake =
    frame >= 214 && frame <= 248
      ? interpolate(frame, [214, 224, 248], [0, 0.08, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const sx = Math.sin(frame * 3.7) * crackShake;
  const sy = Math.cos(frame * 4.3) * crackShake;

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
  };
}

const CameraRig: React.FC<{
  frame: number;
  skyMat: THREE.ShaderMaterial;
}> = ({frame, skyMat}) => {
  const camera = useThree((s) => s.camera);
  const {pos, target} = sampleCamera(frame);

  // Compute screen UV y of world ocean surface y = +0.75 so dithered backdrop wave locks 1:1 to 3D ships!
  const halfH = pos[2] * Math.tan((18 * Math.PI) / 180);
  const waterlineUv = 0.5 + (0.75 - target[1]) / (2 * halfH);
  skyMat.uniforms.uWaterlineUv.value = Math.max(0.08, Math.min(1.08, waterlineUv));
  skyMat.uniforms.uTime.value = frame / 30;
  skyMat.uniforms.uBlueprintGrid.value =
    frame >= 385 && frame < 1180 ? 0.65 : 0.15;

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

export const UnderwaterTunnelScene: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / 30;

  const mats = useMemo(() => {
    const sky = createOceanSkyMaterial();
    const outline = createPixelOutlineMaterial(0.048, '#070c18');

    const concrete = createPixelDitherMaterial({
      baseHex: '#cbd5e1',
      shadowHex: '#475569',
      highlightHex: '#f8fafc',
      doubleSided: true,
    });
    const concreteInner = createPixelDitherMaterial({
      baseHex: '#475569',
      shadowHex: '#1e293b',
      highlightHex: '#94a3b8',
      doubleSided: true,
    });
    const roadAsphalt = createPixelDitherMaterial({
      baseHex: '#334155',
      shadowHex: '#0f172a',
      highlightHex: '#64748b',
    });
    const seabedSand = createPixelDitherMaterial({
      baseHex: '#b47c48',
      shadowHex: '#593617',
      highlightHex: '#e6b883',
    });
    const seabedRock = createPixelDitherMaterial({
      baseHex: '#64748b',
      shadowHex: '#263042',
      highlightHex: '#94a3b8',
    });
    const gravelBed = createPixelDitherMaterial({
      baseHex: '#94a3b8',
      shadowHex: '#3f4b5e',
      highlightHex: '#e2e8f0',
    });
    const landGrass = createPixelDitherMaterial({
      baseHex: '#4d7c0f',
      shadowHex: '#1a2e05',
      highlightHex: '#a3e635',
    });
    const crackRed = createPixelDitherMaterial({
      baseHex: '#ef4444',
      shadowHex: '#7f1d1d',
      highlightHex: '#fca5a5',
      emissiveHex: '#ff3b30',
      emissiveStrength: 0.72,
    });
    const yellowBulkhead = createPixelDitherMaterial({
      baseHex: '#facc15',
      shadowHex: '#854d0e',
      highlightHex: '#fef9c3',
    });
    const shipOrange = createPixelDitherMaterial({
      baseHex: '#ea580c',
      shadowHex: '#7c2d12',
      highlightHex: '#fdba74',
    });
    const shipRed = createPixelDitherMaterial({
      baseHex: '#dc2626',
      shadowHex: '#7f1d1d',
      highlightHex: '#f87171',
    });
    const darkSteel = createPixelDitherMaterial({
      baseHex: '#334155',
      shadowHex: '#0f172a',
      highlightHex: '#64748b',
    });
    const waterFlood = createPixelDitherMaterial({
      baseHex: '#0ea5e9',
      shadowHex: '#0369a1',
      highlightHex: '#bae6fd',
      emissiveHex: '#38bdf8',
      emissiveStrength: 0.45,
      doubleSided: true,
    });
    const gasketGreen = createPixelDitherMaterial({
      baseHex: '#22c55e',
      shadowHex: '#14532d',
      highlightHex: '#bbf7d0',
      emissiveHex: '#4ade80',
      emissiveStrength: 0.65,
    });
    const warmLight = createPixelDitherMaterial({
      baseHex: '#fde047',
      shadowHex: '#ca8a04',
      highlightHex: '#ffffff',
      emissiveHex: '#fef08a',
      emissiveStrength: 0.85,
    });
    const fishOrange = createPixelDitherMaterial({
      baseHex: '#fb923c',
      shadowHex: '#9a3412',
      highlightHex: '#fed7aa',
    });

    return {
      sky,
      outline,
      concrete,
      concreteInner,
      roadAsphalt,
      seabedSand,
      seabedRock,
      gravelBed,
      landGrass,
      crackRed,
      yellowBulkhead,
      shipOrange,
      shipRed,
      darkSteel,
      waterFlood,
      gasketGreen,
      warmLight,
      fishOrange,
    };
  }, []);

  // ==================== ANIMATION STATES ====================
  // Jagged rocks exist in Scenes 1 & 2, then get dredged flat during Scene 3 (frames 412..540)
  const dredgeProgress = interpolate(frame, [412, 540], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.35, 0, 0.25, 1),
  });
  const rockScaleY = Math.max(0.001, 1 - dredgeProgress);

  // Scene 1 & 2 Dropping Tube (frames 0..385)
  const showDropTube = frame < 385;
  const dropY =
    frame < 150
      ? interpolate(frame, [18, 146], [1.55, -0.95], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.32, 0, 0.67, 1),
        })
      : interpolate(frame, [150, 214], [-0.95, -1.24], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
  const tubeTilt =
    frame >= 206 && frame < 385
      ? interpolate(frame, [206, 228], [0, -0.095], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        })
      : 0;
  const crackProgress =
    frame >= 216 && frame < 385
      ? interpolate(frame, [216, 246], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Scene 3 Dredger Ship (frames 385..570)
  const showDredger = frame >= 385 && frame < 572;
  const dredgerX = interpolate(frame, [390, 555], [-1.35, 1.35], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Scene 4 Open-Ended Flooding Tube (frames 570..748)
  const showFloodTube = frame >= 570 && frame < 748;
  const floodLevel = interpolate(frame, [602, 725], [0.05, 0.92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  // Scene 5 Breakthrough: Build on Land -> Seal Bulkheads -> Float -> Sink into Trench (frames 748..1040)
  const showBreakthrough = frame >= 748 && frame < 1040;
  const bulkheadClose = interpolate(frame, [768, 824], [0.75, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const floatX = interpolate(frame, [845, 938], [-0.95, 0.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.35, 0, 0.25, 1),
  });
  const floatSinkY =
    frame < 845
      ? 1.02
      : frame < 942
        ? interpolate(frame, [845, 880], [1.02, 0.56], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }) +
          Math.sin(timeSec * 4.5) * 0.045
        : interpolate(frame, [942, 1028], [0.56, -1.78], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.35, 0, 0.25, 1),
          });
  const ballastFill = interpolate(frame, [936, 1018], [0.05, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Scene 6-8 Final Solution & Celebration (frames 1040..1590)
  const showFinalSolution = frame >= 1040;
  const rightSectionX = interpolate(frame, [1048, 1102], [1.62, 1.24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const barrierLift = interpolate(frame, [1118, 1168], [0, 1.35], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const tunnelOpen = frame >= 1158;

  return (
    <>
      <CameraRig frame={frame} skyMat={mats.sky} />

      {/* Ordered-Dithered Coastal Sky + Ocean Surface + Deep Sea Backdrop */}
      <mesh material={mats.sky} renderOrder={-10} frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
      </mesh>

      {/* ==================== CONTINUOUS SEABED & TRENCH FOUNDATION ==================== */}
      <group>
        {/* Deep Seabed Earth Block (Below Trench) */}
        <mesh position={[0, -3.25, 0]} material={mats.seabedSand}>
          <boxGeometry args={[14, 1.9, 4.6]} />
        </mesh>

        {/* Left & Right Trench Berm Banks (Rise up when trench is carved at dredgeProgress > 0) */}
        <mesh position={[-3.35, -2.05, 0]} material={mats.seabedSand}>
          <boxGeometry args={[3.4, 0.65, 4.4]} />
        </mesh>
        <mesh position={[3.35, -2.05, 0]} material={mats.seabedSand}>
          <boxGeometry args={[3.4, 0.65, 4.4]} />
        </mesh>

        {/* Flat Dredged Gravel Foundation Bed (Revealed as Dredger Carves Trench!) */}
        {dredgeProgress > 0.05 && (
          <mesh position={[0, -2.28, 0.05]} material={mats.gravelBed}>
            <boxGeometry args={[5.4 * dredgeProgress, 0.16, 2.2]} />
          </mesh>
        )}

        {/* Jagged Uneven Rocky Seabed Peaks (Scenes 1 & 2, Dredged Away in Scene 3!) */}
        {dredgeProgress < 0.99 && (
          <group scale={[1, rockScaleY, 1]} position={[0, -2.3 * (1 - rockScaleY), 0]}>
            <mesh position={[-1.08, -1.85, 0.1]} material={mats.seabedRock}>
              <coneGeometry args={[0.72, 1.05, 6]} />
            </mesh>
            <mesh position={[-1.08, -1.85, 0.1]} material={mats.outline}>
              <coneGeometry args={[0.72, 1.05, 6]} />
            </mesh>
            <mesh position={[1.15, -1.96, -0.05]} material={mats.seabedRock}>
              <coneGeometry args={[0.68, 0.85, 6]} />
            </mesh>
            <mesh position={[1.15, -1.96, -0.05]} material={mats.outline}>
              <coneGeometry args={[0.68, 0.85, 6]} />
            </mesh>
            <mesh position={[-0.25, -2.18, 0.25]} material={mats.seabedRock}>
              <coneGeometry args={[0.45, 0.48, 5]} />
            </mesh>
            <mesh position={[0.48, -2.16, -0.18]} material={mats.seabedRock}>
              <coneGeometry args={[0.5, 0.52, 5]} />
            </mesh>
          </group>
        )}

        {/* Ambient Swimming Pixel Fish in Ocean Water */}
        {[0, 1, 2].map((fIdx) => {
          const dir = fIdx % 2 === 0 ? 1 : -1;
          const fx =
            ((((timeSec * 0.55 + fIdx * 0.37) % 1) * 7.6 - 3.8) * dir);
          const fy = -0.05 - fIdx * 0.42 + Math.sin(timeSec * 3.5 + fIdx) * 0.08;
          return (
            <group key={fIdx} position={[fx, fy, -1.15]}>
              <mesh material={mats.fishOrange}>
                <boxGeometry args={[0.26, 0.12, 0.08]} />
              </mesh>
              <mesh
                position={[-0.16 * dir, 0, 0]}
                material={mats.yellowBulkhead}
              >
                <boxGeometry args={[0.1, 0.16, 0.06]} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* ==================== SCENE 1 & 2: DROPPING CONCRETE TUBE & STRUCTURAL CRACKS ==================== */}
      {showDropTube && (
        <group position={[0, dropY, 0]} rotation={[0, 0, tubeTilt]}>
          {/* Crane Cables Hanging from Top during Scene 1 */}
          {frame < 210 && (
            <>
              <mesh position={[-1.0, 2.2, 0]} material={mats.darkSteel}>
                <cylinderGeometry args={[0.035, 0.035, 4.0, 6]} />
              </mesh>
              <mesh position={[1.0, 2.2, 0]} material={mats.darkSteel}>
                <cylinderGeometry args={[0.035, 0.035, 4.0, 6]} />
              </mesh>
            </>
          )}

          {/* Giant Concrete Tube (Split into Left & Right Halves that Buckle on Crack!) */}
          <group
            position={[-0.78, 0, 0]}
            rotation={[0, 0, -crackProgress * 0.08]}
          >
            <mesh material={mats.concrete}>
              <boxGeometry args={[1.56, 0.86, 1.05]} />
            </mesh>
            <mesh material={mats.outline}>
              <boxGeometry args={[1.56, 0.86, 1.05]} />
            </mesh>
            <mesh position={[0, 0, 0.54]} material={mats.concreteInner}>
              <boxGeometry args={[1.38, 0.54, 0.04]} />
            </mesh>
          </group>

          <group
            position={[0.78, 0, 0]}
            rotation={[0, 0, crackProgress * 0.11]}
          >
            <mesh material={mats.concrete}>
              <boxGeometry args={[1.56, 0.86, 1.05]} />
            </mesh>
            <mesh material={mats.outline}>
              <boxGeometry args={[1.56, 0.86, 1.05]} />
            </mesh>
            <mesh position={[0, 0, 0.54]} material={mats.concreteInner}>
              <boxGeometry args={[1.38, 0.54, 0.04]} />
            </mesh>
          </group>

          {/* Glowing Red Structural Crack Jagged Fracture + Falling Debris! */}
          {crackProgress > 0.05 && (
            <group position={[0, 0, 0.57]}>
              <mesh position={[0, 0.24, 0]} rotation={[0, 0, 0.25]} material={mats.crackRed}>
                <boxGeometry args={[0.1, 0.42 * crackProgress, 0.08]} />
              </mesh>
              <mesh position={[0.05, -0.05, 0]} rotation={[0, 0, -0.35]} material={mats.crackRed}>
                <boxGeometry args={[0.11, 0.44 * crackProgress, 0.08]} />
              </mesh>
              <mesh position={[-0.04, -0.28, 0]} rotation={[0, 0, 0.2]} material={mats.crackRed}>
                <boxGeometry args={[0.1, 0.36 * crackProgress, 0.08]} />
              </mesh>
              {/* Falling Concrete Chunks */}
              {[0, 1, 2, 3].map((cIdx) => {
                const fall = ((frame - 216) / 40 + cIdx * 0.2) % 1;
                return (
                  <mesh
                    key={cIdx}
                    position={[
                      (cIdx - 1.5) * 0.16,
                      -0.38 - fall * 0.85,
                      0.05,
                    ]}
                    material={cIdx % 2 === 0 ? mats.crackRed : mats.concrete}
                  >
                    <boxGeometry args={[0.11, 0.11, 0.11]} />
                  </mesh>
                );
              })}
            </group>
          )}
        </group>
      )}

      {/* ==================== SCENE 3: DREDGER SHIP CARVING SEABED TRENCH ==================== */}
      {showDredger && (
        <group position={[dredgerX, 0.88 + Math.sin(timeSec * 4) * 0.04, 0]}>
          {/* Dredger Ship Hull & Cabin */}
          <mesh material={mats.shipOrange}>
            <boxGeometry args={[2.1, 0.46, 0.95]} />
          </mesh>
          <mesh material={mats.outline}>
            <boxGeometry args={[2.1, 0.46, 0.95]} />
          </mesh>
          <mesh position={[-0.52, 0.48, 0]} material={mats.concrete}>
            <boxGeometry args={[0.72, 0.56, 0.78]} />
          </mesh>
          <mesh position={[-0.52, 0.56, 0.4]} material={mats.waterFlood}>
            <boxGeometry args={[0.52, 0.2, 0.05]} />
          </mesh>
          {/* Steel Dredger Crane A-Frame */}
          <mesh position={[0.45, 0.52, 0]} material={mats.yellowBulkhead}>
            <boxGeometry args={[0.22, 0.72, 0.65]} />
          </mesh>

          {/* Long Cutter-Suction Boom Reaching All the Way Down to Seabed! */}
          <mesh
            position={[0.78, -1.52, 0.1]}
            rotation={[0, 0, 0.24]}
            material={mats.darkSteel}
          >
            <boxGeometry args={[0.18, 3.25, 0.22]} />
          </mesh>
          {/* Spinning Yellow Cutter Head at Seabed */}
          <group
            position={[1.15, -3.02, 0.12]}
            rotation={[0, 0, -timeSec * 12]}
          >
            <mesh material={mats.yellowBulkhead}>
              <cylinderGeometry args={[0.28, 0.22, 0.34, 8]} />
            </mesh>
            <mesh material={mats.outline}>
              <cylinderGeometry args={[0.28, 0.22, 0.34, 8]} />
            </mesh>
          </group>

          {/* Kicked-Up Seabed Silt / Sand Plume Particles */}
          {Array.from({length: 10}).map((_, pIdx) => {
            const p = (timeSec * 1.8 + pIdx / 10) % 1;
            return (
              <mesh
                key={pIdx}
                position={[
                  1.15 - p * 0.8 + Math.sin(pIdx * 2) * 0.2,
                  -3.0 + p * 0.9,
                  0.25,
                ]}
                scale={[1 - p * 0.5, 1 - p * 0.5, 1]}
                material={mats.seabedSand}
              >
                <boxGeometry args={[0.14, 0.14, 0.14]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* ==================== SCENE 4: PROBLEM #2 — OPEN TUBE FLOODING WITH SEAWATER ==================== */}
      {showFloodTube && (
        <group position={[0, -0.68, 0]}>
          {/* Open Cutaway Concrete Shell (Top, Bottom, Back Walls — Front & Ends WIDE OPEN!) */}
          <mesh position={[0, 0.48, 0]} material={mats.concrete}>
            <boxGeometry args={[2.9, 0.16, 1.1]} />
          </mesh>
          <mesh position={[0, -0.48, 0]} material={mats.concrete}>
            <boxGeometry args={[2.9, 0.16, 1.1]} />
          </mesh>
          <mesh position={[0, 0, -0.48]} material={mats.concreteInner}>
            <boxGeometry args={[2.9, 0.96, 0.14]} />
          </mesh>
          <mesh position={[0, 0.48, 0]} material={mats.outline}>
            <boxGeometry args={[2.9, 0.16, 1.1]} />
          </mesh>
          <mesh position={[0, -0.48, 0]} material={mats.outline}>
            <boxGeometry args={[2.9, 0.16, 1.1]} />
          </mesh>

          {/* Rising Cyan Seawater Flood Volume Inside the Open Tube! */}
          <mesh
            position={[0, -0.4 + (0.78 * floodLevel) / 2, 0.05]}
            material={mats.waterFlood}
          >
            <boxGeometry args={[2.86, 0.78 * floodLevel, 0.85]} />
          </mesh>

          {/* Rushing Seawater Droplets & Bubbles Pouring In From BOTH Open Ends */}
          {Array.from({length: 18}).map((_, wIdx) => {
            const fromLeft = wIdx % 2 === 0;
            const p = (timeSec * 2.1 + wIdx / 18) % 1;
            const x = fromLeft ? -1.85 + p * 1.85 : 1.85 - p * 1.85;
            const y =
              0.22 -
              p * 0.55 +
              Math.sin(p * Math.PI * 5 + wIdx) * 0.12;
            return (
              <mesh
                key={wIdx}
                position={[x, y, 0.32]}
                material={wIdx % 3 === 0 ? mats.concrete : mats.waterFlood}
              >
                <boxGeometry args={[0.13, 0.13, 0.13]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* ==================== SCENE 5: BREAKTHROUGH — DRY DOCK, SEAL, FLOAT & SINK DRY ==================== */}
      {showBreakthrough && (
        <group>
          {/* Grounded Coastal Land & Concrete Dry Dock Shipyard (Extends all the way down to seabed!) */}
          {(() => {
            const landExitX = interpolate(frame, [858, 938], [0, -4.6], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.35, 0, 0.25, 1),
            });
            if (frame > 940) return null;
            return (
              <group position={[-2.55 + landExitX, 0, -0.15]}>
                {/* Deep Bedrock & Coastal Earth Bank Reaching All the Way Down to Seabed (No Floating!) */}
                <mesh position={[-0.35, -0.82, 0]} material={mats.seabedSand}>
                  <boxGeometry args={[3.4, 3.32, 2.6]} />
                </mesh>
                {/* Sloped Underwater Coastal Shelf Connecting Land to Seabed */}
                <mesh
                  position={[1.45, -1.65, 0]}
                  rotation={[0, 0, 0.42]}
                  material={mats.seabedSand}
                >
                  <boxGeometry args={[1.35, 2.2, 2.4]} />
                </mesh>
                {/* Lush Coastal Grass Top */}
                <mesh position={[-0.75, 0.88, 0]} material={mats.landGrass}>
                  <boxGeometry args={[2.65, 0.16, 2.65]} />
                </mesh>
                {/* Reinforced Concrete Seawall & Dry Dock Apron */}
                <mesh position={[0.92, 0.42, 0.08]} material={mats.concrete}>
                  <boxGeometry args={[1.15, 0.92, 1.9]} />
                </mesh>
                <mesh position={[0.92, 0.42, 0.08]} material={mats.outline}>
                  <boxGeometry args={[1.15, 0.92, 1.9]} />
                </mesh>
                {/* Sloped Concrete Launch Slipway Dipping Into the Water */}
                <mesh
                  position={[1.82, 0.44, 0.08]}
                  rotation={[0, 0, -0.22]}
                  material={mats.concrete}
                >
                  <boxGeometry args={[1.35, 0.2, 1.55]} />
                </mesh>
                {/* Shipyard Steel Pilings under Slipway */}
                <mesh position={[1.75, -0.45, 0.52]} material={mats.darkSteel}>
                  <cylinderGeometry args={[0.08, 0.08, 1.7, 8]} />
                </mesh>
                <mesh position={[2.25, -0.58, 0.52]} material={mats.darkSteel}>
                  <cylinderGeometry args={[0.08, 0.08, 1.6, 8]} />
                </mesh>
                {/* Yellow Shipyard Gantry Crane (Signals "Built On Land!") */}
                <group position={[0.42, 1.48, -0.45]}>
                  <mesh position={[-0.45, 0, 0]} material={mats.yellowBulkhead}>
                    <boxGeometry args={[0.14, 1.25, 0.14]} />
                  </mesh>
                  <mesh position={[0.45, 0, 0]} material={mats.yellowBulkhead}>
                    <boxGeometry args={[0.14, 1.25, 0.14]} />
                  </mesh>
                  <mesh position={[0.18, 0.62, 0]} material={mats.yellowBulkhead}>
                    <boxGeometry args={[1.65, 0.18, 0.24]} />
                  </mesh>
                  <mesh position={[0.72, 0.62, 0.02]} material={mats.shipRed}>
                    <boxGeometry args={[0.32, 0.24, 0.28]} />
                  </mesh>
                </group>
              </group>
            );
          })()}

          {/* Red & White Tugboat Towing the Sealed Floating Tube (frames 845..968) */}
          {frame >= 845 && frame < 968 && (
            <group
              position={[
                floatX + 1.85,
                0.88 + Math.sin(timeSec * 4.5 + 1) * 0.04,
                0,
              ]}
            >
              <mesh material={mats.shipRed}>
                <boxGeometry args={[1.05, 0.36, 0.68]} />
              </mesh>
              <mesh material={mats.outline}>
                <boxGeometry args={[1.05, 0.36, 0.68]} />
              </mesh>
              <mesh position={[-0.1, 0.36, 0]} material={mats.concrete}>
                <boxGeometry args={[0.45, 0.38, 0.52]} />
              </mesh>
              {/* Tow Cable */}
              <mesh
                position={[-0.78, -0.08, 0]}
                rotation={[0, 0, Math.PI / 2]}
                material={mats.darkSteel}
              >
                <cylinderGeometry args={[0.025, 0.025, 0.72, 6]} />
              </mesh>
            </group>
          )}

          {/* Crane Guide Cables during Controlled Ballast Sinking (frames 940..1040) */}
          {frame >= 940 && (
            <>
              <mesh position={[floatX - 0.9, floatSinkY + 1.8, 0]} material={mats.darkSteel}>
                <cylinderGeometry args={[0.032, 0.032, 3.2, 6]} />
              </mesh>
              <mesh position={[floatX + 0.9, floatSinkY + 1.8, 0]} material={mats.darkSteel}>
                <cylinderGeometry args={[0.032, 0.032, 3.2, 6]} />
              </mesh>
            </>
          )}

          {/* THE SEALED HOLLOW CONCRETE TUNNEL SECTION (Bone Dry Inside!) */}
          <group position={[floatX, floatSinkY, 0]}>
            {/* Outer Concrete Cutaway Box */}
            <mesh position={[0, 0.38, 0]} material={mats.concrete}>
              <boxGeometry args={[2.35, 0.14, 1.0]} />
            </mesh>
            <mesh position={[0, -0.38, 0]} material={mats.concrete}>
              <boxGeometry args={[2.35, 0.14, 1.0]} />
            </mesh>
            <mesh position={[0, 0, -0.44]} material={mats.concreteInner}>
              <boxGeometry args={[2.35, 0.78, 0.12]} />
            </mesh>
            {/* Warm Dry Air Interior Glow! */}
            <mesh position={[0, 0.25, 0.02]} material={mats.warmLight}>
              <boxGeometry args={[1.65, 0.06, 0.18]} />
            </mesh>

            {/* Left & Right Ballast Tanks Filling During Controlled Sinking */}
            {frame >= 934 && (
              <>
                <mesh
                  position={[-0.82, -0.28 + ballastFill * 0.18, 0.1]}
                  material={mats.waterFlood}
                >
                  <boxGeometry args={[0.38, 0.36 * ballastFill, 0.52]} />
                </mesh>
                <mesh
                  position={[0.82, -0.28 + ballastFill * 0.18, 0.1]}
                  material={mats.waterFlood}
                >
                  <boxGeometry args={[0.38, 0.36 * ballastFill, 0.52]} />
                </mesh>
              </>
            )}

            {/* LEFT & RIGHT YELLOW WATERTIGHT END BULKHEADS (Slide Shut on Land!) */}
            <mesh
              position={[-1.18, bulkheadClose, 0]}
              material={mats.yellowBulkhead}
            >
              <boxGeometry args={[0.16, 0.86, 1.04]} />
            </mesh>
            <mesh
              position={[-1.18, bulkheadClose, 0]}
              material={mats.outline}
            >
              <boxGeometry args={[0.16, 0.86, 1.04]} />
            </mesh>

            <mesh
              position={[1.18, bulkheadClose, 0]}
              material={mats.yellowBulkhead}
            >
              <boxGeometry args={[0.16, 0.86, 1.04]} />
            </mesh>
            <mesh
              position={[1.18, bulkheadClose, 0]}
              material={mats.outline}
            >
              <boxGeometry args={[0.16, 0.86, 1.04]} />
            </mesh>
          </group>
        </group>
      )}

      {/* ==================== SCENE 6: FINAL SOLUTION — JOINT SEAL, REMOVE BARRIERS & CARS! ==================== */}
      {showFinalSolution && (
        <group position={[0, -1.74, 0]}>
          {/* LEFT SUNKEN TUNNEL SECTION (Anchored in Trench) */}
          <group position={[-1.24, 0, 0]}>
            <mesh position={[0, 0.44, 0]} material={mats.concrete}>
              <boxGeometry args={[2.38, 0.16, 1.08]} />
            </mesh>
            <mesh position={[0, -0.44, 0]} material={mats.roadAsphalt}>
              <boxGeometry args={[2.38, 0.16, 1.08]} />
            </mesh>
            <mesh position={[0, 0, -0.48]} material={mats.concreteInner}>
              <boxGeometry args={[2.38, 0.88, 0.12]} />
            </mesh>
            {/* Ceiling Highway Lights */}
            {[-0.75, 0, 0.75].map((lx, idx) => (
              <mesh key={idx} position={[lx, 0.32, 0.05]} material={mats.warmLight}>
                <boxGeometry args={[0.32, 0.06, 0.2]} />
              </mesh>
            ))}
          </group>

          {/* RIGHT SUNKEN TUNNEL SECTION (Slides Tightly Into Left Section!) */}
          <group position={[rightSectionX, 0, 0]}>
            <mesh position={[0, 0.44, 0]} material={mats.concrete}>
              <boxGeometry args={[2.38, 0.16, 1.08]} />
            </mesh>
            <mesh position={[0, -0.44, 0]} material={mats.roadAsphalt}>
              <boxGeometry args={[2.38, 0.16, 1.08]} />
            </mesh>
            <mesh position={[0, 0, -0.48]} material={mats.concreteInner}>
              <boxGeometry args={[2.38, 0.88, 0.12]} />
            </mesh>
            {[-0.75, 0, 0.75].map((lx, idx) => (
              <mesh key={idx} position={[lx, 0.32, 0.05]} material={mats.warmLight}>
                <boxGeometry args={[0.32, 0.06, 0.2]} />
              </mesh>
            ))}
          </group>

          {/* GLOWING EMERALD WATERTIGHT RUBBER GASKET JOINT COLLAR AT X = 0 */}
          <mesh position={[0, 0.48, 0]} material={mats.gasketGreen}>
            <boxGeometry args={[0.22, 0.24, 1.16]} />
          </mesh>
          <mesh position={[0, -0.48, 0]} material={mats.gasketGreen}>
            <boxGeometry args={[0.22, 0.24, 1.16]} />
          </mesh>
          <mesh position={[0, 0, -0.5]} material={mats.gasketGreen}>
            <boxGeometry args={[0.22, 1.02, 0.16]} />
          </mesh>

          {/* TEMPORARY YELLOW END BARRIERS LIFTING AWAY CLEANLY! */}
          {barrierLift < 1.32 && (
            <group position={[0, barrierLift, 0.08]}>
              <mesh position={[-0.1, 0, 0]} material={mats.yellowBulkhead}>
                <boxGeometry args={[0.1, 0.74, 0.82]} />
              </mesh>
              <mesh position={[0.1, 0, 0]} material={mats.yellowBulkhead}>
                <boxGeometry args={[0.1, 0.74, 0.82]} />
              </mesh>
            </group>
          )}

          {/* CONTINUOUS DRY UNDERWATER HIGHWAY: PIXEL CARS ZOOMING THROUGH! */}
          {tunnelOpen &&
            [
              {offset: 0.0, speed: 1.9, dir: 1, z: 0.16, mat: mats.shipRed},
              {offset: 0.45, speed: 1.9, dir: 1, z: 0.16, mat: mats.yellowBulkhead},
              {offset: 0.22, speed: 1.7, dir: -1, z: -0.14, mat: mats.waterFlood},
              {offset: 0.72, speed: 1.7, dir: -1, z: -0.14, mat: mats.concrete},
            ].map((car, cIdx) => {
              const p = ((timeSec * car.speed * 0.35 + car.offset) % 1);
              const cx = (p * 4.4 - 2.2) * car.dir;
              return (
                <group key={cIdx} position={[cx, -0.24, car.z]}>
                  <mesh material={car.mat}>
                    <boxGeometry args={[0.42, 0.18, 0.22]} />
                  </mesh>
                  <mesh position={[0, 0.12, 0]} material={car.mat}>
                    <boxGeometry args={[0.24, 0.11, 0.2]} />
                  </mesh>
                  {/* Glowing Headlight Beam */}
                  <mesh
                    position={[0.23 * car.dir, -0.02, 0]}
                    material={mats.warmLight}
                  >
                    <boxGeometry args={[0.06, 0.08, 0.18]} />
                  </mesh>
                </group>
              );
            })}

          {/* SCENE 8: FESTIVE 3D PIXEL CONFETTI BURST ABOVE THE COMPLETED TUNNEL! */}
          {frame >= 1480 &&
            Array.from({length: 28}).map((_, cfIdx) => {
              const dt = (frame - 1480) / 30;
              const seed = cfIdx * 1.618;
              const startX = Math.sin(seed * 7.3) * 2.2;
              const driftX = Math.cos(seed * 5.1) * 0.45 * dt;
              const startY = 2.6 + (cfIdx % 5) * 0.45;
              const fallY = ((startY - dt * (0.95 + (cfIdx % 3) * 0.25) + 4.5) % 4.5) - 0.6;
              const confMats = [
                mats.yellowBulkhead,
                mats.gasketGreen,
                mats.waterFlood,
                mats.shipRed,
                mats.fishOrange,
              ];
              return (
                <mesh
                  key={cfIdx}
                  position={[startX + driftX, fallY, 0.6 + (cfIdx % 3) * 0.2]}
                  rotation={[dt * 4 + cfIdx, dt * 3 + cfIdx, dt * 5]}
                  material={confMats[cfIdx % confMats.length]}
                >
                  <boxGeometry args={[0.14, 0.14, 0.05]} />
                </mesh>
              );
            })}
        </group>
      )}
    </>
  );
};
