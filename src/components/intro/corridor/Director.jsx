import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { GATES, HALL, camCurve, keyU, lookCurve } from './world'

/** Shared mutable scene state. GSAP tweens it; every component reads it each frame. */
export function createSceneState() {
  // `gates` is a plain object, not an array: GSAP would treat an array as a list of tween targets
  return { time: 0, u: 0, power: 0, gates: Object.fromEntries(GATES.map((_, i) => [i, 0])), alarm: 0, alarmPulse: 0, shake: 0, roll: 0, door: 0, unlock: 0, exposure: 0.05, flash: 0 }
}

/** When the laser gates arm; every later beat is timed from here. */
const ARM = 1.3

/**
 * The shot list (seconds, ≈10.1 s total):
 *  0.0  dark corridor, faint red; exposure fades up fast, quick dolly-in (establishing shot)
 *  0.15 ceiling and floor neon power on bay by bay, receding into the distance
 *  1.3  the three laser gates arm one after another — alarm pulse, camera jolts
 *  1.6  creep forward to face the grid (suspense)
 *  3.5  run the gauntlet: through gate 1's gap, over gate 2's diagonals, duck under gate 3's sweepers
 *  7.6  blast door unlocks (lamps red → white), halves slide into the walls, light floods out
 *  8.7  push through the door into the light → flash → hand-off to the hero (vault-iris)
 */
export function buildTimeline(S, onEnd) {
  const tl = gsap.timeline({ paused: true, onComplete: onEnd })
  const at = (s) => ARM + s // offsets after the gates arm (same spacing as the original cut)
  tl.to(S, { exposure: 1, duration: 0.6, ease: 'power2.out' }, 0)
    .to(S, { u: keyU(1), duration: 1.5, ease: 'sine.inOut' }, 0)
    .to(S, { power: 1, duration: 1.15, ease: 'none' }, 0.15)
  GATES.forEach((_, i) => {
    tl.to(S.gates, { [i]: 1, duration: 0.5, ease: 'power2.out' }, at(i * 0.42))
    tl.fromTo(S, { shake: 0.05 }, { shake: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, at(i * 0.42))
  })
  tl.to(S, { alarm: 1, duration: 0.4 }, at(0))
    .to(S, { u: keyU(2), duration: 1.9, ease: 'sine.inOut' }, at(0.3))
    .to(S, { u: keyU(6), duration: 4.4, ease: 'power1.inOut' }, at(2.2))
    .to(S, { roll: -0.045, duration: 1.2, ease: 'sine.inOut' }, at(3.0))
    .to(S, { roll: 0.035, duration: 1.3, ease: 'sine.inOut' }, at(4.2))
    .to(S, { roll: 0, duration: 1.1, ease: 'sine.inOut' }, at(5.5))
    .to(S, { alarm: 0.35, duration: 0.6 }, at(6.0))
    .to(S, { unlock: 1, duration: 0.45, ease: 'power1.in' }, at(6.3))
    .fromTo(S, { shake: 0.07 }, { shake: 0, duration: 1.0, ease: 'power2.out', immediateRender: false }, at(6.75))
    .to(S, { door: 1, duration: 1.2, ease: 'power2.inOut' }, at(6.75))
    .to(S, { u: 1, duration: 1.4, ease: 'power2.in' }, at(7.4))
    .to(S, { exposure: 2.4, duration: 0.8, ease: 'power2.in' }, at(8.0))
    .to(S, { flash: 1, duration: 0.6, ease: 'power2.in' }, at(8.2))
  return tl
}

/** Drives the camera from S and runs the timeline while `playing`. */
export default function Director({ S, playing, onEnd, flashRef }) {
  const { camera, gl } = useThree()
  const tl = useRef(null)
  const v = useMemo(() => ({ p: new THREE.Vector3(), l: new THREE.Vector3(), fwd: new THREE.Vector3() }), [])
  const fill = useRef()
  const washL = useRef()
  const washR = useRef()

  useEffect(() => {
    tl.current = buildTimeline(S, onEnd)
    return () => tl.current.kill()
  }, [S, onEnd])

  useEffect(() => {
    if (!playing || !tl.current) return
    // debug: ?introT=6.5 freezes the shot at that second (used for visual QA)
    const freeze = Number.parseFloat(new URLSearchParams(window.location.search).get('introT'))
    if (Number.isFinite(freeze)) tl.current.seek(freeze).pause()
    else tl.current.play()
  }, [playing])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    // Sweeping beams read S.time; the original cut armed at 3.0 s, so offset the clock to keep
    // the sweepers in the same phase relative to the camera (the clearance was verified at that phase).
    S.time = (tl.current ? tl.current.time() : 0) + (3.0 - ARM)
    S.alarmPulse = S.alarm * (0.5 + 0.5 * Math.sin(t * 6.5))

    camCurve.getPoint(S.u, v.p)
    lookCurve.getPoint(S.u, v.l)
    // handheld micro-drift + impact shake
    const k = S.shake
    v.p.x += Math.sin(t * 0.7) * 0.025 + (Math.sin(t * 47) + Math.sin(t * 31.3)) * k
    v.p.y += Math.sin(t * 0.9 + 1) * 0.02 + (Math.sin(t * 53.1) + Math.sin(t * 27.7)) * k * 0.7
    camera.position.copy(v.p)
    camera.lookAt(v.l)
    camera.rotateZ(S.roll)

    // cold fill light rides just behind/above the camera so the metal always reads (no hotspot ahead)
    v.fwd.subVectors(v.l, v.p).normalize()
    fill.current?.position.copy(v.p).addScaledVector(v.fwd, -1.2).setY(3.9)
    // red wash from the floor neon: two low lights travelling a few metres ahead along each wall
    const wash = 7 * S.power * (0.8 + 0.3 * S.alarmPulse)
    washL.current?.position.set(-HALL.halfWidth + 0.5, 0.35, v.p.z - 3.5)
    washR.current?.position.set(HALL.halfWidth - 0.5, 0.35, v.p.z - 3.5)
    if (washL.current) washL.current.intensity = wash
    if (washR.current) washR.current.intensity = wash

    gl.toneMappingExposure = S.exposure
    if (flashRef.current) flashRef.current.style.opacity = String(S.flash)
  })

  return (
    <>
      <pointLight ref={fill} color="#b9c6dc" intensity={3.2} distance={10} decay={1.8} />
      <pointLight ref={washL} color="#ff1e26" intensity={0} distance={9} decay={1.6} />
      <pointLight ref={washR} color="#ff1e26" intensity={0} distance={9} decay={1.6} />
    </>
  )
}
