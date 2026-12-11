// All page copy and demo data in one place, so Meg's team can review wording easily.

export type StageSlug =
  | "first-steps"
  | "pregnancy"
  | "desk"
  | "athletes"
  | "returning"
  | "active-aging"
  | "everyone";

export type MoveKey = "squat" | "lunge" | "hinge" | "reach" | "breath";

export interface LifeStage {
  slug: StageSlug;
  chip: string;
  title: string;
  gives: string;
  story: string;
  img: string;
  providerNote: boolean;
  calm?: boolean;
  routine: { move: MoveKey; name: string; cue: string; minutes: number }[];
  next: { label: string; href: string };
}

export const LIFE_STAGES: LifeStage[] = [
  {
    slug: "first-steps",
    chip: "Kids and schools",
    title: "First steps: kids and schools",
    gives:
      "A foundation of core, spine and breath before kids go from PE into athletics.",
    story:
      "Kids learn to read, write and count. Movement deserves the same daily practice. In school, Kora.X fits into classroom movement breaks and PE, a few minutes at a time.",
    img: "kids",
    providerNote: false,
    routine: [
      { move: "breath", name: "Balloon breath", cue: "Breathe in to fill the balloon, breathe out slowly.", minutes: 1 },
      { move: "squat", name: "Chair-height squat", cue: "Sit back like there is a chair behind you.", minutes: 2 },
      { move: "reach", name: "Long reach", cue: "Step back long and reach the bar forward.", minutes: 1 },
    ],
    next: { label: "Bring Kora.X to your school", href: "/#partner" },
  },
  {
    slug: "pregnancy",
    chip: "Pregnancy and postpartum",
    title: "Pregnancy and postpartum",
    gives: "A way to feel breath, spine and core working together again.",
    story:
      "Plain guidance, short sessions and a pace you choose. Every session starts with the breath and stays gentle. Check with your provider before you begin.",
    img: "pregnancy",
    providerNote: true,
    routine: [
      { move: "breath", name: "Breath reset", cue: "Slow breath in, longer breath out.", minutes: 2 },
      { move: "reach", name: "Gentle reach", cue: "A short step back, reach only as far as feels easy.", minutes: 2 },
      { move: "squat", name: "Supported squat", cue: "Small range, feet wide, move slowly.", minutes: 2 },
    ],
    next: { label: "See every life stage", href: "/#path" },
  },
  {
    slug: "desk",
    chip: "Desk workers",
    title: "Desk workers and busy adults",
    gives: "A reset for sitting, lifting and carrying.",
    story:
      "Short, easy routines between meetings. Five minutes is enough to stand up, breathe and move the way your body was built to move.",
    img: "desk",
    providerNote: false,
    routine: [
      { move: "reach", name: "Desk reset reach", cue: "Step back long, reach forward, ribs down.", minutes: 2 },
      { move: "hinge", name: "Lift-ready hinge", cue: "Hips back, back flat, bar close to the legs.", minutes: 2 },
      { move: "squat", name: "Stand-up squat", cue: "Sit back, then drive up through your heels.", minutes: 1 },
    ],
    next: { label: "See every life stage", href: "/#path" },
  },
  {
    slug: "athletes",
    chip: "Athletes",
    title: "Athletes and competitors",
    gives:
      "Form support when you are tired, in lunges, squats and deadlifts. It supports the barbell and does not replace it.",
    story:
      "Late in a session is when form slips. Kora.X gives you something to feel through the spine and core, so the pattern stays clean rep after rep.",
    img: "athletes",
    providerNote: false,
    routine: [
      { move: "squat", name: "Tempo squat", cue: "Three counts down, drive up.", minutes: 3 },
      { move: "lunge", name: "Deep lunge", cue: "Lower with control, rise through the front foot.", minutes: 3 },
      { move: "hinge", name: "Hinge pattern", cue: "Load the hips, keep the bar close.", minutes: 3 },
    ],
    next: { label: "See the four movements", href: "/#see-it" },
  },
  {
    slug: "returning",
    chip: "Returning to movement",
    title: "Injured and returning to movement",
    gives: "A way to feel breath, spine and core as a foundation under every movement.",
    story:
      "Careful, small and steady. Start with the breath, move in a range that feels easy, and talk to your provider about what is right for you.",
    img: "injured",
    providerNote: true,
    routine: [
      { move: "breath", name: "Foundation breath", cue: "Breathe in through the sides of your ribs.", minutes: 2 },
      { move: "reach", name: "Short reach", cue: "A small step back, arms long in front.", minutes: 2 },
      { move: "hinge", name: "Short hinge", cue: "A small hip hinge, slow and controlled.", minutes: 2 },
    ],
    next: { label: "See every life stage", href: "/#path" },
  },
  {
    slug: "active-aging",
    chip: "Active aging",
    title: "The elderly and active aging",
    gives: "Confidence in everyday movement, such as standing, carrying and getting up.",
    story:
      "Large text, simple steps and a calm pace. Start seated if you like. A family member can follow along with you.",
    img: "aging",
    providerNote: true,
    calm: true,
    routine: [
      { move: "breath", name: "Seated breath", cue: "Sit tall, breathe in slowly, breathe out longer.", minutes: 2 },
      { move: "reach", name: "Seated reach", cue: "Sit tall and reach the bar forward.", minutes: 2 },
      { move: "squat", name: "Sit to stand", cue: "From a chair, lean forward and stand up slowly.", minutes: 3 },
    ],
    next: { label: "See every life stage", href: "/#path" },
  },
  {
    slug: "everyone",
    chip: "Everyone in between",
    title: "Everyone in between",
    gives: "One tool at every level, and one clear path to start.",
    story:
      "Not sure where you fit? Start here. Four movement families, one tool, and a starter session that matches your time and comfort.",
    img: "everyone",
    providerNote: false,
    routine: [
      { move: "squat", name: "Squat", cue: "Sit back between your heels.", minutes: 2 },
      { move: "hinge", name: "Hinge", cue: "Hips back, back flat.", minutes: 2 },
      { move: "reach", name: "Reach", cue: "Long, open, switched on.", minutes: 2 },
    ],
    next: { label: "See every life stage", href: "/#path" },
  },
];

export const STAGE_BY_SLUG = Object.fromEntries(LIFE_STAGES.map((s) => [s.slug, s])) as Record<
  StageSlug,
  LifeStage
>;

// The signature scroll section. Cues follow what each clip actually shows.
export const MOVES = [
  {
    key: "squat",
    word: "Squat",
    line: "Steady all the way down.",
    cues: ["Stand tall, hands on the handles.", "Breathe in and sit back.", "Breathe out and drive up.", "Tall again, ribs down."],
  },
  {
    key: "lunge",
    word: "Lunge",
    line: "Strong through every step.",
    cues: ["Start low, bar out at shoulder height.", "Breathe out and rise through the front foot.", "Breathe in and lower with control.", "Bar steady the whole way."],
  },
  {
    key: "hinge",
    word: "Hinge",
    line: "Lift like you mean it.",
    cues: ["Start low, hips back.", "Breathe out and stand through your heels.", "Breathe in and hinge back down.", "Bar stays close to the legs."],
  },
  {
    key: "reach",
    word: "Reach",
    line: "Long, open, switched on.",
    cues: ["Long stance, arms reaching forward.", "Breathe in and step in tall.", "Breathe out and step back long.", "Spine long the whole way."],
  },
] as const;

export interface LibraryItem {
  id: string;
  title: string;
  kind: "Demo" | "Follow-along" | "Breath cue" | "Explainer" | "Setup";
  minutes: string;
  level: 1 | 2 | 3;
  move: MoveKey | "basics";
  area: string;
  stages: StageSlug[];
  needsTool: boolean;
  members: boolean;
  thumb: string;
  clip?: string;
  easier?: string;
  harder?: string;
}

export const LIBRARY: LibraryItem[] = [
  { id: "squat", title: "Squat with Kora.X", kind: "Demo", minutes: "0:45", level: 1, move: "squat", area: "Legs and hips", stages: ["everyone", "athletes", "desk", "first-steps"], needsTool: true, members: false, thumb: "lib-squat", clip: "squat", easier: "Sit to stand", harder: "Tempo squat" },
  { id: "lunge", title: "Deep lunge", kind: "Demo", minutes: "0:50", level: 2, move: "lunge", area: "Legs and hips", stages: ["athletes", "everyone"], needsTool: true, members: false, thumb: "lib-lunge", clip: "lunge", easier: "Split stance hold", harder: "Walking lunge" },
  { id: "hinge", title: "Hip hinge", kind: "Demo", minutes: "0:40", level: 1, move: "hinge", area: "Back and hips", stages: ["desk", "athletes", "everyone", "returning"], needsTool: true, members: false, thumb: "lib-hinge", clip: "hinge", easier: "Short hinge", harder: "Single-leg hinge" },
  { id: "reach", title: "Long reach", kind: "Demo", minutes: "0:35", level: 1, move: "reach", area: "Shoulders and spine", stages: ["desk", "active-aging", "everyone", "pregnancy"], needsTool: true, members: false, thumb: "lib-reach", clip: "reach", easier: "Seated reach", harder: "Reach into lunge" },
  { id: "flow", title: "Four-move flow", kind: "Follow-along", minutes: "6:00", level: 2, move: "hinge", area: "Full body", stages: ["everyone", "desk", "athletes"], needsTool: true, members: true, thumb: "lib-back" },
  { id: "breath", title: "Breath reset", kind: "Breath cue", minutes: "2:00", level: 1, move: "breath", area: "Breath and core", stages: ["pregnancy", "returning", "active-aging", "everyone", "first-steps"], needsTool: false, members: false, thumb: "lib-floor" },
  { id: "split", title: "Split squat hold", kind: "Follow-along", minutes: "8:00", level: 3, move: "lunge", area: "Legs and hips", stages: ["athletes"], needsTool: true, members: true, thumb: "lib-grip" },
  { id: "seated", title: "Seated spine and breath", kind: "Follow-along", minutes: "5:00", level: 1, move: "breath", area: "Spine", stages: ["active-aging", "returning", "desk"], needsTool: false, members: false, thumb: "lib-seated" },
  { id: "classroom", title: "Classroom movement break", kind: "Follow-along", minutes: "3:00", level: 1, move: "squat", area: "Full body", stages: ["first-steps"], needsTool: true, members: false, thumb: "lib-kids" },
  { id: "setup", title: "Setup and safety basics", kind: "Setup", minutes: "1:30", level: 1, move: "basics", area: "Full body", stages: ["everyone", "first-steps", "pregnancy", "desk", "athletes", "returning", "active-aging"], needsTool: true, members: false, thumb: "lib-bands" },
  { id: "why", title: "Why breath, spine and core", kind: "Explainer", minutes: "3:00", level: 1, move: "basics", area: "Breath and core", stages: ["everyone", "pregnancy", "returning", "active-aging", "desk"], needsTool: false, members: false, thumb: "lib-talk" },
];

// Main navigation, in page order. Labels follow the partner design.
export const NAV = [
  { href: "/#tool", label: "The Tool" },
  { href: "/#method", label: "The Method" },
  { href: "/#path", label: "Who It\u2019s For" },
  { href: "/#get-it", label: "Join the List" },
];

// The Kora.X Method in three steps. Each card plays Meg's clip for that step.
export const METHOD_STEPS = [
  {
    key: "start",
    title: "Getting Started",
    text: "Learn the basics and feel the connection.",
    img: "m-start",
    alt: "Meg holding Kora.X out in front by both handles",
    clip: "squat",
    poster: "squat",
  },
  {
    key: "moves",
    title: "Essential Movements",
    text: "Build a strong, connected foundation.",
    img: "m-moves",
    alt: "Meg in a deep lunge holding Kora.X",
    clip: "lunge",
    poster: "lunge",
  },
  {
    key: "flow",
    title: "Flow & Progress",
    text: "Put it together and keep building.",
    img: "m-flow",
    alt: "Meg in a long stance reaching Kora.X forward",
    clip: "reach",
    poster: "reach",
  },
] as const;

// "Find your movement path": six life stages, as in the partner design. Each card opens its page.
export const PATH_CARDS = [
  { slug: "first-steps", label: "Kids & Schools", img: "kids", focus: "38% 60%" },
  { slug: "pregnancy", label: "Pregnancy & Postpartum", img: "pregnancy", focus: "45% 30%" },
  { slug: "desk", label: "Everyday Movement", img: "desk", focus: "50% 40%" },
  { slug: "athletes", label: "Athletes & Competitors", img: "athletes", focus: "50% 45%" },
  { slug: "returning", label: "Returning to Movement", img: "injured", focus: "42% 40%" },
  { slug: "active-aging", label: "Active Aging", img: "aging-card", focus: "50% 40%" },
] as const;

// Footer columns, following the partner design. Every link goes somewhere real.
export const FOOTER_COLS = [
  {
    title: "The Tool",
    links: [
      { label: "Overview", href: "/#tool" },
      { label: "In Motion", href: "/#see-it" },
      { label: "Feel the Breath", href: "/#breathe" },
    ],
  },
  {
    title: "The Method",
    links: [
      { label: "Approach", href: "/#method" },
      { label: "A New Way to Move", href: "/#move-well" },
      { label: "Find Your Path", href: "/#path" },
    ],
  },
  {
    title: "Who It\u2019s For",
    links: [
      { label: "Kids & Schools", href: "/life/first-steps/" },
      { label: "Pregnancy & Postpartum", href: "/life/pregnancy/" },
      { label: "Athletes & Competitors", href: "/life/athletes/" },
      { label: "Active Aging", href: "/life/active-aging/" },
    ],
  },
  {
    title: "Get Started",
    links: [
      { label: "Join the Interest List", href: "/#get-it" },
      { label: "Partner With Kora.X", href: "/#partner" },
      { label: "Change With Meg", href: "https://changewithmeg.co/" },
    ],
  },
];

// Meg's real profiles, as linked from getkorax.com.
export const SOCIAL = [
  { key: "instagram", label: "Instagram", href: "https://www.instagram.com/changewithmeg" },
  { key: "youtube", label: "YouTube", href: "https://www.youtube.com/@changewithmegco" },
  { key: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@changewithmeg" },
  { key: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/megan-weatherman-a94b78344" },
] as const;
