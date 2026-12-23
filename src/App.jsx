import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { getCapabilities } from './lib/capabilities'
import { ScrollTrigger, scrollToSection, useSmoothScroll } from './lib/smoothScroll'
import { useActiveSection } from './hooks/useActiveSection'
import { introConfig } from './config/introConfig'
import CinematicIntro from './components/intro/CinematicIntro'
import { shouldPlayIntro } from './components/intro/shouldPlayIntro'
import MissionNavigation from './components/navigation/MissionNavigation'
import MissionProgress from './components/navigation/MissionProgress'
import HeroSection from './components/hero/HeroSection'
import DescentSequence from './components/descent/DescentSequence'
import Footer from './components/sections/Footer'
import MissionCursor from './components/cursor/MissionCursor'

// Start fetching the sections immediately so they're ready by the time the intro ends.
const sectionsImport = import('./components/sections/MissionSections')
// One retry if the first request fails (flaky network).
const MissionSections = lazy(() => sectionsImport.catch(() => import('./components/sections/MissionSections')))

export default function App() {
  const caps = getCapabilities()
  const [introOn, setIntroOn] = useState(shouldPlayIntro)
  const [revealed, setRevealed] = useState(() => !introOn)
  const [sectionsReady, setSectionsReady] = useState(false)

  useSmoothScroll({ enabled: !caps.reducedMotion, paused: introOn })
  const { active, progress } = useActiveSection(sectionsReady)

  const covered = introOn && !revealed ? true : undefined

  const handleReveal = useCallback(() => setRevealed(true), [])
  const handleIntroDone = useCallback(() => setIntroOn(false), [])
  const handleSectionsReady = useCallback(() => setSectionsReady(true), [])

  const replayIntro = useCallback(() => {
    try {
      sessionStorage.removeItem(introConfig.sessionKey)
    } catch {
      /* ignore */
    }
    window.scrollTo(0, 0)
    setRevealed(false)
    setIntroOn(true)
  }, [])

  // Deep links (#rules etc.) land on their section once it exists.
  useEffect(() => {
    if (!sectionsReady) return
    ScrollTrigger.refresh()
    const id = window.location.hash.slice(1)
    if (id && document.getElementById(id)) requestAnimationFrame(() => scrollToSection(id))
  }, [sectionsReady])

  return (
    <>
      {introOn && <CinematicIntro onReveal={handleReveal} onComplete={handleIntroDone} />}

      {/* While the intro covers the page, nothing behind it can be focused or clicked. */}
      <div inert={covered}>
        <a href="#briefing" className="skip-link">
          Skip to content
        </a>
        <MissionNavigation active={active} />
        <MissionProgress active={active} progress={progress} />
      </div>
      <div className="fx-grain" aria-hidden="true" />

      <main id="main" inert={covered}>
        <DescentSequence caps={caps} revealed={revealed}>
          <HeroSection caps={caps} revealed={revealed} />
        </DescentSequence>
        <Suspense fallback={<div className="min-h-[50vh]" aria-busy="true" />}>
          <MissionSections onReady={handleSectionsReady} />
        </Suspense>
      </main>

      <div inert={covered}>
        <Footer onReplayIntro={caps.reducedMotion ? undefined : replayIntro} />
      </div>
      <MissionCursor enabled={caps.finePointer && !caps.reducedMotion} />
    </>
  )
}
