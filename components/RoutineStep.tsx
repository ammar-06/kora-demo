"use client";

import { useState } from "react";
import assets from "@/lib/assets.json";
import type { MoveKey } from "@/lib/content";

const SEQ = assets.seq as Record<string, { m: number[] }>;
const CLIPS = new Set(["squat", "lunge", "hinge", "reach"].filter((k) => SEQ[k]));

export default function RoutineStep({
  index,
  step,
}: {
  index: number;
  step: { move: MoveKey; name: string; cue: string; minutes: number };
}) {
  const [playing, setPlaying] = useState(false);
  const hasClip = CLIPS.has(step.move);

  return (
    <li className="rstep">
      <div className="rstep__media">
        {step.move === "breath" ? (
          <div className="mini-orb" aria-hidden="true">
            <span />
          </div>
        ) : hasClip && playing ? (
          <video src={`/media/clips/${step.move}.mp4`} autoPlay muted loop playsInline />
        ) : hasClip ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/seq/${step.move}/poster.webp`} alt="" width={SEQ[step.move].m[0]} height={SEQ[step.move].m[1]} loading="lazy" />
        ) : null}
        {hasClip && (
          <button className="rstep__play" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
            {playing ? "Pause" : "Watch the move"}
          </button>
        )}
      </div>
      <div className="rstep__body">
        <p className="rstep__n">Step {index}</p>
        <h3 className="rstep__name">{step.name}</h3>
        <p className="rstep__cue">{step.cue}</p>
        <p className="rstep__time">{step.minutes} min</p>
      </div>
    </li>
  );
}
