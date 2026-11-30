import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { ScrollManager } from './components/ScrollManager'
import { CursorBadge } from './components/CursorBadge'
import { Home } from './pages/Home'
import { ProjectPage } from './pages/ProjectPage'
import { WorksPage } from './pages/WorksPage'
import { LightboxProvider } from './components/Lightbox'
import { NotFound } from './pages/NotFound'
import { ease } from './lib/motion'
import { projects } from './data/projects'
import { useLayoutEffect } from 'react'

/** Color del telón: el de la tarjeta del proyecto al entrar a uno; violeta en el resto. */
function curtainColor(pathname: string) {
  const slug = pathname.match(/^\/trabajos\/([^/]+)/)?.[1]
  return projects.find((p) => p.slug === slug)?.theme.bg ?? 'var(--color-accent)'
}

export default function App() {
  const location = useLocation()

  // Se fija antes de pintar, así el telón de salida de la página anterior
  // ya usa el color del destino.
  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--curtain', curtainColor(location.pathname))
  }, [location.pathname])

  return (
    <MotionConfig reducedMotion="user">
      <LightboxProvider>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-white focus:px-3 focus:py-2 focus:text-sm"
      >
        Saltar al contenido
      </a>
      <Header />
      <ScrollManager />
      <CursorBadge />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.4, ease } }}
          exit={{ opacity: 1, transition: { duration: 0.55 } }}
        >
          {/* Telón de transición entre páginas */}
          <motion.div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-[80] origin-top bg-[var(--curtain,var(--color-accent))]"
            initial={{ scaleY: 1 }}
            animate={{ scaleY: 0, transition: { duration: 0.7, ease, delay: 0.05 } }}
            exit={{ scaleY: 0 }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-[80] origin-bottom bg-[var(--curtain,var(--color-accent))]"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 0 }}
            exit={{ scaleY: 1, transition: { duration: 0.55, ease } }}
          />
          <main id="contenido">
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/trabajos" element={<WorksPage />} />
              <Route path="/trabajos/:slug" element={<ProjectPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </motion.div>
      </AnimatePresence>
      </LightboxProvider>
    </MotionConfig>
  )
}
