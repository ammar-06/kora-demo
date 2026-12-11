import { Img } from "@/lib/img";
import { PlayLine } from "@/components/Icons";

/** "A new way to move well", after the partner design: Meg in a lunge with Kora.X, and one plain promise. */
export default function Intro() {
  return (
    <section id="move-well" className="intro section" aria-labelledby="intro-title">
      <div className="intro__media">
        <Img
          name="intro-lunge"
          alt="Meg Weatherman in a deep lunge, holding Kora.X out in front with both hands"
          sizes="(min-width: 900px) 60vw, 100vw"
        />
      </div>
      <div className="wrap intro__grid">
        <div className="intro__copy">
          <h2 id="intro-title" className="h2">
            A new way to move well.
          </h2>
          <p className="intro__text">Kora.X brings the spine, core and breath together through simple, effective movement.</p>
          <a className="intro__play" href="#see-it">
            <PlayLine />
            See Kora.X in Motion
          </a>
        </div>
      </div>
    </section>
  );
}
