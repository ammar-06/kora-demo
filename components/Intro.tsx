"use client";

import { useRef } from "react";
import { Img } from "@/lib/img";
import { PlayLine } from "@/components/Icons";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
import styles from "./Intro.module.css";

const MAIN = "A movement tool that brings the spine, the core and the breath together.";
const FINAL = "One tool for every stage of life.";

export default function Intro() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    const section = ref.current!;
    const theme = getComputedStyle(section);
    const ink = theme.getPropertyValue("--text-primary").trim();
    const orange = theme.getPropertyValue("--brand-orange-text").trim();
    const gray = theme.getPropertyValue("--text-muted-inverse").trim();
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const words = Array.from(section.querySelectorAll<HTMLElement>("[data-word]"));
      const hero = document.querySelector<HTMLElement>(".hero__sticky");
      // Do not wrap the existing CSS-sticky viewport in a pin spacer: that would
      // change its containing block. Hold the completed hero as a backdrop only
      // while the white panel enters; its explicitly sized parent keeps the flow.
      const previous = hero ? { position: hero.style.position, top: hero.style.top, left: hero.style.left, right: hero.style.right, width: hero.style.width } : null;
      const backdrop = (active: boolean) => {
        if (hero && previous) Object.assign(hero.style, active ? { position: "fixed", top: "0px", left: "0px", right: "auto", width: "100%" } : previous);
      };
      const hold = hero ? ScrollTrigger.create({ trigger: section, start: "top bottom", end: "top top", onToggle: (self) => backdrop(self.isActive) }) : null;
      if (hold) backdrop(hold.isActive);
      const timeline = gsap.timeline({ scrollTrigger: {
        id: "product-intro", trigger: section, start: "top bottom", end: "bottom bottom", scrub: .4,
        onUpdate: (self) => { section.dataset.progress = self.progress.toFixed(3); },
        onRefresh: (self) => { section.dataset.scrollStart = String(self.start); section.dataset.scrollEnd = String(self.end); },
      } });
      if (hero) timeline.fromTo(hero, { scale: 1, opacity: 1 }, { scale: .965, opacity: .45, duration: .52, ease: "none" }, 0);
      words.forEach((word, i) => {
        timeline.fromTo(word, { color: gray }, { color: word.dataset.final ? orange : ink, duration: .075, ease: "none" }, .48 + i / words.length * .36);
      });
      timeline.to({}, { duration: .1 }, .9);
      timeline.scrollTrigger?.refresh();
      timeline.progress(timeline.scrollTrigger?.progress ?? 0);
      return () => { timeline.scrollTrigger?.getTween()?.kill(); timeline.revert(); hold?.kill(); backdrop(false); delete section.dataset.progress; };
    });
    return () => media.revert();
  }, { scope: ref });

  return (
    <section ref={ref} id="move-well" className={`intro section ${styles.section}`} aria-labelledby="intro-title">
      <div className={styles.panel}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Meet Kora.X</p>
          <h2 id="intro-title" className={styles.statement} aria-label={`${MAIN} ${FINAL}`}>
            <span aria-hidden="true">{MAIN.split(" ").map((word, i) => <span key={i} data-word>{word}{" "}</span>)}</span>{" "}
            <span className={styles.final} aria-hidden="true">{FINAL.split(" ").map((word, i) => <span key={i} data-word data-final="true">{word}{" "}</span>)}</span>
          </h2>
          <a className={styles.link} href="#see-it"><PlayLine />See Kora.X in Motion</a>
        </div>
        <div className={styles.figure}>
          <Img name="intro-figure" alt="Meg Weatherman demonstrating a lunge with Kora.X held in both hands; her full stance and both feet are visible" sizes="(min-width: 1000px) 130vw, 240vw" />
        </div>
      </div>
    </section>
  );
}
