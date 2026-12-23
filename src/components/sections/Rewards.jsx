import { Trophy } from 'lucide-react'
import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'
import { eventConfig } from '../../config/eventConfig'

/** 06 — Rewards. Prize amounts come only from config; otherwise "classified". */
export default function Rewards() {
  const { prizePool, rewards } = eventConfig

  return (
    <Section id="rewards" className="bg-coal overflow-hidden">
      <SectionHeading id="rewards-title" code="06" kicker="Rewards" title="The payload" align="center" />

      <div data-reveal className="relative mx-auto max-w-3xl text-center">
        <p className="label-mono text-subtle">Total prize pool</p>
        <div className="relative mt-4 inline-block">
          {prizePool ? (
            <p className="font-display font-extrabold text-bone text-[clamp(4rem,12vw,8rem)] leading-none">{prizePool}</p>
          ) : (
            <p className="font-display font-extrabold text-[clamp(3.5rem,10vw,7rem)] leading-none text-bone/90">
              <span className="relative inline-block px-2">
                CLASSIFIED
                <span className="absolute inset-x-0 top-1/2 h-[0.14em] -translate-y-1/2 bg-blood/90" aria-hidden="true" />
              </span>
            </p>
          )}
        </div>
        {!prizePool && <p className="mt-4 text-sm text-subtle">Prize details will be declassified closer to the mission.</p>}
      </div>

      {rewards.length > 0 && (
      <ul data-reveal-stagger className="mt-16 grid gap-4 sm:grid-cols-3 sm:items-end max-w-4xl mx-auto">
        {rewards.map((t) => (
          <li
            key={t.rank}
            data-cursor="card"
            className={`relative border p-6 text-center ${
              t.rank === '01'
                ? 'border-blood/60 bg-[#170a0b] sm:pb-14 sm:order-2'
                : t.rank === '02'
                  ? 'border-white/10 bg-ink sm:order-1'
                  : 'border-white/10 bg-ink sm:order-3'
            }`}
          >
            <Trophy
              className={`mx-auto h-6 w-6 ${t.rank === '01' ? 'text-blood' : 'text-subtle'}`}
              aria-hidden="true"
            />
            <p className="mt-4 label-mono text-subtle">Rank {t.rank}</p>
            <p className="mt-2 font-display text-3xl font-extrabold uppercase text-bone">{t.title ?? `Agent ${t.rank}`}</p>
            <p className={`mt-2 font-code text-sm ${t.amount ? 'text-bone' : 'text-subtle'}`}>{t.amount ?? 'To be announced'}</p>
          </li>
        ))}
      </ul>
      )}
    </Section>
  )
}
