"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "@/lib/content";
import { getLenis } from "@/lib/motion";
import { NavIcon, Roll, type NavIconName } from "@/components/Glyphs";

// the icon beside each link, by the section it points to
const NAV_ICON: Record<string, NavIconName> = { tool: "tool", method: "method", path: "people", "get-it": "join" };

/**
 * The partner design's navbar: the logo on the left, a white pill of links on the right.
 * It stays on screen the whole time, marks the section you are in, and gains a dark
 * backdrop once you scroll so the logo stays readable over the light sections.
 */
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
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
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
      <header className={`hdr${scrolled || open ? " is-scrolled" : ""}`}>
        <div className="hdr__bar">
          <a href={home ? "#top" : "/"} className="hdr__logo" aria-label="Kora.X home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-light.webp" width={400} height={116} alt="Kora.X" />
          </a>
          <nav className="hdr__pill" aria-label="Main">
            {NAV.map((n) => {
              const id = n.href.split("#")[1];
              return (
                <a key={n.href} href={href(n.href)} aria-current={active === id ? "true" : undefined}>
                  <NavIcon name={NAV_ICON[id] ?? "tool"} />
                  <Roll text={n.label} />
                </a>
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
