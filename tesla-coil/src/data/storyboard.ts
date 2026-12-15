export type StoryboardScene = {
  readonly id: string;
  readonly index: number;
  readonly beatLabel: string;
  readonly title: string;
  readonly timeRange: string;
  readonly startFrame: number;
  readonly durationInFrames: number;
  readonly imagePath: string;
  readonly accentColor: string;
  readonly motionProfile:
    | 'hook-energy'
    | 'hard-brake'
    | 'problem-pull'
    | 'upward-boost'
    | 'emi-glitch'
    | 'breakthrough-calm'
    | 'macro-push'
    | 'speed-ramp'
    | 'payoff-loop';
};

export const FPS = 30;
export const TOTAL_DURATION_FRAMES = 1020; // 34 seconds @ 30 fps

export const STORYBOARD_SCENES: readonly StoryboardScene[] = [
  {
    id: 'scene-01-hook',
    index: 1,
    beatLabel: 'Beat 1A: Hook',
    title: "What If Tesla's Coil Worked Today?",
    timeRange: '00:00–00:02',
    startFrame: 0,
    durationInFrames: 60,
    imagePath: 'storyboard/scene_01_hook.jpg',
    accentColor: '#FACC15',
    motionProfile: 'hook-energy',
  },
  {
    id: 'scene-02-idea',
    index: 2,
    beatLabel: 'Beat 1B: Idea',
    title: '1. The Idea // Wireless Grid',
    timeRange: '00:02–00:05',
    startFrame: 60,
    durationInFrames: 90,
    imagePath: 'storyboard/scene_02_idea.jpg',
    accentColor: '#FACC15',
    motionProfile: 'hard-brake',
  },
  {
    id: 'scene-03-problem',
    index: 3,
    beatLabel: 'Beat 2: Problem',
    title: '2. The Problem // 99% Lost',
    timeRange: '00:05–00:10',
    startFrame: 150,
    durationInFrames: 150,
    imagePath: 'storyboard/scene_03_problem.jpg',
    accentColor: '#EF4437',
    motionProfile: 'problem-pull',
  },
  {
    id: 'scene-04-improvement',
    index: 4,
    beatLabel: 'Beat 3: Improvement',
    title: '3. Improvement // Resonant Boost',
    timeRange: '00:10–00:15',
    startFrame: 300,
    durationInFrames: 150,
    imagePath: 'storyboard/scene_04_improvement.jpg',
    accentColor: '#FACC15',
    motionProfile: 'upward-boost',
  },
  {
    id: 'scene-05-new-problem',
    index: 5,
    beatLabel: 'Beat 4: New Problem',
    title: '4. New Problem // Tech Fries',
    timeRange: '00:15–00:20',
    startFrame: 450,
    durationInFrames: 150,
    imagePath: 'storyboard/scene_05_new_problem.jpg',
    accentColor: '#EF4437',
    motionProfile: 'emi-glitch',
  },
  {
    id: 'scene-06-breakthrough',
    index: 6,
    beatLabel: 'Beat 5A: Breakthrough',
    title: '5. Breakthrough // Shrink It',
    timeRange: '00:20–00:24',
    startFrame: 600,
    durationInFrames: 120,
    imagePath: 'storyboard/scene_06_breakthrough.jpg',
    accentColor: '#38BDF8',
    motionProfile: 'breakthrough-calm',
  },
  {
    id: 'scene-07-macro-link',
    index: 7,
    beatLabel: 'Beat 5B: Macro Detail',
    title: 'Macro Close-Up // Magnetic Link',
    timeRange: '00:24–00:26',
    startFrame: 720,
    durationInFrames: 60,
    imagePath: 'storyboard/scene_07_macro_link.jpg',
    accentColor: '#38BDF8',
    motionProfile: 'macro-push',
  },
  {
    id: 'scene-08-all-together',
    index: 8,
    beatLabel: 'Beat 6A: All Together',
    title: '6. The Result // All Together',
    timeRange: '00:26–00:30',
    startFrame: 780,
    durationInFrames: 120,
    imagePath: 'storyboard/scene_08_all_together.jpg',
    accentColor: '#FACC15',
    motionProfile: 'speed-ramp',
  },
  {
    id: 'scene-09-payoff-loop',
    index: 9,
    beatLabel: 'Beat 6B: Payoff & Loop',
    title: '12 Million Volts // Real Physics',
    timeRange: '00:30–00:34',
    startFrame: 900,
    durationInFrames: 120,
    imagePath: 'storyboard/scene_09_payoff_loop.jpg',
    accentColor: '#FACC15',
    motionProfile: 'payoff-loop',
  },
];

export const RAMP_SPEED_STEPS = [
  '64X SLOW',
  '32X SLOW',
  '16X SLOW',
  '8X SLOW',
  '4X SLOW',
  '2X SLOW',
] as const;
