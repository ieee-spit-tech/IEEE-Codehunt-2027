import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger } from '../lib/smoothScroll'

/**
 * Scroll-triggered reveals for every [data-reveal] inside `scope`.
 * Children marked [data-reveal-stagger] animate their direct children in sequence.
 * Reduced motion: everything renders in its final state.
 */
export function useReveal(scope) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('[data-reveal]', scope.current).forEach((el) => {
          gsap.from(el, {
            y: 36,
            autoAlpha: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          })
        })
        gsap.utils.toArray('[data-reveal-stagger]', scope.current).forEach((group) => {
          gsap.from(group.children, {
            y: 28,
            autoAlpha: 0,
            duration: 0.75,
            ease: 'power3.out',
            stagger: 0.09,
            scrollTrigger: { trigger: group, start: 'top 82%', once: true },
          })
        })
        gsap.utils.toArray('[data-declassify]', scope.current).forEach((el) => {
          ScrollTrigger.create({
            trigger: el,
            start: 'top 75%',
            once: true,
            onEnter: () => el.classList.add('is-revealed'),
          })
        })
      })
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.utils.toArray('[data-declassify]', scope.current).forEach((el) => el.classList.add('is-revealed'))
      })
    },
    { scope },
  )
}
