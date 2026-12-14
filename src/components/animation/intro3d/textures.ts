/**
 * Tekstur prosedural (dibuat di kanvas, tanpa unduhan) untuk adegan meja belajar.
 * Dapat diganti dengan foto/tekstur hasil desain kapan saja: cukup ganti sumber
 * `map` di scene.ts.
 */

/** Noise nilai sederhana + fbm, deterministik (seed tetap). */
function makeNoise(seed = 7) {
  const size = 256
  const perm = new Uint8Array(size * 2)
  let s = seed
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  const values = new Float32Array(size)
  for (let i = 0; i < size; i++) {
    values[i] = rand()
    perm[i] = i
  }
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[perm[i], perm[j]] = [perm[j], perm[i]]
  }
  for (let i = 0; i < size; i++) perm[size + i] = perm[i]
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const noise2 = (x: number, y: number) => {
    const xi = Math.floor(x) & 255
    const yi = Math.floor(y) & 255
    const xf = x - Math.floor(x)
    const yf = y - Math.floor(y)
    const v = (a: number, b: number) => values[perm[perm[a] + b]]
    const u = smooth(xf)
    return lerp(
      lerp(v(xi, yi), v(xi + 1, yi), u),
      lerp(v(xi, yi + 1), v(xi + 1, yi + 1), u),
      smooth(yf),
    )
  }
  const fbm = (x: number, y: number, oct = 4) => {
    let a = 0.5
    let f = 1
    let sum = 0
    for (let i = 0; i < oct; i++) {
      sum += a * noise2(x * f, y * f)
      a *= 0.5
      f *= 2
    }
    return sum
  }
  return { fbm, rand }
}

/** Kayu meja tua: serat memanjang, cincin gelap, goresan, dan bekas tinta. */
export function woodCanvas(size: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(size, size)
  const { fbm, rand } = makeNoise(11)
  const k = 1024 / size
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x * k) / 1024
      const ny = (y * k) / 1024
      const warp = fbm(nx * 3, ny * 18) * 2.2
      const grain =
        Math.sin((ny * 26 + warp * 1.6) * Math.PI) * 0.5 + (fbm(nx * 1.5, ny * 60, 3) - 0.5)
      const fine = fbm(nx * 40, ny * 260, 3)
      let t = 0.5 + 0.12 * grain + 0.3 * (fine - 0.5)
      t *= 0.85 + 0.3 * fbm(nx * 2, ny * 2, 3) // keausan tidak merata
      const i = (y * size + x) * 4
      img.data[i] = Math.min(255, 70 * t + 18)
      img.data[i + 1] = Math.min(255, 44 * t + 10)
      img.data[i + 2] = Math.min(255, 26 * t + 6)
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  // Goresan halus akibat bertahun-tahun dipakai
  ctx.globalCompositeOperation = 'screen'
  for (let n = 0; n < 140; n++) {
    ctx.strokeStyle = `rgba(200,160,120,${0.03 + rand() * 0.06})`
    ctx.lineWidth = 0.6 + rand() * 1.2
    ctx.beginPath()
    const x0 = rand() * size
    const y0 = rand() * size
    ctx.moveTo(x0, y0)
    ctx.lineTo(x0 + (rand() - 0.5) * size * 0.25, y0 + (rand() - 0.5) * size * 0.04)
    ctx.stroke()
  }
  // Bekas tinta & lingkaran gelas
  ctx.globalCompositeOperation = 'multiply'
  for (let n = 0; n < 5; n++) {
    const r = size * (0.008 + rand() * 0.02)
    ctx.fillStyle = `rgba(10,18,40,${0.35 + rand() * 0.3})`
    ctx.beginPath()
    ctx.arc(rand() * size, rand() * size, r, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let n = 0; n < 3; n++) {
    ctx.strokeStyle = 'rgba(30,15,5,0.35)'
    ctx.lineWidth = size * 0.004
    ctx.beginPath()
    ctx.arc(rand() * size, rand() * size, size * (0.035 + rand() * 0.02), 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.globalCompositeOperation = 'source-over'
  return c
}

/** Kertas tua (dasar halaman tulisan / kitab): bintik, vinyet, garis pembantu. */
export function paperCanvas(
  w: number,
  h: number,
  opts: { ruled?: boolean; seed?: number; image?: CanvasImageSource | null } = {},
): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  const { fbm, rand } = makeNoise(opts.seed ?? 3)
  if (opts.image) {
    // Foto kertas (tekstur hasil Figma AI) bila tersedia.
    ctx.drawImage(opts.image, 0, 0, w, h)
    if (opts.ruled) drawRuled(ctx, w, h)
    return c
  }
  const img = ctx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n = fbm((x / w) * 6, (y / h) * 6, 4)
      const fiber = fbm((x / w) * 80, (y / h) * 80, 2)
      const dx = x / w - 0.5
      const dy = y / h - 0.5
      const vig = 1 - (dx * dx + dy * dy) * 0.55
      const t = (0.9 + 0.08 * n + 0.04 * (fiber - 0.5)) * vig
      const i = (y * w + x) * 4
      img.data[i] = Math.min(255, 240 * t)
      img.data[i + 1] = Math.min(255, 228 * t)
      img.data[i + 2] = Math.min(255, 200 * t)
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  // Noda usia
  for (let n = 0; n < 6; n++) {
    const sx = rand() * w
    const sy = rand() * h
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, w * (0.05 + rand() * 0.1))
    g.addColorStop(0, 'rgba(150,110,50,0.10)')
    g.addColorStop(1, 'rgba(150,110,50,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }
  if (opts.ruled) drawRuled(ctx, w, h)
  return c
}

function drawRuled(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.strokeStyle = 'rgba(160,120,40,0.3)'
  ctx.lineWidth = Math.max(1, h / 900)
  const gap = h / 13
  for (let y = gap * 1.4; y < h - gap * 0.4; y += gap) {
    ctx.beginPath()
    ctx.moveTo(w * 0.04, y)
    ctx.lineTo(w * 0.96, y)
    ctx.stroke()
  }
}

/** Halaman kitab tua: kertas + baris-baris teks Arab samar (dari teks resmi Madras). */
export function kitabPageCanvas(
  w: number,
  h: number,
  font: string,
  seed: number,
  filler: string[],
  image?: CanvasImageSource | null,
): HTMLCanvasElement {
  const c = paperCanvas(w, h, { seed, image })
  const ctx = c.getContext('2d')!
  ctx.fillStyle = 'rgba(40,25,10,0.55)'
  ctx.direction = 'rtl'
  ctx.textAlign = 'right'
  const size = Math.round(h / 24)
  ctx.font = `${size}px ${font}`
  let i = seed
  for (let y = h * 0.1; y < h * 0.92; y += size * 1.65) {
    const text = `${filler[i++ % filler.length]} ${filler[i++ % filler.length]} ${filler[i++ % filler.length]}`
    ctx.save()
    ctx.beginPath()
    ctx.rect(w * 0.1, 0, w * 0.8, h)
    ctx.clip()
    ctx.fillText(text, w * 0.9, y)
    ctx.restore()
  }
  return c
}

/** Sampul kulit tua. */
export function leatherCanvas(
  size: number,
  base: [number, number, number],
  seed: number,
): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const { fbm } = makeNoise(seed)
  const img = ctx.createImageData(size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm((x / size) * 9, (y / size) * 9, 5)
      const wear = fbm((x / size) * 3, (y / size) * 3, 3)
      const t = 0.75 + 0.35 * n + 0.25 * (wear > 0.6 ? wear - 0.6 : 0)
      const i = (y * size + x) * 4
      img.data[i] = Math.min(255, base[0] * t)
      img.data[i + 1] = Math.min(255, base[1] * t)
      img.data[i + 2] = Math.min(255, base[2] * t)
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return c
}

/** Dinding dengan rak kitab tua (latar, samar karena jauh & gelap). */
export function shelfCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  const { rand } = makeNoise(41)
  const wall = ctx.createLinearGradient(0, 0, 0, h)
  wall.addColorStop(0, '#0d1520')
  wall.addColorStop(1, '#1a1410')
  ctx.fillStyle = wall
  ctx.fillRect(0, 0, w, h)
  const shelves = 4
  const shelfH = h / shelves
  const spines = [
    '#4a1f18',
    '#2a3a4f',
    '#5a4523',
    '#3b2a1c',
    '#1f3a2e',
    '#6b2c1f',
    '#2e2a3d',
    '#7a5a2a',
  ]
  for (let s = 0; s < shelves; s++) {
    const y0 = s * shelfH
    let x = w * 0.04
    while (x < w * 0.96) {
      const bw = w * (0.012 + rand() * 0.02)
      const bh = shelfH * (0.62 + rand() * 0.28)
      ctx.fillStyle = spines[Math.floor(rand() * spines.length)]
      ctx.fillRect(x, y0 + shelfH - bh - shelfH * 0.08, bw, bh)
      // pita emas pada punggung kitab
      ctx.fillStyle = 'rgba(190,150,70,0.35)'
      ctx.fillRect(
        x + bw * 0.15,
        y0 + shelfH - bh * 0.75 - shelfH * 0.08,
        bw * 0.7,
        Math.max(1, h * 0.003),
      )
      x += bw + (rand() < 0.08 ? w * 0.03 : w * 0.002)
    }
    ctx.fillStyle = '#2b1c10'
    ctx.fillRect(0, y0 + shelfH - shelfH * 0.08, w, shelfH * 0.08)
  }
  // cahaya lampu jatuh di dinding
  const glow = ctx.createRadialGradient(w * 0.72, h * 0.75, 0, w * 0.72, h * 0.75, w * 0.45)
  glow.addColorStop(0, 'rgba(255,190,110,0.22)')
  glow.addColorStop(1, 'rgba(255,190,110,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  return c
}
