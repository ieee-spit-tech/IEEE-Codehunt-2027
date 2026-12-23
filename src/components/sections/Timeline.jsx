import { useEffect, useState } from 'react'
import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'
import { eventConfig } from '../../config/eventConfig'

/** Whole days until the event date (local midnight). No invented start time. */
function useDaysLeft(iso) {
  const calc = () => {
    const [y, m, d] = iso.split('-').map(Number)
    const target = new Date(y, m - 1, d)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    return Math.round((target - today) / 86400000)
  }
  const [days, setDays] = useState(calc)
  useEffect(() => {
    const id = window.setInterval(() => setDays(calc()), 60 * 60 * 1000)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso])
  return days
}

/** 05 — Mission timeline. Only confirmed dates; anything else shows TBA. */
export default function Timeline() {
  const { timeline, date, timing } = eventConfig
  const days = useDaysLeft(date.iso)

  return (
    <Section id="timeline">
      <div className="grid gap-12 lg:grid-cols-[1fr_auto] lg:items-end mb-12 sm:mb-16">
        <SectionHeading id="timeline-title" code="05" kicker="Mission timeline" title="Countdown" />
        {days >= 0 && (
          <div data-reveal className="lg:text-right -mt-6 lg:mt-0 lg:mb-16">
            <p className="font-display font-extrabold text-blood leading-none text-[clamp(5rem,14vw,9rem)] tabular-nums">
              {days === 0 ? 'D-DAY' : String(days).padStart(2, '0')}
            </p>
            {days > 0 && <p className="label-mono text-muted">{days === 1 ? 'Day' : 'Days'} to mission</p>}
          </div>
        )}
      </div>

      <ol data-reveal-stagger className="relative grid gap-px bg-white/10 md:grid-cols-3">
        {timeline.map((item) => (
          <li
            key={item.label}
            className={`relative p-7 ${item.primary ? 'bg-[#140909]' : 'bg-ink'}`}
            aria-current={item.primary ? 'step' : undefined}
          >
            <span
              className={`absolute left-0 top-0 h-px w-full ${item.primary ? 'laser-line' : 'bg-white/10'}`}
              aria-hidden="true"
            />
            <p className="label-mono text-subtle">{item.label}</p>
            <p className={`mt-4 font-display text-4xl font-extrabold uppercase ${item.date ? 'text-bone' : 'text-subtle'}`}>
              {item.date ?? 'TBA'}
            </p>
            <p className="mt-2 font-code text-sm text-muted">
              {item.time || (item.primary ? timing : null) || 'Time to be announced'}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  )
}
