import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { gsap, ScrollTrigger } from '../../animations/gsap'
import { buildFilmTimeline, CHAPTER_STARTS, CHAPTER_DURATIONS, createFilmState } from '../../animations/timelines/filmTimeline'
import { scrollToSelector, scrollToY } from '../../animations/smoothScroll'
import { filmChapters, filmHero } from '../../data/fragrance'
import { detectQuality, forceFullMotion, hasWebGL } from '../../utils/device'
import { useInView, useIsMobile, useReducedMotion } from '../../utils/hooks'
import { FilmFallback } from './FilmFallback'
import { ErrorBoundary } from '../ui/ErrorBoundary'

const FilmScene = lazy(() => import('../../three/scenes/FilmScene'))

/**
 * Filme de abertura: seção alta com palco fixo (sticky). O scroll alimenta uma timeline GSAP
 * (ScrollTrigger + scrub) que anima um objeto de estado; a cena 3D lê esse estado a cada frame.
 * Tudo — inclusive o borrifamento — é reversível.
 */
export function PerfumeFilm() {
  const reduced = useReducedMotion() && !forceFullMotion()
  const [webgl] = useState(() => hasWebGL())
  if (!webgl || reduced) return <FilmFallback reason={!webgl ? 'no-webgl' : 'reduced-motion'} />
  return (
    <ErrorBoundary fallback={<FilmFallback reason="error" />}>
      <PerfumeFilm3D />
    </ErrorBoundary>
  )
}

function PerfumeFilm3D() {
  const isMobile = useIsMobile()
  const layout = isMobile ? 'mobile' : 'desktop'
  const [quality] = useState(detectQuality)
  const state = useMemo(() => createFilmState(layout), [layout])
  const section = useRef<HTMLElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const panels = useRef<(HTMLDivElement | null)[]>([])
  const progressBar = useRef<HTMLSpanElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(0)
  const visible = useInView(section, '200px')

  useLayoutEffect(() => {
    const sec = section.current
    if (!sec || !hero.current) return
    const tl = buildFilmTimeline({ state, layout, hero: hero.current, panels: panels.current.filter(Boolean) as Element[] })
    const total = tl.duration()
    const st = ScrollTrigger.create({
      trigger: sec,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      animation: tl,
      onUpdate: (self) => {
        const t = self.progress * total
        let idx = 0
        CHAPTER_STARTS.forEach((s, i) => {
          if (t >= s + CHAPTER_DURATIONS[i] * 0.3) idx = i + 1
        })
        setActive((prev) => (prev === idx ? prev : idx))
        if (progressBar.current) progressBar.current.style.transform = `scaleY(${self.progress})`
      },
    })
    return () => {
      st.kill()
      tl.kill()
    }
  }, [state, layout])

  // Entrada cinematográfica (independe do scroll)
  useEffect(() => {
    if (!ready) return
    const tw = gsap.to(state, { intro: 1, duration: 2.8, ease: 'power3.out', delay: 0.1 })
    return () => {
      tw.kill()
    }
  }, [ready, state])

  // Parallax sutil do ponteiro (somente mouse)
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const goToChapter = (i: number) => {
    const sec = section.current
    if (!sec) return
    const st = ScrollTrigger.getAll().find((s) => s.trigger === sec)
    const tl = st?.animation
    if (!st || !tl) return
    const total = tl.duration()
    const t = i === 0 ? 0 : CHAPTER_STARTS[i - 1] + CHAPTER_DURATIONS[i - 1] * (i === CHAPTER_STARTS.length ? 0.97 : 0.62)
    scrollToY(st.start + (st.end - st.start) * (t / total))
  }

  const last = filmChapters.length - 1

  return (
    <section ref={section} className={`film ${ready ? 'is-ready' : ''}`} aria-label="Apresentação da fragrância ESSENCE Nº 01">
      <div className="film__stage">
        <Suspense fallback={null}>
          <FilmScene state={state} quality={quality} active={visible} pointer={pointer} onReady={() => setReady(true)} />
        </Suspense>
        <div className="film__vignette" aria-hidden="true" />
        {!ready && (
          <div className="film__loading" role="status">
            <span className="film__loading-line" aria-hidden="true" />
            <span className="film__loading-text">Preparando a experiência</span>
          </div>
        )}

        <div className="film__overlay">
          <div ref={hero} className="film__hero">
            <p className="eyebrow film__in" style={{ '--d': '300ms' } as CSSProperties}>
              {filmHero.eyebrow}
            </p>
            <h1 className="film__title">
              {filmHero.title.map((line, i) => (
                <span key={line} className="film__line">
                  {i > 0 && <span className="sr-only"> </span>}
                  <span className="film__in" style={{ '--d': `${500 + i * 160}ms` } as CSSProperties}>
                    {i === 1 ? (
                      <>
                        <em>of</em> scent.
                      </>
                    ) : (
                      line
                    )}
                  </span>
                </span>
              ))}
            </h1>
            <p className="film__sub film__in" style={{ '--d': '950ms' } as CSSProperties}>
              {filmHero.subtitle}
            </p>
          </div>

          {filmChapters.map((c, i) => (
            <div
              key={c.num}
              ref={(el) => {
                panels.current[i] = el
              }}
              className={`film__panel film__panel--${c.align} ${i === last ? 'film__panel--final' : ''}`}
              aria-hidden={active !== i + 1}
            >
              <p className="eyebrow">
                <span className="eyebrow__num">{c.num}</span>
                <span className="eyebrow__rule" aria-hidden="true" />
                {c.title}
              </p>
              {i === last ? (
                <>
                  <h2 className="film__final-title">
                    A fragrance.
                    <br />
                    <em>An identity.</em>
                  </h2>
                  <button type="button" className="btn btn--line" tabIndex={active === i + 1 ? 0 : -1} onClick={() => scrollToSelector('#fragrancia')}>
                    Discover the essence
                    <span className="btn__arrow" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <h2 className="film__heading">{c.heading}</h2>
                  <p className="film__text">{c.text}</p>
                </>
              )}
            </div>
          ))}

          <nav className="film__rail" aria-label="Capítulos da apresentação">
            <span className="film__rail-track" aria-hidden="true">
              <span ref={progressBar} className="film__rail-fill" />
            </span>
            <ol>
              {filmChapters.map((c, i) => (
                <li key={c.num}>
                  <button
                    type="button"
                    className={`film__tick ${active === i + 1 ? 'is-active' : ''} ${active > i + 1 ? 'is-past' : ''}`}
                    onClick={() => goToChapter(i + 1)}
                    aria-current={active === i + 1 ? 'step' : undefined}
                  >
                    <span className="film__tick-num">{c.num}</span>
                    <span className="film__tick-label">{c.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className={`film__scroll ${active > 0 ? 'is-hidden' : ''}`} aria-hidden="true">
            <span className="film__scroll-line" />
            <span>{filmHero.scroll}</span>
          </div>
          <p className="film__note">Renderização 3D em tempo real · frasco ilustrativo</p>
        </div>
      </div>
    </section>
  )
}
