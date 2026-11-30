import { Link } from 'react-router-dom'
import { navigation, site } from '../data/site'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-line">
      <div className="shell flex flex-col gap-8 py-10 text-[0.8125rem] md:flex-row md:items-center md:justify-between">
        <p className="font-display font-semibold tracking-[0.03em] uppercase">{site.name}</p>

        <ul className="flex flex-wrap gap-x-7 gap-y-2 text-muted">
          {navigation.map((item) => (
            <li key={item.id}>
              <Link
                to={
                  item.id === 'inicio'
                    ? '/'
                    : item.id === 'trabajos'
                      ? '/trabajos' // en el pie lleva a la página con todos los trabajos
                      : { pathname: '/', hash: `#${item.id}` }
                }
                className="link-line transition-colors hover:text-ink"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <p className="text-muted">© {year}</p>
      </div>
    </footer>
  )
}
