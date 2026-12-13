"use client";
import { useRef, type ComponentProps, type ReactNode } from "react";
import { useLiquid } from "@/lib/use-liquid";
import styles from "./PaintLink.module.css";

/** Semantic navigation stays above a single procedural paint surface. */
export default function PaintLink({ className = "", tone = "neutral", children, contrastChildren, ...props }: ComponentProps<"a"> & { tone?: "neutral" | "orange" | "dark" | "logo"; contrastChildren?: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useLiquid(ref, { group: "navigation-paint", fillToken: tone === "orange" ? "--text-primary" : "--brand-orange", forward: 430, reverse: 320 });
  return <a {...props} ref={ref} className={`${styles.pill} ${styles[tone]} ${className}`}>
    <canvas className={styles.canvas} data-liquid-canvas aria-hidden="true" />
    <span className={styles.label}>{children}</span>
    {tone !== "neutral" && <span className={styles.contrast} data-liquid-contrast aria-hidden="true">{contrastChildren ?? children}</span>}
  </a>;
}
