// The house map: ink floor plan and the old paper it is drawn on (WebP pictures; the lettering on the site is real text). All original drawing, made with the same ink kit as the character.
// node scripts/painted/house-map.mjs   -> public/painted/map/
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { ink, form, dot, path, rnd, reseed } from '../avatar/ink.mjs'
const root = new URL('../../', import.meta.url).pathname, out = root + 'public/painted/map'; mkdirSync(out, { recursive: true })
const { chromium } = createRequire(import.meta.url)('@playwright/test')
const plan = JSON.parse(readFileSync(root + 'src/rooms/house-map.json', 'utf8'))
const L = '#5a3a26', F = '#7d5636', B = '#48687a', line = (pts, w = 2.6, o = {}) => ink(pts, w, { color: L, from: .7, to: .5, ...o })
const wob = (a, b, n = 5, k = 1.4) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n + (i % n ? rnd(-k, k) : 0), a[1] + (b[1] - a[1]) * i / n + (i % n ? rnd(-k, k) : 0)])
const seg = (a, b, w, o) => line(wob(a, b, Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 45))), w, o)
const over = (a, b, k = 4) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l * k, y = (b[1] - a[1]) / l * k; return [[a[0] - x, a[1] - y], [b[0] + x, b[1] + y]] }
const wash = (pts, c, op = .3) => `<path d="${path(pts)}" fill="${c}" opacity="${op}"/>`
const box = (x, y, w, h, c, lw = 2.4, op = .4) => (c ? wash([[x + rnd(-2, 2), y, 1], [x + w, y + rnd(-1, 2), 1], [x + w + rnd(-2, 2), y + h, 1], [x, y + h, 1]], c, op) : '') + seg(...over([x, y], [x + w, y], 3), lw) + seg(...over([x + w, y], [x + w, y + h], 3), lw) + seg(...over([x + w, y + h], [x, y + h], 3), lw) + seg(...over([x, y + h], [x, y], 3), lw)
const ring = (x, y, r, c, lw = 2.2, ry = r, op = .4) => { const p = Array.from({ length: 13 }, (_, i) => [x + Math.cos(i / 12 * 6.6) * r * (1 + rnd(-.03, .03)), y + Math.sin(i / 12 * 6.6) * ry * (1 + rnd(-.03, .03))]); return (c ? `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${c}" opacity="${op}"/>` : '') + line(p, lw) }
const at = (x, y, s, body, turn = 0) => `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''} scale(${s})">${body}</g>`
const plant = () => { let g = ''; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 13 + rnd(0, 7); g += `<path d="${path([[0, 0, 1], [Math.cos(a - .35) * r * .6, Math.sin(a - .35) * r * .6], [Math.cos(a) * r, Math.sin(a) * r, 1], [Math.cos(a + .35) * r * .6, Math.sin(a + .35) * r * .6]])}" fill="#7d9a55" opacity=".6"/>` + line([[0, 0], [Math.cos(a) * r, Math.sin(a) * r]], 1.6) } return g + ring(0, 0, 5, '#c98b5c', 1.8) }
const chair = () => box(-13, -11, 26, 23, '#b98a56', 2) + line([[-15, 14], [0, 19], [15, 14]], 3.4)
const books = (w, h) => { let g = box(0, 0, w, h, '#c79a62', 2.4); for (let x = 7; x < w - 5; x += rnd(6, 11)) g += seg([x, 4], [x + rnd(-1, 1.5), h - 4], 1.7); return g }
const F1 = { // furniture, each drawn about its own middle, facing the reader the way a picture map does
  computer: box(-92, 6, 184, 46, '#c79a62', 2.8) + seg([-84, 40], [84, 40], 1.5) + form([[-34, -52, 1], [36, -54, 1], [37, -8, 1], [-34, -7, 1]], '#a9c6c6', { w: 3.2, line: L }) + seg([-24, -40], [6, -41], 2, { color: B }) + seg([-24, -31], [22, -32], 1.8, { color: B }) + [0, 1, 2].map(i => box(-24 + i * 17, -25, 13, 11, '#fdf0cc', 1.5)).join('') + line([[0, -8], [0, 6]], 4) + box(-28, 13, 54, 13, '#f3e4bd', 1.8, .8) + [0, 1, 2, 3, 4].map(i => seg([-22 + i * 11, 16], [-22 + i * 11, 23], 1.2)).join('') + ring(40, 19, 5, '#f3e4bd', 1.7, 7) + line([[66, 8], [66, -18], [56, -26]], 2.4) + form([[44, -20], [50, -32], [64, -32], [70, -20]], '#7d9a55', { w: 2.2, line: L }) + [0, 1, 2].map(i => box(-80 + i * 2, 2 - i * 7, 26, 6, ['#b5523a', '#48687a', '#d9a441'][i], 1.5, .6)).join(''),
  rug: ring(0, 0, 62, '#c9674a', 2.2, 44, .22) + ring(0, 0, 48, null, 1.7, 34) + ring(0, 0, 34, '#e2b552', 1.7, 24, .3) + ring(0, 0, 18, null, 1.7, 12),
  mat: box(-26, -74, 52, 148, '#c9674a', 2, .22) + Array.from({ length: 8 }, (_, i) => seg([-25, -62 + i * 18], [25, -62 + i * 18], i % 2 ? 1.4 : 2.8, { color: i % 2 ? L : B })).join('') + Array.from({ length: 9 }, (_, i) => seg([-24 + i * 6, 75], [-24 + i * 6, 82], 1.2) + seg([-24 + i * 6, -75], [-24 + i * 6, -82], 1.2)).join(''),
  armchair: form([[-26, -20], [0, -28], [26, -20], [30, 14], [22, 24], [-22, 24], [-30, 14]], '#d98f6a', { w: 2.8, line: L }) + line([[-17, -8], [-17, 14], [17, 14], [17, -8]], 2.2) + line([[-17, -8], [0, -13], [17, -8]], 2),
  sofa: form([[-62, -20], [0, -27], [62, -20], [66, 16], [58, 26], [-58, 26], [-66, 16]], '#8fae8a', { w: 2.8, line: L }) + line([[-50, -8], [-50, 15], [50, 15], [50, -8]], 2.2) + line([[-50, -8], [0, -12], [50, -8]], 2) + seg([0, -11], [0, 15], 1.8) + box(-44, -9, 17, 17, '#e2b552', 1.8, .7),
  board: form([[-98, -44, 1], [98, -46, 1], [99, 38, 1], [-97, 40, 1]], '#d6ae74', { w: 4, line: L }) + [[-78, -32, 34, 28, '#a9c6c6'], [-32, -35, 28, 34, '#f3e4bd'], [8, -31, 38, 27, '#e7a98e'], [57, -34, 28, 32, '#f3e4bd'], [-74, 5, 28, 24, '#f3e4bd'], [-33, 7, 38, 25, '#b9c98e'], [18, 3, 30, 28, '#f3e4bd'], [60, 6, 26, 24, '#a9c6c6']].map(([x, y, w, h, c]) => box(x, y, w, h, c, 1.8, .8) + dot(x + w / 2, y + 3, 2.6, '#a1452f') + seg([x + 5, y + h - 6], [x + w - 6, y + h - 6], 1.3)).join(''),
  table: ring(0, 0, 50, '#c79a62', 2.8, 27) + [[-62, -14], [62, -14], [-40, 32], [40, 32], [0, -40]].map(([x, y]) => ring(x, y, 11, '#b98a56', 2, 9)).join('') + box(-14, -8, 24, 15, '#fdf0cc', 1.6, .8) + ring(24, 4, 5, '#a9c6c6', 1.6),
  easel: line([[0, -62], [-34, 52]], 4) + line([[0, -62], [34, 52]], 4) + line([[2, -58], [6, 40]], 3) + form([[-31, -44, 1], [31, -45, 1], [32, 4, 1], [-31, 5, 1]], '#fdf0cc', { w: 3, line: L }) + wash([[-27, -8], [-8, -26], [6, -14], [18, -24], [28, -10], [28, 2], [-27, 2]], '#7d9a55', .7) + dot(14, -34, 5, '#e2b552') + line([[-27, -8], [-8, -26], [6, -14], [18, -24], [28, -10]], 1.8) + seg([-38, 8], [38, 8], 4.4),
  album: box(-70, -4, 140, 44, '#c79a62', 2.8) + form([[-46, 0], [-24, -8], [0, 0], [24, -8], [46, 0], [46, 26], [24, 20], [0, 28], [-24, 20], [-46, 26]], '#fdf0cc', { w: 2.8, line: L }) + seg([0, 1], [0, 27], 2) + [[-32, 7, '#d9603f'], [-17, 11, '#8cb1ea'], [15, 9, '#7d9a55'], [32, 7, '#e2b552']].map(([x, y, c]) => dot(x, y, 5.4, L) + dot(x, y, 4, c)).join('') + line([[56, 4], [62, -16]], 2) + line([[60, 6], [70, -12]], 2),
  palette: form([[-20, -4], [-8, -15], [12, -14], [22, -2], [12, 6], [4, 12], [-12, 12]], '#d6ae74', { w: 2.4, line: L }) + [[-9, -6, '#d9603f'], [2, -8, '#e2b552'], [11, -3, '#48687a'], [-8, 4, '#7d9a55']].map(([x, y, c]) => dot(x, y, 3.6, c)).join(''),
  hearth: form([[-54, -46, 1], [54, -47, 1], [54, 38, 1], [-54, 38, 1]], '#c3b394', { w: 3, line: L }) + [[-54, -26, 54, -27], [-54, -6, -30, -6], [30, -6, 54, -6], [-54, 16, -30, 16], [30, 16, 54, 16], [-20, -46, -20, -27], [18, -47, 18, -27], [-42, -26, -42, -6], [42, -26, 42, -6], [-40, 16, -40, 37], [42, 16, 42, 37]].map(q => seg([q[0], q[1]], [q[2], q[3]], 1.6)).join('') + form([[-29, 37, 1], [-29, -2], [0, -16], [29, -2], [29, 37, 1]], '#6b4a34', { w: 2.8, line: L }) + `<path d="${path([[-15, 30], [-13, 10], [-4, 16], [2, -6, 1], [9, 12], [15, 8], [15, 30]])}" fill="#e8823c"/><path d="${path([[-7, 31], [-5, 18], [2, 8, 1], [8, 20], [8, 31]])}" fill="#fbdc82"/>` + line([[-18, 33], [18, 27]], 5) + line([[-18, 27], [18, 33]], 5) + seg([-62, -50], [62, -51], 6),
  printer: box(-34, 6, 68, 32, '#c79a62', 2.6) + form([[-24, -20], [24, -20], [27, 6], [-27, 6]], '#e4e0cc', { w: 2.8, line: L }) + form([[-14, -40, 1], [14, -41, 1], [15, -18, 1], [-14, -18, 1]], '#fdf6e3', { w: 2, line: L }) + seg([-8, -33], [8, -33], 1.4) + seg([-8, -27], [5, -27], 1.4) + box(-16, -3, 32, 13, '#fdf6e3', 1.8, 1) + dot(18, -12, 2.4, '#7d9a55'),
  links: seg([-44, 18], [44, 18], 4) + box(-37, -20, 34, 35, '#f3ead2', 2.6, 1) + dot(-20, -2, 10, '#2f4a35') + box(4, -20, 34, 35, '#4b7186', 2.6, 1) + dot(13, -11, 2.6, '#f3ead2') + seg([13, -5], [13, 8], 3.4, { color: '#f3ead2' }) + line([[20, 8], [20, -4], [28, -4], [28, 8]], 3.2, { color: '#f3ead2' }),
  coats: seg([-60, -22], [60, -22], 5) + [[-42, '#d9a441'], [-6, '#48687a'], [30, '#b5523a']].map(([x, c]) => form([[x - 5, -20], [x + 5, -20], [x + 14, -8], [x + 13, 26], [x - 13, 26], [x - 14, -8]], c, { w: 2.2, line: L, op: .3 }) + seg([x, -16], [x, 24], 1.4)).join('') + dot(54, -24, 3, L),
  console: box(-58, -4, 116, 20, '#c79a62', 2.6) + line([[-34, -4], [-30, -20], [-38, -34]], 2) + line([[-31, -18], [-22, -32]], 2) + dot(-38, -36, 5, '#d9603f') + dot(-21, -34, 5, '#e9a9a4') + dot(-30, -40, 5, '#fdf0cc') + form([[20, -32], [40, -32], [46, -16], [14, -16]], '#f4dc80', { w: 2.2, line: L }) + seg([30, -16], [30, -4], 3),
}
// where each piece stands, as fractions of its room, with a size for wide and for tall rooms
const furnish = {
  study: [['computer', .54, .27, 1.02, .9], ['shelf', 0, .5, 1], ['rug', .4, .84, .74, 0], ['armchair', .645, .82, .86, 0], ['links', .87, .13, .8, .72, .86, .1], ['printer', .87, .34, .74, .7, .86, .3]],
  community: [['board', .5, .23, 1.02, .94], ['table', .55, .86, .8, .66, .56, .87], ['plant', .93, .86, 1]],
  art: [['easel', .26, .24, .98, .84, .3, .17], ['palette', .62, .25, 1.05, .8, .7, .22], ['album', .55, .8, 1.02, .84, .5, .84], ['plant', .92, .1, 1.1, 1, .88, .06], ['plant', .1, .9, 1.1], ['stool', .55, .94, 1, .8, .5, .95]],
  living: [['hearth', .5, .16, .84, .72], ['mat', .5, .74, .84, .84], ['plant', .87, .86, 1.05]],
  sitting: [['rug', .5, .22, 1, .8, .5, .2], ['sofa', .4, .8, 1.02, .82, .5, .88], ['armchair', .85, .78, .96, .76, .24, .345], ['plant', .07, .9, 1.05, 1, .12, .93]],
}
const tint = { study: '#8fae8a', community: '#dc9d8c', art: '#93b4c4', living: '#e8cf96', sitting: '#e6b572' }
function draw(kind) {
  reseed(41); const P = plan[kind], [W, H] = P.size, tall = kind === 'tall'; let g = ''
  // Construction lines and measurements, as a draughtsman leaves them.
  const R = P.rooms, xs = [...new Set(Object.values(R).flatMap(r => [r[0], r[0] + r[2]]))], ys = [...new Set(Object.values(R).flatMap(r => [r[1], r[1] + r[3]]))], X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys)
  for (const y of [Y0, R.art[1], Y1]) g += seg([X0 - (tall ? 26 : 62), y], [X1 + (tall ? 26 : 62), y], 1, { op: .35, color: B })
  for (const x of [R.study[0], R.living[0], R.living[0] + R.living[2], R.community[0] + R.community[2]]) g += seg([x, Y0 - 34], [x, Y1 + 26], 1, { op: .3, color: B })
  // Roof outline behind, very faint, then rooms.
  for (const [name, [x, y, w, h]] of Object.entries(R)) {
    g += wash([[x + 3, y + 4, 1], [x + w * .5, y + rnd(0, 6)], [x + w - 3, y + 3, 1], [x + w - rnd(0, 6), y + h * .5], [x + w - 4, y + h - 3, 1], [x + w * .5, y + h - rnd(0, 6)], [x + 4, y + h - 4, 1], [x + rnd(0, 6), y + h * .5]], tint[name], .34)
    if (name === 'living') for (let j = 0, yy = y + 14; yy < y + h - 12; j++, yy += 30) for (let xx = x + 12 + (j % 2) * 18; xx < x + w - 34; xx += 44) g += seg([xx, yy], [xx + 34, yy + rnd(-1, 1)], 1, { op: .3 })
    else for (let yy = y + 18; yy < y + h - 8; yy += 21) { const a = x + rnd(8, 40), b = x + w - rnd(8, 60); g += seg([a, yy], [b, yy], .9, { op: .22 }) }
  }
  // Walls: an outer and an inner line with hatching between, broken by doors and windows.
  const gaps = { study: [['s', tall ? .86 : .83]], community: [['s', tall ? .14 : .17]], art: [['e', .3]], sitting: [['w', .3]], living: [['s', .5]] }, panes = { study: [['n', .26]], community: [['e', .5]], art: [['w', .5], ['s', .5]], sitting: [['e', .62]], living: [] }
  for (const [name, [x, y, w, h]] of Object.entries(R)) {
    const side = { n: [[x, y], [x + w, y]], s: [[x, y + h], [x + w, y + h]], w: [[x, y], [x, y + h]], e: [[x + w, y], [x + w, y + h]] }, out1 = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }
    for (const k of 'nsew') {
      const [a, b] = side[k], len = Math.hypot(b[0] - a[0], b[1] - a[1]), dir = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], o = out1[k], cuts = gaps[name].filter(q => q[0] === k).map(q => [q[1] * len - 32, q[1] * len + 32]), T = 8
      let s = 0; const p = (t, d) => [a[0] + dir[0] * t + o[0] * d, a[1] + dir[1] * t + o[1] * d]
      for (const [c0, c1] of [...cuts, [len, len]]) { if (c0 - s > 4) { g += seg(...over(p(s, 0), p(c0, 0), 2), 3.6) + seg(...over(p(s, T), p(c0, T), 2), 2.2); for (let t = s + 4; t < c0 - 3; t += 8) g += seg(p(t, 1), p(t + 6, T - 1), 1.1, { op: .7 }) } s = c1 }
      for (const [c0, c1] of cuts) { // a door: leaf and the arc it sweeps
        const inn = name === 'living' ? -1 : 1, L1 = c1 - c0, arc = Array.from({ length: 9 }, (_, i) => { const t = i / 8 * Math.PI / 2; return p(c0 + Math.cos(t) * L1, -inn * Math.sin(t) * L1 * (name === 'living' ? -1 : 1)) }); g += line(arc, 1.6, { op: .75 }) + seg(p(c0, 0), arc[8], 3.4)
      }
      for (const [, q] of panes[name].filter(q => q[0] === k)) { const c = q * len, m = 38; g += `<path d="M${p(c - m, -2)}L${p(c + m, -2)}L${p(c + m, T + 2)}L${p(c - m, T + 2)}Z" fill="#dff0ee"/>` + seg(p(c - m, -2), p(c - m, T + 2), 2.4) + seg(p(c + m, -2), p(c + m, T + 2), 2.4) + seg(p(c - m, T / 2), p(c + m, T / 2), 1.6, { color: B }) + seg(p(c - m, 0), p(c + m, 0), 2) + seg(p(c - m, T), p(c + m, T), 2) }
    }
    const S = Math.min(1, w / 424 + (tall ? .12 : 0))
    for (const [kindOf, u, v, s, st = s * .8, tu = u, tv = v] of furnish[name]) {
      const k = tall ? st : s, px = x + w * (tall ? tu : u), py = y + h * (tall ? tv : v); if (!k) continue
      if (kindOf === 'shelf') g += at(x + 8, y + h * .3, 1, `<g transform="translate(26 0) rotate(90)">${books(h * .52, 26)}</g>`)
      else if (kindOf === 'plant') g += at(px, py, k * (tall ? .9 : 1), plant()); else if (kindOf === 'chairs') g += at(px, py, tall ? .85 : 1, chair()); else if (kindOf === 'stool') g += at(px, py, 1, ring(0, 0, 12, '#b98a56', 2, 9))
      else g += at(px, py, k, F1[kindOf])
    }
  }
  // Outside: path, flowers, the burrow and its owner.
  const [gx, gy, gw, gh] = P.garden, cx = R.living[0] + R.living[2] / 2
  g += wash([[cx - 34, Y1 + 12, 1], [cx + 34, Y1 + 12, 1], [cx + 30, gy + gh * .4], [cx + 52, gy + gh], [cx - 26, gy + gh], [cx - 40, gy + gh * .5]], '#d8b27c', .55); for (let i = 0; i < 12; i++) g += ring(cx + rnd(-26, 30), Y1 + 24 + i * (gh / 11), 9, '#d8cfae', 1.5, 6)
  g += box(cx - 44, Y1 + 9, 88, 12, '#c3b394', 2.2)
  const tuft = (x, y, s = 1) => at(x, y, s, line([[-9, 2], [-13, -10]], 2, { color: '#4f6b3c' }) + line([[-3, 2], [-3, -15]], 2, { color: '#4f6b3c' }) + line([[4, 2], [9, -12]], 2, { color: '#4f6b3c' })), daisy = (x, y, c) => at(x, y, 1, line([[0, 0], [1, 16]], 2, { color: '#4f6b3c' }) + [0, 1, 2, 3, 4].map(i => dot(Math.cos(i * 1.257) * 5, Math.sin(i * 1.257) * 5, 3.6, L) + dot(Math.cos(i * 1.257) * 5, Math.sin(i * 1.257) * 5, 2.7, c)).join('') + dot(0, 0, 2.8, '#e2b552'))
  const bx = gx + gw * (tall ? .86 : .84), by = gy + gh * .62; g += form([[bx - 62, by + 26], [bx - 44, by - 14], [bx, by - 34], [bx + 46, by - 12], [bx + 64, by + 26]], '#9db06a', { w: 3, line: L }) + form([[bx - 24, by + 25, 1], [bx - 22, by - 2], [bx, by - 14], [bx + 22, by - 2], [bx + 24, by + 25, 1]], '#54382a', { w: 2.8, line: L }) + at(bx, by + 12, 1, form([[-5, -8], [-9, -30], [-3, -32], [-1, -9]], '#f4e7cc', { w: 2, line: L }) + form([[5, -8], [9, -30], [3, -32], [1, -9]], '#f4e7cc', { w: 2, line: L }) + form([[-13, 12], [-12, -4], [0, -11], [12, -4], [13, 12]], '#f4e7cc', { w: 2.4, line: L }) + dot(-5, 0, 1.9, L) + dot(5, 0, 1.9, L) + dot(0, 4, 1.6, '#c9674a'))
  for (const [u, v, c] of [[.06, .5, '#e9a9a4'], [.14, .8, '#fdf6e3'], [.22, .42, '#8cb1ea'], [.3, .74, '#e9a9a4'], [.02, .86, '#fdf6e3']]) g += daisy(gx + gw * u, gy + gh * v, c) + tuft(gx + gw * u + 16, gy + gh * v + 18)
  for (const [x, y] of [[X0 + 26, Y1 + 36], [X0 + 90, Y1 + 30], [X1 - 60, Y1 + 34], [X1 - 14, Y1 + 40], [R.study[0] - 56, Y0 + 190], [R.community[0] + R.community[2] + 40, Y0 + 210]]) if (x > 40 && x < W - 40) g += tuft(x, y, 1.1)
  if (!tall) for (const [x, y, s] of [[228, 380, 1], [120, 420, .8], [1352, 392, .95]]) g += at(x, y, s, line([[0, 34], [1, 2]], 5) + form([[-30, 6], [-34, -16], [-14, -40], [14, -40], [34, -16], [28, 8], [0, 14]], '#8ba561', { w: 2.8, line: L }) + line([[-14, -14], [-4, -8], [2, -16]], 1.8) + line([[8, -22], [14, -14]], 1.8))
  // Compass rose.
  const [qx, qy, qs] = P.compass; let c = ring(0, 0, 58, null, 2.4) + ring(0, 0, 50, null, 1.3) + ring(0, 0, 12, '#e2b552', 1.8); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 36 : 70, q = (t, m) => [Math.sin(t) * m, -Math.cos(t) * m]; c += `<path d="M0 0L${q(a, r)}L${q(a + .28, r * .28)}Z" fill="${i ? L : '#a1452f'}"/><path d="M0 0L${q(a, r)}L${q(a - .28, r * .28)}Z" fill="#f3e4bd" stroke="${L}" stroke-width="1.5"/>` } for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283; c += seg([Math.sin(a) * 51, -Math.cos(a) * 51], [Math.sin(a) * 57, -Math.cos(a) * 57], 1.1) }
  g += at(qx, qy, qs, c + `<path d="M-9 -78L-9 -98L8 -78L8 -98" fill="none" stroke="${L}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`)
  // Scale bar.
  if (!tall) { const sx = 178, sy = 948; for (let i = 0; i < 5; i++) g += `<rect x="${sx + i * 36}" y="${sy}" width="36" height="9" fill="${i % 2 ? 'none' : L}" stroke="${L}" stroke-width="1.8"/>`; g += line([[sx, sy - 9], [sx, sy + 16]], 2) + line([[sx + 180, sy - 9], [sx + 180, sy + 16]], 2) }
  return g
}
const wrap = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs><filter id="w" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#w)">${body}</g></svg>`
/** The sheet itself: torn edge, folds, tea stains, tape. */
function paper(W, H, folds) {
  reseed(97); const M = 26, edge = []; const side = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) { const t = i / n, bite = rnd() < .06 ? rnd(8, 24) : rnd(-5, 7), nx = (by - ay) / Math.hypot(bx - ax, by - ay), ny = -(bx - ax) / Math.hypot(bx - ax, by - ay); edge.push([ax + (bx - ax) * t - nx * bite, ay + (by - ay) * t - ny * bite]) } }
  side(M, M, W - M, M, 70); side(W - M, M, W - M, H - M, 48); side(W - M, H - M, M, H - M, 70); side(M, H - M, M, M, 48)
  const d = path(edge); let g = `<g filter="url(#lift)"><path d="${d}" fill="#ecd8ab"/></g><clipPath id="s"><path d="${d}"/></clipPath><g clip-path="url(#s)"><rect width="${W}" height="${H}" filter="url(#tea)"/><rect width="${W}" height="${H}" filter="url(#fib)" opacity=".5"/>`
  for (const [x, y, r] of [[W * .1, H * .85, 88], [W * .9, H * .62, 60]]) g += `<g filter="url(#rough)"><circle cx="${x}" cy="${y}" r="${r}" fill="#a87a45" opacity=".08"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#8d5d31" stroke-width="6" opacity=".22"/><circle cx="${x + 3}" cy="${y + 2}" r="${r - 5}" fill="none" stroke="#8d5d31" stroke-width="2" opacity=".2"/></g>`
  for (let i = 0; i < 46; i++) g += dot(rnd(0, W), rnd(0, H), rnd(1, 4), '#8d5d31').replace('/>', ` opacity="${rnd(.1, .35).toFixed(2)}"/>`)
  const crease = (x0, y0, x1, y1, k) => { const v = x0 === x1, w = 60; return `<linearGradient id="g${k}" ${v ? 'x2="1"' : 'x2="0" y2="1"'}><stop offset="0" stop-color="#7a4d25" stop-opacity="0"/><stop offset=".48" stop-color="#7a4d25" stop-opacity=".2"/><stop offset=".5" stop-color="#7a4d25" stop-opacity=".3"/><stop offset=".52" stop-color="#fff4d2" stop-opacity=".6"/><stop offset="1" stop-color="#fff4d2" stop-opacity="0"/></linearGradient><rect x="${v ? x0 - w : 0}" y="${v ? 0 : y0 - w}" width="${v ? w * 2 : W}" height="${v ? H : w * 2}" fill="url(#g${k})"/>` }
  folds[0].forEach((q, i) => { g += crease(W * q, 0, W * q, H, 'x' + i) }); folds[1].forEach((q, i) => { g += crease(0, H * q, W, H * q, 'y' + i) })
  for (const x of folds[0]) for (const y of folds[1]) g += `<g filter="url(#rough)"><path d="${path([[W * x - 9, H * y], [W * x, H * y - 11], [W * x + 10, H * y + 1], [W * x - 1, H * y + 9]])}" fill="#6f4726" opacity=".5"/></g>`
  g += `<path d="${d}" fill="none" stroke="#7a4a22" stroke-width="70" opacity=".34" filter="url(#soft)"/><path d="${d}" fill="none" stroke="#5f3818" stroke-width="16" opacity=".45" filter="url(#soft2)"/></g><path d="${d}" fill="none" stroke="#c9a869" stroke-width="2.5" opacity=".9"/>`
  const tape = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-58 -17L-52 -12L-58 -6L-52 0L-58 6L-52 12L-58 17L58 17L52 12L58 6L52 0L58 -6L52 -12L58 -17Z" fill="#f1e2a8" opacity=".78"/><path d="M-50 -9L50 -10M-50 8L50 9" stroke="#fff" stroke-width="3" opacity=".35"/></g>`
  g += tape(66, 58, -42) + tape(W - 66, 58, 42)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>
<filter id="tea" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0045" numOctaves="4" seed="8"/><feColorMatrix values="0 0 0 0 .62  0 0 0 0 .40  0 0 0 0 .18  0 1.9 0 0 -.72"/></filter>
<filter id="fib" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".02 .5" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .32  0 0 0 0 .14  0 .9 0 0 -.38"/></filter>
<filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="16"/></filter>
<filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="22"/></filter><filter id="soft2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="lift" x="-5%" y="-5%" width="110%" height="112%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#1a120a" flood-opacity=".5"/></filter></defs>${g}</svg>`
}
const b = await chromium.launch({ channel: 'chrome' }), svgs = {}
for (const kind of ['wide', 'tall']) {
  const [W, H] = plan[kind].size
  const page = await b.newPage({ viewport: { width: W, height: H } }); await page.setContent(`<body style="margin:0">${paper(W, H, kind === 'wide' ? [[.25, .5, .75], [.5]] : [[.5], [.25, .5, .75]])}</body>`); await page.screenshot({ path: `${out}/p.png`, omitBackground: true }); execFileSync('cwebp', ['-quiet', '-q', '84', '-alpha_q', '90', `${out}/p.png`, '-o', `${out}/paper-${kind}.webp`]); await page.close()
}
rmSync(`${out}/p.png`); await b.close()
