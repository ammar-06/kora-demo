"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import assets from "@/lib/assets.json";
import { METHOD_STEPS } from "@/lib/content";
import styles from "./Method.module.css";

type Step = (typeof METHOD_STEPS)[number];
let currentPreview: { video: HTMLVideoElement; stop: () => void } | null = null;
export const pauseMethodPreview = () => currentPreview?.stop();
const touchQuery = "(hover: none), (pointer: coarse)";
const subscribeTouch = (callback: () => void) => { const q = matchMedia(touchQuery); q.addEventListener("change", callback); return () => q.removeEventListener("change", callback); };

export default function MethodMedia({ step, index, onExpand }: { step: Step; index: number; onExpand: (step: Step, opener: HTMLElement) => void }) {
  const media = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null), progress = useRef<HTMLProgressElement>(null);
  const desired = useRef(false), generation = useRef(0);
  const [phase, setPhase] = useState<"idle" | "loading" | "playing" | "error">("idle");
  const touch = useSyncExternalStore(subscribeTouch, () => matchMedia(touchQuery).matches, () => false);
  const poster = assets.img[step.img];
  const stop = useCallback(() => {
    desired.current = false; generation.current++; video.current?.pause(); setPhase("idle");
    if (currentPreview?.video === video.current) currentPreview = null;
  }, []);
  const play = async () => {
    const el = video.current!;
    if (currentPreview && currentPreview.video !== el) currentPreview.stop();
    currentPreview = { video: el, stop }; desired.current = true;
    const ticket = ++generation.current;
    setPhase("loading");
    if (!el.getAttribute("src")) { el.src = `/media/clips/${step.clip}.mp4`; el.load(); }
    try {
      await el.play();
      if (!desired.current) el.pause();
      else if (ticket === generation.current) setPhase("playing");
    } catch {
      if (ticket === generation.current && desired.current) { desired.current = false; setPhase("error"); if (currentPreview?.video === video.current) currentPreview = null; }
    }
  };
  useEffect(() => {
    const el = media.current!, v = video.current!, epoch = generation, wanted = desired;
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); }); observer.observe(el);
    const visibility = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", visibility);
    return () => { wanted.current = false; epoch.current++; v.pause(); if (currentPreview?.video === v) currentPreview = null; observer.disconnect(); document.removeEventListener("visibilitychange", visibility); };
  }, [stop]);
  const updateProgress = () => { const v = video.current!; if (progress.current) progress.current.value = Number.isFinite(v.duration) && v.duration > 0 ? v.currentTime / v.duration : 0; };
  return <figure className={styles.card} data-method-card>
    <div ref={media} className={styles.media} data-method-media data-playing={phase === "playing"} onPointerLeave={e => { if (e.pointerType !== "touch" && !touch) stop(); }}>
      <video ref={video} poster={`/img/${step.img}-${poster.w.at(-1)}.webp`} preload="none" muted playsInline aria-label={`${step.title}: ${step.text}`}
        onTimeUpdate={updateProgress} onDurationChange={updateProgress} onEnded={stop}
        onWaiting={() => { if (desired.current) setPhase("loading"); }}
        onPlaying={() => { if (!desired.current) video.current?.pause(); else setPhase("playing"); }}
        onError={() => { if (desired.current) { desired.current = false; setPhase("error"); } }} />
      <div className={styles.controls}>
        <button type="button" className={styles.play} aria-label={`${touch ? phase === "playing" ? "Pause" : "Play" : "Hold to play"} ${step.title}`} aria-pressed={phase === "playing"}
          onPointerDown={e => { if (e.pointerType === "touch" || touch) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); void play(); }}
          onPointerMove={e => { if (!desired.current || e.pointerType === "touch" || touch) return; const r = media.current!.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) stop(); }}
          onPointerUp={() => { if (!touch) stop(); }} onPointerCancel={stop} onLostPointerCapture={() => { if (!touch) stop(); }} onBlur={stop}
          onClick={() => { if (touch) { if (desired.current) stop(); else void play(); } }}
          onKeyDown={e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) void play(); } }}
          onKeyUp={e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); stop(); } }}>
          <span aria-hidden="true">{phase === "playing" ? "Ⅱ" : "▷"}</span>{touch ? phase === "playing" ? "Pause" : "Play" : "Hold to play"}
        </button>
        <button type="button" className={styles.expand} aria-label={`Expand ${step.title}`} aria-haspopup="dialog" onClick={e => { stop(); onExpand(step, e.currentTarget); }}><span aria-hidden="true">⤢</span></button>
      </div>
      <progress ref={progress} className={styles.progress} value="0" max="1" aria-label={`${step.title} playback progress`} />
      {(phase === "loading" || phase === "error") && <span className={styles.status} role="status">{phase === "loading" ? "Loading video…" : "Preview unavailable. Try Play again or expand the video."}</span>}
    </div>
    <figcaption><p className={styles.step}>Step {index + 1}</p><h3>{step.title}</h3><p>{step.text}</p></figcaption>
  </figure>;
}
