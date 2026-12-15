/**
 * Gera as imagens estáticas a partir do próprio modelo 3D (sem fotos de terceiros):
 *  - quadros do filme para a versão sem WebGL / movimento reduzido  → public/renders/film-0X.webp
 *  - ângulos do frasco (seção "O frasco" e fallback do visualizador) → public/renders/bottle-*.webp
 *  - retrato da fragrância e cartões da coleção                       → public/renders/fragrance.webp, collection-*.webp
 *
 * Uso:
 *   1. npm run dev                (em outro terminal, porta 5175)
 *   2. npm run posters            (usa o Microsoft Edge/Chrome instalado; ou defina BROWSER_CHANNEL)
 */
import { chromium } from 'playwright'
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public/renders')
const BASE = process.env.RENDER_URL ?? 'http://localhost:5175'
const channel = process.env.BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : 'chrome')

/** [arquivo, query, largura, altura] */
const JOBS = [
  ...[0, 1, 2, 3, 4, 5, 6].map((f) => [`film-0${f}`, `render=film&frame=${f}&wait=3500`, 1600, 1000]),
  ...['front', 'three-quarter', 'side', 'top'].map((a) => [`bottle-${a}`, `render=bottle&angle=${a}`, 1600, 900]),
  ['fragrance', 'render=bottle&angle=front', 1200, 1500],
  ...['n01', 'n02', 'n03'].map((v) => [`collection-${v}`, `render=bottle&angle=three-quarter&variant=${v}`, 800, 1000]),
]

const only = process.argv.slice(2)
await mkdir(OUT, { recursive: true })
const browser = await chromium.launch({ channel, args: ['--ignore-gpu-blocklist', '--enable-gpu'] })

for (const [name, query, w, h] of JOBS) {
  if (only.length && !only.some((o) => name.includes(o))) continue
  process.stdout.write(`→ ${name} … `)
  const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'no-preference' })
  page.on('pageerror', (e) => console.error('\n  erro na página:', e.message))
  await page.goto(`${BASE}/?${query}`)
  await page.waitForFunction('window.__renderReady === true', null, { timeout: 120_000 })
  const png = await page.screenshot()
  await sharp(png).webp({ quality: 82, effort: 5 }).toFile(join(OUT, `${name}.webp`))
  await page.close()
  console.log('ok')
}
await browser.close()
