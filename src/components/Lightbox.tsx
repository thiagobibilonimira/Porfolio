import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Maximize2, X } from 'lucide-react'
import type { ProjectImage } from '../data/projects'
import { srcSet } from '../data/projects'
import { ease } from '../lib/motion'

type Item = { img: ProjectImage; alt: string }
type Ctx = { enabled: boolean; open: (item: Item) => void }

const LightboxContext = createContext<Ctx>({ enabled: false, open: () => {} })

/** Permite ampliar imágenes a pantalla completa al tocarlas (solo en mobile). */
export function LightboxProvider({ children }: { children: ReactNode }) {
  const [item, setItem] = useState<Item | null>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const update = () => setEnabled(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const close = useCallback(() => setItem(null), [])

  useEffect(() => {
    if (!item) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [item, close])

  return (
    <LightboxContext.Provider value={{ enabled, open: setItem }}>
      {children}
      <AnimatePresence>
        {item && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={item.alt}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/92 p-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease }}
            onClick={close}
          >
            <motion.img
              src={item.img.srcset.at(-1)!.src}
              srcSet={srcSet(item.img)}
              sizes="100vw"
              alt={item.alt}
              className="max-h-full max-w-full rounded-[10px] object-contain"
              initial={{ scale: 0.94 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.96 }}
              transition={{ duration: 0.4, ease }}
            />
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar"
              className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur"
            >
              <X size={20} strokeWidth={1.75} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </LightboxContext.Provider>
  )
}

/** Ícono en la esquina inferior derecha que indica que la imagen se puede ampliar (solo en mobile). */
export function ZoomHint() {
  const { enabled } = useContext(LightboxContext)
  if (!enabled) return null
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute right-3 bottom-3 z-[3] flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm"
    >
      <Maximize2 size={15} strokeWidth={2} />
    </span>
  )
}

/** Props para que una imagen se pueda ampliar al tocarla (solo en mobile). */
export function useZoomable(img: ProjectImage | null, alt: string) {
  const { enabled, open } = useContext(LightboxContext)
  if (!enabled || !img) return {}
  return {
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': `Ampliar: ${alt}`,
    onClick: () => open({ img, alt }),
    onKeyDown: (e: React.KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && open({ img, alt }),
    style: { cursor: 'zoom-in' },
  }
}
