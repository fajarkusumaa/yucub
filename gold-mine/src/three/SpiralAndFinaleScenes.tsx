import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Easing, interpolate} from 'remotion';
import {
  GoldMineMaterials,
  mulberry32,
  VoxelArrow,
  VoxelHaulTruck,
} from './sharedAssets';

const SPIRAL_SEGMENTS = 92;
const SPIRAL_TURNS = 2.45;

/** Evaluates a point & tangent on the 3D conical helical haul road (t in [0, 1]) */
function sampleSpiral(t: number): {
  pos: THREE.Vector3;
  yaw: number;
  pitch: number;
} {
  const theta = -0.35 + t * Math.PI * 2 * SPIRAL_TURNS;
  const r = 0.72 + t * 1.68;
  const y = -1.78 + t * 2.82;
  const pos = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r);

  const dt = 0.004;
  const t2 = Math.min(1, t + dt);
  const theta2 = -0.35 + t2 * Math.PI * 2 * SPIRAL_TURNS;
  const r2 = 0.72 + t2 * 1.68;
  const y2 = -1.78 + t2 * 2.82;
  const next = new THREE.Vector3(
    Math.cos(theta2) * r2,
    y2,
    Math.sin(theta2) * r2,
  );
  const dir = next.sub(pos).normalize();
  const yaw = Math.atan2(-dir.z, dir.x);
  const pitch = Math.asin(Math.max(-0.5, Math.min(0.5, dir.y)));
  return {pos, yaw, pitch};
}

/** Creates an octagonal desert plateau slab with a stepped circular pit hole cut cleanly out */
function createPitTierGeometry(
  outerRadius: number,
  holeRadius: number,
  height: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const outerSides = 8;
  for (let i = 0; i < outerSides; i++) {
    const a = (i / outerSides) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * outerRadius;
    const y = Math.sin(a) * outerRadius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const hole = new THREE.Path();
  const holeSides = 22;
  for (let i = 0; i <= holeSides; i++) {
    const a = (i / holeSides) * Math.PI * 2;
    const x = Math.cos(a) * holeRadius;
    const y = Math.sin(a) * holeRadius;
    if (i === 0) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  }
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
  });
  // Extrude builds along +Z; rotate -90° around X so depth runs along +Y!
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

type ConfettiPiece = {
  readonly id: number;
  readonly angle: number;
  readonly radius: number;
  readonly speedY: number;
  readonly rotSpeed: number;
  readonly isGold: boolean;
  readonly size: number;
};

/**
 * SCENES 5, 7 & 8 (990..1320 and 1560..1800):
 * Full 3D Conical Terraced Open-Pit Gold Mine Amphitheater + Continuous Helical Spiral Road +
 * Convoy of 9 Miniature Voxel Haul Trucks + Celebration Sparkles in Scene 8!
 */
export const SpiralPitAmphitheater: React.FC<{
  frame: number;
  timeSec: number;
  mats: GoldMineMaterials;
}> = ({frame, timeSec, mats}) => {
  const isScene5 = frame >= 990 && frame < 1320;
  const isScene7 = frame >= 1560 && frame < 1680;
  const isScene8 = frame >= 1680;

  // Build 8 stepped concentric pit-ring geometries whose inner hole radii are
  // strictly outside the spiral road's outer edge at EVERY height (zero dirt clipping!)
  const tierGeos = useMemo(() => {
    const defs = [
      {y: -1.85, h: 0.365, holeR: 1.16, stratumIdx: 4},
      {y: -1.485, h: 0.365, holeR: 1.38, stratumIdx: 4},
      {y: -1.12, h: 0.365, holeR: 1.6, stratumIdx: 3},
      {y: -0.755, h: 0.365, holeR: 1.82, stratumIdx: 2},
      {y: -0.39, h: 0.365, holeR: 2.04, stratumIdx: 2},
      {y: -0.025, h: 0.365, holeR: 2.26, stratumIdx: 1},
      {y: 0.34, h: 0.365, holeR: 2.48, stratumIdx: 1},
      {y: 0.705, h: 0.355, holeR: 2.72, stratumIdx: 0},
    ];
    return defs.map((d) => ({
      ...d,
      geo: createPitTierGeometry(3.6, d.holeR, d.h),
    }));
  }, []);

  // Precompute all 92 spiral haul road segments with local stratum index for rock embankment skirt
  const spiralSegs = useMemo(() => {
    return Array.from({length: SPIRAL_SEGMENTS}, (_, i) => {
      const t = i / (SPIRAL_SEGMENTS - 1);
      const {pos, yaw, pitch} = sampleSpiral(t);
      const r = 0.72 + t * 1.68;
      // Approximate arc length per segment + overlap for seamless continuous paved road surface
      const segLen = ((Math.PI * 2 * SPIRAL_TURNS * r) / SPIRAL_SEGMENTS) * 1.24;
      const stratumIdx =
        t < 0.22 ? 4 : t < 0.42 ? 3 : t < 0.65 ? 2 : t < 0.88 ? 1 : 0;
      return {i, t, pos, yaw, pitch, segLen, stratumIdx};
    });
  }, []);

  // Deterministic celebration sparkles for Scene 8 (1680..1800)
  const confetti = useMemo<readonly ConfettiPiece[]>(() => {
    const rng = mulberry32(2026);
    return Array.from({length: 34}, (_, id) => ({
      id,
      angle: rng() * Math.PI * 2,
      radius: 1.1 + rng() * 1.9,
      speedY: 0.8 + rng() * 1.4,
      rotSpeed: 2.5 + rng() * 5.0,
      isGold: id % 3 !== 0,
      size: 0.09 + rng() * 0.09,
    }));
  }, []);

  // Scene 5: Red steep ramp flashes briefly (990..1038) then fades as spiral unspools (1026..1210)!
  const steepCompareOpacity = isScene5
    ? interpolate(frame, [990, 1004, 1028, 1052], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const spiralReveal = isScene5
    ? interpolate(frame, [1024, 1212], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.bezier(0.25, 0.85, 0.3, 1),
      })
    : 1;

  // Scene 7 dual synthesis pulse (benches first 1565..1618, spiral second 1618..1675)
  const benchGlowPulse = isScene7
    ? interpolate(frame, [1565, 1592, 1622], [0, 0.36, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const spiralSweepT = isScene7
    ? interpolate(frame, [1615, 1672], [0, 1.15], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : -1;

  // Dynamic highlight for spiral road edge
  mats.spiralHighlight.uniforms.uEmissiveStrength.value =
    0.45 + 0.25 * Math.sin(timeSec * 6.5);

  // Convoy of 9 miniature haul trucks climbing smoothly along the spiral!
  const convoyOffsets = [0.06, 0.17, 0.28, 0.39, 0.5, 0.61, 0.72, 0.83, 0.94];
  const truckFlowActive = !isScene5 || frame >= 1150;

  return (
    <group>
      {/* Solid Octagonal Bedrock Base Floor */}
      <mesh position={[0, -2.18, 0]} material={mats.bedrockFloor}>
        <cylinderGeometry args={[3.6, 3.6, 0.68, 8]} />
      </mesh>
      <mesh position={[0, -2.18, 0]} material={mats.outline}>
        <cylinderGeometry args={[3.6, 3.6, 0.68, 8]} />
      </mesh>

      {/* 6 Stepped Concentric Terraced Open-Pit Rings */}
      {tierGeos.map((tier, idx) => (
        <group key={`pit-tier-${idx}`} position={[0, tier.y, 0]}>
          <mesh geometry={tier.geo} material={mats.strataMats[tier.stratumIdx]} />
          <mesh geometry={tier.geo} material={mats.thinOutline} />
          {/* Scene 7 emerald highlight ring sweeping across benches */}
          {benchGlowPulse > 0.04 && idx > 0 && (
            <mesh position={[0, tier.h + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.safeGreen}>
              <ringGeometry args={[tier.holeR - 0.02, tier.holeR + 0.1, 22]} />
            </mesh>
          )}
        </group>
      ))}

      {/* Gleaming Gold Ore Vein right at the Pit Floor Center */}
      {[
        [0, -1.78, 0, 0.42, 0.22, 0.38],
        [-0.32, -1.8, 0.18, 0.28, 0.18, 0.28],
        [0.3, -1.8, -0.15, 0.3, 0.18, 0.26],
        [0.14, -1.81, 0.32, 0.24, 0.16, 0.24],
        [-0.22, -1.81, -0.28, 0.26, 0.16, 0.24],
      ].map(([x, y, z, w, h, d], i) => (
        <group key={`pit-gold-${i}`} position={[x, y, z]}>
          <mesh material={mats.goldOre}>
            <boxGeometry args={[w, h, d]} />
          </mesh>
          <mesh material={mats.thinOutline}>
            <boxGeometry args={[w, h, d]} />
          </mesh>
        </group>
      ))}

      {/* Brief Scene 5 "Before" Red Steep Straight Ramp Flash for Instant Visual Comparison */}
      {steepCompareOpacity > 0.05 && (
        <group position={[-1.4, -0.35, 0.5]} rotation={[0, 0.32, -0.82]}>
          <mesh material={mats.forceRed}>
            <boxGeometry args={[3.6, 0.16, 0.42]} />
          </mesh>
          <mesh material={mats.thinOutline}>
            <boxGeometry args={[3.6, 0.16, 0.42]} />
          </mesh>
        </group>
      )}

      {/* CONTINUOUS 3D HELICAL SPIRAL HAUL ROAD (wrapping 2.45 turns cleanly inside open air!) */}
      {spiralSegs.map((seg) => {
        if (seg.t > spiralReveal) {
          return null;
        }
        const isLeadingTip = isScene5 && seg.t > spiralReveal - 0.09;
        const isScene7Wave =
          isScene7 && Math.abs(seg.t - spiralSweepT) < 0.12;
        const roadMat =
          isLeadingTip || isScene7Wave ? mats.spiralHighlight : mats.roadGravel;

        return (
          <group
            key={`sp-${seg.i}`}
            position={seg.pos}
            rotation={[0, seg.yaw, seg.pitch]}
          >
            {/* Solid Rock Ramp Embankment Skirt underneath & backing into pit wall (-Z) */}
            <mesh
              position={[0, -0.22, -0.08]}
              material={mats.strataMats[seg.stratumIdx]}
            >
              <boxGeometry args={[seg.segLen, 0.36, 0.48]} />
            </mesh>
            {/* Paved Spiral Roadbed Slab (100% unobstructed above embankment!) */}
            <mesh material={roadMat}>
              <boxGeometry args={[seg.segLen, 0.11, 0.36]} />
            </mesh>
            {/* Crisp Safety Berm / Curb along the true inner pit drop-off edge (+Z)! */}
            <mesh
              position={[0, 0.075, 0.15]}
              material={
                isScene5 || isScene7Wave ? mats.safeGreen : mats.bermRock
              }
            >
              <boxGeometry args={[seg.segLen, 0.07, 0.06]} />
            </mesh>
          </group>
        );
      })}

      {/* CONVOY OF 9 MINIATURE VOXEL HAUL TRUCKS CLIMBING NONSTOP ALONG THE SPIRAL */}
      {truckFlowActive &&
        convoyOffsets.map((offset, idx) => {
          const speed = 0.065;
          const t = (offset + timeSec * speed) % 1;
          if (t > spiralReveal - 0.03 || t < 0.02) {
            return null;
          }
          const {pos, yaw, pitch} = sampleSpiral(t);
          return (
            <VoxelHaulTruck
              key={`convoy-${idx}`}
              position={[pos.x, pos.y + 0.065, pos.z]}
              rotation={[0, yaw, pitch]}
              scale={0.22}
              mats={mats}
              loaded={true}
              wheelSpin={timeSec * 8}
            />
          );
        })}

      {/* Surface Processing Plant / Rim Boulders around Outer Top Plateau for Worldbuilding */}
      {[
        {pos: [2.85, 1.18, -0.75] as const, size: [0.42, 0.24, 0.36] as const, mat: mats.darkMetal},
        {pos: [2.75, 1.38, -0.75] as const, size: [0.22, 0.18, 0.22] as const, mat: mats.truckYellow},
        {pos: [-2.82, 1.14, 0.85] as const, size: [0.34, 0.18, 0.28] as const, mat: mats.strataMats[1]},
        {pos: [-2.65, 1.12, -1.35] as const, size: [0.26, 0.16, 0.26] as const, mat: mats.shrubGreen},
        {pos: [1.55, 1.12, 2.55] as const, size: [0.32, 0.16, 0.24] as const, mat: mats.shrubGreen},
      ].map((prop, i) => (
        <group key={`rim-prop-${i}`} position={prop.pos}>
          <mesh material={prop.mat}>
            <boxGeometry args={prop.size} />
          </mesh>
          <mesh material={mats.thinOutline}>
            <boxGeometry args={prop.size} />
          </mesh>
        </group>
      ))}

      {/* SCENE 8 CELEBRATION VOXEL SPARKLES BURSTING GENTLY FROM THE RIM */}
      {isScene8 &&
        confetti.map((c) => {
          const age = (frame - 1680) / 30;
          const y = 0.85 + age * c.speedY - 0.18 * age * age;
          const x = Math.cos(c.angle + age * 0.45) * c.radius;
          const z = Math.sin(c.angle + age * 0.45) * c.radius;
          const fade = interpolate(frame, [1680, 1694, 1775, 1800], [0, 1, 1, 0.2], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <mesh
              key={`conf-${c.id}`}
              position={[x, y, z]}
              rotation={[age * c.rotSpeed, age * c.rotSpeed * 0.8, 0]}
              scale={c.size * fade}
              material={c.isGold ? mats.goldOre : mats.safeGreen}
            >
              <boxGeometry args={[1, 1, 1]} />
            </mesh>
          );
        })}
    </group>
  );
};

type WaterDrop = {
  readonly id: number;
  readonly zOffset: number;
  readonly phase: number;
};

/**
 * SCENE 6 (1320..1560): Close-Up 3D Cross-Section of Spiral Road Safety Engineering!
 * - Wide two-lane haul road carved into stepped pit wall on right, sheer drop-off on left
 * - Nonstop two-way 400-ton voxel haul trucks cruising smoothly
 * - Half-tire-height Rocky Safety Berm lining the outer cliff edge (highlights amber when narrated!)
 * - Visible inward cross-fall tilt draining animated blue voxel rainwater into inner rock ditch!
 */
export const Scene6RoadSafety: React.FC<{
  frame: number;
  timeSec: number;
  mats: GoldMineMaterials;
}> = ({frame, timeSec, mats}) => {
  const local = Math.max(0, frame - 1320);

  // Highlight amber glow on the Safety Berm during "See that outer ridge? A rock berm guards the edge"
  const bermPulse = interpolate(
    frame,
    [1378, 1396, 1452, 1472],
    [0, 0.48, 0.48, 0.08],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  mats.bermRock.uniforms.uEmissiveStrength.value =
    bermPulse * (0.75 + 0.25 * Math.sin(timeSec * 12));

  // Road inward tilt (tilts down toward +X inner wall gutter so rainwater flows right!)
  const tiltRad = -0.095; // ~5.4° visually readable cross-fall (labeled 2% inward tilt)

  // Deterministic blue water droplets rolling across the tilted road into the inner drainage ditch
  const waterDrops = useMemo<readonly WaterDrop[]>(() => {
    const rng = mulberry32(5512);
    return Array.from({length: 26}, (_, id) => ({
      id,
      zOffset: -2.4 + rng() * 4.8,
      phase: rng(),
    }));
  }, []);

  // Two-way haul trucks cruising smoothly along Z
  const climbingZ = -2.8 + ((local * 0.036) % 5.6); // moves toward camera (+Z) on left lane
  const descendingZ = 2.6 - (((local + 40) * 0.032) % 5.4); // moves away (-Z) on right lane

  const drainActive = frame >= 1435;
  const drainArrowScale = interpolate(
    frame,
    [1442, 1458, 1545, 1558],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <group>
      {/* DEEP PIT WALL DROP-OFF BELOW LEFT OUTER EDGE */}
      <mesh position={[-1.4, -1.95, 0]} material={mats.strataMats[3]}>
        <boxGeometry args={[2.1, 2.7, 6.2]} />
      </mesh>
      <mesh position={[-1.4, -1.95, 0]} material={mats.outline}>
        <boxGeometry args={[2.1, 2.7, 6.2]} />
      </mesh>

      {/* Solid Rock Foundation Shelf Supporting the Haul Road */}
      <mesh position={[0.45, -1.7, 0]} material={mats.strataMats[2]}>
        <boxGeometry args={[3.4, 2.35, 6.2]} />
      </mesh>
      <mesh position={[0.45, -1.7, 0]} material={mats.outline}>
        <boxGeometry args={[3.4, 2.35, 6.2]} />
      </mesh>

      {/* TOWERING STEPPED PIT WALL RISING ON THE RIGHT SIDE (x > +1.28) */}
      {[
        {x: 2.15, y: -0.05, w: 1.75, h: 1.15, sIdx: 2},
        {x: 2.35, y: 0.95, w: 1.65, h: 0.95, sIdx: 1},
        {x: 2.55, y: 1.62, w: 1.55, h: 0.42, sIdx: 0},
      ].map((wall, i) => (
        <group key={`s6-wall-${i}`} position={[wall.x, wall.y, 0]}>
          <mesh material={mats.strataMats[wall.sIdx]}>
            <boxGeometry args={[wall.w, wall.h, 6.2]} />
          </mesh>
          <mesh material={mats.outline}>
            <boxGeometry args={[wall.w, wall.h, 6.2]} />
          </mesh>
        </group>
      ))}

      {/* TILTED TWO-LANE HAUL ROAD SLAB + SAFETY BERM + INNER DRAINAGE DITCH */}
      <group position={[0.0, -0.45, 0]} rotation={[0, 0, tiltRad]}>
        {/* Main Two-Lane Gravel Road Deck */}
        <mesh position={[-0.08, 0, 0]} material={mats.roadGravel}>
          <boxGeometry args={[2.32, 0.2, 6.2]} />
        </mesh>
        <mesh position={[-0.08, 0, 0]} material={mats.outline}>
          <boxGeometry args={[2.32, 0.2, 6.2]} />
        </mesh>

        {/* Crisp Dashed Center Lane Divider */}
        {[-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((dz, i) => (
          <mesh
            key={`lane-${i}`}
            position={[-0.06, 0.11, dz]}
            material={mats.truckYellow}
          >
            <boxGeometry args={[0.06, 0.03, 0.42]} />
          </mesh>
        ))}

        {/* CHUNKY OUTER ROCK SAFETY BERM (half-tire height!) along left cliff drop-off */}
        <group position={[-1.08, 0.26, 0]}>
          {/* Lower wide base of trapezoidal rock berm */}
          <mesh position={[0, -0.06, 0]} material={mats.bermRock}>
            <boxGeometry args={[0.38, 0.24, 6.18]} />
          </mesh>
          <mesh position={[0, -0.06, 0]} material={mats.outline}>
            <boxGeometry args={[0.38, 0.24, 6.18]} />
          </mesh>
          {/* Upper stepped rock crest */}
          <mesh position={[0, 0.12, 0]} material={mats.bermRock}>
            <boxGeometry args={[0.22, 0.16, 6.16]} />
          </mesh>
          <mesh position={[0, 0.12, 0]} material={mats.thinOutline}>
            <boxGeometry args={[0.22, 0.16, 6.16]} />
          </mesh>
        </group>

        {/* INNER ROCKY DRAINAGE DITCH + FLOWING BLUE WATER CHANNEL on right edge */}
        <group position={[1.18, 0.02, 0]}>
          <mesh position={[0, -0.08, 0]} material={mats.darkMetal}>
            <boxGeometry args={[0.32, 0.12, 6.18]} />
          </mesh>
          <mesh position={[0, 0.02, 0]} material={mats.waterBlue}>
            <boxGeometry args={[0.24, 0.08, 6.16]} />
          </mesh>
        </group>

        {/* TWO-WAY NONSTOP 400-TON VOXEL HAUL TRUCKS */}
        {/* Climbing Loaded Truck on Left Lane (moving +Z => yaw = -Math.PI/2) */}
        <VoxelHaulTruck
          position={[-0.5, 0.1, climbingZ]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={0.62}
          mats={mats}
          loaded={true}
          wheelSpin={timeSec * 6.5}
        />

        {/* Descending Empty Truck on Right Lane (moving -Z => yaw = +Math.PI/2) */}
        <VoxelHaulTruck
          position={[0.46, 0.1, descendingZ]}
          rotation={[0, Math.PI / 2, 0]}
          scale={0.62}
          mats={mats}
          loaded={false}
          wheelSpin={timeSec * 6.5}
        />

        {/* ANIMATED BLUE VOXEL RAINWATER FLOWING INWARD INTO THE INNER DRAINAGE DITCH */}
        {drainActive &&
          waterDrops.map((w) => {
            const cycle = (timeSec * 0.95 + w.phase) % 1;
            const x = -0.82 + cycle * 2.0; // flows cleanly from outer lane toward inner right ditch!
            const inDitch = x > 1.04;
            const y = inDitch ? 0.08 : 0.13 + Math.sin(cycle * Math.PI * 3) * 0.02;
            const z = w.zOffset + (inDitch ? (cycle - 0.85) * 2.2 : 0);
            return (
              <mesh
                key={`drop-${w.id}`}
                position={[x, y, z]}
                scale={inDitch ? 0.1 : 0.085}
                material={mats.waterBlue}
              >
                <boxGeometry args={[1.4, 0.7, 0.9]} />
              </mesh>
            );
          })}

        {/* Crisp Blue Inward Flow Arrow hovering cleanly above the road deck pointing right to ditch */}
        {drainArrowScale > 0.02 && (
          <VoxelArrow
            position={[0.12, 0.88, 1.55]}
            rotation={[0, 0, Math.PI * 0.48]}
            scale={drainArrowScale * 0.46}
            mat={mats.waterBlue}
            outlineMat={mats.thinOutline}
          />
        )}
      </group>
    </group>
  );
};
