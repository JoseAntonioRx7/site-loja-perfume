import { lazy, Suspense, useEffect, useMemo, useRef } from 'react'
import { buildFilmTimeline, CHAPTER_DURATIONS, CHAPTER_STARTS, createFilmState } from '../animations/timelines/filmTimeline'
import type { BottleAngle } from '../data/fragrance'
import type { BottleVariantId } from '../three/models/variants'

const FilmScene = lazy(() => import('../three/scenes/FilmScene'))
const ViewerScene = lazy(() => import('../three/scenes/ViewerScene'))

declare global {
  interface Window {
    __renderReady?: boolean
  }
}

/**
 * Estúdio de captura (somente para o script scripts/capture-posters.mjs).
 * ?render=film&frame=0..6         → quadro do filme (0 = abertura, 1..6 = capítulos)
 * ?render=film&t=3.2              → tempo exato da timeline
 * ?render=bottle&angle=front&variant=n01
 */
export default function RenderStudio() {
  const q = new URLSearchParams(window.location.search)
  const mode = q.get('render')
  const variant = (q.get('variant') ?? 'n01') as BottleVariantId
  useEffect(() => {
    document.documentElement.classList.add('is-render')
    const id = window.setTimeout(() => (window.__renderReady = true), Number(q.get('wait') ?? 2500))
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="render-studio">
      <Suspense fallback={null}>
        {mode === 'film' ? (
          <FilmFrame frame={q.get('frame')} t={q.get('t')} layout={q.get('layout') === 'mobile' ? 'mobile' : 'desktop'} />
        ) : (
          <ViewerScene variant={variant} angle={(q.get('angle') ?? 'three-quarter') as BottleAngle} quality="high" interactive={false} capture />
        )}
      </Suspense>
    </div>
  )
}

function FilmFrame({ frame, t, layout }: { frame: string | null; t: string | null; layout: 'desktop' | 'mobile' }) {
  const pointer = useRef({ x: 0, y: 0 })
  const state = useMemo(() => {
    const s = createFilmState(layout)
    const tl = buildFilmTimeline({ state: s, layout, hero: document.createElement('div'), panels: Array.from({ length: 6 }, () => document.createElement('div')) })
    const f = Number(frame ?? 0)
    const time = t !== null ? Number(t) : f === 0 ? 0 : CHAPTER_STARTS[f - 1] + CHAPTER_DURATIONS[f - 1] * (f === 6 ? 0.97 : 0.62)
    tl.seek(time, false)
    tl.kill()
    s.intro = 1
    if (time === 0) s.reveal = 0.8
    return s
  }, [frame, t, layout])
  return <FilmScene state={state} quality="high" active pointer={pointer} />
}
