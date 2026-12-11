"use client";

import { Img } from "@/lib/img";
import { BreathIcon, CoreIcon, SpineIcon, useInView } from "@/components/Icons";

const FEATURES = [
  { key: "spine", title: "Spine", text: "Support natural alignment.", Icon: SpineIcon },
  { key: "core", title: "Core", text: "Build strength and stability.", Icon: CoreIcon },
  { key: "breath", title: "Breath", text: "Move, breathe and feel it work.", Icon: BreathIcon },
];

/** Meet Kora.X, after the partner design: what it is, what you feel, and a close-up of the tool. */
export default function Tool() {
  const [ref, inView] = useInView<HTMLUListElement>("0px 0px -18% 0px");
  return (
    <section id="tool" className="tool section" aria-labelledby="tool-title">
      <div className="wrap tool__grid">
        <div className="tool__intro">
          <h2 id="tool-title" className="h2">
            Meet Kora.X
          </h2>
          <p className="tool__lede">A simple, versatile tool that helps you move with more connection, control and confidence.</p>
        </div>
        <span className="tool__divider" aria-hidden="true" />
        <ul ref={ref} className={`feats${inView ? " is-in" : ""}`}>
          {FEATURES.map(({ key, title, text, Icon }, i) => (
            <li key={key} className="feat" style={{ ["--f" as string]: i }}>
              <span className="feat__icon">
                <Icon />
              </span>
              <span className="feat__text">
                <span className="feat__title">{title}</span>
                <span className="feat__desc">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="tool__media">
        <Img name="kx-closeup" alt="Close-up of the Kora.X tool: black fabric with an orange and a blue band" sizes="(min-width: 1000px) 46vw, 100vw" />
      </div>
    </section>
  );
}
