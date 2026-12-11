"use client";

import { PATH_CARDS } from "@/lib/content";
import { Img } from "@/lib/img";
import { useChosenStage } from "@/lib/store";
import { Arrow } from "@/components/Icons";
import { Glyph, type GlyphName } from "@/components/Glyphs";

const GLYPH: Record<string, GlyphName> = {
  "first-steps": "school",
  pregnancy: "heart",
  desk: "desk",
  athletes: "lift",
  returning: "return",
  "active-aging": "steps",
};

/** "Find your movement path", after the partner design: one card per stage of life, each opening its own page. */
export default function Paths() {
  const chosen = useChosenStage();
  return (
    <section id="path" className="paths section" aria-labelledby="paths-title">
      <div className="wrap">
        <div className="paths__head">
          <h2 id="paths-title" className="h2">
            Find your movement path
          </h2>
          <p className="paths__note">One tool for every stage of life</p>
        </div>
        <ul className="pcards">
          {PATH_CARDS.map((c, i) => (
            <li
              key={c.slug}
              className={`pcard${chosen === c.slug ? " is-chosen" : ""}`}
              style={{ ["--focus" as string]: c.focus }}
            >
              <a className="pcard__link g-host" href={`/life/${c.slug}/`}>
                <Img name={c.img} alt="" sizes="(min-width: 1000px) 15vw, (min-width: 640px) 31vw, 46vw" />
                <span className="pcard__glyph">
                  <Glyph name={GLYPH[c.slug] ?? "steps"} delay={i * 0.12} />
                </span>
                <span className="pcard__label">{c.label}</span>
                <Arrow className="ico-arrow pcard__arrow" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
