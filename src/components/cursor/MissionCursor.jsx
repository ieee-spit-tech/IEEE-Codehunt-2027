import { useEffect, useRef } from 'react'
import { gsap } from '../../lib/smoothScroll'
import { createTrail } from './cursorTrail'

const TEXT = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]), textarea, [contenteditable="true"]'
const TARGET = 'a[href], button:not(:disabled), [role="button"], summary, label[for], select, [data-cursor="target"]'
const CARD = '[data-cursor="card"]'

/**
 * Targeting-reticle cursor (mouse/trackpad only — never rendered for touch or reduced motion):
 *  dot      : follows the pointer exactly, glow scales with speed
 *  ring     : trails with a short delay; expands into a scanning circle over buttons/links
 *  lock     : red corner brackets that snap around a hovered [data-cursor="card"] and scan it
 *  ripple   : brief red pulse on click
 *  trail    : canvas particles (cursorTrail.js)
 * The overlay is pointer-events:none, so clicks, text selection and focus are untouched;
 * text fields keep the native I-beam.
 */
export default function MissionCursor({ enabled }) {
  const root = useRef(null)
  const dot = useRef(null)
  const ring = useRef(null)
  const lock = useRef(null)
  const canvas = useRef(null)

  useEffect(() => {
    if (!enabled) return undefined
    const el = root.current
    const html = document.documentElement
    html.classList.add('mc-on')
    const trail = createTrail(canvas.current)
    gsap.set(ring.current, { x: -100, y: -100 })
    const ringX = gsap.quickTo(ring.current, 'x', { duration: 0.38, ease: 'power3.out' })
    const ringY = gsap.quickTo(ring.current, 'y', { duration: 0.38, ease: 'power3.out' })

    let x = -100
    let y = -100
    let lx = x
    let ly = y
    let speed = 0
    let visible = false
    let card = null
    let lockRect = ''
    let trailLive = false

    const set = (key, value) => {
      if (el.dataset[key] !== value) el.dataset[key] = value
    }
    const show = (v) => {
      visible = v
      set('visible', String(v))
      if (!v) trail.clear()
    }

    const onMove = (e) => {
      if (e.pointerType === 'touch') return show(false)
      x = e.clientX
      y = e.clientY
      if (!visible) {
        show(true)
        lx = x
        ly = y
        gsap.set(ring.current, { x, y })
      }
      ringX(x)
      ringY(y)
      return undefined
    }

    const onOver = (e) => {
      const t = e.target instanceof Element ? e.target : null
      if (!t) return
      set('state', t.closest(TEXT) ? 'text' : t.closest(TARGET) ? 'target' : 'idle')
      card = t.closest(CARD)
      set('lock', card ? 'on' : 'off')
      lockRect = ''
    }

    const onDown = (e) => {
      if (e.pointerType === 'touch') return
      el.classList.add('is-down')
      const r = document.createElement('span')
      r.className = 'mc-ripple'
      r.style.left = `${e.clientX}px`
      r.style.top = `${e.clientY}px`
      r.addEventListener('animationend', () => r.remove(), { once: true })
      el.appendChild(r)
    }
    const onUp = () => el.classList.remove('is-down')
    const onLeave = () => show(false)
    const onResize = () => trail.resize()

    const tick = (_, deltaMs) => {
      if (!visible && !trailLive) return
      const dist = Math.hypot(x - lx, y - ly)
      speed += (dist - speed) * 0.25
      if (visible) {
        dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
        if (dist > 1) trail.emit(lx, ly, x, y, dist)
        el.style.setProperty('--v', Math.min(1, speed / 38).toFixed(3))
      }
      lx = x
      ly = y
      if (card) {
        const r = card.getBoundingClientRect()
        const key = `${r.left | 0},${r.top | 0},${r.width | 0},${r.height | 0}`
        if (key !== lockRect) {
          lockRect = key
          Object.assign(lock.current.style, {
            transform: `translate3d(${r.left}px, ${r.top}px, 0)`,
            width: `${r.width}px`,
            height: `${r.height}px`,
          })
        }
      }
      trailLive = trail.step(Math.min(0.05, deltaMs / 1000))
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    window.addEventListener('blur', onLeave)
    window.addEventListener('resize', onResize)
    document.addEventListener('pointerover', onOver, { passive: true })
    html.addEventListener('mouseleave', onLeave)
    gsap.ticker.add(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('blur', onLeave)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('pointerover', onOver)
      html.removeEventListener('mouseleave', onLeave)
      gsap.ticker.remove(tick)
      gsap.killTweensOf(ring.current)
      html.classList.remove('mc-on')
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div ref={root} className="mc" data-visible="false" data-state="idle" data-lock="off" aria-hidden="true">
      <canvas ref={canvas} className="mc-trail" />
      <div ref={lock} className="mc-lock">
        <i />
        <i />
        <i />
        <i />
        <span className="mc-lock__scan" />
      </div>
      <div ref={ring} className="mc-ring">
        <span className="mc-ring__body">
          <span className="mc-ring__scan" />
        </span>
      </div>
      <div ref={dot} className="mc-dot">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
          <circle cx="12" cy="12" r="1.7" fill="currentColor" />
          <path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  )
}
