import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { ChevronRight } from 'lucide-react'
import Button from '../ui/Button'
import { eventConfig } from '../../config/eventConfig'
import { gsap, scrollToSection } from '../../lib/smoothScroll'

const HeroScene = lazy(() => import('./HeroScene'))

/** CSS-only laser backdrop: WebGL unavailable, reduced motion, or while the 3D chunk loads. */
function LaserFallback() {
  return (
    <div className="fx-laser-fallback absolute inset-0" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  )
}

/**
 * Landing hero. Text-minimal by design — the details live in the sections below.
 * `revealed` flips when the intro starts its exit, so the entry animation plays
 * underneath the vault-iris transition.
 */
export default function HeroSection({ caps, revealed }) {
  const root = useRef(null)
  const [inView, setInView] = useState(true)
  const use3D = caps.webgl && !caps.reducedMotion

  // Pause the WebGL loop when the hero is off-screen.
  useEffect(() => {
    const el = root.current
    if (!el) return undefined
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Entry choreography — runs once, when revealed.
  useGSAP(
    () => {
      if (!revealed) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .from('[data-hero="kicker"]', { autoAlpha: 0, y: 12, duration: 0.6 }, 0.25)
          .from('[data-hero="title"] > span', { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.05 }, 0.35)
          .from('[data-hero="rule"]', { scaleX: 0, duration: 0.9, ease: 'expo.inOut' }, 0.7)
          .from('[data-hero="theme"]', { autoAlpha: 0, letterSpacing: '0.9em', duration: 1.1 }, 0.8)
          .from('[data-hero="line"]', { autoAlpha: 0, y: 14, duration: 0.7, stagger: 0.12 }, 1.05)
          .from('[data-hero="cta"]', { autoAlpha: 0, y: 16, duration: 0.7 }, 1.35)
          .from('[data-hero="cue"]', { autoAlpha: 0, duration: 0.8 }, 1.8)

        // Scroll away: copy lifts and fades, backdrop drifts slower (parallax).
        gsap.to('[data-hero="copy"]', {
          yPercent: -18,
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
        gsap.to('[data-hero="bg"]', {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
    },
    { scope: root, dependencies: [revealed] },
  )

  const letters = eventConfig.name.split('')

  return (
    <section
      id="home"
      ref={root}
      aria-labelledby="home-title"
      className="relative flex min-h-[100svh] items-center overflow-hidden"
    >
      {/* Not isolated on purpose: the descending operative (z-30, in DescentSequence) slots
          between this backdrop (z-0) and the copy (z-40), so he never covers the title or CTA. */}
      <div data-hero="bg" className="absolute inset-0 z-0">
        {use3D ? (
          <Suspense fallback={<LaserFallback />}>
            <HeroScene quality={caps.quality} active={revealed && inView} motion={!caps.reducedMotion} />
          </Suspense>
        ) : (
          <LaserFallback />
        )}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgb(8_8_8/0.85)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink" />
        <div className="fx-scanlines absolute inset-0" />
      </div>

      <div data-hero="copy" className="container-mission relative z-40 w-full pt-[var(--nav-height)] text-center">
        <p data-hero="kicker" className="label-mono text-muted">
          <span className="text-blood">●</span>&nbsp;&nbsp;{eventConfig.organizer} presents
        </p>

        <h1
          id="home-title"
          data-hero="title"
          className="mt-5 flex justify-center overflow-hidden font-extrabold leading-[0.82] text-bone text-[clamp(4.5rem,min(19vw,27svh),16rem)] tracking-[-0.01em] outline-none"
          aria-label={eventConfig.name}
        >
          {letters.map((ch, i) => (
            <span key={i} className="inline-block" aria-hidden="true">
              {ch}
            </span>
          ))}
        </h1>

        <div data-hero="rule" className="laser-line mx-auto mt-5 h-px w-[min(72vw,620px)] origin-center" aria-hidden="true" />

        <p data-hero="theme" className="mt-5 font-display text-xl sm:text-3xl font-bold tracking-[0.42em] text-blood">
          {eventConfig.theme}
        </p>

        <p data-hero="line" className="mt-7 label-mono text-bone text-[0.8rem] sm:text-sm">
          {eventConfig.tagline}
        </p>
        <p data-hero="line" className="mt-3 font-code text-sm text-muted tracking-[0.3em]">
          <time dateTime={eventConfig.date.iso}>{eventConfig.date.display}</time>
        </p>

        <div data-hero="cta" className="mt-8 sm:mt-10 flex justify-center">
          <Button icon={ChevronRight} onClick={() => scrollToSection('briefing')}>
            Initiate mission
          </Button>
        </div>
      </div>

      <button
        type="button"
        data-hero="cue"
        onClick={() => scrollToSection('briefing')}
        className="absolute bottom-6 left-1/2 z-40 -translate-x-1/2 [@media(max-height:760px)]:hidden flex flex-col items-center gap-3 label-mono text-subtle hover:text-bone transition-colors"
      >
        <span className="text-[0.65rem]">Scroll</span>
        <span className="scroll-cue-line block h-10 w-px bg-blood/70" aria-hidden="true" />
        <span className="sr-only">to mission briefing</span>
      </button>
    </section>
  )
}
