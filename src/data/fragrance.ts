import type { BottleVariantId } from '../three/models/variants'

/** Textos do filme de abertura (editáveis). */
export const filmHero = {
  eyebrow: 'Exclusive Fragrance — Nº 01',
  title: ['The art', 'of scent.'],
  subtitle: 'A singular expression of elegance.',
  scroll: 'Scroll to experience',
}

export interface FilmChapter {
  num: string
  title: string
  heading: string
  text: string
  /** Lado do texto no desktop. */
  align: 'left' | 'right' | 'top-left' | 'center'
}

/** Capítulos do filme. A ordem segue KEYFRAMES em animations/timelines/filmTimeline.ts. */
export const filmChapters: FilmChapter[] = [
  {
    num: '01',
    title: 'The Reveal',
    heading: 'ESSENCE Nº 01',
    text: 'Um frasco de vidro espesso, uma única fragrância. A luz encontra o objeto aos poucos.',
    align: 'left',
  },
  {
    num: '02',
    title: 'The Details',
    heading: 'Vidro, metal e cristal.',
    text: 'Base reforçada, colar em metal champagne e uma tampa lapidada como cristal.',
    align: 'left',
  },
  {
    num: '03',
    title: 'The Preparation',
    heading: 'O instante antes.',
    text: 'A tampa se ergue e revela o pulverizador.',
    align: 'right',
  },
  {
    num: '04',
    title: 'The Spray',
    heading: 'Uma névoa fina.',
    text: 'O atuador desce, o bocal libera gotículas e a fragrância se abre no ar.',
    align: 'top-left',
  },
  {
    num: '05',
    title: 'The Essence',
    heading: 'O que fica no ar.',
    text: 'Bergamota na saída, íris no coração, sândalo e baunilha no fundo.',
    align: 'right',
  },
  {
    num: '06',
    title: 'The Signature',
    heading: 'A fragrance. An identity.',
    text: '',
    align: 'right',
  },
]

export const fragrance = {
  name: 'ESSENCE Nº 01',
  family: 'Âmbar floral',
  concentration: 'Eau de Parfum · 18%',
  volumes: ['50 ml', '100 ml'],
  /** Preço ilustrativo — substitua ou remova. */
  price: 'R$ 890',
  description:
    'Uma assinatura luminosa e próxima da pele. A bergamota abre com frescor, a íris traz textura de pó e o fundo de sândalo e baunilha permanece por horas.',
  traits: [
    { label: 'Família', value: 'Âmbar floral' },
    { label: 'Concentração', value: 'Eau de Parfum · 18%' },
    { label: 'Fixação', value: 'Longa' },
    { label: 'Projeção', value: 'Moderada, próxima da pele' },
    { label: 'Ocasião', value: 'Noite, encontros, assinatura diária' },
  ],
}

export interface NoteTier {
  key: 'top' | 'heart' | 'base'
  title: string
  label: string
  timing: string
  notes: string[]
  text: string
}

export const notes: NoteTier[] = [
  {
    key: 'top',
    title: 'Top Notes',
    label: 'Saída',
    timing: 'Primeiros minutos',
    notes: ['Bergamota', 'Mandarina', 'Pimenta rosa'],
    text: 'Abertura cítrica e clara, que chama atenção logo no primeiro contato.',
  },
  {
    key: 'heart',
    title: 'Heart Notes',
    label: 'Coração',
    timing: 'Até 4 horas',
    notes: ['Íris', 'Jasmim', 'Rosa'],
    text: 'O caráter da fragrância: floral empoado, macio e elegante.',
  },
  {
    key: 'base',
    title: 'Base Notes',
    label: 'Fundo',
    timing: 'Até o fim do dia',
    notes: ['Sândalo', 'Cedro', 'Baunilha'],
    text: 'Madeiras cremosas e baunilha, o rastro que fica na pele.',
  },
]

export interface Ingredient {
  name: string
  origin: string
  tier: string
  text: string
  image: string
}

/** Origens apresentadas como exemplos de procedência, não como dados de fornecedor. */
export const ingredients: Ingredient[] = [
  { name: 'Bergamota', origin: 'Calábria (exemplo)', tier: 'Saída', text: 'Casca cítrica prensada a frio, luminosa e levemente amarga.', image: '/images/ingredient-bergamot-720.webp' },
  { name: 'Jasmim', origin: 'Grasse (exemplo)', tier: 'Coração', text: 'Flor colhida ao amanhecer, quando o perfume é mais intenso.', image: '/images/ingredient-jasmine-720.webp' },
  { name: 'Rosa', origin: 'Isparta (exemplo)', tier: 'Coração', text: 'Pétalas aveludadas, com nuances de mel e especiaria.', image: '/images/ingredient-rose-720.webp' },
  { name: 'Cedro', origin: 'Atlas (exemplo)', tier: 'Fundo', text: 'Madeira seca e aromática que estrutura a composição.', image: '/images/ingredient-cedar-720.webp' },
  { name: 'Baunilha', origin: 'Madagascar (exemplo)', tier: 'Fundo', text: 'Favas curadas lentamente, quentes e cremosas.', image: '/images/ingredient-vanilla-720.webp' },
]

export interface CollectionItem {
  id: BottleVariantId
  name: string
  family: string
  text: string
  price: string
}

export const collection: CollectionItem[] = [
  { id: 'n01', name: 'ESSENCE Nº 01', family: 'Âmbar floral', text: 'Bergamota, íris e sândalo.', price: 'R$ 890' },
  { id: 'n02', name: 'ESSENCE Nº 02 — Noir', family: 'Amadeirado especiado', text: 'Açafrão, oud e couro.', price: 'R$ 980' },
  { id: 'n03', name: 'ESSENCE Nº 03 — Ivoire', family: 'Floral almiscarado', text: 'Flor de laranjeira, almíscar branco e chá.', price: 'R$ 820' },
]

export const bottleAngles = [
  { id: 'front', label: 'Frente' },
  { id: 'three-quarter', label: 'Três quartos' },
  { id: 'side', label: 'Perfil' },
  { id: 'top', label: 'Tampa' },
] as const
export type BottleAngle = (typeof bottleAngles)[number]['id']
