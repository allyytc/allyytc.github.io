// A small drawing kit: smooth shapes, brush-like ink lines and wavy locks of hair, written out as SVG.
export const C = {
  ink: '#33231e', skin: '#f8dcc0', skinShade: '#eebf9c', blush: '#ee9a80', hair: '#38241f', hairMid: '#4d3028', hairLight: '#6b4230', hairGold: '#a8713f', hairDeep: '#241613',
  knit: '#f6ebcd', knitShade: '#dfcba0', denim: '#4c7c93', denimShade: '#33596f', denimLight: '#79a5b3', rust: '#c9674a', rustShade: '#9c432f', leaf: '#7f9f43', leafDeep: '#2f6048', leather: '#a86f42', leatherShade: '#6b4029', gold: '#e2b552', boot: '#80502f', bootShade: '#552f1d', cream: '#fdf6e3', bunny: '#f4e7cc', bunnyShade: '#d9be95',
}
let seed = 7; export const reseed = n => { seed = n }; export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647) }
const f = n => +n.toFixed(1)
/** Smooth curve through points. A point with a third value 1 is a sharp corner. */
export function sample(pts, closed = false, per = 14) {
  const n = pts.length, out = [], at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    let p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2); if (p1[2]) p0 = p1; if (p2[2]) p3 = p2
    for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(d => .5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3))) }
  }
  if (!closed) out.push(at(n - 1).slice(0, 2)); return out
}
const d = (p, close = true) => 'M' + p.map(q => `${f(q[0])} ${f(q[1])}`).join('L') + (close ? 'Z' : '')
export const path = (pts, closed = true) => d(sample(pts, closed), closed)
/** Brush line: thin at the ends, fuller in the middle. */
export function ink(pts, w = 5, o = {}) {
  const s = o.raw ? pts : sample(pts, false, 10), L = [], R = [], n = s.length, a = o.from ?? .25, b = o.to ?? .15
  s.forEach((p, i) => { const q = s[Math.min(n - 1, i + 1)], r = s[Math.max(0, i - 1)]; let x = q[0] - r[0], y = q[1] - r[1]; const l = Math.hypot(x, y) || 1, t = i / (n - 1); const k = w / 2 * (t < .5 ? a + (1 - a) * Math.sin(t * Math.PI) : b + (1 - b) * Math.sin(t * Math.PI)) * (1 + .12 * Math.sin(i * .9 + w)); x = x / l * k; y = y / l * k; L.push([p[0] - y, p[1] + x]); R.push([p[0] + y, p[1] - x]) })
  return `<path d="${d([...L, ...R.reverse()])}" fill="${o.color ?? C.ink}"${o.op ? ` opacity="${o.op}"` : ''}/>`
}
/** Closed outline with a line that swells and thins as it goes round. */
export function outline(pts, w = 5, color = C.ink) {
  const s = sample(pts, true), n = s.length, A = [], B = []
  s.forEach((p, i) => { const q = s[(i + 1) % n], r = s[(i - 1 + n) % n]; let x = q[0] - r[0], y = q[1] - r[1]; const l = Math.hypot(x, y) || 1, k = w / 2 * (.78 + .3 * Math.sin(i / n * 18.8 + p[0] * .01) + .14 * Math.sin(i * .37)); A.push([p[0] - y / l * k, p[1] + x / l * k]); B.push([p[0] + y / l * k, p[1] - x / l * k]) })
  return `<path d="${d(A)}${d(B)}" fill="${color}" fill-rule="evenodd"/>`
}
let ids = 0
/** Flat colour, soft shade shapes kept inside it, then the ink line. */
export function form(pts, fill, { shade = [], light = [], w = 5, shadeColor, lightColor = '#fff6d8', inner = '', op = .55, line = C.ink } = {}) {
  const id = `c${ids++}`, p = path(pts)
  return `<g><clipPath id="${id}"><path d="${p}"/></clipPath><path d="${p}" fill="${fill}"/><g clip-path="url(#${id})">${shade.map(s => `<path d="${path(s)}" fill="${shadeColor}" opacity="${op}"/>`).join('')}${light.map(s => `<path d="${path(s)}" fill="${lightColor}" opacity=".35"/>`).join('')}${inner}</g>${w ? outline(pts, w, line) : ''}</g>`
}
/** One wavy lock: a ribbon that follows `spine`, sways, and comes to a point. */
export function lock(spine, W, { fill = C.hair, wave = 10, turns = 2.2, phase = 0, w = 3.4, line = C.hairDeep, shine = C.hairMid, strands = 2, root = .55, tip = 1 } = {}) {
  const s = sample(spine, false, 16), n = s.length, L = [], R = [], mid = []
  s.forEach((p, i) => {
    const t = i / (n - 1), q = s[Math.min(n - 1, i + 1)], r = s[Math.max(0, i - 1)], l = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, nx = -(q[1] - r[1]) / l, ny = (q[0] - r[0]) / l
    const sway = Math.sin(phase + t * turns * Math.PI * 2) * wave * Math.min(1, t * 1.8), k = W / 2 * (root + (1 - root) * Math.sin(Math.min(1, t * 1.7) * Math.PI / 2)) * Math.pow(Math.max(0, 1 - Math.pow(t, 2.6 * tip)), .8)
    const c = [p[0] + nx * sway, p[1] + ny * sway]; mid.push([c, nx, ny, k]); L.push([c[0] + nx * k, c[1] + ny * k]); R.push([c[0] - nx * k, c[1] - ny * k])
  })
  let g = `<path d="${d([...L, ...R.slice().reverse()])}" fill="${fill}"/>`
  for (let j = 0; j < strands; j++) { const u = (j + 1) / (strands + 1) * 2 - 1 + rnd(-.15, .15), a = Math.floor(n * rnd(.02, .3)), b = Math.floor(n * rnd(.6, .95)); g += ink(mid.slice(a, b).map(([c, x, y, k]) => [c[0] + x * k * u, c[1] + y * k * u]), rnd(2, 4.6), { raw: true, color: j % 2 ? line : shine, op: j % 2 ? .75 : .9, from: 0, to: 0 }) }
  return g + (w ? ink(L, w, { raw: true, color: line, from: .5 }) + ink(R, w, { raw: true, color: line, from: .5 }) : '')
}
export const group = (s, t) => `<g transform="${t}">${s}</g>`
export const dot = (x, y, r, fill, ry = r, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`
/** Page wrapper: a slightly uneven line and a little pigment grain, as on real paper. */
export const sheet = (w, h, body, bg = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>
<filter id="hand" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="a"/><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .32  0 0 0 0 .2  0 0 0 0 .12  .6 .34 0 0 -.44"/><feComposite in2="a" operator="in" result="g"/><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="4" seed="21"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .93  0 0 0 0 .78  0 .42 0 0 -.19"/><feComposite in2="a" operator="in" result="l"/><feMerge><feMergeNode in="a"/><feMergeNode in="l"/><feMergeNode in="g"/></feMerge></filter>
<radialGradient id="blush"><stop offset="0" stop-color="${C.blush}" stop-opacity=".75"/><stop offset=".6" stop-color="${C.blush}" stop-opacity=".4"/><stop offset="1" stop-color="${C.blush}" stop-opacity="0"/></radialGradient></defs>${bg}<g filter="url(#hand)">${body}</g></svg>`
