import '@fontsource/barlow-condensed/500.css'
import '@fontsource/barlow-condensed/700.css'
import '@fontsource/barlow-condensed/800.css'
import '@fontsource/barlow/400.css'
import '@fontsource/barlow/500.css'
import '@fontsource/barlow/600.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/600.css'
import './styles/index.css'
import { loadCorridorScene, shouldPlayIntro } from './components/intro/shouldPlayIntro'

// This entry stays tiny on purpose: it starts the intro's 3D scene download and the app download
// at the same moment, instead of waiting for the app code before the 3D code is even requested.
if (shouldPlayIntro()) loadCorridorScene().catch(() => {}) // CinematicIntro retries and handles failure

Promise.all([import('react'), import('react-dom/client'), import('./App.jsx')]).then(
  ([{ StrictMode, createElement }, { createRoot }, { default: App }]) => {
    createRoot(document.getElementById('root')).render(createElement(StrictMode, null, createElement(App)))
  },
).catch(() => {
  // the app code failed to download (offline / redeploy mid-visit): offer a reload instead of a blank page
  const root = document.getElementById('root')
  root.innerHTML =
    '<p style="color:#f4f1ec;background:#080808;padding:2rem;font-family:sans-serif">CODEHUNT 2027 couldn’t load. <a href="" style="color:#d71920">Reload the page</a>.</p>'
})
