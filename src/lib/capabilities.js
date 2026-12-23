/**
 * One-time device capability probe.
 * Drives intro mode (full / lite / none) and render quality.
 */

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

function isMobileLike() {
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false
  return coarse || window.innerWidth < 768
}

function isLowPower() {
  const cores = navigator.hardwareConcurrency ?? 4
  const memory = navigator.deviceMemory ?? 4
  const saveData = navigator.connection?.saveData ?? false
  return cores <= 4 || memory <= 2 || saveData
}

let cached = null

export function getCapabilities() {
  if (cached) return cached
  const webgl = hasWebGL()
  const reducedMotion = prefersReducedMotion()
  const mobile = isMobileLike()
  const lowPower = isLowPower()
  // a real mouse/trackpad: custom cursor and cursor-reactive effects only make sense here
  const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false

  // quality: 'high' | 'medium' | 'low'
  let quality = 'high'
  if (mobile || lowPower) quality = 'low'
  else if (window.devicePixelRatio > 2 || window.innerWidth > 2200) quality = 'medium'

  const params = new URLSearchParams(window.location.search)
  const forced = params.get('quality')
  if (forced === 'high' || forced === 'medium' || forced === 'low') quality = forced

  // introMode: 'full' (3D), 'none' (skip straight to site)
  let introMode = 'full'
  if (!webgl || reducedMotion) introMode = 'none'
  if (params.get('intro') === 'off') introMode = 'none'

  cached = { webgl, reducedMotion, mobile, lowPower, finePointer, quality, introMode }
  return cached
}

export const QUALITY = {
  high: { dpr: [1, 1.75], shadows: true, bloom: true, particles: 420, antialias: false },
  medium: { dpr: [1, 1.25], shadows: true, bloom: true, particles: 260, antialias: false },
  low: { dpr: [0.75, 1], shadows: false, bloom: false, particles: 120, antialias: true },
}
