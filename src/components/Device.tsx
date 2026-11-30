import type { CSSProperties } from 'react'
import { srcSet, type ProjectImage } from '../data/projects'

/** Pantalla real dentro de un marco de iPhone hecho en CSS. */
export function Device({
  screen,
  alt,
  width,
  sizes = '300px',
  priority = false,
  className = '',
  style,
}: {
  screen: ProjectImage | null
  alt: string
  /** Ancho de la pantalla (cualquier unidad CSS). */
  width: string
  sizes?: string
  priority?: boolean
  className?: string
  style?: CSSProperties
}) {
  return (
    <div className={`device ${className}`} style={{ ['--pw' as string]: width, ...style }}>
      <div className="device-screen">
        {screen && (
          <img
            src={screen.srcset.at(-1)!.src}
            srcSet={srcSet(screen)}
            sizes={sizes}
            alt={alt}
            width={screen.width}
            height={screen.height}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
          />
        )}
      </div>
    </div>
  )
}
