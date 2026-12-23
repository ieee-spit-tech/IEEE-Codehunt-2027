import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'
import { eventConfig } from '../../config/eventConfig'

/** 01 — What CodeHunt is, styled as a declassified dossier. */
export default function Briefing() {
  const { briefing, organizer, date } = eventConfig
  return (
    <Section id="briefing">
      <SectionHeading id="briefing-title" code="01" kicker="Mission briefing" title="The assignment" />

      <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16 items-start">
        {/* Dossier */}
        <article
          data-reveal
          data-declassify
          className="relative bg-[var(--dossier-bg)] text-[var(--dossier-fg)] p-7 sm:p-10 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)] rotate-[-0.6deg]"
        >
          <div className="flex items-start justify-between gap-4 border-b border-black/15 pb-4 font-code text-[0.7rem] uppercase tracking-[0.18em]">
            <div>
              <p>File: CH-27 / Briefing</p>
              <p className="mt-1 opacity-60">Issued by {organizer}</p>
            </div>
            <span className="stamp text-crimson text-[0.7rem]">Top secret</span>
          </div>

          <p className="mt-6 text-[1.08rem] leading-relaxed">
            Agent, your mission is <span className="redact">CODEHUNT</span>: a coding-based treasure hunt. Every clue
            hides a <span className="redact">problem</span>; every solved problem reveals the{' '}
            <span className="redact">next objective</span>.
          </p>
          <p className="mt-4 text-[1.08rem] leading-relaxed">{briefing.summary.split('. ').slice(-1)[0]}</p>

          <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-black/15 pt-5 font-code text-[0.7rem] uppercase tracking-[0.16em]">
            <div>
              <dt className="opacity-60">Operation date</dt>
              <dd className="mt-1 font-semibold">
                <time dateTime={date.iso}>{date.display}</time>
              </dd>
            </div>
            <div>
              <dt className="opacity-60">Clearance</dt>
              <dd className="mt-1 font-semibold">Registered teams</dd>
            </div>
          </dl>
        </article>

        {/* Mission loop */}
        <ol data-reveal-stagger className="relative border-l border-white/10">
          {briefing.objectives.map((o) => (
            <li key={o.code} className="relative pl-8 pb-8 last:pb-0">
              <span
                className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 bg-blood shadow-[var(--shadow-laser)]"
                aria-hidden="true"
              />
              <p className="label-mono text-subtle">Step {o.code}</p>
              <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-bone">{o.title}</h3>
              <p className="mt-1 text-muted">{o.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
