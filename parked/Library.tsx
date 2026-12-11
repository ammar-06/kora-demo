"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LIBRARY, LIFE_STAGES, STAGE_BY_SLUG, type LibraryItem } from "@/lib/content";
import { useChosenStage } from "@/lib/store";
import { Img } from "@/lib/img";
import { getLenis } from "@/lib/motion";
import { PlayIcon, Rule } from "@/components/Icons";

const MOVES = [
  { v: "all", l: "All movements" },
  { v: "squat", l: "Squat" },
  { v: "lunge", l: "Lunge" },
  { v: "hinge", l: "Hinge" },
  { v: "reach", l: "Reach" },
  { v: "breath", l: "Breath" },
  { v: "basics", l: "Basics" },
];
const LEVELS = [
  { v: 0, l: "Any level" },
  { v: 1, l: "Level 1" },
  { v: 2, l: "Level 2" },
  { v: 3, l: "Level 3" },
];

export default function Library() {
  const chosen = useChosenStage();
  const [stage, setStage] = useState<string>("all");
  const [move, setMove] = useState("all");
  const [level, setLevel] = useState(0);
  const [open, setOpen] = useState<LibraryItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // A life stage picked in the hero becomes the library's starting filter.
  useEffect(() => {
    if (chosen) setStage(chosen);
  }, [chosen]);

  const items = useMemo(
    () =>
      LIBRARY.filter(
        (it) =>
          (stage === "all" || it.stages.includes(stage as LibraryItem["stages"][number])) &&
          (move === "all" || it.move === move) &&
          (level === 0 || it.level === level)
      ),
    [stage, move, level]
  );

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

  const clear = () => {
    setStage("all");
    setMove("all");
    setLevel(0);
  };

  return (
    <section id="learn" className="library section" aria-labelledby="library-title">
      <div className="wrap">
        <div className="library__head">
          <Rule />
          <h2 id="library-title" className="h2">
            Learn the Kora.X Method
          </h2>
          <p className="lede">
            Short videos for every life stage, body area and level. Filter to find yours. This is a sample of how the
            library will work.
          </p>
        </div>

        <div className="filters">
          <div className="filters__row" role="group" aria-label="Life stage">
            <button className={`chip${stage === "all" ? " is-on" : ""}`} aria-pressed={stage === "all"} onClick={() => setStage("all")}>
              Every stage
            </button>
            {LIFE_STAGES.map((s) => (
              <button
                key={s.slug}
                className={`chip${stage === s.slug ? " is-on" : ""}`}
                aria-pressed={stage === s.slug}
                onClick={() => setStage(s.slug)}
              >
                {s.chip}
              </button>
            ))}
          </div>
          <div className="filters__row" role="group" aria-label="Movement and level">
            {MOVES.map((m) => (
              <button key={m.v} className={`chip${move === m.v ? " is-on" : ""}`} aria-pressed={move === m.v} onClick={() => setMove(m.v)}>
                {m.l}
              </button>
            ))}
            <span className="filters__gap" aria-hidden="true" />
            {LEVELS.map((l) => (
              <button key={l.v} className={`chip${level === l.v ? " is-on" : ""}`} aria-pressed={level === l.v} onClick={() => setLevel(l.v)}>
                {l.l}
              </button>
            ))}
          </div>
        </div>

        <p className="library__count" aria-live="polite">
          {items.length === 1 ? "1 video" : `${items.length} videos`}
        </p>

        {/* A new list for every filter: the cards fade in where they belong and stay inside this section. */}
        <ul key={`${stage}-${move}-${level}`} className="lgrid">
          {items.map((it, i) => (
            <li key={it.id} className="lcard" style={{ ["--i" as string]: Math.min(i, 8) }}>
              <button className="lcard__btn" onClick={() => setOpen(it)} aria-haspopup="dialog">
                <span className="lcard__media">
                  <Img name={it.thumb} alt="" sizes="(min-width: 1100px) 22vw, (min-width: 700px) 30vw, 46vw" />
                  {it.clip && (
                    <span className="lcard__play">
                      <PlayIcon />
                    </span>
                  )}
                  <span className="lcard__time">{it.minutes}</span>
                  {it.members && <span className="lcard__lock">Members</span>}
                </span>
                <span className="lcard__kind">{it.kind}</span>
                <span className="lcard__title">{it.title}</span>
                <span className="lcard__meta">
                  <span>Level {it.level}</span>
                  <span>{it.area}</span>
                  {!it.needsTool && <span>No tool needed</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>

        {items.length === 0 && (
          <div className="library__empty">
            <p>No videos match these filters yet.</p>
            <button className="btn btn--ghost" onClick={clear}>
              Clear filters
            </button>
          </div>
        )}
      </div>

      <dialog ref={dialogRef} className="player" onClose={() => setOpen(null)} onClick={(e) => e.target === dialogRef.current && setOpen(null)}>
        {open && (
          <div className="player__inner">
            <div className="player__media">
              {open.clip ? (
                <video src={`/media/clips/${open.clip}.mp4`} autoPlay muted loop playsInline poster={`/img/${open.thumb}-480.webp`} />
              ) : (
                <Img name={open.thumb} alt="" sizes="(min-width: 900px) 40vw, 90vw" />
              )}
            </div>
            <div className="player__info">
              <p className="lcard__kind">
                {open.kind}, {open.minutes}
              </p>
              <h3 className="h3">{open.title}</h3>
              <dl className="player__facts">
                <div>
                  <dt>Level</dt>
                  <dd>{open.level}</dd>
                </div>
                <div>
                  <dt>Body area</dt>
                  <dd>{open.area}</dd>
                </div>
                <div>
                  <dt>Needs Kora.X</dt>
                  <dd>{open.needsTool ? "Yes" : "No"}</dd>
                </div>
                <div>
                  <dt>Access</dt>
                  <dd>{open.members ? "Members" : "Free"}</dd>
                </div>
              </dl>
              <p className="player__stages">For {open.stages.map((s) => STAGE_BY_SLUG[s].chip.toLowerCase()).join(", ")}.</p>
              {(open.easier || open.harder) && (
                <p className="player__prog">
                  {open.easier && <span>Easier: {open.easier}</span>}
                  {open.harder && <span>Harder: {open.harder}</span>}
                </p>
              )}
              {!open.clip && <p className="player__soon">The full video arrives with the Method library.</p>}
              <button className="btn btn--ghost" onClick={() => setOpen(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
