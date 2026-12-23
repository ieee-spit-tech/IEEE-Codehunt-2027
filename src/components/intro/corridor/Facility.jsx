import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { HALL } from './world'
import { NEON_RED, getMaterials } from './materials'

const W = HALL.halfWidth
const H = HALL.height
const LEN = HALL.zNear - HALL.zFar
const MID = (HALL.zNear + HALL.zFar) / 2
/** z of every bay boundary (rib / beam line), near → far. */
const BAYS = (() => {
  const out = []
  for (let z = HALL.zNear - 1.5; z > HALL.zFar; z -= HALL.bay) out.push(z)
  return out
})()
const NEON_PER_BAY = 5

/** Writes one matrix per entry of `items` ([x,y,z,sx,sy,sz]) into an instanced mesh. */
function useInstances(ref, items) {
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    items.forEach(([x, y, z, sx, sy, sz], i) => {
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz))
      ref.current.setMatrixAt(i, m)
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [ref, items])
}

const unitBox = new THREE.BoxGeometry(1, 1, 1)

function Structure() {
  const mats = getMaterials()
  const panels = useRef()
  const ribs = useRef()
  const beams = useRef()
  const layout = useMemo(() => {
    const p = []
    const r = []
    const b = []
    BAYS.forEach((z) => {
      const cz = z - HALL.bay / 2
      for (const s of [-1, 1]) {
        p.push([s * (W - 0.09), 1.3, cz, 0.1, 2.4, HALL.bay - 0.16]) // lower panel
        p.push([s * (W - 0.09), 2.7 + (H - 2.85) / 2, cz, 0.1, H - 2.85, HALL.bay - 0.16]) // upper panel
        r.push([s * (W - 0.17), H / 2, z, 0.34, H, 0.36])
      }
      b.push([0, H - 0.2, z, W * 2, 0.4, 0.34])
    })
    return { p, r, b }
  }, [])
  useInstances(panels, layout.p)
  useInstances(ribs, layout.r)
  useInstances(beams, layout.b)

  return (
    <>
      <instancedMesh ref={panels} args={[unitBox, mats.panel, layout.p.length]} />
      <instancedMesh ref={ribs} args={[unitBox, mats.frame, layout.r.length]} />
      <instancedMesh ref={beams} args={[unitBox, mats.panelDark, layout.b.length]} />
      {/* shell behind the panels */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * W, H / 2, MID]} rotation-y={(-s * Math.PI) / 2} material={mats.panelDark}>
          <planeGeometry args={[LEN, H]} />
        </mesh>
      ))}
      <mesh position={[0, H, MID]} rotation-x={Math.PI / 2} material={mats.panelDark}>
        <planeGeometry args={[W * 2, LEN]} />
      </mesh>
      <mesh position={[0, H / 2, HALL.zNear]} rotation-y={Math.PI} material={mats.panelDark}>
        <planeGeometry args={[W * 2, H]} />
      </mesh>
      {/* cable trays along the ceiling */}
      {[-1.7, 1.7].map((x) => (
        <mesh key={x} position={[x, H - 0.55, MID]} material={mats.panelDark} scale={[0.5, 0.08, LEN]} geometry={unitBox} />
      ))}
    </>
  )
}

/** Red neon strips: floor and ceiling edges plus a centre ceiling bar, powering on bay by bay. */
function Neon({ S }) {
  const mats = getMaterials()
  const ref = useRef()
  const items = useMemo(() => {
    const out = []
    BAYS.forEach((z) => {
      const cz = z - HALL.bay / 2
      const len = HALL.bay - 0.7
      for (const s of [-1, 1]) {
        out.push([s * (W - 0.36), 0.1, cz, 0.05, 0.05, len])
        out.push([s * (W - 0.36), H - 0.62, cz, 0.05, 0.05, len])
      }
      out.push([0, H - 0.43, cz, 0.14, 0.03, 1.8])
    })
    return out
  }, [])
  useInstances(ref, items)
  const col = useMemo(() => new THREE.Color(), [])
  // create the per-instance colour buffer before the first render so the shader compiles with it
  useLayoutEffect(() => {
    items.forEach((_, i) => ref.current.setColorAt(i, col.setRGB(0, 0, 0)))
  }, [items, col])

  useFrame(({ clock }) => {
    const mesh = ref.current
    const t = clock.elapsedTime
    const front = S.power * (BAYS.length + 4)
    for (let k = 0; k < BAYS.length; k++) {
      const ramp = THREE.MathUtils.clamp(front - k, 0, 1)
      // fluorescent stutter while a bay is powering up
      const stutter = ramp > 0 && ramp < 1 ? (Math.sin(t * 61 + k * 7) > 0.2 ? 1 : 0.15) : 1
      const lvl = 0.035 + ramp * stutter * (0.75 + 0.25 * S.alarmPulse)
      col.copy(NEON_RED).multiplyScalar(lvl)
      for (let j = 0; j < NEON_PER_BAY; j++) mesh.setColorAt(k * NEON_PER_BAY + j, col)
    }
    mesh.instanceColor.needsUpdate = true
  })

  return <instancedMesh ref={ref} args={[unitBox, mats.neon, items.length]} />
}

/**
 * Polished deck plates. No real-time mirror (MeshReflectorMaterial re-renders the scene and cost
 * ~7 fps on integrated GPUs); laser reflections are faked per beam in Lasers.jsx instead.
 */
function Floor() {
  const mats = getMaterials()
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, MID]} material={mats.floor}>
      <planeGeometry args={[W * 2, LEN]} />
    </mesh>
  )
}

export default function Facility({ S }) {
  return (
    <group>
      <Floor />
      <Structure />
      <Neon S={S} />
    </group>
  )
}
