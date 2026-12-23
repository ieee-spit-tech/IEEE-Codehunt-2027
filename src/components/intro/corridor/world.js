import * as THREE from 'three'

/**
 * Layout of the procedural facility (metres; the camera looks down -Z).
 * Everything that has to line up — lasers, camera path, door — is defined here.
 */
export const HALL = {
  halfWidth: 3.2,
  height: 4.4,
  zNear: 9, // back wall behind the opening shot
  zFar: -72,
  bay: 4.8, // spacing of wall ribs / ceiling beams / neon segments
}

export const DOOR_Z = -50

/**
 * Laser gates. Each beam runs wall to wall at height y (or from y0 on the left wall to y1 on the right).
 * `sweep` beams move vertically between [min,max]. The camera path below threads the gaps.
 */
export const GATES = [
  {
    z: -14,
    beams: [
      { y: 0.45, dz: 0 },
      { y: 1.25, dz: -0.55 },
      { y: 2.95, dz: -0.25 },
      { y: 3.7, dz: -0.8 },
    ],
  },
  {
    z: -26,
    beams: [
      { y0: 0.3, y1: 3.6, dz: 0 }, // diagonal
      { y: 0.7, dz: -0.6 },
      { y: 3.55, dz: -0.35 },
      { y0: 3.9, y1: 0.4, dz: -1.1 }, // crossing diagonal
    ],
  },
  {
    z: -38,
    beams: [
      { sweep: [1.75, 3.6], speed: 1.3, phase: 0, dz: 0 },
      { sweep: [1.75, 3.6], speed: 1.3, phase: Math.PI, dz: -0.7 },
      { y: 3.95, dz: -0.35 },
    ],
  },
]

/** Height of a beam at lateral position x and time t (seconds). */
export function beamY(b, x, t) {
  if (b.sweep) {
    const [lo, hi] = b.sweep
    return lo + (hi - lo) * (0.5 + 0.5 * Math.sin(t * b.speed + b.phase))
  }
  if (b.y !== undefined) return b.y
  const f = (x + HALL.halfWidth) / (HALL.halfWidth * 2)
  return b.y0 + (b.y1 - b.y0) * f
}

/**
 * Camera key positions (and look targets). Spaced evenly in curve parameter u,
 * so the director can address "through gate 2" as u = 4/7.
 */
const KEYS = [
  { p: [0, 2.15, 7.5], l: [0, 1.9, -20] }, // 0 wide establishing shot
  { p: [0.35, 2.0, 3.0], l: [0, 1.8, -20] }, // 1 slow reveal
  { p: [0, 1.9, -6], l: [0, 1.95, -20] }, // 2 suspense: facing the grid
  { p: [0, 2.08, -14], l: [0, 2.0, -26] }, // 3 through gate 1 (gap 1.25–2.95)
  { p: [-1.5, 2.45, -26], l: [-0.6, 1.9, -38] }, // 4 over the gate-2 diagonals
  { p: [0.5, 0.95, -38.4], l: [0, 1.35, -50] }, // 5 duck under the gate-3 sweepers
  { p: [0, 1.85, -45.5], l: [0, 1.9, -60] }, // 6 at the blast door
  { p: [0, 1.9, -56], l: [0, 1.9, -72] }, // 7 through the door
]
export const KEY_COUNT = KEYS.length
export const camCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.p)), false, 'centripetal')
export const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.l)), false, 'centripetal')
export const keyU = (i) => i / (KEY_COUNT - 1)
