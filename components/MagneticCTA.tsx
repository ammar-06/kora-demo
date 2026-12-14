"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { gsap } from "@/lib/motion";
import { Arrow } from "./Icons";
import styles from "./MagneticCTA.module.css";

type Props = { children: ReactNode; className?: string } & (
  ({ href: string } & Omit<ComponentProps<"a">, "children">) |
  ({ href?: never } & Omit<ComponentProps<"button">, "children">)
);

/** Stable semantic hit target; only its visual contents follow the pointer. */
export default function MagneticCTA({ children, className = "", ...props }: Props) {
  const inner = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const body = inner.current!, host = body.parentElement!, fill = body.querySelector<HTMLElement>("[data-cta-fill]")!, contrast = body.querySelector<HTMLElement>("[data-cta-contrast]")!, arrow = body.querySelector<HTMLElement>("[data-cta-arrow]")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)"), fine = matchMedia("(hover: hover) and (pointer: fine)");
    const state = { p: 0 }; let hover = false, focus = false;
    let width = 0, height = 0, radius = 0, cx = 0, cy = 0, full = 0;
    const draw = () => {
      const clip = `circle(${radius + (full - radius) * state.p}px at ${cx}px ${cy}px)`;
      fill.style.clipPath = clip; contrast.style.clipPath = clip;
      host.dataset.ctaProgress = state.p.toFixed(4);
    };
    const measure = () => { width = body.offsetWidth; height = body.offsetHeight; radius = arrow.offsetWidth / 2; cx = width - 8 - radius; cy = height / 2; full = Math.hypot(cx, Math.max(cy, height - cy)) + 2; draw(); };
    const settle = () => {
      gsap.to(state, { p: hover || focus ? 1 : 0, duration: reduced.matches ? 0 : .55, ease: "power2.inOut", overwrite: true, onUpdate: draw });
      if (!hover) { gsap.to(body, { x: 0, y: 0, duration: reduced.matches ? 0 : .32, overwrite: true }); gsap.to(arrow, { x: 0, y: 0, duration: reduced.matches ? 0 : .32, overwrite: true }); }
    };
    const move = (e: PointerEvent) => {
      if (!fine.matches || reduced.matches || e.pointerType === "touch" || host.matches(":disabled")) return;
      const r = host.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)), y = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
      gsap.to(body, { x: x * 7, y: y * 4, duration: .32, ease: "power2.out", overwrite: true }); gsap.to(arrow, { x: x * 3, y: y * 2, duration: .32, overwrite: true });
    };
    const enter = (e: PointerEvent) => { if (e.pointerType === "touch" || !fine.matches || host.matches(":disabled")) return; hover = true; settle(); move(e); };
    const leave = () => { hover = false; settle(); };
    const onFocus = () => { focus = host.matches(":focus-visible"); settle(); };
    const blur = () => { focus = false; settle(); };
    const observer = new ResizeObserver(measure); observer.observe(body); measure();
    host.addEventListener("pointerenter", enter); host.addEventListener("pointermove", move); host.addEventListener("pointerleave", leave); host.addEventListener("pointercancel", leave); host.addEventListener("focus", onFocus); host.addEventListener("blur", blur); reduced.addEventListener("change", settle);
    return () => { observer.disconnect(); host.removeEventListener("pointerenter", enter); host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); host.removeEventListener("pointercancel", leave); host.removeEventListener("focus", onFocus); host.removeEventListener("blur", blur); reduced.removeEventListener("change", settle); gsap.killTweensOf([state, body, arrow]); };
  }, []);
  const content = <span ref={inner} className={styles.body}>
    <span className={styles.fill} data-cta-fill aria-hidden="true" />
    <span className={styles.content}><span>{children}</span><span className={styles.arrow} data-cta-arrow aria-hidden="true"><Arrow /></span></span>
    <span className={`${styles.content} ${styles.contrast}`} data-cta-contrast aria-hidden="true"><span>{children}</span><span className={styles.placeholder} /></span>
  </span>;
  return typeof props.href === "string"
    ? <a {...props as ComponentProps<"a">} className={`${styles.root} ${className}`} data-magnetic-cta>{content}</a>
    : <button type="button" {...props as ComponentProps<"button">} className={`${styles.root} ${className}`} data-magnetic-cta>{content}</button>;
}
