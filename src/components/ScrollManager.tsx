import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Se monta dentro de cada página: al entrar (o al cambiar el hash)
 * desplaza hasta la sección indicada, o al inicio si no hay hash.
 */
export function usePageScroll() {
  const { hash, key } = useLocation()
  const mounted = useRef(false)

  useEffect(() => {
    // Al llegar desde otra página se salta directo; dentro de la misma página se desplaza suave.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const behavior = (!mounted.current || reduce ? 'instant' : 'smooth') as ScrollBehavior
    mounted.current = true

    if (!hash) {
      window.scrollTo({ top: 0, behavior })
      return
    }
    const el = document.getElementById(decodeURIComponent(hash.slice(1)))
    if (!el) return
    // Esperar un frame para que el layout esté listo
    requestAnimationFrame(() => el.scrollIntoView({ behavior }))
  }, [hash, key])
}

/** Evita que el navegador restaure el scroll por su cuenta en navegación SPA. */
export function ScrollManager() {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  }, [])
  return null
}
