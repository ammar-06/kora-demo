"use client";

import { useEffect, useRef, useState } from "react";
import { METHOD_STEPS } from "@/lib/content";
import { getLenis, gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
import MethodMedia, { pauseMethodPreview } from "./MethodMedia";
import MagneticCTA from "./MagneticCTA";
import styles from "./Method.module.css";
import foundation from "./Tool.module.css";

type Step = (typeof METHOD_STEPS)[number];
export default function Method() {
  const ref = useRef<HTMLElement>(null), dialog = useRef<HTMLDialogElement>(null), expandedVideo = useRef<HTMLVideoElement>(null), opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<Step | null>(null);
  useEffect(() => {
    if (!open) return;
    const d = dialog.current!, v = expandedVideo.current;
    pauseMethodPreview(); d.showModal(); getLenis()?.stop();
    return () => { v?.pause(); if (d.open) d.close(); getLenis()?.start(); };
  }, [open]);
  useGSAP(() => {
    const section = ref.current!, media = gsap.matchMedia();
    media.add({ normal: "(prefers-reduced-motion: no-preference)", roomy: "(min-width: 1000px) and (min-height: 800px)" }, context => {
      if (!context.conditions!.normal) return;
      const lines = section.querySelectorAll("[data-method-line]"), support = section.querySelectorAll("[data-method-support]"), cards = section.querySelectorAll("[data-method-card]");
      const previous = document.querySelector<HTMLElement>("#see-it .stage__pin");
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr")) || 76;
      let saved: { position: string; top: string; left: string; width: string; backgroundColor: string; transform: string } | null = null;
      // Foundations' overlay hold, adapted to the exercise's full-viewport
      // GSAP pin: clear its completed pin translation while it is held.
      const hold = (active: boolean) => {
        if (!previous) return;
        if (active && previous.offsetHeight <= innerHeight + 2) {
          if (!saved) saved = { position: previous.style.position, top: previous.style.top, left: previous.style.left, width: previous.style.width, backgroundColor: previous.style.backgroundColor, transform: previous.style.transform };
          const r = previous.getBoundingClientRect();
          Object.assign(previous.style, { position: "fixed", top: "0px", left: `${r.left}px`, width: `${r.width}px`, backgroundColor: "var(--white)", transform: "none" });
        } else if (saved) {
          Object.assign(previous.style, saved); saved = null;
          // Return ownership to the existing exercise pin, including reverse entry.
          ScrollTrigger.getAll().find(trigger => trigger.pin === previous)?.refresh();
        }
      };
      const overlay = ScrollTrigger.create({ id: "method-overlay", trigger: section, start: "top bottom", end: `top top+=${header}`, onToggle: self => hold(self.isActive), onRefresh: self => hold(self.isActive) });
      hold(overlay.isActive);
      const t = gsap.timeline({ scrollTrigger: { id: "method-composition", trigger: section, start: "top bottom", end: context.conditions!.roomy ? "bottom bottom" : "top top+=80", scrub: .2, invalidateOnRefresh: true,
        onRefresh: self => { section.dataset.scrollStart = String(self.start); section.dataset.scrollEnd = String(self.end); }, onUpdate: self => { section.dataset.progress = self.progress.toFixed(4); } } });
      gsap.set(support, { y: 38, opacity: 0 });
      t.fromTo(lines[0], { x: () => innerWidth * (context.conditions!.roomy ? .42 : .28) }, { x: 0, duration: .4, ease: "power1.out" }, .12);
      t.fromTo(lines[1], { x: () => -innerWidth * (context.conditions!.roomy ? .42 : .28) }, { x: 0, duration: .4, ease: "power1.out" }, .12);
      t.to(support, { y: 0, opacity: 1, duration: .2, stagger: .045, ease: "power1.out" }, .4);
      const mobile: gsap.core.Tween[] = [];
      if (context.conditions!.roomy) {
        gsap.set(cards, { y: 72, opacity: 0 });
        t.to(cards, { y: 0, opacity: 1, duration: .24, ease: "power1.out" }, .6);
      } else section.querySelectorAll("[data-method-card]").forEach(card => mobile.push(gsap.fromTo(card, { y: 64, opacity: 0 }, { y: 0, opacity: 1, ease: "power1.out", scrollTrigger: { trigger: card, start: "top 94%", end: "top 65%", scrub: .2 } })));
      t.to({}, { duration: .06 }, .94); t.scrollTrigger?.refresh(); t.progress(t.scrollTrigger?.progress || 0);
      return () => { t.scrollTrigger?.getTween()?.kill(); t.revert(); mobile.forEach(m => { m.scrollTrigger?.getTween()?.kill(); m.revert(); }); overlay.kill(); hold(false); };
    });
    return () => media.revert();
  }, { scope: ref });
  useEffect(() => {
    const reference = document.querySelector<HTMLElement>("#tool [data-support]")?.parentElement;
    const editorial = ref.current?.querySelector<HTMLElement>("[data-method-editorial]");
    if (!reference || !editorial) return;
    let frame = 0;
    const measure = () => { const height = `${reference.offsetHeight}px`; if (editorial.style.minHeight === height) return; editorial.style.minHeight = height; cancelAnimationFrame(frame); frame = requestAnimationFrame(() => ScrollTrigger.refresh()); };
    const observer = new ResizeObserver(measure); observer.observe(reference); measure();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  const close = () => dialog.current?.close();
  return <section ref={ref} id="method" className={`method section ${foundation.section} ${styles.section}`} aria-labelledby="method-title">
    <div className={foundation.surface}>
      <h2 id="method-title" className={`${foundation.title} ${styles.title}`}><span data-method-line>A simple,</span><span data-method-line>Progressive approach.</span></h2>
      <div className={foundation.editorial} data-method-editorial><p className={foundation.eyebrow} data-method-support>The Kora.X Method</p><div><h3 data-method-support>A step-by-step method</h3><p data-method-support>That teaches you how to use Kora.X with intention, from your first session to long-term movement.</p></div></div>
      <div className={foundation.panels} data-method-cards>{METHOD_STEPS.map((step, i) => <MethodMedia key={step.key} step={step} index={i} onExpand={(s, button) => { opener.current = button; setOpen(s); }} />)}</div>
    </div>
    <dialog ref={dialog} className={`player ${styles.dialog}`} aria-labelledby="method-player-title" onClose={() => { setOpen(null); requestAnimationFrame(() => opener.current?.focus({ preventScroll: true })); }} onClick={e => { if (e.target === dialog.current) close(); }}>
      {open && <div className={styles.dialogContent}><video ref={expandedVideo} src={`/media/clips/${open.clip}.mp4`} poster={`/seq/${open.poster}/poster.webp`} autoPlay controls muted playsInline aria-label={open.title} />
        <div className={styles.dialogInfo}><h3 id="method-player-title">{open.title}</h3><p>{open.text}</p><p>The full lessons arrive with the Kora.X Method. This clip shows the movement.</p><div className={styles.dialogActions}><MagneticCTA href="#get-it" onClick={close}>Join the interest list</MagneticCTA><button type="button" onClick={close} className={styles.close}>Close video</button></div></div>
      </div>}
    </dialog>
  </section>;
}
