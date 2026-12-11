"use client";

import { Glyph } from "@/components/Glyphs";
import { getLenis, prefersReducedMotion } from "@/lib/motion";

/** The footer's way back up: on the home page it glides to the hero, on a life-stage page to its top. */
export default function BackToTop() {
  const up = () => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };
  return (
    <button type="button" className="ftr__top g-host" onClick={up}>
      Back to top
      <Glyph name="up" />
    </button>
  );
}
