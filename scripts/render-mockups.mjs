/**
 * Renderiza los mockups de cada proyecto a partir de escenas HTML/CSS (scripts/mockups/scene.html)
 * usando Microsoft Edge o Chrome instalados (vía playwright-core, sin descargas).
 *
 *   Entrada: assets/screens/<slug>/<pantalla>.png  (pantallas exportadas de Figma a 2x)
 *   Salida:  assets/projects/<slug>/cover.png, hero.png, 01-….png …
 *
 * Uso:  npm run mockups [slug]   →   luego  npm run images
 *
 * Escenas disponibles: iso, trio, poster, single, flow, compare (ver scene.html).
 * Las tarjetas flotantes son recortes reales de las pantallas: crop = [x, y, ancho, alto] en 0–1.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import sharp from 'sharp'

/**
 * Busca las zonas en croma verde de una foto (pantalla de un reloj, carteles en una
 * pared…) y devuelve las cuatro esquinas normalizadas (0–1) de cada una:
 * [arriba-izq, arriba-der, abajo-der, abajo-izq], ordenadas de izquierda a derecha.
 * - count: cuántas zonas buscar (las más grandes).
 * - upright: true → "arriba" es el lado más cercano a la vertical de la foto (carteles);
 *   false → el lado largo es el alto (pantallas verticales de reloj).
 * Si se pasa outFile, guarda una copia de la foto con el verde reemplazado por oscuro.
 */
async function greenQuads(file, outFile, { count = 1, upright = false } = {}) {
  const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true })
  const { width, height, channels } = info
  const isGreen = (i) => {
    const r = data[i], g = data[i + 1], b = data[i + 2]
    return g > 140 && g > r * 1.5 && g > b * 1.5
  }
  // 1) máscara verde y sus componentes conexos más grandes (descarta luces verdes del fondo)
  const mask = new Uint8Array(width * height)
  for (let p = 0; p < width * height; p++) if (isGreen(p * channels)) mask[p] = 1
  const label = new Int32Array(width * height)
  const comps = []
  let id = 0
  for (let p = 0; p < mask.length; p++) {
    if (!mask[p] || label[p]) continue
    id++
    const comp = [], stack = [p]
    label[p] = id
    while (stack.length) {
      const q = stack.pop()
      comp.push(q)
      const x = q % width, y = (q / width) | 0
      for (const n of [x > 0 && q - 1, x < width - 1 && q + 1, y > 0 && q - width, y < height - 1 && q + width]) {
        if (n !== false && mask[n] && !label[n]) { label[n] = id; stack.push(n) }
      }
    }
    comps.push(comp)
  }
  comps.sort((a, b) => b.length - a.length)

  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const rects = comps.slice(0, count).map((comp) => {
    // 2) rectángulo de área mínima sobre la envolvente convexa (la zona puede estar girada)
    const pts = comp.map((q) => [q % width, (q / width) | 0]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
    const lower = [], upper = []
    for (const p of pts) { while (lower.length > 1 && cross(lower.at(-2), lower.at(-1), p) <= 0) lower.pop(); lower.push(p) }
    for (const p of [...pts].reverse()) { while (upper.length > 1 && cross(upper.at(-2), upper.at(-1), p) <= 0) upper.pop(); upper.push(p) }
    const hull = lower.slice(0, -1).concat(upper.slice(0, -1))
    let rect = null
    for (let i = 0; i < hull.length; i++) {
      const [ax, ay] = hull[i], [bx, by] = hull[(i + 1) % hull.length]
      const t = Math.atan2(by - ay, bx - ax)
      const c = Math.cos(t), s = Math.sin(t)
      let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity
      for (const [x, y] of hull) {
        const u = x * c + y * s, v = -x * s + y * c
        minU = Math.min(minU, u); maxU = Math.max(maxU, u); minV = Math.min(minV, v); maxV = Math.max(maxV, v)
      }
      const area = (maxU - minU) * (maxV - minV)
      if (!rect || area < rect.area) rect = { area, t, minU, maxU, minV, maxV }
    }
    const { t, minU, maxU, minV, maxV } = rect
    const ux = [Math.cos(t), Math.sin(t)], vx = [-Math.sin(t), Math.cos(t)]
    const cu = (minU + maxU) / 2, cv = (minV + maxV) / 2
    const center = [cu * ux[0] + cv * vx[0], cu * ux[1] + cv * vx[1]]
    const lu = maxU - minU, lv = maxV - minV
    let down, h, w
    if (upright) {
      // el eje más cercano a la vertical de la foto es el alto
      const uVertical = Math.abs(ux[1]) > Math.abs(vx[1])
      down = uVertical ? ux : vx
      h = uVertical ? lu : lv
      w = uVertical ? lv : lu
    } else {
      down = lu > lv ? ux : vx
      h = Math.max(lu, lv)
      w = Math.min(lu, lv)
    }
    if (down[1] < 0) down = [-down[0], -down[1]]
    const right = [down[1], -down[0]]
    return { center, down, right, w, h }
  })
  rects.sort((a, b) => a.center[0] - b.center[0])

  // 3) copia de la foto sin el verde (lo que quede asomando se ve oscuro, como un bisel)
  if (outFile) {
    const out = Buffer.from(data)
    for (let p = 0; p < width * height; p++) {
      const x = p % width, y = (p / width) | 0
      const inside = rects.some(({ center, down, right, w, h }) => {
        const du = (x - center[0]) * right[0] + (y - center[1]) * right[1]
        const dv = (x - center[0]) * down[0] + (y - center[1]) * down[1]
        return Math.abs(du) <= w * 0.6 && Math.abs(dv) <= h * 0.6
      })
      if (!inside) continue
      const i = p * channels
      if (data[i + 1] > data[i] + 25 && data[i + 1] > data[i + 2] + 25) { out[i] = 10; out[i + 1] = 11; out[i + 2] = 10 }
    }
    await sharp(out, { raw: { width, height, channels } }).png().toFile(outFile)
  }
  return rects.map(({ center, down, right, w, h }) => {
    const corner = (sx, sy) => [
      (center[0] + right[0] * sx * w / 2 + down[0] * sy * h / 2) / width,
      (center[1] + right[1] * sx * w / 2 + down[1] * sy * h / 2) / height,
    ]
    return [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)]
  })
}

const SCENE = pathToFileURL(path.resolve('scripts/mockups/scene.html')).href
const OUT = path.resolve('assets/projects')
const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
]

// ---------------------------------------------------------------- paletas (tomadas de las pantallas)

const C = {
  pikisports: { dark: '#151715', panel: '#1d201c', light: '#e9ece4', lime: '#b4f048', green: '#48e490' },
  goaltime: { green: '#1d4a12', mid: '#6ca860', cream: '#f2eee2', sage: '#c3ceac' },
  piki: { teal: '#063e48', cyan: '#0c9cb4', lime: '#ccd83c', light: '#edf1ec' },
}

const NO_VIGNETTE = 'rgba(0,0,0,0)'

// Recortes reales de interfaz (fracciones de la pantalla)
// Cada recorte toma el componente completo, borde a borde (medido sobre la pantalla),
// y `rf` replica su radio de esquina para que la máscara siga el borde del diseño.
const CROPS = {
  pikisports: {
    nivel: ['progreso', [0.0498, 0.1877, 0.9005, 0.2363], 0.025],
    semana: ['progreso', [0.0498, 0.448, 0.9005, 0.222], 0.025],
  },
  goaltime: {
    predio: ['resultados', [0.0535, 0.1785, 0.8935, 0.2078], 0.06],
    jugar: ['home', [0.053, 0.7256, 0.893, 0.0779], 'pill'],
    reservar: ['home', [0.053, 0.8304, 0.893, 0.0785], 'pill'],
  },
  piki: {
    bateria: ['home', [0.0497, 0.2513, 0.902, 0.0864], 0.024],
    recomendacion: ['home', [0.0497, 0.6866, 0.9007, 0.0976], 0.027],
  },
}
const crop = (slug, key, o) => {
  const [name, c, rf] = CROPS[slug][key]
  return { name, crop: c, rf, ...o }
}

// ---------------------------------------------------------------- escenas por proyecto

const WIDE = { W: 2400, H: 1500 }
const TALL = { W: 1600, H: 2000 }
const HERO = { W: 2400, H: 1350 }
const COVER = { W: 1800, H: 1500 } // tarjeta de la home: se funde con el color de la tarjeta

const projects = {
  // Morfología II (2024): sistema de tres piezas impresas sobre el desgaste
  'el-inicio-del-fin': () => {
    const bg = '#2f2822'
    const wall = { type: 'wall', bg, photo: 'el-inicio-del-fin-pared.png', prints: ['banner', 'cuadrado', 'apaisado'], vignette: 'rgba(0,0,0,.25)' }
    const blurred = { bg, bgPhoto: '_sin-verde-el-inicio-del-fin-pared.png', tint: 'rgba(47,40,34,.35)' }
    return {
      cover: { W: 2304, H: 1536, ...wall },
      hero: { W: 2304, H: 1536, ...wall },
      '01-apaisado': { ...WIDE, type: 'print', ...blurred, print: 'apaisado' },
      '02-banner': { ...TALL, type: 'print', ...blurred, print: 'banner', fitH: 0.88 },
      '03-cuadrado': { ...TALL, type: 'print', ...blurred, print: 'cuadrado', fitW: 0.86 },
    }
  },

  pikisports: () => {
    const c = C.pikisports
    const s = 'pikisports'
    const hifi = ['home', 'ejercicio', 'completado', 'generar', 'rutina', 'bienestar', 'receta', 'ejercicios', 'desafios', 'comunidad', 'perfil', 'progreso', 'desafio', 'splash', 'onboarding']
    const darkGlows = [
      { x: 0.5, y: 0.5, size: 0.55, color: c.green, o: 0.22 },
      { x: 0.62, y: 0.38, size: 0.3, color: c.lime, o: 0.22 },
    ]
    return {
      // Portada: foto de entrenamiento (IA) + la app en uso
      cover: { ...COVER, type: 'single', bg: c.dark, photo: 'pikisports.png', photoPos: '18% 50%', vignette: 'rgba(0,0,0,.35)',
        shade: `linear-gradient(90deg, ${c.dark} 0%, rgba(21,23,21,0) 26%), linear-gradient(0deg, rgba(21,23,21,.7) 0%, rgba(21,23,21,0) 38%)`,
        main: 'home', pxr: 0.74, pw: 500, ptransform: 'rotateY(-12deg) rotateZ(4deg)' },
      hero: { ...HERO, type: 'iso', bg: c.dark, screens: hifi },
      '01-entrenamiento': { ...WIDE, type: 'trio', bg: c.dark, bgPhoto: 'pikisports.png', tint: 'rgba(21,23,21,.45)', screens: ['generar', 'rutina', 'ejercicio'] },
      '02-logro': { ...TALL, type: 'single', bg: c.dark, bgPhoto: 'pikisports.png', bgPos: '30% 50%', tint: 'rgba(21,23,21,.4)', main: 'completado' },
      '03-progreso': { ...TALL, type: 'single', bg: c.dark, bgPhoto: 'pikisports-casa.png', bgPos: '35% 50%', tint: 'rgba(21,23,21,.3)', main: 'progreso',
        ptransform: 'rotateY(12deg) rotateZ(-3deg)' },
      '04-wireframes': { ...WIDE, type: 'compare', bg: c.dark, bgPhoto: 'pikisports-casa.png', tint: 'rgba(21,23,21,.45)', pw: 420,
        pairs: [['wf-home', 'home'], ['wf-generar', 'generar'], ['wf-rutina', 'rutina']] },
      '05-receta': { ...TALL, type: 'single', bg: c.light, bgPhoto: 'pikisports-comida.png', tint: 'rgba(233,236,228,.15)', vignette: 'rgba(0,0,0,.2)', main: 'receta' },
      '06-comunidad': { ...TALL, type: 'single', bg: c.dark, bgPhoto: 'pikisports-grupo.png', tint: 'rgba(21,23,21,.3)', main: 'comunidad', ptransform: 'rotateY(10deg) rotateZ(-3deg)' },
      '07-secciones': { ...WIDE, type: 'flow', bg: c.dark, bgPhoto: 'pikisports-grupo.png', tint: 'rgba(21,23,21,.5)', screens: ['ejercicios', 'desafios', 'bienestar', 'perfil', 'progreso'] },
      // Versión para relojes inteligentes (pantallas en assets/watch/pikisports)
      // Fotos reales de relojes (IA) con la pantalla en croma verde, reemplazada por la app
      '08-reloj': { W: 2304, H: 1536, type: 'wrist', bg: c.dark, photo: 'pikisports-reloj-escaleras.png', watchScreen: 'desafio', vignette: 'rgba(0,0,0,.2)' },
      '09-reloj-casa': { W: 1536, H: 2304, type: 'wrist', bg: c.dark, photo: 'pikisports-reloj-casa.png', watchScreen: 'ejercicio', vignette: 'rgba(0,0,0,.2)' },
      '10-reloj-gimnasio': { W: 1536, H: 2304, type: 'wrist', bg: c.dark, photo: 'pikisports-reloj-gimnasio.png', watchScreen: 'rutina', vignette: 'rgba(0,0,0,.2)' },
    }
  },

  goaltime: () => {
    const c = C.goaltime
    const s = 'goaltime'
    const all = ['home', 'cancha', 'resultados', 'onboarding-1', 'onboarding-2', 'apertura', 'filtros', 'partido', 'pago', 'reserva', 'mis-reservas', 'chats', 'chat', 'perfil', 'ubicacion']
    const greenGlows = [
      { x: 0.5, y: 0.55, size: 0.6, color: c.mid, o: 0.35 },
      { x: 0.3, y: 0.3, size: 0.3, color: '#9cd86c', o: 0.18 },
    ]
    return {
      // Portada: partido entre amigos en una cancha (IA) + la app para reservarla
      cover: { ...COVER, type: 'single', bg: c.green, photo: 'goaltime.png', photoPos: '20% 50%', vignette: 'rgba(0,0,0,.25)',
        shade: `linear-gradient(90deg, ${c.green} 0%, rgba(29,74,18,0) 26%), linear-gradient(0deg, rgba(29,74,18,.65) 0%, rgba(29,74,18,0) 36%)`,
        main: 'home', pxr: 0.74, pw: 500, ptransform: 'rotateY(-12deg) rotateZ(4deg)' },
      hero: { ...HERO, type: 'iso', bg: c.green, screens: all },
      '01-reserva': { ...WIDE, type: 'poster', bg: c.green, bgPhoto: 'goaltime.png', tint: 'rgba(29,74,18,.35)', main: 'home', pw: 520 },
      '02-cancha': { ...TALL, type: 'single', bg: c.green, bgPhoto: 'goaltime-noche.png', tint: 'rgba(16,40,10,.25)', main: 'cancha' },
      '03-resultados': { ...TALL, type: 'single', bg: c.green, bgPhoto: 'goaltime.png', bgPos: '30% 50%', tint: 'rgba(29,74,18,.3)', main: 'resultados', ptransform: 'rotateY(10deg) rotateZ(-3deg)' },
      '04-flujo': { ...WIDE, type: 'flow', bg: c.cream, bgPhoto: 'goaltime-amigos.png', tint: 'rgba(242,238,226,.3)', vignette: 'rgba(30,30,10,.25)', screens: ['filtros', 'partido', 'pago', 'reserva', 'mis-reservas'] },
      '05-chat': { ...TALL, type: 'single', bg: c.green, bgPhoto: 'goaltime-amigos.png', tint: 'rgba(29,74,18,.25)', main: 'chat' },
      // Completa la fila junto al chat (las imágenes verticales van de a pares)
      '06-ubicacion': { ...TALL, type: 'single', bg: c.green, bgPhoto: 'goaltime-noche.png', bgPos: '70% 50%', tint: 'rgba(16,40,10,.3)', main: 'ubicacion', ptransform: 'rotateY(10deg) rotateZ(-3deg)' },
      '07-onboarding': { ...WIDE, type: 'trio', bg: c.green, bgPhoto: 'goaltime-noche.png', tint: 'rgba(16,40,10,.4)', screens: ['onboarding-1', 'apertura', 'onboarding-2'] },
    }
  },

  piki: () => {
    const c = C.piki
    const s = 'piki'
    const all = ['home', 'estiramiento', 'mapa-corporal', 'mi-estado', 'informe', 'planificacion', 'nutricion', 'receta', 'relajacion', 'relajacion-2', 'intro-1', 'intro-2', 'intro-3', 'intro-4', 'login', 'perfil', 'actividad']
    const tealGlows = [
      { x: 0.55, y: 0.45, size: 0.55, color: c.cyan, o: 0.35 },
      { x: 0.32, y: 0.72, size: 0.3, color: c.lime, o: 0.18 },
    ]
    return {
      // Portada: atleta estirando en recuperación (IA) + la app de seguimiento
      cover: { ...COVER, type: 'single', bg: c.teal, photo: 'pikirecovery.png', photoPos: '22% 50%', vignette: 'rgba(0,0,0,.25)',
        shade: `linear-gradient(90deg, ${c.teal} 0%, rgba(6,62,72,0) 26%), linear-gradient(0deg, rgba(6,62,72,.65) 0%, rgba(6,62,72,0) 36%)`,
        main: 'home', pxr: 0.74, pw: 500, ptransform: 'rotateY(-12deg) rotateZ(4deg)' },
      hero: { ...HERO, type: 'iso', bg: c.teal, screens: all },
      '01-recuperacion': { ...WIDE, type: 'trio', bg: c.teal, bgPhoto: 'pikirecovery.png', tint: 'rgba(6,62,72,.35)', screens: ['mapa-corporal', 'estiramiento', 'mi-estado'] },
      '02-estiramiento': { ...TALL, type: 'single', bg: c.teal, bgPhoto: 'pikirecovery.png', bgPos: '30% 50%', tint: 'rgba(6,62,72,.25)', main: 'estiramiento' },
      '03-mi-estado': { ...TALL, type: 'single', bg: c.teal, bgPhoto: 'pikirecovery-sala.png', tint: 'rgba(6,62,72,.3)', main: 'mi-estado', ptransform: 'rotateY(10deg) rotateZ(-3deg)' },
      '04-introduccion': { ...WIDE, type: 'flow', bg: c.teal, bgPhoto: 'pikirecovery-relajacion.png', tint: 'rgba(6,62,72,.45)', screens: ['login', 'intro-1', 'intro-2', 'intro-3', 'intro-4'] },
      '05-relajacion': { ...TALL, type: 'single', bg: c.light, bgPhoto: 'pikirecovery-relajacion.png', tint: 'rgba(6,62,72,.15)', vignette: 'rgba(0,30,40,.25)', main: 'relajacion' },
      '06-informe': { ...TALL, type: 'single', bg: c.teal, bgPhoto: 'pikirecovery-sala.png', bgPos: '70% 50%', tint: 'rgba(6,62,72,.25)', main: 'informe', ptransform: 'rotateY(10deg) rotateZ(-3deg)' },
      '07-seguimiento': { ...WIDE, type: 'flow', bg: c.teal, bgPhoto: 'pikirecovery-sala.png', tint: 'rgba(6,62,72,.4)', screens: ['relajacion-2', 'planificacion', 'nutricion', 'perfil', 'actividad'] },
    }
  },
}

// ---------------------------------------------------------------- render

const executablePath = BROWSERS.find((b) => fs.existsSync(b))
if (!executablePath) throw new Error('No se encontró Edge ni Chrome instalados.')

const browser = await chromium.launch({ executablePath, args: ['--allow-file-access-from-files'] })
const only = process.argv[2]

for (const [slug, build] of Object.entries(projects)) {
  if (only && only !== slug) continue
  const dir = path.join(OUT, slug)
  fs.mkdirSync(dir, { recursive: true })
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f))

  for (const [name, scene] of Object.entries(build())) {
    if (scene.type === 'wrist' || scene.type === 'wall') {
      const clean = `_sin-verde-${scene.photo}`
      const quads = await greenQuads(path.resolve('assets/photos', scene.photo), path.resolve('assets/photos', clean), {
        count: scene.type === 'wall' ? scene.prints.length : 1,
        upright: scene.type === 'wall',
      })
      if (scene.type === 'wrist') scene.quad = quads[0]
      else scene.quads = quads
      scene.photo = clean
    }
    const page = await browser.newPage({ viewport: { width: scene.W, height: scene.H }, deviceScaleFactor: 1 })
    await page.addInitScript((s) => (window.SCENE = s), { slug, ...scene })
    await page.goto(SCENE)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode().catch(() => {})))
      // los fondos de las tarjetas flotantes
      const urls = [...document.querySelectorAll('.card')].map((c) => getComputedStyle(c).backgroundImage.slice(5, -2))
      await Promise.all(urls.map((u) => new Promise((r) => { const im = new Image(); im.onload = im.onerror = r; im.src = u })))
    })
    await page.locator('.stage').screenshot({ path: path.join(dir, `${name}.png`) })
    await page.close()
    console.log(`✓ ${slug}/${name}.png`)
  }
}
await browser.close()