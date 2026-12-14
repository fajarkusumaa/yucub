export const FPS = 30;
export const TOTAL_FRAMES = 1590; // 53.0 seconds @ 30fps (natural VO-synced pacing)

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
  readonly badge?: string;
  readonly badgeColor?: string;
  readonly questionTitle?: string;
  readonly conclusionStrip?: string;
  readonly guideStartFrame: number;
  readonly voGuideText: string;
  readonly callouts: readonly CalloutItem[];
};

export const SCENES: readonly SceneSpec[] = [
  {
    id: 'scene-1-hook',
    index: 0,
    startFrame: 0,
    endFrame: 150,
    guideStartFrame: 3,
    voGuideText:
      'How would you build a tunnel underneath the ocean? Well, why not just drop a giant concrete tube onto the seabed?',
    callouts: [],
  },
  {
    id: 'scene-2-problem-1',
    index: 1,
    startFrame: 150,
    endFrame: 385,
    badge: 'PROBLEM #1',
    badgeColor: '#ef4444',
    questionTitle: 'UNEVEN OCEAN FLOOR!',
    conclusionStrip: 'UNEVEN SEABED = CRACKS & FAILURE',
    guideStartFrame: 154,
    voGuideText:
      "Sounds simple, right? But there's a problem. The ocean floor is uneven, and dropping a massive concrete structure onto it could cause cracks or structural failure.",
    callouts: [
      {
        id: 'uneven-rocks',
        label: 'JAGGED SEABED',
        sublabel: 'UNEVEN RIDGE',
        appearFrame: 175,
        targetX: 350,
        targetY: 1320,
        boxX: 255,
        boxY: 1475,
        accentColor: '#f59e0b',
      },
      {
        id: 'cracks',
        label: 'STRUCTURAL CRACK!',
        sublabel: 'CONCRETE SNAPS',
        appearFrame: 224,
        targetX: 540,
        targetY: 1080,
        boxX: 745,
        boxY: 740,
        accentColor: '#ef4444',
      },
    ],
  },
  {
    id: 'scene-3-trench',
    index: 2,
    startFrame: 385,
    endFrame: 570,
    badge: 'STEP 1 · PREPARE PATH',
    badgeColor: '#0ea5e9',
    questionTitle: 'DIG A SEABED TRENCH',
    conclusionStrip: 'FLAT TRENCH = SAFE FOUNDATION',
    guideStartFrame: 389,
    voGuideText:
      'So engineers came up with a better idea. First, they dig a long trench across the seabed, creating a designated path for the tunnel.',
    callouts: [
      {
        id: 'dredger',
        label: 'DREDGER SHIP',
        sublabel: 'CUTS SEAFLOOR',
        appearFrame: 412,
        targetX: 605,
        targetY: 590,
        boxX: 810,
        boxY: 505,
        accentColor: '#facc15',
      },
      {
        id: 'trench-path',
        label: 'FLAT SEABED TRENCH',
        sublabel: 'GRAVEL BED PATH',
        appearFrame: 470,
        targetX: 485,
        targetY: 1345,
        boxX: 295,
        boxY: 1475,
        accentColor: '#38bdf8',
      },
    ],
  },
  {
    id: 'scene-4-problem-2',
    index: 3,
    startFrame: 570,
    endFrame: 748,
    badge: 'PROBLEM #2',
    badgeColor: '#ef4444',
    questionTitle: 'HOW TO KEEP WATER OUT?',
    conclusionStrip: 'OPEN ENDS = INSTANT SEAWATER FLOOD!',
    guideStartFrame: 574,
    voGuideText:
      "But now there's another challenge. How do you place a massive concrete tunnel underwater without filling it with seawater?",
    callouts: [
      {
        id: 'open-ends',
        label: 'OPEN TUBE ENDS',
        sublabel: 'UNSEALED CONCRETE',
        appearFrame: 594,
        targetX: 255,
        targetY: 1065,
        boxX: 270,
        boxY: 745,
        accentColor: '#f59e0b',
      },
      {
        id: 'flooding',
        label: 'SEAWATER RUSHES IN',
        sublabel: 'INTERIOR FLOODS',
        appearFrame: 646,
        targetX: 610,
        targetY: 1085,
        boxX: 765,
        boxY: 745,
        accentColor: '#38bdf8',
      },
    ],
  },
  {
    id: 'scene-5-breakthrough',
    index: 4,
    startFrame: 748,
    endFrame: 1040,
    badge: 'THE BREAKTHROUGH',
    badgeColor: '#22c55e',
    questionTitle: 'BUILD ON LAND, FLOAT & SINK!',
    conclusionStrip: 'SEALED ENDS = FLOATS, THEN SINKS DRY',
    guideStartFrame: 752,
    voGuideText:
      'Instead of building it underwater, engineers construct the tunnel sections on land. They seal both ends, float the sections into position, and carefully sink them into the prepared trench.',
    callouts: [
      {
        id: 'bulkheads',
        label: 'SEALED BULKHEADS',
        sublabel: 'BUILT ON LAND',
        appearFrame: 772,
        hideFrame: 874,
        targetX: 685,
        targetY: 735,
        boxX: 525,
        boxY: 515,
        accentColor: '#facc15',
      },
      {
        id: 'float-tow',
        label: 'FLOATS LIKE A BOAT',
        sublabel: 'TOWED INTO PLACE',
        appearFrame: 878,
        hideFrame: 952,
        targetX: 540,
        targetY: 825,
        boxX: 740,
        boxY: 610,
        accentColor: '#38bdf8',
      },
      {
        id: 'ballast-sink',
        label: 'CONTROLLED SINKING',
        sublabel: 'DROPS INTO TRENCH',
        appearFrame: 956,
        targetX: 540,
        targetY: 885,
        boxX: 745,
        boxY: 635,
        accentColor: '#22c55e',
      },
    ],
  },
  {
    id: 'scene-6-solution',
    index: 5,
    startFrame: 1040,
    endFrame: 1290,
    badge: 'FINAL SOLUTION',
    badgeColor: '#22c55e',
    questionTitle: 'LOCK JOINTS & OPEN TUNNEL!',
    conclusionStrip: 'SEPARATE TUBES → 1 CONTINUOUS TUNNEL',
    guideStartFrame: 1044,
    voGuideText:
      'Once in position, the sections are connected using watertight joints. Engineers then remove the temporary end barriers, and the separate sections become one continuous tunnel.',
    callouts: [
      {
        id: 'watertight-joint',
        label: 'WATERTIGHT JOINT',
        sublabel: 'RUBBER GASKET SEAL',
        appearFrame: 1068,
        targetX: 540,
        targetY: 1030,
        boxX: 540,
        boxY: 685,
        accentColor: '#22c55e',
      },
      {
        id: 'barriers-removed',
        label: 'BARRIERS REMOVED',
        sublabel: 'OPEN DRY HIGHWAY',
        appearFrame: 1148,
        targetX: 540,
        targetY: 1150,
        boxX: 295,
        boxY: 1455,
        accentColor: '#facc15',
      },
    ],
  },
  {
    id: 'scene-7-conclusion',
    index: 6,
    startFrame: 1290,
    endFrame: 1480,
    badge: 'FINAL CONCLUSION',
    badgeColor: '#0ea5e9',
    questionTitle: 'SAFE BENEATH THE OCEAN!',
    conclusionStrip: 'SEALED CONCRETE • SAFE UNDERWATER HIGHWAY',
    guideStartFrame: 1294,
    voGuideText:
      "And that's how engineers turn separate concrete sections into a sealed underwater tunnel, allowing vehicles to travel safely beneath the ocean.",
    callouts: [],
  },
  {
    id: 'scene-8-celebration',
    index: 7,
    startFrame: 1480,
    endFrame: 1590,
    guideStartFrame: 1484,
    voGuideText: "Congrats! You've successfully built an underwater tunnel!",
    callouts: [],
  },
];

export type HudReading = {
  readonly phaseLabel: string;
  readonly isAlert: boolean;
  readonly isSuccess: boolean;
  readonly depthMeters: string;
  readonly stepProgress: number; // 1..6
  readonly barRatio: number; // 0..1
};

export function getHudReading(frame: number): HudReading {
  if (frame < 150) {
    return {
      phaseLabel: 'IDEA #1',
      isAlert: false,
      isSuccess: false,
      depthMeters: '-12M',
      stepProgress: 1,
      barRatio: 0.16,
    };
  }
  if (frame < 385) {
    return {
      phaseLabel: 'CRACK ALERT',
      isAlert: true,
      isSuccess: false,
      depthMeters: '-35M',
      stepProgress: 2,
      barRatio: 0.32,
    };
  }
  if (frame < 570) {
    return {
      phaseLabel: 'DREDGING',
      isAlert: false,
      isSuccess: false,
      depthMeters: '-42M',
      stepProgress: 3,
      barRatio: 0.5,
    };
  }
  if (frame < 748) {
    return {
      phaseLabel: 'FLOOD RISK',
      isAlert: true,
      isSuccess: false,
      depthMeters: '-28M',
      stepProgress: 4,
      barRatio: 0.64,
    };
  }
  if (frame < 1040) {
    const sinkDepth =
      frame < 860
        ? '00M'
        : frame < 945
          ? '-04M'
          : `-${Math.round(4 + ((frame - 945) / 95) * 38)}M`;
    return {
      phaseLabel: frame < 860 ? 'ON LAND' : frame < 945 ? 'FLOATING' : 'SINKING',
      isAlert: false,
      isSuccess: true,
      depthMeters: sinkDepth,
      stepProgress: 5,
      barRatio: 0.82,
    };
  }
  if (frame < 1480) {
    return {
      phaseLabel: frame < 1290 ? 'CONNECTED!' : 'SEALED SAFE',
      isAlert: false,
      isSuccess: true,
      depthMeters: '-42M',
      stepProgress: 6,
      barRatio: 1.0,
    };
  }
  return {
    phaseLabel: 'COMPLETE!',
    isAlert: false,
    isSuccess: true,
    depthMeters: '-42M',
    stepProgress: 6,
    barRatio: 1.0,
  };
}
