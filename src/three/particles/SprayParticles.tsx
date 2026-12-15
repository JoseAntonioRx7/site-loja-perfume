import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { dustFragment, dustVertex, sprayFragment, sprayVertex } from './sprayShaders'
import type { Quality } from '../materials/materials'
import { FX_LAYER } from '../lighting/Stage'

const fx = (o: THREE.Object3D | null) => o?.layers.set(FX_LAYER)

/** Gerador pseudoaleatório com semente fixa: o borrifamento é idêntico a cada visita. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const COUNTS: Record<Quality, [jet: number, atom: number, mist: number]> = {
  high: [1600, 11000, 560],
  low: [600, 3800, 220],
}

/** Janela de nascimento e vida (em unidades de `spray`) por camada. */
const LAYERS = [
  { birth: [0.0, 0.55], life: [0.22, 0.38], curve: 1.6 }, // jato
  { birth: [0.02, 0.72], life: [0.55, 1.05], curve: 1.3 }, // atomização
  { birth: [0.08, 0.85], life: [0.85, 1.12], curve: 1.2 }, // névoa
] as const

function buildGeometry(quality: Quality) {
  const counts = COUNTS[quality]
  const total = counts[0] + counts[1] + counts[2]
  const rnd = mulberry32(1701)
  const seed = new Float32Array(total * 4)
  const layer = new Float32Array(total)
  const birth = new Float32Array(total)
  const life = new Float32Array(total)
  const position = new Float32Array(total * 3) // não usado no shader, exigido pelo three.js
  let i = 0
  counts.forEach((n, l) => {
    const cfg = LAYERS[l]
    for (let k = 0; k < n; k++, i++) {
      seed.set([rnd(), rnd(), rnd(), rnd()], i * 4)
      layer[i] = l
      birth[i] = cfg.birth[0] + (cfg.birth[1] - cfg.birth[0]) * Math.pow(rnd(), cfg.curve)
      life[i] = cfg.life[0] + (cfg.life[1] - cfg.life[0]) * rnd()
    }
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(position, 3))
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
  g.setAttribute('aLayer', new THREE.BufferAttribute(layer, 1))
  g.setAttribute('aBirth', new THREE.BufferAttribute(birth, 1))
  g.setAttribute('aLife', new THREE.BufferAttribute(life, 1))
  // As posições reais são calculadas no shader: caixa de culling generosa.
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(3, 0, 0), 8)
  return g
}

export interface SprayDriver {
  /** 0 → 1 emissão; 1 → 2 dissipação. */
  spray: number
  /** Distância de foco da câmera (profundidade de campo). */
  focus: number
}

interface Props {
  driver: SprayDriver
  quality: Quality
  lightPos: THREE.Vector3
}

/** Sistema de partículas ancorado no bocal. */
export function SprayParticles({ driver, quality, lightPos }: Props) {
  const geometry = useMemo(() => buildGeometry(quality), [quality])
  const { size, viewport, camera } = useThree()
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: sprayVertex,
        fragmentShader: sprayFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uSpray: { value: 0 },
          uScale: { value: 800 },
          uMaxSize: { value: 160 },
          uFocus: { value: 5 },
          uAperture: { value: quality === 'high' ? 0.22 : 0.12 },
          uTime: { value: 0 },
          uLightPos: { value: lightPos },
          uColor: { value: new THREE.Color('#fff6ea') },
          uMistColor: { value: new THREE.Color('#f2d9c2') },
          uOpacity: { value: 1 },
        },
      }),
    [quality, lightPos],
  )
  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
  }, [geometry, material])

  useFrame((state) => {
    const u = material.uniforms
    u.uSpray.value = driver.spray
    u.uFocus.value = driver.focus
    u.uTime.value = state.clock.elapsedTime
    const cam = camera as THREE.PerspectiveCamera
    // pixels por unidade de mundo a 1 unidade de distância
    u.uScale.value = (size.height * viewport.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2))
  })

  return <points ref={fx} geometry={geometry} material={material} frustumCulled={false} renderOrder={5} />
}

/** Partículas suspensas no ar ao redor do frasco (atmosfera). */
export function DustField({ quality, lightPos, opacity }: { quality: Quality; lightPos: THREE.Vector3; opacity: { value: number } }) {
  const count = quality === 'high' ? 420 : 160
  const { size, viewport, camera } = useThree()
  const geometry = useMemo(() => {
    const rnd = mulberry32(42)
    const seed = new Float32Array(count * 4)
    for (let i = 0; i < count * 4; i++) seed[i] = rnd()
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12)
    return g
  }, [count])
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: dustVertex,
        fragmentShader: dustFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uScale: { value: 800 },
          uFocus: { value: 9 },
          uAperture: { value: 0.35 },
          uLightPos: { value: lightPos },
          uBox: { value: new THREE.Vector3(14, 7, 8) },
          uColor: { value: new THREE.Color('#e9d9bb') },
          uOpacity: opacity,
        },
      }),
    [lightPos, opacity],
  )
  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
  }, [geometry, material])
  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime
    const cam = camera as THREE.PerspectiveCamera
    material.uniforms.uScale.value = (size.height * viewport.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2))
  })
  return <points ref={fx} geometry={geometry} material={material} position={[1, 3.2, -0.5]} frustumCulled={false} />
}
