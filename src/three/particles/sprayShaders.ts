/**
 * Shaders do borrifamento. Cada partícula é uma função PURA do progresso `uSpray`
 * (0 → 1 emissão; 1 → 2 dissipação) e de suas sementes aleatórias. Não há simulação
 * acumulada no tempo: o mesmo valor de scroll sempre produz o mesmo quadro, nos dois sentidos.
 *
 * Camadas (aLayer): 0 = jato inicial · 1 = atomização (gotículas) · 2 = névoa.
 * Espaço local: origem no bocal, eixo +X = direção do jato.
 */

export const sprayVertex = /* glsl */ `
attribute vec4 aSeed;
attribute float aLayer;
attribute float aBirth;
attribute float aLife;

uniform float uSpray;
uniform float uScale;      // pixels por unidade a 1 unidade de distância
uniform float uMaxSize;
uniform float uFocus;      // distância de foco (profundidade de campo)
uniform float uAperture;
uniform float uTime;       // apenas para cintilação de brilho (não altera posição)
uniform vec3 uLightPos;    // luz principal em coordenadas de mundo

varying float vAlpha;
varying float vLayer;
varying float vSeed;
varying float vBright;
varying float vCoc;

const float PI = 3.14159265;

void main() {
  float age = (uSpray - aBirth) / aLife;
  float alive = step(0.0, age) * (1.0 - step(1.0, age));
  float a = clamp(age, 0.0, 1.0);

  // Parâmetros por camada
  float isJet = 1.0 - step(0.5, aLayer);
  float isMist = step(1.5, aLayer);
  float isAtom = 1.0 - isJet - isMist;

  float speed = isJet * 2.0 + isAtom * 3.0 + isMist * 3.1;
  float drag  = isJet * 4.5 + isAtom * 3.2 + isMist * 2.0;
  float cone  = isJet * 0.035 + isAtom * 0.2 + isMist * 0.27;

  // Distância percorrida com arrasto (desacelera como gotículas no ar)
  float norm = 1.0 - exp(-drag);
  float dist = speed * (1.0 - exp(-drag * a)) / norm;
  dist *= 0.75 + 0.5 * aSeed.z;

  // Dispersão em cone + difusão crescente da névoa
  float theta = aSeed.x * 2.0 * PI;
  float rr = sqrt(aSeed.y);
  float radial = tan(cone) * dist * rr + isMist * a * a * 0.55 * rr + isAtom * a * 0.22 * rr;
  vec3 p = vec3(dist, cos(theta) * radial, sin(theta) * radial * 1.25);

  // Turbulência determinística (função da idade)
  float s = aSeed.w * 31.0;
  float turb = (isAtom * 0.08 + isMist * 0.3) * a;
  p.y += sin(a * 5.0 + s) * turb;
  p.z += cos(a * 4.0 + s * 1.7) * turb;
  p.x += sin(a * 3.0 + s * 0.6) * turb * 0.5;

  // Gravidade nas gotas, leve ascensão da névoa aquecida pela luz
  p.y -= (isJet * 0.2 + isAtom * 0.16) * a * a;
  p.y += isMist * 0.55 * a * a;

  vec4 world = modelMatrix * vec4(p, 1.0);
  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;

  // Tamanho em unidades de mundo → pixels
  float sizeW = isJet * 0.0055 + isAtom * (0.0045 + 0.0075 * aSeed.z * aSeed.z) + isMist * (0.22 + 0.3 * aSeed.z) * (0.35 + 0.9 * a);
  float depth = max(0.1, -mv.z);
  float px = sizeW * uScale / depth;

  // Profundidade de campo: fora do foco a gota vira um disco maior e mais fraco
  float coc = abs(depth - uFocus) * uAperture;
  px += min(coc, 0.6) * (1.0 - isMist) * 4.0;
  px = clamp(px, 1.2, uMaxSize);
  gl_PointSize = px * alive;

  // Opacidade: nasce rápido, some no fim da vida
  float fadeIn = smoothstep(0.0, isMist > 0.5 ? 0.18 : 0.04, a);
  float fadeOut = 1.0 - smoothstep(isMist > 0.5 ? 0.45 : 0.55, 1.0, a);
  float base = isJet * 0.9 + isAtom * 0.55 + isMist * 0.045;
  float cocFade = 1.0 / (1.0 + coc * coc * 6.0 * (1.0 - isMist));
  float near = mix(1.0, smoothstep(1.2, 4.0, depth), isMist);
  vAlpha = base * fadeIn * fadeOut * cocFade * near * alive;

  // Espalhamento frontal (Henyey-Greenstein): a névoa brilha contra a luz
  vec3 L = normalize(world.xyz - uLightPos);
  vec3 V = normalize(cameraPosition - world.xyz);
  float g = 0.55;
  float c = dot(L, V);
  float hg = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5);
  float hgMax = (1.0 + g) / ((1.0 - g) * (1.0 - g));
  float twinkle = step(0.975, fract(aSeed.w * 7.0)) * (0.5 + 0.5 * sin(uTime * 7.0 + s * 3.0));
  vBright = 0.5 + 1.6 * (hg / hgMax) + twinkle * (1.0 - isMist) * 0.8;

  vLayer = aLayer;
  vSeed = aSeed.w;
  vCoc = clamp(coc, 0.0, 1.0);
}
`

export const sprayFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uMistColor;
uniform float uOpacity;

varying float vAlpha;
varying float vLayer;
varying float vSeed;
varying float vBright;
varying float vCoc;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, amp = 0.5;
  for (int i = 0; i < 4; i++) { v += amp * noise(p); p *= 2.03; amp *= 0.5; }
  return v;
}

void main() {
  if (vAlpha < 0.002) discard;
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float d = dot(p, p);
  if (d > 1.0) discard;

  float alpha;
  vec3 col;
  if (vLayer < 1.5) {
    // Gotícula: núcleo brilhante; desfocada, vira disco suave (bokeh)
    float core = exp(-d * 4.0);
    float disc = smoothstep(1.0, 0.75, d) * 0.55;
    alpha = mix(core, disc, vCoc);
    col = uColor;
  } else {
    // Névoa: mancha irregular com ruído, bordas muito suaves
    float n = fbm(p * 1.7 + vSeed * 23.0);
    float soft = 1.0 - smoothstep(0.0, 1.0, d);
    alpha = soft * soft * (0.35 + 1.1 * n);
    col = uMistColor;
  }
  gl_FragColor = vec4(col * vBright, alpha * vAlpha * uOpacity);
}
`

/** Poeira suspensa no ar: deriva lenta (ambiente), brilha quando cruza o feixe de luz. */
export const dustVertex = /* glsl */ `
attribute vec4 aSeed;
uniform float uTime;
uniform float uScale;
uniform float uFocus;
uniform float uAperture;
uniform vec3 uLightPos;
uniform vec3 uBox;
varying float vAlpha;
varying float vCoc;

void main() {
  vec3 p = (aSeed.xyz - 0.5) * uBox;
  float t = uTime * 0.04 + aSeed.w * 10.0;
  p.x += sin(t * 1.3 + aSeed.y * 6.0) * 0.4;
  // Sobe devagar e reaparece embaixo (ciclo contínuo dentro da caixa)
  p.y = mod(aSeed.y * uBox.y + uTime * 0.03 * (0.3 + aSeed.w), uBox.y) - uBox.y * 0.5;
  p.z += cos(t + aSeed.z * 6.0) * 0.3;
  vec4 world = modelMatrix * vec4(p, 1.0);
  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;
  float depth = max(0.1, -mv.z);
  float coc = abs(depth - uFocus) * uAperture;
  gl_PointSize = clamp((0.012 + 0.012 * aSeed.w) * uScale / depth + coc * 8.0, 1.0, 40.0);
  vec3 L = normalize(world.xyz - uLightPos);
  vec3 V = normalize(cameraPosition - world.xyz);
  float c = max(0.0, dot(L, V));
  vAlpha = (0.15 + 0.85 * pow(c, 6.0)) / (1.0 + coc * coc * 2.0);
  vCoc = clamp(coc, 0.0, 1.0);
}
`

export const dustFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying float vAlpha;
varying float vCoc;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float d = dot(p, p);
  if (d > 1.0) discard;
  float a = mix(exp(-d * 4.0), smoothstep(1.0, 0.7, d) * 0.5, vCoc);
  gl_FragColor = vec4(uColor, a * vAlpha * uOpacity);
}
`
