import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowUpRight, ChevronDown } from 'lucide-react'
import { getProject, getProjectImages, pad, srcSet, type ProjectImage } from '../data/projects'
import { Reveal, SectionLabel } from '../components/Reveal'
import { usePageScroll } from '../components/ScrollManager'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ease, lineUp } from '../lib/motion'
import { NotFound } from './NotFound'
import { useZoomable, ZoomHint } from '../components/Lightbox'

const DEV = import.meta.env.DEV

/** Imagen responsiva con aparición por máscara. */
function Shot({ img, alt, sizes, eager = false, className = '' }: { img: ProjectImage; alt: string; sizes: string; eager?: boolean; className?: string }) {
  const zoom = useZoomable(img, alt)
  return (
    <motion.div
      {...zoom}
      className={`relative overflow-hidden rounded-[14px] md:rounded-[18px] ${className}`}
      initial={{ clipPath: 'inset(10% 0% 0% 0% round 18px)', opacity: 0 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 18px)', opacity: 1 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.2, ease }}
    >
      <motion.img
        src={img.srcset.at(-1)!.src}
        srcSet={srcSet(img)}
        sizes={sizes}
        width={img.width}
        height={img.height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="h-auto w-full"
        initial={{ scale: 1.08 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.6, ease }}
      />
      <ZoomHint />
    </motion.div>
  )
}

/** Contraste simple para el texto sobre cada muestra de color. */
function readableOn(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#171717' : '#ffffff'
}

/** Tira horizontal de pantallas: se desplaza con scroll horizontal o arrastrando. */
/**
 * Párrafos de la descripción. Si el texto es largo, se muestra recortado con un
 * degradado y un botón «Ver más» que lo despliega completo.
 */
function MoreText({ paragraphs, bg, fg }: { paragraphs: string[]; bg: string; fg: string }) {
  const long = paragraphs.join(' ').length > 650
  const [open, setOpen] = useState(false)
  const inner = useRef<HTMLDivElement>(null)
  const [full, setFull] = useState(0)
  const COLLAPSED = 230 // px visibles antes de desplegar

  useEffect(() => {
    const el = inner.current
    if (!el) return
    const update = () => setFull(el.scrollHeight)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const collapsed = long && !open
  return (
    <div className="max-w-2xl">
      <div
        className="overflow-hidden transition-[max-height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          maxHeight: long ? (open ? full || 'none' : COLLAPSED) : 'none',
          maskImage: collapsed ? 'linear-gradient(to bottom, #000 45%, transparent)' : 'none',
          WebkitMaskImage: collapsed ? 'linear-gradient(to bottom, #000 45%, transparent)' : 'none',
        }}
      >
        <div ref={inner} className="space-y-7">
          {paragraphs.map((p, i) => (
            <p key={i} className="text-lg leading-relaxed text-muted">
              {p}
            </p>
          ))}
        </div>
      </div>
      {long && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5"
            style={{ background: bg, color: fg }}
          >
            {open ? 'Ver menos' : 'Ver más'}
            <ChevronDown size={16} strokeWidth={1.75} className={`transition-transform duration-500 ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
      )}
    </div>
  )
}

function ScreenItem({ s, i, alt }: { s: ProjectImage; i: number; alt: string }) {
  const zoom = useZoomable(s, alt)
  return (
    <motion.figure
      className="w-[58vw] shrink-0 snap-start sm:w-[34vw] md:w-[22vw] lg:w-[16.5vw]"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, ease, delay: Math.min(i, 6) * 0.05 }}
    >
      <div
        {...zoom}
        className="relative overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,.05),0_20px_40px_-24px_rgba(0,0,0,.35)]"
        style={{ aspectRatio: '402 / 874', ...zoom.style }}
      >
        <img
          src={s.srcset[0].src}
          srcSet={srcSet(s)}
          sizes="(min-width:1024px) 17vw, (min-width:768px) 22vw, 58vw"
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover object-top select-none"
        />
        <ZoomHint />
      </div>
    </motion.figure>
  )
}

/** Imagen principal de la cabecera (se puede ampliar en mobile). */
function HeroImage({ img, alt }: { img: ProjectImage; alt: string }) {
  const zoom = useZoomable(img, alt)
  return (
    <div {...zoom} className="relative">
      <img
        src={img.srcset.at(-1)!.src}
        srcSet={srcSet(img)}
        sizes="100vw"
        width={img.width}
        height={img.height}
        alt={alt}
        fetchPriority="high"
        className="block h-auto w-full md:rounded-t-[20px]"
      />
      <ZoomHint />
    </div>
  )
}

function ScreenStrip({ screens, title }: { screens: ProjectImage[]; title: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; left: number } | null>(null)

  return (
    <div
      ref={ref}
      className="no-scrollbar flex cursor-grab snap-x snap-mandatory scroll-px-[clamp(1.25rem,4vw,3.5rem)] gap-4 overflow-x-auto overflow-y-hidden overscroll-x-contain px-[clamp(1.25rem,4vw,3.5rem)] pb-6 active:cursor-grabbing md:gap-6"
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse' || !ref.current) return
        drag.current = { x: e.clientX, left: ref.current.scrollLeft }
        ref.current.style.scrollSnapType = 'none'
      }}
      onPointerMove={(e) => {
        if (!drag.current || !ref.current) return
        ref.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x)
      }}
      onPointerUp={() => {
        drag.current = null
        if (ref.current) ref.current.style.scrollSnapType = ''
      }}
      onPointerLeave={() => {
        drag.current = null
        if (ref.current) ref.current.style.scrollSnapType = ''
      }}
      data-cursor="Arrastrá"
      data-cursor-bg="#171717"
    >
      {screens.map((s, i) => (
        <ScreenItem key={s.name} s={s} i={i} alt={`${title} — pantalla ${i + 1}`} />
      ))}
    </div>
  )
}

export function ProjectPage() {
  const { slug = '' } = useParams()
  const data = getProject(slug)
  const location = useLocation()
  usePageScroll()
  useDocumentTitle(data?.project.title, data?.project.summary || undefined)

  if (!data) return <NotFound />
  const { project, index, next } = data
  // si se llegó desde «Todos los trabajos», el botón de volver lleva ahí
  const navState = location.state as { from?: string; search?: string } | null
  const fromAll = navState?.from === 'todos'
  // vuelve con los mismos filtros que tenía la página
  const allHref = `/trabajos${navState?.search ? `?${navState.search}` : ''}`
  const { hero, gallery, screens } = getProjectImages(project.slug)
  const nextCover = getProjectImages(next.slug).cover
  const { bg, fg, accent } = project.theme

  const facts = [
    { label: 'Categoría', value: project.category },
    { label: 'Año', value: project.year },
    ...project.details,
  ].filter((f) => f.value || DEV)

  // Galería: anchas a todo el ancho, verticales de a pares
  const wide = (img: ProjectImage) => img.width / img.height > 1.2

  return (
    <article>
      {/* Cabecera a color del proyecto */}
      <header className="grain relative pt-24 md:pt-28" style={{ background: bg, color: fg }}>
        <div className="shell relative z-[2]">
          <Link
            to={fromAll ? allHref : { pathname: '/', hash: '#trabajos' }}
            className="group inline-flex items-center gap-2 text-[0.8125rem] transition-opacity hover:opacity-100"
            style={{ color: `${fg}a6` }}
          >
            <ArrowLeft size={14} strokeWidth={1.5} aria-hidden className="transition-transform duration-500 group-hover:-translate-x-1" />
            {fromAll ? 'Todos los trabajos' : 'Trabajos'}
          </Link>

          <div className="grid-12 mt-10 items-end gap-y-8 md:mt-16">
            <div className="col-span-12 lg:col-span-8">
              <p className="text-[0.8125rem] tabular-nums" style={{ color: accent }}>
                ({pad(index + 1)}) {project.category}
              </p>
              <h1 className="mt-4 font-display text-[clamp(3.25rem,11vw,11.5rem)] leading-[0.86] font-semibold tracking-[-0.04em] lg:text-[min(10vw,10.5rem)]">
                <span className="-mr-[0.1em] block overflow-hidden pr-[0.1em] pb-[0.06em]">
                  <motion.span className="block" variants={lineUp} initial="hidden" animate="show">
                    {project.title}
                  </motion.span>
                </span>
              </h1>
            </div>
            {project.summary && (
              <motion.p
                className="col-span-12 max-w-md text-lg leading-relaxed md:text-xl lg:col-span-4 lg:pb-4"
                style={{ color: `${fg}c0` }}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease, delay: 0.4 }}
              >
                {project.summary}
              </motion.p>
            )}
          </div>
        </div>

        {hero && (
          <motion.div
            className="shell relative z-[2] mt-12 max-md:px-0 md:mt-16"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.3, ease, delay: 0.25 }}
          >
            <HeroImage img={hero} alt={`${project.title} — imagen principal`} />
          </motion.div>
        )}
      </header>

      {/* Ficha + descripción */}
      <section className="shell grid-12 gap-y-12 py-20 md:py-32">
        <div className="col-span-12 lg:col-span-4">
          <Reveal>
            <SectionLabel index="01">Proyecto</SectionLabel>
          </Reveal>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 text-sm lg:grid-cols-1">
            {facts.map((f) => (
              <Reveal key={f.label} className="border-t border-line pt-3">
                <dt className="text-xs text-muted">{f.label}</dt>
                <dd className="mt-1">{f.value || <span className="text-muted/60">—</span>}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
        <div className="col-span-12 space-y-7 lg:col-span-7 lg:col-start-6">
          {project.description[0] && (
            <Reveal>
              <p className="font-display text-[clamp(1.75rem,3.2vw,3rem)] leading-[1.08] font-medium tracking-[-0.025em] text-balance">
                {project.description[0]}
              </p>
            </Reveal>
          )}
          <Reveal delay={0.05}>
            <MoreText paragraphs={project.description.slice(1)} bg={project.theme.bg} fg={project.theme.fg} />
          </Reveal>
          {project.link && (
            <a href={project.link.href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 pt-2 text-sm">
              <span className="link-line">{project.link.label}</span>
              <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden className="text-accent" />
            </a>
          )}
        </div>
      </section>

      {/* Paleta de la interfaz */}
      {project.palette.length > 0 && (
        <section className="shell pb-20 md:pb-32" aria-label="Paleta de color">
          <Reveal className="mb-8 md:mb-10">
            <SectionLabel index="02">Paleta</SectionLabel>
          </Reveal>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5 md:gap-3">
            {project.palette.map((c, i) => (
              <motion.div
                key={c.hex}
                className="flex aspect-[4/5] flex-col justify-end rounded-[14px] p-4 text-sm shadow-[inset_0_0_0_1px_rgba(0,0,0,.06)] md:aspect-[3/4] md:p-5"
                style={{ background: c.hex, color: readableOn(c.hex) }}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease, delay: i * 0.06 }}
              >
                <span className="font-display text-lg font-medium tracking-[-0.01em] md:text-xl">{c.name}</span>
                <span className="mt-0.5 font-mono text-xs opacity-70">{c.hex}</span>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Galería de mockups */}
      {gallery.length > 0 && (
        <section className="shell grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4" aria-label="Galería">
          {gallery.map((img, i) => (
            <Shot
              key={img.name}
              img={img}
              alt={`${project.title} — ${img.name.replace(/^\d+-/, '').replace(/-/g, ' ')}`}
              sizes={wide(img) ? '100vw' : '(min-width:768px) 50vw, 100vw'}
              className={wide(img) ? 'md:col-span-2' : ''}
              eager={i === 0}
            />
          ))}
        </section>
      )}

      {/* Pantallas */}
      {screens.length > 0 && (
        <section className="pt-24 md:pt-36" aria-label="Pantallas de la app">
          <div className="shell mb-8 flex items-end justify-between gap-6 md:mb-12">
            <Reveal>
              <SectionLabel index="03">Pantallas</SectionLabel>
              <h2 className="mt-5 font-display text-[clamp(2rem,4.5vw,4rem)] leading-[0.95] font-semibold tracking-[-0.03em]">
                {screens.length} pantallas
              </h2>
            </Reveal>
            <p className="hidden text-sm text-muted md:block">Desplazá o arrastrá →</p>
          </div>
          <ScreenStrip screens={screens} title={project.title} />
        </section>
      )}

      {/* Siguiente proyecto */}
      {next.slug !== project.slug && (
        <section className="shell mt-24 md:mt-36">
          <Link
            to={`/trabajos/${next.slug}`}
            state={fromAll ? navState : undefined}
            className="grain group relative grid overflow-hidden rounded-[18px] md:grid-cols-12 md:rounded-[22px]"
            style={{ background: next.theme.bg, color: next.theme.fg }}
            data-cursor="Siguiente"
            data-cursor-bg={next.theme.accent}
            data-cursor-fg={next.theme.onAccent}
          >
            <div className="relative z-[2] flex flex-col justify-between gap-10 p-6 sm:p-8 md:col-span-6 md:p-12">
              <p className="text-[0.8125rem]" style={{ color: `${next.theme.fg}99` }}>Siguiente proyecto</p>
              <div>
                <p className="font-display text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.9] font-semibold tracking-[-0.035em]">{next.title}</p>
                <span
                  className="mt-6 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium"
                  style={{ background: next.theme.accent, color: next.theme.onAccent }}
                >
                  Ver proyecto <ArrowUpRight size={16} strokeWidth={1.75} className="transition-transform duration-500 group-hover:rotate-45" />
                </span>
              </div>
            </div>
            {nextCover && (
              <div className="relative overflow-hidden md:col-span-6">
                <img
                  src={nextCover.srcset[0].src}
                  srcSet={srcSet(nextCover)}
                  sizes="(min-width:768px) 50vw, 100vw"
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </div>
            )}
          </Link>
        </section>
      )}
      <div className="h-24 md:h-36" />
    </article>
  )
}
