import { gsap } from '../gsap'

/** Estado animado pela timeline e lido a cada frame pela cena 3D. */
export interface FilmState {
  camX: number
  camY: number
  camZ: number
  tgtX: number
  tgtY: number
  tgtZ: number
  fov: number
  rotX: number
  rotY: number
  rotZ: number
  posX: number
  posY: number
  /** Intensidade geral da luz de estúdio (revelação). */
  reveal: number
  /** Feixe volumétrico e poço de luz. */
  beam: number
  /** Rotação do ambiente (faz os reflexos percorrerem o vidro). */
  env: number
  capLift: number
  press: number
  /** 0 → 1 emissão, 1 → 2 dissipação. */
  spray: number
  /** Poeira suspensa. */
  dust: number
  /** 0 → 1 na entrada da página (independe do scroll). */
  intro: number
}

type Pose = Pick<FilmState, 'camX' | 'camY' | 'camZ' | 'tgtX' | 'tgtY' | 'tgtZ' | 'fov' | 'rotX' | 'rotY' | 'rotZ' | 'posX' | 'posY' | 'reveal' | 'beam' | 'env' | 'dust'>

const pose = (
  cam: [number, number, number],
  tgt: [number, number, number],
  rot: [number, number, number],
  pos: [number, number],
  look: { fov?: number; reveal?: number; beam?: number; env?: number; dust?: number } = {},
): Pose => ({
  camX: cam[0], camY: cam[1], camZ: cam[2],
  tgtX: tgt[0], tgtY: tgt[1], tgtZ: tgt[2],
  rotX: rot[0], rotY: rot[1], rotZ: rot[2],
  posX: pos[0], posY: pos[1],
  fov: look.fov ?? 30,
  reveal: look.reveal ?? 1,
  beam: look.beam ?? 1,
  env: look.env ?? 0,
  dust: look.dust ?? 0.6,
})

/**
 * Quadros-chave: 0 = abertura (hero); 1–6 = fim de cada capítulo.
 * Nota: o bocal aponta para +X do frasco; rotY ≈ -0.35 o vira para a direita da tela e um pouco
 * para a câmera, deixando o jato atravessar a composição.
 */
export const KEYFRAMES: Record<'desktop' | 'mobile', Pose[]> = {
  desktop: [
    pose([0, 2.0, 12.5], [0, 1.85, 0], [0, -0.55, 0], [0, 0], { reveal: 0.45, beam: 0.35, env: -0.6, dust: 0.25 }),
    // 01 Reveal — luz cresce, câmera se aproxima, rotação discreta
    pose([0, 1.95, 10.2], [0, 1.8, 0], [0, -0.18, 0], [1.25, 0], { reveal: 1, beam: 1, env: 0.4, dust: 0.6 }),
    // 02 Details — macro no ombro, colar e tampa
    pose([0.9, 3.05, 6.6], [0.6, 2.75, 0], [0, 0.42, 0], [1.3, 0], { fov: 28, env: 1.1, dust: 0.5 }),
    // 03 Preparation — três quartos, tampa se ergue
    pose([-3.2, 3.7, 10.4], [-0.3, 2.85, 0], [0, -0.75, 0], [-1.65, 0], { env: 1.6, dust: 0.6 }),
    // 04 Spray — perto do bocal, jato cruzando para a direita
    pose([0.5, 3.4, 6.2], [1.2, 3.55, 0], [0, -0.35, 0], [-1.25, 0], { fov: 32, env: 2.0, beam: 1.2, dust: 0.8 }),
    // 05 Essence — a câmera acompanha a névoa
    pose([1.4, 3.5, 6.4], [2.0, 3.3, 0], [0, -0.35, 0], [-1.25, 0], { fov: 34, env: 2.3, beam: 1.3, dust: 1 }),
    // 06 Signature — o frasco volta ao centro
    pose([0, 2.1, 12.6], [0, 1.85, 0], [0, -0.42, 0], [-1.5, 0], { env: 2.9, dust: 0.55 }),
  ],
  mobile: [
    pose([0, 2.6, 17], [0, 2.4, 0], [0, -0.55, 0], [0, 0], { reveal: 0.45, beam: 0.35, env: -0.6, dust: 0.25 }),
    pose([0, 2.4, 15], [0, 2.6, 0], [0, -0.18, 0], [0, 0], { reveal: 1, env: 0.4 }),
    pose([0.3, 3.3, 7.4], [0.1, 3.0, 0], [0, 0.42, 0], [0, 0], { env: 1.1 }),
    pose([-2.4, 3.8, 11.5], [0, 3.0, 0], [0, -0.75, 0], [0, 0], { env: 1.6 }),
    pose([0.8, 3.6, 8.6], [1.2, 3.5, 0], [0, -0.35, 0], [-0.4, 0], { fov: 34, env: 2.0, beam: 1.2, dust: 0.8 }),
    pose([1.8, 3.8, 9.5], [1.8, 3.6, 0], [0, -0.35, 0], [-0.4, 0], { fov: 36, env: 2.3, beam: 1.3, dust: 1 }),
    pose([0, 2.2, 18.5], [0, 0.4, 0], [0, -0.42, 0], [0, 0], { env: 2.9 }),
  ],
}

/** Duração relativa de cada capítulo (segue o roteiro: 15 / 20 / 15 / 20 / 15 / 15 %). */
export const CHAPTER_DURATIONS = [1.5, 2, 1.5, 2, 1.5, 1.5]
export const CHAPTER_STARTS = CHAPTER_DURATIONS.reduce<number[]>((acc, _d, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + CHAPTER_DURATIONS[i - 1])
  return acc
}, [])
export const FILM_LENGTH = CHAPTER_DURATIONS.reduce((a, b) => a + b, 0)

export const createFilmState = (layout: 'desktop' | 'mobile'): FilmState => ({
  ...KEYFRAMES[layout][0],
  capLift: 0,
  press: 0,
  spray: 0,
  intro: 0,
})

/**
 * Monta a timeline: transições de câmera/frasco entre quadros-chave + eventos mecânicos
 * (tampa, atuador, borrifamento) + entrada e saída dos textos. Pausada; o ScrollTrigger a controla.
 */
export function buildFilmTimeline(opts: { state: FilmState; layout: 'desktop' | 'mobile'; hero: Element; panels: Element[] }) {
  const { state, layout, hero, panels } = opts
  const frames = KEYFRAMES[layout]
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } })
  const S = CHAPTER_STARTS
  const D = CHAPTER_DURATIONS

  tl.to(hero, { autoAlpha: 0, y: -30, duration: 0.6, ease: 'power1.in' }, 0.1)

  for (let i = 1; i < frames.length; i++) {
    tl.to(state, { ...frames[i], duration: D[i - 1] }, S[i - 1])
  }

  // 03 — a tampa se ergue no meio do capítulo
  tl.to(state, { capLift: 1, duration: D[2] * 0.7, ease: 'power2.inOut' }, S[2] + D[2] * 0.25)
  // 04 — a tampa sai de cena; pressiona o atuador, emite, solta
  tl.to(state, { capLift: 2, duration: D[3] * 0.2, ease: 'power2.in' }, S[3])
  tl.to(state, { press: 1, duration: D[3] * 0.14, ease: 'power3.out' }, S[3] + D[3] * 0.12)
  tl.to(state, { spray: 1, duration: D[3] * 0.78, ease: 'none' }, S[3] + D[3] * 0.2)
  tl.to(state, { press: 0, duration: D[3] * 0.18, ease: 'power2.inOut' }, S[3] + D[3] * 0.78)
  // 05 — a névoa se expande e começa a se dissipar
  tl.to(state, { spray: 1.4, duration: D[4], ease: 'none' }, S[4])
  // 06 — dissipação final e tampa de volta
  tl.to(state, { spray: 2, duration: D[5] * 0.6, ease: 'none' }, S[5])
  tl.to(state, { capLift: 1, duration: D[5] * 0.3, ease: 'power2.out' }, S[5] + D[5] * 0.1)
  tl.to(state, { capLift: 0, duration: D[5] * 0.45, ease: 'power2.inOut' }, S[5] + D[5] * 0.42)

  // Textos dos capítulos
  panels.forEach((panel, i) => {
    const at = S[i]
    const d = D[i]
    tl.fromTo(panel, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: d * 0.22, ease: 'power2.out' }, at + d * 0.35)
    if (i < panels.length - 1) tl.to(panel, { autoAlpha: 0, y: -18, duration: d * 0.16, ease: 'power1.in' }, at + d * 0.9)
  })

  // Respiro final para a assinatura
  tl.to({}, { duration: 0.8 })
  return tl
}
