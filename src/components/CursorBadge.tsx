import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'

/**
 * Burbuja que sigue al cursor sobre elementos con `data-cursor="Texto"`.
 * Colores opcionales: data-cursor-bg / data-cursor-fg.
 * Solo en dispositivos con puntero fino y sin preferencia de movimiento reducido.
 */
export function CursorBadge() {
  const [enabled, setEnabled] = useState(false)
  const [state, setState] = useState<{ label: string; bg: string; fg: string } | null>(null)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 })

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setEnabled(fine && !reduce)
  }, [])

  useEffect(() => {
    if (!enabled) return
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]')
      if (target) {
        const label = target.dataset.cursor!
        const bg = target.dataset.cursorBg ?? '#522EA6'
        const fg = target.dataset.cursorFg ?? '#ffffff'
        setState((s) => (s && s.label === label && s.bg === bg ? s : { label, bg, fg }))
      } else {
        setState(null)
      }
    }
    const onLeave = () => setState(null)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  return (
    <motion.div aria-hidden className="pointer-events-none fixed top-0 left-0 z-[70]" style={{ x: sx, y: sy }}>
      <AnimatePresence>
        {state && (
          <motion.div
            key="badge"
            className="flex h-[4.5rem] w-[4.5rem] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-0.5 rounded-full px-1.5 text-center text-[0.625rem] leading-tight font-medium"
            style={{ background: state.bg, color: state.fg }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          >
            <ArrowUpRight size={13} strokeWidth={1.75} />
            {state.label}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
