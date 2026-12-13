"use client";

import { Fragment, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { gsap, useGSAP } from "@/lib/motion";
import { setPartnerMode } from "@/lib/store";
import { Arrow } from "@/components/Icons";
import { circularRibbon, COMMUNITY_COPY, COMMUNITY_CYCLE, COMMUNITY_NOTES, COMMUNITY_UNDERLINES } from "@/lib/community";
import styles from "./Community.module.css";

const words = COMMUNITY_COPY.split(" ");
const subscribeMotion = (callback: () => void) => { const m = matchMedia("(prefers-reduced-motion: reduce)"); m.addEventListener("change", callback); return () => m.removeEventListener("change", callback); };
const motionSnapshot = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Community() {
  const ref = useRef<HTMLElement>(null), svg = useRef<SVGSVGElement>(null), text = useRef<SVGTextElement>(null), doubleText = useRef<SVGTextElement>(null), textPath = useRef<SVGTextPathElement>(null);
  const phase = useRef(0);
  const [geometry, setGeometry] = useState<ReturnType<typeof circularRibbon> | null>(null);
  const [cycle, setCycle] = useState({ length: 1000, repeat: 6 });
  const [paused, setPaused] = useState(false);
  const reduced = useSyncExternalStore(subscribeMotion, motionSnapshot, () => false);
  const id = useId().replace(/:/g, "");
  const arc = geometry || circularRibbon(1440);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => { const w = entry.contentRect.width; if (w > 0) setGeometry(current => current?.width === w ? current : circularRibbon(w)); });
    observer.observe(svg.current!); return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let dead = false;
    const measure = () => {
      if (dead) return;
      // Difference includes the exact inter-cycle spacing, including the
      // boundary letter-spacing that a single isolated cycle can omit.
      const single = text.current?.getComputedTextLength() || 1;
      const length = (doubleText.current?.getComputedTextLength() || single * 2) - single, pathLength = svg.current!.querySelector<SVGPathElement>("[data-community-arc]")!.getTotalLength();
      const repeat = Math.ceil((pathLength + length * 2) / length) + 1;
      setCycle(current => Math.abs(current.length - length) < .05 && current.repeat === repeat ? current : { length, repeat });
      ref.current!.dataset.cycleLength = String(length); ref.current!.dataset.arcLength = String(pathLength);
    };
    document.fonts.ready.then(measure);
    const observer = new ResizeObserver(measure); observer.observe(text.current!);
    return () => { dead = true; observer.disconnect(); };
  }, [arc.width, arc.font]);
  useEffect(() => {
    const section = ref.current!;
    let frame = 0, last = 0, visible = false;
    const tick = (now: number) => {
      if (last) phase.current = (phase.current + (now - last) / 16000) % 1;
      last = now;
      textPath.current?.setAttribute("startOffset", String(-phase.current * cycle.length));
      section.dataset.marqueePhase = phase.current.toFixed(5);
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame); frame = 0; last = 0;
      const running = visible && !paused && !reduced && !document.hidden;
      if (running) frame = requestAnimationFrame(tick);
      section.dataset.marqueeRunning = String(running);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }); observer.observe(svg.current!);
    document.addEventListener("visibilitychange", sync);
    if (reduced) { phase.current = 0; textPath.current?.setAttribute("startOffset", "0"); }
    return () => { cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, [paused, reduced, cycle.length]);

  useGSAP(() => {
    const section = ref.current!, paragraph = section.querySelector<HTMLElement>("[data-community-paragraph]")!;
    let dead = false;
    const placeNotes = () => {
      if (dead) return;
      section.querySelectorAll<HTMLElement>("[data-community-note]").forEach(note => {
        const anchor = note.parentElement!.getBoundingClientRect(), w = note.offsetWidth;
        const center = anchor.left + anchor.width / 2;
        const chosen = Math.max(w / 2 + 12, Math.min(innerWidth - w / 2 - 12, center));
        const shift = chosen - center; note.style.setProperty("--note-shift", `${shift}px`);
        const target = w / 2 - shift;
        note.querySelector("[data-note-arrow]")!.closest("svg")!.setAttribute("viewBox", `0 0 ${w} 24`);
        note.querySelector("[data-note-arrow]")!.setAttribute("d", `M${w * .66} 1 Q${w * .72} 12 ${target} 21 M${target - 5} 16 L${target} 21 L${target + 5} 17`);
      });
    };
    const observer = new ResizeObserver(placeNotes); observer.observe(paragraph); document.fonts.ready.then(placeNotes);
    const media = gsap.matchMedia();
    media.add({ normal: "(prefers-reduced-motion: no-preference)", sticky: "(min-width: 700px) and (min-height: 800px)" }, context => {
      if (!context.conditions!.normal) return;
      const inks = Array.from(section.querySelectorAll<HTMLElement>("[data-community-word]"));
      const colors = getComputedStyle(section);
      const muted = colors.getPropertyValue("--community-muted").trim(), orange = colors.getPropertyValue("--brand-orange").trim(), dark = "#171513";
      gsap.set(inks, { color: muted });
      const notes = section.querySelectorAll("[data-note-entrance]"), arrows = section.querySelectorAll("[data-note-arrow], [data-community-underline]");
      gsap.set(notes, { opacity: 0, y: 10 }); gsap.set(arrows, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(section.querySelector("[data-community-cta]"), { opacity: 0, y: 16 });
      const reading = section.querySelector<HTMLElement>("[data-community-reading]")!;
      const state = { p: 0 };
      const timeline = gsap.timeline({ scrollTrigger: {
        id: "community-reading", trigger: reading, start: "top 78%", end: context.conditions!.sticky ? "bottom bottom" : "bottom 30%", scrub: .15, invalidateOnRefresh: true,
        onRefresh: self => { section.dataset.scrollStart = String(self.start); section.dataset.scrollEnd = String(self.end); },
      } });
      timeline.to(state, { p: 1, duration: 1, ease: "none", onUpdate: () => {
        const at = state.p / .9 * inks.length;
        inks.forEach((ink, i) => { const local = at - i; ink.style.color = local >= 1 ? dark : local <= 0 ? muted : local < .18 ? gsap.utils.interpolate(muted, orange, local / .18) : local > .82 ? gsap.utils.interpolate(orange, dark, (local - .82) / .18) : orange; });
        section.dataset.readProgress = state.p.toFixed(4);
      } }, 0);
      inks.forEach((ink, i) => {
        const done = (i + 1) / inks.length * .9;
        const note = ink.parentElement!.querySelector("[data-community-note]");
        if (note) { timeline.to(note.querySelector("[data-note-entrance]"), { opacity: 1, y: 0, duration: .065, ease: "power1.out" }, done); timeline.to(note.querySelector("[data-note-arrow]"), { strokeDashoffset: 0, duration: .065, ease: "none" }, done); }
        const underline = ink.parentElement!.querySelector("[data-community-underline]");
        if (underline) timeline.to(underline, { strokeDashoffset: 0, duration: .06, ease: "none" }, done);
      });
      timeline.to(section.querySelector("[data-community-cta]"), { opacity: 1, y: 0, duration: .05, ease: "power1.out" }, .95);
      timeline.scrollTrigger?.refresh(); timeline.progress(timeline.scrollTrigger?.progress || 0);
      return () => { timeline.scrollTrigger?.getTween()?.kill(); timeline.revert(); };
    });
    return () => { dead = true; observer.disconnect(); media.revert(); };
  }, { scope: ref });

  return <section ref={ref} id="partner" className={`section ${styles.section}`} aria-labelledby="community-title">
    <div className={styles.ribbon}>
      <svg ref={svg} className={styles.ribbonSvg} viewBox={`0 0 ${arc.width} ${arc.height}`} style={geometry ? { height: arc.height } : undefined} preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-radius={arc.radius} data-center-x={arc.centerX} data-center-y={arc.centerY}>
        <defs><path id={`${id}-arc`} data-community-arc d={arc.d} /></defs>
        <use href={`#${id}-arc`} stroke="var(--brand-orange)" strokeWidth={arc.stroke} fill="none" />
        <text ref={text} x="0" y="-200" fontSize={arc.font} fontWeight="800" letterSpacing="-.03em" style={{ fontKerning: "none" }} xmlSpace="preserve" visibility="hidden">{COMMUNITY_CYCLE}</text>
        <text ref={doubleText} x="0" y="-400" fontSize={arc.font} fontWeight="800" letterSpacing="-.03em" style={{ fontKerning: "none" }} xmlSpace="preserve" visibility="hidden">{COMMUNITY_CYCLE.repeat(2)}</text>
        <text fill="#FFF8F0" fontSize={arc.font} fontWeight="800" letterSpacing="-.03em" style={{ fontKerning: "none" }} dy={arc.font * .34} xmlSpace="preserve"><textPath ref={textPath} href={`#${id}-arc`} startOffset="0">{COMMUNITY_CYCLE.repeat(cycle.repeat)}</textPath></text>
      </svg>
      <button type="button" className={styles.pause} onClick={() => setPaused(value => !value)} disabled={reduced} aria-pressed={paused || reduced} aria-label={reduced ? "Marquee paused for reduced motion" : paused ? "Resume marquee" : "Pause marquee"}>
        <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="currentColor">{paused || reduced ? <path d="M6 3 16 10 6 17Z" /> : <path d="M5 3H8V17H5ZM12 3H15V17H12Z" />}</svg>
      </button>
    </div>
    <div className={styles.reading} data-community-reading>
      <div className={styles.content}>
        <h2 id="community-title" className={styles.label}><span aria-hidden="true" />Community &amp; partnerships</h2>
        <p className={styles.paragraph} data-community-paragraph tabIndex={0}>
          <span className="sr-only">{COMMUNITY_COPY}</span>
          <span aria-hidden="true">{words.map((word, i) => <Fragment key={i}><span className={`${styles.word}${COMMUNITY_NOTES[word] ? ` ${styles.noted}` : ""}`}>
            <span data-community-word data-index={i}>{word}</span>
            {COMMUNITY_NOTES[word] && <span className={`${styles.note} ${styles[`note${i % 3}`]}`} data-community-note data-anchor={word}>
              <span className={styles.noteBody} data-note-entrance><svg className={styles.brush} viewBox="0 0 200 42" preserveAspectRatio="none"><path d="M8 7 39 4 79 6 119 2 160 5 194 4 191 12 199 17 193 25 196 34 157 36 122 39 84 35 45 39 5 36 9 29 1 20Z" /></svg>
              <span>{COMMUNITY_NOTES[word]}</span><svg className={styles.noteArrow} viewBox="0 0 180 24" preserveAspectRatio="none"><path data-note-arrow pathLength="1" d="M110 1Q130 12 90 21M85 16 90 21 95 17" /></svg></span>
            </span>}
            {COMMUNITY_UNDERLINES.has(word) && <svg className={styles.underline} viewBox="0 0 100 14" preserveAspectRatio="none"><path data-community-underline data-anchor={word} pathLength="1" d="M3 8Q28 3 49 7T97 6" /></svg>}
          </span>{" "}</Fragment>)}</span>
        </p>
        <a className={`btn btn--cta ${styles.cta}`} data-community-cta href="#get-it" onClick={() => setPartnerMode(true)}>Partner With Kora.X<Arrow /></a>
      </div>
    </div>
  </section>;
}
