import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { site } from '../data/site'
import { ease } from '../lib/motion'

function WhatsAppIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 5.83 2.42 8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.22-8.24 8.22Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.16.25-.64.8-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  )
}

export function Contact() {
  const { email, whatsapp, links } = site.contact
  const socials = links.filter((l) => l.href)

  return (
    <section id="contacto" className="shell pb-6 md:pb-10">
      <motion.div
        className="grain overflow-hidden rounded-[18px] bg-accent text-white md:rounded-[22px]"
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        transition={{ duration: 1, ease }}
      >
        <div className="relative z-[2] flex flex-col justify-between gap-10 p-5 sm:p-8 md:min-h-[min(56vh,520px)] md:gap-12 md:p-12 lg:p-16">
          <p className="eyebrow flex gap-3 text-white/60">
            <span className="tabular-nums text-white">(03)</span>
            <span>Contacto</span>
          </p>

          <h2 className="font-display text-[clamp(2.75rem,8.4vw,9rem)] leading-[0.92] font-semibold tracking-[-0.035em]">
            <span className="text-white/70">¿Tenés un proyecto en mente?</span>{' '}
            Hablemos.
          </h2>

          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            {/* Contacto principal: WhatsApp */}
            <div className="flex flex-col gap-3 self-start">
              <a
                href={whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex max-w-full items-center gap-2.5 rounded-full bg-white py-3 pr-4 pl-3 sm:gap-3 text-ink transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 sm:pr-6 md:py-4 md:pr-8 md:pl-4"
                data-cursor="Escribime"
                data-cursor-bg="#ffffff"
                data-cursor-fg="#171717"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-white md:h-12 md:w-12">
                  <WhatsAppIcon className="h-5 w-5 md:h-6 md:w-6" />
                </span>
                <span className="font-display text-[0.9375rem] font-medium tracking-[-0.01em] whitespace-nowrap sm:text-lg md:text-2xl">
                  WhatsApp
                </span>
                <ArrowUpRight size={22} strokeWidth={1.75} className="shrink-0 text-accent transition-transform duration-500 group-hover:rotate-45" />
              </a>
            </div>

            <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
              <li>
                <a href={`mailto:${email}`} className="group inline-flex items-center gap-1 text-white/80 hover:text-white">
                  <span className="link-line">Mail</span>
                  <ArrowUpRight size={14} strokeWidth={1.75} className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </li>
                {socials.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1 text-white/80 hover:text-white">
                      <span className="link-line">{l.label}</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
