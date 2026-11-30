import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowDown } from 'lucide-react'
import { site } from '../data/site'
import { HalftoneField, lensState } from '../components/HalftoneOrb'
import { ease, lineUp } from '../lib/motion'

/** Línea de título que emerge desde una máscara. */
function Line({ children, i, className = '' }: { children: string; i: number; className?: string }) {
  return (
    // el padding derecho evita que la máscara recorte el trazo de la última letra (la "A")
    <span className={`-mr-[0.12em] block overflow-hidden pr-[0.12em] pb-[0.05em] ${className}`}>
      <motion.span className="block" variants={lineUp} custom={i} initial="hidden" animate="show">
        {children}
      </motion.span>
    </span>
  )
}

const NAME_CLASS =
  'font-display text-[13vw] leading-[0.86] font-semibold whitespace-nowrap tracking-[-0.04em] md:text-[min(12vw,15rem)]'
const LENS = 200 // radio en px

/**
 * Lente del hero (solo desktop): al pasar el mouse por el nombre, un círculo de
 * 200px de radio invierte todo lo que tiene debajo — fondo negro, textos blancos
 * y la grilla de puntos — sin tapar nada.
 */
function useLens() {
  const [enabled, setEnabled] = useState(false)
  const x = useMotionValue(-999)
  const y = useMotionValue(-999)
  const scale = useSpring(0, { stiffness: 220, damping: 24 })

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)')
    const update = () => setEnabled(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const sectionRef = useRef<HTMLElement>(null)

  // comparte el radio con el fondo de puntos y el velo
  useEffect(
    () =>
      scale.on('change', (v) => {
        // el resorte puede pasar por debajo de 0: un radio negativo invalida
        // los degradados/máscaras y los textos desaparecían por un instante
        const r = Math.max(0, v * LENS)
        lensState.r = r
        sectionRef.current?.style.setProperty('--lr', `${r.toFixed(2)}px`)
      }),
    [scale],
  )

  const handlers = enabled
    ? {
        onPointerEnter: () => scale.set(1),
        onPointerLeave: () => scale.set(0),
        onPointerMove: (e: PointerEvent<HTMLElement>) => {
          const el = sectionRef.current
          if (!el) return
          const rect = el.getBoundingClientRect()
          const px = e.clientX - rect.left
          const py = e.clientY - rect.top
          x.set(px)
          y.set(py)
          lensState.x = px
          lensState.y = py
          el.style.setProperty('--lx', `${px}px`)
          el.style.setProperty('--ly', `${py}px`)
          // textos secundarios: se vuelven negros (blancos al invertirse) bajo la lente
          el.querySelectorAll<HTMLElement>('.lens-text, .lens-anchor').forEach((t) => {
            const r = t.getBoundingClientRect()
            t.style.setProperty('--tx', `${e.clientX - r.left}px`)
            t.style.setProperty('--ty', `${e.clientY - r.top}px`)
          })
        },
      }
    : {}

  const lens = enabled ? (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-20 rounded-full"
      style={{
        width: LENS * 2,
        height: LENS * 2,
        marginLeft: -LENS,
        marginTop: -LENS,
        x,
        y,
        scale,
        // invierte luminosidad conservando el tono (el violeta sigue siendo violeta)
        backdropFilter: 'invert(1) hue-rotate(180deg)',
        WebkitBackdropFilter: 'invert(1) hue-rotate(180deg)',
      }}
    />
  ) : null

  return { sectionRef, handlers, lens }
}

export function Hero() {
  const [first, second, third] = site.name.toUpperCase().split(' ')
  const { sectionRef, handlers, lens } = useLens()
  const roleBase = useRef<HTMLSpanElement>(null)
  const roleBold = useRef<HTMLSpanElement>(null)

  // ajusta el espaciado de la versión bold para que ocupe el mismo ancho que la normal
  useEffect(() => {
    const fit = () => {
      const base = roleBase.current
      const bold = roleBold.current
      if (!base || !bold) return
      bold.style.letterSpacing = ''
      const ls = parseFloat(getComputedStyle(bold).letterSpacing) || 0
      const delta = (base.offsetWidth - bold.offsetWidth) / Math.max(1, site.role.length)
      bold.style.letterSpacing = `${ls + delta}px`
    }
    fit()
    document.fonts?.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  return (
    <section ref={sectionRef} id="inicio" className="relative overflow-x-clip">
      {/* Fondo animado decorativo que ocupa todo el hero */}
      <HalftoneField />
      {lens}

      <div className="shell relative flex min-h-[92svh] flex-col pt-24 md:min-h-svh">

      <div className="relative z-10 flex flex-1 flex-col justify-end pt-8 pb-10 md:pb-[6svh]">
        <div className="relative flex flex-col md:block">
          {/* Rol: debajo del nombre (y en bold) en mobile; a la derecha de "THIAGO" desde tablet */}
          <motion.p
            className="order-2 mt-5 flex items-center text-[0.8125rem] font-semibold text-muted uppercase md:absolute md:mt-0 md:font-normal md:top-0 md:left-[3.74em] md:mb-0 md:h-[0.86em] md:items-end md:pb-[0.1em] md:text-[min(12vw,15rem)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease, delay: 0.6 }}
          >
            <span className="lens-anchor relative tracking-[0.08em] md:text-[clamp(0.6875rem,1.05vw,1.125rem)] md:leading-[1.5] md:whitespace-nowrap">
              {/* versión normal: se oculta dentro de la lente */}
              <span ref={roleBase} className="lens-hide">{site.role}</span>
              {/* versión bold en negro (blanca al invertirse): solo dentro de la lente */}
              <span ref={roleBold} aria-hidden className="lens-show absolute top-0 left-0 font-bold whitespace-nowrap text-black">
                {site.role}
              </span>
            </span>
          </motion.p>

          <h1 className={`${NAME_CLASS} order-1 md:w-fit`} aria-label={site.name} {...handlers}>
            <Line i={0}>{first}</Line>
            <Line i={1}>{`${second} ${third}`}</Line>
          </h1>

          {/* Bajada debajo del apellido */}
          <motion.p
            className="lens-text order-3 mt-3 max-w-[30rem] text-[1.0625rem] leading-relaxed font-semibold md:mt-5 md:font-normal md:max-w-none lg:text-[clamp(1rem,1.35vw,1.375rem)] lg:whitespace-nowrap"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease, delay: 0.85 }}
          >
            {site.statement}
          </motion.p>
        </div>
      </div>

      {/* Pie del hero: invitación a explorar */}
      <motion.div
        className="relative z-10 flex items-center justify-center border-t border-line py-5 text-[0.8125rem]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, ease, delay: 1.1 }}
      >
        <Link to={{ pathname: '/', hash: '#trabajos' }} className="group flex items-center gap-3 text-ink">
          <span className="link-line">Explorar trabajos</span>
          <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-ink text-white transition-colors duration-500 group-hover:bg-accent">
            <ArrowDown size={14} strokeWidth={1.75} aria-hidden className="animate-nudge" />
          </span>
        </Link>
      </motion.div>
      </div>
    </section>
  )
}
