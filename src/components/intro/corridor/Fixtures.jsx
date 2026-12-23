import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DOOR_Z, GATES, HALL } from './world'
import { getMaterials } from './materials'

const W = HALL.halfWidth
const H = HALL.height
const box = new THREE.BoxGeometry(1, 1, 1)
const RED = new THREE.Color(5, 0.2, 0.22)
const WHITE = new THREE.Color(5, 4.6, 4.4)
const POST_RED = new THREE.Color(1.6, 0.06, 0.07) // gate status strips: lit, but not mistakable for a laser

/** Light pouring through the open door: hot white core falling off to red at the edges. */
function makeChamberMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uOpen: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uOpen; varying vec2 vUv;
      void main() {
        vec2 d = (vUv - vec2(0.5, 0.45)) * vec2(1.0, 1.4);
        float core = exp(-dot(d, d) * 9.0);
        vec3 col = mix(vec3(2.2, 0.12, 0.1), vec3(9.0, 6.5, 6.0), core);
        gl_FragColor = vec4(col * uOpen + vec3(0.01, 0.0, 0.0), 1.0);
      }`,
    toneMapped: false,
  })
}

/** Security gate: posts + header framing each laser grid, with status lamps. */
function Gate({ z }) {
  const mats = getMaterials()
  return (
    <group position={[0, 0, z + 0.45]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={box} material={mats.frame} position={[s * (W - 0.32), H / 2, 0]} scale={[0.42, H, 0.5]} />
          <mesh geometry={box} position={[s * (W - 0.54), H / 2, 0.26]} scale={[0.02, H - 0.9, 0.02]}>
            <meshBasicMaterial color={POST_RED} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh geometry={box} material={mats.frame} position={[0, H - 0.32, 0]} scale={[W * 2, 0.64, 0.5]} />
    </group>
  )
}

/** Blast door: halves slide into the walls; light floods out of the chamber behind it. */
function BlastDoor({ S }) {
  const mats = getMaterials()
  const left = useRef()
  const right = useRef()
  const lamps = useRef([])
  const flood = useRef()
  const seam = useRef()
  const col = useMemo(() => new THREE.Color(), [])
  const chamber = useMemo(makeChamberMaterial, [])
  useEffect(() => () => chamber.dispose(), [chamber])

  useFrame(() => {
    const open = S.door
    left.current.position.x = -W / 2 - open * (W + 0.05)
    right.current.position.x = W / 2 + open * (W + 0.05)
    col.copy(RED).lerp(WHITE, S.unlock)
    lamps.current.forEach((m) => m && m.color.copy(col))
    flood.current.intensity = open * 70
    chamber.uniforms.uOpen.value = Math.max(open, S.unlock * 0.12)
    // light leaking through the seam as the locks release
    seam.current.color.setRGB(0.2 + 7 * S.unlock, 0.02 + 3.5 * S.unlock, 0.02 + 3 * S.unlock)
    seam.current.opacity = 1 - THREE.MathUtils.smoothstep(open, 0.05, 0.25)
  })

  const half = (ref, s) => (
    <group ref={ref} position={[(s * W) / 2, 0, DOOR_Z]}>
      <mesh geometry={box} material={mats.panelDark} position={[0, H / 2, 0]} scale={[W, H, 0.45]} />
      {/* armour ribs + edge frame */}
      {[0.7, 1.6, 2.5, 3.4].map((y) => (
        <mesh key={y} geometry={box} material={mats.frame} position={[0, y, 0.26]} scale={[W * 0.86, 0.14, 0.1]} />
      ))}
      <mesh geometry={box} material={mats.frame} position={[s * (W / 2 - 0.1), H / 2, 0.26]} scale={[0.14, H, 0.1]} />
      {/* locking bolts along the meeting edge */}
      {[0.9, 2.2, 3.5].map((y) => (
        <mesh key={y} geometry={box} material={mats.emitter} position={[-s * (W / 2 - 0.12), y, 0.26]} scale={[0.18, 0.32, 0.1]} />
      ))}
    </group>
  )

  return (
    <group>
      {half(left, -1)}
      {half(right, 1)}
      {/* frame around the opening */}
      <mesh geometry={box} material={mats.frame} position={[0, H - 0.25, DOOR_Z + 0.35]} scale={[W * 2, 0.5, 0.4]} />
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={box}
          position={[s * (W - 0.4), 2.1, DOOR_Z + 0.58]}
          scale={[0.12, 0.12, 0.04]}
        >
          <meshBasicMaterial ref={(m) => (lamps.current[s > 0 ? 1 : 0] = m)} color={RED} toneMapped={false} />
        </mesh>
      ))}
      {/* seam between the halves */}
      <mesh geometry={box} position={[0, H / 2, DOOR_Z + 0.2]} scale={[0.035, H - 0.6, 0.05]}>
        <meshBasicMaterial ref={seam} toneMapped={false} transparent />
      </mesh>
      {/* the chamber: light pouring out from behind the door */}
      <mesh position={[0, H / 2, DOOR_Z - 9]} material={chamber}>
        <planeGeometry args={[W * 2, H]} />
      </mesh>
      <pointLight ref={flood} position={[0, 2.2, DOOR_Z - 1.5]} color="#ffd9d2" intensity={0} distance={30} decay={1.4} />
    </group>
  )
}

export default function Fixtures({ S }) {
  return (
    <group>
      {GATES.map((g) => (
        <Gate key={g.z} z={g.z} />
      ))}
      <BlastDoor S={S} />
    </group>
  )
}
