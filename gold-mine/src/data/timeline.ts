export const FPS = 30;
export const TOTAL_FRAMES = 1800; // 60.0 seconds @ 30fps
export const PREVIEW_TOTAL_FRAMES = 390; // 13.0 seconds (Scenes 1-2 preview)

export type CalloutItem = {
  readonly id: string;
  readonly label: string;
  readonly sublabel?: string;
  readonly appearFrame: number;
  readonly hideFrame?: number;
  readonly targetX: number;
  readonly targetY: number;
  readonly boxX: number;
  readonly boxY: number;
  readonly accentColor: string;
};

export type SceneSpec = {
  readonly id: string;
  readonly index: number;
  readonly startFrame: number;
  readonly endFrame: number;
  readonly hudStageLabel: string;
  readonly hudStatusText: string;
  readonly hudStatusColor: string;
  readonly hudMetricTop: string;
  readonly hudMetricBottom: string;
  readonly badge?: string;
  readonly badgeColor?: string;
  readonly questionTitle?: string;
  readonly conclusionStrip?: string;
  readonly conclusionColor?: string;
  readonly guideStartFrame: number;
  readonly voGuideText: string;
  readonly callouts: readonly CalloutItem[];
};

export const SCENES: readonly SceneSpec[] = [
  {
    id: 'scene-1-idea',
    index: 0,
    startFrame: 0,
    endFrame: 150,
    hudStageLabel: 'STAGE 1 · IDEA',
    hudStatusText: 'DIG STRAIGHT?',
    hudStatusColor: '#facc15',
    hudMetricTop: 'DEPTH: 500M',
    hudMetricBottom: '90° CLIFF',
    guideStartFrame: 4,
    voGuideText:
      'Imagine you find gold half a kilometer down. Why not dig straight?',
    callouts: [
      {
        id: 'straight-shaft',
        label: 'STRAIGHT SHAFT?',
        sublabel: 'SHEER 90° CUT',
        appearFrame: 62,
        hideFrame: 146,
        targetX: 540,
        targetY: 930,
        boxX: 842,
        boxY: 790,
        accentColor: '#38bdf8',
      },
      {
        id: 'gold-vein',
        label: 'GOLD ORE VEIN',
        sublabel: '500M BELOW SURFACE',
        appearFrame: 16,
        hideFrame: 146,
        targetX: 540,
        targetY: 1215,
        boxX: 256,
        boxY: 1435,
        accentColor: '#facc15',
      },
    ],
  },
  {
    id: 'scene-2-problem',
    index: 1,
    startFrame: 150,
    endFrame: 390,
    hudStageLabel: 'STAGE 2 · PROBLEM',
    hudStatusText: 'WALL FAILURE!',
    hudStatusColor: '#ef4444',
    hudMetricTop: 'DEPTH: 500M',
    hudMetricBottom: '90° UNSTABLE',
    badge: 'PROBLEM #1',
    badgeColor: '#ef4444',
    questionTitle: 'SHEER WALLS COLLAPSE!',
    conclusionStrip: 'VERTICAL WALLS = LANDSLIDE',
    conclusionColor: '#ef4444',
    guideStartFrame: 154,
    voGuideText:
      'Cut a sheer cliff that deep, and gravity wins. Unsupported rock cracks and slides inward. Your walls need support.',
    callouts: [
      {
        id: 'gravity-load',
        label: 'GRAVITY LOAD',
        sublabel: 'PULLS RIM DOWN',
        appearFrame: 164,
        hideFrame: 295,
        targetX: 232,
        targetY: 515,
        boxX: 435,
        boxY: 435,
        accentColor: '#ef4444',
      },
      {
        id: 'shear-stress',
        label: 'SHEAR STRESS',
        sublabel: 'ROCK WALLS CRACK',
        appearFrame: 196,
        hideFrame: 308,
        targetX: 760,
        targetY: 945,
        boxX: 838,
        boxY: 745,
        accentColor: '#f97316',
      },
      {
        id: 'buried-ore',
        label: 'BURIED GOLD',
        sublabel: 'CRUSHED BY RUBBLE',
        appearFrame: 278,
        hideFrame: 384,
        targetX: 540,
        targetY: 1215,
        boxX: 256,
        boxY: 1465,
        accentColor: '#ef4444',
      },
    ],
  },
  {
    id: 'scene-3-improvement',
    index: 2,
    startFrame: 390,
    endFrame: 660,
    hudStageLabel: 'STAGE 3 · IMPROVE',
    hudStatusText: 'STEPPED BENCHES',
    hudStatusColor: '#22c55e',
    hudMetricTop: 'DEPTH: 500M',
    hudMetricBottom: '45° STABLE',
    badge: 'IMPROVEMENT',
    badgeColor: '#22c55e',
    questionTitle: 'CARVE STEPPED BENCHES',
    conclusionStrip: 'ANGLED STEPS = STABLE WALLS',
    conclusionColor: '#16a34a',
    guideStartFrame: 394,
    voGuideText:
      'So you carve giant stepped terraces called benches. Each step stabilizes the wall and catches falling rocks. Problem solved? Not quite.',
    callouts: [
      {
        id: 'stepped-benches',
        label: 'STEPPED BENCHES',
        sublabel: 'SPREAD ROCK WEIGHT',
        appearFrame: 422,
        hideFrame: 648,
        targetX: 255,
        targetY: 855,
        boxX: 262,
        boxY: 635,
        accentColor: '#22c55e',
      },
      {
        id: 'catch-ledge',
        label: 'CATCH LEDGE',
        sublabel: 'TRAPS FALLING ROCKS',
        appearFrame: 520,
        hideFrame: 648,
        targetX: 775,
        targetY: 1005,
        boxX: 826,
        boxY: 775,
        accentColor: '#38bdf8',
      },
    ],
  },
  {
    id: 'scene-4-new-problem',
    index: 3,
    startFrame: 660,
    endFrame: 990,
    hudStageLabel: 'STAGE 4 · CATCH',
    hudStatusText: 'RAMP TOO STEEP!',
    hudStatusColor: '#ef4444',
    hudMetricTop: 'LOAD: 400 TONS',
    hudMetricBottom: 'GRADE: 35%+',
    badge: 'PROBLEM #2',
    badgeColor: '#ef4444',
    questionTitle: 'STRAIGHT RAMP FAILS!',
    conclusionStrip: 'PAST 10% GRADE = OVERHEAT RISK',
    conclusionColor: '#ef4444',
    guideStartFrame: 664,
    voGuideText:
      'Now haul four hundred tons on a straight ramp. Past a ten-percent slope, climbing strains engines and descending can overheat brakes. You need a gentler climb.',
    callouts: [
      {
        id: 'payload-400t',
        label: '400-TON HAULER',
        sublabel: 'ENGINE STRAINING UP',
        appearFrame: 702,
        hideFrame: 978,
        targetX: 655,
        targetY: 985,
        boxX: 280,
        boxY: 1320,
        accentColor: '#facc15',
      },
      {
        id: 'brake-overheat',
        label: 'BRAKE OVERHEAT',
        sublabel: '>10% DOWNHILL DANGER',
        appearFrame: 778,
        hideFrame: 978,
        targetX: 390,
        targetY: 715,
        boxX: 795,
        boxY: 600,
        accentColor: '#ef4444',
      },
    ],
  },
  {
    id: 'scene-5-breakthrough',
    index: 4,
    startFrame: 990,
    endFrame: 1320,
    hudStageLabel: 'STAGE 5 · AHA!',
    hudStatusText: 'SPIRAL HAUL ROAD',
    hudStatusColor: '#38bdf8',
    hudMetricTop: 'LENGTH: ~5 KM',
    hudMetricBottom: 'GRADE: 9% SAFE',
    badge: 'BREAKTHROUGH',
    badgeColor: '#0284c7',
    questionTitle: 'STRETCH INTO A SPIRAL!',
    conclusionStrip: 'STRETCH DISTANCE = FLATTEN SLOPE',
    conclusionColor: '#0284c7',
    guideStartFrame: 994,
    voGuideText:
      'Instead of fighting the height, stretch the road sideways. Wrapping a spiral around the walls spreads the climb over kilometers, keeping the slope under ten percent.',
    callouts: [
      {
        id: 'spiral-path',
        label: 'CONTINUOUS SPIRAL',
        sublabel: 'KILOMETERS OF CLIMB',
        appearFrame: 1048,
        hideFrame: 1308,
        targetX: 335,
        targetY: 940,
        boxX: 266,
        boxY: 650,
        accentColor: '#38bdf8',
      },
      {
        id: 'gentle-grade',
        label: '8–10% GRADE',
        sublabel: 'SAFE FOR 400T TRUCKS',
        appearFrame: 1130,
        hideFrame: 1308,
        targetX: 795,
        targetY: 940,
        boxX: 814,
        boxY: 1360,
        accentColor: '#22c55e',
      },
    ],
  },
  {
    id: 'scene-6-road-safety',
    index: 5,
    startFrame: 1320,
    endFrame: 1560,
    hudStageLabel: 'STAGE 5 · DETAILS',
    hudStatusText: 'BERM + DRAINAGE',
    hudStatusColor: '#22c55e',
    hudMetricTop: 'CROSS-FALL: 2%',
    hudMetricBottom: 'NONSTOP LOOP',
    badge: 'ROAD SAFETY',
    badgeColor: '#0284c7',
    questionTitle: 'ENGINEERED FOR SAFETY',
    conclusionStrip: 'ROCK BERM + INWARD WATER DRAIN',
    conclusionColor: '#0284c7',
    guideStartFrame: 1324,
    voGuideText:
      'Trucks climb nonstop. See that outer ridge? A rock berm guards the edge, and an inward tilt drains water.',
    callouts: [
      {
        id: 'safety-berm',
        label: 'SAFETY BERM',
        sublabel: 'HALF-TIRE ROCK CURB',
        appearFrame: 1382,
        hideFrame: 1550,
        targetX: 112,
        targetY: 945,
        boxX: 274,
        boxY: 615,
        accentColor: '#f59e0b',
      },
      {
        id: 'inward-drain',
        label: '2% INWARD TILT',
        sublabel: 'DRAINS WATER SAFELY',
        appearFrame: 1445,
        hideFrame: 1550,
        targetX: 935,
        targetY: 1095,
        boxX: 798,
        boxY: 710,
        accentColor: '#38bdf8',
      },
    ],
  },
  {
    id: 'scene-7-result',
    index: 6,
    startFrame: 1560,
    endFrame: 1680,
    hudStageLabel: 'STAGE 6 · RESULT',
    hudStatusText: 'MINE OPERATIONAL',
    hudStatusColor: '#22c55e',
    hudMetricTop: 'DEPTH: 500M',
    hudMetricBottom: 'GRADE: 9% SAFE',
    badge: 'COMPLETE SYSTEM',
    badgeColor: '#22c55e',
    questionTitle: 'BENCHES + SPIRAL ROAD',
    conclusionStrip: 'STABLE WALLS • GENTLE CLIMB',
    conclusionColor: '#16a34a',
    guideStartFrame: 1564,
    voGuideText:
      'Benches stabilize the walls while the spiral flattens the climb.',
    callouts: [],
  },
  {
    id: 'scene-8-payoff',
    index: 7,
    startFrame: 1680,
    endFrame: 1800,
    hudStageLabel: 'STAGE 6 · COMPLETE',
    hudStatusText: 'GOLD MINE BUILT!',
    hudStatusColor: '#facc15',
    hudMetricTop: 'DEPTH: 500M',
    hudMetricBottom: '100% STABLE',
    guideStartFrame: 1684,
    voGuideText: "Congrats! You've successfully built an open-pit gold mine!",
    callouts: [],
  },
];
