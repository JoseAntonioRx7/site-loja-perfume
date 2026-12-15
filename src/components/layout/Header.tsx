import { useEffect, useState } from 'react'
import { site } from '../../config/site'
import { scrollToSelector, scrollToY } from '../../animations/smoothScroll'

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (href: string) => {
    setOpen(false)
    scrollToSelector(href)
  }

  return (
    <header className={`header ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <a
        href="#top"
        className="header__brand"
        onClick={(e) => {
          e.preventDefault()
          scrollToY(0)
        }}
        aria-label={`${site.brand} ${site.product} — início`}
      >
        {site.brand}
        <span className="header__brand-num">{site.product}</span>
      </a>
      <nav className="header__nav" aria-label="Seções">
        <ul>
          {site.nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  go(item.href)
                }}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a
        href="#contato"
        className="header__cta"
        onClick={(e) => {
          e.preventDefault()
          go('#contato')
        }}
      >
        Contato
      </a>
      <button type="button" className="header__menu" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)}>
        <span className="sr-only">{open ? 'Fechar menu' : 'Abrir menu'}</span>
        <span className="header__menu-line" aria-hidden="true" />
        <span className="header__menu-line" aria-hidden="true" />
      </button>
      <div id="mobile-nav" className="header__drawer" hidden={!open}>
        <ul>
          {[...site.nav, { label: 'Contato', href: '#contato' }].map((item, i) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  go(item.href)
                }}
              >
                <span className="header__drawer-num">0{i + 1}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
