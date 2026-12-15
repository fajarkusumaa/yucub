import React, {useMemo} from 'react';
import {Easing, interpolate} from 'remotion';
import {
  GoldMineMaterials,
  mulberry32,
  VoxelArrow,
  VoxelHaulTruck,
  VoxelSurveyTruck,
} from './sharedAssets';

type CatchBoulder = {
  readonly id: number;
  readonly side: -1 | 1;
  readonly startFrame: number;
  readonly startX: number;
  readonly startY: number;
  readonly benchX: number;
  readonly benchY: number;
  readonly z: number;
  readonly size: number;
};

type SparkParticle = {
  readonly id: number;
  readonly phase: number;
  readonly spreadY: number;
  readonly spreadZ: number;
};

/**
 * SCENE 3 (390..660): Carving Giant Stepped Benches + Catching Falling Rocks
 * Shows a clean terraced 3D cross-section amphitheater carving outward tier by tier,
 * green stability vectors along the 45° stepped slopes, and loose boulders caught safely on flat ledges.
 */
export const Scene3SteppedBenches: React.FC<{
  frame: number;
  timeSec: number;
  mats: GoldMineMaterials;
}> = ({frame, timeSec, mats}) => {
  // 5 stepped bench tiers from top (widest opening) to bottom (narrowest pit floor)
  const benchTiers = useMemo(
    () => [
      {idx: 0, innerX: 2.12, yMin: 0.76, yMax: 1.05, delay: 392},
      {idx: 1, innerX: 1.76, yMin: 0.06, yMax: 0.76, delay: 406},
      {idx: 2, innerX: 1.4, yMin: -0.76, yMax: 0.06, delay: 420},
      {idx: 3, innerX: 1.04, yMin: -1.54, yMax: -0.76, delay: 434},
      {idx: 4, innerX: 0.72, yMin: -2.12, yMax: -1.54, delay: 448},
    ],
    [],
  );

  // Loose boulders tumbling off upper terrace walls and stopping cleanly on flat catch benches!
  const catchBoulders = useMemo<readonly CatchBoulder[]>(
    () => [
      {id: 0, side: 1, startFrame: 510, startX: 2.08, startY: 0.92, benchX: 1.88, benchY: 0.14, z: 0.55, size: 0.18},
      {id: 1, side: 1, startFrame: 526, startX: 1.72, startY: 0.36, benchX: 1.54, benchY: -0.66, z: 0.62, size: 0.21},
      {id: 2, side: 1, startFrame: 542, startX: 1.38, startY: -0.25, benchX: 1.18, benchY: -1.44, z: 0.48, size: 0.19},
      {id: 3, side: -1, startFrame: 518, startX: -2.06, startY: 0.88, benchX: -1.86, benchY: 0.15, z: 0.42, size: 0.2},
      {id: 4, side: -1, startFrame: 536, startX: -1.7, startY: 0.22, benchX: -1.52, benchY: -0.65, z: 0.58, size: 0.18},
    ],
    [],
  );

  const greenArrowScale = interpolate(
    frame,
    [475, 495, 640, 658],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const arrowBob = Math.sin(timeSec * 6.5) * 0.045;

  const outerX = 2.95;
  const wallDepth = 3.1;
  const wallCenterZ = -0.5;
  const backWallCenterZ = -1.45;
  const backWallDepth = 1.2;

  return (
    <group>
      {/* Continuous Solid Bedrock Floor (y: -2.95 .. -2.12) */}
      <mesh position={[0, -2.535, wallCenterZ]} material={mats.bedrockFloor}>
        <boxGeometry args={[outerX * 2, 0.83, wallDepth]} />
      </mesh>
      <mesh position={[0, -2.535, wallCenterZ]} material={mats.outline}>
        <boxGeometry args={[outerX * 2, 0.83, wallDepth]} />
      </mesh>

      {/* Stepped Left & Right Geological Terraces carving cleanly outward from vertical (0.82) to benched! */}
      {benchTiers.map((tier) => {
        const carve = interpolate(
          frame,
          [tier.delay, tier.delay + 34],
          [0, 1],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          },
        );
        const curInnerX = 0.82 + (tier.innerX - 0.82) * carve;
        const w = Math.max(0.25, outerX - curInnerX);
        const cx = curInnerX + w / 2;
        const h = tier.yMax - tier.yMin;
        const cy = (tier.yMin + tier.yMax) / 2;
        const mat = mats.strataMats[tier.idx];

        // Curved recessed back bench ledges so you feel true 3D amphitheater depth!
        const backLedgeZ = -0.65 - (4 - tier.idx) * 0.16;

        return (
          <group key={`bench-${tier.idx}`}>
            {/* Left Bench Mass */}
            <mesh position={[-cx, cy, wallCenterZ]} material={mat}>
              <boxGeometry args={[w, h, wallDepth]} />
            </mesh>
            <mesh position={[-cx, cy, wallCenterZ]} material={mats.outline}>
              <boxGeometry args={[w, h, wallDepth]} />
            </mesh>

            {/* Right Bench Mass */}
            <mesh position={[cx, cy, wallCenterZ]} material={mat}>
              <boxGeometry args={[w, h, wallDepth]} />
            </mesh>
            <mesh position={[cx, cy, wallCenterZ]} material={mats.outline}>
              <boxGeometry args={[w, h, wallDepth]} />
            </mesh>

            {/* Stepped Back Amphitheater Wall */}
            <mesh
              position={[0, cy, backWallCenterZ - (4 - tier.idx) * 0.14]}
              material={mat}
            >
              <boxGeometry args={[curInnerX * 2 + 0.08, h, backWallDepth]} />
            </mesh>
            <mesh
              position={[0, cy, backWallCenterZ - (4 - tier.idx) * 0.14]}
              material={mats.outline}
            >
              <boxGeometry args={[curInnerX * 2 + 0.08, h, backWallDepth]} />
            </mesh>

            {/* Highlighted flat catch-bench strip along each ledge */}
            {tier.idx > 0 && carve > 0.65 && (
              <>
                <mesh
                  position={[-(curInnerX + 0.17), tier.yMax + 0.015, wallCenterZ + 0.15]}
                  material={mats.safeGreen}
                >
                  <boxGeometry args={[0.3, 0.04, wallDepth - 0.4]} />
                </mesh>
                <mesh
                  position={[curInnerX + 0.17, tier.yMax + 0.015, wallCenterZ + 0.15]}
                  material={mats.safeGreen}
                >
                  <boxGeometry args={[0.3, 0.04, wallDepth - 0.4]} />
                </mesh>
                <mesh
                  position={[0, tier.yMax + 0.015, backLedgeZ]}
                  material={mats.safeGreen}
                >
                  <boxGeometry args={[curInnerX * 2, 0.04, 0.22]} />
                </mesh>
              </>
            )}
          </group>
        );
      })}

      {/* Scale Survey Truck safely parked on the wider outer left rim */}
      <VoxelSurveyTruck position={[-2.52, 1.05, 0.22]} mats={mats} />

      {/* Sparkling Gold Ore Vein safe and uncovered at the bottom of the benched pit */}
      {[
        [-0.48, -2.02, 0.35, 0.28, 0.22],
        [-0.14, -1.98, 0.45, 0.34, 0.26],
        [0.24, -2.02, 0.3, 0.3, 0.24],
        [0.52, -2.06, 0.55, 0.24, 0.2],
        [-0.36, -2.24, 1.01, 0.44, 0.2],
        [0.14, -2.22, 1.01, 0.48, 0.22],
        [0.54, -2.26, 1.01, 0.32, 0.18],
      ].map(([x, y, z, w, h], i) => (
        <group key={`s3-gold-${i}`} position={[x, y, z]}>
          <mesh material={mats.goldOre}>
            <boxGeometry args={[w, h, 0.22]} />
          </mesh>
          <mesh material={mats.thinOutline}>
            <boxGeometry args={[w, h, 0.22]} />
          </mesh>
        </group>
      ))}

      {/* Green Stability Arrows pointing downward into the broad stepped rock foundation */}
      {greenArrowScale > 0.01 && (
        <group>
          <VoxelArrow
            position={[-1.95, 0.58 + arrowBob, 1.14]}
            rotation={[0, 0, -0.35]}
            scale={greenArrowScale * 0.68}
            mat={mats.safeGreen}
            outlineMat={mats.thinOutline}
          />
          <VoxelArrow
            position={[-1.32, -0.42 + arrowBob, 1.14]}
            rotation={[0, 0, -0.35]}
            scale={greenArrowScale * 0.68}
            mat={mats.safeGreen}
            outlineMat={mats.thinOutline}
          />
          <VoxelArrow
            position={[1.95, 0.58 - arrowBob, 1.14]}
            rotation={[0, 0, 0.35]}
            scale={greenArrowScale * 0.68}
            mat={mats.safeGreen}
            outlineMat={mats.thinOutline}
          />
          <VoxelArrow
            position={[1.32, -0.42 - arrowBob, 1.14]}
            rotation={[0, 0, 0.35]}
            scale={greenArrowScale * 0.68}
            mat={mats.safeGreen}
            outlineMat={mats.thinOutline}
          />
        </group>
      )}

      {/* Loose Boulders tumbling off upper walls & STOPPING SAFELY on flat catch benches */}
      {catchBoulders.map((b) => {
        if (frame < b.startFrame) {
          return null;
        }
        const elapsed = frame - b.startFrame;
        const dropDur = 24;
        const t = Math.min(1, elapsed / dropDur);
        const bounce =
          elapsed > dropDur && elapsed < dropDur + 14
            ? Math.sin(((elapsed - dropDur) / 14) * Math.PI) * 0.16
            : 0;
        const x = b.startX + (b.benchX - b.startX) * t;
        const y = b.startY + (b.benchY - b.startY) * (t * t) + bounce;
        const spin = Math.min(1, t) * 4.2 * b.side;

        return (
          <group
            key={`cb-${b.id}`}
            position={[x, y, b.z]}
            rotation={[spin * 0.6, spin * 0.4, spin]}
          >
            <mesh material={mats.strataMats[1]}>
              <boxGeometry args={[b.size, b.size * 0.88, b.size * 0.92]} />
            </mesh>
            <mesh material={mats.thinOutline}>
              <boxGeometry args={[b.size, b.size * 0.88, b.size * 0.92]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * SCENE 4 (660..990): New Problem — 400-Ton Haul Trucks Failing on a Steep Straight Ramp!
 * Side-elevation cutaway showing a steep ~31° straight ramp laid directly down the stepped pit wall.
 * Truck A climbs uphill & strains (glowing crimson hood + dark exhaust puffs);
 * Truck B descends & overheats its rear brakes (glowing orange hubs + flying heat sparks).
 */
export const Scene4SteepRamp: React.FC<{
  frame: number;
  timeSec: number;
  mats: GoldMineMaterials;
}> = ({frame, timeSec, mats}) => {
  const local = Math.max(0, frame - 660);

  // Ramp endpoints: top-left rim (-2.05, +1.06) down to bottom-right pit floor (+1.75, -1.68)
  // Slope angle = atan2(-2.74, 3.80) = -35.8° (~72% grade visually clear as way past 10%!)
  const rampStartX = -2.05;
  const rampStartY = 1.04;
  const rampEndX = 1.85;
  const rampEndY = -1.78;
  const dx = rampEndX - rampStartX;
  const dy = rampEndY - rampStartY;
  const rampLen = Math.hypot(dx, dy);
  const rampAngle = Math.atan2(dy, dx); // negative angle sloping down to the right
  const rampMidX = (rampStartX + rampEndX) / 2;
  const rampMidY = (rampStartY + rampEndY) / 2;

  // Truck A (Climbing UP on lower-right half of ramp: 0.88 -> 0.62, stalls & strains!)
  const climbProgress = interpolate(
    local,
    [10, 115, 210, 320],
    [0.88, 0.68, 0.63, 0.62],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.25, 0.85, 0.3, 1),
    },
  );
  const isEngineStraining = local > 82;
  const climbShudder = isEngineStraining
    ? Math.sin(timeSec * 36) * 0.018
    : 0;
  const truckAX = rampStartX + dx * climbProgress + climbShudder;
  const truckAY = rampStartY + dy * climbProgress + 0.08 + Math.abs(climbShudder) * 0.5;

  // Truck B (Descending DOWN on upper-left half of ramp: 0.06 -> 0.34, rear brakes glow hot!)
  const descendProgress = interpolate(local, [25, 295], [0.06, 0.34], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.3, 0, 0.5, 1),
  });
  const isBrakeHot = local > 95;
  const truckBX = rampStartX + dx * descendProgress;
  const truckBY = rampStartY + dy * descendProgress + 0.08;

  // Deterministic exhaust & brake spark arrays
  const particles = useMemo<readonly SparkParticle[]>(() => {
    const rng = mulberry32(8421);
    return Array.from({length: 14}, (_, id) => ({
      id,
      phase: rng(),
      spreadY: 0.2 + rng() * 0.65,
      spreadZ: (rng() - 0.5) * 0.4,
    }));
  }, []);

  // Pulse heat emissive strength
  mats.heatGlow.uniforms.uEmissiveStrength.value =
    0.58 + 0.35 * Math.sin(timeSec * 14);

  return (
    <group>
      {/* Solid Bedrock Floor */}
      <mesh position={[0, -2.36, -0.35]} material={mats.bedrockFloor}>
        <boxGeometry args={[6.0, 1.15, 3.2]} />
      </mesh>
      <mesh position={[0, -2.36, -0.35]} material={mats.outline}>
        <boxGeometry args={[6.0, 1.15, 3.2]} />
      </mesh>

      {/* Stepped Terraced Pit Wall Profile Rising on the Left Behind the Ramp */}
      {[
        {idx: 0, w: 1.55, yMin: 0.76, yMax: 1.05},
        {idx: 1, w: 2.35, yMin: 0.06, yMax: 0.76},
        {idx: 2, w: 3.15, yMin: -0.76, yMax: 0.06},
        {idx: 3, w: 3.95, yMin: -1.54, yMax: -0.76},
        {idx: 4, w: 4.55, yMin: -1.8, yMax: -1.54},
      ].map((step) => {
        const h = step.yMax - step.yMin;
        const cy = (step.yMin + step.yMax) / 2;
        const leftEdge = -2.95;
        const cx = leftEdge + step.w / 2;
        return (
          <group key={`s4-step-${step.idx}`}>
            <mesh position={[cx, cy, -1.18]} material={mats.strataMats[step.idx]}>
              <boxGeometry args={[step.w, h, 2.1]} />
            </mesh>
            <mesh position={[cx, cy, -1.18]} material={mats.outline}>
              <boxGeometry args={[step.w, h, 2.1]} />
            </mesh>
          </group>
        );
      })}

      {/* Gleaming Gold Ore Pile waiting on the bottom-right pit floor */}
      {[
        [1.95, -1.7, 0.35, 0.36, 0.24],
        [2.32, -1.68, 0.22, 0.34, 0.28],
        [2.16, -1.72, 0.65, 0.28, 0.22],
      ].map(([x, y, z, w, h], i) => (
        <group key={`s4-gold-${i}`} position={[x, y, z]}>
          <mesh material={mats.goldOre}>
            <boxGeometry args={[w, h, 0.26]} />
          </mesh>
          <mesh material={mats.thinOutline}>
            <boxGeometry args={[w, h, 0.26]} />
          </mesh>
        </group>
      ))}

      {/* THE STEEP STRAIGHT RAMP SLAB + RED DANGER EDGE RAILS */}
      <group position={[rampMidX, rampMidY, 0.38]} rotation={[0, 0, rampAngle]}>
        <mesh material={mats.roadGravel}>
          <boxGeometry args={[rampLen, 0.16, 1.48]} />
        </mesh>
        <mesh material={mats.outline}>
          <boxGeometry args={[rampLen, 0.16, 1.48]} />
        </mesh>
        {/* Glowing Crimson Danger Side Stripes */}
        <mesh position={[0, 0.1, 0.72]} material={mats.forceRed}>
          <boxGeometry args={[rampLen, 0.08, 0.08]} />
        </mesh>
        <mesh position={[0, 0.1, -0.72]} material={mats.forceRed}>
          <boxGeometry args={[rampLen, 0.08, 0.08]} />
        </mesh>
      </group>

      {/* Subtle Green 10% Safe-Slope Reference Dashed Guide Line from Bottom Floor */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const px = 1.65 - i * 0.52;
        const py = -1.66 + i * 0.052; // exact 10% rise/run ratio!
        return (
          <mesh
            key={`safe10-${i}`}
            position={[px, py, 1.15]}
            rotation={[0, 0, -0.1]}
            material={mats.safeGreen}
          >
            <boxGeometry args={[0.28, 0.06, 0.06]} />
          </mesh>
        );
      })}

      {/* TRUCK A: 400-TON LOADED HAULER STRAINING UPHILL (facing up-left: Y = Math.PI) */}
      <VoxelHaulTruck
        position={[truckAX, truckAY, 0.72]}
        rotation={[0, Math.PI, -rampAngle]}
        scale={0.68}
        mats={mats}
        loaded={true}
        wheelSpin={-(1 - climbProgress) * 18}
        engineOverheat={isEngineStraining}
        brakeOverheat={false}
      />

      {/* Exhaust Smoke & Engine Heat Puffs rising from Straining Truck A */}
      {isEngineStraining &&
        particles.slice(0, 7).map((p) => {
          const cycle = (timeSec * 1.45 + p.phase) % 1;
          const sc = Math.sin(cycle * Math.PI) * 0.22;
          return (
            <mesh
              key={`exh-${p.id}`}
              position={[
                truckAX - 0.34 - cycle * 0.22,
                truckAY + 0.52 + cycle * (0.75 + p.spreadY * 0.4),
                0.72 + p.spreadZ * 0.5,
              ]}
              scale={sc}
              material={p.id % 3 === 0 ? mats.heatGlow : mats.exhaustMat}
            >
              <boxGeometry args={[1, 1, 1]} />
            </mesh>
          );
        })}

      {/* TRUCK B: DESCENDING HAULER WITH OVERHEATING REAR BRAKES (facing down-right) */}
      <VoxelHaulTruck
        position={[truckBX, truckBY, 0.28]}
        rotation={[0, 0, rampAngle]}
        scale={0.64}
        mats={mats}
        loaded={true}
        wheelSpin={descendProgress * 16}
        engineOverheat={false}
        brakeOverheat={isBrakeHot}
      />

      {/* Glowing Orange Brake Heat Sparks streaming off Descending Truck B's Rear Wheels */}
      {isBrakeHot &&
        particles.slice(7).map((p) => {
          const cycle = (timeSec * 2.2 + p.phase) % 1;
          const sc = (1 - cycle) * 0.14;
          return (
            <mesh
              key={`brk-${p.id}`}
              position={[
                truckBX - 0.32 - cycle * 0.48,
                truckBY + 0.28 + cycle * (0.55 + p.spreadY * 0.3),
                0.15 + p.spreadZ * 0.4,
              ]}
              scale={sc}
              material={mats.heatGlow}
            >
              <boxGeometry args={[1, 1, 1]} />
            </mesh>
          );
        })}
    </group>
  );
};
