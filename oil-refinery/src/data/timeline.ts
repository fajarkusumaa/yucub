export const FPS = 30;
export const TOTAL_FRAMES = 1140; // 38.0 seconds @ 30fps

export type CalloutItem = {
  readonly id: string;
  readonly label: string;
  readonly sublabel?: string;
  readonly appearFrame: number;
  /** Target point on 1080x1920 canvas where the leader line points */
  readonly targetX: number;
  readonly targetY: number;
  /** Label box center/anchor on 1080x1920 canvas */
  readonly boxX: number;
  readonly boxY: number;
  readonly accentColor: string;
};

export type SceneSpec = {
  readonly id: string;
  readonly index: number;
  readonly startFrame: number;
  readonly endFrame: number;
  readonly questionTitle?: string;
  readonly conclusionStrip?: string;
  readonly voFile: string;
  readonly voStartFrame: number;
  readonly voText: string;
  readonly callouts: readonly CalloutItem[];
};

export const SCENES: readonly SceneSpec[] = [
  {
    id: 'hook',
    index: 0,
    startFrame: 0,
    endFrame: 126,
    voFile: 'audio/vo-1.wav',
    voStartFrame: 4,
    voText:
      'How does an oil refinery turn black crude into five fuels—at two hundred fifty-six liters a second?',
    callouts: [],
  },
  {
    id: 'brake-cutaway',
    index: 1,
    startFrame: 126,
    endFrame: 225,
    voFile: 'audio/vo-2.wav',
    voStartFrame: 130,
    voText: "Let's brake a thousand times slower and slice open the steel.",
    callouts: [],
  },
  {
    id: 'stage-1-crude',
    index: 2,
    startFrame: 225,
    endFrame: 384,
    questionTitle: '1. WHAT GOES IN?',
    conclusionStrip: 'CRUDE OIL = TANGLED MIX OF MOLECULES',
    voFile: 'audio/vo-3.wav',
    voStartFrame: 231,
    voText:
      'Crude oil is a tangled mix of molecules. A heavy pump drives it straight toward the furnace.',
    callouts: [
      {
        id: 'crude-tank',
        label: 'CRUDE OIL',
        sublabel: 'RAW MIX',
        appearFrame: 242,
        targetX: 250,
        targetY: 1180,
        boxX: 230,
        boxY: 880,
        accentColor: '#f59e0b',
      },
      {
        id: 'feed-pump',
        label: 'FEED PUMP',
        sublabel: 'HIGH PRESSURE',
        appearFrame: 295,
        targetX: 470,
        targetY: 1320,
        boxX: 540,
        boxY: 980,
        accentColor: '#38bdf8',
      },
    ],
  },
  {
    id: 'stage-2-furnace',
    index: 3,
    startFrame: 384,
    endFrame: 552,
    questionTitle: '2. WHY 400°C FIRE?',
    conclusionStrip: 'SUPERHEATED OIL FLASHES INTO VAPOR',
    voFile: 'audio/vo-4.wav',
    voStartFrame: 390,
    voText:
      'Inside a four-hundred-degree furnace, roaring burners superheat the pipe—flashing dark liquid into boiling vapor.',
    callouts: [
      {
        id: 'burners',
        label: 'GAS BURNERS',
        sublabel: 'FLAME JETS',
        appearFrame: 404,
        targetX: 420,
        targetY: 1390,
        boxX: 250,
        boxY: 1020,
        accentColor: '#ef4444',
      },
      {
        id: 'coil',
        label: 'HEATING COIL',
        sublabel: '400°C FLASH',
        appearFrame: 452,
        targetX: 530,
        targetY: 1180,
        boxX: 770,
        boxY: 900,
        accentColor: '#fb923c',
      },
    ],
  },
  {
    id: 'stage-3-trays',
    index: 4,
    startFrame: 552,
    endFrame: 744,
    questionTitle: '3. HOW DO TRAYS SORT IT?',
    conclusionStrip: 'COOLER HIGHER UP = SORTED BY WEIGHT',
    voFile: 'audio/vo-5.wav',
    voStartFrame: 558,
    voText:
      'That vapor rises up a cooling tower. Bubble-cap trays trap heavy liquids low, while lighter vapors climb higher.',
    callouts: [
      {
        id: 'hot-bottom',
        label: '370°C BASE',
        sublabel: 'HEAVY STAYS LOW',
        appearFrame: 572,
        targetX: 520,
        targetY: 1390,
        boxX: 245,
        boxY: 1380,
        accentColor: '#f97316',
      },
      {
        id: 'bubble-trays',
        label: 'BUBBLE-CAP TRAYS',
        sublabel: 'VAPOR FILTERS UP',
        appearFrame: 622,
        targetX: 540,
        targetY: 1030,
        boxX: 255,
        boxY: 1020,
        accentColor: '#facc15',
      },
      {
        id: 'cool-top',
        label: '20°C DOME',
        sublabel: 'LIGHTEST RISES',
        appearFrame: 675,
        targetX: 540,
        targetY: 660,
        boxX: 245,
        boxY: 690,
        accentColor: '#38bdf8',
      },
    ],
  },
  {
    id: 'stage-4-fractions',
    index: 5,
    startFrame: 744,
    endFrame: 924,
    questionTitle: '4. WHAT COMES OUT?',
    conclusionStrip: '1 TOWER • 5 BOILING POINTS • 5 FUELS',
    voFile: 'audio/vo-6.wav',
    voStartFrame: 750,
    voText:
      'Each height taps off a fuel: asphalt at the bottom, diesel, jet fuel, gasoline, and gas out the top.',
    callouts: [
      {
        id: 'out-asphalt',
        label: 'ASPHALT · 370°C',
        appearFrame: 762,
        targetX: 640,
        targetY: 1475,
        boxX: 855,
        boxY: 1450,
        accentColor: '#94a3b8',
      },
      {
        id: 'out-diesel',
        label: 'DIESEL · 300°C',
        appearFrame: 790,
        targetX: 640,
        targetY: 1262,
        boxX: 855,
        boxY: 1255,
        accentColor: '#ea580c',
      },
      {
        id: 'out-jet',
        label: 'JET FUEL · 200°C',
        appearFrame: 818,
        targetX: 640,
        targetY: 938,
        boxX: 855,
        boxY: 940,
        accentColor: '#f59e0b',
      },
      {
        id: 'out-gasoline',
        label: 'GASOLINE · 120°C',
        appearFrame: 846,
        targetX: 640,
        targetY: 712,
        boxX: 855,
        boxY: 715,
        accentColor: '#fde047',
      },
      {
        id: 'out-lpg',
        label: 'LPG GAS · 20°C',
        appearFrame: 874,
        targetX: 620,
        targetY: 445,
        boxX: 855,
        boxY: 475,
        accentColor: '#38bdf8',
      },
    ],
  },
  {
    id: 'all-together',
    index: 6,
    startFrame: 924,
    endFrame: 1050,
    questionTitle: 'ALL TOGETHER!',
    conclusionStrip: 'CONTINUOUS 24/7 THERMAL SORTING',
    voFile: 'audio/vo-7.wav',
    voStartFrame: 930,
    voText: 'Now put it all together—and ramp back up to full speed!',
    callouts: [],
  },
  {
    id: 'finale-loop',
    index: 7,
    startFrame: 1050,
    endFrame: 1140,
    voFile: 'audio/vo-8.wav',
    voStartFrame: 1053,
    voText: 'Two hundred fifty-six liters every second. Follow for more!',
    callouts: [],
  },
];

export type HudReading = {
  readonly speedLabel: string;
  readonly isSlowMo: boolean;
  readonly flowLitersPerSec: number;
  readonly flowDisplay: string;
  readonly gaugeRatio: number; // 0..1
  readonly activeTrays: number; // 1..6
};

/**
 * Returns HUD speed ladder state and exact power-of-2 flow rate at any frame.
 * Base real-speed throughput = 256 L/s (~139,000 barrels/day).
 */
export function getHudReading(frame: number): HudReading {
  if (frame < 126) {
    return {
      speedLabel: 'REAL SPEED',
      isSlowMo: false,
      flowLitersPerSec: 256,
      flowDisplay: '0256',
      gaugeRatio: 0.95,
      activeTrays: 6,
    };
  }
  if (frame < 146) {
    // Hard brake deceleration ladder
    const t = (frame - 126) / 20;
    const ratio = Math.max(0.06, 0.95 * (1 - t));
    return {
      speedLabel: t < 0.4 ? '64x SLOW' : t < 0.75 ? '256x SLOW' : '1024x SLOW',
      isSlowMo: true,
      flowLitersPerSec: t < 0.4 ? 4 : t < 0.75 ? 1 : 0.25,
      flowDisplay: t < 0.4 ? '04.0' : t < 0.75 ? '01.0' : '0.25',
      gaugeRatio: ratio,
      activeTrays: 1,
    };
  }
  if (frame < 384) {
    return {
      speedLabel: '1024x SLOW',
      isSlowMo: true,
      flowLitersPerSec: 0.25,
      flowDisplay: '0.25',
      gaugeRatio: 0.1,
      activeTrays: 1,
    };
  }
  if (frame < 552) {
    return {
      speedLabel: '512x SLOW',
      isSlowMo: true,
      flowLitersPerSec: 0.5,
      flowDisplay: '0.50',
      gaugeRatio: 0.24,
      activeTrays: 2,
    };
  }
  if (frame < 744) {
    return {
      speedLabel: '256x SLOW',
      isSlowMo: true,
      flowLitersPerSec: 1.0,
      flowDisplay: '01.0',
      gaugeRatio: 0.45,
      activeTrays: 4,
    };
  }
  if (frame < 924) {
    return {
      speedLabel: '128x SLOW',
      isSlowMo: true,
      flowLitersPerSec: 2.0,
      flowDisplay: '02.0',
      gaugeRatio: 0.62,
      activeTrays: 6,
    };
  }
  if (frame < 1050) {
    // ALL TOGETHER power-of-2 ramp-up: 64x -> 32x -> 16x -> 8x -> 4x -> 2x
    const steps: readonly HudReading[] = [
      {
        speedLabel: '64x SLOW',
        isSlowMo: true,
        flowLitersPerSec: 4,
        flowDisplay: '0004',
        gaugeRatio: 0.68,
        activeTrays: 6,
      },
      {
        speedLabel: '32x SLOW',
        isSlowMo: true,
        flowLitersPerSec: 8,
        flowDisplay: '0008',
        gaugeRatio: 0.74,
        activeTrays: 6,
      },
      {
        speedLabel: '16x SLOW',
        isSlowMo: true,
        flowLitersPerSec: 16,
        flowDisplay: '0016',
        gaugeRatio: 0.8,
        activeTrays: 6,
      },
      {
        speedLabel: '8x SLOW',
        isSlowMo: true,
        flowLitersPerSec: 32,
        flowDisplay: '0032',
        gaugeRatio: 0.85,
        activeTrays: 6,
      },
      {
        speedLabel: '4x SLOW',
        isSlowMo: true,
        flowLitersPerSec: 64,
        flowDisplay: '0064',
        gaugeRatio: 0.9,
        activeTrays: 6,
      },
      {
        speedLabel: '2x SLOW',
        isSlowMo: true,
        flowLitersPerSec: 128,
        flowDisplay: '0128',
        gaugeRatio: 0.94,
        activeTrays: 6,
      },
    ];
    const idx = Math.min(
      steps.length - 1,
      Math.floor(((frame - 924) / (1050 - 924)) * steps.length),
    );
    return steps[idx];
  }
  return {
    speedLabel: 'REAL SPEED',
    isSlowMo: false,
    flowLitersPerSec: 256,
    flowDisplay: '0256',
    gaugeRatio: 0.96,
    activeTrays: 6,
  };
}

/**
 * Visual simulation speed per frame (tuned so slow-mo particles remain visibly readable
 * rather than literally frozen at 1/1024th of a pixel/sec, while preserving a dramatic
 * 18x visual speed contrast between Real Speed and Extreme Slow-Mo).
 */
function getVisualSpeedAtFrame(f: number): number {
  if (f < 126) return 1.0;
  if (f < 146) {
    const t = (f - 126) / 20;
    return 1.0 * (1 - t) + 0.065 * t;
  }
  if (f < 384) return 0.065;
  if (f < 552) return 0.085;
  if (f < 744) return 0.11;
  if (f < 924) return 0.14;
  if (f < 1050) {
    const t = (f - 924) / (1050 - 924);
    return 0.16 + Math.pow(t, 1.8) * 0.84;
  }
  return 1.0;
}

// Precompute cumulative simulation phase so particle & impeller motion never jumps
// backward when speed changes, and quantize total phase to an integer multiple of 1.0
// so frame 1140 wraps seamlessly into frame 0!
const SIM_PHASE_TABLE: readonly number[] = (() => {
  const raw: number[] = [0];
  let acc = 0;
  for (let f = 1; f <= TOTAL_FRAMES; f++) {
    acc += getVisualSpeedAtFrame(f - 1) / FPS;
    raw.push(acc);
  }
  const totalRaw = raw[TOTAL_FRAMES];
  const roundedCycles = Math.max(1, Math.round(totalRaw));
  const scale = roundedCycles / totalRaw;
  return raw.map((v) => v * scale);
})();

export function getSimPhase(frame: number): number {
  const clamped = Math.max(0, Math.min(TOTAL_FRAMES, Math.floor(frame)));
  const next = Math.min(TOTAL_FRAMES, clamped + 1);
  const frac = frame - Math.floor(frame);
  return SIM_PHASE_TABLE[clamped] * (1 - frac) + SIM_PHASE_TABLE[next] * frac;
}
