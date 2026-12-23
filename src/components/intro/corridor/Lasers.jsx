import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GATES, HALL, beamY } from './world'
import { NEON_RED, getMaterials } from './materials'

const X0 = -HALL.halfWidth + 0.38
const X1 = HALL.halfWidth - 0.38

// Unit beam along +X from 0 to 1 (scaled to length per frame).
const coreGeo = new THREE.CylinderGeometry(0.008, 0.008, 1, 6, 1, true).rotateZ(-Math.PI / 2).translate(0.5, 0, 0)
const haloGeo = new THREE.CylinderGeometry(0.075, 0.075, 1, 12, 1, true).rotateZ(-Math.PI / 2).translate(0.5, 0, 0)
const emitterGeo = new THREE.BoxGeometry(0.12, 0.09, 0.14)

/** Soft glow around the core: brightest where the cylinder faces the camera, fading to its edges. */
function makeHaloMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(1, 0.08, 0.09) }, uIntensity: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uIntensity;
      varying vec3 vN; varying vec3 vV;
      void main() {
        float f = pow(abs(dot(normalize(vN), normalize(vV))), 3.5);
        gl_FragColor = vec4(uColor * f * uIntensity, 1.0);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  })
}

/**
 * Cheap stand-in for a mirror floor: a soft red streak on the polished deck under each beam,
 * brighter where the beam runs low, growing with the beam as it fires.
 */
const floorGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
function makeFloorGlowMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uI: { value: 0 }, uAct: { value: 0 }, uY0: { value: 1 }, uY1: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uI; uniform float uAct; uniform float uY0; uniform float uY1; varying vec2 vUv;
      void main() {
        float y = mix(uY0, uY1, vUv.x);
        float across = exp(-pow((vUv.y - 0.5) * 5.0, 2.0));
        float ends = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
        float drawn = step(vUv.x, uAct);
        float a = across * ends * drawn * uI / (0.45 + y * 1.1);
        gl_FragColor = vec4(vec3(1.0, 0.07, 0.08) * a, 1.0);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  })
}

/** Flat list of beams with their gate index, z and a per-beam flicker seed. */
const BEAMS = GATES.flatMap((g, gi) =>
  g.beams.map((b, bi) => ({ ...b, gate: gi, order: bi, z: g.z + b.dz, seed: gi * 3.1 + bi * 1.7 })),
)

export default function Lasers({ S }) {
  const mats = getMaterials()
  const groups = useRef([])
  const emitters = useRef([])
  const lights = useRef([])
  const beamMats = useMemo(
    () =>
      BEAMS.map(() => ({
        core: new THREE.MeshBasicMaterial({ color: NEON_RED.clone(), toneMapped: false }),
        halo: makeHaloMaterial(),
        floor: makeFloorGlowMaterial(),
      })),
    [],
  )
  useEffect(() => () => beamMats.forEach((m) => (m.core.dispose(), m.halo.dispose(), m.floor.dispose())), [beamMats])

  const a = useMemo(() => new THREE.Vector3(), [])
  const b = useMemo(() => new THREE.Vector3(), [])
  const dir = useMemo(() => new THREE.Vector3(), [])
  const X = useMemo(() => new THREE.Vector3(1, 0, 0), [])

  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime
    BEAMS.forEach((beam, i) => {
      const g = groups.current[i]
      if (!g) return
      // beams inside a gate fire one after another
      const act = THREE.MathUtils.clamp(S.gates[beam.gate] * (beam.order + 2) - beam.order, 0, 1)
      a.set(X0, beamY(beam, X0, S.time), beam.z)
      b.set(X1, beamY(beam, X1, S.time), beam.z)
      dir.subVectors(b, a)
      const len = dir.length()
      g.position.copy(a)
      g.quaternion.setFromUnitVectors(X, dir.normalize())
      g.scale.set(Math.max(0.0001, len * act), 1, 1)
      g.visible = act > 0.001
      const flicker = 0.86 + 0.1 * Math.sin(t * 37 + beam.seed) + (Math.sin(t * 5.3 + beam.seed * 4) > 0.985 ? -0.5 : 0)
      const m = beamMats[i]
      m.core.color.copy(NEON_RED).multiplyScalar(act * flicker * 1.4)
      m.halo.uniforms.uIntensity.value = act * flicker * 0.9
      const fu = m.floor.uniforms
      fu.uI.value = flicker * 0.55
      fu.uAct.value = act
      fu.uY0.value = a.y
      fu.uY1.value = b.y
      const e = emitters.current[i]
      if (e) {
        e[0].position.copy(a)
        e[1].position.copy(b)
      }
    })
    // Two red lights serve the two gates nearest the camera (moving a light is free; adding one
    // recompiles every lit shader), so the walls and floor around each live grid glow red.
    const camZ = camera.position.z
    const near = GATES.map((g, gi) => [Math.abs(g.z - camZ), gi]).sort((p, q) => p[0] - q[0])
    lights.current.forEach((l, k) => {
      if (!l) return
      const gi = near[k][1]
      l.position.set(0, 2.2, GATES[gi].z - 0.5)
      l.intensity = S.gates[gi] * (16 + 3 * Math.sin(t * 9 + gi))
    })
  })

  return (
    <group>
      {BEAMS.map((beam, i) => (
        <group key={i}>
          <group ref={(el) => (groups.current[i] = el)}>
            <mesh geometry={coreGeo} material={beamMats[i].core} />
            <mesh geometry={haloGeo} material={beamMats[i].halo} renderOrder={2} />
          </group>
          <mesh
            geometry={floorGeo}
            material={beamMats[i].floor}
            position={[0, 0.004, beam.z]}
            scale={[X1 - X0, 1, 1.3]}
            renderOrder={1}
          />
          {[0, 1].map((k) => (
            <mesh
              key={k}
              ref={(el) => {
                emitters.current[i] ??= []
                emitters.current[i][k] = el
              }}
              geometry={emitterGeo}
              material={mats.emitter}
            />
          ))}
        </group>
      ))}
      {[0, 1].map((k) => (
        <pointLight
          key={k}
          ref={(el) => (lights.current[k] = el)}
          position={[0, 2.2, GATES[k].z - 0.5]}
          color="#ff1e26"
          intensity={0}
          distance={10}
          decay={1.7}
        />
      ))}
    </group>
  )
}
