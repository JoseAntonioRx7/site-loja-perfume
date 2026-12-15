import { useEffect } from 'react'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { PerfumeFilm } from './components/film/PerfumeFilm'
import { BottleSection, CollectionSection, FragranceSection, IngredientsSection, NotesSection } from './components/sections/Sections'
import { ContactSection } from './components/sections/Contact'
import { startSmoothScroll, stopSmoothScroll } from './animations/smoothScroll'
import { ScrollTrigger } from './animations/gsap'
import { useReducedMotion } from './utils/hooks'
import { forceFullMotion } from './utils/device'
import { site } from './config/site'

export default function App() {
  const reduced = useReducedMotion() && !forceFullMotion()
  useEffect(() => {
    if (reduced) return
    startSmoothScroll()
    // Recalcula posições após fontes e imagens carregarem
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => {
      window.removeEventListener('load', refresh)
      stopSmoothScroll()
    }
  }, [reduced])

  return (
    <>
      <a className="skip-link" href="#fragrancia">
        Pular apresentação
      </a>
      <Header />
      <main id="top">
        <PerfumeFilm />
        <FragranceSection />
        <NotesSection />
        <IngredientsSection />
        <BottleSection />
        <CollectionSection />
        <ContactSection />
      </main>
      <Footer />
      {site.demo && (
        <p className="demo-badge" aria-label="Website modelo demonstrativo">
          Website modelo
        </p>
      )}
    </>
  )
}
