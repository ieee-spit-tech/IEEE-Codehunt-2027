import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { HALL } from './world'

const W = HALL.halfWidth
const H = HALL.height
// Deterministic pseudo-random (visual only) so every visit looks the same.
const rand = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Soft puffy blob drawn on a canvas once — the smoke sprite. */
function smokeTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  for (let i = 0; i < 22; i++) {
    const x = 64 + (rand(i) - 0.5) * 50
    const y = 64 + (rand(i + 50) - 0.5) * 50
    const r = 18 + rand(i + 99) * 30
    const grd = g.createRadialGradient(x, y, 0, x, y, r)
    grd.addColorStop(0, 'rgba(255,255,255,0.22)')
    grd.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, 128, 128)
  }
  return new THREE.CanvasTexture(c)
}

const SMOKE_VERT = /* glsl */ `
  attribute vec3 aOffset; attribute float aScale; attribute float aSeed;
  uniform float uTime; varying vec2 vUv; varying float vDepth;
  void main() {
    vec3 p = aOffset;
    p.x += sin(uTime * 0.11 + aSeed * 6.0) * 0.7;
    p.y += sin(uTime * 0.07 + aSeed * 3.0) * 0.2;
    p.z += sin(uTime * 0.05 + aSeed * 9.0) * 0.8;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float a = aSeed * 6.2831 + uTime * 0.05 * (aSeed - 0.5);
    mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a));
    mv.xy += r * position.xy * aScale;
    vUv = uv; vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }`
const SMOKE_FRAG = /* glsl */ `
  uniform sampler2D uMap; uniform float uOpacity; uniform vec3 uColor;
  varying vec2 vUv; varying float vDepth;
  void main() {
    float a = texture2D(uMap, vUv).a;
    a *= smoothstep(0.6, 3.5, vDepth) * (1.0 - smoothstep(22.0, 40.0, vDepth)); // never a wall of smoke in the lens
    gl_FragColor = vec4(uColor * a * uOpacity, 1.0);
  }`

function Smoke({ S, count }) {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1))
    const off = new Float32Array(count * 3)
    const scale = new Float32Array(count)
    const seed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      off[i * 3] = (rand(i) * 2 - 1) * (W - 0.6)
      off[i * 3 + 1] = rand(i + 7) < 0.7 ? 0.25 + rand(i + 3) * 0.9 : 1.6 + rand(i + 5) * 2
      off[i * 3 + 2] = HALL.zNear - 4 - rand(i + 11) * (HALL.zNear - HALL.zFar - 10)
      scale[i] = 2.2 + rand(i + 13) * 3.2
      seed[i] = rand(i + 17)
    }
    g.setAttribute('aOffset', new THREE.InstancedBufferAttribute(off, 3))
    g.setAttribute('aScale', new THREE.InstancedBufferAttribute(scale, 1))
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1))
    g.instanceCount = count
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uMap: { value: smokeTexture() }, uOpacity: { value: 0.25 }, uColor: { value: new THREE.Color(0.5, 0.12, 0.11) } },
      vertexShader: SMOKE_VERT,
      fragmentShader: SMOKE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geo: g, mat: m }
  }, [count])
  useEffect(() => () => (geo.dispose(), mat.uniforms.uMap.value.dispose(), mat.dispose()), [geo, mat])
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime
    // restrained: haze should catch the light, not tint the whole frame pink
    mat.uniforms.uOpacity.value = 0.03 + 0.06 * S.power + 0.05 * S.alarmPulse + 0.22 * S.door
  })
  return <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={3} />
}

function Dust({ count, dpr }) {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand(i + 1000) * 2 - 1) * W
      pos[i * 3 + 1] = rand(i + 2000) * H
      pos[i * 3 + 2] = HALL.zNear - rand(i + 3000) * (HALL.zNear - HALL.zFar)
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPx: { value: dpr } },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uPx; varying float vTw;
        void main() {
          vec3 p = position;
          float s = fract(sin(dot(p.xz, vec2(12.9, 78.2))) * 43758.5);
          p.y += mod(uTime * (0.02 + 0.05 * s), 1.0) * 0.6 - 0.3;
          p.x += sin(uTime * 0.3 + s * 20.0) * 0.08;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vTw = (0.55 + 0.45 * sin(uTime * (1.0 + 2.0 * s) + s * 30.0)) * smoothstep(0.3, 1.5, -mv.z);
          gl_PointSize = uPx * (1.0 + 1.6 * s) * (7.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vTw;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * vTw;
          gl_FragColor = vec4(vec3(1.0, 0.62, 0.55) * a * 0.55, 1.0);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geo: g, mat: m }
  }, [count, dpr])
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat])
  useFrame(({ clock }) => (mat.uniforms.uTime.value = clock.elapsedTime))
  return <points geometry={geo} material={mat} frustumCulled={false} />
}

/** Fake volumetric shafts under the ceiling lights: additive cones, soft at the rim and the floor. */
function Shafts({ S }) {
  const { geo, mat, zs } = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.25, 1.5, H - 0.5, 24, 1, true).translate(0, -(H - 0.5) / 2, 0)
    const m = new THREE.ShaderMaterial({
      uniforms: { uPower: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; varying float vH;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vH = uv.y;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uPower; varying vec3 vN; varying vec3 vV; varying float vH;
        void main() {
          float rim = pow(abs(dot(normalize(vN), normalize(vV))), 2.0);
          float a = rim * smoothstep(0.0, 0.9, vH) * 0.07 * uPower;
          gl_FragColor = vec4(vec3(1.0, 0.18, 0.16) * a, 1.0);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
    const list = []
    for (let z = HALL.zNear - 3.9; z > -48; z -= HALL.bay * 2) list.push(z)
    return { geo: g, mat: m, zs: list }
  }, [])
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat])
  useFrame(() => (mat.uniforms.uPower.value = S.power * (0.8 + 0.4 * S.alarmPulse)))
  return zs.map((z) => <mesh key={z} geometry={geo} material={mat} position={[0, H - 0.45, z]} renderOrder={1} />)
}

export default function Atmosphere({ S, quality, dpr }) {
  const lite = quality === 'low'
  return (
    <>
      <Smoke S={S} count={lite ? 18 : 46} />
      <Dust count={lite ? 450 : 1400} dpr={dpr} />
      {!lite && <Shafts S={S} />}
    </>
  )
}
