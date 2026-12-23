import * as THREE from 'three'

/**
 * Procedural textures + shared materials (no image files).
 * Created lazily once and reused by every mesh; disposeMaterials() frees them on unmount.
 */
let cache = null

/** Brushed-metal grain: horizontal streaks + sparse scratches, generated on a canvas. */
function brushedTexture(size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.fillStyle = '#808080'
  g.fillRect(0, 0, size, size)
  for (let y = 0; y < size; y++) {
    const v = 110 + Math.random() * 40
    g.fillStyle = `rgba(${v},${v},${v},0.35)`
    g.fillRect(0, y, size, 1)
  }
  for (let i = 0; i < 90; i++) {
    const v = Math.random() < 0.5 ? 60 : 200
    g.strokeStyle = `rgba(${v},${v},${v},0.18)`
    g.lineWidth = Math.random() * 1.2
    g.beginPath()
    const x = Math.random() * size
    const y = Math.random() * size
    g.moveTo(x, y)
    g.lineTo(x + (Math.random() * 60 + 10), y + (Math.random() - 0.5) * 4)
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.NoColorSpace
  return t
}

/** Floor plate pattern: large tiles with seams, used as roughness (seams read as grooves). */
function plateTexture(size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.fillStyle = '#5a5a5a'
  g.fillRect(0, 0, size, size)
  for (let i = 0; i < 1400; i++) {
    const v = 70 + Math.random() * 50
    g.fillStyle = `rgba(${v},${v},${v},0.25)`
    g.fillRect(Math.random() * size, Math.random() * size, 2, 2)
  }
  g.strokeStyle = '#d0d0d0'
  g.lineWidth = 3
  g.strokeRect(1.5, 1.5, size - 3, size - 3)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.NoColorSpace
  return t
}

export function getMaterials() {
  if (cache) return cache
  const brushed = brushedTexture()
  brushed.repeat.set(2, 2)
  const plates = plateTexture()
  plates.repeat.set(3, 38) // ~2.1 m square deck plates over the 6.4 × 81 m floor

  cache = {
    textures: [brushed, plates],
    // No environment map (PMREM generation blocked the main thread ~1 s): metalness is kept moderate
    // so the point lights and red wash read on the steel.
    // All metals share one feature set (roughnessMap, no bump/normal maps) so three.js compiles a
    // single shader program for them — shader compilation dominates load time on Windows/D3D.
    panel: new THREE.MeshStandardMaterial({ color: '#2a2b2f', metalness: 0.65, roughness: 0.42, roughnessMap: brushed }),
    panelDark: new THREE.MeshStandardMaterial({ color: '#141518', metalness: 0.6, roughness: 0.55, roughnessMap: brushed }),
    frame: new THREE.MeshStandardMaterial({ color: '#3a3b40', metalness: 0.75, roughness: 0.32, roughnessMap: brushed }),
    floor: new THREE.MeshStandardMaterial({ color: '#0d0d0f', metalness: 0.6, roughness: 0.3, roughnessMap: plates }),
    emitter: new THREE.MeshStandardMaterial({ color: '#1b1b1e', metalness: 0.6, roughness: 0.35, roughnessMap: brushed, emissive: '#d71920', emissiveIntensity: 0.6 }),
    // neon: HDR colour (>1) so bloom picks it up; per-instance colour scales it for power-on
    neon: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
    doorGlow: new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 0.35, 0.3), toneMapped: false }),
  }
  return cache
}

export function disposeMaterials() {
  if (!cache) return
  for (const [k, v] of Object.entries(cache)) {
    if (k === 'textures') v.forEach((t) => t.dispose())
    else v.dispose()
  }
  cache = null
}

/** HDR red used for neon / laser cores (bloom threshold is 1). */
export const NEON_RED = new THREE.Color(5, 0.22, 0.25)
