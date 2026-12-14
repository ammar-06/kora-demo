export const COMMUNITY_COPY = "We believe meaningful movement belongs in every community. From schools and coaches to clinics and organizations, let's create more opportunities to move, breathe and grow together.";
export const COMMUNITY_CYCLE = "MOVE TOGETHER ✳︎ GROW TOGETHER ✳︎\u00a0\u00a0";
export const COMMUNITY_NOTES: Record<string, string> = { movement: "with intention!", schools: "start young!", opportunities: "more possibilities!" };
export const COMMUNITY_UNDERLINES = new Set(["community.", "clinics", "together."]);
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
export function circularRibbon(width: number) {
  // A broad asymmetric arch: lower left entry, a shallow crest toward the
  // right, then a higher exit. A stroked cubic keeps uniform ribbon thickness.
  const overhang = Math.max(64, width * .12), stroke = clamp(width * .068, 64, 120);
  const rise = clamp(width * .12, 56, 220), top = stroke * .62;
  const height = rise + stroke * 1.18;
  return { width, height, rise, stroke, overhang, font: clamp(width * .048, 30, 92),
    d: `M${-overhang} ${top + rise} C${width * .27} ${top + rise * .08} ${width * .62} ${top - rise * .16} ${width + overhang} ${top + rise * .14}` };
}
