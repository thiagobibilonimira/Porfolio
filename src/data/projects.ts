/**
 * PROYECTOS
 * ---------------------------------------------------------------
 * Toda la información de los trabajos vive acá.
 *
 * Para agregar un proyecto nuevo:
 *   1. Sumá un objeto al array `projects` con un `slug` único.
 *   2. Exportá sus pantallas de Figma a assets/screens/<slug>/ y definí sus escenas
 *      en scripts/render-mockups.mjs → `npm run mockups`.
 *      (O poné tus propias imágenes en assets/projects/<slug>/: cover, hero, 01-…)
 *   3. `npm run images` para optimizarlas.
 *
 * Los campos vacíos ('' o []) no se muestran en la web pública.
 */
import manifest from './images.json'
import { asset } from '../lib/asset'

export type ProjectImage = {
  name: string
  width: number
  height: number
  srcset: { src: string; width: number }[]
}

export type Project = {
  slug: string
  title: string
  category: string
  year: string
  /** Una línea que acompaña al título en la tarjeta de inicio. */
  summary: string
  /** Párrafos de la página del proyecto. */
  description: string[]
  /** Datos adicionales (Rol, Herramientas, Cliente…). Solo se muestran los completos. */
  details: { label: string; value: string }[]
  /** Colores de la tarjeta y la cabecera del proyecto (tomados de la propia app). */
  theme: { bg: string; fg: string; accent: string; onAccent: string }
  /** Paleta de la interfaz, extraída de las pantallas. */
  palette: { name: string; hex: string }[]
  /** Pantalla que representa al proyecto en el collage del inicio. */
  heroScreen: string
  /** Si se muestra en «Trabajos seleccionados» del inicio (todos aparecen en /trabajos). */
  featured?: boolean
  link?: { label: string; href: string }
}

export const projects: Project[] = [
  {
    slug: 'pikisports',
    title: 'PikiSports',
    category: 'UX/UI — App móvil y reloj',
    year: '2026',
    summary: 'Rutinas en segundos, adaptadas a tu tiempo, tu lugar y tu día.',
    description: [
      'Muchas personas quieren moverse más, pero no logran empezar. El problema no es la falta de tiempo, sino la dificultad para arrancar: no saber qué hacer, dónde ni cómo.',
      'PikiSports nace frente al sedentarismo que generan la tecnología y la carga horaria. Las apps de entrenamiento más conocidas se limitan a registrar la actividad: no proponen qué hacer ni se adaptan al contexto de cada persona. El propósito es reducir esa fricción para que cualquiera pueda hacer actividad física sin ir a un gimnasio ni tener conocimientos previos.',
      'La app arma una rutina en segundos según el tiempo disponible y el lugar donde está el usuario. Los desafíos cotidianos, como subir escaleras o caminar al trabajo, también cuentan como actividad. Para quienes sí entrenan en un gimnasio, suma una sección con ejercicios específicos.',
      'Para sostener el hábito, la gamificación hace visible el progreso con experiencia, rachas e insignias; una comunidad opcional permite compartir logros sin presión, y un espacio de bienestar reúne recetas y contenidos de nutrición.',
      'La extensión para relojes inteligentes acompaña al usuario durante el día: facilita el inicio de la actividad, sigue cada ejercicio con su temporizador y sincroniza métricas, logros y rachas con la app.',
    ],
    details: [
      { label: 'Rol', value: 'Diseñador' },
      { label: 'Herramientas', value: 'Figma, Illustrator, Photoshop' },
    ],
    theme: { bg: '#151715', fg: '#f2f5ee', accent: '#b4f048', onAccent: '#151715' },
    palette: [
      { name: 'Grafito', hex: '#252525' },
      { name: 'Lima', hex: '#B6F44A' },
      { name: 'Verde', hex: '#36E19B' },
      { name: 'Superficie', hex: '#3F3F3F' },
      { name: 'Gris', hex: '#6D6D6D' },
    ],
    heroScreen: 'home',
    featured: true,
  },
  {
    slug: 'goaltime',
    title: 'GoalTime',
    category: 'UX/UI — App móvil',
    year: '2024',
    summary: 'Organizar el partido y reservar la cancha, todo en una sola app.',
    description: [
      'Organizar un partido entre amigos suele ser más difícil que jugarlo: ponerse de acuerdo, encontrar una cancha libre y reservarla implica llamar, consultar precios y horarios, y buscar cómo llegar.',
      'Las herramientas que se usaban para esto, como redes sociales, mapas o apps para armar partidos, resolvían partes del problema, pero ninguna reunía todo en un solo lugar. El objetivo de GoalTime fue unificar esa experiencia para que reservar una cancha sea simple y rápido.',
      'La app reúne lo que ofrecen los complejos: fotos, reseñas, ubicación con mapa satelital, disponibilidad horaria en línea y precios sin tener que consultar. Desde ahí se busca por zona, día, horario, superficie y tamaño de cancha, se reserva, se paga y se puede chatear con cada complejo.',
      'Como función complementaria, «¡Estoy para jugar!» permite sumarse a partidos donde falta gente. El usuario configura sus preferencias y, si en ese momento no hay ningún partido disponible, queda postulado y recibe un aviso cuando aparece uno.',
      'El proceso incluyó entrevistas a jugadores y dueños de canchas, análisis de la competencia, flujos de usuario y prototipos en media fidelidad validados con testeos remotos, antes de llegar a la interfaz en alta fidelidad.',
    ],
    details: [
      { label: 'Rol', value: 'Diseñador' },
      { label: 'Herramientas', value: 'Figma, Illustrator' },
    ],
    theme: { bg: '#1d4a12', fg: '#fcfcf0', accent: '#fcfcf0', onAccent: '#1d4a12' },
    palette: [
      { name: 'Crema', hex: '#FCFCF0' },
      { name: 'Césped', hex: '#246C00' },
      { name: 'Verde medio', hex: '#6CA860' },
      { name: 'Salvia', hex: '#C0CCA8' },
      { name: 'Noche', hex: '#00243C' },
    ],
    heroScreen: 'home',
    featured: true,
  },
  {
    slug: 'piki',
    title: 'Piki',
    category: 'UX/UI — App móvil',
    year: '2025',
    summary: 'Herramientas de recuperación física y mental para deportistas en formación.',
    description: [
      'En el deporte formativo, la recuperación suele quedar en segundo plano: el cansancio y las molestias se naturalizan, y el descanso, la alimentación o la salud mental no reciben la misma atención que el entrenamiento.',
      'Piki nace de una problemática que atraviesa nuestro país: los deportistas en formación no cuentan con el personal, el conocimiento ni las herramientas que tiene un profesional para cuidar su recuperación física y mental. El proyecto parte de una idea: recuperar también es entrenar.',
      'El propósito de la app es hacer visible lo invisible: transformar las sensaciones del deportista en datos claros e integrar la recuperación a la rutina diaria, de forma activa y preventiva, para mejorar el rendimiento y alargar la carrera deportiva. Funciona como apoyo y no reemplaza el acompañamiento de entrenadores y profesionales.',
      'Un check-in diario arma el informe del día con la batería, el sueño y el estado físico, mental y de recuperación. Las molestias se registran tocando un mapa corporal; «Mi estado» muestra la evolución de la semana y permite compartirla con el entrenador, el kinesiólogo o el psicólogo, y una planificación semanal anticipa las jornadas de mayor carga. La sección Recuperar reúne ejercicios guiados de relajación y elongación, artículos y contenidos de nutrición.',
      'La gamificación, con rachas, objetivos diarios y logros, incentiva la constancia sin generar competencia, y una extensión para relojes inteligentes suma automáticamente datos de sueño, frecuencia cardíaca y actividad. La app forma parte de un ecosistema más amplio que también incluye una experiencia interactiva en realidad virtual y un evento presencial.',
    ],
    details: [
      { label: 'Rol', value: 'Diseñador' },
      { label: 'Herramientas', value: 'Figma, Illustrator, Photoshop' },
    ],
    theme: { bg: '#063e48', fg: '#f3f5f0', accent: '#ccd83c', onAccent: '#063e48' },
    palette: [
      { name: 'Petróleo', hex: '#004854' },
      { name: 'Lima', hex: '#CCD83C' },
      { name: 'Cian', hex: '#0C9CB4' },
      { name: 'Niebla', hex: '#CCD8D8' },
      { name: 'Hueso', hex: '#FCFCF0' },
    ],
    heroScreen: 'estiramiento',
    featured: true,
  },
  {
    slug: 'el-inicio-del-fin',
    title: 'El inicio del fin',
    category: 'Diseño gráfico — Sistema visual',
    year: '2024',
    summary: 'Un sistema visual de tres piezas sobre el desgaste, a partir de fotografías propias.',
    description: [
      'Un sistema visual de tres piezas que, a partir de fotografías propias, explora una misma idea: el desgaste.',
      'El proyecto parte de la fotografía: salir a registrar el entorno, encontrar un concepto en esas imágenes y representarlo de distintas maneras, en piezas de diferente tamaño que se lean como un sistema.',
      'Cada pieza aborda el desgaste desde un lugar distinto: un edificio que se deteriora, fachadas y tejados que asoman entre roturas del papel, y árboles que van perdiendo sus hojas. Un banner vertical, un formato cuadrado y uno apaisado muestran que el deterioro es un proceso paulatino, que alcanza tanto a lo físico como a lo emocional.',
      'Las tres piezas comparten una tipografía condensada con textura de esténcil, una paleta sepia, un fondo de papel envejecido y una frase que acompaña cada imagen. Esos recursos las unen como sistema y sostienen la idea central: el desgaste marca el inicio del fin.',
    ],
    details: [
      { label: 'Rol', value: 'Diseñador y fotógrafo' },
      { label: 'Herramientas', value: 'Photoshop, Illustrator' },
    ],
    theme: { bg: '#2f2822', fg: '#f1ebdd', accent: '#c9b48c', onAccent: '#2f2822' },
    palette: [
      { name: 'Papel', hex: '#F1EBDD' },
      { name: 'Arena', hex: '#C9B48C' },
      { name: 'Oliva', hex: '#7D6E3E' },
      { name: 'Tierra', hex: '#5A3D24' },
      { name: 'Sepia', hex: '#2F2822' },
    ],
    heroScreen: '',
  },
]

type Manifest = Record<string, { images: ProjectImage[]; screens: ProjectImage[] }>

// Las rutas del manifiesto son absolutas (/projects/…); se les antepone la base del sitio.
const withBase = (img: ProjectImage): ProjectImage => ({
  ...img,
  srcset: img.srcset.map((s) => ({ ...s, src: asset(s.src) })),
})
const data: Manifest = Object.fromEntries(
  Object.entries(manifest as Manifest).map(([slug, v]) => [slug, { images: v.images.map(withBase), screens: v.screens.map(withBase) }]),
)

/**
 * cover   → tarjeta del inicio (`cover.*`)
 * hero    → cabecera de la página del proyecto (`hero.*`, si no existe usa la portada)
 * gallery → el resto de los mockups, ordenados por nombre
 * screens → pantallas sueltas de la app
 */
export function getProjectImages(slug: string) {
  const list = data[slug]?.images ?? []
  const cover = list.find((i) => i.name === 'cover') ?? list[0] ?? null
  const hero = list.find((i) => i.name === 'hero') ?? cover
  const gallery = list.filter((i) => i !== cover && i !== hero)
  const screens = data[slug]?.screens ?? []
  return { cover, hero, gallery, screens }
}

export function getScreen(slug: string, name: string) {
  return data[slug]?.screens.find((s) => s.name === name) ?? null
}

export function getProject(slug: string) {
  const index = projects.findIndex((p) => p.slug === slug)
  if (index === -1) return null
  return {
    project: projects[index],
    index,
    next: projects[(index + 1) % projects.length],
  }
}

export const pad = (n: number) => String(n).padStart(2, '0')

/** Conjunto de srcset listo para <img>. */
export const srcSet = (img: ProjectImage) => img.srcset.map((s) => `${s.src} ${s.width}w`).join(', ')
