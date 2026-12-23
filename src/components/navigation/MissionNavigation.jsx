import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { SECTIONS } from '../../lib/sections'
import { scrollToSection } from '../../lib/smoothScroll'
import { eventConfig } from '../../config/eventConfig'

function Logo({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-baseline gap-1.5 font-display text-2xl font-extrabold tracking-tight text-bone cursor-pointer"
      aria-label="CODEHUNT 2027 — back to top"
    >
      CODEHUNT<span className="font-code text-xs font-semibold text-blood">/{eventConfig.edition.slice(2)}</span>
    </button>
  )
}

function MobileMenu({ open, active, onNavigate, onClose }) {
  const panel = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const first = panel.current?.querySelector('a, button')
    first?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab' || !panel.current) return
      const items = panel.current.querySelectorAll('a, button')
      const firstEl = items[0]
      const lastEl = items[items.length - 1]
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault()
        lastEl.focus()
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault()
        firstEl.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      ref={panel}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Mission navigation"
      className="fixed inset-0 z-[70] bg-ink/97 backdrop-blur-md lg:hidden flex flex-col"
    >
      <div className="flex h-[var(--nav-height)] items-center justify-between container-mission">
        <span className="label-mono text-blood">Mission control</span>
        <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center text-bone cursor-pointer" aria-label="Close menu">
          <X className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
      <nav className="container-mission flex-1 overflow-y-auto pb-10" aria-label="Sections">
        <ul className="mt-6 space-y-1">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate(s.id)
                }}
                aria-current={active === s.id ? 'true' : undefined}
                className="flex items-baseline gap-4 py-3 border-b border-white/10 font-display text-4xl font-bold uppercase text-bone aria-[current=true]:text-blood"
              >
                <span className="font-code text-xs text-subtle">{s.code}</span>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

export default function MissionNavigation({ active }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggle = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navigate = (id) => {
    setOpen(false)
    scrollToSection(id)
  }
  const close = () => {
    setOpen(false)
    toggle.current?.focus()
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 border-b ${
          scrolled ? 'bg-ink/80 backdrop-blur-md border-white/10' : 'bg-transparent border-transparent'
        }`}
      >
        <div className="container-mission flex h-[var(--nav-height)] items-center justify-between gap-6">
          <Logo onClick={() => navigate('home')} />

          <nav className="hidden lg:block" aria-label="Sections">
            <ul className="flex items-center gap-1">
              {SECTIONS.slice(1, -1).map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={(e) => {
                      e.preventDefault()
                      navigate(s.id)
                    }}
                    aria-current={active === s.id ? 'true' : undefined}
                    className="relative block px-3 py-2 font-code text-[0.72rem] uppercase tracking-[0.16em] text-muted transition-colors duration-200 hover:text-bone aria-[current=true]:text-bone after:absolute after:inset-x-3 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-blood after:transition-transform after:duration-300 aria-[current=true]:after:scale-x-100"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="#register"
              onClick={(e) => {
                e.preventDefault()
                navigate('register')
              }}
              className="inline-flex h-10 items-center bg-blood px-3 sm:px-4 font-code text-[0.68rem] sm:text-[0.7rem] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-bone shadow-[var(--shadow-laser)] transition-colors duration-200 hover:bg-[var(--color-accent-hover)]"
            >
              Register
            </a>
            <button
              ref={toggle}
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-11 w-11 place-items-center text-bone lg:hidden cursor-pointer"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={open} active={active} onNavigate={navigate} onClose={close} />
    </>
  )
}
