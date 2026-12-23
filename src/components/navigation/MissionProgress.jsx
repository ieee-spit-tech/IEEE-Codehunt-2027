import { SECTIONS } from '../../lib/sections'
import { scrollToSection } from '../../lib/smoothScroll'

/**
 * Mission progress: thin laser bar under the nav (all sizes) and a
 * clickable sector rail on large screens.
 */
export default function MissionProgress({ active, progress }) {
  const activeIndex = Math.max(0, SECTIONS.findIndex((s) => s.id === active))

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[55] h-[2px] pointer-events-none" aria-hidden="true">
        <div
          className="h-full origin-left bg-blood shadow-[var(--shadow-laser)]"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <nav
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 2xl:block"
        aria-label="Mission progress"
      >
        <p className="label-mono mb-4 text-right text-[0.65rem] text-subtle" aria-live="polite">
          Sector <span className="text-bone">{SECTIONS[activeIndex].code}</span>/{SECTIONS.at(-1).code}
        </p>
        <ol className="relative flex flex-col items-end gap-3">
          {SECTIONS.map((s, i) => {
            const isActive = i === activeIndex
            const done = i < activeIndex
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => scrollToSection(s.id)}
                  className="group flex items-center gap-3 py-0.5 cursor-pointer"
                  aria-label={`Go to ${s.label}`}
                  aria-current={isActive ? 'step' : undefined}
                >
                  <span
                    className={`label-mono text-[0.62rem] transition-all duration-300 ${
                      isActive ? 'text-bone opacity-100' : 'text-subtle opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                    }`}
                  >
                    {s.label}
                  </span>
                  <span
                    className={`block h-px transition-all duration-300 ${
                      isActive ? 'w-8 bg-blood shadow-[var(--shadow-laser)]' : done ? 'w-4 bg-bone/50' : 'w-4 bg-white/20 group-hover:bg-bone/60'
                    }`}
                  />
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}
