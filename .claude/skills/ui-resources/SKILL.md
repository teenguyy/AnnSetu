---
name: ui-resources
description: How to use outside UI component and design-prompt libraries (React Bits animated components such as GradientWaves backgrounds, MotionSites.ai landing-page design prompts) to make AnnSetu look premium without breaking the design system, performance, accessibility or licences. Use when the user shares a component, template or design-prompt site, asks for an animated background or hero effect, or wants the site to look "like" a gallery example.
---

# Using outside UI resources (AnnSetu)

Source: a screen recording that moves between Claude, **React Bits** (reactbits.dev, a library of
animated React components; the clip shows the `GradientWaves` background, whose props such as
`waveColor`, `amplitude`, `swell`, `lightAngle` and `speed` are tweaked and previewed in palettes like
Ocean, Dune, Dusk, Silk and Aurora), **MotionSites.ai** (a gallery of landing-page designs with
copy-paste prompts, filterable by Sections, Hero, Landing Page, SaaS, 3D and Portfolio) and the
**unslothai/unsloth** GitHub repository (an open-source library for fine-tuning LLMs; not a UI tool).
The recording had no captions and its narration couldn't be transcribed, so this records the visible
workflow only: pick a component or design, tune its props or copy its prompt, then hand it to Claude.

## Workflow
1. **Pick with intent.** One signature effect per page (for AnnSetu, the hero). Not a different animated
   background on every section.
2. **Tune to AnnSetu tokens.** Map props to the "Ocean & Sunshine" palette in `assets/annsetu.css`
   (`--ocean-deep #164B70`, `--ocean #287FA6`, `--sky #82C5DF`, `--sun #FFE28A`, `--ink #102F46`). Never
   green primary, gold, glossy gradients or plain white (project rule).
3. **Bring the code in properly.** The website is React 19 + esbuild (no Tailwind on this branch). Copy the
   component's source into `src/` (or add the npm package to `package.json`) rather than linking a CDN, so it's
   bundled, pinned and works offline. WebGL/canvas effects must fail gracefully (static gradient fallback).
4. **Check the licence.** React Bits states its own licence terms; read them before copying. Templates and
   prompts from galleries such as MotionSites may have usage terms. Images inside templates are usually
   *not* licensed for reuse. Record the source and licence in a credits file.
5. **Respect motion and performance.** Honour `prefers-reduced-motion` (render static), pause off-screen
   animation (IntersectionObserver), cap device pixel ratio for WebGL, keep the bundle lean (check the size of
   `assets/js/home.js` before and after), and don't drop below 60fps on a mid-range phone.
6. **Keep it accessible.** Decorative canvases get `aria-hidden="true"`. Text over animated backgrounds must
   still pass 4.5:1 contrast at every frame. Then run `npm run build && npm test && npm run audit`.
7. **Design prompts are a brief, not a spec.** Use a MotionSites-style prompt for layout and mood, but keep
   AnnSetu's real content, real data and existing features. Never paste in fake stats, logos or testimonials
   that come with a template.

## Not for UI
`unsloth` fine-tunes language models. AnnSetu uses Gemini through its API (server-side only), so
fine-tuning isn't needed unless there's a concrete, measured accuracy problem with document review
that prompting can't fix. Note the GPU cost before suggesting it.
