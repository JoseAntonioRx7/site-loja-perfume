import { filmChapters, filmHero } from '../../data/fragrance'
import { scrollToSelector } from '../../animations/smoothScroll'

const MESSAGES = {
  'no-webgl': 'Seu navegador não oferece WebGL. Exibindo a apresentação em imagens.',
  'reduced-motion': 'Movimento reduzido ativado. Exibindo a apresentação sem animações.',
  error: 'Não foi possível iniciar a cena 3D. Exibindo a apresentação em imagens.',
} as const

/**
 * Versão estática do filme: mesmos capítulos, com quadros renderizados do próprio modelo 3D
 * (gerados por `npm run posters`).
 */
export function FilmFallback({ reason }: { reason: keyof typeof MESSAGES }) {
  return (
    <section className="film-static" aria-label="Apresentação da fragrância ESSENCE Nº 01">
      <div className="film-static__hero">
        <img className="film-static__img" src="/renders/film-00.webp" alt="Frasco ESSENCE Nº 01 sobre fundo escuro, com luz lateral" />
        <div className="film-static__hero-text">
          <p className="eyebrow">{filmHero.eyebrow}</p>
          <h1 className="film__title">
            <span className="film__line">The art</span>{' '}
            <span className="film__line">
              <em>of</em> scent.
            </span>
          </h1>
          <p className="film__sub">{filmHero.subtitle}</p>
          <p className="film-static__note" role="note">
            {MESSAGES[reason]}
          </p>
        </div>
      </div>
      <ol className="film-static__list">
        {filmChapters.map((c, i) => (
          <li key={c.num} className="film-static__item">
            <img src={`/renders/film-0${i + 1}.webp`} alt={`${c.title}: ${c.heading}`} loading="lazy" />
            <div>
              <p className="eyebrow">
                <span className="eyebrow__num">{c.num}</span>
                <span className="eyebrow__rule" aria-hidden="true" />
                {c.title}
              </p>
              <h2 className="film__heading">{c.heading}</h2>
              {c.text && <p className="film__text">{c.text}</p>}
              {i === filmChapters.length - 1 && (
                <button type="button" className="btn btn--line" onClick={() => scrollToSelector('#fragrancia')}>
                  Discover the essence
                  <span className="btn__arrow" aria-hidden="true" />
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
