import { forwardRef } from 'react'

/**
 * Bottom of the shaft: the access point where the operative sets his laptop down.
 * DescentSequence positions the monitor beside the laptop (or below the desk on phones),
 * places the contact shadow under the laptop, and sets data-state="idle|linking|granted"
 * plus --landed (0..1) on the root as the descent completes.
 */
const Workstation = forwardRef(function Workstation(_, ref) {
  return (
    <div ref={ref} data-state="idle" className="descent-station relative overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#0d0808,#0a0a0a_45%,#080808)]" />
      {/* overhead spot over the landing point */}
      <div data-spot className="descent-spot absolute top-0 h-[72%] w-[min(70vw,720px)] -translate-x-1/2" />

      <p className="absolute left-[max(7vw,1.25rem)] top-[12%] label-mono text-[0.65rem] text-subtle">
        Access point <span className="text-blood">//</span> Terminal 07
      </p>

      {/* desk */}
      <div data-desk className="absolute inset-x-0 top-[var(--desk-y)] h-[28%]">
        <div className="laser-line absolute inset-x-0 top-0 opacity-70" />
        <div className="absolute inset-x-0 top-px bottom-0 bg-[linear-gradient(180deg,#1a1a1d,#0b0b0c_30%,#080808)]" />
      </div>
      {/* soft contact shadow + red uplink glow under the laptop once it touches down */}
      <div data-contact className="descent-contact absolute" />

      {/* monitor; left set in JS */}
      <div data-console className="descent-console absolute">
        <div className="descent-monitor">
          <div className="descent-monitor__screen fx-scanlines">
            <div className="descent-monitor__lines" data-when="idle">
              <p>&gt; secure terminal 07</p>
              <p>&gt; awaiting operative<span className="caret" /></p>
            </div>
            <div className="descent-monitor__lines" data-when="linking">
              <p>&gt; laptop uplink detected</p>
              <p>&gt; biometric handshake…</p>
              <div className="descent-monitor__bar"><span /></div>
            </div>
            <div className="descent-monitor__lines" data-when="granted">
              <p className="text-[#3ddc84]">&gt; identity confirmed</p>
              <p>&gt; decrypting mission briefing</p>
              <p className="text-bone">&gt; scroll to proceed ↓</p>
            </div>
          </div>
          <div className="descent-monitor__stand" />
        </div>
      </div>
    </div>
  )
})

export default Workstation
