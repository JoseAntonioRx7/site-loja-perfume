/** Variantes visuais do mesmo frasco (coleção). Troque cores aqui. */
export interface BottleVariant {
  /** Cor do líquido. */
  liquid: string
  /** Brilho próprio do líquido (luz atravessando). */
  liquidGlow: string
  liquidOpacity: number
  /** Metal do colar e do atuador. */
  metal: string
  metalRoughness: number
  /** Tingimento do vidro (atenuação). */
  glassTint: string
  /** Cor do rótulo. */
  label: string
  labelText: [string, string]
  /** Cor ambiente da cena quando esta variante está em destaque. */
  ambient: string
}

export const BOTTLE_VARIANTS = {
  n01: {
    liquid: '#c9a063',
    liquidGlow: '#8a5a1c',
    liquidOpacity: 0.78,
    metal: '#c8a878',
    metalRoughness: 0.16,
    glassTint: '#fbf6ec',
    label: '#d9c19a',
    labelText: ['ESSENCE', 'Nº 01'],
    ambient: '#c4aa7a',
  },
  n02: {
    liquid: '#4a2a1a',
    liquidGlow: '#2a1008',
    liquidOpacity: 0.9,
    metal: '#5b5a58',
    metalRoughness: 0.22,
    glassTint: '#e9e4dc',
    label: '#b9b3a8',
    labelText: ['ESSENCE', 'Nº 02'],
    ambient: '#8a5a3a',
  },
  n03: {
    liquid: '#efe6d4',
    liquidGlow: '#a99a7a',
    liquidOpacity: 0.55,
    metal: '#d8d6d0',
    metalRoughness: 0.12,
    glassTint: '#ffffff',
    label: '#a8a8a2',
    labelText: ['ESSENCE', 'Nº 03'],
    ambient: '#eae5dc',
  },
} satisfies Record<string, BottleVariant>

export type BottleVariantId = keyof typeof BOTTLE_VARIANTS
