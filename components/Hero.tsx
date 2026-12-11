"use client";

import { useRef, useState } from "react";
import assets from "@/lib/assets.json";
import { LIFE_STAGES, STAGE_BY_SLUG, type StageSlug } from "@/lib/content";
import { setChosenStage, useChosenStage } from "@/lib/store";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion, isLiteNetwork, isFastNetwork } from "@/lib/motion";
import { Arrow } from "@/components/Icons";

const T = assets.towel as { count: number; m: number[]; d: number[] };
const ASPECT = T.d[0] / T.d[1];
const TURN = 0.9; // share of the hero's scroll spent turning; the rest holds the last pose
const RING = 2 * Math.PI * 20; // length of the progress ring (r = 20)

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const frameUrl = (tier: "m" | "d", i: number) => `/seq/towel/${tier}/${String(i).padStart(3, "0")}.webp`;

/**
 * The opening scene, after the partner design: the Kora.X tool floats in the dark and turns
 * one full circle as you scroll, frame by frame, next to one bold line and the question of
 * who it is for. The first frame is a plain image, so the page shows at once on any network.
 */
export default function Hero() {
  const chosen = useChosenStage();
  const stage = chosen ? STAGE_BY_SLUG[chosen] : null;
  const [still, setStill] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const degRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        setStill(true);
        return;
      }
      const canvas = canvasRef.current;
      const box = boxRef.current;
      if (!canvas || !box) return;
      const ctx = canvas.getContext("2d", { alpha: true })!;
      const lite = isLiteNetwork();
      const dprRaw = window.devicePixelRatio || 1;
      const tier: "m" | "d" = !lite && (window.innerWidth >= 900 || (dprRaw >= 2 && isFastNetwork())) ? "d" : "m";
      const n = T.count;
      const imgs: (HTMLImageElement | undefined)[] = new Array(n);

      // the exact frame if it has loaded, otherwise the closest one that has: never a blend of two
      const nearest = (i: number) => {
        if (imgs[i]) return imgs[i];
        for (let d = 1; d < n; d++) {
          if (imgs[i - d]) return imgs[i - d];
          if (imgs[i + d]) return imgs[i + d];
        }
        return undefined;
      };

      let W = 0,
        H = 0,
        dirty = true;
      const size = () => {
        const dpr = Math.min(dprRaw, 2);
        const r = box.getBoundingClientRect();
        W = Math.max(1, Math.round(r.width * dpr));
        H = Math.max(1, Math.round(r.height * dpr));
        canvas.width = W;
        canvas.height = H;
        dirty = true;
      };

      // same placement as the poster image under it (object-fit: contain), so nothing jumps
      const draw = (i: number) => {
        const img = nearest(i);
        if (!img) return;
        let w = W,
          h = w / ASPECT;
        if (h > H) {
          h = H;
          w = h * ASPECT;
        }
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
      };

      let target = 0,
        cur = 0,
        lastDeg = -1;
      const tick = () => {
        const diff = target - cur;
        if (Math.abs(diff) > 0.0002) {
          cur += diff * 0.2;
          dirty = true;
        } else if (cur !== target) {
          cur = target;
          dirty = true;
        }
        if (!dirty) return;
        dirty = false;
        const k = clamp(cur / TURN);
        draw(Math.round(k * (n - 1)));
        const deg = Math.round(k * 360);
        if (deg !== lastDeg) {
          lastDeg = deg;
          if (ringRef.current) ringRef.current.style.strokeDashoffset = String(RING * (1 - k));
          if (degRef.current) degRef.current.textContent = `${deg}°`;
        }
      };

      // frames load in passes, a coarse turn first, then filled in
      let stopped = false;
      const queue: number[] = [];
      const seen = new Set<number>();
      const add = (i: number) => {
        if (seen.has(i)) return;
        seen.add(i);
        queue.push(i);
      };
      for (const stride of [8, 4, 2, ...(lite ? [] : [1])]) {
        for (let i = 0; i < n; i += stride) add(i);
        add(n - 1);
      }
      let active = 0;
      const pump = () => {
        while (!stopped && active < 6 && queue.length) {
          const i = queue.shift()!;
          active++;
          const img = new Image();
          img.decoding = "async";
          img.src = frameUrl(tier, i);
          img
            .decode()
            .then(() => {
              imgs[i] = img;
              dirty = true;
            })
            .catch(() => {})
            .finally(() => {
              active--;
              pump();
            });
        }
      };
      // let the first paint finish before the frames start downloading
      let started = false;
      const begin = () => {
        if (started) return;
        started = true;
        pump();
      };
      const fallback = window.setTimeout(begin, 1800);
      if (document.readyState === "complete") begin();
      else window.addEventListener("load", begin, { once: true });

      size();
      const ro = new ResizeObserver(size);
      ro.observe(box);

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          target = self.progress;
        },
      });
      gsap.ticker.add(tick);

      return () => {
        stopped = true;
        window.clearTimeout(fallback);
        window.removeEventListener("load", begin);
        gsap.ticker.remove(tick);
        ro.disconnect();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section id="top" ref={sectionRef} className={`hero${still ? " hero--still" : ""}`} aria-labelledby="hero-title">
      <div className="hero__sticky">
        <div className="hero__stage">
          <div ref={boxRef} className="hero__visual" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="hero__poster"
              src={frameUrl("m", 0)}
              srcSet={`${frameUrl("m", 0)} ${T.m[0]}w, ${frameUrl("d", 0)} ${T.d[0]}w`}
              sizes="(min-width: 560px) and (min-aspect-ratio: 6/5) 66vw, 116vw"
              width={T.d[0]}
              height={T.d[1]}
              alt=""
              fetchPriority="high"
            />
            {!still && <canvas ref={canvasRef} className="hero__canvas" />}
          </div>
          {!still && (
            <div className="hero__turn" aria-hidden="true">
              <span className="hero__dial">
                <svg viewBox="0 0 48 48" width={48} height={48}>
                  <circle className="hero__dial-track" cx="24" cy="24" r="20" />
                  <circle
                    ref={ringRef}
                    className="hero__dial-prog"
                    cx="24"
                    cy="24"
                    r="20"
                    style={{ strokeDasharray: RING, strokeDashoffset: RING }}
                  />
                </svg>
                <span ref={degRef} className="hero__deg">
                  0&deg;
                </span>
              </span>
              <span className="hero__turn-label">Scroll to turn</span>
            </div>
          )}
        </div>

        <div className="wrap hero__inner">
          <div className="hero__copy">
            <h1 id="hero-title" className="hero__title">
              Movement starts here<span className="hero__dot">.</span>
            </h1>
            <p className="hero__sub">Spine. Core. Breath.</p>
            <a className="btn btn--cta hero__cta" href="#get-it">
              Join the interest list
              <Arrow />
            </a>

            <div className="chooser" role="group" aria-labelledby="chooser-label">
              <p id="chooser-label" className="chooser__label">
                Who is this for?
              </p>
              <div className="chooser__chips">
                {LIFE_STAGES.map((s) => (
                  <button
                    key={s.slug}
                    className={`chip${chosen === s.slug ? " is-on" : ""}`}
                    aria-pressed={chosen === s.slug}
                    onClick={() => setChosenStage(chosen === s.slug ? null : (s.slug as StageSlug))}
                  >
                    {s.chip}
                  </button>
                ))}
              </div>
              <div className="chooser__answer" aria-live="polite">
                {stage && (
                  <p key={stage.slug}>
                    <span>{stage.gives}</span>
                    <a className="link-arrow" href={`/life/${stage.slug}/`}>
                      Open the {stage.chip.toLowerCase()} page
                    </a>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
