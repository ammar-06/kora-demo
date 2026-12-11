import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LIFE_STAGES, STAGE_BY_SLUG, type StageSlug } from "@/lib/content";
import { Img } from "@/lib/img";
import RoutineStep from "@/components/RoutineStep";

export const dynamicParams = false;

export function generateStaticParams() {
  return LIFE_STAGES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = STAGE_BY_SLUG[slug as StageSlug];
  return { title: s ? `${s.title} | Kora.X` : "Kora.X" };
}

export default async function LifeStagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = STAGE_BY_SLUG[slug as StageSlug];
  if (!s) notFound();
  const total = s.routine.reduce((n, r) => n + r.minutes, 0);
  const others = LIFE_STAGES.filter((o) => o.slug !== s.slug);

  return (
    <article className={`life${s.calm ? " life--calm" : ""}`}>
      <header className="life__hero">
        <div className="wrap life__hero-grid">
          <div>
            <p className="life__back">
              <Link href="/#path">All life stages</Link>
            </p>
            <h1 className="life__title">{s.title}</h1>
            <p className="life__gives">{s.gives}</p>
          </div>
          <div className="life__media">
            <Img name={s.img} alt="" sizes="(min-width: 900px) 40vw, 100vw" priority />
          </div>
        </div>
      </header>

      <div className="wrap life__body">
        {s.providerNote && (
          <aside className="provider" aria-label="Safety note">
            <p className="provider__title">Check with your provider first</p>
            <p>
              This is general movement guidance, not medical advice. Talk to your provider before you start, and stop if
              anything feels wrong.
              {s.slug === "active-aging" && " Start seated, and have someone with you if that helps."}
            </p>
          </aside>
        )}

        <section className="life__story" aria-labelledby="story-title">
          <h2 id="story-title" className="h2">
            The story
          </h2>
          <p className="lede">{s.story}</p>
        </section>

        <section aria-labelledby="routine-title">
          <h2 id="routine-title" className="h2">
            Your first routine
          </h2>
          <p className="life__total">
            {s.routine.length} moves, about {total} minutes
          </p>
          <ol className="routine">
            {s.routine.map((r, i) => (
              <RoutineStep key={r.name} index={i + 1} step={r} />
            ))}
          </ol>
        </section>

        <section className="life__next" aria-labelledby="next-title">
          <h2 id="next-title" className="h2">
            Your next step
          </h2>
          <div className="life__actions">
            <a className="btn btn--orange btn--lg" href={s.next.href}>
              {s.next.label}
            </a>
            <Link className="btn btn--ghost btn--lg" href="/#get-it">
              Join the interest list
            </Link>
          </div>
        </section>

        <nav className="life__others" aria-label="Other life stages">
          <h2 className="h3">Other life stages</h2>
          <ul>
            {others.map((o) => (
              <li key={o.slug}>
                <a href={`/life/${o.slug}/`}>{o.chip}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </article>
  );
}
