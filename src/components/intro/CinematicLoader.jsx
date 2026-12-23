import { eventConfig } from '../../config/eventConfig'

/**
 * Minimal black loading screen: red scan laser, CLASSIFIED TRANSMISSION,
 * and a progress bar driven only by real download progress.
 * `progress` null → indeterminate bar, no number.
 */
export default function CinematicLoader({ visible, progress, slow, failed }) {
  const known = typeof progress === 'number' && Number.isFinite(progress)
  const pct = known ? Math.round(progress * 100) : null

  return (
    <div
      className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-ink transition-opacity duration-500"
      style={{ opacity: visible ? 1 : 0, pointerEvents: visible ? 'auto' : 'none' }}
      aria-hidden={!visible}
    >
      <div className="fx-scan-beam" />
      <p className="label-mono text-blood mb-5">Classified transmission</p>
      <p className="font-display text-bone text-6xl sm:text-7xl font-bold tracking-tight leading-none">
        {eventConfig.name}
        <span className="text-blood">.</span>
      </p>
      <div className="mt-8 w-56">
        <div
          className="h-px w-full bg-white/10 overflow-hidden"
          role="progressbar"
          aria-label="Loading intro"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct ?? undefined}
        >
          {known ? (
            <div className="h-full bg-blood transition-[width] duration-200" style={{ width: `${pct}%` }} />
          ) : (
            <div className="h-full w-1/3 bg-blood loader-indeterminate" />
          )}
        </div>
        <p className="label-mono text-subtle mt-3 flex justify-between" aria-live="polite">
          <span>{failed ? 'Signal lost' : 'Decrypting feed'}</span>
          {known && <span className="text-bone tabular-nums">{pct}%</span>}
        </p>
        {slow && !failed && (
          <p className="label-mono text-subtle mt-4 text-center normal-case tracking-normal">
            Slow connection. You can skip ahead anytime.
          </p>
        )}
      </div>
    </div>
  )
}
