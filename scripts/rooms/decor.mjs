// Draws the woven rugs, the striped cushion and the small nature prints in the living room. All drawn here from scratch.
//   node scripts/rooms/decor.mjs   ->  assets/blender/patterns/*.png (not in git)
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const out = 'assets/blender/patterns'; mkdirSync(out, { recursive: true })
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
/** A line as a weaver makes it: a little uneven in place and in weight. */
const yarn = (x0, y0, x1, y1, w, col) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 13); let s = ''; for (let i = 0; i < n; i++) { const t = i / n, u = (i + .92) / n, j = () => (rnd() - .5) * 5; s += `<path d="M${x0 + (x1 - x0) * t + j()} ${y0 + (y1 - y0) * t + j()}L${x0 + (x1 - x0) * u + j()} ${y0 + (y1 - y0) * u + j()}" stroke="${col}" stroke-width="${w * (.75 + rnd() * .5)}" stroke-linecap="round"/>` } return s }
const slub = (W, H, n, cols) => Array.from({ length: n }, () => { const y = rnd() * H, x = rnd() * W, l = 40 + rnd() * 190; return `<path d="M${x} ${y}h${l}" stroke="${cols[Math.floor(rnd() * cols.length)]}" stroke-width="${2 + rnd() * 5}" stroke-linecap="round" opacity="${.25 + rnd() * .5}"/>` }).join('')
function rug(W, H) { // thick moss-green wool with an open lattice in cream and a little rust
  let s = `<rect width="${W}" height="${H}" fill="#79825c"/>` + slub(W, H, 1100, ['#899169', '#6b744e', '#818a63', '#717a55'])
  const sx = W / 4, sy = H / 3, cream = '#e6d6b0'
  for (const [o, w] of [[-13, 9], [13, 9]]) for (let i = -1; i < 5; i++) for (let j = 0; j < 3; j++) { const x = i * sx + (j % 2 ? 0 : sx / 2) + o, y = j * sy; s += yarn(x, y, x + sx / 2, y + sy, w, cream) + yarn(x + sx, y, x + sx / 2, y + sy, w, cream) }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const x = i * sx + (j % 2 ? sx / 2 : 0), y = (j + .5) * sy, d = 26; s += yarn(x - d, y, x, y - d * 1.3, 9, '#b8643a') + yarn(x, y - d * 1.3, x + d, y, 9, '#b8643a') + yarn(x + d, y, x, y + d * 1.3, 9, '#b8643a') + yarn(x, y + d * 1.3, x - d, y, 9, '#b8643a') }
  return s
}
const stripes = (W, H, ground, set) => { let s = `<rect width="${W}" height="${H}" fill="${ground}"/>` + slub(W, H, 500, ['#f8f1e2', '#dfd3bd']); for (const [x, w, c] of set) s += yarn(x * W, 0, x * W, H, w, c); return s }
const line = (d, w = 7) => `<path d="${d}" fill="none" stroke="#3c332d" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const puff = (x, y, R, eyes = true) => { let s = ''; for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283, q = R * (.86 + rnd() * .3); s += line(`M${x + Math.cos(a) * R * .74} ${y + Math.sin(a) * R * .74}L${x + Math.cos(a + .06) * q} ${y + Math.sin(a + .06) * q}`, 3.5) } return s + (eyes ? [-1, 1].map(k => `<ellipse cx="${x + k * R * .27}" cy="${y}" rx="${R * .1}" ry="${R * .2}" fill="#2a2220"/>` + line(`M${x + k * R * .3} ${y + R * .95}v${R * .3}m-14 8l14 -8l16 8`, 5)).join('') : '') }
/** Simple nature prints, cut like paper: a fern, mushrooms, pines at dusk. */
const blade = (x, y, a, L, w, c) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C${L * .3} ${-w} ${L * .75} ${-w * .7} ${L} 0C${L * .75} ${w * .6} ${L * .3} ${w} 0 0Z" fill="${c}"/>`
const fern = () => { let s = '<rect width="700" height="900" fill="#ece0c2"/>'; for (let i = 0; i < 24; i++) { const t = i / 24, x = 300 + 90 * Math.sin(t * 1.5), y = 800 - t * 690, L = 215 * Math.sin(Math.PI * Math.min(1, .2 + t * .8)) ** .8 + 12; for (const k of [-1, 1]) s += blade(x, y, k > 0 ? -28 - t * 26 : 208 + t * 14, L, 15 - t * 6, i % 3 ? '#4f6238' : '#62774a') } return s + '<path d="M300 830C330 560 392 300 390 100" fill="none" stroke="#3f4f2c" stroke-width="7" stroke-linecap="round"/>' }
const cap = (x, y, r, h, c) => `<path d="M${x - r * .16} ${y}C${x - r * .1} ${y + h * .5} ${x - r * .26} ${y + h * .9} ${x - r * .24} ${y + h}h${r * .48}C${x + r * .26} ${y + h * .9} ${x + r * .1} ${y + h * .5} ${x + r * .16} ${y}Z" fill="#f3e6c6"/><path d="M${x - r} ${y + 6}C${x - r * .9} ${y - r * .95} ${x + r * .9} ${y - r * .95} ${x + r} ${y + 6}C${x + r * .5} ${y + 26} ${x - r * .5} ${y + 26} ${x - r} ${y + 6}Z" fill="${c}"/>` + [[-.45, .3, .1], [.1, .5, .13], [.5, .22, .09]].map(([a, b, q]) => `<circle cx="${x + a * r}" cy="${y - b * r}" r="${q * r}" fill="#f6e8c8"/>`).join('')
const mushrooms = () => { let s = '<rect width="700" height="900" fill="#47573a"/>'; for (let i = 0; i < 26; i++) s += blade(40 + i * 25, 800, -90 + (rnd() - .5) * 46, 90 + rnd() * 130, 10, i % 2 ? '#6f8350' : '#5b6d43'); s += cap(300, 430, 170, 370, '#b4552d') + cap(505, 590, 105, 215, '#c98a3e') + cap(150, 660, 74, 150, '#c26f40'); for (let i = 0; i < 20; i++) s += blade(20 + i * 35, 850, -90 + (rnd() - .5) * 50, 80 + rnd() * 80, 11, i % 2 ? '#7e9359' : '#667a48'); return s + '<rect y="815" width="700" height="85" fill="#35432b"/>' }
const pines = () => { let s = '<rect width="700" height="900" fill="#eac98b"/><circle cx="450" cy="300" r="92" fill="#f8e6b4"/><path d="M0 520L170 330L300 470L470 290L700 540V900H0Z" fill="#b98a58"/><path d="M0 620L210 470L420 610L700 480V900H0Z" fill="#8a7a4c"/>'; for (const [n, y, h, c] of [[9, 700, 230, '#5f6b3f'], [7, 860, 330, '#3d4d30']]) for (let i = 0; i < n; i++) { const x = (i + .3 + rnd() * .5) * 700 / n, H = h * (.75 + rnd() * .5); for (let k = 0; k < 6; k++) { const a = y - H + k * H / 6.5, w = 14 + k * H * .052; s += `<path d="M${x} ${a - H * .12}L${x + w} ${a + H * .17}L${x - w} ${a + H * .17}Z" fill="${c}"/>` } s += `<rect x="${x - 5}" y="${y - H * .1}" width="10" height="${H * .2}" fill="#4a3522"/>` } return s + '<rect y="835" width="700" height="65" fill="#32402a"/>' }
const jobs = {
  rug: [1800, 1240, rug(1800, 1240)],
  runner: [1500, 560, stripes(1500, 560, '#dcc8a0', [[.06, 16, '#6f774b'], [.09, 7, '#6f774b'], [.3, 9, '#b8643a'], [.5, 7, '#6f774b'], [.53, 18, '#6f774b'], [.56, 7, '#6f774b'], [.76, 9, '#b8643a'], [.91, 7, '#6f774b'], [.94, 16, '#6f774b']])],
  stripe: [900, 900, stripes(900, 900, '#efe6d4', Array.from({ length: 9 }, (_, i) => [(i + .5) / 9, i % 3 === 1 ? 15 : 7, '#6d5a3a']))],
  fern: [700, 900, fern()],
  mushrooms: [700, 900, mushrooms()],
  pines: [700, 900, pines()],
  sketch: [1200, 800, `<rect width="1200" height="800" fill="#faf5ea"/><path d="M600 0V800" stroke="#d9cfbc" stroke-width="5"/>${puff(290, 330, 150)}${puff(860, 230, 84)}${puff(1030, 260, 60)}${[560, 600, 640].map((y, i) => line(`M120 ${y}h${[330, 260, 300][i]}`, 4)).join('')}${line('M730 480h360v220h-360zM730 520h360M760 560h130v110h-130zM920 570h140M920 605h110M920 640h130', 5)}`],
}
const b = await chromium.launch({ channel: 'chrome' })
await Promise.all(Object.entries(jobs).map(async ([name, [w, h, body]]) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(`<style>*{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`); await p.screenshot({ path: `${out}/${name}.png` }) }))
await b.close()
