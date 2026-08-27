// components/layout/ParallaxLayers.jsx
//
// Mount ONCE, inside <SmoothScroll> in app/layout.js. Not per section.
//
// Sections opt in with a data attribute — no imports, no wrapper components:
//   <div className="about-photo" data-parallax="0.12">
//
// The number is how far it drifts, as a fraction of its own height.
// 0.08 is barely-there. 0.15 is noticeable. Above 0.25 it reads as broken.

'use client'

import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export default function ParallaxLayers() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    // matchMedia handles both the breakpoint and reduced-motion, and reverts
    // cleanly when either changes — no manual listener teardown.
    const mm = gsap.matchMedia()

    mm.add(
      '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
      () => {
        const elements = gsap.utils.toArray('[data-parallax]')

        elements.forEach((el) => {
          const amount = parseFloat(el.dataset.parallax) || 0.12
          const shift = (amount * 100) / 2

          gsap.fromTo(
            el,
            { yPercent: -shift },
            {
              yPercent: shift,
              ease: 'none',
              scrollTrigger: {
                // Trigger on the parent so the element's own drift doesn't
                // feed back into the trigger's measurements.
                trigger: el.parentElement ?? el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
                invalidateOnRefresh: true,
                // Promote to its own layer only while it's actually moving.
                // Leaving will-change on permanently costs memory per element.
                onEnter: () => (el.style.willChange = 'transform'),
                onLeave: () => (el.style.willChange = 'auto'),
                onEnterBack: () => (el.style.willChange = 'transform'),
                onLeaveBack: () => (el.style.willChange = 'auto'),
              },
            }
          )
        })
      }
    )

    // Images finishing after hydration change the page height, which leaves
    // every trigger measuring against stale positions.
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)

    return () => {
      window.removeEventListener('load', onLoad)
      // Reverts every tween and ScrollTrigger created inside the matchMedia
      // context — and only those.
      mm.revert()
    }
  }, [])

  return null
}