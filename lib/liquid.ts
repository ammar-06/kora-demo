/** Canvas 2D liquid mask: seed + origin + progress define identical geometry
 * in both directions. No clock or random calls enter the boundary function. */
type Point = { x: number; y: number };
type Options = { group: string; image?: boolean; sequence?: boolean; fill?: string; toggle?: boolean; forward: number; reverse: number };
const groups = new Map<string, Set<LiquidControl>>();
let cycle = 0;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const noise = (seed: number, n: number) => { const v = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
const number = (v: number) => v.toFixed(2);

export function liquidBoundary(width: number, height: number, origin: Point, seed: number, progress: number) {
  if (progress <= 0) return "M0 0Z";
  if (progress >= 1) return `M0 0H${width}V${height}H0Z`;
  const x = origin.x * width, y = origin.y * height;
  const reach = Math.max(Math.hypot(x, y), Math.hypot(width - x, y), Math.hypot(x, height - y), Math.hypot(width - x, height - y));
  const radius = reach * 1.4 * progress;
  const points: Point[] = [], samples = 88;
  for (let i = 0; i < samples; i++) {
    const angle = i / samples * Math.PI * 2;
    const wave = .13 * Math.sin(angle * 3 + noise(seed, 1) * 6.28 + progress * .7)
      + .075 * Math.sin(angle * 5 + noise(seed, 2) * 6.28 - progress * .5)
      + .04 * Math.sin(angle * 9 + noise(seed, 3) * 6.28)
      + .022 * Math.sin(angle * 13 + noise(seed, 4) * 6.28);
    const r = radius * (1 + wave);
    points.push({ x: x + Math.cos(angle) * r, y: y + Math.sin(angle) * r });
  }
  let d = `M${number(points[0].x)} ${number(points[0].y)}`;
  for (let i = 0; i < samples; i++) {
    const previous = points[(i + samples - 1) % samples], a = points[i], b = points[(i + 1) % samples], next = points[(i + 2) % samples];
    d += `C${number(a.x + (b.x - previous.x) / 6)} ${number(a.y + (b.y - previous.y) / 6)} ${number(b.x - (next.x - a.x) / 6)} ${number(b.y - (next.y - a.y) / 6)} ${number(b.x)} ${number(b.y)}`;
  }
  d += "Z";
  // Droplets grow ahead of the front and merge into it. All subpaths use
  // clockwise winding, producing a union rather than holes at intersections.
  for (let i = 0; i < 9; i++) {
    const birth = .08 + i * .075, t = clamp((progress - birth) / .13);
    if (!t) continue;
    const angle = noise(seed, i + 10) * Math.PI * 2, distance = reach * (birth * 1.4 + .12);
    const dx = x + Math.cos(angle) * distance, dy = y + Math.sin(angle) * distance;
    const r = reach * (.018 + noise(seed, i + 30) * .025) * t * t * (3 - 2 * t);
    d += `M${number(dx + r)} ${number(dy)}A${number(r)} ${number(r)} 0 1 1 ${number(dx - r)} ${number(dy)}A${number(r)} ${number(r)} 0 1 1 ${number(dx + r)} ${number(dy)}Z`;
  }
  return d;
}

export class LiquidControl {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private image: HTMLImageElement | null;
  private contrast: HTMLElement | null;
  private progress = 0;
  private target = 0;
  private origin: Point = { x: .5, y: .5 };
  private seed = 1;
  private width = 0;
  private height = 0;
  private ratio = 1;
  private frame = 0;
  private ready: boolean;
  private dead = false;
  private visible = true;
  private pointerFocus = false;
  private preference = matchMedia("(prefers-reduced-motion: reduce)");
  private fine = matchMedia("(hover: hover) and (pointer: fine)");
  private resizeObserver: ResizeObserver;
  private intersectionObserver: IntersectionObserver;
  private listeners: Array<() => void> = [];
  constructor(private host: HTMLElement, private options: Options) {
    this.canvas = host.querySelector<HTMLCanvasElement>("[data-liquid-canvas]")!;
    this.ctx = this.canvas.getContext("2d")!;
    this.image = options.image ? host.querySelector<HTMLImageElement>("[data-liquid-image] img") : null;
    this.contrast = host.querySelector<HTMLElement>("[data-liquid-contrast]");
    this.ready = !options.image;
    const group = groups.get(options.group) || new Set(); group.add(this); groups.set(options.group, group);
    const listen = (el: EventTarget, type: string, fn: EventListener) => { el.addEventListener(type, fn); this.listeners.push(() => el.removeEventListener(type, fn)); };
    listen(host, "pointerenter", ((e: PointerEvent) => {
      if ((e.pointerType === "mouse" || e.pointerType === "pen") && this.fine.matches) {
        const r = host.getBoundingClientRect();
        this.activate(true, { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) });
      }
    }) as EventListener);
    listen(host, "pointerleave", ((e: PointerEvent) => { if (e.pointerType !== "touch") this.activate(false); }) as EventListener);
    listen(host, "pointerdown", (() => { this.pointerFocus = true; }) as EventListener);
    listen(host, "focus", (() => { if (!this.pointerFocus && host.matches(":focus-visible")) this.activate(true); }) as EventListener);
    listen(host, "blur", (() => { this.pointerFocus = false; this.activate(false); }) as EventListener);
    listen(host, "keydown", ((e: KeyboardEvent) => { this.pointerFocus = false; if (e.key === "Escape") { this.activate(false); e.stopPropagation(); } }) as EventListener);
    if (options.toggle) listen(host, "click", ((event: MouseEvent) => {
      const e = event as PointerEvent;
      // Native target state is synchronous. Touch focus cannot double-toggle
      // the later compatibility click through a stale React render closure.
      if (e.detail === 0 || e.pointerType === "touch" || !this.fine.matches) {
        const r = host.getBoundingClientRect();
        this.activate(!this.target, e.detail ? { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) } : undefined);
      }
    }) as EventListener);
    listen(this.preference, "change", (() => this.animate()) as EventListener);
    listen(document, "visibilitychange", (() => this.animate()) as EventListener);
    this.resizeObserver = new ResizeObserver(() => this.resize()); this.resizeObserver.observe(host);
    this.intersectionObserver = new IntersectionObserver(([entry]) => { this.visible = entry.isIntersecting; this.animate(); }, { rootMargin: "40px" });
    this.intersectionObserver.observe(host);
    this.resize(); host.dataset.liquid = "ready"; this.publish();
    if (this.image) {
      const decode = () => this.image!.decode().then(() => {
        if (!this.dead && !this.ready) { this.ready = true; this.animate(); }
      }).catch(() => { if (!this.dead && !this.ready) host.dataset.liquidAsset = "unavailable"; });
      // decode() also waits for an in-flight resource. Do not depend on a load
      // event that may already have been delivered during hydration/preloading.
      void decode();
      listen(this.image, "load", (() => { if (!this.ready) void decode(); }) as EventListener);
    }
  }
  private activate(active: boolean, origin?: Point) {
    // Input can arrive before an IntersectionObserver delivery after scrolling.
    // Refresh visibility once per interaction; never force layout in the RAF.
    const bounds = this.host.getBoundingClientRect();
    this.visible = bounds.bottom > 0 && bounds.top < innerHeight && bounds.right > 0 && bounds.left < innerWidth;
    if (active) {
      for (const other of groups.get(this.options.group) || []) if (other !== this) other.activate(false);
      if (this.progress === 0 && this.target === 0) { this.origin = origin || { x: .5, y: .5 }; this.seed = this.options.sequence ? crypto.getRandomValues(new Uint32Array(1))[0] : ++cycle; }
    }
    const target = active ? 1 : 0;
    if (target === this.target) return;
    this.target = target;
    if (this.options.toggle) this.host.setAttribute("aria-pressed", String(active));
    if (this.options.sequence) {
      this.host.closest<HTMLElement>("[data-foundation]")?.setAttribute("data-liquid-active", String(active));
      this.host.dispatchEvent(new CustomEvent("liquidtarget", { bubbles: true, detail: active }));
    }
    this.publish(); this.animate();
  }
  private publish() {
    this.host.dataset.liquidProgress = this.progress.toFixed(4);
    this.host.dataset.paintProgress = this.progress.toFixed(4);
    this.host.dataset.liquidTarget = String(this.target);
    this.host.dataset.liquidOrigin = `${this.origin.x.toFixed(4)},${this.origin.y.toFixed(4)}`;
    this.host.dataset.liquidSeed = String(this.seed);
    this.host.dataset.liquidRunning = this.frame ? "true" : "false";
    this.host.dataset.liquidVisible = String(this.visible);
    if (this.ready) this.host.dataset.liquidAsset = "ready";
    else if (this.host.dataset.liquidAsset !== "unavailable") this.host.dataset.liquidAsset = "pending";
  }
  private resize() {
    const width = this.host.clientWidth, height = this.host.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, this.options.image ? 1.5 : 2);
    if (width === this.width && height === this.height && ratio === this.ratio) return;
    this.width = width; this.height = height; this.ratio = ratio;
    this.canvas.width = Math.round(width * ratio); this.canvas.height = Math.round(height * ratio); this.draw();
  }
  private animate() {
    cancelAnimationFrame(this.frame); this.frame = 0;
    if (this.dead) return;
    if (this.preference.matches) { this.progress = this.target; this.draw(); this.publish(); return; }
    if (!this.visible || document.hidden || !this.ready || this.progress === this.target) { this.publish(); return; }
    const from = this.progress, to = this.target, start = performance.now();
    const duration = (to ? this.options.forward : this.options.reverse) * Math.abs(to - from);
    const tick = (now: number) => {
      const t = clamp((now - start) / Math.max(1, duration));
      this.progress = t === 1 ? to : from + (to - from) * (.5 - .5 * Math.cos(Math.PI * t));
      this.draw(); this.frame = t < 1 ? requestAnimationFrame(tick) : 0; this.publish();
    };
    this.frame = requestAnimationFrame(tick); this.publish();
  }
  private draw() {
    const { ctx, width, height, progress } = this;
    if (!width || !height) return;
    // Use the rounded backing store's exact scale: fractional CSS widths at
    // capped DPR must not leave a half-pixel fringe at a completed endpoint.
    ctx.setTransform(this.canvas.width / width, 0, 0, this.canvas.height / height, 0, 0); ctx.clearRect(0, 0, width, height);
    const d = liquidBoundary(width, height, this.origin, this.seed, progress);
    if (this.contrast) this.contrast.style.clipPath = progress === 1 ? "none" : `path("${d}")`;
    this.host.style.setProperty("--liquid-scale", String(1 + .045 * progress));
    if (!progress || !width || !height || !this.ready) return;
    if (this.options.sequence && this.image?.naturalWidth) {
      // Cards only: original -> opaque orange -> full-bleed alternate. Both
      // stages retrace the same seeded geometry and actual entry coordinates.
      const cover = clamp(progress / .5), reveal = clamp((progress - .6) / .4);
      ctx.save(); if (cover < 1) ctx.clip(new Path2D(liquidBoundary(width, height, this.origin, this.seed, cover)));
      ctx.fillStyle = this.options.fill || "#FB6013"; ctx.fillRect(0, 0, width, height); ctx.restore();
      if (reveal > 0) {
        ctx.save(); if (reveal < 1) ctx.clip(new Path2D(liquidBoundary(width, height, this.origin, this.seed, reveal)));
        const scale = Math.max(width / this.image.naturalWidth, height / this.image.naturalHeight) * (1 + .045 * progress);
        const w = this.image.naturalWidth * scale, h = this.image.naturalHeight * scale;
        ctx.drawImage(this.image, (width - w) / 2, (height - h) / 2, w, h); ctx.restore();
      }
      return;
    }
    ctx.save(); if (progress !== 1) ctx.clip(new Path2D(d));
    if (this.image?.naturalWidth) {
      // One composed artwork inside the same liquid mask: an orange ground
      // and the authentic alternate photo, contained without recoloring it.
      ctx.fillStyle = this.options.fill || "#FB6013"; ctx.fillRect(0, 0, width, height);
      const inset = Math.min(width, height) * .055;
      const image = this.image, scale = Math.min((width - inset * 2) / image.naturalWidth, (height - inset * 2) / image.naturalHeight) / 1.045 * (1 + .045 * progress);
      const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
      ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
    } else { ctx.fillStyle = this.options.fill || "#FB6013"; ctx.fillRect(0, 0, width, height); }
    ctx.restore();
  }
  destroy() {
    this.dead = true; cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect(); this.intersectionObserver.disconnect(); this.listeners.forEach(remove => remove());
    const group = groups.get(this.options.group); group?.delete(this); if (!group?.size) groups.delete(this.options.group);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); delete this.host.dataset.liquid;
  }
}
