"use client";

import { useRef, useState } from "react";
import { Arrow, CheckIcon } from "@/components/Icons";
import { Glyph } from "@/components/Glyphs";
import { setPartnerMode, usePartnerMode } from "@/lib/store";

/** "Stay in the loop", after the partner design: one email field and one button. */
export default function JoinList() {
  const partner = usePartnerMode();
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter an email address like name@example.com.");
      inputRef.current?.focus();
      return;
    }
    setError("");
    setSent(email);
  };

  return (
    <section id="get-it" className="loop section" aria-labelledby="loop-title">
      <div className="wrap loop__grid">
        <h2 id="loop-title" className="loop__title">
          <Glyph name="loop" className="loop__glyph" />
          Stay in the loop
        </h2>
        <p className="loop__text">
          {partner
            ? "Tell us where to reach you and we will set up a call about bringing Kora.X to your school, team or clinic."
            : "Get updates, early access and product news as we move toward launch."}
        </p>

        {sent ? (
          <div className="loop__done" role="status">
            <CheckIcon className="ico-check loop__check" />
            <p>
              <strong>{partner ? "Partnership request received." : "You are on the list."}</strong> We will email {sent}{" "}
              when there is news. In this preview nothing is sent yet.
            </p>
          </div>
        ) : (
          <form className="loop__form" onSubmit={submit} noValidate>
            <label className="sr-only" htmlFor="f-email">
              Email address
            </label>
            <span className="loop__field">
              <Glyph name="mail" />
              <input
                ref={inputRef}
                id="f-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="Enter your email"
                aria-invalid={!!error}
                aria-describedby={error ? "e-email loop-fine" : "loop-fine"}
              />
            </span>
            <button className="btn btn--cta" type="submit">
              {partner ? "Request a Partner Call" : "Join the Interest List"}
              <Arrow />
            </button>
            {error && (
              <p id="e-email" className="loop__err">
                {error}
              </p>
            )}
            <p id="loop-fine" className="loop__fine">
              We only email about Kora.X, and you can unsubscribe any time. Preview only: nothing is sent yet.
              {partner && (
                <>
                  {" "}
                  <button type="button" className="loop__switch" onClick={() => setPartnerMode(false)}>
                    Just join the list instead
                  </button>
                </>
              )}
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
