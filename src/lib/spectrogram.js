// Draws a speech-like spectrogram on a canvas: words, gliding harmonics, formants,
// fricative bursts and stop clicks. With `text`, the words are drawn over it in `textColor`.
// The same seed always draws the same picture.

const MAPS = {
  ember: ['#0D0B09', '#2A170A', '#7A3E0C', '#E0A526', '#FFE9A8', '#FFFBEA'],
  pale: ['#FDFDFB', '#FAF6EA', '#F3E9CC', '#EAD69C', '#E3C56F', '#DDB84F'],
}

function random(seed) {
  let a = [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// 256 RGB steps between the map's colors
function colorTable(name) {
  const stops = MAPS[name].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))
  const table = new Uint8ClampedArray(768)
  for (let i = 0; i < 256; i++) {
    const p = (i / 255) * (stops.length - 1)
    const a = Math.min(stops.length - 2, Math.floor(p))
    for (let c = 0; c < 3; c++) table[i * 3 + c] = stops[a][c] + (stops[a + 1][c] - stops[a][c]) * (p - a)
  }
  return table
}

// One entry per pixel column: v voiced level, s fricative level, c click level, f pitch, F formants
function speech(width, r) {
  const unit = Math.max(26, width / 26)
  const cols = []
  while (cols.length < width) {
    const syllables = 1 + Math.floor(r() * 3)
    for (let s = 0; s < syllables; s++) {
      if (r() < 0.5) {
        const len = unit * (0.2 + r() * 0.35)
        for (let i = 0; i < len; i++) cols.push({ v: 0, s: (0.4 + r() * 0.15) * Math.sin((Math.PI * i) / len), f: 0 })
      } else {
        cols.push({ v: 0, s: 0, c: 0.75 }, { v: 0, s: 0, c: 0.4 })
      }
      const len = unit * (0.6 + r() * 1.1)
      const pitch = 0.021 + r() * 0.012
      const glide = (r() - 0.5) * 0.012
      const from = [0.06 + r() * 0.08, 0.17 + r() * 0.17, 0.4 + r() * 0.08]
      const to = [0.06 + r() * 0.08, 0.17 + r() * 0.17, 0.4 + r() * 0.08]
      const amp = 0.7 + r() * 0.35
      for (let i = 0; i < len; i++) {
        const k = i / len
        cols.push({
          v: amp * Math.pow(Math.sin(Math.PI * Math.min(1, k * 0.9 + 0.08)), 0.6),
          s: 0,
          f: pitch + glide * Math.sin(k * 2.6) + Math.sin(i * 0.1) * 0.00012,
          F: from.map((a, q) => a + (to[q] - a) * (k * k * (3 - 2 * k))),
        })
      }
    }
    const gap = unit * (0.25 + r() * 0.9)
    for (let i = 0; i < gap; i++) cols.push({ v: 0, s: 0 })
  }
  return cols
}

const CENTER = 0.52 // where the text sits, as a share of the height

// Draws the text over the picture. `dpr` is screen pixels per CSS pixel. Returns where the text ends.
function drawText(x, W, H, lines, color, dpr) {
  x.fillStyle = color
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  const font = (px) => `700 ${px}px "Bodoni Moda", serif`
  let size = (H * 0.72) / lines.length
  x.font = font(size)
  const widest = Math.max(...lines.map((t) => x.measureText(t).width))
  size = Math.min(size, (size * W * 0.9) / widest)
  x.font = font(size)
  const half = (lines.length - 1) / 2
  // A thin outline thickens Bodoni's hairlines, which otherwise sink into the signal
  x.strokeStyle = color
  x.lineJoin = 'round'
  x.lineWidth = Math.max(1.5 * dpr, size * 0.008)
  lines.forEach((t, i) => {
    const y = H * CENTER + (i - half) * size * 0.92
    x.fillText(t, W / 2, y)
    x.strokeText(t, W / 2, y)
  })
  return CENTER + ((half * 0.92 + 0.36) * size) / H
}

// Returns how far down the text ends, from 0 to 1, or null without text.
export function drawSpectrogram(canvas, { map, seed, floor = 0.1, gain = 1, top = 1, text, textColor }) {
  const box = canvas.getBoundingClientRect()
  if (!box.width || !box.height) return null
  const r = random(seed)
  const scale = text ? Math.min(1, 1800 / box.width, 1400 / box.height) : 1
  const W = text ? Math.round(box.width * scale) : Math.round(Math.min(1600, box.width))
  const H = text ? Math.round(box.height * scale) : Math.round(Math.min(700, box.height))
  // With text, the signal is drawn on its own canvas and scaled up under full-resolution letters
  const signal = text ? document.createElement('canvas') : canvas
  signal.width = W
  signal.height = H
  const x = signal.getContext('2d')
  const cols = speech(W, r)
  const image = x.createImageData(W, H)
  const colors = colorTable(map)

  for (let i = 0; i < W; i++) {
    const p = cols[i]
    for (let j = 0; j < H; j++) {
      const y = ((H - j) / H) * top
      const at = (j * W + i) * 4
      let v = floor * (0.35 + r() * 0.75) * (1.25 - y * 0.6)
      if (p.v) {
        let e = 0.2 * Math.exp(-y * 4)
        const widths = [0.035, 0.05, 0.055]
        const levels = [1, 0.8, 0.5]
        for (let q = 0; q < 3; q++) e += levels[q] * Math.exp(-(((y - p.F[q]) / widths[q]) ** 2))
        const harmonic = Math.pow(0.5 + 0.5 * Math.cos((2 * Math.PI * y) / p.f), 3)
        v += p.v * e * (harmonic * 0.85 + 0.08) * gain
      }
      if (p.s) v += p.s * Math.exp(-(((y - 0.72) / 0.24) ** 2)) * (0.4 + r() * 0.9) * gain
      if (p.c) v += p.c * (0.3 + r() * 0.4) * (1 - y * 0.5) * gain
      if (text) v *= 0.7 // dimmed so the words stand out
      const c = Math.max(0, Math.min(255, Math.floor(v * 255))) * 3
      image.data[at] = colors[c]
      image.data[at + 1] = colors[c + 1]
      image.data[at + 2] = colors[c + 2]
      image.data[at + 3] = 255
    }
  }
  x.putImageData(image, 0, 0)
  if (!text) return null

  const dpr = Math.max(1, window.devicePixelRatio || 1)
  canvas.width = Math.round(box.width * dpr)
  canvas.height = Math.round(box.height * dpr)
  const out = canvas.getContext('2d')
  out.drawImage(signal, 0, 0, canvas.width, canvas.height)
  return drawText(out, canvas.width, canvas.height, text, textColor, dpr)
}
