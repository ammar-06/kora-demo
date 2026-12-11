import { Img } from "@/lib/img";
import { PlayLine } from "@/components/Icons";

/**
 * "A new way to move well", after the partner design: Meg in a lunge with Kora.X, and one plain promise.
 * Meg is her own layer over the empty studio, so on laptops her shoes can step past the foot of this
 * section onto the exercises below, with a soft shadow under them.
 */
export default function Intro() {
  return (
    <section id="move-well" className="intro section" aria-labelledby="intro-title">
      <div className="intro__frame">
        <div className="intro__media">
          <Img name="intro-studio" alt="" sizes="(min-width: 900px) 104vw, 225vw" />
        </div>
        <div className="intro__figure">
          <Img
            name="intro-figure"
            alt="Meg Weatherman in a deep lunge, holding Kora.X out in front with both hands"
            sizes="(min-width: 900px) 104vw, 225vw"
          />
        </div>
        {/* where her shoe shadow ends: SectionSnap keeps the exercises' resting point clear of it */}
        <span className="intro__floor" aria-hidden="true" />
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
