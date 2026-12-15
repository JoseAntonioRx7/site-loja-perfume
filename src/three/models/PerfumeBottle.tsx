import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MeshTransmissionMaterial, useFBO } from '@react-three/drei'
import { BOTTLE_VARIANTS, type BottleVariantId } from './variants'
import {
  DIM,
  Y,
  actuatorGeometry,
  bodyGeometry,
  capGeometry,
  collarGeometry,
  dipTubeGeometry,
  liquidGeometry,
} from './geometry'
import { createBottleMaterials, type Quality } from '../materials/materials'

/** Estado mecânico do frasco, lido a cada frame (sem re-render do React). */
export interface BottleDriver {
  /** 0 = tampa fechada, 1 = tampa erguida e afastada, 2 = fora de quadro. */
  capLift: number
  /** 0 = atuador em repouso, 1 = pressionado. */
  press: number
}

/** Partes nomeadas — permitem trocar por malhas de um GLB oficial mantendo as animações. */
export const PART_NAMES = ['body', 'liquid', 'dip-tube', 'ferrule', 'collar', 'actuator', 'nozzle', 'cap', 'label'] as const

interface Props {
  variant: BottleVariantId
  quality?: Quality
  driver?: BottleDriver
  /**
   * 'transmission' = vidro com refração real (buffer compartilhado por corpo e tampa).
   * 'physical' = transmissão nativa, mais leve (vários frascos na mesma cena).
   */
  glass?: 'transmission' | 'physical'
  castShadow?: boolean
  /** Conteúdo ancorado no bocal (ex.: sistema de partículas do borrifamento). */
  nozzleSlot?: ReactNode
}

/** Curso do atuador ao ser pressionado (unidades de cena). */
const PRESS_TRAVEL = 0.075

const smooth = (x: number) => x * x * (3 - 2 * x)
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

export function PerfumeBottle({ variant, quality = 'high', driver, glass = 'transmission', castShadow = true, nozzleSlot }: Props) {
  const v = BOTTLE_VARIANTS[variant]
  const seg = quality === 'high' ? 10 : 5
  const lathe = quality === 'high' ? 96 : 48

  const mats = useMemo(() => createBottleMaterials(v, quality), [v, quality])
  const geo = useMemo(
    () => ({
      body: bodyGeometry(seg),
      liquid: liquidGeometry(seg),
      cap: capGeometry(),
      tube: dipTubeGeometry(),
      actuator: actuatorGeometry(lathe),
      collar: collarGeometry(lathe),
    }),
    [seg, lathe],
  )
  useEffect(
    () => () => {
      mats.dispose()
      Object.values(geo).forEach((g) => g.dispose())
    },
    [mats, geo],
  )

  const capRef = useRef<THREE.Group>(null)
  const actuatorRef = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Mesh>(null)
  const capMeshRef = useRef<THREE.Mesh>(null)
  const labelRef = useRef<THREE.Mesh>(null)

  // Buffer de transmissão compartilhado: a cena é renderizada uma vez sem o vidro
  // e corpo + tampa refratam a mesma imagem.
  const useMTM = glass === 'transmission'
  const fbo = useFBO(quality === 'high' ? 1024 : 512, quality === 'high' ? 1024 : 512, { samples: 0 })

  useFrame((state) => {
    if (driver) {
      const lift = smooth(clamp01(driver.capLift))
      // capLift > 1: a tampa sai de quadro (capítulo do borrifamento)
      const away = smooth(clamp01(driver.capLift - 1))
      const cap = capRef.current
      if (cap) {
        cap.position.set(-0.75 * lift - 1.2 * away, Y.capBase + DIM.cap.h / 2 + lift * 1.25 + away * 3.2, -0.55 * lift - 1.5 * away)
        cap.rotation.set(-0.12 * lift, 0.5 * lift, 0.16 * lift)
      }
      const act = actuatorRef.current
      if (act) act.position.y = Y.actuatorBase - PRESS_TRAVEL * smooth(clamp01(driver.press))
    }
    if (useMTM && bodyRef.current && capMeshRef.current) {
      const { gl, scene, camera } = state
      bodyRef.current.visible = false
      capMeshRef.current.visible = false
      if (labelRef.current) labelRef.current.visible = false
      const prev = gl.getRenderTarget()
      gl.setRenderTarget(fbo)
      gl.clear()
      gl.render(scene, camera)
      gl.setRenderTarget(prev)
      bodyRef.current.visible = true
      capMeshRef.current.visible = true
      if (labelRef.current) labelRef.current.visible = true
    }
  })

  const glassProps = {
    buffer: fbo.texture,
    transmission: 1,
    thickness: 1.1,
    roughness: 0.03,
    ior: 1.52,
    chromaticAberration: 0.02,
    anisotropicBlur: 0.08,
    distortion: 0.02,
    distortionScale: 0.3,
    temporalDistortion: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.5,
    color: v.glassTint,
    attenuationColor: v.glassTint,
    attenuationDistance: 2.5,
    samples: quality === 'high' ? 8 : 4,
  }

  return (
    <group name="perfume-bottle">
      {/* Corpo de vidro espesso */}
      <mesh ref={bodyRef} name="body" geometry={geo.body} castShadow={castShadow} renderOrder={2}>
        {useMTM ? <MeshTransmissionMaterial {...glassProps} /> : <primitive object={mats.glassLite} attach="material" />}
      </mesh>

      {/* Líquido */}
      <mesh name="liquid" geometry={geo.liquid} material={mats.liquid} renderOrder={1} />

      {/* Tubo de atomização e virola interna */}
      <mesh name="dip-tube" geometry={geo.tube} material={mats.tube} />
      <mesh name="ferrule" position={[0, DIM.body.h - 0.12, 0]} material={mats.metalBrushed}>
        <cylinderGeometry args={[0.1, 0.12, 0.24, 32]} />
      </mesh>

      {/* Rótulo frontal */}
      <mesh ref={labelRef} name="label" position={[0, 1.32, DIM.body.d / 2 + 0.003]} material={mats.label}>
        <planeGeometry args={[1.3, 1.3 * 0.42]} />
      </mesh>

      {/* Colar metálico */}
      <mesh name="collar" geometry={geo.collar} position={[0, Y.shoulder, 0]} material={mats.metal} castShadow={castShadow} />

      {/* Atuador (pressionável) com bocal voltado para +X */}
      <group ref={actuatorRef} name="actuator" position={[0, Y.actuatorBase, 0]}>
        <mesh geometry={geo.actuator} material={mats.metal} castShadow={castShadow} />
        <mesh name="nozzle" position={[DIM.actuator.r - 0.004, DIM.actuator.h * 0.62, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.hole}>
          <cylinderGeometry args={[0.028, 0.028, 0.012, 24]} />
        </mesh>
        <mesh position={[DIM.actuator.r - 0.002, DIM.actuator.h * 0.62, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.metalBrushed}>
          <torusGeometry args={[0.04, 0.008, 8, 32]} />
        </mesh>
      </group>

      {/* Âncora do bocal na posição PRESSIONADA: a emissão só acontece com o atuador abaixado */}
      <group name="nozzle-anchor" position={[DIM.actuator.r + 0.006, Y.nozzle - PRESS_TRAVEL, 0]}>
        {nozzleSlot}
      </group>

      {/* Tampa lapidada */}
      <group ref={capRef} name="cap" position={[0, Y.capBase + DIM.cap.h / 2, 0]}>
        <mesh ref={capMeshRef} geometry={geo.cap} castShadow={castShadow} renderOrder={3}>
          {useMTM ? (
            <MeshTransmissionMaterial {...glassProps} thickness={0.6} chromaticAberration={0.02} envMapIntensity={2.4} />
          ) : (
            <primitive object={mats.glassLite} attach="material" />
          )}
        </mesh>
      </group>
    </group>
  )
}
