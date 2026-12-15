import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { PerfumeBottle } from '../models/PerfumeBottle'
import { ContactBlob, FX_LAYER, Stage, StudioEnvironment, type StageUniforms } from '../lighting/Stage'
import type { Quality } from '../materials/materials'
import { BOTTLE_VARIANTS, type BottleVariantId } from '../models/variants'
import type { BottleAngle } from '../../data/fragrance'

/** Posições de câmera por ângulo (alvo comum no centro do frasco). */
const ANGLES: Record<BottleAngle, { pos: [number, number, number]; target: [number, number, number] }> = {
  front: { pos: [0, 2.0, 10], target: [0, 1.8, 0] },
  'three-quarter': { pos: [-6.2, 3.2, 7.6], target: [0, 1.8, 0] },
  side: { pos: [9.6, 2.2, 0.6], target: [0, 1.8, 0] },
  top: { pos: [1.8, 8.6, 6.6], target: [0, 2.4, 0] },
}

const BEAM_FROM = new THREE.Vector3(-4.2, 9.5, 1.5)

/** Leva a câmera suavemente ao ângulo escolhido, sem impedir que o usuário arraste depois. */
function AngleRig({ angle, controls }: { angle: BottleAngle; controls: React.RefObject<OrbitControlsImpl | null> }) {
  const { camera } = useThree()
  const goal = useRef({ pos: new THREE.Vector3(...ANGLES[angle].pos), target: new THREE.Vector3(...ANGLES[angle].target) })
  const moving = useRef(true)
  useEffect(() => {
    goal.current.pos.set(...ANGLES[angle].pos)
    goal.current.target.set(...ANGLES[angle].target)
    moving.current = true
  }, [angle])
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const stop = () => (moving.current = false)
    c.addEventListener('start', stop)
    return () => c.removeEventListener('start', stop)
  }, [controls])
  useFrame((_, dt) => {
    const c = controls.current
    if (!moving.current || !c) return
    const k = 1 - Math.exp(-4 * Math.min(dt, 0.05))
    camera.position.lerp(goal.current.pos, k)
    c.target.lerp(goal.current.target, k)
    c.update()
    if (camera.position.distanceTo(goal.current.pos) < 0.01) moving.current = false
  })
  return null
}

export interface ViewerSceneProps {
  variant: BottleVariantId
  angle: BottleAngle
  quality: Quality
  active?: boolean
  interactive?: boolean
  /** Modo de captura: renderiza com preserveDrawingBuffer para screenshots. */
  capture?: boolean
}

export default function ViewerScene({ variant, angle, quality, active = true, interactive = true, capture = false }: ViewerSceneProps) {
  const high = quality === 'high'
  const controls = useRef<OrbitControlsImpl | null>(null)
  const stage = useMemo<StageUniforms>(
    () => ({ pool: { value: 0.5 }, beam: { value: 0.07 }, backdrop: { value: 0.9 }, ambient: new THREE.Color(BOTTLE_VARIANTS[variant].ambient) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  useEffect(() => {
    stage.ambient.set(BOTTLE_VARIANTS[variant].ambient)
  }, [variant, stage])
  const a = ANGLES[angle]

  return (
    <Canvas
      className="viewer__canvas"
      frameloop={active ? 'always' : 'never'}
      dpr={high ? [1, 1.75] : [1, 1.25]}
      shadows={high}
      camera={{ fov: 30, near: 0.1, far: 80, position: a.pos }}
      gl={{ antialias: true, alpha: false, preserveDrawingBuffer: capture }}
      onCreated={({ gl, camera }) => {
        camera.layers.enable(FX_LAYER)
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
      aria-hidden="true"
    >
      <color attach="background" args={['#080908']} />
      <fog attach="fog" args={['#080908', 13, 26]} />
      <StudioEnvironment />
      <Stage uniforms={stage} beamFrom={BEAM_FROM} />
      <directionalLight position={[-4, 8, 3]} intensity={1.3} color="#fff1dc" castShadow={high} shadow-mapSize={[1024, 1024]} />
      <group rotation={[0, -0.18, 0]}>
        <PerfumeBottle variant={variant} quality={quality} glass={high ? 'transmission' : 'physical'} castShadow={high} />
        <ContactBlob />
      </group>
      <OrbitControls
        ref={controls}
        enabled={interactive}
        enablePan={false}
        enableZoom={interactive}
        minDistance={4.5}
        maxDistance={14}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 2 - 0.04}
        target={a.target}
        enableDamping
        dampingFactor={0.08}
      />
      <AngleRig angle={angle} controls={controls} />
    </Canvas>
  )
}
