"use client";
import { useRef } from "react";
import { Img } from "@/lib/img";
import { useLiquid } from "@/lib/use-liquid";
import styles from "./Tool.module.css";

export default function FoundationPhoto({ title, image, alternate, alt, group }: {
  title: string; image: string; alternate: string; alt: string; group: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useLiquid(ref, { group, image: true, sequence: true, fillToken: "--brand-orange", toggle: true, forward: 1150, reverse: 900 });
  return <button ref={ref} type="button" className={styles.photoButton} aria-label={`${title}: reveal alternate studio photograph`} aria-pressed="false">
    <Img name={image} alt={alt} sizes="(min-width: 1000px) 350px, (min-width: 700px) 44vw, 90vw" />
    <span className={styles.source} data-liquid-image aria-hidden="true"><Img name={alternate} alt="" priority sizes="(min-width: 1000px) 350px, (min-width: 700px) 44vw, 90vw" /></span>
    <canvas className={styles.liquid} data-liquid-canvas aria-hidden="true" />
  </button>;
}
