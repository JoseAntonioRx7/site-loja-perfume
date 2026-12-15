import * as THREE from 'three'
import type { BottleVariant } from '../models/variants'

export type Quality = 'high' | 'low'

/** Rótulo minimalista desenhado em canvas: texto em "folha" metálica sobre fundo transparente. */
function createLabelTexture(v: BottleVariant, size: number) {
  const w = size
  const h = Math.round(size * 0.42)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  // Nome com espaçamento largo
  const name = v.labelText[0].split('').join(String.fromCharCode(8202, 8202))
  ctx.font = `300 ${Math.round(h * 0.25)}px "Cormorant Garamond", Georgia, serif`
  ctx.fillText(name, w / 2, h * 0.36)
  // Fio fino
  ctx.fillRect(w * 0.42, h * 0.58, w * 0.16, Math.max(1, h * 0.006))
  ctx.font = `400 ${Math.round(h * 0.13)}px "Cormorant Garamond", Georgia, serif`
  ctx.fillText(v.labelText[1], w / 2, h * 0.74)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

/** Materiais do frasco (exceto o vidro, que depende da qualidade e fica no componente). */
export function createBottleMaterials(v: BottleVariant, quality: Quality) {
  const labelMap = createLabelTexture(v, quality === 'high' ? 1024 : 512)

  const metal = new THREE.MeshPhysicalMaterial({
    color: v.metal,
    metalness: 1,
    roughness: v.metalRoughness,
    clearcoat: 0.6,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.6,
  })
  const metalBrushed = new THREE.MeshPhysicalMaterial({
    color: v.metal,
    metalness: 1,
    roughness: v.metalRoughness + 0.16,
    envMapIntensity: 1.3,
  })
  const liquid = new THREE.MeshPhysicalMaterial({
    color: v.liquid,
    emissive: v.liquidGlow,
    emissiveIntensity: 0.16,
    roughness: 0.06,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: v.liquidOpacity * 0.72,
    envMapIntensity: 1.4,
    depthWrite: false,
  })
  const tube = new THREE.MeshPhysicalMaterial({
    color: '#f4efe6',
    roughness: 0.2,
    transparent: true,
    opacity: 0.55,
    envMapIntensity: 1.2,
  })
  const label = new THREE.MeshPhysicalMaterial({
    color: v.label,
    map: labelMap,
    emissive: v.label,
    emissiveMap: labelMap,
    emissiveIntensity: 0.32,
    transparent: true,
    metalness: 0.7,
    roughness: 0.3,
    envMapIntensity: 1.4,
    alphaTest: 0.02,
  })
  const hole = new THREE.MeshBasicMaterial({ color: '#050505' })
  /**
   * Vidro leve (qualidade baixa / vários frascos): transparência + reflexos, sem passe de refração.
   * A transmissão nativa do three.js não enxerga objetos transparentes (o líquido sumiria).
   */
  const glassLite = new THREE.MeshPhysicalMaterial({
    color: v.glassTint,
    metalness: 0,
    roughness: 0.04,
    transparent: true,
    opacity: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 2.2,
    specularIntensity: 1,
    depthWrite: false,
  })

  const all = [metal, metalBrushed, liquid, tube, label, hole, glassLite]
  return {
    metal,
    metalBrushed,
    liquid,
    tube,
    label,
    hole,
    glassLite,
    dispose() {
      all.forEach((m) => m.dispose())
      labelMap.dispose()
    },
  }
}
