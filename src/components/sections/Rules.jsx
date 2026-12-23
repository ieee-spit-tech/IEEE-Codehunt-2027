import { Users, GraduationCap } from 'lucide-react'
import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'
import Pending from '../ui/Pending'
import { eventConfig } from '../../config/eventConfig'

function Fact({ icon: Icon, label, value }) {
  return (
    <div className="border border-white/10 bg-coal p-6">
      <div className="flex items-center gap-3 label-mono text-subtle">
        <Icon className="h-4 w-4 text-blood" aria-hidden="true" />
        {label}
      </div>
      {value ? (
        <p className="mt-3 text-2xl font-display font-bold uppercase text-bone">{value}</p>
      ) : (
        <p className="mt-3 label-mono text-subtle">To be declassified</p>
      )}
    </div>
  )
}

/** 04 — Rules of engagement. Only renders confirmed rules from config; never invents any. */
export default function Rules() {
  const { rules, teamSize, eligibility } = eventConfig
  return (
    <Section id="rules" className="bg-coal">
      <SectionHeading id="rules-title" code="04" kicker="Rules of engagement" title="Protocol" />

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <div data-reveal-stagger className="grid gap-4 content-start">
          <Fact icon={Users} label="Team size" value={teamSize} />
          <Fact icon={GraduationCap} label="Eligibility" value={eligibility} />
        </div>

        <div data-reveal className="border border-white/10 bg-ink">
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3">
            <span className="h-2 w-2 rounded-full bg-blood" aria-hidden="true" />
            <span className="h-2 w-2 rounded-full bg-white/20" aria-hidden="true" />
            <span className="h-2 w-2 rounded-full bg-white/20" aria-hidden="true" />
            <span className="ml-3 label-mono text-[0.65rem] text-subtle">protocol.txt</span>
          </div>
          {rules.length ? (
            <ol className="p-6 sm:p-8 space-y-4 font-code text-sm">
              {rules.map((r, i) => (
                <li key={i} className="flex gap-4">
                  <span className="text-blood tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-bone leading-relaxed">{r}</span>
                </li>
              ))}
            </ol>
          ) : (
            <div className="p-6 sm:p-8">
              <p className="font-code text-sm text-muted">
                <span className="text-blood">$</span> cat protocol.txt
                <span className="caret" aria-hidden="true" />
              </p>
              <div className="mt-6">
                <Pending note="The official 2027 rulebook will be published here before registrations close." />
              </div>
            </div>
          )}
        </div>
      </div>
    </Section>
  )
}
