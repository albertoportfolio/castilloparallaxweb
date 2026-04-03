# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Start Vite dev server with HMR
- `npm run build` — TypeScript check + Vite production build (`tsc -b && vite build`)
- `npm run lint` — ESLint (flat config with React hooks + TS rules)
- `npm run preview` — Serve production build locally

## Architecture

Vite 8 + React 19 + TypeScript 5.9 single-page app. Medieval-themed parallax website.

### Core pattern: scroll-driven parallax

`ParallaxScene` is the central component — a 300vh container with 9 fixed-position image layers. Each layer has an independent scroll speed (0.05–1.2) driven by Framer Motion's `useScroll` + `useTransform`. Lenis provides smooth scroll interpolation at the window level.

Layer definitions live in a typed array validated by Zod at module load (`z.array().parse()`). Each entry carries speed, z-index, anchor, blur, and positioning data. The `ParallaxLayerRenderer` sub-component maps over this array, creating per-layer `useTransform` hooks for y, x, blur, and opacity.

### Key conventions

- **Styling**: Tailwind CSS v4 (configured via `@tailwindcss/vite` plugin, theme extended in `src/index.css` with `@theme`). Custom fonts `font-medieval` and `font-cinzel` defined there. Color palette: amber + stone.
- **Class merging**: Always use `cn()` from `src/lib/utils.ts` (clsx + tailwind-merge).
- **Animations**: Framer Motion only — no CSS keyframe animations. Content sections use `whileInView` with `viewport={{ once: true }}`.
- **Validation**: Zod schemas mirror TypeScript interfaces for runtime config validation (fail-fast).
- **GPU optimization**: Parallax layers apply `will-change: transform` and `backface-visibility: hidden`.

### TypeScript

Strict mode with `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, and `erasableSyntaxOnly` enabled. Image imports (`.png`) are typed via `vite/client`.

## Assets

`src/assets/imagen1-9.png` — parallax layer images (sky, mountains, castle, houses, forest, wall, branches, rocks, banner). All are large PNGs; several have transparent backgrounds for layering.
