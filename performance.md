 Claude Code prompt — fix scroll performance
 
Paste everything below the line into Claude Code from the project root.
 
---
 
My portfolio stutters badly on scroll, worst on mobile. I want it smooth. I've
tried optimizing individual pieces and it hasn't worked, so I want you to
diagnose the whole thing before changing anything.
 
## Stack
 
- Next.js 15 App Router, **JavaScript not TypeScript** (.jsx, jsconfig.json)
- **Plain CSS only** — no Tailwind, no shadcn. `app/styles.css`,
  `app/globals.css`, `app/theme-aurora.css`
- Content in `data/*.js`
- Windows dev, Vercel prod
Do not install TypeScript, Tailwind, or any dependency without asking.
 
## What's running
 
Some or all of these may be active — find out which:
 
- Lenis smooth scroll (`components/layout/SmoothScroll.jsx`)
- GSAP + ScrollTrigger
- A CSS star field with shooting stars (`components/layout/StarField.jsx`)
- A parallax controller (`components/layout/ParallaxLayers.jsx`)
- Custom cursor, scroll progress bar, back-to-top
- `Reveal` scroll-reveal wrappers, used on nearly every section
- 3D card tilt on hover
- Possibly a canvas particle background and a canvas icon cloud
- A fake boot-sequence loader
- An AI chat widget, dynamically imported
## Phase 1 — Measure. Change nothing.
 
Do not start optimizing. Build an inventory first:
 
**1. Every animation loop.** Find every `requestAnimationFrame`,
`setInterval`, `setTimeout` used for animation, `IntersectionObserver`,
`MutationObserver`, `ResizeObserver`, and every `scroll` / `resize` /
`mousemove` / `pointermove` listener in the project. For each, report:
- file and line
- whether it's cleaned up on unmount
- whether it runs while its component is offscreen
- whether it runs in a background tab
- whether it's throttled or debounced
**2. Count concurrent rAF loops.** How many can be running at the same moment
on the homepage? This number is the core of my problem — tell me what it is.
 
**3. Every canvas and WebGL context**, and whether more than one is alive at
once.
 
**4. Layout thrash.** Find anywhere a scroll or pointer handler reads
`offsetWidth`, `getBoundingClientRect`, `scrollTop`, `clientHeight`, or
`getComputedStyle` and then writes styles in the same frame. This forces
synchronous layout every frame and is a classic cause of exactly my symptom.
 
**5. Properties being animated.** List anything animating something other than
`transform` and `opacity`. Animating `top`, `left`, `width`, `height`,
`margin`, `box-shadow`, `filter`, or `background-position` triggers layout or
paint every frame.
 
**6. `will-change` audit.** Count how many elements have it, in CSS or set from
JS. Each one is a separate GPU layer with its own memory cost — too many is
worse than none.
 
**7. Duplicate systems.** Verify there is exactly one `new Lenis()`. Check
whether Lenis and GSAP share one ticker or run separate rAF loops. Check for
`ScrollTrigger.getAll().forEach(kill)`, which kills unrelated triggers.
 
**8. React re-renders.** Any component re-rendering on scroll or mousemove?
Any state updated at frame rate that could be a direct DOM write instead? Any
inline object/array literal passed as a prop defeating memoization?
 
**9. Bundle and images.** Report bundle size per route. Flag any image over
200KB, any missing width/height, and any Font Awesome / Boxicons CDN link that
render-blocks.
 
## Phase 2 — Report before fixing
 
Give me, in order:
 
1. **The single biggest cause.** One thing. Not a list.
2. **The concurrent rAF count**, and your honest read on whether that alone
   makes 60fps impossible on a mid-range Android phone.
3. **Which effects you would cut.** Be specific and rank them. I would rather
   remove features than ship something that stutters — if the real answer is
   "you have too many effects," say exactly that and name the ones to go.
4. Cheap wins that don't remove anything.
5. What each fix is likely to be worth, roughly.
Do not edit any file yet.
 
## Phase 3 — Fix, after I approve
 
- One logical change per commit
- **Before deleting any export from `data/`, grep the project for it and show
  me the results.** I once removed an export that another component still
  imported and crashed the site
- Never delete a file without first showing me what imports it
- Preserve all existing CSS class names — the design depends on them
- Everything must still work under `prefers-reduced-motion: reduce`
- Stop and tell me if a fix would change how something looks
## Phase 4 — Verify
 
- `npm run build` passes with no new warnings
- Bundle size before and after
- No console errors
- List what I should test by hand, on a phone
## What I actually care about
 
Smooth scrolling on a mid-range Android phone, and fast first load. Not
preserving every effect. If your honest recommendation is to delete half the
animation code, recommend it — I want the site to feel good more than I want it
to have features.
 
One more thing: if the answer is that smooth scroll itself (Lenis) is
contributing to the problem rather than solving it, tell me. I'm open to
removing it and using native scrolling.