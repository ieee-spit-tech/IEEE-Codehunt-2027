import { forwardRef } from 'react'

/** Laser grids the operative passes. y = fraction of shaft height; tilt in degrees. */
export const GRIDS = [
  { y: 0.16, tilt: -4, mobile: true },
  { y: 0.4, tilt: 3 },
  { y: 0.62, tilt: -2.5, mobile: true },
  { y: 0.86, tilt: 4.5 },
]

// Deterministic "random" dust so server/client and every render agree.
const DUST = Array.from({ length: 28 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453
  const b = Math.sin(i * 78.233) * 12543.2231
  return { x: (a - Math.floor(a)) * 100, y: (b - Math.floor(b)) * 100, s: 1 + (i % 3), o: 0.15 + (i % 4) * 0.08 }
})

/**
 * Vertical service shaft between the hero and the workstation.
 * Layers marked data-depth move at different scroll speeds (parallax, set up by DescentSequence).
 * Each grid's armed/bypassed state is toggled by DescentSequence from the operative's position.
 */
const Shaft = forwardRef(function Shaft({ mobile }, ref) {
  return (
    <div ref={ref} className="descent-shaft relative overflow-hidden" aria-hidden="true">
      {/* back wall */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#080808,#0b0909_40%,#0d0808)]" />
      <div data-depth="0.25" className="absolute inset-x-0 -top-[20%] h-[140%] fx-grid opacity-50" />

      {/* side walls with ribs */}
      <div data-depth="0.55" className="absolute -top-[25%] h-[150%] left-0 w-[7vw] min-w-8 descent-wall" />
      <div data-depth="0.55" className="absolute -top-[25%] h-[150%] right-0 w-[7vw] min-w-8 descent-wall descent-wall--right" />

      {/* laser grids */}
      {GRIDS.filter((g) => !mobile || g.mobile).map((g, i) => (
        <div
          key={g.y}
          data-grid
          data-state="armed"
          className="descent-grid absolute inset-x-0"
          style={{ top: `${g.y * 100}%`, '--tilt': `${g.tilt}deg` }}
        >
          <div className="descent-grid__beam" />
          <div className="descent-grid__beam descent-grid__beam--2" />
          <span className="descent-grid__emitter left-[max(7vw,2rem)]" />
          <span className="descent-grid__emitter right-[max(7vw,2rem)]" />
          <p className="descent-grid__label label-mono">
            Grid {String(i + 1).padStart(2, '0')} · <span className="descent-grid__status" />
          </p>
        </div>
      ))}

      {/* dust in the light */}
      <div data-depth="-0.35" className="absolute inset-x-0 -top-[20%] h-[140%]">
        {DUST.map((d, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-[#ffd8d0]"
            style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.s, height: d.s, opacity: d.o }}
          />
        ))}
      </div>

      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink to-transparent" />
    </div>
  )
})

export default Shaft
