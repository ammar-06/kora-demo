"use client";

import { Img } from "@/lib/img";
import { setPartnerMode } from "@/lib/store";
import { Arrow } from "@/components/Icons";
import { Glyph, type GlyphName } from "@/components/Glyphs";

const WHO: { label: string; glyph: GlyphName }[] = [
  { label: "Schools", glyph: "cap" },
  { label: "Coaches", glyph: "whistle" },
  { label: "Clinics", glyph: "clinic" },
  { label: "Organizations", glyph: "group" },
];

/** "Bring Kora.X to your community", after the partner design: a full-bleed photo under a dark overlay. */
export default function Community() {
  return (
    <section id="partner" className="community section" aria-labelledby="community-title">
      <div className="community__media" aria-hidden="true">
        <Img name="community" alt="" sizes="100vw" />
      </div>
      <div className="wrap community__inner">
        <h2 id="community-title" className="h2 community__title">
          Bring Kora.X to your community
        </h2>
        <ul className="community__who">
          {WHO.map((w, i) => (
            <li key={w.label} className="g-host">
              <Glyph name={w.glyph} delay={i * 0.14} />
              {w.label}
            </li>
          ))}
        </ul>
        <p className="community__text">Let&rsquo;s create meaningful movement opportunities together.</p>
        <a className="btn btn--cta" href="#get-it" onClick={() => setPartnerMode(true)}>
          Partner With Kora.X
          <Arrow />
        </a>
      </div>
    </section>
  );
}
