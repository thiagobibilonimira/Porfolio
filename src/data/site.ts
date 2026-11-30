/**
 * Datos generales del sitio.
 * Editá este archivo para actualizar textos de contacto y redes.
 * Un enlace con `href` vacío no se muestra en la web.
 */

export const site = {
  name: 'Thiago Bibiloni Mira',
  role: 'Diseñador multimedia y de interacción',
  statement: 'Diseño experiencias visuales y digitales que conectan ideas, personas y tecnología.',

  about: [
    'Soy Thiago, diseñador multimedia y de interacción. Me interesa explorar la relación entre diseño, tecnología y personas, desarrollando soluciones visuales y experiencias digitales.',
    'Disfruto transformar ideas en propuestas claras, funcionales y visualmente cuidadas.',
  ],

  /** Fotografía personal. Dejá `null` para mostrar el espacio reservado. */
  portrait: { src: '/retrato.webp?v=2', alt: 'Thiago Bibiloni Mira', width: 712, height: 890 } as null | {
    src: string
    alt: string
    width: number
    height: number
  },

  contact: {
    email: 'thiago.bibiloni.mira@gmail.com',
    /** Contacto principal. Número argentino 11 6173-7676 en formato internacional (54 9 + área + número). */
    whatsapp: { number: '+54 9 11 6173-7676', href: 'https://wa.me/5491161737676' },
    links: [
      // Completá las URLs de tus perfiles. Si dejás `href` vacío, el enlace se oculta.
      { label: 'Instagram', handle: '@thiagobibi_', href: 'https://www.instagram.com/thiagobibi_/' },
      { label: 'LinkedIn', handle: '', href: '' },
      { label: 'Behance', handle: '', href: '' },
    ],
  },
} as const

export const navigation = [
  { label: 'Inicio', id: 'inicio' },
  { label: 'Trabajos', id: 'trabajos' },
  { label: 'Sobre mí', id: 'sobre-mi' },
  { label: 'Contacto', id: 'contacto' },
] as const
