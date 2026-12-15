import { useEffect, useId, useState, type FormEvent } from 'react'
import { site } from '../../config/site'
import { collection } from '../../data/fragrance'
import { Reveal } from '../ui/Reveal'
import { INTEREST_EVENT } from './interest'

type Field = 'name' | 'email' | 'interest' | 'message'
type Errors = Partial<Record<Field, string>>
type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'not-configured' } | { kind: 'error' }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(v: Record<Field, string>): Errors {
  const e: Errors = {}
  if (v.name.trim().length < 2) e.name = 'Informe seu nome.'
  if (!EMAIL.test(v.email.trim())) e.email = 'Informe um e-mail válido, como nome@dominio.com.'
  if (!v.interest) e.interest = 'Escolha uma fragrância.'
  if (v.message.trim().length > 0 && v.message.trim().length < 10) e.message = 'Escreva ao menos 10 caracteres ou deixe em branco.'
  return e
}

const interestOptions = [...collection.map((c) => c.name), 'Presente / consultoria']

export function ContactSection() {
  const uid = useId()
  const [values, setValues] = useState<Record<Field, string>>({ name: '', email: '', interest: '', message: '' })
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  useEffect(() => {
    const onInterest = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail
      const match = interestOptions.find((o) => detail.startsWith(o)) ?? interestOptions[0]
      setValues((v) => ({ ...v, interest: match, message: v.message || (detail !== match ? `Interesse: ${detail}.` : '') }))
    }
    window.addEventListener(INTEREST_EVENT, onInterest)
    return () => window.removeEventListener(INTEREST_EVENT, onInterest)
  }, [])

  const set = (f: Field, val: string) => {
    const next = { ...values, [f]: val }
    setValues(next)
    if (touched[f]) setErrors(validate(next))
  }
  const blur = (f: Field) => {
    setTouched((t) => ({ ...t, [f]: true }))
    setErrors(validate(values))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(values)
    setErrors(errs)
    setTouched({ name: true, email: true, interest: true, message: true })
    const first = (Object.keys(errs) as Field[])[0]
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus()
      return
    }
    if (!site.contact.formEndpoint) {
      setStatus({ kind: 'not-configured' })
      return
    }
    setStatus({ kind: 'sending' })
    try {
      const res = await fetch(site.contact.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      if (!res.ok) throw new Error(String(res.status))
      setStatus({ kind: 'sent' })
    } catch {
      setStatus({ kind: 'error' })
    }
  }

  const fieldProps = (f: Field) => ({
    id: `${uid}-${f}`,
    name: f,
    value: values[f],
    onBlur: () => blur(f),
    'aria-invalid': touched[f] && errors[f] ? true : undefined,
    'aria-describedby': touched[f] && errors[f] ? `${uid}-${f}-err` : undefined,
  })
  const err = (f: Field) =>
    touched[f] && errors[f] ? (
      <p id={`${uid}-${f}-err`} className="field__error">
        {errors[f]}
      </p>
    ) : null

  return (
    <section id="contato" className="section contact" aria-labelledby="contact-title">
      <div className="container contact__grid">
        <Reveal className="contact__intro">
          <p className="eyebrow">
            <span className="eyebrow__num">06</span>
            <span className="eyebrow__rule" aria-hidden="true" />
            Contact
          </p>
          <h2 id="contact-title" className="section-title">
            Discover <em>the essence.</em>
          </h2>
          <p className="section-lead">Agende uma prova, peça uma amostra ou converse sobre um presente. Respondemos pessoalmente.</p>
          <ul className="contact__info">
            <li>
              <span>E-mail</span>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            </li>
            <li>
              <span>Telefone</span>
              {site.contact.phone}
            </li>
            <li>
              <span>Atendimento</span>
              {site.contact.hours}
            </li>
          </ul>
        </Reveal>

        <Reveal delay={120}>
          {status.kind === 'sent' ? (
            <div className="form-done" role="status">
              <p className="form-done__title">Mensagem enviada.</p>
              <p>Obrigado, {values.name.split(' ')[0]}. Retornaremos pelo e-mail informado.</p>
            </div>
          ) : (
            <form className="form" noValidate onSubmit={submit}>
              <div className="field">
                <label htmlFor={`${uid}-name`}>Nome</label>
                <input type="text" autoComplete="name" {...fieldProps('name')} onChange={(e) => set('name', e.target.value)} />
                {err('name')}
              </div>
              <div className="field">
                <label htmlFor={`${uid}-email`}>E-mail</label>
                <input type="email" autoComplete="email" inputMode="email" {...fieldProps('email')} onChange={(e) => set('email', e.target.value)} />
                {err('email')}
              </div>
              <div className="field">
                <label htmlFor={`${uid}-interest`}>Interesse</label>
                <select {...fieldProps('interest')} onChange={(e) => set('interest', e.target.value)}>
                  <option value="" disabled>
                    Escolha uma opção
                  </option>
                  {interestOptions.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                {err('interest')}
              </div>
              <div className="field">
                <label htmlFor={`${uid}-message`}>
                  Mensagem <span className="field__optional">(opcional)</span>
                </label>
                <textarea rows={4} {...fieldProps('message')} onChange={(e) => set('message', e.target.value)} />
                {err('message')}
              </div>
              <button type="submit" className="btn btn--solid" disabled={status.kind === 'sending'}>
                {status.kind === 'sending' ? 'Enviando…' : 'Enviar mensagem'}
                <span className="btn__arrow" aria-hidden="true" />
              </button>
              <div aria-live="polite">
                {status.kind === 'not-configured' && (
                  <p className="form-note">
                    Formulário de demonstração: os dados foram validados, mas nada foi enviado. Configure <code>formEndpoint</code> em <code>src/config/site.ts</code> para receber as mensagens.
                  </p>
                )}
                {status.kind === 'error' && <p className="form-note form-note--error">Não foi possível enviar agora. Tente novamente ou escreva para {site.contact.email}.</p>}
              </div>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  )
}
