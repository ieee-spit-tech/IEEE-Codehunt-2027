import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { SkipForward } from 'lucide-react'
import { introConfig } from '../../config/introConfig'
import { getCapabilities } from '../../lib/capabilities'
import CinematicLoader from './CinematicLoader'
import { loadCorridorScene } from './shouldPlayIntro'

// The 3D scene (and three.js) only downloads when the intro actually runs. main.jsx starts this
// request alongside the app code; if that failed, retry once here.
const CorridorScene = lazy(() => loadCorridorScene().catch(() => import('./corridor/CorridorScene')))

/**
 * Full-screen opening: a real-time infiltration of a laser-guarded facility.
 *
 *  loading (scene chunk + shader compile) ─▶ playing (GSAP shot, ~11.8 s) ─▶ exiting ─▶ onComplete()
 *     └────────────── skip / Esc / WebGL error / timeout ──────────────────▶ exiting
 *
 * `onReveal` fires the moment the exit begins, so the hero animates in underneath
 * the vault-iris transition while the door light is still flooding the frame.
 */
export default function CinematicIntro({ onReveal, onComplete }) {
  const quality = getCapabilities().quality
  const [phase, setPhase] = useState('loading') // loading | playing | exiting
  const [slow, setSlow] = useState(false)
  const [exitReason, setExitReason] = useState(null)
  const [skipShown, setSkipShown] = useState(false)
  const leaving = useRef(false)
  const flashRef = useRef(null)

  const exit = useCallback(
    (reason) => {
      if (leaving.current) return
      leaving.current = true
      setExitReason(reason)
      try {
        sessionStorage.setItem(introConfig.sessionKey, '1')
      } catch {
        /* storage blocked — the intro may replay on reload, that's all */
      }
      setPhase('exiting')
      onReveal?.()
      window.setTimeout(onComplete, reason === 'ended' ? introConfig.exitMs : 650)
    },
    [onReveal, onComplete],
  )

  const skip = useCallback(() => exit('skipped'), [exit])
  const handleReady = useCallback(() => {
    if (!leaving.current) setPhase('playing')
  }, [])
  const handleEnd = useCallback(() => exit('ended'), [exit])
  const handleError = useCallback(() => exit('scene-error'), [exit])

  // Slow-device note + hard timeout so nobody is stuck on the loader.
  useEffect(() => {
    if (phase !== 'loading') return undefined
    const slowId = window.setTimeout(() => setSlow(true), introConfig.slowAfterMs)
    const giveUpId = window.setTimeout(() => exit('load-timeout'), introConfig.loadTimeoutMs)
    return () => {
      window.clearTimeout(slowId)
      window.clearTimeout(giveUpId)
    }
  }, [phase, exit])

  // The Skip button appears after a short delay, so the opening isn't cluttered.
  useEffect(() => {
    const id = window.setTimeout(() => setSkipShown(true), introConfig.skipDelayMs)
    return () => window.clearTimeout(id)
  }, [])

  // Esc skips (at any time, even before the button shows).
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && skip()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [skip])

  const exiting = phase === 'exiting'

  return (
    <div
      className={`intro-iris fixed inset-0 z-[80] overflow-hidden bg-black ${exiting ? 'is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="CODEHUNT intro"
      data-phase={phase}
      data-exit={exitReason ?? undefined}
    >
      <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: phase === 'loading' ? 0 : 1 }}>
        <SceneLoadBoundary onError={handleError}>
          <Suspense fallback={null}>
            <CorridorScene
              quality={quality}
              playing={phase === 'playing'}
              onReady={handleReady}
              onEnd={handleEnd}
              onError={handleError}
              flashRef={flashRef}
            />
          </Suspense>
        </SceneLoadBoundary>
      </div>

      {/* the blast-door light burning out the frame just before the iris opens onto the hero */}
      <div
        ref={flashRef}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,#fff4f0_0%,#ffb3a8_35%,#d71920_75%)]"
        style={{ opacity: 0 }}
        aria-hidden="true"
      />

      <CinematicLoader visible={phase === 'loading'} progress={null} slow={slow} failed={exitReason === 'scene-error'} />

      <button
        type="button"
        onClick={skip}
        className="absolute right-4 top-4 sm:right-6 sm:top-6 z-20 inline-flex items-center gap-2 px-3 py-2 label-mono text-bone/70 hover:text-bone border border-white/10 hover:border-white/30 bg-black/30 backdrop-blur-[2px] transition-[color,border-color,opacity,visibility] duration-500"
        style={{ opacity: exiting || !skipShown ? 0 : 1, visibility: exiting || !skipShown ? 'hidden' : 'visible' }}
        tabIndex={exiting || !skipShown ? -1 : 0}
        aria-hidden={!skipShown || undefined}
      >
        Skip intro
        <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">(Esc)</span>
      </button>
    </div>
  )
}

/** Catches a failed chunk download (offline, deploy mismatch) and goes straight to the site. */
class SceneLoadBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
