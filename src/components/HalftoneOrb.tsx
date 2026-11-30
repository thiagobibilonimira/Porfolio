import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ease } from '../lib/motion'

/** Posición y radio de la lente del hero (en px relativos al hero); r = 0 si no está activa. */
export const lensState = { x: -9999, y: -9999, r: 0 }

const INK = [23, 23, 23]
const ACCENT = [82, 46, 166]

/**
 * Fondo animado del hero: una grilla de puntos que cambian de tamaño
 * siguiendo ondas que se cruzan. Se anima sola, sin depender del cursor.
 */
export function HalftoneField() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const ctx = el.getContext('2d')
    if (!ctx) return

    let w = 0
    let h = 0
    let raf = 0
    let visible = true

    const resize = () => {
      const r = el.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      el.width = Math.round(w * dpr)
      el.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      const step = Math.max(14, Math.min(22, w / 72))
      const maxDot = step * 0.32
      const ox = (w % step) / 2 + step / 2
      const oy = (h % step) / 2 + step / 2

      // dos focos de ondas que se desplazan lentamente por la pantalla
      const s1x = w * (0.62 + Math.sin(t * 0.00013) * 0.25)
      const s1y = h * (0.35 + Math.cos(t * 0.00017) * 0.25)
      const s2x = w * (0.3 + Math.cos(t * 0.00011) * 0.3)
      const s2y = h * (0.7 + Math.sin(t * 0.00015) * 0.2)
      const scale = 900 / Math.max(w, 600)

      for (let py = oy; py < h; py += step) {
        for (let px = ox; px < w; px += step) {
          const d1 = Math.hypot(px - s1x, py - s1y) * scale
          const d2 = Math.hypot(px - s2x, py - s2y) * scale
          let v =
            Math.sin(d1 * 0.022 - t * 0.0016) * 0.45 +
            Math.sin(d2 * 0.017 - t * 0.0012) * 0.35 +
            Math.sin(px * 0.004 + py * 0.006 + t * 0.0005) * 0.2
          v = v * 0.5 + 0.5
          const r = 0.5 + Math.pow(v, 2.2) * maxDot
          const k = Math.pow(v, 4)
          const c = INK.map((val, j) => Math.round(val + (ACCENT[j] - val) * k))
          // bajo la lente los puntos se refuerzan para que se lean al invertirse
          let alpha = 0.06 + Math.pow(v, 1.5) * 0.3
          if (lensState.r > 0) {
            const dl = Math.hypot(px - lensState.x, py - lensState.y)
            if (dl < lensState.r + step) {
              const m = Math.min(1, Math.max(0, (lensState.r + step - dl) / step))
              alpha += m * (0.22 + Math.pow(v, 1.5) * 0.35)
            }
          }
          ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${alpha})`
          ctx.beginPath()
          ctx.arc(px, py, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    resize()
    const ro = new ResizeObserver(() => {
      resize()
      if (reduce) draw(4000)
    })
    ro.observe(el)

    if (reduce) {
      draw(4000)
      return () => ro.disconnect()
    }

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(el)
    const loop = (t: number) => {
      if (visible && !document.hidden) draw(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [reduce])

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.8, ease, delay: 0.3 }}
    >
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      {/* velo que asegura la lectura de la navegación y del nombre (se abre bajo la lente) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, var(--color-paper) 0, transparent 7rem, transparent 45%, color-mix(in srgb, var(--color-paper) 45%, transparent) 72%, color-mix(in srgb, var(--color-paper) 85%, transparent) 100%)',
          maskImage: 'radial-gradient(circle var(--lr, 0px) at var(--lx, -999px) var(--ly, -999px), transparent 98%, #000 100%)',
          WebkitMaskImage:
            'radial-gradient(circle var(--lr, 0px) at var(--lx, -999px) var(--ly, -999px), transparent 98%, #000 100%)',
        }}
      />
    </motion.div>
  )
}
