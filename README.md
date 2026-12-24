# CODEHUNT 2027: Mission Impossible

Website for CODEHUNT 2027, a coding treasure hunt by IEEE SPIT on 22 January 2027.

Built with React, Vite, Tailwind v4, GSAP with ScrollTrigger, Lenis, and Three.js (used for the hero backdrop).

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # writes to dist/
```

## Deploying on Vercel

Import the GitHub repo in Vercel (Add New → Project). Everything is preset in `vercel.json` and `package.json`, so leave the build settings on their defaults:

- **Build:** `npm ci`, then `npm run build`. Output is `dist/`. Node 24 (`engines` in `package.json`).
- **No environment variables** are needed. Event details live in `src/config/eventConfig.js`.
- **Caching:** hashed JS, CSS and font files are cached for a year. The operative photos are cached for a day, because their file names don't change when the image is replaced.
- **Security headers:** a Content Security Policy, plus `nosniff`, no framing, a strict referrer policy and camera, microphone and location turned off. The policy only allows files from the site itself. If you later load anything from another domain (for example committee photos hosted elsewhere, or analytics), add that domain to the matching directive in `vercel.json` (`img-src`, `script-src` or `connect-src`). Outgoing links such as Unstop and WhatsApp aren't affected.

## Updating event details

Edit `src/config/eventConfig.js` only. No component changes are needed.

Leave any value that hasn't been confirmed as `null`, `''` or `[]`. The site then shows "To be declassified" instead of made-up details. This applies to:

- registration and WhatsApp links (`UNSTOP_REGISTRATION_URL`, `WHATSAPP_GROUP_URL`)
- tracks and rules
- team size, eligibility and venue
- timings
- committee

Links must use `https://`. Anything else shows as a locked button.

## Opening intro

The intro is rendered live with Three.js: a laser-guarded underground facility built entirely from code. It uses no images, video or downloaded models. It fills the whole viewport (`position: fixed; inset: 0`) at every aspect ratio, so there are never side bars: wider screens simply see more corridor.

**The shot (about 10 s):**

1. A dark corridor fades up quickly with faint red light.
2. Ceiling and floor neon power on bay by bay, flickering as they come up.
3. At 1.3 s the three laser gates arm one after another, with an alarm pulse and a camera jolt. (Change `ARM` in `Director.jsx` to retime; everything after it moves with it.)
4. The camera creeps up to the grid.
5. It runs the gauntlet: through gate 1's gap, over gate 2's crossing diagonals, and under gate 3's sweeping beams.
6. The blast door unlocks: its lamps turn white and light leaks through the seam.
7. The halves slide into the walls and the camera pushes through into the light.
8. The vault iris opens onto the hero.

| Piece | File |
| --- | --- |
| Orchestrator (load, play, exit, skip, fallbacks) | `src/components/intro/CinematicIntro.jsx` |
| Canvas, renderer, post-processing, shader pre-compile, WebGL-loss guard | `src/components/intro/corridor/CorridorScene.jsx` |
| Layout: hall, laser gates, camera path | `src/components/intro/corridor/world.js` |
| GSAP shot list, camera shake and dutch tilt, exposure | `src/components/intro/corridor/Director.jsx` |
| Walls, ribs, ceiling beams and power-on neon (instanced) | `src/components/intro/corridor/Facility.jsx` |
| Laser beams (HDR core, glow shader, floor reflection streak) | `src/components/intro/corridor/Lasers.jsx` |
| Smoke billboards, dust particles, light shafts | `src/components/intro/corridor/Atmosphere.jsx` |
| Gate frames, blast door, light chamber | `src/components/intro/corridor/Fixtures.jsx` |
| Procedural brushed-metal and deck textures, shared materials | `src/components/intro/corridor/materials.js` |
| Loading screen | `src/components/intro/CinematicLoader.jsx` |
| Should the intro play? + early scene download (used by `src/main.jsx`) | `src/components/intro/shouldPlayIntro.js` |

### Behaviour

- **First load:** plays once per browser tab.
- **Skipped automatically:** on reload in the same tab, on deep links such as `/#rules`, with `prefers-reduced-motion`, and without WebGL.
- **Skipping:** the Skip intro button (top right) or Esc ends it immediately.
- **Failures:** if the scene chunk fails to download, WebGL context is lost, the scene throws, or it hasn't loaded within 20 s, visitors go straight to the site.
- **Replay:** the footer has a Replay intro control. `?intro=on` forces the intro; `?intro=off` disables it. `?introT=6.5` freezes the shot at that second, for visual checks.
- **Laser clearance:** the camera path never touches a beam. Its closest pass is 0.57 m, under gate 2's crossing diagonal.

### Performance

Measured in Chrome on an Intel UHD integrated-graphics laptop:

| Tier | Average fps | 95th-percentile frame time |
| --- | --- | --- |
| default (high / medium) | 46–48 | about 34 ms |
| low (phones) | about 56 | about 33 ms |

Playback starts about 3–5 s after page load on that machine. Most of that is shader compilation.

How the cost is kept down:

- **Parallel download:** `src/main.jsx` is a tiny entry that starts the 3D scene download and the app download at the same moment, instead of requesting the 3D code only after the app has loaded.
- **Shader compilation:** shaders compile asynchronously (`compileAsync`) for the exact variants the post-processing pass uses, so nothing recompiles on the first frame. All metal materials share a single shader program.
- **Repeated geometry:** wall panels, ribs, beams and neon strips are instanced, one draw call each.
- **Lights:** two red gate lights follow the camera instead of one per gate. Moving a light is free; adding one recompiles every lit shader.
- **Resolution:** pixel ratio is capped at 1.25, or 1 on phones, and steps down automatically if frames drop.
- **Measured and removed:** a real-time mirror floor (about −7 fps), depth of field (about −20 fps), and a baked environment map (blocked the main thread for about 1 s). The laser reflections on the floor are faked with a soft glow strip under each beam.
- **Phones (low tier):** fewer smoke and dust particles, no light shafts, no chromatic fringe.

## Scroll descent (hero → Mission Briefing)

The operative (the team-supplied photo of a man on a rope with a laptop) hangs on the right of the hero, layered between the hero backdrop and the hero text, so the title, date and CTA are always drawn on top of him. As the page scrolls, he drops through a laser-grid shaft and sets his laptop down on the workstation that opens the Mission Briefing.

| Piece | File |
| --- | --- |
| Scroll timeline, rope, swing, lasers, HUD | `src/components/descent/DescentSequence.jsx` |
| Motion curves (swing, twist, pitch, camera, laser light) | `src/components/descent/descentMotion.js` |
| Photo + lighting layers (halo, laser spill, silhouette shade) | `src/components/descent/OperativeFigure.jsx` |
| Image anchor points (rope exit, laptop, body centre) | `src/components/descent/operativeAsset.js` |
| Turn-towards-cursor and proximity halo | `src/components/descent/useOperativeLook.js` |
| Shaft and workstation scenery | `Shaft.jsx`, `Workstation.jsx`, `src/styles/descent.css` |

How it works:

- **Scroll drives everything.** A single GSAP ScrollTrigger maps scroll position to his state, and nothing runs on its own timer, so scrolling up replays the sequence exactly in reverse. The section is never pinned and normal scrolling is never blocked.
- **Natural hanging motion from one still photo.** Pendulum swing about the ceiling anchor, a slow twist around the rope (3D `rotateY`), body pitch that lags the swing, a slight breathing bob and a camera push-in. Everything is transform-only.
- **The rope is continuous.** The photographed rope leaves the top of the image at a known point, and a CSS rope of the same thickness continues from there to the ceiling. All rotations pivot on that point.
- **Lighting:** red light spills onto him as he nears a live laser grid. He starts slightly shaded and a red halo brightens when the cursor approaches. Each light is a layer masked to his silhouette and only its opacity animates, so the photo is never repainted.
- **Lasers disarm just ahead of him.** Each grid switches off just before the laptop, his lowest point, reaches it.
- **The landing is calculated.** The laptop base touches the desk line at the end on every screen size. The monitor stands beside it, or sits below the desk on phones.
- **Cursor (mouse and trackpad only):** he turns up to 6° and tilts up to 2.5° towards the pointer. The head can't move on its own, because it's a single photo.
- **Phones:** the 760 px image (35 KB), less swing and twist, no cursor effects, two grids instead of four.
- **Reduced motion:** he hangs still in the hero and nothing animates on scroll.
- **If the photo fails to load**, the figure and rope are hidden and the rest of the page is unaffected.

### Replacing the photo

1. Put the new transparent PNG at `assets-src/operative/operative-source.png`.
2. Update `CROP` in `scripts/prepare-operative.cjs` to the figure's bounding box.
3. Run `npm i --no-save sharp`, then `node scripts/prepare-operative.cjs`. This writes `public/assets/operative/operative-{1320,760}.webp`.
4. Update the anchor fractions in `operativeAsset.js`: rope exit, rope width, laptop box and body centre.

## Custom cursor

`src/components/cursor/MissionCursor.jsx`, with styles in `src/styles/cursor.css`.

- **Parts:**
  - A red targeting reticle that tracks the pointer exactly.
  - A ring that follows with a short delay.
  - A canvas particle trail (`cursorTrail.js`).
  - Glow that scales with cursor speed.
- **States:**
  - Over links and buttons: the ring becomes a dashed scanning circle, in off-white so it shows on red buttons.
  - Over cards marked `data-cursor="card"`: red corner brackets lock on with a scan sweep. Currently marked: Operations, Tracks and Team.
  - On click: a red pulse.
- **Only for mouse and trackpad without reduced motion.** Touch devices and reduced-motion visitors keep the native cursor, because nothing is rendered.
- **Never gets in the way.** The overlay ignores pointer events, so clicking, text selection and keyboard focus are unchanged. Text fields keep the native I-beam.

## Assets and licences

| Asset | Source | Licence / notes |
| --- | --- | --- |
| Intro scene | Procedural (geometry, shaders and canvas-generated textures in `src/components/intro/corridor/`) | Original code; no external assets and no watermarks. |
| Hanging operative (`public/assets/operative/*`, source in `assets-src/operative/`) | Supplied by the CODEHUNT team | Shown as supplied, apart from crop, an alpha clean-up and WebP compression. Confirm the team holds the rights to use it, and that the face isn't modelled on a real actor. |
| Fonts: Barlow, Barlow Condensed, JetBrains Mono | `@fontsource` packages | SIL Open Font License 1.1 |
| Icons | `lucide-react` | ISC |

