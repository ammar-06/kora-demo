"use client";

import { useEffect, useRef, useState } from "react";
import { METHOD_STEPS } from "@/lib/content";
import { Img } from "@/lib/img";
import { getLenis } from "@/lib/motion";
import { PlayIcon, useInView } from "@/components/Icons";
import { Glyph, type GlyphName } from "@/components/Glyphs";

const STEP_GLYPHS: GlyphName[] = ["sprout", "blocks", "climb"];

type Step = (typeof METHOD_STEPS)[number];

/** The Kora.X Method in three steps, after the partner design. Each card plays Meg's clip. */
export default function Method() {
  const [open, setOpen] = useState<Step | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [listRef, inView] = useInView<HTMLOListElement>();

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      getLenis()?.stop();
    }
    if (!open && d.open) d.close();
    if (!open) getLenis()?.start();
  }, [open]);


  return (
    <section id="method" className="method section" aria-labelledby="method-title">
      <div className="wrap method__grid">
        <div className="method__intro">
          <h2 id="method-title" className="h2">
            A simple, progressive approach
          </h2>
          <p className="method__text">
            A step-by-step method that teaches you how to use Kora.X with intention, from your first session to
            long-term movement.
          </p>
        </div>

        <ol ref={listRef} className={`mcards${inView ? " is-in" : ""}`}>
          {METHOD_STEPS.map((s, i) => (
            <li key={s.key} className="mcard" style={{ ["--i" as string]: i }}>
              <button className="mcard__btn g-host" onClick={() => setOpen(s)} aria-haspopup="dialog">
                <span className="sr-only">Play </span>
                <span className="mcard__media">
                  <Img name={s.img} alt="" sizes="(min-width: 640px) 31vw, 80vw" />
                  <span className="mcard__play">
                    <PlayIcon />
                  </span>
                  <span className="mcard__badge">Step {i + 1}</span>
                </span>
                <span className="mcard__title">
                  <Glyph name={STEP_GLYPHS[i] ?? "sprout"} delay={0.3 + i * 0.18} />
                  {s.title}
                </span>
                <span className="mcard__text">{s.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <dialog
        ref={dialogRef}
        className="player"
        aria-labelledby="method-player-title"
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialogRef.current && setOpen(null)}
      >
        {open && (
          <div className="player__inner">
            <div className="player__media">
              <video
                src={`/media/clips/${open.clip}.mp4`}
                poster={`/seq/${open.poster}/poster.webp`}
                autoPlay
                muted
                loop
                playsInline
              />
            </div>
            <div className="player__info">
              <h3 id="method-player-title" className="h3">
                {open.title}
              </h3>
              <p className="player__lead">{open.text}</p>
              <p className="player__stages">The full lessons arrive with the Kora.X Method. This clip shows the movement.</p>
              <div className="player__actions">
                <a className="btn btn--cta" href="#get-it" onClick={() => setOpen(null)}>
                  Join the interest list
                </a>
                <button className="btn btn--ghost" onClick={() => setOpen(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
