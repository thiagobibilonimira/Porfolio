import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { navigation, site } from '../data/site'
import { ease } from '../lib/motion'
import { Logo } from './Logo'

/** Detecta qué sección de la home está visible para marcarla en la navegación. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState('inicio')

  useEffect(() => {
    if (!enabled) return
    const sections = navigation
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => !!el)

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [enabled])

  return active
}

export function Header() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const active = useActiveSection(isHome)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // «Trabajos» lleva a la página con todos los trabajos; el resto, a su sección del inicio
  const to = (id: string) =>
    id === 'inicio' ? { pathname: '/' } : id === 'trabajos' ? { pathname: '/trabajos' } : { pathname: '/', hash: `#${id}` }

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500 ${
        scrolled || open || !isHome
          ? 'border-b border-line bg-paper/90 backdrop-blur-[6px]'
          : 'border-b border-transparent bg-paper/0'
      }`}
    >
      <nav className="shell flex h-16 items-center justify-between md:h-[4.5rem]" aria-label="Principal">
        <Link
          to="/"
          className="text-accent transition-opacity duration-300 hover:opacity-75"
          aria-label={`${site.name} — Inicio`}
        >
          <Logo className="h-7 w-auto md:h-8" />
        </Link>

        <ul className="hidden items-center gap-9 md:flex">
          {navigation.map((item) => {
            const isActive =
              item.id === 'trabajos' ? pathname.startsWith('/trabajos') || (isHome && active === item.id) : isHome && active === item.id
            return (
              <li key={item.id}>
                <Link
                  to={to(item.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`group relative flex items-center text-[0.8125rem] transition-colors duration-300 ${
                    isActive ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute -left-3 h-1 w-1 rounded-full bg-accent transition-all duration-500 ${
                      isActive ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                    }`}
                  />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>

        <button
          type="button"
          className="text-[0.8125rem] md:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Cerrar' : 'Menú'}
        </button>
      </nav>
    </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-movil"
            className="fixed inset-x-0 top-16 bottom-0 z-40 bg-paper md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease }}
          >
            <ul className="shell flex flex-col pt-10">
              {navigation.map((item, i) => (
                <li key={item.id} className="overflow-hidden border-b border-line">
                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.7, ease, delay: 0.05 + i * 0.06 }}
                  >
                    <Link
                      to={to(item.id)}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline justify-between py-5 font-display text-4xl font-medium tracking-[-0.02em]"
                    >
                      {item.label}
                      <span className="font-sans text-xs text-muted">0{i + 1}</span>
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
