import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowUpRight, X } from 'lucide-react'
import { getProjectImages, pad, projects, srcSet } from '../data/projects'
import { Reveal, SectionLabel } from '../components/Reveal'
import { usePageScroll } from '../components/ScrollManager'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ease, lineUp } from '../lib/motion'

/** Disciplina = la parte de la categoría antes del « — » (p. ej. «UX/UI», «Diseño gráfico»). */
const discipline = (category: string) => category.split(' — ')[0].trim()

const DISCIPLINES = [...new Set(projects.map((p) => discipline(p.category)))]
const YEARS = [...new Set(projects.map((p) => p.year).filter(Boolean))].sort((a, b) => b.localeCompare(a))

/** Botón de filtro tipo «chip». */
function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-2 text-[0.8125rem] transition-colors duration-300 ${
        active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink'
      }`}
    >
      {children}
    </button>
  )
}

/** Página con todos los trabajos, con filtros (guardados en la URL). */
export function WorksPage() {
  usePageScroll()
  useDocumentTitle('Trabajos', 'Todos los proyectos de diseño de Thiago Bibiloni Mira.')

  const [params, setParams] = useSearchParams()
  const disc = params.get('disciplina') ?? ''
  const year = params.get('anio') ?? ''

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const clear = () => setParams({}, { replace: true })

  const results = useMemo(
    () =>
      projects.filter((p) => {
        if (disc && discipline(p.category) !== disc) return false
        if (year && p.year !== year) return false
        return true
      }),
    [disc, year],
  )

  const filtering = Boolean(disc || year)

  return (
    <div className="shell pt-28 pb-24 md:pt-36 md:pb-36">
      <Link
        to={{ pathname: '/', hash: '#trabajos' }}
        className="group inline-flex items-center gap-2 text-[0.8125rem] text-muted hover:text-ink"
      >
        <ArrowLeft size={14} strokeWidth={1.75} className="transition-transform duration-500 group-hover:-translate-x-1" />
        Inicio
      </Link>

      <div className="grid-12 mt-10 mb-10 items-end gap-y-6 md:mt-14 md:mb-14">
        <Reveal className="col-span-12 md:col-span-4">
          <SectionLabel index="01">{`${pad(projects.length)} proyectos`}</SectionLabel>
        </Reveal>
        <h1 className="col-span-12 font-display text-[clamp(2.75rem,7.5vw,7rem)] leading-[0.92] font-semibold tracking-[-0.035em] md:col-span-8">
          {/* el padding inferior deja lugar a los descendentes (la «j») dentro de la máscara */}
          <span className="-mb-[0.14em] block overflow-hidden pb-[0.2em]">
            <motion.span className="block" variants={lineUp} initial="hidden" animate="show">
              Todos los <span className="text-accent">trabajos</span>
            </motion.span>
          </span>
        </h1>
      </div>

      {/* Filtros */}
      <Reveal delay={0.1}>
        <div className="border-y border-line py-6 md:py-7">


          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por disciplina">
              <Chip active={!disc} onClick={() => set('disciplina', '')}>Todas</Chip>
              {DISCIPLINES.map((d) => (
                <Chip key={d} active={disc === d} onClick={() => set('disciplina', disc === d ? '' : d)}>
                  {d}
                </Chip>
              ))}
            </div>
            <span aria-hidden className="hidden h-6 w-px bg-line sm:block" />
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por año">
              <Chip active={!year} onClick={() => set('anio', '')}>Todos los años</Chip>
              {YEARS.map((y) => (
                <Chip key={y} active={year === y} onClick={() => set('anio', year === y ? '' : y)}>
                  {y}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between text-[0.8125rem] text-muted">
          <p aria-live="polite">
            {results.length === 1 ? '1 trabajo' : `${results.length} trabajos`}
          </p>
          {filtering && (
            <button type="button" onClick={clear} className="inline-flex items-center gap-1.5 text-ink hover:text-accent">
              <X size={14} strokeWidth={1.75} /> Limpiar filtros
            </button>
          )}
        </div>
      </Reveal>

      <motion.ul layout className="mt-10 grid gap-x-6 gap-y-14 md:mt-12 md:grid-cols-2 md:gap-x-8 md:gap-y-20">
        <AnimatePresence mode="popLayout">
          {results.map((p) => {
            const i = projects.indexOf(p)
            const { cover } = getProjectImages(p.slug)
            const meta = [p.category, p.year].filter(Boolean).join(' — ')
            return (
              <motion.li
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.6, ease }}
              >
                <Link
                  to={`/trabajos/${p.slug}`}
                  state={{ from: 'todos', search: params.toString() }}
                  className="group block"
                  data-cursor="Ver proyecto"
                  data-cursor-bg={p.theme.accent}
                  data-cursor-fg={p.theme.onAccent}
                >
                  <div className="overflow-hidden rounded-[18px] md:rounded-[22px]" style={{ background: p.theme.bg, aspectRatio: '6 / 5' }}>
                    {cover && (
                      <img
                        src={cover.srcset.at(-1)!.src}
                        srcSet={srcSet(cover)}
                        sizes="(min-width:768px) 48vw, 100vw"
                        width={cover.width}
                        height={cover.height}
                        alt={`${p.title} — portada`}
                        loading={i < 2 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                      />
                    )}
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-6">
                    <div>
                      <p className="text-[0.8125rem] text-muted tabular-nums">
                        {pad(i + 1)} · {meta}
                      </p>
                      <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-none font-semibold tracking-[-0.03em]">
                        {p.title}
                      </h2>
                      {p.summary && <p className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-muted">{p.summary}</p>}
                    </div>
                    <span
                      className="mt-6 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-500 group-hover:rotate-45"
                      style={{ background: p.theme.bg, color: p.theme.fg }}
                    >
                      <ArrowUpRight size={18} strokeWidth={1.75} />
                    </span>
                  </div>
                </Link>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </motion.ul>

      {results.length === 0 && (
        <div className="py-24 text-center">
          <p className="font-display text-2xl font-medium tracking-[-0.02em]">No hay trabajos que coincidan.</p>
          <button
            type="button"
            onClick={clear}
            className="mt-6 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors duration-500 hover:bg-accent"
          >
            Ver todos
          </button>
        </div>
      )}
    </div>
  )
}
