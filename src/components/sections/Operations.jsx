import { Map, Terminal, FileWarning } from 'lucide-react'
import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'
import { eventConfig } from '../../config/eventConfig'

const ICONS = { map: Map, terminal: Terminal }

/** 02 — The rounds, as numbered operation files. */
export default function Operations() {
  const ops = eventConfig.operations
  const unconfirmed = ops.some((o) => !o.confirmed)

  return (
    <Section id="operations" className="bg-coal">
      <SectionHeading
        id="operations-title"
        code="02"
        kicker="Operation files"
        title="Two phases"
        lead="From the field to the terminal. Decode your way across campus, then breach the final challenges."
      />

      <div data-reveal-stagger className="grid gap-px bg-white/10 md:grid-cols-2">
        {ops.map((op, i) => {
          const Icon = ICONS[op.icon] ?? FileWarning
          return (
            <article key={op.code} data-cursor="card" className="group relative bg-coal p-8 sm:p-10 overflow-hidden">
              <span
                className="pointer-events-none absolute -right-4 -top-10 font-display text-[11rem] font-extrabold leading-none text-white/[0.03] select-none"
                aria-hidden="true"
              >
                0{i + 1}
              </span>
              <div className="flex items-center justify-between">
                <p className="label-mono text-blood">{op.code}</p>
                <Icon className="h-6 w-6 text-subtle group-hover:text-blood transition-colors" aria-hidden="true" />
              </div>
              <h3 className="mt-6 text-4xl sm:text-5xl font-extrabold text-bone">{op.title}</h3>
              <p className="mt-2 label-mono text-muted">{op.kind}</p>
              <p className="mt-5 max-w-md text-muted leading-relaxed">{op.text}</p>
              <div className="laser-line absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500" aria-hidden="true" />
            </article>
          )
        })}
      </div>

      {unconfirmed && (
        <p data-reveal className="mt-6 flex items-center gap-2 text-sm text-subtle">
          <FileWarning className="h-4 w-4 text-blood" aria-hidden="true" />
          Based on the previous edition&apos;s format. 2027 round details will be confirmed in the official rulebook.
        </p>
      )}
    </Section>
  )
}
