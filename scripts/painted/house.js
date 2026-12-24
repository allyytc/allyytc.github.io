// Tiling light-value paintings for the cottage: roof tiles, floorboards, plaster and hewn timber. Colour comes from the palette in the shader.
{
const grey = (v, a = 1) => { const g = Math.round(P.clamp(v) * 255); return `rgba(${g},${g},${g},${a})` }
// Overlapping clay tiles, hand cut: every course a little uneven, lit along its lower lip.
window.paintShingles = () => {
  const { make, canvas } = P, S = 1024, r = make(211), [c, x] = canvas(S, S), rows = 14, h = S / rows
  x.fillStyle = grey(.3); x.fillRect(0, 0, S, S)
  // Each course overlaps the one below it, so they are laid bottom to top; the wrapped courses reuse the same tiles.
  const laid = Array.from({ length: rows }, () => Array.from({ length: 16 }, () => ({ v: .4 + (r() - .5) * .32, drop: (r() - .5) * h * .22, lean: (r() - .5) * 5, g: 1.5 + r() * 2.5, rnd: r(), k: r() })))
  for (let j = rows; j >= -1; j--) {
    const n = 16, w = S / n, shift = (((j % 2) + 2) % 2 ? .5 : 0) * w, b = j * h
    laid[(j + rows) % rows].forEach(({ v, drop, lean, g, rnd, k }, i) => {
      for (const a of [i * w + shift, i * w + shift - S]) {
        const path = (e = 0) => { x.beginPath(); x.moveTo(a + g - e, b - h * .3); x.lineTo(a + w - g + e, b - h * .3); x.lineTo(a + w - g + lean + e, b + h * .86 + drop); x.quadraticCurveTo(a + w * .5 + lean, b + h * 1.06 + drop + e, a + g + lean - e, b + h * .86 + drop); x.closePath() }
        x.save(); x.translate(3, 7); x.fillStyle = grey(.1, .62); path(2); x.fill(); x.restore()
        x.fillStyle = grey(v); path(); x.fill(); x.save(); path(); x.clip()
        for (let q = 0; q < 9; q++) { x.strokeStyle = grey(v + (((q * 7 + k * 10) % 5) / 5 - .45) * .3, .5); x.lineWidth = 3 + ((q * 3) % 5) * 1.6; x.beginPath(); const sx = a + w * (q + rnd) / 9; x.moveTo(sx, b - 4); x.lineTo(sx + lean * .6, b + h * (.6 + (q % 3) * .15)); x.stroke() }
        x.fillStyle = grey(.08, .34); x.fillRect(a, b - h * .3, w, h * .42)
        x.strokeStyle = grey(.86, .6); x.lineWidth = 4; x.beginPath(); x.moveTo(a + g + lean + 4, b + h * .83 + drop); x.quadraticCurveTo(a + w * .5 + lean, b + h * 1.02 + drop, a + w - g + lean - 3, b + h * .82 + drop); x.stroke()
        x.restore()
      }
    })
  }
  return c
}
// Wide old boards; grain runs down the picture.
window.paintPlanks = () => {
  const { make, canvas, tiled } = P, S = 1024, r = make(223), [c, x] = canvas(S, S), n = 6, w = S / n
  for (let i = 0; i < n; i++) {
    const X = i * w, v = .45 + (r() - .5) * .16, cut = r() * S
    x.save(); x.beginPath(); x.rect(X, 0, w, S); x.clip(); x.fillStyle = grey(v); x.fillRect(X, 0, w, S)
    for (let part = 0; part < 2; part++) { x.fillStyle = grey(v + (r() - .5) * .16, .7); const y = (cut + part * S / 2) % S; for (const d of [0, -S]) x.fillRect(X, y + d, w, S / 2) }
    for (let q = 0; q < 60; q++) { const a = X + r() * w, b = r() * S, l = 90 + r() * 380, t = v + (r() - .5) * .36, lw = 2 + r() * 11, bend = (r() - .5) * 12; tiled(S * 9, S, a, b, 460, (p, y) => { if (Math.abs(p - a) > 1) return; x.strokeStyle = grey(t, .26); x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); x.moveTo(p, y); x.quadraticCurveTo(p + bend, y + l / 2, p, y + l); x.stroke() }) }
    if (r() < .75) { const a = X + w * (.3 + r() * .4), b = r() * S * .8 + 60; for (let q = 5; q > 0; q--) { x.strokeStyle = grey(.2 + q * .04, .55); x.lineWidth = 3; x.beginPath(); x.ellipse(a, b, q * 5, q * 11, 0, 0, 7); x.stroke() } x.fillStyle = grey(.14, .8); x.beginPath(); x.ellipse(a, b, 5, 9, 0, 0, 7); x.fill() }
    x.restore()
    for (const part of [0, 1]) { const y = (cut + part * S / 2) % S; x.fillStyle = grey(.1, .8); x.fillRect(X, y - 3, w, 6); x.fillStyle = grey(.75, .4); x.fillRect(X, y + 3, w, 4); for (const k of [.2, .8]) { x.fillStyle = grey(.1, .8); x.beginPath(); x.arc(X + w * k, (y + 24) % S, 4.5, 0, 7); x.fill() } }
    x.fillStyle = grey(.07, .92); x.fillRect(X - 3.5, 0, 7, S); x.fillStyle = grey(.8, .3); x.fillRect(X + 4, 0, 4, S)
  }
  return c
}
// Limewash put on with a wide brush.
window.paintPlaster = () => {
  const { make, canvas, tiled } = P, S = 512, r = make(227), [c, x] = canvas(S, S)
  x.fillStyle = grey(.6); x.fillRect(0, 0, S, S)
  for (let i = 0; i < 420; i++) { const X = r() * S, Y = r() * S, w = 40 + r() * 110, h = 12 + r() * 26, a0 = (r() - .5) * 1.5, v = .44 + r() * .34; tiled(S, S, X, Y, 150, (a, b) => { x.save(); x.translate(a, b); x.rotate(a0); x.fillStyle = grey(v, .2); x.beginPath(); x.moveTo(-w / 2, 0); x.quadraticCurveTo(0, -h, w / 2, -h * .2); x.quadraticCurveTo(w * .1, h, -w / 2, 0); x.fill(); x.restore() }) }
  for (let i = 0; i < 26; i++) { const X = r() * S, Y = r() * S, s = 8 + r() * 16; tiled(S, S, X, Y, 40, (a, b) => { x.fillStyle = grey(.36, .16); x.beginPath(); x.ellipse(a, b, s, s * .5, r(), 0, 7); x.fill() }) }
  return c
}
// Adze-cut beam: grain along the picture's height, flat facets and long cracks.
window.paintTimber = () => {
  const { make, canvas, tiled } = P, W = 256, S = 1024, r = make(229), [c, x] = canvas(W, S)
  x.fillStyle = grey(.46); x.fillRect(0, 0, W, S)
  for (let i = 0; i < 130; i++) { const X = r() * W, Y = r() * S, w = 40 + r() * 80, h = 30 + r() * 80, v = .3 + r() * .4; tiled(W, S, X, Y, 130, (a, b) => { x.fillStyle = grey(v, .3); x.beginPath(); x.moveTo(a, b); x.lineTo(a + w, b + h * .15); x.lineTo(a + w * .9, b + h); x.lineTo(a + w * .1, b + h * .8); x.fill() }) }
  for (let i = 0; i < 170; i++) { const X = r() * W, Y = r() * S, l = 80 + r() * 330, v = r() < .6 ? .16 + r() * .2 : .66 + r() * .24, lw = 1.5 + r() * 5, b0 = (r() - .5) * 16; tiled(W, S, X, Y, 420, (a, b) => { x.strokeStyle = grey(v, .3); x.lineCap = 'round'; x.lineWidth = lw; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + b0, b + l / 2, a + b0 * .3, b + l); x.stroke() }) }
  return c
}
}
