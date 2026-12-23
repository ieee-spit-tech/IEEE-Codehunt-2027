import { introConfig } from '../../config/introConfig'
import { getCapabilities } from '../../lib/capabilities'

/**
 * Should the intro run at all on this visit?
 * Kept dependency-free so the entry file can decide before the rest of the app downloads.
 */
export function shouldPlayIntro() {
  const params = new URLSearchParams(window.location.search)
  if (params.get('intro') === 'on') return true
  if (params.get('intro') === 'off') return false
  if (!getCapabilities().webgl) return false // no WebGL → straight to the site
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
  if (window.location.hash && window.location.hash !== '#') return false // deep link to a section
  try {
    if (sessionStorage.getItem(introConfig.sessionKey)) return false
  } catch {
    /* ignore */
  }
  return true
}

/** Fetch the 3D scene code (three.js + effects). Shared so every caller reuses one request. */
let scenePromise = null
export function loadCorridorScene() {
  scenePromise ??= import('./corridor/CorridorScene')
  return scenePromise
}
