import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger } from '../../lib/smoothScroll'
import OperativeFigure from './OperativeFigure'
import Shaft from './Shaft'
import Workstation from './Workstation'
import { ASPECT, OPERATIVE } from './operativeAsset'
import { clamp, laserFlare, lerp, pitchAt, smooth, swingAt, trackAt, twistAt } from './descentMotion'
import { useOperativeLook } from './useOperativeLook'

const { laptop, centre } = OPERATIVE

/** Untransformed top of `node` relative to `ancestor` (ignores the hero's scroll fade transforms). */
function layoutTop(node, ancestor) {
  let y = 0
  for (let n = node; n && n !== ancestor; n = n.offsetParent) y += n.offsetTop
  return y
}

/**
 * Scroll-driven descent: the operative hangs on the right of the hero (behind the title copy),
 * drops through the laser shaft as the page scrolls, and sets his laptop down on the
 * workstation that opens the Mission Briefing. No pinning — native scrolling is never blocked.
 */
export default function DescentSequence({ caps, revealed, children }) {
  const root = useRef(null)
  const shaft = useRef(null)
  const station = useRef(null)
  const drop = useRef(null)
  const rig = useRef(null)
  const rope = useRef(null)
  const body = useRef(null)
  const hud = useRef(null)
  const hudDepth = useRef(null)
  const fig = {
    turn: useRef(null),
    look: useRef(null),
    img: useRef(null),
    glow: useRef(null),
    rim: useRef(null),
    shade: useRef(null),
  }
  const [asset, setAsset] = useState('loading') // loading | ready | failed
  const motion = !caps.reducedMotion

  useOperativeLook(fig, motion && caps.finePointer && asset === 'ready')

  useGSAP(
    () => {
      const el = root.current
      const m = {}
      let grids = []
      let stationState = ''

      const layout = () => {
        const vh = window.innerHeight
        const vw = el.clientWidth
        const mobile = vw < 768
        m.w = mobile ? clamp(vw * 0.8, 260, 440) : Math.min(clamp(vw * 0.44, 440, 860), (vh * 0.5) / ASPECT)
        m.h = m.w * ASPECT
        m.vh = vh
        m.anchorX = vw * (mobile ? 0.66 : 0.74)
        m.anchorY = -80
        m.amp = mobile ? 1.2 : 2.6
        m.twist = mobile ? 3 : 7
        m.scaleFrom = mobile ? 0.85 : 0.7
        m.range = Math.max(1, el.offsetHeight - vh)
        const ropeX = OPERATIVE.ropeX * m.w

        // Workstation: the laptop lands on the desk; the monitor stands beside it (below the desk on phones).
        const st = station.current
        const consoleEl = st.querySelector('[data-console]')
        const deskTop = st.querySelector('[data-desk]').offsetTop
        const lapL = m.anchorX + (laptop.left - OPERATIVE.ropeX) * m.w
        const lapR = m.anchorX + (laptop.right - OPERATIVE.ropeX) * m.w
        const cw = consoleEl.offsetWidth
        const beside = lapL - 24 - cw
        consoleEl.style.left = `${!mobile && beside >= 16 ? beside : clamp((lapL + lapR - cw) / 2, 16, vw - 16 - cw)}px`
        consoleEl.dataset.place = !mobile && beside >= 16 ? 'desk' : 'below'
        const contact = st.querySelector('[data-contact]')
        Object.assign(contact.style, { left: `${lapL}px`, width: `${lapR - lapL}px`, top: `${deskTop}px` })
        st.querySelector('[data-spot]').style.left = `${m.anchorX + (centre.x - OPERATIVE.ropeX) * m.w}px`

        m.endTop = st.offsetTop + deskTop - laptop.bottom * m.h // image top when the laptop rests on the desk
        // Start: desktop — face just clears the top of the title, the rest of him behind the letters;
        // phones — the whole figure hangs above the "presents" line.
        const startH = m.h * m.scaleFrom
        const anchorEl = el.querySelector(mobile ? '[data-hero="kicker"]' : '[data-hero="title"]')
        const anchorTop = anchorEl ? layoutTop(anchorEl, el) : vh * 0.35
        m.startScreen = Math.max(vh * 0.05, mobile ? anchorTop - startH - 10 : anchorTop - startH * 0.72)
        m.endScreen = m.endTop - m.range

        grids = [...shaft.current.querySelectorAll('[data-grid]')].map((g) => ({
          el: g,
          y: shaft.current.offsetTop + g.offsetTop,
          state: g.dataset.state,
        }))

        Object.assign(body.current.style, {
          width: `${m.w}px`,
          height: `${m.h}px`,
          left: `${-ropeX}px`,
          transformOrigin: `${ropeX}px 0`,
        })
        fig.turn.current.style.transformOrigin = `${ropeX}px 0`
        fig.look.current.style.transformOrigin = `${ropeX}px 0`
        const ropeW = (OPERATIVE.ropeWidth / OPERATIVE.width) * m.w
        Object.assign(rope.current.style, { width: `${ropeW}px`, left: `${-ropeW / 2}px` })
        Object.assign(rig.current.style, { left: `${m.anchorX}px`, top: `${m.anchorY}px` })
      }

      const render = (p) => {
        const imgTop = p * m.range + lerp(m.startScreen, m.endScreen, trackAt(p)) // descent-root coordinates
        const ropeLen = imgTop - m.anchorY
        const scale = lerp(m.scaleFrom, 1, smooth(0.04, 0.85, p)) // camera push-in

        rig.current.style.transform = `rotate(${swingAt(p, m.amp)}deg)`
        rope.current.style.height = `${ropeLen}px`
        rope.current.style.transform = `scaleX(${scale})`
        body.current.style.transform = `translate3d(0, ${ropeLen}px, 0) rotate(${pitchAt(p, m.amp)}deg) scale(${scale})`
        fig.turn.current.style.transform = `perspective(1400px) rotateY(${twistAt(p, m.twist)}deg)`

        // Each grid drops just before the laptop (his lowest point) reaches it.
        const lowY = imgTop + m.h * scale * laptop.bottom + 12
        for (const g of grids) {
          const next = lowY > g.y - 40 ? 'bypassed' : 'armed'
          if (next !== g.state) g.el.dataset.state = g.state = next
        }

        // Lighting: silhouette at the very top, red spill as he nears a live grid.
        const flare = laserFlare(imgTop + m.h * scale * centre.y, grids, m.h * 0.45)
        fig.rim.current.style.opacity = (0.3 + 0.6 * flare).toFixed(3)
        fig.shade.current.style.opacity = (0.3 * (1 - smooth(0.02, 0.3, p))).toFixed(3)

        const ns = p > 0.965 ? 'granted' : p > 0.8 ? 'linking' : 'idle'
        if (ns !== stationState) station.current.dataset.state = stationState = ns
        station.current.style.setProperty('--landed', smooth(0.88, 1, p).toFixed(3))

        if (hud.current) {
          hud.current.style.transform = `translateY(${p * m.range + m.vh * 0.5}px)`
          hud.current.style.opacity = String(smooth(0.06, 0.14, p) * (1 - smooth(0.82, 0.9, p)))
          hudDepth.current.textContent = (p * 64).toFixed(1).padStart(4, '0')
        }
      }

      if (!motion) {
        // Reduced motion: no choreography — he simply hangs in the hero.
        const still = () => {
          layout()
          render(0)
        }
        still()
        window.addEventListener('resize', still)
        return () => window.removeEventListener('resize', still)
      }

      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => render(self.progress),
        onRefresh: (self) => {
          layout()
          render(self.progress)
        },
      })
      layout()
      render(trigger.progress)

      // Parallax: positive depth lags behind (background), negative races ahead (foreground dust).
      shaft.current.querySelectorAll('[data-depth]').forEach((layer) => {
        const depth = Number(layer.dataset.depth)
        gsap.fromTo(
          layer,
          { y: () => -depth * shaft.current.offsetHeight * 0.35 },
          {
            y: () => depth * shaft.current.offsetHeight * 0.35,
            ease: 'none',
            scrollTrigger: { trigger: shaft.current, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
          },
        )
      })
      return undefined
    },
    { scope: root },
  )

  // Entry: he drops into frame on the rope once the hero is revealed.
  useGSAP(
    () => {
      if (!motion) return
      if (!revealed) {
        gsap.set(drop.current, { y: -window.innerHeight * 0.8 })
        return
      }
      if (window.scrollY > 40) {
        gsap.set(drop.current, { y: 0 })
        return
      }
      gsap.fromTo(
        drop.current,
        { y: -window.innerHeight * 0.8 },
        { y: 0, duration: 2.4, delay: 0.55, ease: 'elastic.out(1, 0.55)' },
      )
    },
    { dependencies: [revealed] },
  )

  const onLoad = (e) => {
    fig.look.current?.style.setProperty('--op-mask', `url("${e.currentTarget.currentSrc}")`)
    setAsset('ready')
  }

  return (
    <div ref={root} className="descent relative isolate">
      {children}
      <Shaft ref={shaft} mobile={caps.mobile} />
      <Workstation ref={station} />

      <div className="pointer-events-none absolute inset-0 z-30" aria-hidden="true">
        <div ref={drop} className={`op-figure absolute inset-x-0 top-0 ${asset === 'ready' ? 'is-ready' : ''}`} hidden={asset === 'failed'}>
          <div ref={rig} className="absolute w-0" style={{ transformOrigin: '0 0' }}>
            <div ref={rope} className="descent-rope absolute top-0" />
            <div ref={body} className="op-body absolute top-0">
              <OperativeFigure refs={fig} onLoad={onLoad} onError={() => setAsset('failed')} />
            </div>
          </div>
        </div>

        {motion && (
          <div
            ref={hud}
            className="descent-hud absolute left-[max(7vw,1.25rem)] top-0 hidden sm:block bg-ink/80 px-4 py-3 border-l border-blood/60 text-[0.65rem] uppercase tracking-[0.2em] text-subtle"
            style={{ opacity: 0 }}
          >
            <p className="text-blood">Descent</p>
            <p className="mt-2 text-2xl tracking-normal text-bone tabular-nums">
              -<span ref={hudDepth}>00.0</span>
              <span className="ml-1 text-xs text-subtle">m</span>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
