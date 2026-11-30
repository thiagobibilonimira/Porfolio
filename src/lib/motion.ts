import type { Variants } from 'motion/react'

/** Curva de salida suave usada en todo el sitio. */
export const ease = [0.22, 1, 0.36, 1] as const

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: (delay: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.9, ease, delay } }),
}

/** Texto que emerge desde una máscara (para títulos). */
export const lineUp: Variants = {
  hidden: { y: '105%' },
  show: (i: number = 0) => ({
    y: '0%',
    transition: { duration: 1.1, ease, delay: 0.15 + i * 0.09 },
  }),
}
