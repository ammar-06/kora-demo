# Kora.X — Brand Color Guidelines

**Status:** Design-approved direction / implementation reference  
**Scope:** Kora.X website redesign, shared brand components, and responsive layouts.

## 1. Brand direction

Use a high-contrast, premium sports and movement aesthetic. The interface is primarily black and white, with one vivid orange accent. Preserve the cinematic product presentation and clean, spacious white content sections from the latest Kora.X mockup.

## 2. Core color palette

These are standardized HEX values sampled from, or closely matched to, the latest Kora.X design draft. Use these exact tokens consistently in implementation.

| Color | HEX | RGB | Usage |
|---|---|---|---|
| Brand Orange | `#FB6013` | 251, 96, 19 | Primary CTA, logo X, emphasis, icons and active states |
| Hero Black | `#070707` | 7, 7, 7 | Cinematic hero and breathing experience |
| Navigation Black | `#0C0C0C` | 12, 12, 12 | Header, seamlessly connected to the hero |
| Text Black | `#111111` | 17, 17, 17 | Headlines, body text and dark button labels |
| Pure White | `#FFFFFF` | 255, 255, 255 | Primary light surfaces and text on dark backgrounds |
| Content White | `#FDFDFD` | 253, 253, 253 | Main content sections |
| Navigation White | `#FBFBFB` | 251, 251, 251 | Floating navigation capsule |
| Footer Black | `#14120F` | 20, 18, 15 | Warm near-black footer |

## 3. Supporting UI tokens

These functional shades extend the core palette for interaction and accessibility; they are implementation recommendations, not separately sampled brand colors.

| Token | HEX | Usage |
|---|---|---|
| Orange Hover | `#E6510D` | Primary button hover |
| Accessible Orange | `#B83B00` | Small orange text on white surfaces |
| Muted Text | `#595959` | Supporting text on light surfaces |
| Muted Text Inverse | `#B8B8B8` | Supporting text on dark surfaces |
| Light Border | `#E5E5E5` | Dividers and input borders |
| Dark Border | `#333333` | Dividers on dark surfaces |
| Warm Neutral | `#FFF3E9` | Subtle newsletter surface, if needed |

## 4. Section-by-section application

| Section | Background | Text | Accent |
|---|---|---|---|
| Navbar | `#0C0C0C` | White logo; black links inside white capsule | Orange logo X |
| 3D hero | `#070707` | `#FFFFFF` | Orange CTA and controlled product lighting |
| Product demonstration | White / original photography | `#111111` | Orange eyebrow and play interaction |
| Meet Kora.X | `#FDFDFD` | `#111111` | Orange icons and small details |
| Life-stage selection | `#FDFDFD` | Black headings; white image overlays | Orange interaction states |
| Feel the breath | `#070707` | `#FFFFFF` | Orange breathing visualization |
| Method library | `#FDFDFD` | `#111111` | Orange labels and active states |
| Community / partnerships | Full-bleed photography with dark overlay | `#FFFFFF` | Orange CTA |
| Interest list | White or subtle warm neutral | `#111111` | Orange CTA and focus state |
| Footer | `#14120F` | White and muted light gray | Orange logo X and active links |

## 5. CSS design tokens

```css
:root {
  --brand-orange: #FB6013;
  --brand-orange-hover: #E6510D;
  --brand-orange-text: #B83B00;
  --hero-bg: #070707;
  --nav-bg: #0C0C0C;
  --text-primary: #111111;
  --white: #FFFFFF;
  --surface: #FDFDFD;
  --nav-surface: #FBFBFB;
  --footer-bg: #14120F;
  --text-muted: #595959;
  --text-muted-inverse: #B8B8B8;
  --border-light: #E5E5E5;
  --border-dark: #333333;
  --surface-warm: #FFF3E9;
  --cta-bg: var(--brand-orange);
  --cta-text: var(--text-primary);
}
```

## 6. Visual consistency rules

- Keep white and black dominant; use orange selectively for meaningful emphasis and actions.
- Do not introduce yellow, purple, green, or additional brand accent colors. The blue stitching visible on the actual product is a product detail, not a UI accent.
- Preserve authentic product and lifestyle photography without recoloring it to match the interface.
- Keep the dark navbar visually continuous with the hero. Retain the white floating navigation capsule and black navigation labels.
- Use flat colors for buttons and components. Reserve orange glow for the 3D hero and breathing visualization; avoid decorative gradients elsewhere.
- Use consistent color tokens across desktop, tablet, mobile, and all interaction states. Avoid hardcoding alternative orange shades in individual components.
- Maintain clear keyboard focus indicators and do not rely on color alone to communicate state.
- Target WCAG 2.1 AA contrast: 4.5:1 for normal text and 3:1 for large text. Use black labels on bright orange buttons; white normal-sized text on the sampled orange does not meet 4.5:1. Use the darker accessible orange for small accent text on white. Validate contrast on photography and animation backgrounds.

## 7. Reference and approval

Source: latest Kora.X “Movement Starts Here” mockup, with a dark navbar and white floating navigation capsule. The raster mockup contains lighting, gradients and antialiasing, so exact original design tokens cannot be recovered from it. The values above are a reproducible palette for matching that design, not verified official logo color specifications. Confirm the primary orange against the original logo asset before production sign-off. Earlier audit colors (`#8F3E14`, `#FEA932`, `#7A5A28`) are not the active UI palette for this revised design.
