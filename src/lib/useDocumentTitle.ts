import { useEffect } from 'react'
import { site } from '../data/site'

export function useDocumentTitle(title?: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${site.name}` : `${site.name} — ${site.role}`
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', description || `${site.name}. ${site.statement}`)
  }, [title, description])
}
