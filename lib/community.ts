export const COMMUNITY_COPY = "We believe meaningful movement belongs in every community. From schools and coaches to clinics and organizations, let's create more opportunities to move, breathe and grow together.";
export const COMMUNITY_CYCLE = "MOVE TOGETHER ✳︎ GROW TOGETHER ✳︎\u00a0\u00a0";
export const COMMUNITY_NOTES: Record<string, string> = { movement: "with intention!", schools: "start young!", opportunities: "more possibilities!" };
export const COMMUNITY_UNDERLINES = new Set(["community.", "clinics", "together."]);
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
export function circularRibbon(width: number) {
  const overhang = Math.max(80, width * .16), half = width / 2 + overhang;
  const rise = clamp(width * .115, 60, 220), stroke = clamp(width * .068, 64, 120);
  const radius = (half * half + rise * rise) / (2 * rise), top = stroke * .65;
  const edge = top + rise, height = rise + stroke * 1.25;
  return { width, height, radius, centerX: width / 2, centerY: top + radius, rise, stroke, overhang, font: clamp(width * .048, 30, 92),
    d: `M${-overhang} ${edge} A${radius} ${radius} 0 0 1 ${width + overhang} ${edge}` };
}
