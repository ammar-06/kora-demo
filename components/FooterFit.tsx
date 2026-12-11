"use client";

import { useEffect } from "react";
import { getLenis, prefersReducedMotion } from "@/lib/motion";

type Range = [number, number];

/**
 * One section per screen. When scrolling comes to rest with two sections in view, the page
 * settles on the one the visitor was heading for (any deliberate scroll moves on, a small
 * nudge springs back). The hero and the exercise scenes scroll freely inside, because
 * scrolling is what turns the tool and plays the movements. A section taller than the
 * screen (a phone held sideways) also scrolls freely inside.
 */
export default function SectionSnap() {
  useEffect(() => {
    const root = document.documentElement;

    // "Stay in the loop" and the footer share the last screen
    const footer = document.querySelector<HTMLElement>(".ftr");
    const setFooter = () => root.style.setProperty("--ftr-h", `${footer?.offsetHeight ?? 0}px`);
    setFooter();
    const ro = new ResizeObserver(setFooter);
    if (footer) ro.observe(footer);

    if (prefersReducedMotion()) return () => ro.disconnect();

    const header = () => parseFloat(getComputedStyle(root).getPropertyValue("--hdr")) || 0;
    // the foot of Meg's shoe shadow, which on laptops reaches past "A new way to move well" into the exercises
    const floor = document.querySelector<HTMLElement>(".intro__floor");

    /** Where the page may rest: one point per screen-sized section, a span for taller ones. */
    const ranges = (): Range[] => {
      const H = window.innerHeight;
      const hdr = header();
      const max = root.scrollHeight - H;
      const blocks = Array.from(document.querySelectorAll<HTMLElement>("main > section"));
      return blocks.map((el, i) => {
        const top = el.getBoundingClientRect().top + window.scrollY;
        const bottom = i === blocks.length - 1 ? root.scrollHeight : top + el.offsetHeight;
        // the hero and the exercises fill the whole screen, behind the header
        let start = Math.max(0, el.matches(".hero, .stage") ? top : top - hdr);
        // rest the exercises just far enough in that her shoes sit behind the header, never a sliver
        // of sole under it (the first movement holds still there, so nothing in the scene changes)
        if (floor && el.matches(".stage")) {
          const reach = floor.getBoundingClientRect().top + window.scrollY - top;
          if (reach > hdr) start += Math.ceil(reach - hdr);
        }
        const end = Math.min(max, Math.max(start, bottom - H));
        return [Math.round(start), Math.round(end)] as Range;
      });
    };

    let settled = window.scrollY;
    let timer = 0;
    let touching = false;

    const go = (y: number) => {
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { duration: 0.8 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    };

    const rest = () => {
      if (touching || root.classList.contains("no-scroll") || document.querySelector("dialog[open]")) return;
      const y = window.scrollY;
      const tol = 3;
      const rs = ranges();
      if (rs.some(([a, b]) => y >= a - tol && y <= b + tol)) {
        settled = y;
        return;
      }
      let above = -Infinity;
      let below = Infinity;
      for (const [a, b] of rs) {
        if (b < y) above = Math.max(above, b);
        if (a > y) below = Math.min(below, a);
      }
      if (!Number.isFinite(above) || !Number.isFinite(below)) return;
      const nudge = Math.min(window.innerHeight * 0.12, 110);
      let target: number;
      if (settled <= above + tol) target = y - above > nudge ? below : above; // heading down
      else if (settled >= below - tol) target = below - y > nudge ? above : below; // heading up
      else target = y - above < below - y ? above : below;
      go(target);
    };

    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(rest, getLenis() ? 90 : 150);
    };
    const onTouchStart = () => {
      touching = true;
      window.clearTimeout(timer);
    };
    const onTouchEnd = () => {
      touching = false;
      onScroll();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, []);
  return null;
}
