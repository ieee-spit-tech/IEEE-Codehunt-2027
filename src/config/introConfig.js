/**
 * Cinematic intro — a real-time Three.js scene (src/components/intro/corridor/).
 * No images or video: geometry, materials, lights, shaders and particles only.
 */
export const introConfig = {
  /** Remember for this browser tab that the intro has played (reloads skip it). */
  sessionKey: 'codehunt:intro-played',

  /** The Skip intro button appears this long after the intro opens (Esc skips at any time). */
  skipDelayMs: 5000,

  /** Exit transition length in ms (vault iris + fade) after the shot ends. */
  exitMs: 1100,
  /** Show the "slow connection" note after this long. */
  slowAfterMs: 8000,
  /** Give up and go to the site if the scene can't load / compile in this time. */
  loadTimeoutMs: 20000,
}
