# Kingdom of Shadows

A medieval-themed parallax scrolling website built with React, Vite, and Framer Motion. Features three fully animated scroll-driven scenes with layered parallax effects, smooth transitions, and a responsive layout for both desktop and mobile.

---

## Features

- **Scroll-driven parallax** — 3 scenes with independent layer speeds, blur dissipation, and scale animations
- **Smooth scrolling** — powered by [Lenis](https://github.com/darkroomengineering/lenis)
- **Framer Motion animations** — per-layer enter animations (fade, zoom, slide), crossfade transitions, and vignette effects
- **Runtime schema validation** — layer definitions validated with [Zod](https://zod.dev) at module load
- **Responsive** — mobile-first layout with reduced scroll distance and scaled elements for small screens
- **Optimized images** — WebP format with lazy loading for scenes 2 and 3 (~89% smaller than original PNGs)

---

## Tech Stack

| Tool | Version | Role |
|------|---------|------|
| React | 19 | UI |
| Vite | 8 | Build tool & dev server |
| TypeScript | 5.9 | Type safety (strict mode) |
| Tailwind CSS | 4 | Styling (via `@tailwindcss/vite`) |
| Framer Motion | 12 | Scroll animations & transitions |
| Lenis | 1.3 | Smooth scroll interpolation |
| Zod | 4 | Runtime config validation |
| Lucide React | — | Icons |

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint
npm run lint
```

---

## Project Structure

```
src/
├── assets/          # WebP images (7 parallax layers)
├── components/
│   ├── ParallaxScene.tsx   # Core parallax engine + scene definitions
│   └── ScrollIndicator.tsx # Scroll progress indicator
├── lib/
│   └── utils.ts     # cn() helper (clsx + tailwind-merge)
├── App.tsx          # Content sections & layout
├── index.css        # Tailwind theme (fonts, colors)
└── main.tsx         # Entry point
scripts/
└── convert-webp.mjs # PNG → WebP batch converter (sharp)
```

---

## Parallax Architecture

`ParallaxScene` is a scroll container (`750vh` mobile / `1200vh` desktop) with scenes rendered as `fixed` image layers. Each scene has up to 3 layers:

| Layer | Field | Speed | Description |
|-------|-------|-------|-------------|
| 1 | `background` | slow (0.03–0.12) | Full-screen landscape |
| 2 | `middle` | medium (0.15–0.35) | Castle, village, or ruins |
| 3 | `foreground` | fast (0.38–0.60) | Banner, branches, or details |

Each layer supports:
- `enterAnimation` — fade, zoom-in, slide-up/down/left/right
- `scaleRange` — animated scale over the scene scroll range
- `scaleKeyframes` / `scaleOutput` — custom scale keyframes at specific scroll positions
- `xKeyframes` / `xOutputPx` — horizontal sliding (e.g. branch curtain reveal)
- `initialBlur` — blur that dissipates as the scene enters

Scene opacity and text overlays have independent keyframe timelines, allowing text to appear and disappear at different points than the scene itself.

---

## Image Optimization

Original PNGs were converted to WebP using `sharp` at quality 85:

```bash
node scripts/convert-webp.mjs
```

| Image | Before | After | Saving |
|-------|--------|-------|--------|
| imagen1 | 2,019 KB | 131 KB | -93.7% |
| imagen2 | 1,827 KB | 99 KB | -94.7% |
| imagen3 | 816 KB | 110 KB | -86.8% |
| imagen4 | 1,262 KB | 202 KB | -84.4% |
| imagen5 | 2,462 KB | 231 KB | -90.8% |
| imagen7 | 2,570 KB | 492 KB | -81.3% |
| imagen9 | 472 KB | 79 KB | -83.7% |
| **Total** | **~11.4 MB** | **~1.3 MB** | **-88.6%** |

Scene 1 images load eagerly (`loading="eager" decoding="sync"`). Scenes 2 and 3 load lazily (`loading="lazy" decoding="async"`).

---

## Made by

**albertoportfolio**
