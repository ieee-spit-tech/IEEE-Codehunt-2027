import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Grid, PerformanceMonitor, Sparkles } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import LaserBeam from '../three/LaserBeam'
import { QUALITY } from '../../lib/capabilities'

/** Slow scanning beams crossing the space. */
function Scanners({ motion }) {
  const pivots = useRef([])
  const beams = useMemo(
    () => [
      { y: 1.1, z: -6, speed: 0.35, phase: 0, len: 22 },
      { y: 2.4, z: -9, speed: -0.22, phase: 1.6, len: 26 },
      { y: 0.5, z: -3, speed: 0.18, phase: 3, len: 20 },
    ],
    [],
  )
  useFrame(({ clock }) => {
    const t = motion ? clock.elapsedTime : 0
    beams.forEach((b, i) => {
      const p = pivots.current[i]
      if (p) p.rotation.y = Math.sin(t * b.speed + b.phase) * 0.55
    })
  })
  return beams.map((b, i) => (
    <group key={i} ref={(g) => (pivots.current[i] = g)} position={[0, b.y, b.z]}>
      <LaserBeam from={[-b.len / 2, 0, 0]} to={[b.len / 2, 0, 0]} radius={0.008} emitters={false} />
    </group>
  ))
}

/** Arrival dolly (continues the vault fly-through) + damped pointer parallax. */
function CameraRig({ motion }) {
  const arrive = useRef(0)
  useFrame((state, dt) => {
    const cam = state.camera
    if (motion) arrive.current = Math.min(1, arrive.current + dt / 2.4)
    else arrive.current = 1
    const k = 1 - Math.pow(1 - arrive.current, 3)
    const px = motion ? state.pointer.x : 0
    const py = motion ? state.pointer.y : 0
    const tx = px * 0.6
    const ty = 1.7 + py * 0.3
    const tz = THREE.MathUtils.lerp(9, 6, k)
    cam.position.x = THREE.MathUtils.damp(cam.position.x, tx, 2.5, dt)
    cam.position.y = THREE.MathUtils.damp(cam.position.y, ty, 2.5, dt)
    cam.position.z = tz
    cam.lookAt(0, 1.9, -10)
  })
  return null
}

export default function HeroScene({ quality, active, motion }) {
  const settings = QUALITY[quality]
  const frameloop = !motion ? 'demand' : active ? 'always' : 'never'

  return (
    <Canvas
      frameloop={frameloop}
      dpr={settings.dpr}
      gl={{ antialias: settings.antialias, powerPreference: 'high-performance', stencil: false }}
      camera={{ position: [0, 1.7, 9], fov: 50, near: 0.1, far: 60 }}
      aria-hidden="true"
    >
      <color attach="background" args={['#070707']} />
      <fog attach="fog" args={['#070707', 6, 26]} />
      <ambientLight intensity={0.3} />
      <pointLight position={[0, 4, -6]} color="#ff2a30" intensity={18} distance={20} decay={1.6} />
      <pointLight position={[-6, 3, 2]} color="#c9d3e3" intensity={6} distance={16} decay={1.6} />

      <Scanners motion={motion} />
      <Grid
        position={[0, 0, -4]}
        args={[40, 40]}
        cellSize={0.75}
        cellThickness={0.6}
        cellColor="#2a0d0f"
        sectionSize={3}
        sectionThickness={1.1}
        sectionColor="#8a1016"
        fadeDistance={24}
        fadeStrength={1.6}
        infiniteGrid
      />
      <Sparkles count={Math.round(settings.particles * 0.6)} scale={[16, 6, 16]} position={[0, 2.5, -4]} size={1.8} speed={motion ? 0.2 : 0} opacity={0.4} color="#ffd0c4" />
      <CameraRig motion={motion} />
      <PerformanceMonitor />

      {settings.bloom && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={1} intensity={0.9} radius={0.65} />
          <Vignette offset={0.25} darkness={0.8} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
