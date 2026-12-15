import { interpolate } from 'remotion';

export const FPS = 30;
export const TOTAL_FRAMES = 1020; // 34 seconds @ 30 fps

export type CalloutSpec = {
  readonly id: string;
  readonly label: string;
  readonly sublabel?: string;
  readonly boxX: number;
  readonly boxY: number;
  readonly targetX: number;
  readonly targetY: number;
  readonly appearOffset: number; // frames after scene start
};

export type Scene3DSpec = {
  readonly id: string;
  readonly index: number;
  readonly beatName: string;
  readonly startFrame: number;
  readonly endFrame: number;
  readonly bannerAccent: '#FACC15' | '#EF4437' | '#38BDF8';
  readonly bannerLines: readonly string[];
  readonly bottomTab: string;
  readonly bottomLines: readonly [string, string];
  readonly callouts: readonly CalloutSpec[];
};

export const SCENES_3D: readonly Scene3DSpec[] = [
  {
    id: 's1-hook',
    index: 1,
    beatName: 'Beat 1A: Hook (00:00–00:02)',
    startFrame: 0,
    endFrame: 60,
    bannerAccent: '#FACC15',
    bannerLines: ["WHAT IF TESLA'S COIL", 'WORKED TODAY?'],
    bottomTab: 'ZERO WIRES. 12 MILLION VOLTS.',
    bottomLines: ['WHAT HAPPENS IF WE TURN ON', "TESLA'S GIANT TOWER TODAY?"],
    callouts: [],
  },
  {
    id: 's2-idea',
    index: 2,
    beatName: 'Beat 1B: Idea (00:02–00:05)',
    startFrame: 60,
    endFrame: 150,
    bannerAccent: '#FACC15',
    bannerLines: ['1. THE IDEA // WIRELESS GRID'],
    bottomTab: 'THE SIMPLE IDEA',
    bottomLines: ['PUMP MASSIVE CHARGE INTO A TOWER', 'TO BEAM POWER WITHOUT CABLES.'],
    callouts: [
      {
        id: 'transformer',
        label: 'STEP-UP',
        sublabel: 'TRANSFORMER',
        boxX: 255,
        boxY: 755,
        targetX: 245,
        targetY: 1030,
        appearOffset: 10,
      },
      {
        id: 'capacitor',
        label: 'HIGH-VOLTAGE',
        sublabel: 'CAPACITOR',
        boxX: 805,
        boxY: 665,
        targetX: 650,
        targetY: 930,
        appearOffset: 20,
      },
    ],
  },
  {
    id: 's3-problem',
    index: 3,
    beatName: 'Beat 2: Problem (00:05–00:10)',
    startFrame: 150,
    endFrame: 300,
    bannerAccent: '#EF4437',
    bannerLines: ['2. THE PROBLEM // 99% LOST'],
    bottomTab: 'THE INVERSE-SQUARE WALL',
    bottomLines: ['OPEN-AIR POWER SPREADS OUTWARD', 'AND VANISHES FAST WITH DISTANCE.'],
    callouts: [
      {
        id: 'radial-spread',
        label: '360° RADIAL',
        sublabel: 'SPREAD',
        boxX: 255,
        boxY: 660,
        targetX: 410,
        targetY: 855,
        appearOffset: 14,
      },
      {
        id: 'inverse-drop',
        label: 'INVERSE-SQUARE',
        sublabel: 'DROP',
        boxX: 805,
        boxY: 1320,
        targetX: 740,
        targetY: 1120,
        appearOffset: 28,
      },
    ],
  },
  {
    id: 's4-improvement',
    index: 4,
    beatName: 'Beat 3: Improvement (00:10–00:15)',
    startFrame: 300,
    endFrame: 450,
    bannerAccent: '#FACC15',
    bannerLines: ['3. IMPROVEMENT // RESONANT BOOST'],
    bottomTab: 'TUNED RESONANCE FIX',
    bottomLines: ['A SPARK GAP AND TUNED COILS', 'MULTIPLY VOLTAGE TO 12 MILLION VOLTS.'],
    callouts: [
      {
        id: 'spark-gap',
        label: 'TUNGSTEN',
        sublabel: 'SPARK GAP',
        boxX: 215,
        boxY: 1140,
        targetX: 280,
        targetY: 1315,
        appearOffset: 12,
      },
      {
        id: 'resonant-sec',
        label: 'RESONANT',
        sublabel: 'SECONDARY',
        boxX: 845,
        boxY: 1030,
        targetX: 590,
        targetY: 1015,
        appearOffset: 24,
      },
    ],
  },
  {
    id: 's5-new-problem',
    index: 5,
    beatName: 'Beat 4: New Problem (00:15–00:20)',
    startFrame: 450,
    endFrame: 600,
    bannerAccent: '#EF4437',
    bannerLines: ['4. NEW PROBLEM // TECH FRIES'],
    bottomTab: 'TOTAL ELECTRONIC BLACKOUT',
    bottomLines: ['MEGA-VOLT FIELDS FRY PHONES, WI-FI,', 'AND TURN AIR INTO TOXIC OZONE.'],
    callouts: [
      {
        id: 'arc-root',
        label: 'PLASMA',
        sublabel: 'ARC ROOT',
        boxX: 825,
        boxY: 660,
        targetX: 550,
        targetY: 820,
        appearOffset: 12,
      },
      {
        id: 'fried-chips',
        label: 'FRIED',
        sublabel: 'MICROCHIPS',
        boxX: 225,
        boxY: 1170,
        targetX: 470,
        targetY: 1280,
        appearOffset: 24,
      },
    ],
  },
  {
    id: 's6-breakthrough',
    index: 6,
    beatName: 'Beat 5A: Breakthrough (00:20–00:24)',
    startFrame: 600,
    endFrame: 720,
    bannerAccent: '#38BDF8',
    bannerLines: ['5. BREAKTHROUGH // SHRINK IT'],
    bottomTab: 'CONTAINED RESONANCE',
    bottomLines: ['SHRINK THE TOWER TO MILLIMETERS', 'SO MAGNETIC FIELDS STAY SAFE.'],
    callouts: [
      {
        id: 'mini-coil',
        label: 'MINI TRANSMITTER',
        sublabel: 'COIL',
        boxX: 225,
        boxY: 1020,
        targetX: 430,
        targetY: 1220,
        appearOffset: 14,
      },
      {
        id: 'near-field',
        label: 'SAFE',
        sublabel: 'NEAR-FIELD',
        boxX: 845,
        boxY: 985,
        targetX: 620,
        targetY: 1105,
        appearOffset: 26,
      },
    ],
  },
  {
    id: 's7-macro-link',
    index: 7,
    beatName: 'Beat 5B: Macro Detail (00:24–00:26)',
    startFrame: 720,
    endFrame: 780,
    bannerAccent: '#38BDF8',
    bannerLines: ['MACRO CLOSE-UP // MAGNETIC LINK'],
    bottomTab: 'TESLA PHYSICS, TAMED',
    bottomLines: ['MATCHED COILS TRANSFER CLEAN POWER', 'ACROSS AIR WITH ZERO LIGHTNING.'],
    callouts: [
      {
        id: 'rx-coil',
        label: 'MATCHED',
        sublabel: 'RECEIVER COIL',
        boxX: 815,
        boxY: 650,
        targetX: 600,
        targetY: 880,
        appearOffset: 8,
      },
      {
        id: 'zero-arcs',
        label: 'ZERO ARCS',
        boxX: 195,
        boxY: 1055,
        targetX: 425,
        targetY: 1085,
        appearOffset: 16,
      },
    ],
  },
  {
    id: 's8-all-together',
    index: 8,
    beatName: 'Beat 6A: All Together (00:26–00:30)',
    startFrame: 780,
    endFrame: 900,
    bannerAccent: '#FACC15',
    bannerLines: ['6. THE RESULT // ALL TOGETHER'],
    bottomTab: 'TESLA WON DIFFERENTLY',
    bottomLines: ['NO CITY LIGHTNING—HIS RESONANCE', 'POWERS MODERN CHARGERS AND WI-FI.'],
    callouts: [
      {
        id: 'qi-chargers',
        label: 'QI CHARGERS',
        boxX: 225,
        boxY: 825,
        targetX: 240,
        targetY: 1070,
        appearOffset: 10,
      },
      {
        id: 'wifi-rf',
        label: 'WI-FI RF',
        boxX: 615,
        boxY: 630,
        targetX: 815,
        targetY: 790,
        appearOffset: 18,
      },
      {
        id: 'ev-pads',
        label: 'EV PADS',
        boxX: 865,
        boxY: 1085,
        targetX: 775,
        targetY: 1320,
        appearOffset: 26,
      },
    ],
  },
  {
    id: 's9-payoff-loop',
    index: 9,
    beatName: 'Beat 6B: Payoff & Loop (00:30–00:34)',
    startFrame: 900,
    endFrame: 1020,
    bannerAccent: '#FACC15',
    bannerLines: ['12 MILLION VOLTS // REAL PHYSICS'],
    bottomTab: "TESLA'S DREAM EVOLVED",
    bottomLines: ['SMARTER COILS BEAT GIANT TOWERS.', 'FOLLOW FOR MORE MACHINES DECONSTRUCTED.'],
    callouts: [],
  },
];

export type HudReading = {
  readonly speedLabel: string;
  readonly isRealSpeed: boolean;
  readonly gaugeBars: number; // 1..5
  readonly isOverload: boolean;
  readonly metricLabel: string;
  readonly metricValue: string;
};

const RAMP_LABELS = [
  '64X SLOW',
  '32X SLOW',
  '16X SLOW',
  '8X SLOW',
  '4X SLOW',
  '2X SLOW',
] as const;

export function getHudReading(frame: number): HudReading {
  if (frame < 60) {
    return {
      speedLabel: 'REAL SPEED',
      isRealSpeed: true,
      gaugeBars: 5,
      isOverload: false,
      metricLabel: 'PEAK',
      metricValue: '12M V',
    };
  }
  if (frame < 150) {
    const volts = Math.round(
      interpolate(frame, [60, 138], [1200, 12000], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }) / 100,
    ) * 100;
    return {
      speedLabel: '1024X SLOW',
      isRealSpeed: false,
      gaugeBars: frame < 95 ? 2 : 3,
      isOverload: false,
      metricLabel: 'CHARGE',
      metricValue: `${volts.toLocaleString('en-US')} V`,
    };
  }
  if (frame < 300) {
    const pct = interpolate(frame, [155, 220], [100, 0.5], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const display = pct < 2 ? '< 1%' : `${Math.round(pct)}%`;
    return {
      speedLabel: '512X SLOW',
      isRealSpeed: false,
      gaugeBars: pct > 35 ? 2 : 1,
      isOverload: false,
      metricLabel: 'RECEIVED',
      metricValue: display,
    };
  }
  if (frame < 450) {
    const switchToVolts = frame >= 385;
    if (!switchToVolts) {
      return {
        speedLabel: '256X SLOW',
        isRealSpeed: false,
        gaugeBars: 4,
        isOverload: false,
        metricLabel: 'PULSE',
        metricValue: '200 HZ',
      };
    }
    const mv = interpolate(frame, [385, 435], [1.2, 12.0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return {
      speedLabel: '256X SLOW',
      isRealSpeed: false,
      gaugeBars: 4,
      isOverload: false,
      metricLabel: 'VOLTS',
      metricValue: `${mv.toFixed(mv >= 10 ? 0 : 1)}M V`,
    };
  }
  if (frame < 600) {
    return {
      speedLabel: '1024X SLOW',
      isRealSpeed: false,
      gaugeBars: 5,
      isOverload: true,
      metricLabel: 'EMI FIELD',
      metricValue: 'OVERLOAD',
    };
  }
  if (frame < 720) {
    return {
      speedLabel: '128X SLOW',
      isRealSpeed: false,
      gaugeBars: 3,
      isOverload: false,
      metricLabel: 'FREQ',
      metricValue: '150 KHZ',
    };
  }
  if (frame < 780) {
    const eff = Math.round(
      interpolate(frame, [720, 765], [12, 85], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }),
    );
    return {
      speedLabel: '64X SLOW',
      isRealSpeed: false,
      gaugeBars: 4,
      isOverload: false,
      metricLabel: 'EFFICIENCY',
      metricValue: `${eff}%`,
    };
  }
  if (frame < 900) {
    const step = Math.min(
      RAMP_LABELS.length - 1,
      Math.floor(((frame - 780) / 120) * RAMP_LABELS.length),
    );
    return {
      speedLabel: RAMP_LABELS[step],
      isRealSpeed: false,
      gaugeBars: step < 2 ? 4 : 5,
      isOverload: false,
      metricLabel: 'DEVICES',
      metricValue: 'BILLIONS',
    };
  }
  return {
    speedLabel: 'REAL SPEED',
    isRealSpeed: true,
    gaugeBars: 5,
    isOverload: false,
    metricLabel: 'PEAK',
    metricValue: '12M V',
  };
}

/**
 * Integrates continuous visual simulation phase based on slow-motion / real-speed state.
 */
export function getSimPhase(frame: number): number {
  let acc = 0;
  for (let f = 0; f < frame; f++) {
    if (f < 60 || f >= 900) {
      acc += 0.32; // Real speed
    } else if (f < 150) {
      acc += 0.055; // 1024x slow
    } else if (f < 300) {
      acc += 0.075; // 512x slow
    } else if (f < 450) {
      acc += 0.1; // 256x slow
    } else if (f < 600) {
      acc += 0.05; // 1024x slow macro EMI
    } else if (f < 720) {
      acc += 0.11; // 128x slow breakthrough
    } else if (f < 780) {
      acc += 0.13; // 64x slow macro link
    } else {
      // Speed ramp 64x -> 2x
      const t = (f - 780) / 120;
      acc += 0.09 + t * t * 0.34;
    }
  }
  return acc;
}
