/**
 * Red particle trail on a full-screen canvas. Particles are spawned in proportion to cursor speed
 * and fade in ~0.6 s; the canvas stops drawing as soon as the last particle dies.
 * (Math.random is fine here — purely visual, nothing security-related.)
 */
const MAX = 70

export function createTrail(canvas) {
  const ctx = canvas.getContext('2d')
  const parts = []
  let dpr = 1
  let dirty = false

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(window.innerWidth * dpr)
    canvas.height = Math.round(window.innerHeight * dpr)
  }
  resize()

  return {
    resize,
    /** Emit particles along the segment the cursor just travelled. */
    emit(x0, y0, x1, y1, speed) {
      const n = Math.min(4, Math.floor(speed / 9))
      for (let i = 0; i < n && parts.length < MAX; i++) {
        const t = Math.random()
        parts.push({
          x: x0 + (x1 - x0) * t,
          y: y0 + (y1 - y0) * t,
          vx: (Math.random() - 0.5) * 22,
          vy: (Math.random() - 0.5) * 22 + 8,
          life: 0,
          ttl: 0.45 + Math.random() * 0.35,
          r: 0.8 + Math.random() * 1.6,
        })
      }
    },
    /** Advance and draw; dt in seconds. Returns true while anything is still visible. */
    step(dt) {
      if (!parts.length) {
        if (dirty) {
          ctx.setTransform(1, 0, 0, 1, 0, 0)
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          dirty = false
        }
        return false
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]
        p.life += dt
        if (p.life >= p.ttl) {
          parts.splice(i, 1)
          continue
        }
        p.x += p.vx * dt
        p.y += p.vy * dt
        const a = 1 - p.life / p.ttl
        ctx.fillStyle = `rgba(215, 25, 32, ${(a * 0.55).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 2.6, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = `rgba(255, 120, 110, ${(a * 0.9).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 0.7, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'
      dirty = true
      return true
    },
    clear() {
      parts.length = 0
    },
  }
}
