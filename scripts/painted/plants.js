// Leaves, grass and bark are painted as light values (black = deep shade, white = sunlit); the scene's shaders turn values into palette colours.
const grey = (v, a = 1) => { const g = Math.round(P.clamp(v) * 255); return `rgba(${g},${g},${g},${a})` }
window.paintLeafClumps = () => {
  const { make, canvas, leaf, bleed } = P, S = 1024, half = S / 2, [c, x] = canvas(S, S)
  for (let k = 0; k < 4; k++) {
    const r = make(101 + k * 37), [t, q] = canvas(half, half), m = half / 2, long = [30, 24, 36, 21][k], fat = [.36, .46, .3, .5][k]
    // Each clump is a handful of overlapping leaf bunches, never a disc.
    const bunches = Array.from({ length: 9 + k }, (_, i) => { const a = i * 2.4 + r(), d = Math.sqrt(r()) * m * .56; return [m + Math.cos(a) * d, m + Math.sin(a) * d * .88, m * (.2 + r() * .16)] }).sort((a, b) => b[1] - a[1])
    const paint = (count, spread, lo, hi, lift) => { for (const [bx, by, br] of bunches) for (let i = 0; i < count; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * br * spread, X = bx + Math.cos(a) * d, Y = by + Math.sin(a) * d - br * lift
      q.fillStyle = grey(lo + r() * (hi - lo) + (m - Y) / half * .3)
      leaf(q, X, Y, long * (.6 + r() * .6), long * fat * (.7 + r() * .5), a * .55 + (r() - .5) * 1.7 + Math.PI * .16)
    } }
    paint(46, 1.55, .1, .24, -.1); paint(34, 1.2, .26, .4, .08); paint(20, .88, .46, .62, .3); paint(9, .62, .72, .92, .5)
    // Loose leaves around the silhouette.
    for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = m * (.72 + r() * .16); q.fillStyle = grey(.18 + r() * .5); leaf(q, m + Math.cos(a) * d, m + Math.sin(a) * d * .92, long * (.45 + r() * .4), long * fat * .7, a + (r() - .5)) }
    x.drawImage(t, (k % 2) * half, Math.floor(k / 2) * half)
  }
  bleed(x, S, S, [52, 52, 52]); return c
}
window.paintBark = () => {
  const { make, canvas, tiled, rgb, css, fbm } = P, W = 512, H = 1024, r = make(5), [c, x] = canvas(W, H)
  x.fillStyle = grey(.42); x.fillRect(0, 0, W, H)
  // Broad vertical planes first, then ridges, cracks and lit flecks.
  for (let i = 0; i < 130; i++) { const X = r() * W, Y = r() * H, w = 14 + r() * 46, h = 120 + r() * 320, v = .26 + r() * .4; tiled(W, H, X, Y, 460, (a, b) => { x.fillStyle = grey(v, .4); x.beginPath(); x.moveTo(a, b); x.bezierCurveTo(a + w, b + h * .2, a + w * .7, b + h * .8, a + w * .2, b + h); x.bezierCurveTo(a - w * .5, b + h * .7, a - w * .4, b + h * .3, a, b); x.fill() }) }
  for (let i = 0; i < 420; i++) { const X = r() * W, Y = r() * H, h = 40 + r() * 190, bend = (r() - .5) * 26, dark = r() < .55, w = 1.5 + r() * (dark ? 6 : 5); tiled(W, H, X, Y, 240, (a, b) => { x.strokeStyle = grey(dark ? .06 + r() * .16 : .62 + r() * .3, dark ? .75 : .5); x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + bend, b + h / 2, a + bend * .2, b + h); x.stroke() }) }
  // Torn plates of bark that catch the light, each with a dark lower edge.
  for (let i = 0; i < 260; i++) { const X = r() * W, Y = r() * H, w = 7 + r() * 24, h = 18 + r() * 74, v = .56 + r() * .4, j = [r(), r(), r(), r()]; tiled(W, H, X, Y, 110, (a, b) => { const plate = (dx, dy) => { x.beginPath(); x.moveTo(a + dx + w * j[0] * .4, b + dy); x.lineTo(a + dx + w, b + dy + h * j[1] * .3); x.lineTo(a + dx + w * (.7 + j[2] * .3), b + dy + h * .85); x.lineTo(a + dx + w * .3, b + dy + h); x.lineTo(a + dx, b + dy + h * (.3 + j[3] * .3)); x.fill() }; x.fillStyle = grey(.1, .45); plate(2.5, 3); x.fillStyle = grey(v, .5); plate(0, 0) }) }
  return c
}
window.paintGrass = () => {
  const { make, canvas, bleed } = P, W = 1024, H = 256, [c, x] = canvas(W, H)
  for (let k = 0; k < 4; k++) {
    const r = make(301 + k * 11), [t, q] = canvas(W / 4, H), w = W / 4
    const blades = [30, 22, 36, 16][k], tall = [.8, .97, .56, .92][k]
    for (let i = 0; i < blades; i++) {
      const f = i / blades, X = w * (.2 + r() * .6), lean = (X / w - .5) * w * .85 + (r() - .5) * w * .3, h = H * tall * (.45 + r() * .55) * (1 - Math.abs(X / w - .5) * .5), b = 3.6 + r() * 4.6
      const g = q.createLinearGradient(0, H, 0, H - h); const base = .2 + f * .16; g.addColorStop(0, grey(base)); g.addColorStop(.55, grey(base + .22 + r() * .1)); g.addColorStop(1, grey(.62 + r() * .36))
      q.fillStyle = g; q.beginPath(); q.moveTo(X - b, H + 2); q.quadraticCurveTo(X - b * .4 + lean * .15, H - h * .6, Math.min(w - 3, Math.max(3, X + lean)), H - h); q.quadraticCurveTo(X + b + lean * .25, H - h * .5, X + b, H + 2); q.fill()
    }
    x.drawImage(t, k * w, 0)
  }
  bleed(x, W, H, [96, 96, 96]); return c
}
// Colour atlas, 4 x 2 cells: white daisies, blue forget-me-nots, buttercups, white bells / pink, seed heads, clover, fern.
window.paintFlowers = pal => {
  const { make, canvas, rgb, mix, css, leaf, bleed } = P, C = 256, [c, x] = canvas(C * 4, C * 2)
  const stems = (q, r, n, reach, tone, head) => { const heads = []; for (let i = 0; i < n; i++) { const X = C * (.5 + (i / Math.max(1, n - 1) - .5) * .42 + (r() - .5) * .08), ex = C * (.5 + (i / Math.max(1, n - 1) - .5) * reach + (r() - .5) * .06), ey = C * (.14 + r() * .4); q.strokeStyle = tone; q.lineWidth = 2.6; q.beginPath(); q.moveTo(X, C); q.quadraticCurveTo(X, C * .62, ex, ey); q.stroke(); q.fillStyle = tone; leaf(q, X, C * (.8 + r() * .12), 38, 6, -Math.PI / 2 + (r() - .5) * 2.2); heads.push([ex, ey]) } heads.sort((a, b) => a[1] - b[1]).forEach(p => head(q, r, ...p)) }
  const bloom = (petals, size, light, shade, eye, wide = .5) => (q, r, X, Y) => {
    const spin = r() * 6, squash = .62 + r() * .34, s = size * (.8 + r() * .35)
    q.save(); q.translate(X, Y); q.rotate((r() - .5) * .7); q.scale(1, squash)
    for (const pass of [0, 1]) for (let i = 0; i < petals; i++) { const a = spin + i / petals * 6.283; q.save(); q.rotate(a); q.fillStyle = css(pass ? mix(rgb(light), rgb(shade), r() * .4) : rgb(shade)); q.beginPath(); q.ellipse(s * .56 + (pass ? 0 : 1.5), pass ? -1 : 2, s * .5, s * wide * .5, 0, 0, 7); q.fill(); q.restore() }
    q.fillStyle = css(rgb(eye)); q.beginPath(); q.arc(0, 0, s * .23, 0, 7); q.fill(); q.fillStyle = css(rgb(pal.gold)); q.beginPath(); q.arc(-s * .05, -s * .06, s * .12, 0, 7); q.fill(); q.restore()
  }
  const green = css(rgb(pal.leafMid)), dark = css(rgb(pal.leafDeep))
  const cells = [
    q => stems(q, make(3), 5, .78, green, bloom(9, 25, pal.flowerWhite, '#c9d6d4', pal.goldDeep, .38)),
    q => { const r = make(9); stems(q, r, 6, .8, dark, (q2, r2, X, Y) => { for (let i = 0; i < 4; i++) bloom(5, 17, pal.flowerBlue, pal.flowerBlueDeep, pal.goldDeep, .78)(q2, r2, Math.min(C - 22, Math.max(22, X + (r2() - .5) * 46)), Math.max(24, Y + (r2() - .5) * 40)) }) },
    q => stems(q, make(15), 6, .76, green, bloom(5, 19, pal.gold, pal.goldDeep, pal.goldDeep, .8)),
    q => stems(q, make(21), 5, .7, dark, (q2, r, X, Y) => { for (let i = 0; i < 6; i++) { q2.fillStyle = css(mix(rgb(pal.flowerWhite), rgb(pal.cloudShade), r() * .5)); q2.beginPath(); q2.ellipse(X + (r() - .5) * 26, Y + i * 8, 7, 9, 0, 0, 7); q2.fill() } }),
    q => stems(q, make(27), 5, .74, green, bloom(6, 21, pal.flowerPink, '#c4777d', pal.goldDeep, .62)),
    q => stems(q, make(33), 4, .6, green, (q2, r, X, Y) => { for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 21; q2.fillStyle = css(mix(rgb(pal.flowerWhite), rgb(pal.cloudMid), r() * .6), .8); q2.beginPath(); q2.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d, 2.6, 0, 7); q2.fill() } }),
    q => { const r = make(39); for (let i = 0; i < 24; i++) { const X = C * (.14 + r() * .72), Y = C * (.5 + r() * .34), s = 12 + r() * 10; q.strokeStyle = dark; q.lineWidth = 2; q.beginPath(); q.moveTo(C * .5 + (X - C * .5) * .5, C); q.lineTo(X, Y); q.stroke(); for (let p = 0; p < 3; p++) { q.fillStyle = css(mix(rgb(pal.leafMid), rgb(pal.leafLight), r())); q.beginPath(); q.arc(X + Math.cos(p * 2.1 - 1.57) * s * .55, Y + Math.sin(p * 2.1 - 1.57) * s * .5, s * .52, 0, 7); q.fill() } } },
    q => { const r = make(45); for (let f = 0; f < 7; f++) { const a = -Math.PI / 2 + (f - 3) * .36, L = C * (.68 + r() * .24); for (let k = 0; k < 17; k++) { const t = k / 17, bend = (f - 3) * t * t * .22, X = C * .5 + Math.cos(a + bend) * L * t, Y = C - 2 + Math.sin(a + bend) * L * t, s = 34 * Math.sin(Math.PI * Math.min(1, t * .82 + .16)); for (const side of [-1, 1]) { q.fillStyle = css(mix(rgb(pal.leafDeep), rgb(side > 0 ? pal.leaf : pal.leafLight), t * .7 + r() * .2)); leaf(q, X, Y, s, s * .24, a + bend + side * 1.12) } } } },
  ]
  cells.forEach((draw, i) => { const [t, q] = canvas(C, C); draw(q); x.drawImage(t, (i % 4) * C, Math.floor(i / 4) * C) })
  bleed(x, C * 4, C * 2, rgb(pal.leafMid)); return c
}
// Tiling meadow: short overlapping grass strokes as light values.
window.paintMeadow = () => {
  const { make, canvas, tiled, noise } = P, S = 1024, r = make(61), [c, x] = canvas(S, S)
  x.fillStyle = grey(.46); x.fillRect(0, 0, S, S)
  for (let i = 0; i < 1500; i++) { const X = r() * S, Y = r() * S, w = 26 + r() * 80, h = 8 + r() * 22, v = .3 + noise(X / 128, Y / 128, 4, 8) * .34; tiled(S, S, X, Y, 100, (a, b) => { x.fillStyle = grey(v, .34); x.beginPath(); x.ellipse(a, b, w / 2, h / 2, (r() - .5) * .3, 0, 7); x.fill() }) }
  for (let i = 0; i < 9000; i++) { const X = r() * S, Y = r() * S, h = 9 + r() * 22, l = (r() - .5) * 12, v = .24 + noise(X / 128, Y / 128, 4, 8) * .42 + (r() - .5) * .34; tiled(S, S, X, Y, 34, (a, b) => { x.fillStyle = grey(v, .62); x.beginPath(); x.moveTo(a - 2, b); x.quadraticCurveTo(a, b - h * .6, a + l, b - h); x.quadraticCurveTo(a + 2.6, b - h * .5, a + 2.4, b); x.fill() }) }
  return c
}
// Tiling trodden earth with dabs of dust, pebbles and leaf litter.
window.paintEarth = () => {
  const { make, canvas, tiled, fbm } = P, S = 512, r = make(71), [c, x] = canvas(S, S)
  x.fillStyle = grey(.5); x.fillRect(0, 0, S, S)
  for (let i = 0; i < 900; i++) { const X = r() * S, Y = r() * S, w = 20 + r() * 90, h = 5 + r() * 18, v = .32 + r() * .4; tiled(S, S, X, Y, 110, (a, b) => { x.fillStyle = grey(v, .28); x.beginPath(); x.ellipse(a, b, w / 2, h / 2, (r() - .5) * .4, 0, 7); x.fill() }) }
  for (let i = 0; i < 170; i++) { const X = r() * S, Y = r() * S, s = 2 + r() * 7; tiled(S, S, X, Y, 12, (a, b) => { x.fillStyle = grey(.2, .5); x.beginPath(); x.ellipse(a + 1, b + s * .4, s, s * .6, 0, 0, 7); x.fill(); x.fillStyle = grey(.66 + r() * .3, .9); x.beginPath(); x.ellipse(a, b, s, s * .62, 0, 0, 7); x.fill() }) }
  return c
}
// Stone: chiselled planes of light value.
window.paintStone = () => {
  const { make, canvas, tiled } = P, S = 512, r = make(83), [c, x] = canvas(S, S)
  x.fillStyle = grey(.5); x.fillRect(0, 0, S, S)
  for (let i = 0; i < 620; i++) { const X = r() * S, Y = r() * S, w = 20 + r() * 80, h = 10 + r() * 34, a0 = -.5 + (r() - .5) * .8, v = .26 + r() * .5; tiled(S, S, X, Y, 100, (a, b) => { x.save(); x.translate(a, b); x.rotate(a0); x.fillStyle = grey(v, .34); x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h * .2); x.lineTo(w * .8, h); x.lineTo(w * .1, h * .8); x.fill(); x.restore() }) }
  for (let i = 0; i < 60; i++) { const X = r() * S, Y = r() * S; tiled(S, S, X, Y, 90, (a, b) => { x.strokeStyle = grey(.1, .5); x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 20 + r() * 26, b + 14 + r() * 10); x.lineTo(a + 40 + r() * 34, b + 18 + r() * 30); x.stroke() }) }
  return c
}
