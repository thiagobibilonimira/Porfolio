import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { getProjectImages, pad, projects, srcSet, type Project } from '../data/projects'
import { Reveal, SectionLabel } from '../components/Reveal'
import { ease } from '../lib/motion'

/**
 * Tarjeta de proyecto a todo color. En pantallas medianas y grandes las tarjetas
 * se apilan con `position: sticky` (scroll nativo, sin secuestrar el desplazamiento)
 * y las anteriores se achican levemente a medida que la siguiente las cubre.
 */
function Card({
  project,
  index,
  total,
  progress,
  stacked,
}: {
  project: Project
  index: number
  total: number
  progress: MotionValue<number>
  stacked: boolean
}) {
  const { cover } = getProjectImages(project.slug)
  const { bg, fg, accent, onAccent } = project.theme
  const start = index / total
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - 1 - index) * 0.04])
  const meta = [project.category, project.year].filter(Boolean)

  return (
    <div
      className="mb-6 md:mb-8 lg:sticky lg:mb-[14vh] lg:last:mb-0"
      style={stacked ? { top: `calc(5.5rem + ${index * 1.25}rem)` } : undefined}
    >
      <motion.article
        style={{ scale: stacked ? scale : 1, background: bg, color: fg }}
        className="grain origin-top overflow-hidden rounded-[18px] md:rounded-[22px]"
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        transition={{ duration: 1, ease }}
      >
        <Link
          to={`/trabajos/${project.slug}`}
          className="group relative z-[2] grid lg:min-h-[min(78vh,780px)] lg:grid-cols-12"
          data-cursor="Ver proyecto"
          data-cursor-bg={accent}
          data-cursor-fg={onAccent}
          aria-label={`${project.title} — ver proyecto`}
        >
          {/* Texto */}
          <div className="order-2 flex flex-col justify-between gap-10 p-6 sm:p-8 md:p-10 lg:order-1 lg:col-span-6 lg:p-12 xl:col-span-5 xl:p-14">
            <div className="flex items-start justify-between gap-6 text-[0.8125rem]" style={{ color: `${fg}99` }}>
              <span className="tabular-nums">
                {pad(index + 1)} / {pad(total)}
              </span>
              <span className="text-right">{meta.join(' — ')}</span>
            </div>

            <div>
              <h3 className="font-display text-[clamp(2.5rem,9vw,5.5rem)] leading-[0.9] font-semibold tracking-[-0.035em] lg:text-[clamp(3rem,4.8vw,6.5rem)]">
                {project.title}
              </h3>
              {project.summary && (
                <p className="mt-5 max-w-sm text-base leading-relaxed md:text-lg" style={{ color: `${fg}b3` }}>
                  {project.summary}
                </p>
              )}
              <span
                className="mt-8 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                style={{ background: accent, color: onAccent }}
              >
                Ver proyecto
                <ArrowUpRight size={16} strokeWidth={1.75} className="transition-transform duration-500 group-hover:rotate-45" />
              </span>
            </div>
          </div>

          {/* Imagen: comparte el color de fondo de la tarjeta, así se funde sin marco */}
          <div className="relative order-1 overflow-hidden lg:order-2 lg:col-span-6 xl:col-span-7">
            {cover && (
              <img
                src={cover.srcset.at(-1)!.src}
                srcSet={srcSet(cover)}
                sizes="(min-width:1024px) 58vw, 100vw"
                width={cover.width}
                height={cover.height}
                alt={`${project.title} — mockups de la app`}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] lg:absolute lg:inset-0"
              />
            )}
          </div>
        </Link>
      </motion.article>
    </div>
  )
}

const featured = projects.filter((p) => p.featured)

export function Work() {
  const list = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start start', 'end end'] })
  // el apilado con sticky (y el achique) solo se usa desde 1024px
  const [stacked, setStacked] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const update = () => setStacked(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  return (
    <section id="trabajos" className="shell py-24 md:py-36">
      <div className="grid-12 mb-12 items-end gap-y-6 md:mb-20">
        <Reveal className="col-span-12 md:col-span-4">
          <SectionLabel index="01">{`${pad(featured.length)} proyectos`}</SectionLabel>
        </Reveal>
        <Reveal className="col-span-12 md:col-span-8" delay={0.08}>
          <h2 className="font-display text-[clamp(2.75rem,7.5vw,7rem)] leading-[0.92] font-semibold tracking-[-0.035em]">
            Trabajos <span className="text-accent">seleccionados</span>
          </h2>
        </Reveal>
      </div>

      <div ref={list}>
        {featured.map((project, i) => (
          <Card key={project.slug} project={project} index={i} total={featured.length} progress={scrollYProgress} stacked={stacked} />
        ))}
      </div>

      <Reveal className="mt-14 flex justify-center md:mt-20">
        <Link
          to="/trabajos"
          className="group inline-flex items-center gap-3 rounded-full bg-ink py-3 pr-3 pl-6 text-[0.9375rem] font-medium text-white transition-colors duration-500 hover:bg-accent md:text-base"
        >
          Ver todos los trabajos
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
            <ArrowUpRight size={18} strokeWidth={1.75} className="transition-transform duration-500 group-hover:rotate-45" />
          </span>
        </Link>
      </Reveal>
    </section>
  )
}
