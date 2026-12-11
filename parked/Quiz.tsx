"use client";

import { useEffect, useRef, useState } from "react";
import { LIFE_STAGES, STAGE_BY_SLUG, type StageSlug } from "@/lib/content";
import { useChosenStage } from "@/lib/store";
import { CheckIcon, Rule } from "@/components/Icons";

type Answers = {
  who?: string;
  stage?: StageSlug;
  ok?: boolean;
  goal?: string;
  comfort?: "new" | "some" | "very";
  time?: 5 | 10 | 20;
  tool?: boolean;
};

const WHO = ["Me", "My child or students", "A client or team", "A family member"];
const GOALS = ["Feel my core and breath", "Reset from sitting", "Better form when I train", "Move with more confidence", "Ease back into movement"];

export default function Quiz() {
  const chosen = useChosenStage();
  const [a, setA] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const headRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (chosen) setA((x) => ({ ...x, stage: x.stage ?? chosen }));
  }, [chosen]);

  const needsNote = !!(a.stage && STAGE_BY_SLUG[a.stage].providerNote);
  const steps = ["who", "stage", ...(needsNote ? ["note"] : []), "goal", "comfort", "time", "tool", "result"] as const;
  const key = steps[Math.min(step, steps.length - 1)];
  const total = steps.length - 1;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headRef.current?.focus();
  }, [step]);

  const pick = (patch: Answers) => {
    setA((x) => ({ ...x, ...patch }));
    setTimeout(() => setStep((s) => s + 1), 160);
  };
  const restart = () => {
    setA({ stage: chosen ?? undefined });
    setStep(0);
  };

  const opt = (label: string, on: boolean, onClick: () => void, sub?: string) => (
    <button key={label} className={`qopt${on ? " is-on" : ""}`} aria-pressed={on} onClick={onClick}>
      <span>{label}</span>
      {sub && <small>{sub}</small>}
      <CheckIcon className="ico-check qopt__check" />
    </button>
  );

  let body: React.ReactNode = null;
  if (key === "who") {
    body = (
      <>
        <h3 className="qhead" tabIndex={-1} ref={headRef}>Who is this for?</h3>
        <div className="qopts">{WHO.map((w) => opt(w, a.who === w, () => pick({ who: w })))}</div>
      </>
    );
  } else if (key === "stage") {
    body = (
      <>
        <h3 className="qhead" tabIndex={-1} ref={headRef}>Which stage of life fits best?</h3>
        <div className="qopts qopts--wide">
          {LIFE_STAGES.map((s) => opt(s.chip, a.stage === s.slug, () => pick({ stage: s.slug, ok: false })))}
        </div>
      </>
    );
  } else if (key === "note") {
    body = (
      <>
        <h3 className="qhead" tabIndex={-1} ref={headRef}>Before you start</h3>
        <div className="qnote">
          <p>
            Kora.X sessions are general movement guidance, not medical advice. For pregnancy, postpartum, an injury or
            if you are an older adult, please check with your provider before you begin.
            {a.stage === "active-aging" && " Start seated, and have someone with you if that helps."}
          </p>
          <label className="qcheck">
            <input type="checkbox" checked={!!a.ok} onChange={(e) => setA((x) => ({ ...x, ok: e.target.checked }))} />
            <span>I understand and I will check with my provider.</span>
          </label>
          <button className="btn btn--orange" disabled={!a.ok} onClick={() => setStep((s) => s + 1)}>
            Continue
          </button>
        </div>
      </>
    );
  } else if (key === "goal") {
    body = (
      <>
        <h3 className="qhead" tabIndex={-1} ref={headRef}>What would you like most?</h3>
        <div className="qopts">{GOALS.map((g) => opt(g, a.goal === g, () => pick({ goal: g })))}</div>
      </>
    );
  } else if (key === "comfort") {
    body = (
      <>
        <h3 className="qhead" tabIndex={-1} ref={headRef}>How comfortable are you with movement?</h3>
        <div className="qopts">
          {opt("New to it", a.comfort === "new", () => pick({ comfort: "new" }), "Start gently")}
          {opt("Some experience", a.comfort === "some", () => pick({ comfort: "some" }), "I move a few times a week")}
          {opt("Very active", a.comfort === "very", () => pick({ comfort: "very" }), "I train most days")}
        </div>
      </>
    );
  } else if (key === "time") {
    body = (
      <>
        <h3 className="qhead" tabIndex={-1} ref={headRef}>How much time do you have most days?</h3>
        <div className="qopts">
          {([5, 10, 20] as const).map((t) => opt(`${t} minutes`, a.time === t, () => pick({ time: t })))}
        </div>
      </>
    );
  } else if (key === "tool") {
    body = (
      <>
        <h3 className="qhead" tabIndex={-1} ref={headRef}>Do you have a Kora.X?</h3>
        <div className="qopts">
          {opt("Not yet", a.tool === false, () => pick({ tool: false }), "Kora.X is not for sale yet")}
          {opt("Yes, I have one", a.tool === true, () => pick({ tool: true }))}
        </div>
      </>
    );
  } else {
    const s = STAGE_BY_SLUG[a.stage ?? "everyone"];
    const minutes = a.time ?? 10;
    const base = s.routine.reduce((n, r) => n + r.minutes, 0);
    const scale = minutes / base;
    const level = a.comfort === "very" ? 2 : 1;
    const week = [
      "Starter session",
      "Breath reset, 2 min",
      "Starter session",
      "Rest or an easy walk",
      level > 1 ? "Starter plus one harder move" : "Starter session",
      "Breath reset, 2 min",
      "Check in: how did it feel?",
    ];
    body = (
      <div className="qresult">
        <h3 className="qhead" tabIndex={-1} ref={headRef}>Your starting point</h3>
        <p className="qresult__lead">
          A {minutes}-minute {s.chip.toLowerCase()} session at level {level}
          {s.slug === "active-aging" ? ", starting seated" : ""}.
        </p>
        <ol className="qsession">
          {s.routine.map((r) => (
            <li key={r.name}>
              <span className="qsession__time">{Math.max(1, Math.round(r.minutes * scale))} min</span>
              <span className="qsession__name">{r.name}</span>
              <span className="qsession__cue">{r.cue}</span>
            </li>
          ))}
        </ol>
        <h4 className="qweek__title">Your first week</h4>
        <ol className="qweek">
          {week.map((d, i) => (
            <li key={i}>
              <span>Day {i + 1}</span>
              {d}
            </li>
          ))}
        </ol>
        <p className="qresult__tool">
          {a.tool
            ? "Use your Kora.X for every move."
            : "You can start today without Kora.X. When it launches, the same session adds the tool."}
        </p>
        <div className="qresult__actions">
          <a className="btn btn--orange" href="#get-it">
            Join the interest list
          </a>
          <a className="btn btn--ghost" href={`/life/${s.slug}/`}>
            Open the {s.chip.toLowerCase()} page
          </a>
          <button className="btn btn--text" onClick={restart}>
            Change my path
          </button>
        </div>
      </div>
    );
  }

  return (
    <section id="path" className="quiz section" aria-labelledby="quiz-title">
      <div className="wrap quiz__grid">
        <div className="quiz__intro">
          <Rule />
          <h2 id="quiz-title" className="h2">
            Find your starting point
          </h2>
          <p className="lede">Six quick questions, about a minute. Your answers stay on this device.</p>
          {key !== "result" && (
            <div className="qprogress" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1} aria-label={`Question ${step + 1} of ${total}`}>
              {Array.from({ length: total }).map((_, i) => (
                <span key={i} className={i <= step ? "is-on" : ""} />
              ))}
            </div>
          )}
        </div>
        <div className="quiz__card" key={key}>
          {body}
          {step > 0 && key !== "result" && (
            <button className="btn btn--text qback" onClick={() => setStep((s) => Math.max(0, s - 1))}>
              Back
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
