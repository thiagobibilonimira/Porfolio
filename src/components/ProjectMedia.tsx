import { motion } from 'motion/react'
import type { ProjectImage } from '../data/projects'
import { ease } from '../lib/motion'

type Props = {
  image: ProjectImage | null
  /** Proporción del marco, ej. '4 / 5'. Si se omite se usa la de la imagen. */
  aspect?: string
  alt: string
  /** Texto que aparece en el placeholder. */
  label: string
  sizes?: string
  priority?: boolean
  /** Agrega el zoom sutil al pasar el cursor sobre el `group` padre. */
  hoverZoom?: boolean
  className?: string
}

function ratio(aspect: string) {
  const [w, h] = aspect.split('/').map((n) => parseFloat(n))
  return w / h
}

/**
 * Imagen de proyecto con aparición por máscara al entrar en pantalla.
 * Si todavía no hay imagen, muestra un placeholder sobrio con la proporción final.
 */
export function ProjectMedia({
  image,
  aspect,
  alt,
  label,
  sizes = '100vw',
  priority = false,
  hoverZoom = false,
  className = '',
}: Props) {
  const frame = aspect ?? (image ? `${image.width} / ${image.height}` : '4 / 3')

  // Si la imagen tiene una proporción muy distinta al marco (ej. un mockup vertical),
  // se muestra completa sobre el fondo tonal en lugar de recortarse.
  const contain = image ? Math.abs(image.width / image.height - ratio(frame)) / ratio(frame) > 0.25 : false

  return (
    <motion.div
      className={`relative overflow-hidden bg-tone ${className}`}
      style={{ aspectRatio: frame }}
      initial={{ clipPath: 'inset(12% 0% 0% 0%)', opacity: 0 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.2, ease }}
    >
      {image ? (
        <motion.img
          src={image.srcset.at(-1)!.src}
          srcSet={image.srcset.map((s) => `${s.src} ${s.width}w`).join(', ')}
          sizes={sizes}
          width={image.width}
          height={image.height}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          className={`h-full w-full transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            contain ? 'object-contain p-[8%]' : 'object-cover'
          } ${hoverZoom ? 'group-hover:scale-[1.03]' : ''}`}
          initial={{ scale: 1.06 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease }}
        />
      ) : (
        <div
          role="img"
          aria-label={`${alt} (imagen pendiente)`}
          className={`absolute inset-0 flex flex-col justify-between p-4 transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:p-5 ${
            hoverZoom ? 'group-hover:scale-[1.03]' : ''
          }`}
        >
          <span className="self-end font-sans text-[0.6875rem] text-muted/70 tabular-nums">
            {frame.replace(/\s/g, '')}
          </span>
          <span className="font-display text-sm font-medium text-muted/80">{label}</span>
        </div>
      )}
    </motion.div>
  )
}
