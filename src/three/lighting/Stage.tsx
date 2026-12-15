import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Environment, Lightformer } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'

/**
 * Estúdio virtual: softboxes (Lightformers) num mapa de ambiente local — sem HDR externo.
 * Faixas verticais estreitas desenham o recorte (rim) nas arestas do vidro,
 * uma faixa superior marca o metal e um rebatedor quente aquece o líquido.
 */
export function StudioEnvironment({ intensity = 1 }: { intensity?: number }) {
  return (
    <Environment resolution={256} frames={1} background={false}>
      <color attach="background" args={['#050505']} />
      {/* Recorte esquerdo e direito (faixas altas e finas) */}
      <Lightformer form="rect" intensity={3.2 * intensity} color="#ffffff" scale={[0.35, 9, 1]} position={[-5, 2, -1.5]} target={[0, 1.5, 0]} />
      <Lightformer form="rect" intensity={3.2 * intensity} color="#fff8ee" scale={[0.35, 9, 1]} position={[5, 2, -1.5]} target={[0, 1.5, 0]} />
      <Lightformer form="rect" intensity={2.2 * intensity} color="#ffffff" scale={[0.25, 7, 1]} position={[-4, 2, 3]} target={[0, 1.5, 0]} />
      <Lightformer form="rect" intensity={1.6 * intensity} color="#fff3e0" scale={[0.25, 7, 1]} position={[4.5, 2, 2.5]} target={[0, 1.5, 0]} />
      {/* Chave lateral suave, ligeiramente quente */}
      <Lightformer form="rect" intensity={1.6 * intensity} color="#f6e7cc" scale={[3, 5, 1]} position={[-6, 4, 4]} target={[0, 1.5, 0]} />
      {/* Faixa superior para brilho no metal e na tampa */}
      <Lightformer form="rect" intensity={2 * intensity} color="#ffffff" scale={[6, 0.35, 1]} position={[0, 8, 1]} target={[0, 2, 0]} />
      {/* Rebatedor champagne discreto por baixo */}
      <Lightformer form="rect" intensity={0.45 * intensity} color="#c4aa7a" scale={[6, 2, 1]} position={[0, -4, 3]} target={[0, 1, 0]} />
      {/* Preenchimento frontal muito fraco */}
      <Lightformer form="rect" intensity={0.18 * intensity} color="#ffffff" scale={[10, 6, 1]} position={[0, 2, 9]} target={[0, 1.5, 0]} />
    </Environment>
  )
}

/** Shader do poço de luz no chão (gradiente radial alongado, aditivo). */
const poolMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color('#c9ab78') }, uIntensity: { value: 0.5 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uIntensity; varying vec2 vUv;
      void main(){
        vec2 p = (vUv - 0.5) * vec2(1.0, 1.6);
        float d = length(p);
        float a = exp(-d * d * 9.0);
        gl_FragColor = vec4(uColor * a * uIntensity, 1.0);
      }`,
  })

/** Feixe volumétrico falso: cone aberto com bordas suaves e queda ao longo do comprimento. */
const beamMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color('#d9c29a') }, uIntensity: { value: 0.12 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        vUv = uv;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - w.xyz);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uIntensity;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
        float along = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
        gl_FragColor = vec4(uColor * edge * along * uIntensity, 1.0);
      }`,
  })

/** Fundo: plano distante com brilho quente no alto à esquerda, como luz de estúdio no ciclorama. */
const backdropMaterial = () =>
  new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      uBase: { value: new THREE.Color('#080908') },
      uGlow: { value: new THREE.Color('#3a2e1d') },
      uIntensity: { value: 1 },
    },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uBase; uniform vec3 uGlow; uniform float uIntensity; varying vec2 vUv;
      void main(){
        float g = exp(-pow(distance(vUv, vec2(0.34, 0.78)) * 2.6, 2.0));
        float h = exp(-pow(distance(vUv, vec2(0.55, 0.45)) * 2.2, 2.0)) * 0.35;
        gl_FragColor = vec4(uBase + uGlow * (g + h) * uIntensity, 1.0);
      }`,
  })

/** Camada só de efeitos (feixe, poço de luz, fundo, partículas): fica fora das sombras de contato. */
export const FX_LAYER = 1
const fx = (o: THREE.Object3D | null) => o?.layers.set(FX_LAYER)

export interface StageUniforms {
  pool: { value: number }
  beam: { value: number }
  backdrop: { value: number }
  ambient: THREE.Color
}

export function Stage({ uniforms, beamFrom }: { uniforms: StageUniforms; beamFrom: THREE.Vector3 }) {
  const pool = useMemo(poolMaterial, [])
  const beam = useMemo(beamMaterial, [])
  const backdrop = useMemo(backdropMaterial, [])
  // Fundo sempre de frente para a câmera, atrás do frasco: sem bordas em nenhum ângulo
  const backdropRef = useRef<THREE.Mesh | null>(null)
  const tmp = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera }) => {
    const m = backdropRef.current
    if (!m) return
    tmp.set(0, 1.8, 0).sub(camera.position).normalize().multiplyScalar(16)
    m.position.set(0, 1.8, 0).add(tmp)
    m.quaternion.copy(camera.quaternion)
  })
  const floorFade = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    grad.addColorStop(0, '#fff')
    grad.addColorStop(0.45, '#bbb')
    grad.addColorStop(1, '#000')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(c)
  }, [])
  useEffect(() => () => floorFade.dispose(), [floorFade])
  useEffect(() => {
    // Liga os uniforms ao estado animado (mesma referência → atualização sem re-render)
    pool.uniforms.uIntensity = uniforms.pool
    beam.uniforms.uIntensity = uniforms.beam
    backdrop.uniforms.uIntensity = uniforms.backdrop
    pool.uniforms.uColor.value = uniforms.ambient
    beam.uniforms.uColor.value = uniforms.ambient
    return () => {
      pool.dispose()
      beam.dispose()
      backdrop.dispose()
    }
  }, [pool, beam, backdrop, uniforms])

  // Orientação do cone: da luz até a base do frasco
  const beamTransform = useMemo(() => {
    const target = new THREE.Vector3(0.2, 0.2, 0)
    const dir = target.clone().sub(beamFrom)
    const len = dir.length()
    const mid = beamFrom.clone().add(dir.clone().multiplyScalar(0.5))
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize())
    return { len, mid, q }
  }, [beamFrom])

  return (
    <>
      <mesh
        ref={(o) => {
          fx(o)
          backdropRef.current = o
        }}
        material={backdrop}
        renderOrder={-10}
        frustumCulled={false}
      >
        <planeGeometry args={[110, 60]} />
      </mesh>
      {/* Chão circular que se dissolve no fundo (sem linha de horizonte) */}
      <mesh ref={fx} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
        <circleGeometry args={[13, 96]} />
        <meshStandardMaterial color="#0b0c0b" roughness={0.42} metalness={0.35} envMapIntensity={0.35} transparent alphaMap={floorFade} depthWrite={false} />
      </mesh>
      <mesh ref={fx} rotation={[-Math.PI / 2, 0, 0]} position={[0.3, 0.004, 0.6]} material={pool}>
        <planeGeometry args={[9, 7]} />
      </mesh>
      <mesh ref={fx} position={beamTransform.mid} quaternion={beamTransform.q} material={beam}>
        {/* ConeGeometry: ponta em +Y; com a rotação acima, a ponta fica na luz */}
        <cylinderGeometry args={[0.15, 2.4, beamTransform.len, 48, 1, true]} />
      </mesh>
    </>
  )
}

/**
 * Sombra de contato suave sob o frasco (textura gerada uma vez).
 * Substitui o ContactShadows do drei: custo zero por frame e sem artefatos de captura.
 */
export function ContactBlob({ width = 2.4, depth = 1.36, opacity = 0.85 }: { width?: number; depth?: number; opacity?: number }) {
  const tex = useMemo(() => {
    const W = 256
    const H = 160
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const g = c.getContext('2d')!
    g.filter = 'blur(14px)'
    g.fillStyle = 'rgba(0,0,0,0.55)'
    g.fillRect(W * 0.12, H * 0.12, W * 0.76, H * 0.76)
    g.filter = 'blur(5px)'
    g.fillStyle = 'rgba(0,0,0,0.7)'
    g.fillRect(W * 0.2, H * 0.22, W * 0.6, H * 0.56)
    const t = new THREE.CanvasTexture(c)
    return t
  }, [])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} renderOrder={1}>
      <planeGeometry args={[width * 1.6, depth * 1.9]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}
