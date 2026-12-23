import { useEffect, useState } from 'react'
import { SECTIONS } from '../lib/sections'

/**
 * Tracks which section occupies the viewport centre, plus overall page progress.
 * `ready` flips once the lazily-loaded sections are in the DOM.
 */
export function useActiveSection(ready = true) {
  const [active, setActive] = useState(SECTIONS[0].id)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!ready) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [ready])

  return { active, progress }
}
