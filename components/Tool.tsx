"use client";

import { useId, useRef } from "react";
import FoundationPhoto from "./FoundationPhoto";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
import styles from "./Tool.module.css";

const FOUNDATIONS = [
  { title: "Spine", text: "Explore alignment", image: "lib-back", alternate: "lib-grip", alt: "Meg seated in a gentle torso turn, seen from the side and back" },
  { title: "Core", text: "Explore core awareness", image: "lib-hinge", alternate: "lib-squat", alt: "Meg practicing a controlled hip hinge with Kora.X" },
  { title: "Breath", text: "Explore breath and movement", image: "aging-card", alternate: "lib-talk", alt: "Meg seated calmly in the studio" },
];

export default function Tool() {
  const ref = useRef<HTMLElement>(null);
  const group = useId();
  useGSAP(() => {
    const section = ref.current!;
    const arrowTarget = (event: Event) => {
      const figure = (event.target as HTMLElement).closest("[data-foundation]");
      const arrow = figure?.querySelector("[data-foundation-arrow]");
      if (!arrow) return;
      const active = (event as CustomEvent<boolean>).detail;
      gsap.to(arrow, { attr: { d: active ? "M25 16 L7 16 M17 6 L7 16 L17 26" : "M7 23 L23 7 M8 7 L23 7 L23 22" }, x: active ? -3 : 0, duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : .35, ease: "power1.out", overwrite: true });
    };
    section.addEventListener("liquidtarget", arrowTarget);
    const media = gsap.matchMedia();
    media.add({ normal: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1000px) and (min-height: 800px)" }, (context) => {
      if (!context.conditions!.normal) return;
      const desktop = Boolean(context.conditions!.desktop);
      const lines = section.querySelectorAll<HTMLElement>("[data-foundation-line]");
      const support = section.querySelectorAll<HTMLElement>("[data-support]");
      const cards = section.querySelectorAll<HTMLElement>("[data-foundation]");
      const previous = document.querySelector<HTMLElement>("#move-well > div");
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr")) || 76;
      const saved = previous ? { position: previous.style.position, top: previous.style.top, left: previous.style.left, width: previous.style.width, backgroundColor: previous.style.backgroundColor } : null;
      const hold = (active: boolean) => {
        if (!previous || !saved) return;
        // Match the proven hero/intro backdrop, without a pin spacer or a new
        // scroll controller. Tall stacked content always retains natural flow.
        const fits = previous.offsetHeight <= innerHeight - header + 2;
        if (active && fits) {
          const r = previous.getBoundingClientRect();
          Object.assign(previous.style, { position: "fixed", top: `${header}px`, left: `${r.left}px`, width: `${r.width}px`, backgroundColor: "var(--white)" });
        } else Object.assign(previous.style, saved);
      };
      const overlay = ScrollTrigger.create({ id: "foundation-overlay", trigger: section, start: "top bottom", end: `top top+=${header}`, onToggle: self => hold(self.isActive), onRefresh: self => hold(self.isActive) });
      hold(overlay.isActive);
      const timeline = gsap.timeline({ scrollTrigger: {
        id: "foundation-composition", trigger: section, start: "top bottom", end: desktop ? "bottom bottom" : "top top+=80", scrub: .2, invalidateOnRefresh: true,
        onUpdate: self => { section.dataset.progress = self.progress.toFixed(4); },
        onRefresh: self => { section.dataset.scrollStart = String(self.start); section.dataset.scrollEnd = String(self.end); },
      } });
      // Initialize every staggered target together. A staggered fromTo alone
      // can leave later targets visible before their first local start time.
      gsap.set(support, { y: 38, opacity: 0 });
      timeline.fromTo(lines[0], { x: () => innerWidth * (desktop ? .42 : .28) }, { x: 0, duration: .40, ease: "power1.out" }, .12);
      timeline.fromTo(lines[1], { x: () => -innerWidth * (desktop ? .42 : .28) }, { x: 0, duration: .40, ease: "power1.out" }, .12);
      timeline.to(support, { y: 0, opacity: 1, duration: .20, stagger: .045, ease: "power1.out" }, .40);
      const cardTimelines: gsap.core.Tween[] = [];
      if (desktop) {
        gsap.set(cards, { y: 72, opacity: 0 });
        timeline.to(cards, { y: 0, opacity: 1, duration: .24, stagger: .045, ease: "power1.out" }, .60);
      } else {
        cards.forEach((card, i) => {
          const tween = gsap.fromTo(card, { y: 64, opacity: 0 }, { y: 0, opacity: 1, ease: "power1.out", scrollTrigger: {
            id: `foundation-card-${i}`, trigger: card, start: "top 94%", end: "top 65%", scrub: .2,
            onRefresh: self => { card.dataset.scrollStart = String(self.start); card.dataset.scrollEnd = String(self.end); },
          } }); cardTimelines.push(tween);
        });
      }
      timeline.to({}, { duration: .06 }, .94);
      timeline.scrollTrigger?.refresh(); timeline.progress(timeline.scrollTrigger?.progress ?? 0);
      return () => { timeline.scrollTrigger?.getTween()?.kill(); timeline.revert(); cardTimelines.forEach(t => { t.scrollTrigger?.getTween()?.kill(); t.revert(); }); overlay.kill(); hold(false); delete section.dataset.progress; };
    });
    return () => { section.removeEventListener("liquidtarget", arrowTarget); gsap.killTweensOf(section.querySelectorAll("[data-foundation-arrow]")); media.revert(); };
  }, { scope: ref });
  return <section ref={ref} id="tool" className={`tool section ${styles.section}`} aria-labelledby="tool-title">
    <div className={styles.surface}>
      <h2 id="tool-title" className={styles.title}><span data-foundation-line>Three foundations.</span><span data-foundation-line>One movement.</span></h2>
      <div className={styles.editorial}>
        <p className={styles.eyebrow} data-support>The Kora.X approach</p>
        <div><h3 data-support>Movement starts with the fundamentals.</h3><p data-support>Kora.X is designed around three connected foundations of movement: the spine, core and breath. Explore how each fits into the Kora.X approach.</p></div>
      </div>
      <div className={styles.panels}>
        {FOUNDATIONS.map(item => <figure key={item.title} className={styles.panel} data-foundation={item.title}>
          <div className={styles.media}><FoundationPhoto {...item} group={`foundations-${group}`} /></div>
          <figcaption><h3>{item.title}</h3><p>{item.text}</p><span className={styles.arrow} aria-hidden="true"><svg viewBox="0 0 32 32" width="20" height="20" fill="none"><path data-foundation-arrow d="M7 23 L23 7 M8 7 L23 7 L23 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span></figcaption>
        </figure>)}
      </div>
    </div>
  </section>;
}
