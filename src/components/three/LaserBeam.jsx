import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react'
import * as THREE from 'three'

// Shared unit geometries (Y-up cylinders), scaled per beam.
const coreGeo = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true)
const glowGeo = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true)
const emitterGeo = new THREE.BoxGeometry(0.09, 0.09, 0.09)
const UP = new THREE.Vector3(0, 1, 0)

/**
 * A single laser beam between two points.
 * Exposes `setPower(0..1)` so a parent can drive many beams from one frame loop.
 */
const LaserBeam = forwardRef(function LaserBeam(
  { from, to, radius = 0.006, color = '#ff1a22', emitters = true },
  ref,
) {
  const coreMat = useRef()
  const glowMat = useRef()
  const group = useRef()

  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    const len = dir.length()
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()),
      length: len,
    }
  }, [from, to])

  const hdrColor = useMemo(() => new THREE.Color(color).multiplyScalar(6), [color])

  useImperativeHandle(ref, () => ({
    setPower(p) {
      if (!group.current) return
      group.current.visible = p > 0.01
      coreMat.current.opacity = p
      glowMat.current.opacity = p * 0.22
    },
    group,
  }))

  return (
    <group ref={group}>
      <mesh geometry={coreGeo} position={position} quaternion={quaternion} scale={[radius, length, radius]}>
        <meshBasicMaterial ref={coreMat} color={hdrColor} toneMapped={false} transparent depthWrite={false} />
      </mesh>
      <mesh geometry={glowGeo} position={position} quaternion={quaternion} scale={[radius * 7, length, radius * 7]}>
        <meshBasicMaterial
          ref={glowMat}
          color={color}
          transparent
          opacity={0.22}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      {emitters && (
        <>
          <mesh geometry={emitterGeo} position={from}>
            <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.3} emissive="#d71920" emissiveIntensity={0.6} />
          </mesh>
          <mesh geometry={emitterGeo} position={to}>
            <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.3} emissive="#d71920" emissiveIntensity={0.6} />
          </mesh>
        </>
      )}
    </group>
  )
})

export default LaserBeam
