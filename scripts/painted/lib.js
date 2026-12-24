// Small painting toolkit that runs inside the browser page opened by paint.mjs. Everything drawn here is original.
window.P = (() => {
  const make = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
  const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295 }
  const noise = (x, y, s = 0, wrap = 0) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy)
    const w = n => wrap ? ((n % wrap) + wrap) % wrap : n
    const a = hash(w(ix), w(iy), s), b = hash(w(ix + 1), w(iy), s), c = hash(w(ix), w(iy + 1), s), d = hash(w(ix + 1), w(iy + 1), s)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
  }
  const fbm = (x, y, s = 0, oct = 4, wrap = 0) => { let v = 0, a = .5, n = 0; for (let i = 0; i < oct; i++) { v += a * noise(x, y, s + i * 17, wrap); n += a; x *= 2; y *= 2; if (wrap) wrap *= 2; a *= .5 } return v / n }
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
  const css = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })] }
  // Pointed leaf, tip along +x.
  const leaf = (x, X, Y, len, wid, ang) => { x.save(); x.translate(X, Y); x.rotate(ang); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * .4, -wid, len, 0); x.quadraticCurveTo(len * .4, wid, 0, 0); x.fill(); x.restore() }
  // Dry-brush stroke: a bundle of bristle lines along a slightly bent path.
  const brush = (x, X, Y, len, wid, ang, color, alpha, r, bristles = 9) => {
    x.save(); x.translate(X, Y); x.rotate(ang); x.lineCap = 'round'
    const bend = (r() - .5) * len * .25
    for (let i = 0; i < bristles; i++) {
      const o = (i / (bristles - 1) - .5) * wid, s = r() * len * .16, e = len - r() * len * .28
      x.strokeStyle = css(color, alpha * (.55 + r() * .45)); x.lineWidth = wid / bristles * (1 + r() * .9)
      x.beginPath(); x.moveTo(s, o); x.quadraticCurveTo(len / 2, o + bend, e, o + (r() - .5) * wid * .15); x.stroke()
    }
    x.restore()
  }
  // Repeat a drawing so it tiles.
  const tiled = (w, h, X, Y, reach, draw) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (X + dx > -reach && X + dx < w + reach && Y + dy > -reach && Y + dy < h + reach) draw(X + dx, Y + dy) }
  // Bleed colour into transparent pixels so mipmaps do not show a dark fringe.
  const bleed = (ctx, w, h, fallback) => {
    const image = ctx.getImageData(0, 0, w, h), d = image.data
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 0) { d[i] = fallback[0]; d[i + 1] = fallback[1]; d[i + 2] = fallback[2]; d[i + 3] = 1 }
    ctx.putImageData(image, 0, 0)
  }
  return { make, noise, fbm, rgb, mix, css, clamp, step, canvas, leaf, brush, tiled, bleed }
})()
