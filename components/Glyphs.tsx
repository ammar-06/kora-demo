"use client";

import type { CSSProperties, ReactNode } from "react";
import { useInView } from "@/components/Icons";

/**
 * Small line drawings in the same hand as the Spine, Core and Breath icons. Each one draws
 * itself in when it scrolls into view, then rests. Parts marked m-* move when the card,
 * button or field around them (a .g-host) is hovered or focused; lungs, sound and the loop
 * move on their own only while something is happening.
 */
export type GlyphName =
  | "school"
  | "heart"
  | "desk"
  | "lift"
  | "return"
  | "steps"
  | "sprout"
  | "blocks"
  | "climb"
  | "cap"
  | "whistle"
  | "clinic"
  | "group"
  | "lungs"
  | "sound"
  | "loop"
  | "mail"
  | "up"
  | "cue";

const at = (i: number) => ({ ["--i" as string]: i }) as CSSProperties;

/** A stroke that draws in, i-th in its drawing. */
function D({ d, i, className }: { d: string; i: number; className?: string }) {
  return <path className={className ? `draw ${className}` : "draw"} pathLength={1} d={d} style={at(i)} />;
}
function C({ cx, cy, r, i, className }: { cx: number; cy: number; r: number; i: number; className?: string }) {
  return <circle className={className ? `draw ${className}` : "draw"} pathLength={1} cx={cx} cy={cy} r={r} style={at(i)} />;
}
function R({ x, y, w, h, rx, i, className }: { x: number; y: number; w: number; h: number; rx: number; i: number; className?: string }) {
  return <rect className={className ? `draw ${className}` : "draw"} pathLength={1} x={x} y={y} width={w} height={h} rx={rx} style={at(i)} />;
}

const LOOP = "M12 12c-1.9-2.5-3.5-3.8-5.4-3.8a3.8 3.8 0 0 0 0 7.6c1.9 0 3.5-1.3 5.4-3.8s3.5-3.8 5.4-3.8a3.8 3.8 0 0 1 0 7.6c-1.9 0-3.5-1.3-5.4-3.8Z";

const PARTS: Record<GlyphName, ReactNode> = {
  // kids and schools: a schoolhouse, its roof lifts and its window glows
  school: (
    <>
      <D d="M3 10.5 12 4l9 6.5" i={0} className="m-lift" />
      <D d="M5.5 9v11h13V9" i={1} />
      <D d="M10 20v-4.2a2 2 0 0 1 4 0V20" i={2} />
      <C cx={12} cy={10.8} r={1.5} i={3} className="m-pulse" />
    </>
  ),
  // pregnancy and postpartum: a heart holding a smaller one
  heart: (
    <>
      <D d="M12 20.5s-7.5-4.6-7.5-10.4A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.8c0 5.8-7.5 10.4-7.5 10.4Z" i={0} className="m-beat" />
      <path
        className="pop m-pulse"
        d="M12 15.6s-2.6-1.6-2.6-3.6a1.5 1.5 0 0 1 2.6-1 1.5 1.5 0 0 1 2.6 1c0 2-2.6 3.6-2.6 3.6Z"
        fill="currentColor"
        stroke="none"
        style={at(1)}
      />
    </>
  ),
  // everyday movement: a laptop and an arrow that says stand up
  desk: (
    <>
      <D d="M5.5 6.5h13A1.5 1.5 0 0 1 20 8v8.5H4V8a1.5 1.5 0 0 1 1.5-1.5Z" i={0} />
      <D d="M2.5 19.5h19" i={1} />
      <D d="M12 14V9.5m-2.2 2.2L12 9.5l2.2 2.2" i={2} className="m-lift" />
    </>
  ),
  // athletes: a dumbbell that lifts
  lift: (
    <g className="m-lift">
      <D d="M7.5 12h9" i={0} />
      <D d="M5 8.5v7M7.5 7v10" i={1} />
      <D d="M16.5 7v10M19 8.5v7" i={2} />
    </g>
  ),
  // returning to movement: a turn back round
  return: (
    <g className="m-spin">
      <D d="M20 12a8 8 0 1 1-8-8c2.24 0 4.38.89 5.99 2.44L20 8.5" i={0} />
      <D d="M20 3.5v5h-5" i={1} />
    </g>
  ),
  // active aging: one step, then the next
  steps: (
    <>
      <g className="m-step" style={at(0)}>
        <D d="M8 3.5c1.7 0 2.6 2 2.6 4.4S9.6 12.1 8 12.1 5.4 10.3 5.4 7.9 6.3 3.5 8 3.5Z" i={0} />
        <D d="M6.5 14.2h3v1.4a1.5 1.5 0 0 1-3 0Z" i={1} />
      </g>
      <g className="m-step" style={at(1)}>
        <D d="M16 7.5c1.7 0 2.6 2 2.6 4.4s-1 4.2-2.6 4.2-2.6-1.8-2.6-4.2.9-4.4 2.6-4.4Z" i={2} />
        <D d="M14.5 18.2h3v1.4a1.5 1.5 0 0 1-3 0Z" i={3} />
      </g>
    </>
  ),
  // getting started: a sprout opening its leaves
  sprout: (
    <>
      <D d="M7 20.5h10" i={0} />
      <D d="M12 20.5V11" i={1} />
      <D d="M12 13.5C8 13.5 5.5 11.2 5.5 7.5c4 0 6.5 2.3 6.5 6Z" i={2} className="m-leaf-l" />
      <D d="M12 11c0-3.7 2.5-6 6.5-6 0 3.7-2.5 6-6.5 6Z" i={3} className="m-leaf-r" />
    </>
  ),
  // essential movements: a foundation, block on block
  blocks: (
    <>
      <R x={3.5} y={15} w={17} h={5.5} rx={1.5} i={0} />
      <R x={6} y={9.2} w={12} h={5.3} rx={1.5} i={1} />
      <R x={8.5} y={3.4} w={7} h={5.3} rx={1.5} i={2} className="m-lift" />
    </>
  ),
  // flow and progress: steps up to a flag
  climb: (
    <>
      <D d="M3 20.5h4.5V16H12v-4.5h4.5V7H21" i={0} />
      <D d="M19 7V2.5" i={1} />
      <D d="M19 2.5l3.2 1.3L19 5.1" i={2} className="m-flag" />
    </>
  ),
  // schools: a cap with a swinging tassel
  cap: (
    <>
      <D d="M2 9.5 12 5l10 4.5-10 4.5Z" i={0} />
      <D d="M6 11.3v4.2c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.2" i={1} />
      <D d="M22 9.5V15" i={2} className="m-swing" />
    </>
  ),
  // coaches: a whistle and its call
  whistle: (
    <>
      <D d="M14 13.5a5 5 0 1 1-5-5h12.5V12H14Z" i={0} />
      <C cx={9} cy={13.5} r={1.6} i={1} className="m-pulse" />
      <D d="M15.5 5.5 16.5 3M19 5.5l1.5-2M12.5 5l-.6-2.4" i={2} className="m-ping" />
    </>
  ),
  // clinics: a plus in a rounded square
  clinic: (
    <>
      <R x={3.5} y={3.5} w={17} h={17} rx={4.5} i={0} />
      <D d="M12 8.2v7.6M8.2 12h7.6" i={1} className="m-pulse" />
    </>
  ),
  // organizations: three people together
  group: (
    <>
      <C cx={12} cy={7.5} r={2.8} i={0} className="m-bob" />
      <D d="M6.8 19.5a5.2 5.2 0 0 1 10.4 0" i={1} />
      <C cx={5.2} cy={9.8} r={2} i={2} className="m-bob m-bob--late" />
      <C cx={18.8} cy={9.8} r={2} i={2} className="m-bob m-bob--late" />
      <D d="M1.8 18.5a3.4 3.4 0 0 1 4.6-3.2M22.2 18.5a3.4 3.4 0 0 0-4.6-3.2" i={3} />
    </>
  ),
  // the breath guide: lungs that fill and empty with it
  lungs: (
    <>
      <D d="M12 3.5v6.5" i={0} />
      <g className="g-lungs">
        <D d="M12 10c-.9 1.3-2 2-3.2 2.3M12 10c.9 1.3 2 2 3.2 2.3" i={1} />
        <D d="M9.3 7.2C6.3 7.6 4 11.4 4 16.3 4 18.6 5.1 20 6.9 20c2.2 0 3.3-1.6 3.3-3.8V8.3c0-.7-.4-1.2-.9-1.1Z" i={2} />
        <D d="M14.7 7.2c3 .4 5.3 4.2 5.3 9.1 0 2.3-1.1 3.7-2.9 3.7-2.2 0-3.3-1.6-3.3-3.8V8.3c0-.7.4-1.2.9-1.1Z" i={2} />
      </g>
    </>
  ),
  // breath sound: a speaker, with waves when it is on and a cross when it is off
  sound: (
    <>
      <D d="M3.5 9.5h3.3l4.7-4v13l-4.7-4H3.5Z" i={0} />
      <path className="g-w" d="M15 9.2a4 4 0 0 1 0 5.6" style={at(0)} />
      <path className="g-w" d="M17.8 6.6a7.6 7.6 0 0 1 0 10.8" style={at(1)} />
      <path className="g-x" d="M15.5 10l4 4M19.5 10l-4 4" />
    </>
  ),
  // stay in the loop: a light travels round and round
  loop: (
    <>
      <D d={LOOP} i={0} className="g-loop" />
      <path className="g-trace" pathLength={1} d={LOOP} />
    </>
  ),
  // the email field: the flap opens while you type
  mail: (
    <>
      <R x={3} y={5} w={18} h={14} rx={2.5} i={0} />
      <D d="m4 7.5 8 6 8-6" i={1} className="g-flap" />
    </>
  ),
  // back to top
  up: (
    <>
      <C cx={12} cy={12} r={9.5} i={0} />
      <D d="M12 16.5V7.8m-3.7 3.7L12 7.8l3.7 3.7" i={1} className="m-lift" />
    </>
  ),
  // each movement cue: an arrow that draws in as the cue changes
  cue: <D d="M9 6.5l5.5 5.5L9 17.5" i={0} />,
};

export function Glyph({
  name,
  delay = 0,
  on,
  className,
}: {
  name: GlyphName;
  /** seconds to wait before drawing, to stagger a row */
  delay?: number;
  /** for lungs, sound and the like: the thing it stands for is happening */
  on?: boolean;
  className?: string;
}) {
  // draw as soon as any of it shows: some sit right at the foot of the page
  const [ref, inView] = useInView<SVGSVGElement>("0px");
  const cls = ["glyph", `glyph--${name}`, inView && "is-in", on && "is-on", className].filter(Boolean).join(" ");
  return (
    <svg
      ref={ref}
      className={cls}
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{ ["--d" as string]: `${delay}s` }}
    >
      {PARTS[name]}
    </svg>
  );
}

/* ---------- the navbar: an icon that opens beside each link, and letters that roll ---------- */

export type NavIconName = "tool" | "method" | "people" | "join";

const NAV_PARTS: Record<NavIconName, ReactNode> = {
  // the tool: its bar tilts and its two bands slide in
  tool: (
    <g className="n-bar">
      <rect x={2.5} y={9.25} width={19} height={5.5} rx={2.75} />
      <path className="n-band" d="M8.2 9.6v4.8" style={at(0)} />
      <path className="n-band" d="M15.8 9.6v4.8" style={at(1)} />
    </g>
  ),
  // the method: three steps rise, one after another
  method: (
    <>
      <path className="n-ly" d="M5 19.5V15" style={at(0)} />
      <path className="n-ly" d="M12 19.5v-9" style={at(1)} />
      <path className="n-ly" d="M19 19.5v-14" style={at(2)} />
    </>
  ),
  // who it is for: a person draws in and nods
  people: (
    <>
      <circle className="n-head" cx={12} cy={8} r={3.6} />
      <path className="n-body" pathLength={1} d="M5 20.5a7 7 0 0 1 14 0" />
    </>
  ),
  // join the list: the list gains a plus
  join: (
    <>
      <path d="M4 6.5h11M4 11.5h11M4 16.5h6" />
      <path className="n-plus" d="M17.5 13.5v7M14 17h7" />
    </>
  ),
};

export function NavIcon({ name }: { name: NavIconName }) {
  return (
    <svg
      className={`nico nico--${name}`}
      viewBox="0 0 24 24"
      width={18}
      height={18}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {NAV_PARTS[name]}
    </svg>
  );
}

/** A label whose letters roll up one after another to show an orange copy. Screen readers get the plain words. */
export function Roll({ text }: { text: string }) {
  return (
    <>
      <span className="roll" aria-hidden="true">
        {[...text].map((ch, i) => (
          <span key={i} className="roll__l" style={at(i)}>
            {ch}
          </span>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}
