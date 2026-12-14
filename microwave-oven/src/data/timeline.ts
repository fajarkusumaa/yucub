export const FPS = 30;
export const TOTAL_FRAMES = 1260; // 42.0 seconds @ 30fps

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
  readonly storyBadge?: string;
  readonly questionTitle?: string;
  readonly conclusionStrip?: string;
  readonly guideStartFrame: number;
  readonly voGuideText: string;
  readonly callouts: readonly CalloutItem[];
};

export const SCENES: readonly SceneSpec[] = [
  {
    id: 'hook-1945-lab',
    index: 0,
    startFrame: 0,
    endFrame: 144,
    guideStartFrame: 4,
    voGuideText:
      "In 1945, a military radar tube accidentally melted a candy bar inside an engineer's pocket.",
    callouts: [],
  },
  {
    id: 'popcorn-test',
    index: 1,
    startFrame: 144,
    endFrame: 285,
    storyBadge: 'ACT 2 · THE EXPERIMENT',
    questionTitle: 'THE POPCORN TEST!',
    conclusionStrip: 'RAW CORN EXPLODED IN SECONDS!',
    guideStartFrame: 148,
    voGuideText:
      'Curious, Percy Spencer placed raw corn kernels in front of the tube—and watched them explode into popcorn!',
    callouts: [
      {
        id: 'radar-horn',
        label: 'LIVE RADAR HORN',
        sublabel: 'WW2 MAGNETRON',
        appearFrame: 158,
        targetX: 415,
        targetY: 985,
        boxX: 265,
        boxY: 710,
        accentColor: '#38bdf8',
      },
      {
        id: 'popping-corn',
        label: 'RAW CORN KERNELS',
        sublabel: 'POP! POP! POP!',
        appearFrame: 196,
        targetX: 690,
        targetY: 965,
        boxX: 770,
        boxY: 690,
        accentColor: '#facc15',
      },
    ],
  },
  {
    id: 'brake-cutaway',
    index: 2,
    startFrame: 285,
    endFrame: 384,
    storyBadge: 'TIME BRAKE · X-RAY CUTAWAY',
    questionTitle: 'SLICING OPEN THE RADAR...',
    guideStartFrame: 290,
    voGuideText:
      "Let's freeze time and slice open that radar tube to see why.",
    callouts: [],
  },
  {
    id: 'stage-1-magnetron',
    index: 3,
    startFrame: 384,
    endFrame: 570,
    questionTitle: '1. WHAT CAME OUT OF IT?',
    conclusionStrip: 'MAGNET + ELECTRONS = 2.45 GHz WAVES',
    guideStartFrame: 390,
    voGuideText:
      'Inside the magnetron, magnets whip electrons past copper chambers—blasting out invisible high-frequency radio waves.',
    callouts: [
      {
        id: 'electron-vortex',
        label: 'ELECTRON SWIRL',
        sublabel: 'HOT CATHODE HUB',
        appearFrame: 404,
        targetX: 305,
        targetY: 995,
        boxX: 255,
        boxY: 660,
        accentColor: '#facc15',
      },
      {
        id: 'copper-cavities',
        label: '8 COPPER CAVITIES',
        sublabel: 'RESONANT RING',
        appearFrame: 452,
        targetX: 395,
        targetY: 1155,
        boxX: 255,
        boxY: 1365,
        accentColor: '#fb923c',
      },
      {
        id: 'wave-beam',
        label: '2.45 GHz WAVES',
        sublabel: 'INVISIBLE BEAM',
        appearFrame: 500,
        targetX: 865,
        targetY: 995,
        boxX: 790,
        boxY: 720,
        accentColor: '#38bdf8',
      },
    ],
  },
  {
    id: 'stage-2-cloth-water',
    index: 4,
    startFrame: 570,
    endFrame: 750,
    questionTitle: '2. WHY ONLY THE CANDY?',
    conclusionStrip: 'IGNORES DRY CLOTH • GRABS WATER',
    guideStartFrame: 576,
    voGuideText:
      'Those waves pass straight through dry cloth and glass—but lock onto tiny water molecules inside food.',
    callouts: [
      {
        id: 'pocket-cloth',
        label: 'POCKET FABRIC',
        sublabel: 'DRY = WAVES PASS',
        appearFrame: 590,
        targetX: 285,
        targetY: 965,
        boxX: 265,
        boxY: 615,
        accentColor: '#94a3b8',
      },
      {
        id: 'candy-water',
        label: 'H2O IN CHOCOLATE',
        sublabel: 'POLAR TARGETS',
        appearFrame: 642,
        targetX: 705,
        targetY: 980,
        boxX: 760,
        boxY: 615,
        accentColor: '#38bdf8',
      },
    ],
  },
  {
    id: 'stage-3-dipole-heat',
    index: 5,
    startFrame: 750,
    endFrame: 960,
    questionTitle: '3. WHY DOES IT GET HOT?',
    conclusionStrip: '2.45 BILLION FLIPS/SEC = FRICTION HEAT',
    guideStartFrame: 756,
    voGuideText:
      'Every second, the wave flips water molecules two point four five billion times—creating intense friction heat from the inside out!',
    callouts: [
      {
        id: 'water-dipole',
        label: 'WATER DIPOLE (+/-)',
        sublabel: 'FLIPS BACK & FORTH',
        appearFrame: 774,
        targetX: 525,
        targetY: 970,
        boxX: 270,
        boxY: 695,
        accentColor: '#38bdf8',
      },
      {
        id: 'friction-glow',
        label: 'FRICTION HEAT',
        sublabel: 'COOKS FROM INSIDE',
        appearFrame: 834,
        targetX: 635,
        targetY: 1125,
        boxX: 800,
        boxY: 1365,
        accentColor: '#ef4444',
      },
    ],
  },
  {
    id: 'stage-4-metal-box',
    index: 6,
    startFrame: 960,
    endFrame: 1134,
    questionTitle: '4. TRAP IT IN A METAL BOX!',
    conclusionStrip: 'WW2 RADAR → THE MICROWAVE OVEN',
    guideStartFrame: 966,
    voGuideText:
      'Spencer trapped that radar beam inside a metal box so the waves bounce into food—inventing the microwave oven.',
    callouts: [
      {
        id: 'oven-magnetron',
        label: 'MAGNETRON',
        sublabel: 'WAVE SOURCE',
        appearFrame: 980,
        targetX: 815,
        targetY: 935,
        boxX: 825,
        boxY: 675,
        accentColor: '#fb923c',
      },
      {
        id: 'steel-walls',
        label: 'STEEL CAGE WALLS',
        sublabel: 'BOUNCES WAVES IN',
        appearFrame: 1018,
        targetX: 255,
        targetY: 895,
        boxX: 270,
        boxY: 660,
        accentColor: '#38bdf8',
      },
      {
        id: 'turntable',
        label: 'TURNTABLE FOOD',
        sublabel: 'EVEN HEATING',
        appearFrame: 1054,
        targetX: 475,
        targetY: 1175,
        boxX: 310,
        boxY: 1385,
        accentColor: '#facc15',
      },
    ],
  },
  {
    id: 'finale-loop',
    index: 7,
    startFrame: 1134,
    endFrame: 1260,
    guideStartFrame: 1138,
    voGuideText:
      'From one melted candy bar to a billion kitchens. Follow for more accidental inventions!',
    callouts: [],
  },
];

export type HudReading = {
  readonly speedLabel: string;
  readonly isSlowMo: boolean;
  readonly counterUnitTop: string;
  readonly counterUnitBottom: string;
  readonly counterDisplay: string;
  readonly heatRatio: number; // 0..1
  readonly activeWaveBars: number; // 1..6
};

/**
 * Returns HUD speed ladder state, wave/heat meter, and frequency/flip counter.
 */
export function getHudReading(frame: number): HudReading {
  if (frame < 144) {
    return {
      speedLabel: '1945 · REAL',
      isSlowMo: false,
      counterUnitTop: 'FLIPS',
      counterUnitBottom: '/SEC',
      counterDisplay: '2.45B',
      heatRatio: 0.72,
      activeWaveBars: 5,
    };
  }
  if (frame < 285) {
    const popHeat = Math.min(1, 0.75 + Math.max(0, frame - 185) * 0.003);
    return {
      speedLabel: 'REAL SPEED',
      isSlowMo: false,
      counterUnitTop: 'WAVE',
      counterUnitBottom: 'GHz',
      counterDisplay: '2.45',
      heatRatio: popHeat,
      activeWaveBars: 6,
    };
  }
  if (frame < 312) {
    const t = (frame - 285) / 27;
    return {
      speedLabel: t < 0.35 ? '64x SLOW' : t < 0.7 ? '256x SLOW' : '1024x SLOW',
      isSlowMo: true,
      counterUnitTop: 'FLIPS',
      counterUnitBottom: 'VIEW',
      counterDisplay: t < 0.35 ? '038M' : t < 0.7 ? '9.5M' : '2.4M',
      heatRatio: Math.max(0.14, 0.9 * (1 - t)),
      activeWaveBars: 1,
    };
  }
  if (frame < 570) {
    return {
      speedLabel: '1024x SLOW',
      isSlowMo: true,
      counterUnitTop: 'FREQ',
      counterUnitBottom: 'GHz',
      counterDisplay: '2.45',
      heatRatio: 0.24,
      activeWaveBars: 2,
    };
  }
  if (frame < 750) {
    return {
      speedLabel: '512x SLOW',
      isSlowMo: true,
      counterUnitTop: 'LOCK',
      counterUnitBottom: 'H2O',
      counterDisplay: '0100%',
      heatRatio: 0.48,
      activeWaveBars: 4,
    };
  }
  if (frame < 960) {
    const climb = Math.min(1, (frame - 750) / 160);
    return {
      speedLabel: '256x SLOW',
      isSlowMo: true,
      counterUnitTop: 'FLIPS',
      counterUnitBottom: '/SEC',
      counterDisplay: '2.45B',
      heatRatio: 0.55 + climb * 0.42,
      activeWaveBars: 6,
    };
  }
  if (frame < 1134) {
    const steps: readonly HudReading[] = [
      {
        speedLabel: '64x SLOW',
        isSlowMo: true,
        counterUnitTop: 'FLIPS',
        counterUnitBottom: '/SEC',
        counterDisplay: '038M',
        heatRatio: 0.68,
        activeWaveBars: 4,
      },
      {
        speedLabel: '32x SLOW',
        isSlowMo: true,
        counterUnitTop: 'FLIPS',
        counterUnitBottom: '/SEC',
        counterDisplay: '076M',
        heatRatio: 0.74,
        activeWaveBars: 5,
      },
      {
        speedLabel: '16x SLOW',
        isSlowMo: true,
        counterUnitTop: 'FLIPS',
        counterUnitBottom: '/SEC',
        counterDisplay: '153M',
        heatRatio: 0.8,
        activeWaveBars: 5,
      },
      {
        speedLabel: '8x SLOW',
        isSlowMo: true,
        counterUnitTop: 'FLIPS',
        counterUnitBottom: '/SEC',
        counterDisplay: '306M',
        heatRatio: 0.86,
        activeWaveBars: 6,
      },
      {
        speedLabel: '4x SLOW',
        isSlowMo: true,
        counterUnitTop: 'FLIPS',
        counterUnitBottom: '/SEC',
        counterDisplay: '612M',
        heatRatio: 0.92,
        activeWaveBars: 6,
      },
      {
        speedLabel: '2x SLOW',
        isSlowMo: true,
        counterUnitTop: 'FLIPS',
        counterUnitBottom: '/SEC',
        counterDisplay: '1.22B',
        heatRatio: 0.96,
        activeWaveBars: 6,
      },
    ];
    const idx = Math.min(
      steps.length - 1,
      Math.floor(((frame - 960) / (1134 - 960)) * steps.length),
    );
    return steps[idx];
  }
  return {
    speedLabel: 'REAL SPEED',
    isSlowMo: false,
    counterUnitTop: 'FLIPS',
    counterUnitBottom: '/SEC',
    counterDisplay: '2.45B',
    heatRatio: 0.98,
    activeWaveBars: 6,
  };
}

function getVisualSpeedAtFrame(f: number): number {
  if (f < 285) return 1.0;
  if (f < 312) {
    const t = (f - 285) / 27;
    return 1.0 * (1 - t) + 0.08 * t;
  }
  if (f < 570) return 0.085;
  if (f < 750) return 0.11;
  if (f < 960) return 0.16;
  if (f < 1134) {
    const t = (f - 960) / (1134 - 960);
    return 0.18 + Math.pow(t, 1.75) * 0.82;
  }
  return 1.0;
}

// Precompute cumulative simulation phase quantized to an integer number of cycles
// so frame 1260 wraps seamlessly into frame 0!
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
