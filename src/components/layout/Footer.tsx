import { site } from '../../config/site'

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__top">
        <p className="footer__brand">
          {site.brand} <span>{site.product}</span>
        </p>
        <p className="footer__quote">“Uma fragrância é a forma mais íntima de memória.”</p>
      </div>
      <div className="footer__cols">
        <div>
          <p className="footer__label">Contato</p>
          <ul>
            <li>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            </li>
            <li>{site.contact.phone}</li>
            <li>{site.contact.hours}</li>
          </ul>
        </div>
        <div>
          <p className="footer__label">Redes</p>
          <ul>
            {site.social.map((s) => (
              <li key={s.label}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label}
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="footer__legal">
        <p>{site.disclaimer}</p>
        <p>
          © {new Date().getFullYear()} {site.brand} — marca demonstrativa
        </p>
        <p className="footer__dev">Desenvolvido por {site.developer}.</p>
      </div>
    </footer>
  )
}
