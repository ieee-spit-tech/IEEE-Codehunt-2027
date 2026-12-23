import { UserRound } from 'lucide-react'
import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'
import { eventConfig } from '../../config/eventConfig'

/** Agent ID card. Empty entries render as redacted placeholders. */
function AgentCard({ member, index }) {
  const known = Boolean(member.name)
  const id = `AG-${String(index + 1).padStart(3, '0')}`
  return (
    <li data-cursor="card" className="group border border-white/10 bg-coal">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#0e0e0e]">
        {member.photo ? (
          <img
            src={member.photo}
            alt={known ? member.name : ''}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover grayscale contrast-125 transition-[filter] duration-500 group-hover:grayscale-0"
          />
        ) : (
          <div className="grid h-full place-items-center">
            <UserRound className="h-20 w-20 text-white/10" strokeWidth={1} aria-hidden="true" />
          </div>
        )}
        <div className="fx-scanlines absolute inset-0" aria-hidden="true" />
        <span className="absolute left-3 top-3 label-mono text-[0.6rem] text-subtle">{id}</span>
      </div>
      <div className="border-t border-white/10 p-4">
        <p className="font-display text-xl font-bold uppercase text-bone">
          {known ? member.name : <span className="text-subtle">Identity classified</span>}
        </p>
        <p className="mt-1 label-mono text-[0.65rem] text-subtle">{member.role || 'Role pending'}</p>
      </div>
    </li>
  )
}

/** Organising committee. Placeholders until names/photos are provided in eventConfig. */
export default function IntelligenceTeam() {
  return (
    <Section id="team">
      <SectionHeading
        id="team-title"
        code="//"
        kicker="Intelligence team"
        title="Handlers"
        lead={`The ${eventConfig.organizer} crew running the operation.`}
      />
      <ul data-reveal-stagger className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {eventConfig.committee.map((m, i) => (
          <AgentCard key={i} member={m} index={i} />
        ))}
      </ul>
    </Section>
  )
}
