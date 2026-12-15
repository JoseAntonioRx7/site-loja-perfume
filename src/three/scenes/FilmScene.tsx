import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerfumeBottle, type BottleDriver } from '../models/PerfumeBottle'
import { SprayParticles, DustField, type SprayDriver } from '../particles/SprayParticles'
import { ContactBlob, FX_LAYER, Stage, StudioEnvironment, type StageUniforms } from '../lighting/Stage'
import type { FilmState } from '../../animations/timelines/filmTimeline'
import type { Quality } from '../materials/materials'
import type { BottleVariantId } from '../models/variants'

/** Luz que "atravessa" a névoa: atrás e acima do jato, para espalhamento frontal. */
const MIST_LIGHT = new THREE.Vector3(5, 6, -6)
const BEAM_FROM = new THREE.Vector3(-4.2, 9.5, 1.5)

interface RigProps {
  state: FilmState
  pointer: React.RefObject<{ x: number; y: number }>
  bottle: BottleDriver
  spray: SprayDriver
  stage: StageUniforms
  dust: { value: number }
  onReady?: () => void
  children: React.ReactNode
}

/** Aplica o estado da timeline à câmera, ao frasco e às luzes, com amortecimento por frame. */
function FilmRig({ state, pointer, bottle, spray, stage, dust, onReady, children }: RigProps) {
  const group = useRef<THREE.Group>(null)
  const key = useRef<THREE.DirectionalLight>(null)
  const { camera, scene } = useThree()
  const cur = useRef<FilmState>({ ...state })
  const target = useRef(new THREE.Vector3())
  const ready = useRef(false)

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05)
    const c = cur.current
    ;(Object.keys(state) as (keyof FilmState)[]).forEach((k) => {
      c[k] = THREE.MathUtils.damp(c[k], state[k], 6, d)
    })
    // Valores mecânicos seguem mais de perto (sincronia fina com o scroll)
    c.spray = THREE.MathUtils.damp(c.spray, state.spray, 10, d)
    const p = pointer.current ?? { x: 0, y: 0 }

    const cam = camera as THREE.PerspectiveCamera
    cam.position.set(c.camX + p.x * 0.12, c.camY - p.y * 0.08, c.camZ)
    target.current.set(c.tgtX, c.tgtY, c.tgtZ)
    cam.lookAt(target.current)
    if (Math.abs(cam.fov - c.fov) > 0.01) {
      cam.fov = c.fov
      cam.updateProjectionMatrix()
    }

    const g = group.current
    if (g) {
      const intro = c.intro
      g.position.set(c.posX, c.posY - (1 - intro) * 0.35, 0)
      g.rotation.set(c.rotX, c.rotY - (1 - intro) * 0.5, c.rotZ)
    }
    const light = c.reveal * (0.25 + 0.75 * c.intro)
    scene.environmentIntensity = light
    scene.environmentRotation.y = c.env
    if (key.current) key.current.intensity = 1.4 * light

    bottle.capLift = c.capLift
    bottle.press = c.press
    spray.spray = c.spray
    // Foco segue o alvo da câmera
    spray.focus = cam.position.distanceTo(target.current)
    stage.pool.value = 0.55 * c.beam * c.intro
    stage.beam.value = 0.1 * c.beam * c.intro
    stage.backdrop.value = (0.5 + 0.5 * c.beam) * c.intro
    dust.value = c.dust * c.intro

    if (!ready.current) {
      ready.current = true
      onReady?.()
    }
    // Prioridade -1: roda antes do buffer de transmissão do vidro (que usa a câmera já posicionada).
  }, -1)

  return (
    <>
      <directionalLight
        ref={key}
        position={[-4, 8, 3]}
        intensity={1}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={5}
        shadow-camera-bottom={-1}
        shadow-bias={-0.0003}
      />
      <group ref={group}>{children}</group>
    </>
  )
}

export interface FilmSceneProps {
  state: FilmState
  quality: Quality
  active: boolean
  variant?: BottleVariantId
  pointer: React.RefObject<{ x: number; y: number }>
  onReady?: () => void
}

/** Canvas do filme (carregado sob demanda). */
export default function FilmScene({ state, quality, active, variant = 'n01', pointer, onReady }: FilmSceneProps) {
  const high = quality === 'high'
  const bottle = useRef<BottleDriver>({ capLift: 0, press: 0 })
  const spray = useRef<SprayDriver>({ spray: 0, focus: 6 })
  const dust = useMemo(() => ({ value: 0 }), [])
  const stage = useMemo<StageUniforms>(
    () => ({ pool: { value: 0 }, beam: { value: 0 }, backdrop: { value: 0 }, ambient: new THREE.Color('#c9ab78') }),
    [],
  )

  return (
    <Canvas
      className="film__canvas"
      frameloop={active ? 'always' : 'never'}
      dpr={high ? [1, 1.75] : [1, 1.25]}
      shadows={high}
      camera={{ fov: 30, near: 0.1, far: 80, position: [0, 2, 12.5] }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false }}
      onCreated={({ gl, camera }) => {
        camera.layers.enable(FX_LAYER)
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
      aria-hidden="true"
    >
      <color attach="background" args={['#080908']} />
      <fog attach="fog" args={['#080908', 16, 34]} />
      <StudioEnvironment />
      <Stage uniforms={stage} beamFrom={BEAM_FROM} />
      <DustField quality={quality} lightPos={BEAM_FROM} opacity={dust} />
      <FilmRig state={state} pointer={pointer} bottle={bottle.current} spray={spray.current} stage={stage} dust={dust} onReady={onReady}>
        <PerfumeBottle
          variant={variant}
          quality={quality}
          driver={bottle.current}
          glass={high ? 'transmission' : 'physical'}
          castShadow={high}
          nozzleSlot={<SprayParticles driver={spray.current} quality={quality} lightPos={MIST_LIGHT} />}
        />
        <ContactBlob />
      </FilmRig>
    </Canvas>
  )
}
