/**
 * Pure choreography for the descent. Every value is a function of scroll progress p (0..1),
 * so scrolling back up replays the exact same motion in reverse.
 */
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const easeInOutSine = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t)

/** Smoothstep of v between a and b. */
export function smooth(a, b, v) {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

/** How much secondary motion is alive: none at rest in the hero edge, none once he lands. */
const liveAt = (p) => smooth(0.02, 0.14, p) * (1 - smooth(0.7, 0.93, p))

/** Pendulum angle (deg) of the rope about its ceiling anchor. */
export const swingAt = (p, amp) => amp * Math.sin(p * Math.PI * 2 * 1.55) * liveAt(p)

/** Twist (deg) of the body around the rope axis — a hanging person slowly turns. */
export const twistAt = (p, amp) =>
  amp * (0.7 * Math.sin(p * Math.PI * 2 * 1.05 + 0.6) + 0.3 * Math.sin(p * Math.PI * 2 * 2.7)) * liveAt(p)

/** Body pitch lags the rope: the derivative of the swing, plus a slow breathing bob. */
export function pitchAt(p, amp) {
  const dp = 0.004
  const vel = (swingAt(Math.min(1, p + dp), amp) - swingAt(p, amp)) / dp
  return clamp(-vel * 0.05, -6, 6) + Math.sin(p * Math.PI * 2 * 4.2) * 0.6 * liveAt(p)
}

/** Camera tracking: quick drop past the title, then keeps pace with him down the shaft. */
export const trackAt = (p) => 0.55 * Math.sin((p * Math.PI) / 2) + 0.45 * easeInOutSine(p)

/** Red light spilling onto him from the nearest laser grid (0..1). */
export function laserFlare(centreY, grids, reach) {
  let f = 0
  for (const g of grids) {
    if (g.state !== 'armed') continue
    const d = (centreY - g.y) / reach
    f = Math.max(f, Math.exp(-d * d))
  }
  return f
}
