"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion";
import PaintLink from "./PaintLink";
import styles from "./ProductDiscovery.module.css";

export default function ProductDiscovery() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const tween = gsap.from(ref.current!.querySelectorAll("[data-entrance]"), { y: 22, duration: .65, stagger: .08, ease: "power2.out", scrollTrigger: { trigger: ref.current, start: "top 85%", toggleActions: "play none none reverse" } });
      return () => { tween.scrollTrigger?.kill(); tween.revert(); };
    });
    return () => media.revert();
  }, { scope: ref });
  return <section ref={ref} id="discover" className={styles.section} aria-labelledby="discover-title">
    <div className={styles.composition}>
      <h2 id="discover-title" className={styles.title} data-entrance><span>One tool.</span><span>A whole new way</span><span>to experience</span><span>movement.</span></h2>
      <span className={`${styles.sticker} ${styles.first}`} data-entrance>Spine. Core. Breath.</span>
      <span className={`${styles.sticker} ${styles.second}`} data-entrance>Coming soon.</span>
    </div>
    <p className={styles.text}>Discover the idea behind Kora.X and be among the first to hear when it becomes available.</p>
    <PaintLink href="#get-it" tone="dark" className={styles.cta}>Get early access<span className={styles.arrow} aria-hidden="true">↗</span></PaintLink>
    <p className={styles.note}>Prototype. Not yet for sale. Preview interest form; signups are not yet sent.</p>
  </section>;
}
