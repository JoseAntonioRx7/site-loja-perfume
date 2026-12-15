import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/**
 * Dimensões do frasco (1 unidade ≈ 2 cm). Base do frasco em y = 0, frente voltada para +Z,
 * bocal do pulverizador apontando para +X.
 */
export const DIM = {
  body: { w: 2.4, h: 2.6, d: 1.36, r: 0.16 },
  /** Cavidade do líquido: base de vidro espessa (0.34) e paredes grossas. */
  liquid: { w: 1.98, d: 0.96, r: 0.3, bottom: 0.34, fill: 1.98 },
  collar: { r: 0.27, h: 0.2, flangeR: 0.36, flangeH: 0.05 },
  actuator: { r: 0.21, h: 0.34 },
  cap: { w: 1.36, h: 0.86, d: 0.86, chamfer: 0.2 },
} as const

export const Y = {
  shoulder: DIM.body.h,
  collarTop: DIM.body.h + DIM.collar.h,
  actuatorBase: DIM.body.h + DIM.collar.h + 0.02,
  get actuatorTop() {
    return this.actuatorBase + DIM.actuator.h
  },
  /** Altura do bocal (centro do furo). */
  get nozzle() {
    return this.actuatorBase + DIM.actuator.h * 0.62
  },
  capBase: DIM.body.h + 0.06,
}

/** Posição do bocal em coordenadas do frasco. */
export const NOZZLE = new THREE.Vector3(DIM.actuator.r + 0.005, 0, 0)

export function bodyGeometry(segments: number) {
  const { w, h, d, r } = DIM.body
  const g = new RoundedBoxGeometry(w, h, d, segments, r)
  g.translate(0, h / 2, 0)
  return g
}

/** Líquido: caixa de cantos bem arredondados, como uma cavidade moldada no vidro. */
export function liquidGeometry(segments: number) {
  const { w, d, r, bottom, fill } = DIM.liquid
  const g = new RoundedBoxGeometry(w, fill, d, segments, r)
  g.translate(0, bottom + fill / 2, 0)
  return g
}

/** Retângulo com cantos chanfrados (perfil da tampa lapidada). */
function chamferedRect(w: number, h: number, c: number) {
  const s = new THREE.Shape()
  const x = w / 2
  const y = h / 2
  s.moveTo(-x + c, -y)
  s.lineTo(x - c, -y)
  s.lineTo(x, -y + c)
  s.lineTo(x, y - c)
  s.lineTo(x - c, y)
  s.lineTo(-x + c, y)
  s.lineTo(-x, y - c)
  s.lineTo(-x, -y + c)
  s.closePath()
  return s
}

/** Tampa: bloco lapidado com faces chanfradas, extrudado em profundidade. */
export function capGeometry() {
  const { w, h, d, chamfer } = DIM.cap
  const bevel = 0.035
  const g = new THREE.ExtrudeGeometry(chamferedRect(w - bevel * 2, h - bevel * 2, chamfer), {
    depth: d - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 1,
  })
  g.translate(0, 0, -(d - bevel * 2) / 2)
  g.computeVertexNormals()
  return g
}

/** Tubo de atomização: desce do colar até o fundo com uma leve curva, como em frascos reais. */
export function dipTubeGeometry() {
  const top = DIM.body.h + 0.05
  const bottom = DIM.liquid.bottom + 0.03
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, top, 0),
    new THREE.Vector3(0.0, top - 0.5, 0),
    new THREE.Vector3(0.08, (top + bottom) / 2, 0.02),
    new THREE.Vector3(0.32, bottom + 0.25, 0.05),
    new THREE.Vector3(0.5, bottom, 0.06),
  ])
  return new THREE.TubeGeometry(curve, 64, 0.016, 8, false)
}

/** Atuador com leve arredondamento no topo (perfil por torno). */
export function actuatorGeometry(segments: number) {
  const { r, h } = DIM.actuator
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(r * 0.96, 0),
    new THREE.Vector2(r, 0.02),
    new THREE.Vector2(r, h - 0.05),
    new THREE.Vector2(r - 0.012, h - 0.015),
    new THREE.Vector2(r - 0.04, h),
    new THREE.Vector2(0.001, h),
  ]
  return new THREE.LatheGeometry(pts, segments)
}

/** Colar: anel com aba (flange) e ranhuras finas, também por torno. */
export function collarGeometry(segments: number) {
  const { r, h, flangeR, flangeH } = DIM.collar
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.12, 0),
    new THREE.Vector2(flangeR - 0.01, 0),
    new THREE.Vector2(flangeR, 0.01),
    new THREE.Vector2(flangeR, flangeH - 0.01),
    new THREE.Vector2(flangeR - 0.01, flangeH),
    new THREE.Vector2(r, flangeH),
  ]
  // Ranhuras
  const grooves = 3
  for (let i = 0; i < grooves; i++) {
    const y0 = flangeH + 0.03 + i * 0.035
    pts.push(new THREE.Vector2(r, y0), new THREE.Vector2(r - 0.008, y0 + 0.008), new THREE.Vector2(r, y0 + 0.016))
  }
  pts.push(new THREE.Vector2(r, h - 0.012), new THREE.Vector2(r - 0.012, h), new THREE.Vector2(0.12, h))
  return new THREE.LatheGeometry(pts, segments)
}
