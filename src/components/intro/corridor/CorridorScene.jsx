import { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { QUALITY } from '../../../lib/capabilities'
import Facility from './Facility'
import Fixtures from './Fixtures'
import Lasers from './Lasers'
import Atmosphere from './Atmosphere'
import Director, { createSceneState } from './Director'
import { disposeMaterials } from './materials'

const CA_OFFSET = new THREE.Vector2(0.0006, 0.0005)

/** Wider vertical FOV on portrait screens so phones still see both walls; ultrawide just sees more corridor. */
function ResponsiveFov() {
  const { camera, size } = useThree()
  useEffect(() => {
    const aspect = size.width / size.height
    camera.fov = aspect >= 1 ? 55 : Math.min(84, 55 + (1 - aspect) * 50)
    camera.updateProjectionMatrix()
  }, [camera, size])
  return null
}

/**
 * Compiles every shader up front — asynchronously where the browser supports parallel shader
 * compilation, so the loader keeps animating — then reports ready after a few real frames.
 */
function ReadySignal({ onCompiled, onReady }) {
  const { gl, scene, camera } = useThree()
  const frames = useRef(0)
  const done = useRef(false)
  // The canvas doesn't render until this resolves (a render would compile synchronously and block).
  useEffect(() => {
    let alive = true
    const finish = () => alive && onCompiled()
    // The effect composer renders the scene into a half-float target (linear output, no tone mapping),
    // which selects different shader variants than the canvas. Compile *those* variants, or every
    // material would be recompiled synchronously on the first real frame.
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
    const prev = gl.getRenderTarget()
    gl.setRenderTarget(target)
    const pending = gl.compileAsync ? gl.compileAsync(scene, camera) : gl.compile(scene, camera)
    gl.setRenderTarget(prev)
    Promise.resolve(pending)
      .then(finish, finish)
      .finally(() => target.dispose())
    return () => {
      alive = false
    }
  }, [gl, scene, camera, onCompiled])
  useFrame(() => {
    if (done.current) return
    if (++frames.current >= 3) {
      done.current = true
      onReady()
    }
  })
  return null
}

/** WebGL context loss (GPU reset, tab backgrounded on mobile) ends the intro instead of freezing it. */
function ContextGuard({ onError }) {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const el = gl.domElement
    const lost = (e) => {
      e.preventDefault()
      onError()
    }
    el.addEventListener('webglcontextlost', lost)
    return () => el.removeEventListener('webglcontextlost', lost)
  }, [gl, onError])
  return null
}

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function CorridorScene({ quality, playing, onReady, onEnd, onError, flashRef }) {
  const S = useMemo(createSceneState, [])
  // Pixel ratio is the biggest cost driver: the intro caps it at 1.25 (1 on phones / low tier),
  // and PerformanceMonitor steps it down further if frames start dropping.
  const maxDpr = Math.min(QUALITY[quality].dpr[1], quality === 'low' ? 1 : 1.25)
  const [dpr, setDpr] = useState(maxDpr)
  const [compiled, setCompiled] = useState(false)
  const handleCompiled = useCallback(() => setCompiled(true), [])
  useEffect(() => () => disposeMaterials(), [])
  const rich = quality !== 'low'
  // Bloom + grain + vignette everywhere; chromatic fringe on medium+.
  // (Depth of field and a real-time floor mirror were measured at -7 to -20 fps on an Intel UHD laptop, so they're out.)
  const effects = [
    <Bloom key="bloom" mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={rich ? 1.15 : 0.9} radius={0.72} />,
    rich && <ChromaticAberration key="ca" offset={CA_OFFSET} radialModulation modulationOffset={0.35} />,
    <Noise key="noise" opacity={0.05} premultiply />,
    <Vignette key="vig" offset={0.22} darkness={0.85} />,
  ].filter(Boolean)

  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={compiled ? 'always' : 'never'}
      dpr={dpr}
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false, toneMapping: THREE.ACESFilmicToneMapping }}
      camera={{ position: [0, 2.15, 7.5], fov: 55, near: 0.05, far: 90 }}
      aria-hidden="true"
    >
      <SceneBoundary onError={onError}>
        <color attach="background" args={['#030202']} />
        <fogExp2 attach="fog" args={['#060303', 0.028]} />
        <ambientLight intensity={0.05} />
        <ResponsiveFov />
        <ContextGuard onError={onError} />
        <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.75, d * 0.8))} />
        <hemisphereLight args={['#2a0e10', '#000000', 0.16]} />
        <Facility S={S} />
        <Fixtures S={S} />
        <Lasers S={S} />
        <Atmosphere S={S} quality={quality} dpr={dpr} />
        <Director S={S} playing={playing} onEnd={onEnd} flashRef={flashRef} />
        <EffectComposer multisampling={0} enableNormalPass={false}>{effects}</EffectComposer>
        <ReadySignal onCompiled={handleCompiled} onReady={onReady} />
      </SceneBoundary>
    </Canvas>
  )
}
