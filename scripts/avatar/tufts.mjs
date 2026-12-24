// The tufts: small house sprites, drawn by hand like Ally. Each is a bundle of something that grows, on two twig legs, with two eyes and nothing else.
// node scripts/avatar/tufts.mjs          writes the parts the rooms use (public/painted/tufts.webp + tufts.json)
// node scripts/avatar/tufts.mjs <folder>  also draws a sheet to look at
import { ink, group, dot, reseed, rnd, path, form } from './ink.mjs'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'

const LINE = '#33241a', EYE = '#241512', TWIG = '#5b4030'
const COATS = {
  guide: { line: '#34421f', tones: ['#5f7c38', '#76943f', '#8dab4e', '#a6bf60', '#c2d17c'] },     // spring leaves
  gardener: { line: '#7a3f3a', tones: ['#c67a72', '#d8938a', '#e6aca1', '#f1c5b8', '#f9dccf'] },   // petals
  cleaner: { line: '#8d7a5c', tones: ['#cdbf9f', '#ddd0b2', '#eadfc6', '#f5edda', '#fffaf0'] },    // dandelion down
  tender: { line: '#5a2c17', tones: ['#9c4a24', '#b75f2b', '#cf7a35', '#e09a48', '#efbb67'] },     // autumn oak
}
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')
const tone = (c, t) => { const x = Math.max(0, Math.min(.999, t)) * (c.tones.length - 1), i = Math.floor(x); return mix(c.tones[i], c.tones[i + 1], x - i) }

// One flake of each coat, drawn pointing down from (0,0), about 60 long.
const flakes = {
  guide: (c, t) => form([[0, -8, 1], [17, 10], [16, 34], [0, 60, 1], [-16, 34], [-17, 10]], tone(c, t), { w: 3, line: c.line, shadeColor: tone(c, t - .35), op: .7, shade: [[[0, -10], [22, -10], [22, 66], [0, 66]]] }) + ink([[0, 4], [1, 28], [0, 48]], 2, { color: c.line, op: .5, from: .4, to: 0 }),
  gardener: (c, t) => form([[0, -8, 1], [22, 8], [27, 34], [15, 56], [2, 50], [-14, 56], [-27, 34], [-22, 8]], tone(c, t), { w: 3, line: c.line, shadeColor: tone(c, t - .3), op: .6, shade: [[[-30, -10], [30, -10], [22, 14], [0, 20], [-22, 14]]] }) + [-8, 0, 8].map(x => ink([[x * .3, 6], [x * .8, 20], [x, 32]], 1.6, { color: c.line, op: .35, from: .4, to: 0 })).join(''),
  tender: (c, t) => form([[0, -8, 1], [12, 6], [24, 8], [18, 20], [27, 30], [17, 38], [14, 52], [0, 62, 1], [-14, 52], [-17, 38], [-27, 30], [-18, 20], [-24, 8], [-12, 6]], tone(c, t), { w: 3, line: c.line, shadeColor: tone(c, t - .35), op: .65, shade: [[[0, -10], [30, -10], [30, 66], [0, 66]]] }) + ink([[0, 2], [1, 28], [0, 52]], 2, { color: c.line, op: .55, from: .4, to: 0 }) + ink([[0, 24], [9, 28]], 1.6, { color: c.line, op: .4 }) + ink([[0, 30], [-9, 34]], 1.6, { color: c.line, op: .4 }),
}
/** The bundle itself, about 300 wide round (0,0): flakes laid like feathers, lowest first. */
export function coat(kind) {
  reseed({ guide: 41, gardener: 77, cleaner: 13, tender: 59 }[kind]); const c = COATS[kind]; let s = ''
  if (kind === 'cleaner') { // down: a soft ball, then hundreds of fine hairs with a feathery tip
    s += `<path d="${path([[-118, 0], [-96, -78], [0, -118], [96, -78], [120, 4], [92, 84], [0, 112], [-94, 82]])}" fill="${tone(c, .35)}"/>`
    const hairs = []
    for (let i = 0; i < 620; i++) { const a = rnd(0, Math.PI * 2), r = Math.sqrt(rnd(.0, 1)) * 112; hairs.push([a, r]) }
    hairs.sort((p, q) => q[1] - p[1])
    for (const [a, r] of hairs) { const x = Math.cos(a) * r, y = Math.sin(a) * r * .96, L = 30 + rnd(0, 16), b = a + rnd(-.45, .45), X = x + Math.cos(b) * L, Y = y + Math.sin(b) * L, t = .62 - y / 260 - x / 700 + rnd(-.22, .22); s += ink([[x, y], [(x + X) / 2 + rnd(-4, 4), (y + Y) / 2 + rnd(-4, 4)], [X, Y]], rnd(5, 9), { color: tone(c, t), from: .8, to: 0 }); if (r > 92 && rnd() < .6) s += ink([[x + Math.cos(b) * L * .3, y + Math.sin(b) * L * .3], [X + Math.cos(b) * 3, Y + Math.sin(b) * 3]], 2.2, { color: c.line, op: .75, from: .5, to: 0 }) }
    return s
  }
  s += `<path d="${path([[-108, 6], [-92, -78], [0, -112], [92, -78], [108, 6], [84, 78], [0, 100], [-84, 78]])}" fill="${c.tones[0]}"/>`
  const rows = [[92, 9, 86], [66, 11, 108], [36, 11, 118], [6, 11, 116], [-24, 10, 106], [-52, 8, 88], [-78, 6, 62], [-98, 4, 32]]
  rows.forEach(([y, n, half], j) => {
    const order = Array.from({ length: n }, (_, i) => i / (n - 1) * 2 - 1).sort((a, b) => Math.abs(b) - Math.abs(a))
    for (const u of order) { const x = Math.sin(u * 1.35) / Math.sin(1.35) * half + rnd(-7, 7) + (j % 2 ? 6 : -6) * (1 - Math.abs(u)), lift = -(Math.abs(u) ** 3) * (26 + j * 5), rot = -u * (52 + j * 7) + rnd(-9, 9), t = .24 + j * .075 - u * .12 + rnd(-.13, .13); s += group(flakes[kind](c, t), `translate(${x.toFixed(1)} ${(y - 34 + lift * -.3).toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(1.02 - Math.abs(u) * .14).toFixed(2)})`) }
  })
  return s
}
const leaf = (m, fill, line, L = 1) => group(form([[0, 0, 1], [15, -14], [19, -36], [0, -66, 1], [-17, -36], [-13, -12]], fill, { w: 3, line, shadeColor: mix(fill, '#27401f', .35), op: .5, shade: [[[0, 4], [24, 4], [24, -70], [0, -70]]] }) + ink([[0, -4], [1, -30], [0, -54]], 2, { color: line, op: .5 }), `${m} scale(${L})`)
/** What grows on its head. (0,0) is where it is rooted; up is negative. */
export function crest(kind) {
  const c = COATS[kind]
  if (kind === 'guide') return ink([[0, 14], [-6, -34], [6, -78], [42, -98], [66, -82]], 10, { color: '#4d6128', from: 1, to: .7 }) + ink([[-3, 10], [-7, -34], [4, -74], [38, -93]], 3.4, { color: '#a5bd5c', from: .6, to: .3 }) + leaf('translate(-5 -26) rotate(-62)', '#8dab4e', c.line, .86) + leaf('translate(-1 -48) rotate(48)', '#a6bf60', c.line, .62)
    + group(form([[0, -8], [23, 6], [27, 34], [15, 56], [0, 64, 1], [-15, 56], [-27, 34], [-23, 6]], '#ffe79a', { w: 3, line: '#8a6420', shadeColor: '#f3bb4e', op: .75, shade: [[[-34, 40], [0, 30], [34, 40], [34, 70], [-34, 70]]] }) + `<ellipse cx="-5" cy="26" rx="9" ry="13" fill="#fffbe6"/>` + [-1, 0, 1].map(k => form([[k * 13 - 9, -6, 1], [k * 14 - 11, 10], [k * 17, 28, 1], [k * 14 + 11, 10], [k * 13 + 9, -6, 1]], '#7d9a40', { w: 2.6, line: c.line })).join(''), 'translate(68 -78) rotate(8)')
  if (kind === 'gardener') return ink([[0, 14], [4, -22], [-4, -48]], 9, { color: '#5b7434', from: 1, to: .8 }) + leaf('translate(2 -8) rotate(66)', '#93ad55', '#34421f', .72) + group([0, 1, 2, 3, 4].map(i => group(form([[0, 0], [17, -12], [20, -34], [0, -46], [-20, -34], [-17, -12]], '#fdf1e2', { w: 3, line: '#8a5a4a', shadeColor: '#f0c6b4', op: .8, shade: [[[-16, 2], [16, 2], [8, -18], [-8, -18]]] }), `rotate(${i * 72 + 8})`)).join('') + dot(0, 0, 14, '#8a5a24') + dot(0, 0, 11.4, '#eeb84a') + dot(-3, -3, 4, '#fbe08a'), 'translate(-6 -62) scale(.94)')
  if (kind === 'cleaner') { reseed(5); let s = ink([[0, 14], [5, -30], [-2, -64]], 7, { color: '#8a9360', from: 1, to: .8 }); const cy = -112; for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 24 + 26 * Math.sqrt(i / 46), x = -2 + Math.cos(a) * r, y = cy + Math.sin(a) * r; s += ink([[-2, cy], [x, y]], 1.8, { color: '#a8977a', op: .8, from: .8, to: .6 }); for (const d of [-.7, -.25, .25, .7]) s += ink([[x, y], [x + Math.cos(a + d) * 11, y + Math.sin(a + d) * 11]], 2.1, { color: i % 3 ? '#fffaf0' : '#c9b893', from: .9, to: .2 }) } return s + dot(-2, cy, 7, '#a07c45') }
  // an acorn cap, worn like a beret
  let s = ink([[6, -62], [2, -84], [16, -100]], 11, { color: LINE, from: .9, to: .9 }) + ink([[6, -62], [3, -84], [15, -98]], 6, { color: '#8a5a34', from: .9, to: .9 })
  s += form([[-74, 6], [-66, -28], [-34, -56], [4, -66], [42, -56], [70, -28], [78, 6], [40, 16], [0, 19], [-40, 16]], '#9a6838', { w: 3.4, line: c.line, shadeColor: '#6f4524', op: .75, shade: [[[-80, -6], [0, 6], [80, -8], [80, 30], [-80, 30]], [[40, -70], [90, -70], [90, 20], [52, 10]]] })
  for (let j = 0; j < 4; j++) for (let i = 0; i < 8 - j; i++) { const u = (i + .5) / (8 - j) * 2 - 1, w = [66, 58, 42, 22][j]; s += ink([[u * w - 6, -2 - j * 16 + u * u * 4], [u * w, 4 - j * 16 + u * u * 4], [u * w + 6, -2 - j * 16 + u * u * 4]], 2.6, { color: c.line, op: .7, from: .4, to: .4 }) }
  return s
}
export const eyes = shut => shut ? [-1, 1].map(k => ink([[k * 39 - 16, 2], [k * 39, 12], [k * 39 + 16, 2]], 6.4, { color: EYE, from: .6, to: .6 })).join('') : dot(-41, 0, 13.5, EYE, 23) + dot(41, 0, 13.5, EYE, 23)
/** Twig leg, hanging from (0,0); twig arm, reaching down from (0,0). */
export const leg = () => ink([[0, -14], [2, 16], [0, 40]], 10.5, { color: LINE, from: 1, to: .9 }) + ink([[0, 40], [10, 45], [24, 43]], 10, { color: LINE, from: 1, to: .5 }) + ink([[0, 40], [-9, 46], [-14, 45]], 8, { color: LINE, from: .9, to: .4 }) + ink([[-1, -12], [0, 16], [-1, 38]], 4.4, { color: '#8a6a4c', from: .9, to: .6 })
export const arm = () => ink([[0, -6], [6, 28], [0, 62]], 9, { color: LINE, from: .9, to: .8 }) + ink([[0, 60], [-9, 76]], 6, { color: LINE, from: .9, to: .4 }) + ink([[0, 60], [3, 80]], 6, { color: LINE, from: .9, to: .4 }) + ink([[0, 60], [13, 72]], 6, { color: LINE, from: .9, to: .4 }) + ink([[-1, -4], [4, 28], [-1, 56]], 3.6, { color: '#8a6a4c', from: .9, to: .5 })
export const tools = {
  broom: () => ink([[0, -150], [2, 0], [0, 96]], 12, { color: LINE, from: .9, to: .9 }) + ink([[-1, -148], [1, 0], [-1, 94]], 6.4, { color: '#c99a5c', from: .9, to: .9 }) + form([[-14, 88], [14, 88], [24, 118], [40, 176], [14, 170], [2, 180], [-14, 171], [-40, 177], [-24, 118]], '#e0b260', { w: 3.4, line: LINE, shadeColor: '#b27f34', op: .7, shade: [[[4, 80], [50, 80], [50, 190], [10, 190]]] }) + [-16, -5, 6, 17].map(x => ink([[x * .7, 122], [x * 1.4, 164]], 2.4, { color: LINE, op: .55 })).join('') + ink([[-19, 106], [0, 111], [19, 106]], 7, { color: '#b0432e', from: .9, to: .9 }),
  can: () => ink([[-34, -20], [-66, -34], [-70, 12], [-36, 22]], 8, { color: LINE, from: .8, to: .8 }) + form([[36, 8], [70, -20], [96, -50], [106, -42], [80, -2], [40, 32]], '#c77a4c', { w: 3.4, line: LINE, shadeColor: '#96502e', shade: [[[40, 20], [100, -40], [110, -30], [50, 44]]] }) + form([[-38, -30], [38, -30], [46, 40], [30, 48], [-30, 48], [-46, 40]], '#d68b58', { w: 3.6, line: LINE, shadeColor: '#a45a34', shade: [[[8, -40], [60, -40], [60, 60], [16, 60]]] }) + ink([[-34, -16], [0, -10], [36, -16]], 2.6, { color: LINE, op: .5 }) + form([[88, -62], [112, -38], [104, -32], [82, -54]], '#e6a878', { w: 3, line: LINE }),
  duster: () => ink([[0, 70], [1, 0]], 11, { color: LINE, from: .9, to: .9 }) + ink([[0, 68], [0, 0]], 5.6, { color: '#c99a5c', from: .9, to: .9 }) + [-54, 54, -34, 34, -14, 14, 0].map((r, i) => group(form([[0, 4, 1], [16, -24], [17, -60], [0, -92, 1], [-17, -60], [-16, -24]], ['#6f9fb3', '#6f9fb3', '#8ab6c4', '#8ab6c4', '#a9cdd4', '#a9cdd4', '#cfe4e2'][i], { w: 3, line: '#33505c' }), `rotate(${r})`)).join(''),
}
/** A whole tuft, for sheets: feet at y=0, looking toward `turn` (-1..1). */
export function tuft(kind, { turn = 0, shut = false, arms = [18, -18], lean = 0, squash = 1, tool = '', back = false } = {}) {
  const top = group(crest(kind), `translate(${-turn * 14} ${kind === 'tender' ? -98 : -112}) rotate(${turn * 5})`), limb = (k, a) => group(arm(), `translate(${k * 122} 22) rotate(${a})${k > 0 ? ' scale(-1 1)' : ''}`)
  return group(leg(), 'translate(-40 -46)') + group(leg(), 'translate(40 -46) scale(-1 1)') + group((kind === 'tender' ? '' : top) + limb(-1, arms[0]) + (tool ? '' : limb(1, arms[1])) + coat(kind) + (kind === 'tender' ? top : '') + (tool ? group(tools[tool](), 'translate(146 0)') + limb(1, arms[1]) : '') + (back ? '' : group(eyes(shut), `translate(${turn * 56} 2) scale(${1 - Math.abs(turn) * .25} 1)`)), `translate(0 -134) rotate(${lean}) scale(${1 / Math.sqrt(squash)} ${squash})`)
}
const page = (w, h, body, bg = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><filter id="paper" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .14  .3 .2 0 0 -.21"/><feComposite in2="SourceGraphic" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter></defs>${bg}<g filter="url(#paper)">${body}</g></svg>`

if (process.argv[1].endsWith('tufts.mjs')) {
  const root = new URL('../../', import.meta.url).pathname, { chromium } = createRequire(import.meta.url)('@playwright/test'), look = process.argv[2]
  const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch()), p = await b.newPage({ deviceScaleFactor: 1 })
  const shot = async (file, w, h, svg) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>*{margin:0}body{background:transparent}svg{display:block}</style>${svg}`); await p.screenshot({ path: file, omitBackground: true }) }
  // The atlas: every part on its own, with the point it turns about.
  const S = .72, cells = {}, parts = []; let x = 0, y = 0, row = 0; const W = 1024
  const put = (name, w, h, ox, oy, draw) => { if (x + w > W) { x = 0; y += row; row = 0 } cells[name] = [x, y, w, h, ox, oy]; parts.push(group(draw, `translate(${x + ox} ${y + oy}) scale(${S})`)); x += w; row = Math.max(row, h) }
  for (const k of Object.keys(COATS)) put(`${k}-coat`, 256, 236, 128, 118, coat(k))
  put('guide-crest', 160, 144, 50, 126, crest('guide')); put('gardener-crest', 120, 144, 60, 126, crest('gardener')); put('cleaner-crest', 140, 144, 70, 132, crest('cleaner')); put('tender-crest', 130, 144, 62, 120, crest('tender'))
  put('broom', 76, 252, 38, 114, tools.broom()); put('can', 156, 90, 64, 52, tools.can()); put('duster', 148, 130, 74, 74, tools.duster())
  put('eyes', 96, 48, 48, 24, eyes(false)); put('shut', 96, 44, 48, 18, eyes(true)); put('leg', 48, 56, 18, 14, leg()); put('arm', 40, 76, 18, 10, arm())
  const H = 640; if (y + row > H) throw new Error(`atlas too tall: ${y + row}`)
  mkdirSync(`${root}public/painted/tufts`, { recursive: true })
  await shot(`${root}public/painted/tufts/parts.png`, W, H, page(W, H, parts.join(''))); execFileSync('cwebp', ['-quiet', '-q', '90', '-alpha_q', '100', `${root}public/painted/tufts/parts.png`, '-o', `${root}public/painted/tufts/parts.webp`]); rmSync(`${root}public/painted/tufts/parts.png`)
  writeFileSync(`${root}src/rooms/tufts.json`, JSON.stringify({ size: [W, H], scale: S, cells }) + '\n')
  if (look) {
    mkdirSync(look, { recursive: true }); const ks = Object.keys(COATS), sh = x => `<ellipse cx="${x}" cy="0" rx="118" ry="14" fill="#4a3620" opacity=".22"/>`, paper = h => `<rect width="1800" height="${h}" fill="#f3e9d2"/>`
    const rowOf = (y, list) => group(list.map(([k, o], i) => sh(260 + i * 426) + group(tuft(k, o), `translate(${260 + i * 426} 0)`)).join(''), `translate(0 ${y})`)
    await shot(`${look}/tufts.png`, 1800, 1500, page(1800, 1500, rowOf(430, ks.map(k => [k, {}])) + rowOf(900, [['guide', {}], ['guide', { turn: .6 }], ['guide', { turn: 1 }], ['guide', { back: true }]]) + rowOf(1390, [['guide', { arms: [18, -150], lean: 5, turn: .3 }], ['gardener', { shut: true, arms: [130, -130], squash: 1.06 }], ['cleaner', { tool: 'broom', arms: [-30, -60], turn: .5 }], ['tender', { shut: true, squash: .9, lean: -6 }]]), paper(1500)))
  }
  await b.close()
}
