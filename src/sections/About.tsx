import { site } from '../data/site'
import { asset } from '../lib/asset'
import { Reveal, SectionLabel } from '../components/Reveal'
import { ProjectMedia } from '../components/ProjectMedia'

/** Resalta en violeta las palabras clave del texto principal. */
function highlight(text: string, words: string[]) {
  const parts = text.split(new RegExp(`(${words.join('|')})`, 'g'))
  return parts.map((p, i) =>
    words.includes(p) ? (
      <span key={i} className="text-accent">
        {p}
      </span>
    ) : (
      p
    ),
  )
}

export function About() {
  const [lead, ...rest] = site.about
  const portrait = site.portrait
    ? { name: 'retrato', ...site.portrait, srcset: [{ src: asset(site.portrait.src), width: site.portrait.width }] }
    : null

  return (
    <section id="sobre-mi" className="border-t border-line">
      <div className="shell grid-12 gap-y-12 py-24 md:py-40">
        <Reveal className="col-span-12">
          <SectionLabel index="02">Sobre mí</SectionLabel>
        </Reveal>

        <div className="col-span-12 lg:col-span-8">
          <Reveal>
            <p className="font-display text-[clamp(1.875rem,4.2vw,4rem)] leading-[1.06] font-medium tracking-[-0.025em] text-balance">
              {highlight(lead, ['diseño, tecnología y personas'])}
            </p>
          </Reveal>
          {rest.map((p, i) => (
            <Reveal key={i} delay={0.1 + i * 0.05}>
              <p className="mt-10 max-w-lg text-lg leading-relaxed text-muted lg:max-w-none lg:whitespace-nowrap">{p}</p>
            </Reveal>
          ))}
        </div>

        <div className="col-span-8 col-start-3 md:col-span-6 md:col-start-4 lg:col-span-3 lg:col-start-10 lg:mt-2">
          <ProjectMedia
            image={portrait}
            aspect="4 / 5"
            alt="Retrato de Thiago Bibiloni Mira"
            label="Fotografía"
            sizes="(min-width:768px) 25vw, 66vw"
            className="rounded-[18px]"
          />
        </div>
      </div>
    </section>
  )
}
