import { Link } from 'react-router-dom'
import { usePageScroll } from '../components/ScrollManager'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function NotFound() {
  usePageScroll()
  useDocumentTitle('Página no encontrada')

  return (
    <section className="shell flex min-h-[80svh] flex-col justify-end pt-32 pb-16">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-6 font-display text-[clamp(2.5rem,8vw,7rem)] leading-[0.95] font-semibold tracking-[-0.035em]">
        Esta página no existe.
      </h1>
      <Link to="/" className="link-line mt-10 self-start text-sm">
        Volver al inicio
      </Link>
    </section>
  )
}
