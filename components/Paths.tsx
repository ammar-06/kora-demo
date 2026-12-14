"use client";

import { useRef } from "react";
import { PATH_CARDS } from "@/lib/content";
import { useChosenStage } from "@/lib/store";
import { gsap, getLenis, ScrollTrigger, useGSAP } from "@/lib/motion";
import styles from "./Paths.module.css";

// Static server-rendered paths remain available without JS. Enhanced curves use
// the real chapter/illustration coordinates, not a scaled poster composition.
const DESKTOP_PATH = journeyCurve([{ x: 960, y: 1080 }, { x: 360, y: 1380 }, { x: 240, y: 1920 }, { x: 960, y: 2220 }, { x: 360, y: 2760 }, { x: 960, y: 3060 }], 1440, 4000, 774, true);
const MOBILE_PATH = journeyCurve([{ x: 76, y: 800 }, { x: 90, y: 1180 }, { x: 76, y: 1560 }, { x: 90, y: 1940 }, { x: 76, y: 2320 }, { x: 90, y: 2700 }], 390, 3300, 600, false);

type Slug = (typeof PATH_CARDS)[number]["slug"];
// Factual preview captions. The reference's benefit claims await Meg's approval.
const STOPS: Record<Slug, { lines: string[]; caption: string; art: string }> = {
  "first-steps": { lines: ["Kids &", "Schools"], caption: "Explore movement early.", art: "backpack" },
  pregnancy: { lines: ["Pregnancy &", "Postpartum"], caption: "Movement through change.", art: "maternity" },
  desk: { lines: ["Everyday", "Movement"], caption: "Movement for daily life.", art: "laptop" },
  athletes: { lines: ["Athletes &", "Competitors"], caption: "Explore training movements.", art: "shoe" },
  returning: { lines: ["Returning", "to Movement"], caption: "Return at your own pace.", art: "bandages" },
  "active-aging": { lines: ["Active", "Aging"], caption: "Movement at every age.", art: "aging" },
};

type Point = { x: number; y: number };

function journeyCurve(points: Point[], width: number, height: number, introBottom: number, desktop: boolean, checkpoint?: (index: number, prefix: string) => void) {
  let last: Point = { x: width - Math.max(26, width * .02), y: 26 };
  let control: Point | undefined;
  const pair = (p: Point) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
  let d = `M${pair(last)}`;
  // Align each outgoing tangent to the preceding incoming tangent while keeping
  // its intended reach: continuous joins, including the intentional entry loop.
  const cubic = (a: Point, b: Point, end: Point) => {
    if (control) {
      const ux = last.x - control.x, uy = last.y - control.y;
      const scale = Math.hypot(a.x - last.x, a.y - last.y) / (Math.hypot(ux, uy) || 1);
      a = { x: last.x + ux * scale, y: last.y + uy * scale };
    }
    d += ` C${pair(a)} ${pair(b)} ${pair(end)}`;
    last = end; control = b;
  };
  if (desktop) {
    const b = introBottom;
    cubic({ x: width * .92, y: 8 }, { x: width * .73, y: b * .20 }, { x: width * .78, y: b * .55 });
    cubic({ x: width * .83, y: b * .93 }, { x: width * 1.01, y: b * .78 }, { x: width * .94, y: b * .40 });
    cubic({ x: width * .87, y: b * .08 }, { x: width * .77, y: b * .46 }, { x: width * .76, y: b - 6 });
  } else {
    const cx = width * .88, cy = 100, r = width * .085, k = r * .55228475;
    cubic({ x: width * .95, y: 20 }, { x: cx - r, y: cy - r }, { x: cx - r, y: cy });
    cubic({ x: cx - r, y: cy + k }, { x: cx - k, y: cy + r }, { x: cx, y: cy + r });
    cubic({ x: cx + k, y: cy + r }, { x: cx + r, y: cy + k }, { x: cx + r, y: cy });
    cubic({ x: cx + r, y: cy - k }, { x: cx + k, y: cy - r }, { x: cx, y: cy - r });
    cubic({ x: cx - k, y: cy - r }, { x: cx - r, y: cy - k }, { x: cx - r, y: cy });
    cubic({ x: cx - r, y: cy + 70 }, { x: width * .98, y: introBottom - 80 }, { x: width * .84, y: introBottom - 6 });
  }
  checkpoint?.(-1, d);
  const first = points[0];
  cubic({ x: width * .70, y: introBottom + 50 }, { x: first.x + (desktop ? 0 : width * .08), y: first.y - 70 }, first);
  checkpoint?.(0, d);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], reach = Math.max(80, (b.y - a.y) * .4);
    if (desktop && i === 2) {
      // A wide rounded return around Everyday Movement breaks the repeated
      // left/right wave while retaining the measured illustration checkpoints.
      const turn = { x: width * .1, y: b.y + 70 };
      cubic({ x: a.x - width * .16, y: a.y + reach }, { x: width * .017, y: turn.y }, turn);
      cubic({ x: turn.x + 60, y: turn.y }, { x: b.x - 30, y: b.y + 40 }, b);
      checkpoint?.(i, d);
      continue;
    }
    if (desktop) {
      const span = Math.hypot(b.x - a.x, b.y - a.y) * .4;
      const incoming = i === 1 ? { x: b.x + span, y: b.y - span * .4 }
        : i === 3 ? { x: b.x + span * .55, y: b.y - span * .6 }
        : i === 4 ? { x: b.x + span * .6, y: b.y - span * .7 }
        : { x: b.x - span, y: b.y - span * .2 };
      cubic({ x: a.x + span, y: a.y + span * .2 }, incoming, b);
      checkpoint?.(i, d);
      continue;
    }
    const lean = desktop ? 0 : (i % 2 ? 24 : -24);
    cubic({ x: a.x + lean, y: a.y + reach }, { x: b.x + lean, y: b.y - reach }, b);
    checkpoint?.(i, d);
  }
  const endY = height - Math.max(48, Math.min(96, (height - last.y) * .2));
  cubic({ x: last.x, y: last.y + 180 }, { x: width * .48, y: endY }, { x: Math.max(26, width * .02), y: endY });
  return d;
}

export default function Paths() {
  const chosen = useChosenStage();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const anchorHandled = useRef(false);

  useGSAP(() => {
    const section = sectionRef.current!, canvas = canvasRef.current!;
    const media = gsap.matchMedia();
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false, anchorFrame = 0;
    const cancelAnchor = () => { anchorHandled.current = true; };
    // React/GSAP scenes earlier on the page also rebuild on a preference change.
    // Reflect the live browser preference immediately, including while their
    // refresh/resize callbacks are still settling.
    const reflectMotionPreference = () => {
      section.dataset.motion = motionPreference.matches ? "static" : "scrub";
      const trigger = ScrollTrigger.getById("movement-path");
      if (motionPreference.matches) {
        trigger?.getTween()?.kill();
        trigger?.disable(false);
        trigger?.animation?.progress(1);
        gsap.killTweensOf(section.querySelectorAll("[data-art],h3,[data-caption]"));
        gsap.set(section.querySelectorAll("[data-art],h3,[data-caption]"), { clearProps: "opacity,transform" });
      } else trigger?.enable();
    };
    motionPreference.addEventListener("change", reflectMotionPreference);
    // Earlier scroll scenes add pin spacing during hydration. Reconcile this
    // section's initial hash only after layout settles; never override user input.
    const alignInitialHash = () => {
      if (disposed || anchorHandled.current || location.hash !== "#path") return;
      anchorHandled.current = true;
      ScrollTrigger.refresh();
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr")) || 76;
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const y = ScrollTrigger.getById("movement-path")?.start ?? section.getBoundingClientRect().top + window.scrollY - header - margin;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo({ top: y, behavior: "instant" });
      ScrollTrigger.update();
    };
    window.addEventListener("wheel", cancelAnchor, { passive: true });
    window.addEventListener("touchstart", cancelAnchor, { passive: true });
    window.addEventListener("pointerdown", cancelAnchor, { passive: true });
    window.addEventListener("keydown", cancelAnchor);
    document.fonts.ready.then(() => {
      if (!disposed) anchorFrame = requestAnimationFrame(() => { anchorFrame = requestAnimationFrame(alignInitialHash); });
    });
    media.add({ desktop: "(min-width: 1024px)", mobile: "(max-width: 1023px)", reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
      const { desktop } = context.conditions!;
      let timeline: gsap.core.Timeline | undefined;
      let raf = 0, disposed = false;
      const stops = Array.from(canvas.querySelectorAll<HTMLElement>("[data-stop]"));
      const svg = canvas.querySelector<SVGSVGElement>(desktop ? "[data-route=desktop]" : "[data-route=mobile]")!;
      const paths = Array.from(svg.querySelectorAll<SVGPathElement>(":scope > path")), active = paths[1];
      const build = () => {
        timeline?.scrollTrigger?.getTween()?.kill();
        timeline?.revert();
        // A queued ResizeObserver callback can outlive a media-query transition;
        // read the current preference instead of a captured condition snapshot.
        const reduced = motionPreference.matches;
        section.dataset.motion = reduced ? "static" : "scrub";
        const bounds = canvas.getBoundingClientRect();
        if (!bounds.width) return;
        const points = stops.map((stop) => {
          const r = stop.querySelector("[data-art]")!.getBoundingClientRect();
          return { x: r.left + r.width / 2 - bounds.left, y: r.top + r.height / 2 - bounds.top };
        });
        svg.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);
        const intro = canvas.querySelector("[data-intro]")!.getBoundingClientRect();
        const subtitle = canvas.querySelector("[data-intro] p")!.getBoundingClientRect();
        // Keep the complete heading and supporting line above the viewport's
        // lower edge at zero progress, including short screens and wrapped type.
        const entry = Math.min(innerHeight * .78, Math.max(0, innerHeight - (subtitle.bottom - bounds.top) - 16));
        section.style.setProperty("--path-entry", `${entry}px`);
        const prefixes: string[] = []; let opening = "";
        const d = journeyCurve(points, bounds.width, bounds.height, intro.bottom - bounds.top, Boolean(desktop), (i, prefix) => { if (i < 0) opening = prefix; else prefixes[i] = prefix; });
        paths.forEach((path) => path.setAttribute("d", d));
        const length = active.getTotalLength();
        active.setAttribute("d", opening); section.dataset.openingAt = (active.getTotalLength() / length).toFixed(4);
        // Exact SVG prefix lengths identify the intended pass through each
        // anchor even when a later curve loops close to the same coordinates.
        const positions = prefixes.map((prefix) => { active.setAttribute("d", prefix); return active.getTotalLength() / length; });
        active.setAttribute("d", d);
        for (const side of ["start", "end"]) {
          const point = active.getPointAtLength(side === "start" ? 0 : length);
          svg.querySelector(`[data-journey-marker="${side}"]`)?.setAttribute("transform", `translate(${point.x} ${point.y})`);
        }
        const finish = 1;
        stops.forEach((stop, i) => { stop.dataset.pathAt = positions[i].toFixed(4); });
        // Visible static content is the default, including with JS disabled.
        if (reduced) {
          gsap.set(svg.querySelectorAll("[data-journey-marker]"), { clearProps: "opacity" });
          gsap.set(stops.flatMap((stop) => Array.from(stop.querySelectorAll("[data-art],h3,[data-caption]"))), { clearProps: "opacity,transform" });
          gsap.set(active, { strokeDasharray: length, strokeDashoffset: length * (1 - finish) });
          return;
        }
        timeline = gsap.timeline({ scrollTrigger: {
          id: "movement-path", trigger: section,
          // Heading is already visible before this zero-progress checkpoint.
          // Native/Lenis anchors share its viewport offset through scoped CSS.
          start: () => `top ${getComputedStyle(section).getPropertyValue("--path-entry").trim()}`,
          end: "bottom bottom",
          scrub: .35, invalidateOnRefresh: true,
          onUpdate: (self) => { section.dataset.progress = self.progress.toFixed(3); },
          onRefresh: (self) => { section.dataset.scrollStart = String(self.start); section.dataset.scrollEnd = String(self.end); },
        } });
        timeline.fromTo(active, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: length * (1 - finish), duration: 1, ease: "none" }, 0);
        timeline.fromTo(svg.querySelector('[data-journey-marker="end"]'), { opacity: 0 }, { opacity: 1, duration: .03, ease: "none" }, .97);
        stops.forEach((stop, i) => {
          const at = positions[i];
          timeline!.fromTo(stop.querySelector("[data-art]"), { opacity: 0, y: 10, rotation: -4, scale: .94 }, { opacity: 1, y: 0, rotation: 0, scale: 1, duration: .03, ease: "power1.out" }, at);
          timeline!.fromTo(stop.querySelector("h3"), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .022, ease: "power1.out" }, at + .003);
          timeline!.fromTo(stop.querySelector("[data-caption]"), { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: .022, ease: "power1.out" }, at + .006);
        });
        timeline.scrollTrigger?.refresh();
        timeline.progress(timeline.scrollTrigger?.progress ?? 0);
        section.dataset.progress = (timeline.scrollTrigger?.progress ?? 0).toFixed(3);
      };
      const schedule = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => { if (!disposed) build(); });
      };
      build();
      const observer = new ResizeObserver(schedule);
      observer.observe(canvas);
      document.fonts.ready.then(() => { if (!disposed) schedule(); });
      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        observer.disconnect();
        timeline?.scrollTrigger?.getTween()?.kill();
        timeline?.revert();
        gsap.set(active, { clearProps: "strokeDasharray,strokeDashoffset" });
        delete section.dataset.progress;
      };
    });
    return () => {
      disposed = true;
      cancelAnimationFrame(anchorFrame);
      window.removeEventListener("wheel", cancelAnchor);
      window.removeEventListener("touchstart", cancelAnchor);
      window.removeEventListener("pointerdown", cancelAnchor);
      window.removeEventListener("keydown", cancelAnchor);
      motionPreference.removeEventListener("change", reflectMotionPreference);
      media.revert();
      section.style.removeProperty("--path-entry");
      delete section.dataset.motion;
    };
  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} id="path" className={`paths section ${styles.section}`} aria-labelledby="paths-title">
      <div ref={canvasRef} className={styles.canvas}>
        <svg className={`${styles.route} ${styles.desktopRoute}`} viewBox="0 0 1440 4000" preserveAspectRatio="none" fill="none" aria-hidden="true" data-route="desktop">
          <path className={styles.pale} d={DESKTOP_PATH} /><path className={styles.active} d={DESKTOP_PATH} />
          <JourneyMarker side="start" x={1411} y={26} /><JourneyMarker side="end" x={29} y={3904} />
        </svg>
        <svg className={`${styles.route} ${styles.mobileRoute}`} viewBox="0 0 390 3300" preserveAspectRatio="none" fill="none" aria-hidden="true" data-route="mobile">
          <path className={styles.pale} d={MOBILE_PATH} /><path className={styles.active} d={MOBILE_PATH} />
          <JourneyMarker side="start" x={364} y={26} /><JourneyMarker side="end" x={26} y={3204} />
        </svg>
        <header className={styles.intro} data-intro>
          <h2 id="paths-title" className={styles.title}>Who is<br /><span>Kora.X</span> for?</h2>
          <p className={styles.subtitle}>One tool. Every stage of life.</p>
        </header>
        <ol className={styles.stops} aria-label="Explore your movement path">
          {PATH_CARDS.map((card) => {
            const stop = STOPS[card.slug];
            return (
              <li key={card.slug} className={styles.stop} data-stop={card.slug} data-chosen={chosen === card.slug || undefined}>
                <a className={styles.link} href={`/life/${card.slug}/`} aria-label={card.label} aria-current={chosen === card.slug ? "true" : undefined}>
                  <span className={styles.illustration} data-art>
                    {/* Manual sticker traces; see public/movement-path/SOURCE.md. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/movement-path/${stop.art}.svg`} width={180} height={180} alt="" loading="lazy" />
                  </span>
                  <div className={styles.copy}>
                    <h3 className={styles.heading}>{stop.lines.map((line) => <span key={line}>{line}</span>)}</h3>
                    <span className={styles.caption} data-caption>{stop.caption}</span>
                    {chosen === card.slug && <span className={styles.selected}>Your selected path</span>}
                  </div>
                </a>
              </li>
            );
          })}
        </ol>
        <div className={styles.exit} data-exit aria-hidden="true" />
      </div>
    </section>
  );
}

function JourneyMarker({ side, x, y }: { side: string; x: number; y: number }) {
  return <g data-journey-marker={side} transform={`translate(${x} ${y})`}>
    <ellipse cx="-3" cy="19" rx="18" ry="3" fill="#111" />
    <path d="M-4-21C-21-23-23 13-9 20L0 22C-12 13-12-14 0-20Z" fill="white" stroke="#111" strokeWidth="2" />
    <path d="M2-21C-13-22-17 12-5 21C9 30 23-9 10-19Q7-23 2-21Z" fill="var(--path-orange)" stroke="#111" strokeWidth="2" strokeLinejoin="round" />
  </g>;
}
