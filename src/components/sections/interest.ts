import { scrollToSelector } from '../../animations/smoothScroll'

/** Pré-preenche o campo "interesse" do formulário de contato e rola até ele. */
export const INTEREST_EVENT = 'essence:interest'

export function requestInterest(item: string) {
  window.dispatchEvent(new CustomEvent<string>(INTEREST_EVENT, { detail: item }))
  scrollToSelector('#contato')
}
