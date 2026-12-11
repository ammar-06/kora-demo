"use client";

import { useEffect } from "react";

/**
 * "Stay in the loop" and the footer share the last screen: keep --ftr-h set to the footer's height.
 * Scrolling itself is left alone, so the page stays wherever the visitor stops.
 */
export default function FooterFit() {
  useEffect(() => {
    const root = document.documentElement;
    const footer = document.querySelector<HTMLElement>(".ftr");
    const setFooter = () => root.style.setProperty("--ftr-h", `${footer?.offsetHeight ?? 0}px`);
    setFooter();
    const ro = new ResizeObserver(setFooter);
    if (footer) ro.observe(footer);
    return () => ro.disconnect();
  }, []);
  return null;
}
