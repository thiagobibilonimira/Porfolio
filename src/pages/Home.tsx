import { Hero } from '../sections/Hero'
import { Work } from '../sections/Work'
import { About } from '../sections/About'
import { Contact } from '../sections/Contact'
import { usePageScroll } from '../components/ScrollManager'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function Home() {
  usePageScroll()
  useDocumentTitle()

  return (
    <>
      <Hero />
      <Work />
      <About />
      <Contact />
    </>
  )
}
