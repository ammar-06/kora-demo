"use client";
import { useEffect, type RefObject } from "react";
import { LiquidControl } from "./liquid";

export function useLiquid(ref: RefObject<HTMLElement | null>, options: { group: string; image?: boolean; sequence?: boolean; fillToken?: string; toggle?: boolean; forward: number; reverse: number }) {
  const { group, image, sequence, fillToken, toggle, forward, reverse } = options;
  useEffect(() => {
    const host = ref.current;
    if (!host || !host.querySelector<HTMLCanvasElement>("canvas")?.getContext("2d")) return;
    const control = new LiquidControl(host, { group, image, sequence, toggle, forward, reverse, fill: fillToken ? getComputedStyle(host).getPropertyValue(fillToken).trim() : undefined });
    return () => control.destroy();
  }, [ref, group, image, sequence, fillToken, toggle, forward, reverse]);
}
