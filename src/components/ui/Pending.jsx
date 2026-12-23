import { FileLock2 } from 'lucide-react'

/** Truthful placeholder for content that hasn't been confirmed yet. */
export default function Pending({ label = 'To be declassified', note, compact = false }) {
  return (
    <div
      className={`relative flex items-center gap-4 border border-dashed border-white/15 bg-white/[0.02] ${compact ? 'px-4 py-3' : 'px-6 py-6'}`}
    >
      <FileLock2 className="h-5 w-5 shrink-0 text-blood" aria-hidden="true" />
      <div>
        <p className="label-mono text-bone">{label}</p>
        {note && <p className="mt-1 text-sm text-subtle">{note}</p>}
      </div>
    </div>
  )
}
