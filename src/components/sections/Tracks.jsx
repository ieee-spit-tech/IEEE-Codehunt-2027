import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'
import { eventConfig } from '../../config/eventConfig'

/** Surveillance-monitor tile. Empty slots show encrypted static. */
function Monitor({ channel, track }) {
  return (
    <article data-cursor="card" className="relative aspect-[4/3] border border-white/10 bg-[#0c0c0c] overflow-hidden">
      {!track && <div className="fx-static absolute inset-0 opacity-[0.07]" aria-hidden="true" />}
      <div className="fx-scanlines absolute inset-0" aria-hidden="true" />
      <div className="relative flex h-full flex-col justify-between p-6">
        <div className="flex items-center justify-between label-mono text-[0.65rem]">
          <span className="text-subtle">CAM {channel}</span>
          <span className={`flex items-center gap-2 ${track ? 'text-blood' : 'text-subtle'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${track ? 'bg-blood' : 'bg-white/30'}`} aria-hidden="true" />
            {track ? 'Live' : 'Encrypted'}
          </span>
        </div>
        {track ? (
          <div>
            <p className="label-mono text-blood">{track.code}</p>
            <h3 className="mt-2 text-3xl font-extrabold text-bone">{track.title}</h3>
            {track.text && <p className="mt-2 text-sm text-muted">{track.text}</p>}
          </div>
        ) : (
          <div>
            <h3 className="text-2xl font-bold text-subtle">Signal encrypted</h3>
            <p className="mt-1 label-mono text-[0.65rem] text-subtle">To be declassified</p>
          </div>
        )}
      </div>
    </article>
  )
}

/** 03 — Participation tracks. Configurable; renders encrypted monitors until confirmed. */
export default function Tracks() {
  const tracks = eventConfig.tracks
  const slots = tracks.length ? tracks : [null, null, null]

  return (
    <Section id="tracks">
      <SectionHeading
        id="tracks-title"
        code="03"
        kicker="Tracks"
        title="Choose your channel"
        lead={tracks.length ? undefined : 'Participation tracks for 2027 are being finalised. Feeds go live once confirmed.'}
      />
      <div data-reveal-stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {slots.map((t, i) => (
          <Monitor key={t?.code ?? i} channel={String(i + 1).padStart(2, '0')} track={t} />
        ))}
      </div>
    </Section>
  )
}
