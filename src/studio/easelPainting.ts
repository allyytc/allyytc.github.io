import { CanvasTexture, SRGBColorSpace } from 'three'

// Original painting for the porch easel, painted procedurally in brushstrokes (no external image):
// sunset over layered mountains, a still lake and spruce woods, with a wildflower meadow in front.
const W = 1024, H = 1536 // the easel quad is 2:3 portrait

type RGB = [number, number, number]
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const css = ([r, g, b]: RGB, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`
/** Piecewise gradient through colour stops at positions 0..1. */
const ramp = (stops: [number, string][]) => (t: number): RGB => {
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) { const [p0, c0] = stops[i - 1], [p1, c1] = stops[i]; return mix(hex(c0), hex(c1), (t - p0) / (p1 - p0)) }
  return hex(stops[stops.length - 1][1])
}

export function paintEaselArtwork() {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')!
  let seed = 11; const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const jitter = (c: RGB, amount: number): RGB => [c[0] + (rand() - .5) * amount, c[1] + (rand() - .5) * amount, c[2] + (rand() - .5) * amount]
  const stroke = (x: number, y: number, length: number, angle: number, width: number, color: RGB, alpha = .8) => {
    ctx.strokeStyle = css(color, alpha); ctx.lineWidth = width; ctx.lineCap = 'round'
    const dx = Math.cos(angle) * length / 2, dy = Math.sin(angle) * length / 2, bend = (rand() - .5) * width
    ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.quadraticCurveTo(x + bend, y + bend, x + dx, y + dy); ctx.stroke()
  }
  const horizon = H * .56, shore = H * .62, meadow = H * .79, sun = { x: W * .63, y: H * .5 }

  // Sky: dusky violet overhead warming to gold at the horizon, laid in with horizontal strokes.
  const sky = ramp([[0, '#2f2c5c'], [.35, '#6b4f86'], [.62, '#c9718a'], [.82, '#f39a6b'], [1, '#ffd391']])
  const skyGradient = ctx.createLinearGradient(0, 0, 0, horizon)
  for (const t of [0, .35, .62, .82, 1]) skyGradient.addColorStop(t, css(sky(t)))
  ctx.fillStyle = skyGradient; ctx.fillRect(0, 0, W, horizon + 10)
  for (let i = 0; i < 5200; i++) { const y = rand() * horizon, t = y / horizon; stroke(rand() * W, y, 30 + rand() * 60, (rand() - .5) * .18, 6 + rand() * 9, jitter(sky(Math.min(1, t + (rand() - .5) * .06)), 22), .55) }
  // Sun and its glow.
  const glow = ctx.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, W * .45)
  glow.addColorStop(0, 'rgba(255,236,190,.9)'); glow.addColorStop(.12, 'rgba(255,200,130,.55)'); glow.addColorStop(.5, 'rgba(255,150,110,.16)'); glow.addColorStop(1, 'rgba(255,140,110,0)')
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, horizon + 40)
  for (let i = 0; i < 260; i++) { const a = rand() * Math.PI * 2, r = rand() * W * .055; stroke(sun.x + Math.cos(a) * r, sun.y + Math.sin(a) * r, 10 + rand() * 18, rand() * Math.PI, 6 + rand() * 6, jitter(hex('#fff2cf'), 16), .85) }
  // Clouds: long strokes, lit coral underneath.
  for (const [cx, cy, span] of [[W * .25, H * .17, W * .42], [W * .72, H * .26, W * .36], [W * .4, H * .36, W * .5], [W * .82, H * .41, W * .26]] as const) {
    for (let i = 0; i < 140; i++) {
      const x = cx + (rand() - .5) * span, y = cy + (rand() - .5) * span * .09, under = rand() < .45
      stroke(x, y + (under ? 7 : 0), 40 + rand() * 70, (rand() - .5) * .12, 5 + rand() * 8, jitter(hex(under ? '#ff9f86' : '#a77aa3'), 26), .6)
    }
  }

  // Mountains: two hazy ridges, cooler and lighter with distance.
  const ridge = (base: number, height: number, color: string, light: string, roughness: number) => {
    const points: [number, number][] = []
    for (let x = -20; x <= W + 20; x += 16) {
      const n = Math.sin(x * .006 + base) * .55 + Math.sin(x * .017 + base * 2) * .3 + Math.sin(x * .041) * .15 * roughness
      points.push([x, base - height * (.55 + .45 * n)])
    }
    ctx.fillStyle = css(hex(color)); ctx.beginPath(); ctx.moveTo(-20, shore); points.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(W + 20, shore); ctx.closePath(); ctx.fill()
    for (let i = 0; i < 1500; i++) {
      const [x, top] = points[Math.floor(rand() * points.length)], y = top + rand() * (shore - top)
      const lit = x > sun.x - W * .35 && rand() < .5 ? .35 * (1 - (y - top) / (shore - top)) : 0
      stroke(x + (rand() - .5) * 16, y, 16 + rand() * 26, -.5 + rand() * .3, 5 + rand() * 6, jitter(mix(hex(color), hex(light), lit), 18), .6)
    }
  }
  ridge(horizon - H * .02, H * .14, '#8d6f9c', '#f0a98f', .6)
  ridge(horizon + H * .02, H * .09, '#5c5283', '#d98a8e', 1)

  // Lake: mirrored sky in horizontal strokes, with a broken sun path.
  const water = ramp([[0, '#f2a77a'], [.35, '#b8708c'], [1, '#3b3866']])
  ctx.fillStyle = css(water(.4)); ctx.fillRect(0, shore, W, meadow - shore)
  for (let i = 0; i < 2600; i++) { const y = shore + rand() * (meadow - shore), t = (y - shore) / (meadow - shore); stroke(rand() * W, y, 30 + rand() * 70, (rand() - .5) * .04, 3 + rand() * 5, jitter(water(t), 24), .7) }
  for (let i = 0; i < 220; i++) { const y = shore + rand() * (meadow - shore), spread = 14 + (y - shore) * .35; stroke(sun.x + (rand() - .5) * spread, y, 12 + rand() * 30, 0, 3 + rand() * 4, jitter(hex('#ffe3ad'), 20), .85) }

  // Spruce woods along the shore, rim-lit on the side facing the sun.
  const spruce = (x: number, base: number, height: number, dark: RGB) => {
    const width = height * .34
    ctx.fillStyle = css(dark); ctx.beginPath(); ctx.moveTo(x, base - height)
    for (let k = 1; k <= 6; k++) { const y = base - height + height * k / 6, w = width * k / 6; ctx.lineTo(x + w * 1.1, y); ctx.lineTo(x + w * .45, y - height * .03) }
    for (let k = 6; k >= 1; k--) { const y = base - height + height * k / 6, w = width * k / 6; ctx.lineTo(x - w * .45, y - height * .03); ctx.lineTo(x - w * 1.1, y) }
    ctx.closePath(); ctx.fill()
    ctx.fillRect(x - width * .06, base - height * .04, width * .12, height * .06)
    const side = Math.sign(sun.x - x) || 1
    for (let k = 0; k < Math.min(60, Math.max(8, height * .12)); k++) { const f = .08 + rand() * .92, y = base - height + height * f; stroke(x + side * width * f * (.82 + rand() * .2), y, 5 + Math.min(18, height * .02), side * -.5, Math.min(5, 1.5 + height * .006), jitter(hex('#d9805a'), 24), .4) } // thin rim light on the sunward edge
  }
  for (let i = 0; i < 46; i++) { const x = rand() * W; if (Math.abs(x - sun.x) < W * .14) continue; spruce(x, shore + 6 + rand() * 6, H * (.05 + rand() * .06), jitter(hex('#2b2f45'), 14)) }
  for (let i = 0; i < 18; i++) { const x = (rand() < .5 ? rand() * .3 : .78 + rand() * .22) * W; spruce(x, shore + 14 + rand() * 10, H * (.09 + rand() * .07), jitter(hex('#1f2a36'), 12)) }

  // Meadow: warm greens and ochres, then wildflower dabs.
  const field = ramp([[0, '#556b4f'], [.5, '#6f7a45'], [1, '#3d4a35']])
  ctx.fillStyle = css(field(.5)); ctx.fillRect(0, meadow, W, H - meadow)
  for (let i = 0; i < 5200; i++) {
    const y = meadow + rand() * (H - meadow), t = (y - meadow) / (H - meadow), lit = rand() < .3 ? .35 : 0
    stroke(rand() * W, y, 10 + t * 30 + rand() * 14, -Math.PI / 2 + (rand() - .5) * .9, 2 + t * 5, jitter(mix(field(t), hex('#e3a35f'), lit), 26), .75)
  }
  for (let i = 0; i < 520; i++) { const y = meadow + 20 + rand() * (H - meadow - 30), size = 3 + (y - meadow) / (H - meadow) * 7; ctx.fillStyle = css(jitter(hex(['#f6c6a2', '#fff1d6', '#e88a8a', '#f2b35c'][Math.floor(rand() * 4)]), 20), .9); ctx.beginPath(); ctx.ellipse(rand() * W, y, size, size * .7, rand() * 3, 0, 6.3); ctx.fill() }
  // A tall foreground spruce frames the left edge.
  spruce(W * .1, H + 20, H * .62, hex('#18222c'))

  // Canvas weave and a soft vignette.
  ctx.globalCompositeOperation = 'overlay'
  for (let y = 0; y < H; y += 3) { ctx.fillStyle = `rgba(255,255,255,${.03 + rand() * .03})`; ctx.fillRect(0, y, W, 1) }
  for (let x = 0; x < W; x += 3) { ctx.fillStyle = `rgba(0,0,0,${.03 + rand() * .03})`; ctx.fillRect(x, 0, 1, H) }
  ctx.globalCompositeOperation = 'source-over'
  const vignette = ctx.createRadialGradient(W / 2, H / 2, W * .35, W / 2, H / 2, H * .75)
  vignette.addColorStop(0, 'rgba(20,10,20,0)'); vignette.addColorStop(1, 'rgba(20,10,20,.38)')
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, W, H)

  const texture = new CanvasTexture(canvas)
  texture.flipY = false // matches the easel quad's glTF UVs
  texture.colorSpace = SRGBColorSpace; texture.anisotropy = 4
  return texture
}
