"use client";

import { useEffect, useRef, useState } from "react";
import { METHOD_STEPS } from "@/lib/content";
import { getLenis, gsap, useGSAP } from "@/lib/motion";
import MethodMedia, { pauseMethodPreview } from "./MethodMedia";
import MagneticCTA from "./MagneticCTA";
import styles from "./Method.module.css";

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
    media.add({ normal: "(prefers-reduced-motion: no-preference)", row: "(min-width: 700px)", roomy: "(min-width: 1000px) and (min-height: 800px)" }, context => {
      if (!context.conditions!.normal) return;
      const lines = section.querySelectorAll("[data-method-line]"), support = section.querySelectorAll("[data-method-support]"), cards = section.querySelector<HTMLElement>("[data-method-cards]")!;
      const t = gsap.timeline({ scrollTrigger: { id: "method-composition", trigger: section, start: "top bottom", end: context.conditions!.roomy ? "bottom bottom" : "top top+=80", scrub: .2, invalidateOnRefresh: true,
        onRefresh: self => { section.dataset.scrollStart = String(self.start); section.dataset.scrollEnd = String(self.end); }, onUpdate: self => { section.dataset.progress = self.progress.toFixed(4); } } });
      t.fromTo(lines[0], { x: () => innerWidth * (context.conditions!.roomy ? .42 : .28) }, { x: 0, duration: .4, ease: "power1.out" }, .12);
      t.fromTo(lines[1], { x: () => -innerWidth * (context.conditions!.roomy ? .42 : .28) }, { x: 0, duration: .4, ease: "power1.out" }, .12);
      t.fromTo(support, { opacity: 0, y: 38 }, { opacity: 1, y: 0, duration: .2, ease: "power1.out" }, .32);
      const mobile: gsap.core.Tween[] = [];
      if (context.conditions!.row) t.fromTo(cards, { y: 72, opacity: 0, clipPath: "inset(14% 0 0 0)" }, { y: 0, opacity: 1, clipPath: "inset(0% 0 0 0)", duration: .32, ease: "power1.out" }, .4);
      else section.querySelectorAll("[data-method-card]").forEach(card => mobile.push(gsap.fromTo(card, { y: 64, opacity: 0 }, { y: 0, opacity: 1, ease: "power1.out", scrollTrigger: { trigger: card, start: "top 94%", end: "top 65%", scrub: .2 } })));
      t.to({}, { duration: .06 }, .94); t.scrollTrigger?.refresh(); t.progress(t.scrollTrigger?.progress || 0);
      return () => { t.scrollTrigger?.getTween()?.kill(); t.revert(); mobile.forEach(m => { m.scrollTrigger?.getTween()?.kill(); m.revert(); }); };
    });
    return () => media.revert();
  }, { scope: ref });
  const close = () => dialog.current?.close();
  return <section ref={ref} id="method" className={`method section ${styles.section}`} aria-labelledby="method-title">
    <div className={styles.surface}>
      <h2 id="method-title" className={styles.title}><span data-method-line>A simple,</span><span data-method-line>Progressive approach.</span></h2>
      <div className={styles.support}><p className={styles.eyebrow} data-method-support>The Kora.X Method</p><p data-method-support>A step-by-step method that teaches you how to use Kora.X with intention, from your first session to long-term movement.</p></div>
      <div className={styles.cards} data-method-cards>{METHOD_STEPS.map((step, i) => <MethodMedia key={step.key} step={step} index={i} onExpand={(s, button) => { opener.current = button; setOpen(s); }} />)}</div>
    </div>
    <dialog ref={dialog} className={`player ${styles.dialog}`} aria-labelledby="method-player-title" onClose={() => { setOpen(null); requestAnimationFrame(() => opener.current?.focus({ preventScroll: true })); }} onClick={e => { if (e.target === dialog.current) close(); }}>
      {open && <div className={styles.dialogContent}><video ref={expandedVideo} src={`/media/clips/${open.clip}.mp4`} poster={`/seq/${open.poster}/poster.webp`} autoPlay controls muted playsInline aria-label={open.title} />
        <div className={styles.dialogInfo}><h3 id="method-player-title">{open.title}</h3><p>{open.text}</p><p>The full lessons arrive with the Kora.X Method. This clip shows the movement.</p><div className={styles.dialogActions}><MagneticCTA href="#get-it" onClick={close}>Join the interest list</MagneticCTA><button type="button" onClick={close} className={styles.close}>Close video</button></div></div>
      </div>}
    </dialog>
  </section>;
}
