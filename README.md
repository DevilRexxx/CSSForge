# CSSForge

**Visual CSS & Tailwind v4 Generator Studio** — craft production-ready CSS and Tailwind CSS v4 (`@theme` / `@utility` / arbitrary utilities) visually with real-time canvas previews, Dark/Light/Grid surface toggling, and one-click code export.

**Live Demo:** https://devilrexxx.github.io/CSSForge/

## 8 Interactive Visual Studios

1. **Mesh & Gradient Studio** — Multi-stop Linear, Radial, Conic, and interactive Mesh gradients with draggable canvas pins, SVG angle dial, stop opacity, and curated presets (Aurora, Sunset, Cyber, Ocean, Midnight).
2. **Box-Shadow & Glow Architect** — Add, reorder, toggle, and customize layered elevations, colored neon glows, and `inset` depth with Subtle, Card, Floating, Brutal, and Neon Glow presets.
3. **Glassmorphism & Frosted Surface Lab** — Tune `backdrop-filter: blur()` & `saturate()`, surface tint, hairline borders, inner specular highlights, and SVG `fractalNoise` grain over switchable background scenes.
4. **CSS Grid & Flexbox Playground** — Switch between Grid and Flexbox, add/remove items live, click items to cycle column/row spans or configure `flex-grow` and `align-self`.
5. **Keyframes & Cubic-Bezier Motion Editor** — Interactive SVG Bezier curve editor with draggable `P1`/`P2` control handles (including spring overshoot) and live Slide, Bounce, Rotate, and Scale playback.
6. **Clip-Path & Organic Blob Shaper** — Interactive Polygon (Star, Hexagon, Ribbon, Chevron, Diagonal), Circle, Ellipse, and an 8-point Catmull-Rom Organic Blob morpher with draggable preview vertices.
7. **Fluid Typography (`clamp()`) & Spacing Scale** — Compute exact `clamp(min, rem + vw, max)` rules across custom viewport bounds with a live `320px`–`1600px` viewport simulator for `h1`–`p` and fluid spacing tokens.
8. **Filters & Gradient Text FX** — Real-time `filter` pipeline (`blur`, `brightness`, `contrast`, `hue-rotate`, `saturate`, `grayscale`, `sepia`, `drop-shadow`) paired with holographic/neon `background-clip: text` shimmer effects.

## Tech Stack

- **React 19** + **TypeScript**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Vite 6** + **Lucide React**

## Local Development

```bash
pnpm install
pnpm dev
```

## Typecheck & Production Build

```bash
pnpm run typecheck
pnpm build
```

## License

[MIT](LICENSE)
