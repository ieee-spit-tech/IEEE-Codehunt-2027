import { useEffect } from 'react'
import { gsap } from '../../lib/smoothScroll'
import { OPERATIVE } from './operativeAsset'
import { clamp, smooth } from './descentMotion'

/**
 * Cursor reaction for the operative (fine pointers only):
 *  - his body turns a few degrees towards the cursor and his head end dips/lifts with it,
 *  - a red halo brightens as the cursor approaches him.
 * Works on its own `look` layer so it never fights the scroll-driven transforms.
 */
export function useOperativeLook({ look, glow, img }, enabled) {
  useEffect(() => {
    if (!enabled || !look.current || !glow.current) return undefined
    const lookEl = look.current
    const glowEl = glow.current
    gsap.set(lookEl, { transformPerspective: 1400 })
    const turnTo = gsap.quickTo(lookEl, 'rotationY', { duration: 1.2, ease: 'power3.out' })
    const tiltTo = gsap.quickTo(lookEl, 'rotation', { duration: 1.2, ease: 'power3.out' })
    const glowTo = gsap.quickTo(glowEl, 'opacity', { duration: 0.45, ease: 'power2.out' })

    let raf = 0
    let px = 0
    let py = 0
    const update = () => {
      raf = 0
      const r = img.current?.getBoundingClientRect()
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return
      const cx = r.left + r.width * OPERATIVE.centre.x
      const cy = r.top + r.height * OPERATIVE.centre.y
      turnTo(clamp(((px - cx) / window.innerWidth) * 14, -6, 6))
      tiltTo(clamp(((cy - py) / window.innerHeight) * 6, -2.5, 2.5))
      // distance from the cursor to his bounding box (0 inside it)
      const d = Math.hypot(Math.max(r.left - px, 0, px - r.right), Math.max(r.top - py, 0, py - r.bottom))
      glowTo(0.9 * (1 - smooth(0, 280, d)))
    }
    const onMove = (e) => {
      px = e.clientX
      py = e.clientY
      if (!raf) raf = requestAnimationFrame(update)
    }
    const onLeave = () => {
      turnTo(0)
      tiltTo(0)
      glowTo(0)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      cancelAnimationFrame(raf)
      gsap.killTweensOf([lookEl, glowEl])
      gsap.set(lookEl, { clearProps: 'transform' })
      gsap.set(glowEl, { clearProps: 'opacity' })
    }
  }, [look, glow, img, enabled])
}
