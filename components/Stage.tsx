"use client";

import { useRef, useState } from "react";
import assets from "@/lib/assets.json";
import { MOVES } from "@/lib/content";
import { Glyph } from "@/components/Glyphs";
import { ScrollTrigger, useGSAP, gsap, prefersReducedMotion, isLiteNetwork, isFastNetwork } from "@/lib/motion";

type SeqInfo = { count: number; m: number[]; d: number[] };
const SEQ = assets.seq as Record<string, SeqInfo>;
const CHAPTERS = MOVES.filter((m) => SEQ[m.key]);
const N = CHAPTERS.length;

const LIGHTS = 0.07; // share of the pinned scroll that holds the first frame before the squat starts
const OUTRO = 0.05; // share that holds the last frame before the next section
const MOVE = 0.88; // share of each chapter spent moving; the rest holds the final pose
const SCREENS = 0.9 + N * 1.15; // scroll length of the pinned section, in screens
const XFADE = 520; // ms: a quick timed cross-fade between movements, never left half done
const WORD = "#c6ced4";
// Footage cut off at the feet: the feet fade softly into the studio floor instead of ending in a hard line.
const FEET = new Set(["reach"]);

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

class Frames {
  imgs: (HTMLImageElement | undefined)[];
  aspect: number;
  constructor(public key: string, public count: number, public tier: "m" | "d") {
    this.imgs = new Array(count);
    const [w, h] = SEQ[key][tier];
    this.aspect = w / h;
  }
  url(i: number) {
    return `/seq/${this.key}/${this.tier}/${String(i).padStart(3, "0")}.webp`;
  }
  /** The exact frame if it has loaded, otherwise the closest one that has. Never a blend of two. */
  nearest(i: number) {
    const n = this.count;
    i = Math.max(0, Math.min(n - 1, Math.round(i)));
    if (this.imgs[i]) return this.imgs[i];
    for (let d = 1; d < n; d++) {
      if (this.imgs[i - d]) return this.imgs[i - d];
      if (this.imgs[i + d]) return this.imgs[i + d];
    }
    return undefined;
  }
}

/** Load frames in passes: a coarse set for every chapter first, then fill in. */
function startLoading(all: Frames[], lite: boolean, onFrame: () => void) {
  const queue: [Frames, number][] = [];
  const seen = all.map(() => new Set<number>());
  const push = (ci: number, stride: number) => {
    const f = all[ci];
    for (let i = 0; i < f.count; i += stride) {
      if (!seen[ci].has(i)) {
        seen[ci].add(i);
        queue.push([f, i]);
      }
    }
    if (!seen[ci].has(f.count - 1)) {
      seen[ci].add(f.count - 1);
      queue.push([f, f.count - 1]);
    }
  };
  all.forEach((_, ci) => push(ci, 8));
  all.forEach((_, ci) => [4, 2, ...(lite ? [] : [1])].forEach((s) => push(ci, s)));

  let active = 0;
  let stopped = false;
  const MAX = 6;
  const next = () => {
    while (!stopped && active < MAX && queue.length) {
      const [f, i] = queue.shift()!;
      active++;
      const img = new Image();
      img.decoding = "async";
      img.src = f.url(i);
      img
        .decode()
        .then(() => {
          f.imgs[i] = img;
          onFrame();
        })
        .catch(() => {})
        .finally(() => {
          active--;
          next();
        });
    }
  };
  next();
  return () => {
    stopped = true;
  };
}

function phase(p: number) {
  const q = clamp((p - LIGHTS) / (1 - LIGHTS - OUTRO)) * N;
  const c = Math.min(N - 1, Math.floor(q));
  const t = Math.min(1, q - c);
  const mv = Math.min(1, t / MOVE);
  return { c, t, mv };
}

export default function Stage() {
  const [mode, setMode] = useState<"motion" | "still">("motion");
  const [chapter, setChapter] = useState(0);
  const [cue, setCue] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  useGSAP(
    () => {
      if (mode !== "motion") return;
      if (prefersReducedMotion()) {
        setMode("still");
        return;
      }
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d", { alpha: true })!;
      const lite = isLiteNetwork();
      const wide = window.innerWidth >= 900;
      const tier: "m" | "d" = !lite && (wide || (window.devicePixelRatio >= 2 && isFastNetwork())) ? "d" : "m";
      const frames = CHAPTERS.map((m) => new Frames(m.key, SEQ[m.key].count, tier));
      const fontFamily =
        getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "sans-serif";

      let W = 0,
        H = 0,
        dpr = 1,
        mobile = false;
      const size = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        const r = canvas.getBoundingClientRect();
        W = Math.max(1, Math.round(r.width * dpr));
        H = Math.max(1, Math.round(r.height * dpr));
        canvas.width = W;
        canvas.height = H;
        mobile = r.width < 900;
        dirty = true;
      };

      // where Meg stands: below the copy, above the Kora.X bar
      const box = (aspect: number) => {
        const top = (mobile ? 176 : 92) * dpr;
        const bottom = (mobile ? 150 : 60) * dpr;
        let h = Math.max(H * 0.4, H - top - bottom);
        let w = h * aspect;
        const maxW = W * (mobile ? 1 : 0.6);
        if (w > maxW) {
          w = maxW;
          h = w / aspect;
        }
        return { x: (W - w) / 2, y: H - bottom - h, w, h };
      };

      const word = (text: string, alpha: number, shift: number, t: number) => {
        if (alpha <= 0.002) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        let fs = H * 0.3;
        ctx.font = `800 ${fs}px ${fontFamily}`;
        const c2 = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
        if ("letterSpacing" in c2) c2.letterSpacing = `${-0.045 * fs}px`;
        const target = W * (mobile ? 1.04 : 0.86);
        fs *= target / ctx.measureText(text).width;
        fs = Math.min(fs, H * (mobile ? 0.3 : 0.44));
        ctx.font = `800 ${fs}px ${fontFamily}`;
        if ("letterSpacing" in c2) c2.letterSpacing = `${-0.045 * fs}px`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const x = W / 2 + (0.5 - t) * W * 0.05 + shift * W * 0.06;
        const b = box(frames[0].aspect);
        const y = b.y + b.h * (mobile ? 0.36 : 0.44);
        const wordFill = ctx.createLinearGradient(0, y - fs * 0.5, 0, y + fs * 0.5);
        wordFill.addColorStop(0, "#fb6013");
        wordFill.addColorStop(1, "#070707");
        ctx.fillStyle = wordFill;
        ctx.fillText(text, x, y);
        ctx.restore();
      };

      let off: HTMLCanvasElement | null = null;
      let offCtx: CanvasRenderingContext2D | null = null;
      const figure = (ci: number, pos: number, alpha: number, lift: number) => {
        if (alpha <= 0.002) return;
        const f = frames[ci];
        const img = f.nearest(pos);
        if (!img) return;
        const { x, y, w, h } = box(f.aspect);
        const dy = y + lift * H * 0.025;
        let src: CanvasImageSource = img;
        if (FEET.has(f.key)) {
          const iw = Math.max(1, Math.round(w)),
            ih = Math.max(1, Math.round(h));
          if (!off) {
            off = document.createElement("canvas");
            offCtx = off.getContext("2d")!;
          }
          if (off.width !== iw || off.height !== ih) {
            off.width = iw;
            off.height = ih;
          }
          const o = offCtx!;
          o.globalCompositeOperation = "source-over";
          o.clearRect(0, 0, iw, ih);
          o.drawImage(img, 0, 0, iw, ih);
          o.globalCompositeOperation = "destination-in";
          const g = o.createLinearGradient(0, ih * 0.88, 0, ih);
          g.addColorStop(0, "rgba(0,0,0,1)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          o.fillStyle = g;
          o.fillRect(0, 0, iw, ih);
          o.globalCompositeOperation = "source-over";
          src = off;
        }
        ctx.globalAlpha = alpha;
        ctx.drawImage(src, x, dy, w, h);
        ctx.globalAlpha = 1;
      };

      let target = 0,
        cur = 0,
        dirty = true,
        shown = 0,
        prev = -1,
        prevPos = 0,
        fadeStart = 0,
        lastChapter = -1,
        lastCue = -1;
      const posBy = new Array(N).fill(0);

      /** Draws one frame of the scene. Returns true while a cross-fade is still running. */
      const draw = (now: number) => {
        const { c, t, mv } = phase(cur);
        if (c !== shown) {
          prev = shown;
          prevPos = posBy[shown];
          shown = c;
          fadeStart = now;
        }
        let k = 1;
        if (prev >= 0) {
          k = clamp((now - fadeStart) / XFADE);
          if (k >= 1) prev = -1;
        }
        const e = ease(k);
        const pos = Math.round(mv * (frames[c].count - 1));
        posBy[c] = pos;

        ctx.clearRect(0, 0, W, H);
        if (prev >= 0) {
          word(CHAPTERS[prev].word, 1 - e, -e, 1);
          word(CHAPTERS[c].word, e, 1 - e, 0);
          figure(prev, prevPos, 1 - e, 0);
          figure(c, pos, e, 1 - e);
        } else {
          word(CHAPTERS[c].word, 1, 0, t);
          figure(c, pos, 1, 0);
        }


        // the Kora.X bar fills band by band
        fillRefs.current.forEach((el, i) => {
          if (!el) return;
          const v = i < c ? 1 : i === c ? t : 0;
          el.style.transform = `scaleX(${v})`;
        });

        if (c !== lastChapter) {
          lastChapter = c;
          setChapter(c);
        }
        const cueIdx = Math.min(3, Math.floor(mv * 4));
        if (cueIdx !== lastCue) {
          lastCue = cueIdx;
          setCue(cueIdx);
        }
        return prev >= 0;
      };

      let fading = false;
      const tick = () => {
        const diff = target - cur;
        if (Math.abs(diff) > 0.00005) {
          cur += diff * 0.22;
          dirty = true;
        } else if (cur !== target) {
          cur = target;
          dirty = true;
        }
        if (dirty || fading) {
          dirty = false;
          fading = draw(performance.now());
        }
      };

      size();
      const ro = new ResizeObserver(size);
      ro.observe(canvas);
      document.fonts?.load(`800 100px ${fontFamily}`).then(() => (dirty = true));

      // begin loading frames when the stage is a screen away: once the visitor starts
      // turning the tool in the hero, never in the first page load
      let stopLoading: (() => void) | null = null;
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting) && !stopLoading) {
            stopLoading = startLoading(frames, lite, () => (dirty = true));
            io.disconnect();
          }
        },
        { rootMargin: "100% 0px 100% 0px" }
      );
      io.observe(sectionRef.current!);

      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: () => "+=" + window.innerHeight * SCREENS,
        pin: pinRef.current,
        anticipatePin: 1,
        onUpdate: (self) => {
          target = self.progress;
        },
      });
      triggerRef.current = st;
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        ro.disconnect();
        io.disconnect();
        stopLoading?.();
        triggerRef.current = null;
      };
    },
    { scope: sectionRef, dependencies: [mode] }
  );

  const jump = (i: number) => {
    const st = triggerRef.current;
    if (!st) return;
    const p = LIGHTS + ((i + 0.02) / N) * (1 - LIGHTS - OUTRO);
    const y = st.start + (st.end - st.start) * p;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  if (mode === "still") {
    return (
      <section id="see-it" className="stage stage--still section" aria-labelledby="stage-title">
        <div className="wrap">
          <h2 id="stage-title" className="h2">
            Four movements, one tool
          </h2>
          <ol className="stills">
            {CHAPTERS.map((m, i) => (
              <li key={m.key} className="stills__item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/seq/${m.key}/poster.webp`} alt={`Meg in the ${m.word.toLowerCase()} position with Kora.X`} loading="lazy" width={SEQ[m.key].m[0]} height={SEQ[m.key].m[1]} />
                <h3>
                  <span className="stills__n">{i + 1}</span> {m.word}
                </h3>
                <p>{m.line}</p>
                <ul>
                  {m.cues.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  const m = CHAPTERS[chapter];
  return (
    <section id="see-it" ref={sectionRef} className="stage" aria-labelledby="stage-title">
      <div ref={pinRef} className="stage__pin">
        <div ref={sceneRef} className="stage__scene">
          <canvas ref={canvasRef} className="stage__canvas" aria-hidden="true" />
          <div className="stage__copy">
            <h2 id="stage-title" className="sr-only">
              The Kora.X Method in motion
            </h2>
            <p className="stage__count" aria-hidden="true">
              {chapter + 1} of {N}
            </p>
            <p className="stage__name" key={m.key}>
              {m.word}
            </p>
            <p className="stage__line" key={m.key + "-l"}>
              {m.line}
            </p>
          </div>
          <p className="stage__cue" aria-live="polite" key={m.key + cue}>
            <Glyph name="cue" className="stage__cue-glyph" />
            {m.cues[cue]}
          </p>
          <nav className="kbar" aria-label="Movements">
            <div className="kbar__bar">
              <span className="kbar__cap" aria-hidden="true" />
              {CHAPTERS.map((c, i) => (
                <button
                  key={c.key}
                  className={`kbar__seg${i === chapter ? " is-on" : ""}`}
                  onClick={() => jump(i)}
                  aria-current={i === chapter ? "step" : undefined}
                >
                  <span
                    className="kbar__fill"
                    ref={(el) => {
                      fillRefs.current[i] = el;
                    }}
                  />
                  <span className="kbar__label">{c.word}</span>
                </button>
              ))}
              <span className="kbar__cap" aria-hidden="true" />
            </div>
          </nav>
        </div>
      </div>
    </section>
  );
}
