/**
 * Builds the web assets for the hanging operative from the transparent source PNG.
 *   node scripts/prepare-operative.cjs [assets-src/operative/operative-source.png]
 * Needs `sharp` resolvable (e.g. `npm i --no-save sharp`). Not part of the app bundle.
 *
 * - crops to the figure (rope exits the top edge),
 * - snaps the near-opaque matte (alpha 235–254) to fully opaque so lasers never show through him,
 * - writes two WebP widths for srcset.
 */
const path = require('node:path')
const sharp = require('sharp')

const SRC = process.argv[2] ?? path.join(__dirname, '..', 'assets-src', 'operative', 'operative-source.png')
const OUT = path.join(__dirname, '..', 'public', 'assets', 'operative')
const CROP = { left: 159, top: 0, width: 1317, height: 848 } // alpha bbox of the source (1774×887)

;(async () => {
  const { data, info } = await sharp(SRC).extract(CROP).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 3; i < data.length; i += 4) if (data[i] >= 235) data[i] = 255
  const base = sharp(data, { raw: info })
  const buf = await base.png().toBuffer()
  for (const w of [1320, 760]) {
    const file = path.join(OUT, `operative-${w}.webp`)
    const res = await sharp(buf).resize({ width: Math.min(w, CROP.width) }).webp({ quality: 84, alphaQuality: 92, effort: 6, smartSubsample: true }).toFile(file)
    console.log(path.basename(file), res.width, '×', res.height, (res.size / 1024).toFixed(0), 'KB')
  }
})().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
