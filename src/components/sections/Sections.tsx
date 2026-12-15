import { lazy, Suspense, useRef, useState } from 'react'
import { bottleAngles, collection, fragrance, ingredients, notes, type BottleAngle } from '../../data/fragrance'
import type { BottleVariantId } from '../../three/models/variants'
import { BOTTLE_VARIANTS } from '../../three/models/variants'
import { detectQuality, hasWebGL } from '../../utils/device'
import { useInView } from '../../utils/hooks'
import { scrollToSelector } from '../../animations/smoothScroll'
import { Reveal } from '../ui/Reveal'
import { requestInterest } from './interest'

const ViewerScene = lazy(() => import('../../three/scenes/ViewerScene'))

function SectionHead({ index, label, title, children }: { index: string; label: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <Reveal className="section-head">
      <p className="eyebrow">
        <span className="eyebrow__num">{index}</span>
        <span className="eyebrow__rule" aria-hidden="true" />
        {label}
      </p>
      <h2 className="section-title">{title}</h2>
      {children && <p className="section-lead">{children}</p>}
    </Reveal>
  )
}

/* ------------------------------------------------------------------ THE FRAGRANCE */
export function FragranceSection() {
  const [volume, setVolume] = useState<string>(fragrance.volumes[0])
  return (
    <section id="fragrancia" className="section fragrance" aria-labelledby="fragrance-title">
      <div className="container fragrance__grid">
        <Reveal className="fragrance__media">
          <img src="/renders/fragrance.webp" alt="Frasco ESSENCE Nº 01 de frente, vidro espesso com líquido champagne" loading="lazy" width={1200} height={1500} />
          <span className="fragrance__media-note">Renderização do modelo 3D</span>
        </Reveal>
        <div className="fragrance__info">
          <Reveal>
            <p className="eyebrow">
              <span className="eyebrow__num">01</span>
              <span className="eyebrow__rule" aria-hidden="true" />
              The Fragrance
            </p>
            <h2 id="fragrance-title" className="section-title">
              {fragrance.name.replace(' Nº 01', '')} <em>Nº 01</em>
            </h2>
            <p className="fragrance__desc">{fragrance.description}</p>
          </Reveal>
          <Reveal delay={120}>
            <dl className="traits">
              {fragrance.traits.map((t) => (
                <div key={t.label} className="traits__row">
                  <dt>{t.label}</dt>
                  <dd>{t.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={200} className="fragrance__buy">
            <fieldset className="volumes">
              <legend className="volumes__legend">Volume</legend>
              {fragrance.volumes.map((v) => (
                <label key={v} className={`volumes__opt ${volume === v ? 'is-active' : ''}`}>
                  <input type="radio" name="volume" value={v} checked={volume === v} onChange={() => setVolume(v)} />
                  {v}
                </label>
              ))}
            </fieldset>
            <p className="price">
              {fragrance.price} <span>a partir de · preço ilustrativo</span>
            </p>
            <button type="button" className="btn btn--solid" onClick={() => requestInterest(`${fragrance.name} — ${volume}`)}>
              Solicitar atendimento
              <span className="btn__arrow" aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ OLFACTORY NOTES */
const tierImages: Record<string, string[]> = {
  top: ['/images/ingredient-bergamot-720.webp'],
  heart: ['/images/ingredient-jasmine-720.webp', '/images/ingredient-rose-720.webp'],
  base: ['/images/ingredient-cedar-720.webp', '/images/ingredient-vanilla-720.webp'],
}

export function NotesSection() {
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const tier = notes[active]
  const onKey = (e: React.KeyboardEvent, i: number) => {
    let n = i
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % notes.length
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + notes.length) % notes.length
    else return
    e.preventDefault()
    setActive(n)
    tabs.current[n]?.focus()
  }
  return (
    <section id="notas" className="section notes" aria-labelledby="notes-title">
      <div className="container">
        <SectionHead index="02" label="Olfactory Notes" title={<span id="notes-title">Como a fragrância <em>evolui</em>.</span>}>
          Saída, coração e fundo. Cada camada aparece em um momento diferente na pele.
        </SectionHead>
        <div className="notes__grid">
          <Reveal className="pyramid">
            <div role="tablist" aria-label="Camadas da pirâmide olfativa" aria-orientation="vertical" className="pyramid__tabs">
              {notes.map((n, i) => (
                <button
                  key={n.key}
                  ref={(el) => {
                    tabs.current[i] = el
                  }}
                  role="tab"
                  id={`tier-${n.key}`}
                  aria-selected={active === i}
                  aria-controls="tier-panel"
                  tabIndex={active === i ? 0 : -1}
                  className={`pyramid__tier pyramid__tier--${i} ${active === i ? 'is-active' : ''}`}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => onKey(e, i)}
                >
                  <span className="pyramid__band" aria-hidden="true" />
                  <span className="pyramid__name">{n.title}</span>
                  <span className="pyramid__label">{n.label}</span>
                </button>
              ))}
            </div>
          </Reveal>
          <div id="tier-panel" role="tabpanel" aria-labelledby={`tier-${tier.key}`} className="notes__panel" key={tier.key}>
            <p className="notes__timing">{tier.timing}</p>
            <ul className="notes__list">
              {tier.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <p className="notes__text">{tier.text}</p>
            <div className={`notes__photos notes__photos--${tierImages[tier.key].length}`}>
              {tierImages[tier.key].map((src) => (
                <img key={src} src={src} alt="" loading="lazy" width={512} height={512} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ INGREDIENTS */
export function IngredientsSection() {
  return (
    <section id="ingredientes" className="section ingredients" aria-labelledby="ingredients-title">
      <div className="container">
        <SectionHead index="03" label="Ingredients" title={<span id="ingredients-title">Matérias-primas <em>de origem</em>.</span>}>
          Cinco ingredientes que dão forma à composição. Procedências apresentadas como exemplo.
        </SectionHead>
      </div>
      <ul className="ingredients__row">
        {ingredients.map((ing, i) => (
          <Reveal as="li" key={ing.name} delay={i * 90} className="ingredient">
            <figure>
              <div className="ingredient__img">
                <img src={ing.image} alt={ing.name} loading="lazy" width={512} height={512} />
              </div>
              <figcaption>
                <span className="ingredient__tier">{ing.tier}</span>
                <span className="ingredient__name">{ing.name}</span>
                <span className="ingredient__origin">{ing.origin}</span>
                <span className="ingredient__text">{ing.text}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------------ THE BOTTLE */
export function BottleSection() {
  const [angle, setAngle] = useState<BottleAngle>('three-quarter')
  const box = useRef<HTMLDivElement>(null)
  const visible = useInView(box, '300px')
  const [quality] = useState(detectQuality)
  const [webgl] = useState(() => hasWebGL())
  const [touched, setTouched] = useState(false)
  return (
    <section id="frasco" className="section bottle" aria-labelledby="bottle-title">
      <div className="container">
        <SectionHead index="04" label="The Bottle" title={<span id="bottle-title">Um objeto <em>de design</em>.</span>}>
          Vidro de base reforçada, colar em metal champagne e tampa lapidada. Arraste para girar.
        </SectionHead>
      </div>
      <div className="container-wide">
        <div ref={box} className="viewer" onPointerDown={() => setTouched(true)}>
          {webgl && visible ? (
            <Suspense fallback={<img className="viewer__poster" src="/renders/bottle-three-quarter.webp" alt="" />}>
              <ViewerScene variant="n01" angle={angle} quality={quality} active={visible} />
            </Suspense>
          ) : (
            <img className="viewer__poster" src={`/renders/bottle-${angle}.webp`} alt={`Frasco ESSENCE Nº 01, vista: ${bottleAngles.find((a) => a.id === angle)?.label}`} loading="lazy" />
          )}
          <span className={`viewer__hint ${touched ? 'is-hidden' : ''}`} aria-hidden="true">
            Arraste para girar
          </span>
          <div className="viewer__angles" role="group" aria-label="Ângulo de visualização">
            {bottleAngles.map((a) => (
              <button key={a.id} type="button" className={`chip ${angle === a.id ? 'is-active' : ''}`} aria-pressed={angle === a.id} onClick={() => setAngle(a.id)}>
                {a.label}
              </button>
            ))}
          </div>
        </div>
        <ul className="bottle__specs">
          <li>
            <span>Vidro</span>Base de 7 mm, paredes espessas
          </li>
          <li>
            <span>Tampa</span>Bloco lapidado, oito faces
          </li>
          <li>
            <span>Metal</span>Colar e atuador em tom champagne
          </li>
          <li>
            <span>Pulverizador</span>Névoa fina, tubo interno curvo
          </li>
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ DISCOVER MORE */
export function CollectionSection() {
  const [sel, setSel] = useState<BottleVariantId>('n01')
  const item = collection.find((c) => c.id === sel)!
  return (
    <section
      id="colecao"
      className="section collection"
      aria-labelledby="collection-title"
      style={{ '--ambient': BOTTLE_VARIANTS[sel].ambient } as React.CSSProperties}
    >
      <div className="container">
        <SectionHead index="05" label="Discover More" title={<span id="collection-title">A coleção <em>ESSENCE</em>.</span>}>
          O mesmo frasco, três assinaturas. Escolha um nicho para conhecer.
        </SectionHead>
      </div>
      <div className="container-wide">
        <div className="niches" role="radiogroup" aria-label="Fragrâncias da coleção">
          {collection.map((c) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={sel === c.id}
              className={`niche ${sel === c.id ? 'is-active' : ''}`}
              onClick={() => setSel(c.id)}
            >
              <span className="niche__light" aria-hidden="true" />
              <img src={`/renders/collection-${c.id}.webp`} alt="" loading="lazy" width={800} height={1000} />
              <span className="niche__name">{c.name}</span>
            </button>
          ))}
        </div>
        <div className="collection__detail" aria-live="polite">
          <div>
            <p className="collection__family">{item.family}</p>
            <p className="collection__name">{item.name}</p>
            <p className="collection__text">{item.text}</p>
          </div>
          <div className="collection__actions">
            <p className="price">
              {item.price} <span>preço ilustrativo</span>
            </p>
            <button type="button" className="btn btn--line" onClick={() => requestInterest(item.name)}>
              Tenho interesse
              <span className="btn__arrow" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export function scrollToContact() {
  scrollToSelector('#contato')
}
