"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { setPartnerMode, usePartnerMode } from "@/lib/store";
import { getLenis, prefersReducedMotion } from "@/lib/motion";
import MagneticCTA from "./MagneticCTA";
import styles from "./JoinList.module.css";

const subscribeClient = () => () => {};
/** One preview form; both interests travel through the same validation/submission. */
export default function JoinList() {
  const partner = usePartnerMode(), [product, setProduct] = useState(true);
  const [error, setError] = useState(""), [preview, setPreview] = useState("");
  const root = useRef<HTMLDivElement>(null), email = useRef<HTMLInputElement>(null), firstInterest = useRef<HTMLInputElement>(null);
  const client = useSyncExternalStore(subscribeClient, () => true, () => false);
  useEffect(() => {
    let dead = false;
    const reveal = (hash: string, initial = false) => {
      if (hash !== "#get-it" && hash !== "#partner") return;
      if (hash === "#partner") setPartnerMode(true); else setProduct(true);
      root.current!.dataset.direct = "true";
      requestAnimationFrame(() => {
        if (dead) return;
        const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr")) || 76;
        const top = root.current!.getBoundingClientRect().top + scrollY - header - 24;
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(top, { immediate: initial, duration: .9 });
        else scrollTo({ top, behavior: initial || prefersReducedMotion() ? "auto" : "smooth" });
      });
    };
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]"); if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !["#get-it", "#partner"].includes(url.hash)) return;
      event.preventDefault(); history.pushState(null, "", url.hash); reveal(url.hash);
    };
    const hash = () => reveal(location.hash);
    document.fonts.ready.then(() => { if (!dead) reveal(location.hash, true); });
    document.addEventListener("click", click); window.addEventListener("hashchange", hash);
    return () => { dead = true; document.removeEventListener("click", click); window.removeEventListener("hashchange", hash); };
  }, []);
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setPreview("");
    const data = new FormData(event.currentTarget), interests = data.getAll("interests");
    if (!interests.length) { setError("Choose at least one interest."); firstInterest.current?.focus(); return; }
    if (!email.current!.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email") || "").trim())) {
      setError("Enter a valid email address like name@example.com."); email.current?.focus(); return;
    }
    setError("");
    const labels = interests.map(value => value === "product" ? "Early Product Access" : "Community Partnerships");
    setPreview(`Preview checked for ${labels.join(" and ")}. Nothing was sent or stored.`);
  };
  return <div ref={root} id="get-it" className={styles.registration} data-community-form tabIndex={-1} aria-label="Join the movement">
    <p className={styles.invitation}>A new way to move is coming. Let’s move together.</p>
    <form onSubmit={submit} noValidate aria-describedby="movement-privacy" className={styles.form}>
      <fieldset disabled={!client} className={styles.fields}>
        <legend className="sr-only">Choose at least one interest</legend>
        <div className={styles.interests}>
          <label><input ref={firstInterest} type="checkbox" name="interests" value="product" checked={product} onChange={e => { setProduct(e.target.checked); setError(""); setPreview(""); }} aria-describedby={error ? "movement-error" : undefined} />Early Product Access</label>
          <label><input type="checkbox" name="interests" value="partnership" checked={partner} onChange={e => { setPartnerMode(e.target.checked); setError(""); setPreview(""); }} aria-describedby={error ? "movement-error" : undefined} />Community Partnerships</label>
        </div>
        <div className={styles.row}>
          <label className="sr-only" htmlFor="movement-email">Email address</label>
          <input ref={email} className={styles.email} id="movement-email" name="email" type="email" required autoComplete="email" inputMode="email" placeholder="Your email address" aria-invalid={error.includes("email") || undefined} aria-describedby={error ? "movement-error movement-privacy" : "movement-privacy"} onChange={() => { setError(""); setPreview(""); }} />
          <MagneticCTA type="submit">Join the Movement</MagneticCTA>
        </div>
      </fieldset>
      {error && <p id="movement-error" role="alert" className={styles.error}>{error}</p>}
      {preview && <p role="status" className={styles.feedback}>{preview}</p>}
      <p id="movement-privacy" className={styles.privacy}>Kora.X updates only. Unsubscribe anytime. Preview only: nothing is sent yet.</p>
      <noscript><p className={styles.privacy}>Enable JavaScript to check this preview form. Nothing is sent or stored.</p></noscript>
    </form>
  </div>;
}
