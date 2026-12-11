"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { Glyph } from "@/components/Glyphs";

const IN = 4,
  HOLD = 2,
  OUT = 6,
  BREATHS = 3;
const REST = 0.62; // size of the circle when the lungs are empty
const ARC = 301.6; // circumference of the progress ring (r = 48)

type Phase = "idle" | "in" | "hold" | "out" | "done";
const WORD: Record<Phase, string> = {
  idle: "Breathe in",
  in: "Breathe in",
  hold: "Hold",
  out: "Breathe out",
  done: "Nicely done",
};

/** A soft breathing sound made in the browser: filtered noise that rises and settles. No file to download. */
function makeSound() {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ac = new AC();
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 300;
  const gain = ac.createGain();
  gain.gain.value = 0;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
  return {
    breathe(phase: Phase, seconds: number) {
      const t = ac.currentTime;
      gain.gain.cancelScheduledValues(t);
      filter.frequency.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      filter.frequency.setValueAtTime(filter.frequency.value, t);
      if (phase === "in") {
        gain.gain.linearRampToValueAtTime(0.5, t + seconds);
        filter.frequency.exponentialRampToValueAtTime(1400, t + seconds);
      } else if (phase === "out") {
        gain.gain.linearRampToValueAtTime(0.0001, t + seconds);
        filter.frequency.exponentialRampToValueAtTime(260, t + seconds);
      }
    },
    stop() {
      gain.gain.setTargetAtTime(0, ac.currentTime, 0.2);
      setTimeout(() => ac.close(), 600);
    },
  };
}

/** The one "feel the breath" moment: a guide that expands and settles with each breath, with optional sound. */
export default function Breath() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [breath, setBreath] = useState(0);
  const [count, setCount] = useState(0);
  const [sound, setSound] = useState(false);
  const coreRef = useRef<HTMLSpanElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const ringsRef = useRef<HTMLSpanElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const soundRef = useRef<ReturnType<typeof makeSound> | null>(null);
  const soundOn = useRef(false);

  useEffect(() => {
    gsap.set(coreRef.current, { scale: REST });
    return () => {
      tlRef.current?.kill();
      soundRef.current?.stop();
    };
  }, []);

  const running = phase === "in" || phase === "hold" || phase === "out";

  const settle = () => {
    gsap.to(coreRef.current, { scale: REST, duration: 0.8, ease: "sine.out" });
    gsap.to(glowRef.current, { scale: 0.8, opacity: 0.5, duration: 0.8 });
    gsap.to(ringsRef.current, { scale: 1, duration: 0.8 });
    gsap.to(arcRef.current, { strokeDashoffset: ARC, duration: 0.5 });
  };

  const start = () => {
    tlRef.current?.kill();
    const calm = prefersReducedMotion();
    const tl = gsap.timeline({
      onComplete: () => {
        setPhase("done");
        setCount(0);
        settle();
      },
    });
    let at = 0;
    for (let i = 1; i <= BREATHS; i++) {
      const steps: [Phase, number][] = [
        ["in", IN],
        ["hold", HOLD],
        ["out", OUT],
      ];
      for (const [p, secs] of steps) {
        tl.call(
          () => {
            setPhase(p);
            setBreath(i);
            if (soundOn.current) soundRef.current?.breathe(p, secs);
          },
          undefined,
          at
        );
        for (let s = 0; s < secs; s++) tl.call(() => setCount(secs - s), undefined, at + s);
        if (!calm && p !== "hold") {
          const full = p === "in";
          tl.to(coreRef.current, { scale: full ? 1 : REST, duration: secs, ease: "sine.inOut" }, at);
          tl.to(glowRef.current, { scale: full ? 1.15 : 0.8, opacity: full ? 1 : 0.5, duration: secs, ease: "sine.inOut" }, at);
          tl.to(ringsRef.current, { scale: full ? 1.06 : 1, duration: secs, ease: "sine.inOut" }, at);
        }
        tl.fromTo(arcRef.current, { strokeDashoffset: ARC }, { strokeDashoffset: 0, duration: secs, ease: "none", immediateRender: false }, at);
        at += secs;
      }
    }
    tlRef.current = tl;
  };

  const stop = () => {
    tlRef.current?.kill();
    tlRef.current = null;
    if (soundOn.current) soundRef.current?.breathe("out", 1);
    setPhase("idle");
    setBreath(0);
    setCount(0);
    settle();
  };

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    soundOn.current = next;
    if (next && !soundRef.current) soundRef.current = makeSound();
    if (!next && soundRef.current) {
      soundRef.current.stop();
      soundRef.current = null;
    }
  };

  return (
    <section
      id="breathe"
      className="breath section"
      aria-labelledby="breath-title"
      style={{ ["--len" as string]: `${IN + HOLD + OUT}s` }}
    >
      <div className="wrap breath__grid">
        <div className="breath__head">
          <h2 id="breath-title" className="h2">
            Feel the breath
          </h2>
          <p className="breath__lede">A simple, guided breathing experience to help you reset, focus and move better.</p>
        </div>

        <div className="breath__center">
          <button className={`bx bx--${phase}`} onClick={running ? undefined : start} disabled={running}>
            <span ref={glowRef} className="bx__glow" aria-hidden="true" />
            <span ref={ringsRef} className="bx__rings" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="bx__pulse" aria-hidden="true">
              <span ref={coreRef} className="bx__core" />
            </span>
            <svg className="bx__arc" viewBox="0 0 100 100" aria-hidden="true">
              <circle className="bx__track" cx="50" cy="50" r="48" />
              <circle ref={arcRef} className="bx__prog" cx="50" cy="50" r="48" />
            </svg>
            <span className="bx__text">
              {running && (
                <span className="bx__count" aria-hidden="true">
                  {count}
                </span>
              )}
              <span className="bx__word">{WORD[phase]}</span>
              {phase === "idle" && <span className="bx__hint">Tap to start</span>}
            </span>
          </button>
          <p className="sr-only" aria-live="polite">
            {running ? `${WORD[phase]}. Breath ${breath} of ${BREATHS}.` : phase === "done" ? "Nicely done." : ""}
          </p>
          {/* one ring per breath: it draws round as the breath goes, and stays orange once done */}
          <ol className="breath__rings" aria-hidden="true">
            {Array.from({ length: BREATHS }, (_, k) => k + 1).map((n) => (
              <li key={n} className={phase === "done" || n < breath ? "is-done" : n === breath && running ? "is-on" : ""}>
                <svg viewBox="0 0 20 20" width={20} height={20}>
                  <circle className="ring__track" cx="10" cy="10" r="8" />
                  <circle className="ring__fill" cx="10" cy="10" r="8" pathLength={1} />
                </svg>
              </li>
            ))}
          </ol>
        </div>

        <div className="breath__side">
          <p className="breath__note">
            <Glyph name="lungs" on={running} className="breath__lungs" />
            <span>
              A guided breath to center your movement. Four counts in, two to hold, six counts out.
            </span>
          </p>
          <div className="breath__controls">
            {running ? (
              <button className="btn btn--ghost" onClick={stop}>
                Stop
              </button>
            ) : (
              <button className="btn btn--cta" onClick={start}>
                {phase === "done" ? "Breathe again" : "Start breathing"}
              </button>
            )}
            <button className="btn btn--ghost g-host" aria-pressed={sound} onClick={toggleSound}>
              <Glyph name="sound" on={sound} />
              Breath sound
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
