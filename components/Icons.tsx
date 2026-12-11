"use client";

import { useEffect, useRef, useState } from "react";

/**
 * True once the element has scrolled into view. Drawings play once and then rest,
 * so the page never feels busy.
 */
export function useInView<T extends Element>(rootMargin = "0px 0px -12% 0px") {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, inView]);
  return [ref, inView] as const;
}


const svg = {
  xmlns: "http://www.w3.org/2000/svg",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export function Arrow({ className = "ico-arrow" }: { className?: string }) {
  return (
    <svg {...svg} className={className} viewBox="0 0 24 24" strokeWidth={2.2} width={18} height={18}>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

/* ---------- Spine, Core, Breath: line icons that draw on, then move gently ---------- */

// Six vertebrae on a gentle S-curve, bottom to top.
const VERTEBRAE = [
  { x: 22.6, y: 40.5, r: -8 },
  { x: 21.4, y: 34.5, r: -4 },
  { x: 22.4, y: 28.5, r: 6 },
  { x: 25.2, y: 22.5, r: 10 },
  { x: 26.8, y: 16.5, r: 4 },
  { x: 25.8, y: 10.5, r: -6 },
];

export function SpineIcon() {
  return (
    <svg {...svg} className="ico ico--spine" viewBox="0 0 48 48" width={48} height={48} strokeWidth={2}>
      <path className="draw" pathLength={1} d="M23 45c-3-5-2-9 0-14s4-9 4-14-1-8-2-12" />
      {VERTEBRAE.map((v, i) => (
        <g key={i} className="ico__v" style={{ ["--i" as string]: i }}>
          <line
            x1={v.x - 5.5}
            y1={v.y}
            x2={v.x + 5.5}
            y2={v.y}
            strokeWidth={3.4}
            transform={`rotate(${v.r} ${v.x} ${v.y})`}
          />
        </g>
      ))}
    </svg>
  );
}

export function CoreIcon() {
  return (
    <svg {...svg} className="ico ico--core" viewBox="0 0 48 48" width={48} height={48} strokeWidth={2.2}>
      <g className="ico__layer" style={{ ["--i" as string]: 2 }}>
        <path className="draw" pathLength={1} d="M8 31.5 24 39l16-7.5" />
      </g>
      <g className="ico__layer" style={{ ["--i" as string]: 1 }}>
        <path className="draw" pathLength={1} d="M8 24.5 24 32l16-7.5" />
      </g>
      <g className="ico__layer ico__layer--top" style={{ ["--i" as string]: 0 }}>
        <path className="draw" pathLength={1} d="M24 10 40 17.5 24 25 8 17.5Z" />
      </g>
    </svg>
  );
}

export function BreathIcon() {
  return (
    <svg {...svg} className="ico ico--breath" viewBox="0 0 48 48" width={48} height={48} strokeWidth={2.2}>
      <g className="ico__flow" style={{ ["--i" as string]: 0 }}>
        <path className="draw" pathLength={1} d="M5 17h22a4.5 4.5 0 1 0-4.5-4.5" />
      </g>
      <g className="ico__flow" style={{ ["--i" as string]: 1 }}>
        <path className="draw" pathLength={1} d="M5 25h32a5 5 0 1 1-5 5" />
      </g>
      <g className="ico__flow" style={{ ["--i" as string]: 2 }}>
        <path className="draw" pathLength={1} d="M5 33h15a4 4 0 1 1-4 4" />
      </g>
    </svg>
  );
}

/* ---------- small interface icons ---------- */

export function PlayIcon() {
  return (
    <svg className="play" viewBox="0 0 64 64" width={64} height={64} aria-hidden="true" focusable="false">
      <circle className="play__pulse" cx="32" cy="32" r="24" />
      <circle className="play__disc" cx="32" cy="32" r="24" />
      <circle className="play__ring" cx="32" cy="32" r="24" />
      <path className="play__tri" d="M27.5 22.5v19l15-9.5z" />
    </svg>
  );
}

/** The thin outlined play button of the partner design, for light backgrounds. */
export function PlayLine() {
  return (
    <svg className="playline" viewBox="0 0 48 48" width={48} height={48} aria-hidden="true" focusable="false">
      <circle className="playline__pulse" cx="24" cy="24" r="21" />
      <circle className="playline__ring" cx="24" cy="24" r="21" />
      <path className="playline__tri" d="M20 15.5v17l13.5-8.5z" />
    </svg>
  );
}

export function MailIcon() {
  return (
    <svg {...svg} className="ico-mail" viewBox="0 0 24 24" width={20} height={20} strokeWidth={1.9}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7.5 8 6 8-6" />
    </svg>
  );
}

export function CheckIcon({ className = "ico-check" }: { className?: string }) {
  return (
    <svg {...svg} className={className} viewBox="0 0 24 24" width={20} height={20} strokeWidth={2.6}>
      <path className="draw" pathLength={1} d="M5 12.5 9.5 17 19 7.5" />
    </svg>
  );
}

/** Five bars that move with the breath sound when it is on. */
export function WaveIcon({ on }: { on: boolean }) {
  return (
    <svg className={`wave${on ? " is-on" : ""}`} viewBox="0 0 24 24" width={22} height={22} aria-hidden="true" focusable="false">
      {[3, 7.5, 12, 16.5, 21].map((x, i) => (
        <line key={x} x1={x} y1="6" x2={x} y2="18" style={{ ["--i" as string]: i }} />
      ))}
    </svg>
  );
}

/* ---------- social ---------- */

export function SocialIcon({ name }: { name: "instagram" | "youtube" | "tiktok" | "linkedin" }) {
  if (name === "instagram")
    return (
      <svg {...svg} viewBox="0 0 24 24" width={24} height={24} strokeWidth={1.9}>
        <rect x="3" y="3" width="18" height="18" rx="5.2" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.4" cy="6.6" r="1.15" fill="currentColor" stroke="none" />
      </svg>
    );
  if (name === "youtube")
    return (
      <svg viewBox="0 0 24 24" width={26} height={26} aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.8A27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8ZM10 15.1V8.9l5.3 3.1Z"
          fillRule="evenodd"
        />
      </svg>
    );
  if (name === "tiktok")
    return (
      <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M16.7 2.5c.35 2.4 1.85 3.9 4.3 4.05v3.15a7.6 7.6 0 0 1-4.25-1.3v6.2a5.85 5.85 0 1 1-5.85-5.85c.33 0 .64.03.95.08v3.25a2.7 2.7 0 1 0 1.75 2.52V2.5h3.1Z"
        />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" width={23} height={23} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M5.1 3.2a2.05 2.05 0 1 1 0 4.1 2.05 2.05 0 0 1 0-4.1ZM3.35 9h3.5v11.8h-3.5V9Zm5.7 0h3.35v1.62h.05c.47-.88 1.61-1.82 3.32-1.82 3.55 0 4.2 2.34 4.2 5.38v6.62h-3.5v-5.87c0-1.4-.03-3.2-1.95-3.2-1.95 0-2.25 1.52-2.25 3.1v5.97h-3.22V9Z"
      />
    </svg>
  );
}
