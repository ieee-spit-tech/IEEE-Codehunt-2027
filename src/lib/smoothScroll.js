import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenis = null

/**
 * Lenis smooth scrolling driven by GSAP's ticker so ScrollTrigger stays in sync.
 * Disabled under reduced motion (native scrolling is used instead).
 */
export function useSmoothScroll({ enabled, paused }) {
  useEffect(() => {
    if (!enabled) return undefined
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, touchMultiplier: 1.2 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis?.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis?.destroy()
      lenis = null
    }
  }, [enabled])

  useEffect(() => {
    if (paused) {
      lenis?.stop()
      document.documentElement.style.overflow = 'hidden'
    } else {
      lenis?.start()
      document.documentElement.style.overflow = ''
      ScrollTrigger.refresh()
    }
  }, [paused])
}

/** Scroll to a section and move focus there for keyboard / screen-reader users. */
export function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (lenis && !reduce) {
    lenis.resize() // content may have just mounted (lazy sections); refresh the scroll limit
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) * 16 || 64
    const top = el.getBoundingClientRect().top + window.scrollY - (id === 'home' ? 0 : navH)
    lenis.scrollTo(Math.max(0, top), { duration: 1.4 })
  }
  else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  const heading = el.querySelector('h1, h2')
  if (heading) {
    heading.setAttribute('tabindex', '-1')
    heading.focus({ preventScroll: true })
  }
  history.replaceState(null, '', id === 'home' ? '#' : `#${id}`)
}

export { gsap, ScrollTrigger }
