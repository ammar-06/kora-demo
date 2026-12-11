import { FOOTER_COLS, SOCIAL } from "@/lib/content";
import { SocialIcon } from "@/components/Icons";
import BackToTop from "@/components/BackToTop";

/** The partner design's footer: the logo and line, four columns of links, and Meg's social profiles. */
export default function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr__grid">
          <div className="ftr__brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="ftr__logo" src="/brand/logo-light.webp" width={400} height={116} alt="Kora.X" loading="lazy" />
            <p className="ftr__tag">Movement for spine, core and breath</p>
          </div>
          <span className="ftr__div" aria-hidden="true" />
          <nav className="ftr__cols" aria-label="Footer">
            {FOOTER_COLS.map((c) => (
              <div key={c.title} className="ftr__col">
                <h2 className="ftr__head">{c.title}</h2>
                <ul>
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} {...(l.href.startsWith("http") ? { rel: "noopener" } : {})}>
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <span className="ftr__div" aria-hidden="true" />
          <ul className="ftr__social" aria-label="Meg on social media">
            {SOCIAL.map((s) => (
              <li key={s.key}>
                <a href={s.href} rel="noopener" aria-label={s.label}>
                  <SocialIcon name={s.key} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="ftr__base">
          <p>&copy; 2026 Change With Meg LLC. Kora.X&trade; is patent pending.</p>
          <p>Preview build. Not the live site.</p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
