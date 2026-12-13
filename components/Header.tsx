"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "@/lib/content";
import { getLenis } from "@/lib/motion";
import { NavIcon, type NavIconName } from "@/components/Glyphs";
import PaintLink from "./PaintLink";
import styles from "./Header.module.css";

// the icon beside each link, by the section it points to
const NAV_ICON: Record<string, NavIconName> = { tool: "tool", method: "method", path: "people", "get-it": "join" };

/** Independently floating controls keep the space between them transparent. */
export default function Header() {
  const home = usePathname() === "/";
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const href = (h: string) => (home ? h.replace(/^\//, "") : h);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!home) return;
    // which link a section belongs to, grouped as in the footer
    const owner: Record<string, string | null> = {
      top: null,
      "move-well": "tool",
      "see-it": "tool",
      tool: "tool",
      path: "path",
      breathe: null,
      method: "method",
      partner: null,
      "get-it": "get-it",
    };
    const els = Object.keys(owner)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(owner[e.target.id] ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [home]);

  useEffect(() => {
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      document.documentElement.classList.add("no-scroll");
      menuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") { setOpen(false); toggleRef.current?.focus(); }
      };
      // the menu only exists on narrow screens; close it if the screen turns wide
      const wide = window.matchMedia("(min-width: 760px)");
      const onWide = () => wide.matches && setOpen(false);
      window.addEventListener("keydown", onKey);
      wide.addEventListener("change", onWide);
      return () => {
        window.removeEventListener("keydown", onKey);
        wide.removeEventListener("change", onWide);
      };
    }
    lenis?.start();
    document.documentElement.classList.remove("no-scroll");
  }, [open]);

  const close = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  return (
    <>
      <header className={`hdr ${styles.header}${scrolled || open ? " is-scrolled" : ""}`}>
        <div className={`hdr__bar ${styles.bar}`}>
          <PaintLink href={home ? "#top" : "/"} tone="logo" className={`hdr__logo ${styles.logo}`} aria-label="Kora.X home"
            contrastChildren={
              // Real dark artwork keeps the lettering readable over orange.
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/brand/logo-dark.webp" width={400} height={116} alt="" />
            }>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-light.webp" width={400} height={116} alt="" />
          </PaintLink>
          <nav className={`hdr__pill ${styles.navigation}`} aria-label="Main">
            {NAV.map((n) => {
              const id = n.href.split("#")[1];
              return (
                <PaintLink key={n.href} href={href(n.href)} tone={id === "get-it" ? "orange" : "neutral"} aria-current={active === id ? "true" : undefined}>
                  {n.label}
                </PaintLink>
              );
            })}
          </nav>
          <button
            ref={toggleRef}
            className="hdr__menu"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="hdr__menu-text">{open ? "Close" : "Menu"}</span>
            <span className="hdr__menu-lines" aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="menu__scrim" hidden={!open} onClick={close} aria-hidden="true" />
      <div id="site-menu" ref={menuRef} className={`menu${open ? " menu--open" : ""}`} hidden={!open}>
        <nav aria-label="Menu">
          {NAV.map((n, i) => (
            <a
              key={n.href}
              href={href(n.href)}
              onClick={close}
              className={i === NAV.length - 1 ? "menu__cta" : undefined}
              style={{ ["--i" as string]: i }}
            >
              <NavIcon name={NAV_ICON[n.href.split("#")[1]] ?? "tool"} />
              {n.label}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
