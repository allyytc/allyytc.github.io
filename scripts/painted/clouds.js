// Cumulus built like a painter blocks one in: big forms, puffs on the forms, small puffs on those, then a few flat tones.
window.paintCloud = (pal, { w, h, seed, forms, light = [.62, .62, .48], base = .97, detail = 1 }) => {
  const { make, fbm, noise, rgb, mix, clamp, step, canvas } = P, r = make(seed)
  const depth = new Float32Array(w * h).fill(-1e9), nx = new Float32Array(w * h), ny = new Float32Array(w * h), nz = new Float32Array(w * h), bx = new Float32Array(w * h), by = new Float32Array(w * h), mx = new Float32Array(w * h), my = new Float32Array(w * h)
  const ball = (cx, cy, cz, R, big, mid = [cx, cy, R]) => {
    for (let y = Math.max(0, Math.floor(cy - R)); y < Math.min(h, cy + R); y++) for (let x = Math.max(0, Math.floor(cx - R)); x < Math.min(w, cx + R); x++) {
      const dx = (x - cx) / R, dy = (y - cy) / R, q = 1 - dx * dx - dy * dy
      if (q <= 0) continue
      const dz = Math.sqrt(q), z = cz + dz * R, i = y * w + x
      if (z > depth[i]) { depth[i] = z; nx[i] = dx; ny[i] = -dy; nz[i] = dz; bx[i] = (x - big[0]) / big[2]; by[i] = -(y - big[1]) / big[2]; mx[i] = (x - mid[0]) / mid[2]; my[i] = -(y - mid[1]) / mid[2] }
    }
  }
  const u = Math.min(w, h)
  for (const [fx, fy, fr] of forms) {
    const X = fx * w, Y = fy * h, R = fr * u, big = [X, Y, R]
    ball(X, Y, 0, R, big)
    const kids = Math.round(26 * detail)
    for (let k = 0; k < kids; k++) {
      const a = r() * Math.PI * 2, t = Math.sqrt(r()) * 1.02, s = R * (.22 + r() * .26), kx = X + Math.cos(a) * t * R * .92, ky = Y + Math.sin(a) * t * R * .92 - R * .04, kz = Math.sqrt(Math.max(0, 1 - t * t)) * R * .82
      ball(kx, ky, kz, s, big)
      for (let g = 0; g < 15; g++) {
        const a2 = r() * Math.PI * 2, t2 = Math.sqrt(r()), s2 = s * (.2 + r() * .28)
        const gx = kx + Math.cos(a2) * t2 * s * .95, gy = ky + Math.sin(a2) * t2 * s * .95, gz = kz + Math.sqrt(Math.max(0, 1 - t2 * t2)) * s * .88
        ball(gx, gy, gz, s2, big, [kx, ky, s])
        for (let m = 0; m < 4; m++) { const a3 = r() * 6.283, s3 = s2 * (.25 + r() * .25); ball(gx + Math.cos(a3) * s2 * .92, gy + Math.sin(a3) * s2 * .92, gz + s2 * .3, s3, big, [kx, ky, s]) }
      }
    }
  }
  const tones = [pal.cloudDeep, pal.cloudShade, pal.cloudMid, pal.cloudWarm, pal.cloudLight, pal.cloudGlow].map(rgb)
  tones.splice(1, 0, mix(tones[0], tones[1], .5))
  const L = Math.hypot(...light), lx = light[0] / L, ly = light[1] / L, lz = light[2] / L
  const [c, ctx] = canvas(w, h), image = ctx.createImageData(w, h), d = image.data
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    // Ragged brush edges: look the form up through a small painterly warp.
    const wx = (fbm(x / 26, y / 26, seed, 3) - .5) * u * .022 + (noise(x / 5, y / 5, seed + 3) - .5) * 3.4, wy = (fbm(x / 26 + 40, y / 26, seed + 9, 3) - .5) * u * .022 + (noise(x / 5, y / 5 + 9, seed + 5) - .5) * 3.4
    const sx = Math.round(x + wx), sy = Math.round(y + wy), o = (y * w + x) * 4
    if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue
    const i = sy * w + sx
    if (depth[i] < -1e8) continue
    const form = bx[i] * lx + by[i] * ly, mid = mx[i] * lx + my[i] * ly, puff = nx[i] * lx + ny[i] * ly + nz[i] * lz
    const low = step(.45, 1, y / h) * .34, mass = fbm(x / (u * .2), y / (u * .17), seed + 21, 3) - .5
    let v = .5 + form * .34 + mid * .3 + (puff - .42) * .13 - low + mass * 1.15
    v = .5 + (v - .5) * 1.12
    v = clamp(v)
    const steps = v * (tones.length - 1) + (noise(x / 9, y / 6, seed + 31) - .5) * .34, k = Math.min(tones.length - 2, Math.floor(steps)), f = step(.38, .62, steps - k)
    const col = mix(tones[Math.max(0, k)], tones[Math.max(0, k) + 1], f)
    // The underside melts into the haze in flat, torn strokes.
    const melt = 1 - step(base - .2, base + .02, y / h + (fbm(x / 150, y / 30, seed + 50, 4) - .5) * .13)
    d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255 * melt
  }
  ctx.putImageData(image, 0, 0)
  // One-pixel softening of the cut edge only.
  const [out, octx] = canvas(w, h); octx.filter = 'blur(0.7px)'; octx.drawImage(c, 0, 0)
  return out
}
window.paintWisps = (pal, w, h, seed) => {
  const { make, rgb, css, mix, canvas } = P, r = make(seed), [c, x] = canvas(w, h)
  for (let i = 0; i < 9; i++) {
    const X = w * (.12 + r() * .66), Y = h * (.15 + r() * .7), len = w * (.1 + r() * .22), a = -.06 - r() * .05
    for (let k = 0; k < 26; k++) { const t = r() - .5; x.fillStyle = css(mix(rgb(pal.cloudShade), rgb(pal.cloudGlow), .3 + r() * .7), .85); x.beginPath(); x.ellipse(X + t * len, Y + t * len * a - Math.abs(r()) * h * .035 * (1 - Math.abs(t) * 2), len * (.05 + r() * .09), h * (.006 + r() * .02) * (1.2 - Math.abs(t) * 2), a, 0, 7); x.fill() }
    P.brush(x, X - len * .7, Y + len * .7 * -a, len * 1.5, h * .012, a, rgb(pal.cloudGlow), .8, r, 4)
  }
  return c
}
