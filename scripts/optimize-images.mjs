/**
 * Optimiza las imágenes de los proyectos.
 *
 *   assets/projects/<slug>/  → mockups (cover.*, hero.*, 01-…)   → public/projects/<slug>/
 *   assets/screens/<slug>/   → pantallas sueltas de la app       → public/projects/<slug>/screens/
 *
 * Uso:  npm run images
 *
 * Genera WebP (900 y 1800 px de ancho para mockups, 500 y 900 px para pantallas)
 * y el manifiesto src/data/images.json con dimensiones para evitar saltos de layout.
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const EXT = /\.(png|jpe?g|webp|avif)$/i
const MANIFEST = path.resolve('src/data/images.json')
const manifest = {}

async function processDir(srcDir, outDir, publicBase, widths, { skip } = {}) {
  if (!fs.existsSync(srcDir)) return []
  const files = fs.readdirSync(srcDir).filter((f) => EXT.test(f) && !(skip && skip(f))).sort()
  if (!files.length) return []
  fs.mkdirSync(outDir, { recursive: true })
  for (const old of fs.readdirSync(outDir)) {
    if (fs.statSync(path.join(outDir, old)).isFile()) fs.unlinkSync(path.join(outDir, old))
  }
  const images = []
  for (const file of files) {
    const name = path.parse(file).name.toLowerCase().replace(/[^a-z0-9-]+/g, '-')
    const input = sharp(path.join(srcDir, file)).rotate()
    const { width, height } = await input.metadata()
    const sizes = [...new Set(widths.filter((w) => w < width).concat(width <= widths.at(-1) ? [width] : []))]
    const srcset = []
    for (const w of sizes) {
      const outFile = `${name}-${w}.webp`
      await input.clone().resize({ width: w }).webp({ quality: 82 }).toFile(path.join(outDir, outFile))
      srcset.push({ src: `${publicBase}/${outFile}`, width: w })
    }
    images.push({ name, width, height, srcset })
  }
  return images
}

const slugs = new Set([
  ...(fs.existsSync('assets/projects') ? fs.readdirSync('assets/projects') : []),
  ...(fs.existsSync('assets/screens') ? fs.readdirSync('assets/screens') : []),
])

for (const slug of slugs) {
  const images = await processDir(path.resolve('assets/projects', slug), path.resolve('public/projects', slug), `/projects/${slug}`, [900, 1800])
  // Pantallas: se omiten los wireframes (wf-*) para la tira de pantallas finales
  const screens = await processDir(
    path.resolve('assets/screens', slug),
    path.resolve('public/projects', slug, 'screens'),
    `/projects/${slug}/screens`,
    [500, 900],
    { skip: (f) => f.startsWith('wf-') },
  )
  if (images.length || screens.length) {
    manifest[slug] = { images, screens }
    console.log(`✓ ${slug}: ${images.length} mockups, ${screens.length} pantallas`)
  }
}

fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')
console.log(`\nManifiesto actualizado: ${path.relative(process.cwd(), MANIFEST)}`)
