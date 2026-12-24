// Ally, second design (Dec 2026): a tall relaxed figure in soft flat colour, with fine lines, loose waves and nothing on the face but two eyes.
// node scripts/avatar/ally.mjs [folder]
import { form, ink, group, dot, reseed, rnd, path, sample, outline } from './ink.mjs'
import { tuft } from './tufts.mjs'
import { mkdirSync, readFileSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'

const K = { line: '#3b2620', eye: '#241512', skin: '#fbe3cb', skinShade: '#f0c3a2', hair: '#48302a', hairBack: '#3a2520', hairLit: '#573b32', hairLine: '#291814', hairShine: '#7a5747',
  knit: '#f3e8d0', knitShade: '#dccaa8', skirt: '#b8664a', skirtShade: '#96493a', skirtLit: '#c97e5c', sock: '#fbf4e4', shoe: '#6f8f7b', shoeShade: '#4f6f60', sole: '#f7eeda', book: '#54808f', bookShade: '#3c6373', page: '#fdf6e3', gold: '#dcae52', leaf: '#8aa653', leafDeep: '#5f7f3f' }
const W = 4.2
const shape = (pts, fill, o = {}) => form(pts, fill, { w: W, line: K.line, op: .6, ...o })
const line = (pts, w = 3.4, o = {}) => ink(pts, w, { color: K.line, from: .3, to: 0, ...o })
const f = n => +n.toFixed(1), poly = p => 'M' + p.map(q => `${f(q[0])} ${f(q[1])}`).join('L') + 'Z'

/** One wave of hair, narrowing to a fine tip. Neighbours share a rhythm, so the whole head moves like one piece of hair, not like string. */
function wave(spine, width, { amp = 20, turns = 1.6, phase = 0, fill = K.hair, taper = 1.9, strands = 2, w = 2.7, curl = 0, root = .7, late = 1.5 } = {}) {
  const s = sample(spine, false, 22), n = s.length, L = [], R = [], mid = []
  s.forEach((p, i) => {
    const t = i / (n - 1), q = s[Math.min(n - 1, i + 1)], r = s[Math.max(0, i - 1)], l = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, nx = -(q[1] - r[1]) / l, ny = (q[0] - r[0]) / l
    const sway = Math.sin(phase + t * turns * Math.PI * 2) * amp * Math.min(1, t * late) + curl * Math.pow(Math.max(0, t - .66) / .34, 2) * 40
    const k = width / 2 * (1 + .12 * Math.cos(phase + t * turns * Math.PI * 4)) * (root + (1 - root) * Math.sin(Math.min(1, t * 2) * Math.PI / 2)) * Math.pow(Math.max(0, 1 - Math.pow(t, taper)), .85)
    const c = [p[0] + nx * sway, p[1] + ny * sway]; mid.push([c, nx, ny, k]); L.push([c[0] + nx * k, c[1] + ny * k]); R.push([c[0] - nx * k, c[1] - ny * k])
  })
  let g = `<path d="${poly([...L, ...R.slice().reverse()])}" fill="${fill}"/>`
  for (let j = 0; j < strands; j++) { const u = (j + 1) / (strands + 1) * 2 - 1 + rnd(-.14, .14), a = Math.floor(n * rnd(.05, .45)), b = Math.floor(n * rnd(.74, .97)); g += ink(mid.slice(a, b).map(([c, x, y, k]) => [c[0] + x * k * u, c[1] + y * k * u]), rnd(1.6, 2.6), { raw: true, color: K.hairLine, op: .5, from: 0, to: 0 }) }
  return g + (w ? ink(L, w, { raw: true, color: K.hairLine, from: .1, to: .5 }) + ink(R, w, { raw: true, color: K.hairLine, from: .1, to: .5 }) : '')
}
const stray = (pts, w = 2.4) => ink(pts, w, { color: K.hairLine, from: .7, to: 0 })

/** The face, turned three quarters to the right: a full cheek, a small chin, one ear, two eyes. Nothing else. */
export function face({ shut = false, look = 0 } = {}) {
  let s = shape([[-96, -90], [-108, -20], [-106, 28], [-88, 68], [-50, 98], [0, 112], [42, 106], [78, 82], [101, 48], [104, 20], [107, -10], [98, -70], [50, -120], [-50, -120]], K.skin, { shadeColor: K.skinShade, op: .42, shade: [[[-130, -140], [120, -140], [116, -18], [92, -30], [50, -44], [0, -42], [-46, -24], [-78, 8], [-90, 44], [-130, 60]]] })
  const near = [-14 + look * 6, 34], far = [70 + look * 4, 29]
  if (shut) for (const [x, y, w] of [[...near, 18], [...far, 15]]) s += ink([[x - w, y], [x, y + 10], [x + w, y - 1]], 5.6, { color: K.eye, from: .6, to: .6 })
  else s += dot(near[0], near[1], 12.4, K.eye, 22) + dot(far[0], far[1], 10.6, K.eye, 21)
  return s
}
const ear = () => shape([[-98, 10], [-118, 2], [-129, 18], [-122, 44], [-104, 56], [-90, 46]], K.skin, { shadeColor: K.skinShade, op: .6, shade: [[[-102, 14], [-113, 16], [-116, 30], [-104, 42], [-92, 38]]] })

/** The fall of hair behind her, from the crown: `len` long, carried by the wind. */
export function hairBehind(len = 640, wind = -40) {
  const y = v => -40 + v * len
  let s = shape([[-60, -180], [40, -186], [122, -134], [146, -40], [150, 50], [196, y(.46)], [184 + wind * .5, y(.72)], [20 + wind, y(.8)], [-150 + wind, y(.76)], [-212, y(.46)], [-160, 50], [-154, -40], [-124, -134]], K.hairBack, { w: 0 })
  // inner lengths first, then the outer ones that make the silhouette
  const rows = [[.05, .98, 84, 0], [-.3, 1, 86, 0], [.36, .97, 84, 0], [-.55, 1.02, 84, 0], [.6, .95, 80, 0], [-.76, .98, 80, 1], [.8, .9, 76, 1], [-.94, .9, 70, 1], [.96, .82, 66, 1], [-1.06, .74, 56, 1], [1.07, .66, 52, 1]]
  for (const [u, k, w, lit] of rows) { if (len < 560 && u > 1) continue; const side = Math.sign(u), o = Math.abs(u); s += wave([[u * 118, -96 + (1 - o) * -40], [u * 142, 0], [u * 186 + wind * .12, y(.32 * k)], [u * 206 + wind * .5, y(.64 * k)], [u * 222 + wind * 1.15, y(k) + rnd(-12, 12)]], w, { amp: 25 + o * 8, turns: 2.35, phase: side * 2.2 + u * .5, fill: lit ? K.hair : K.hairBack, strands: 3, curl: -side * .55, taper: 3.4, late: .95 }) }
  if (len > 560) for (const [x, a, b, p] of [[-222, .44, .8, .3], [204, .36, .66, 2], [-150, .72, 1.05, 1.2], [140, .66, .96, 2.6], [10, .8, 1.06, .5]]) s += wave([[x + wind * .35, y(a)], [x + wind * .6 + Math.sign(x) * 8, y((a + b) / 2)], [x + wind * 1.1 + Math.sign(x) * 20, y(b)]], 24, { amp: 17, turns: 1.2, phase: p, fill: K.hair, strands: 0, taper: 1.9, curl: -Math.sign(x) * .4 })
  return s
}
/** Lengths that come forward over the shoulders. */
export function hairOver(L = 470, R = 400) {
  let s = ''
  if (L) for (const [x, k, w, p, c] of [[-168, .96, 76, 2.5, K.hair], [-134, 1, 72, 2.9, K.hairLit], [-154, .8, 50, 3.2, K.hair], [-112, .76, 40, 3.3, K.hair]]) s += wave([[-108, -40], [x + 4, 50], [x, L * .5], [x + 14, L * k]], w, { amp: 24, turns: 2.05, phase: p, fill: c, strands: 2, curl: .6, taper: 3.2, late: 1.6 })
  if (R) for (const [x, k, w, p, c] of [[166, .96, 66, .3, K.hair], [138, 1, 58, .6, K.hairLit], [154, .72, 40, 1, K.hair]]) s += wave([[106, -50], [x, 40], [x + 8, R * .5], [x - 6, R * k]], w, { amp: 21, turns: 1.95, phase: p, fill: c, strands: 2, curl: -.6, taper: 3.2, late: 1.6 })
  return s
}
/** The crown, parted a little off centre, with a long soft fringe swept to each side. */
export function crown() {
  const p = [26, -176]; let s = ''
  s += shape([[-20, -190], [44, -192], [106, -164], [148, -104], [164, -26], [170, 54], [150, 112], [130, 70], [118, 10], [104, -44], [72, -72], [30, -98, 1], [-18, -72], [-64, -34], [-92, 8], [-102, 66], [-126, 84], [-158, 116], [-176, 50], [-170, -20], [-154, -80], [-110, -150], [-62, -182]], K.hair, { w: W - .4, line: K.hairLine })
  // sweeps from the parting: widest first, the finest closest to the eyes
  s += wave([[p[0] + 4, -178], [88, -146], [130, -78], [138, 4], [120, 84]], 48, { amp: 6, turns: 1.2, phase: .4, fill: K.hair, strands: 2, root: .3, taper: 2.4 })
  s += wave([[p[0] + 2, -174], [68, -134], [102, -80], [116, -18], [106, 30]], 40, { amp: 4, turns: 1, phase: 1, fill: K.hairLit, strands: 2, root: .3, taper: 2.2 })
  s += wave([[p[0], -168], [48, -126], [76, -76], [90, -34], [88, 4]], 30, { amp: 3, turns: 1, phase: 1, fill: K.hair, strands: 1, root: .35, taper: 2 })
  s += wave([[p[0] - 2, -178], [-60, -160], [-122, -92], [-140, 4], [-118, 104]], 62, { amp: 8, turns: 1.2, phase: 3, fill: K.hair, strands: 3, root: .3, taper: 2.4 })
  s += wave([[p[0] - 2, -174], [-40, -146], [-92, -86], [-112, -12], [-96, 58]], 50, { amp: 5, turns: 1, phase: 3.2, fill: K.hairLit, strands: 2, root: .3, taper: 2.2 })
  s += wave([[p[0] - 2, -170], [-20, -138], [-62, -76], [-80, -18], [-68, 34]], 40, { amp: 4, turns: 1, phase: 3, fill: K.hair, strands: 2, root: .3, taper: 2.1 })
  s += wave([[p[0], -166], [34, -126], [48, -88], [58, -52], [56, -26]], 18, { amp: 2, turns: 1, phase: 1, fill: K.hairLit, strands: 0, root: .4, taper: 1.9 })
  s += wave([[p[0], -166], [2, -122], [-26, -72], [-44, -30], [-38, 4]], 28, { amp: 3, turns: 1, phase: 3, fill: K.hairLit, strands: 1, root: .35, taper: 1.9 })
  for (const q of [[[6, -182], [-60, -160], [-118, -96]], [[14, -184], [-40, -182], [-100, -134], [-136, -60]], [[46, -180], [100, -140], [132, -78]]]) s += ink(q, 2.4, { color: K.hairLine, op: .5, from: 0, to: 0 })
  s += `<path d="${path([[-118, -104], [-84, -138], [-46, -156], [-50, -144], [-82, -122], [-108, -92]])}" fill="${K.hairShine}" opacity=".45"/><path d="${path([[84, -146], [108, -118], [122, -86], [112, -96], [96, -120], [80, -138]])}" fill="${K.hairShine}" opacity=".38"/>`
  return s + stray([[20, -186], [-14, -210], [-56, -208], [-82, -190]]) + stray([[36, -188], [66, -206], [100, -194]]) + stray([[-146, -84], [-172, -70], [-184, -40]]) + stray([[146, -84], [170, -64], [172, -36]])
}

const shoe = m => group(shape([[-44, -64], [20, -66], [34, -34], [70, -16], [106, -2], [112, 24], [-50, 26], [-56, -8]], K.shoe, { shadeColor: K.shoeShade, shade: [[[-70, -80], [-22, -80], [-26, -20], [10, 8], [116, 14], [116, 40], [-70, 40]]] }) + shape([[-54, 12], [30, 16], [112, 12], [116, 34], [30, 40], [-52, 36]], K.sole) + shape([[62, -14], [92, -8], [112, 8], [112, 18], [74, 16], [58, 2]], K.sole, { w: 3 }) + [[-2, -44], [14, -32], [30, -22]].map(([x, y]) => ink([[x - 10, y + 10], [x + 12, y - 4]], 5.4, { color: K.sole, from: .8, to: .8 })).join(''), m)

/** Standing in a light wind, hugging a sketchbook. Feet near y = 1545, on an 800-wide page. */
export function standing(o = {}) {
  reseed(17); const H = 'translate(410 244) rotate(-6) scale(1.12)'; let s = `<ellipse cx="410" cy="1548" rx="214" ry="18" fill="#2b2a1c" opacity=".26"/>`
  s += group(hairBehind(600, -58), H)
  // legs, socks, shoes: weight on the near foot, the other a little ahead
  const leg = `${shape([[-30, 0], [32, 0], [26, 120], [20, 190], [-22, 190], [-28, 110]], K.skin, { shadeColor: K.skinShade, shade: [[[-50, -20], [50, -20], [46, 66], [-50, 88]]] })}${shape([[-31, 130], [0, 136], [31, 130], [27, 212], [-27, 212]], K.sock)}${line([[-28, 147], [0, 153], [28, 147]], 2.6, { op: .5 })}`
  s += group(leg, 'translate(494 1290) rotate(-5)') + group(shoe('translate(520 1508) rotate(-3)'), '') + group(leg, 'translate(356 1300) rotate(2)') + group(shoe('translate(352 1518)'), '')
  // the long skirt, carried to the left by the wind
  s += shape([[322, 770], [508, 770], [546, 890], [566, 1030], [582, 1190], [614, 1328], [584, 1352], [534, 1334], [482, 1366], [424, 1342], [358, 1372], [290, 1344], [212, 1362], [158, 1336], [176, 1290], [226, 1170], [264, 1030], [290, 890]], K.skirt, { shadeColor: K.skirtShade, op: .5, shade: [[[270, 780], [560, 760], [566, 852], [420, 880], [280, 856]], [[306, 900], [318, 1050], [296, 1210], [236, 1380], [130, 1380], [200, 1180]], [[402, 940], [416, 1100], [432, 1370], [366, 1380], [386, 1140]], [[496, 930], [534, 1100], [560, 1370], [496, 1370], [504, 1150]]] })
  for (const q of [[[340, 880], [316, 1040], [276, 1210], [242, 1340]], [[394, 900], [384, 1080], [366, 1240], [352, 1352]], [[446, 880], [468, 1060], [480, 1220], [484, 1346]], [[366, 1050], [338, 1200], [312, 1310]], [[504, 960], [540, 1130], [562, 1280]], [[270, 1110], [228, 1230], [196, 1310]], [[428, 1130], [432, 1240], [430, 1320]]]) s += line(q, 3.4, { from: 0 })
  // jumper: large, soft, gathered at the hem
  s += shape([[338, 404], [396, 420], [458, 402], [508, 436], [540, 560], [552, 700], [548, 806], [520, 836], [420, 850], [318, 838], [282, 806], [274, 700], [286, 560], [300, 440]], K.knit, { shadeColor: K.knitShade, op: .6, shade: [[[270, 540], [318, 600], [318, 760], [360, 860], [250, 860]], [[300, 770], [420, 800], [560, 760], [560, 870], [280, 870]]] })
  s += ink([[290, 800], [340, 818], [420, 826], [500, 816], [544, 796]], 3.4, { color: K.line, from: .3, to: .3 }); for (let i = 0; i < 17; i++) { const t = i / 16, x = 304 + t * 230, y = 822 + Math.sin(t * Math.PI) * 14; s += ink([[x, y - 6], [x + 1, y + 15]], 2.2, { color: K.line, op: .4, from: .5, to: .5 }) }
  // sketchbook held to the chest
  s += group(shape([[-104, -128, 1], [98, -128, 1], [98, 128, 1], [-104, 128, 1]], K.page, { w: 3.4 }) + shape([[-110, -134, 1], [92, -134, 1], [92, 122, 1], [-110, 122, 1]], K.book, { shadeColor: K.bookShade, shade: [[[-120, -140], [-82, -140], [-82, 140], [-120, 140]], [[-120, 40], [110, 20], [110, 140], [-120, 140]]] }) + ink([[-82, -132], [-82, 120]], 2.8, { color: K.line, op: .55 }) + ink([[8, -30], [6, -70], [10, -98]], 4, { color: K.page, from: .6 }) + [[-1, -62, -38], [1, -76, 34], [-1, -86, -30]].map(([d, y, r]) => group(`<path d="${path([[0, 0], [d * 13, -12], [d * 30, -8], [d * 18, 6]])}" fill="${K.page}"/>`, `translate(8 ${y})`)).join(''), 'translate(436 616) rotate(9)')
  // far arm, across the book from the right
  s += shape([[500, 430], [536, 470], [566, 560], [584, 650], [574, 706], [530, 724], [470, 712], [420, 690], [410, 658], [432, 640], [486, 648], [520, 640], [506, 580], [488, 510]], K.knit, { shadeColor: K.knitShade, shade: [[[590, 640], [560, 690], [480, 690], [404, 670], [404, 740], [600, 740]], [[486, 500], [510, 540], [530, 640], [500, 650], [484, 580]]] }) + line([[522, 640], [546, 632], [560, 612]], 3.2) + line([[520, 652], [548, 660], [566, 650]], 3)
  s += shape([[420, 648], [436, 652], [432, 694], [414, 690], [408, 668]], K.knitShade, { w: 3.4 }) + shape([[414, 654], [392, 648], [372, 656], [368, 672], [380, 686], [404, 690]], K.skin, { w: 3.6, shadeColor: K.skinShade, shade: [[[366, 676], [410, 680], [410, 700], [366, 700]]] }) + line([[374, 668], [388, 668]], 2.4, { from: .5, to: .2 }) + line([[378, 679], [392, 678]], 2.4, { from: .5, to: .2 })
  // near arm, underneath, holding the lower edge
  s += shape([[322, 420], [284, 452], [256, 550], [238, 660], [240, 742], [280, 776], [350, 780], [424, 772], [440, 744], [424, 722], [360, 722], [320, 704], [326, 620], [342, 520]], K.knit, { shadeColor: K.knitShade, shade: [[[230, 640], [262, 700], [330, 748], [440, 752], [440, 800], [220, 800]], [[330, 520], [312, 610], [316, 712], [344, 716], [350, 600]]] }) + line([[318, 706], [296, 690], [286, 666]], 3.2) + line([[322, 718], [296, 716], [274, 700]], 3)
  s += shape([[418, 720], [436, 722], [442, 748], [430, 774], [412, 772]], K.knitShade, { w: 3.4 }) + shape([[436, 728], [460, 722], [480, 728], [486, 744], [476, 760], [440, 766]], K.skin, { w: 3.6, shadeColor: K.skinShade, shade: [[[436, 752], [490, 748], [490, 776], [436, 776]]] }) + line([[480, 742], [466, 742]], 2.4, { from: .5, to: .2 }) + line([[476, 752], [462, 752]], 2.4, { from: .5, to: .2 })
  // neck and collar
  s += shape([[362, 340], [440, 334], [440, 398], [456, 420], [400, 440], [346, 422], [362, 402]], K.skin, { w: 3.8, shadeColor: K.skinShade, op: .75, shade: [[[350, 330], [450, 330], [446, 376], [400, 400], [356, 400]]] })
  s += shape([[340, 402], [368, 424], [402, 432], [438, 422], [460, 398], [474, 416], [446, 446], [402, 458], [358, 448], [326, 420]], K.knit, { w: 3.8, shadeColor: K.knitShade, shade: [[[320, 430], [402, 446], [480, 424], [480, 470], [320, 470]]] })
  for (let i = 0; i < 11; i++) { const t = i / 10, x = 342 + t * 118, y = 420 + Math.sin(t * Math.PI) * 22; s += ink([[x, y - 4], [x + (t - .5) * -6, y + 14]], 2.1, { color: K.line, op: .4, from: .5, to: .5 }) }
  s += group(ear() + face(o) + hairOver(500, 400) + crown(), H)
  return s + `<ellipse cx="750" cy="1546" rx="50" ry="7" fill="#2b2a1c" opacity=".24"/>` + group(tuft('guide', { turn: -.35, arms: [18, -150], lean: -3 }), 'translate(750 1546) scale(.44)')
}
/** Head and shoulders, for small places. */
export function bust(o = {}) {
  reseed(9)
  const body = shape([[-176, 400], [-160, 246], [-92, 190], [0, 206], [88, 188], [152, 240], [170, 400]], K.knit, { shadeColor: K.knitShade, shade: [[[-200, 230], [-110, 250], [-90, 400], [-200, 400]]] }) + shape([[-40, 104], [36, 98], [38, 164], [54, 186], [0, 206], [-56, 188], [-40, 168]], K.skin, { w: 3.8, shadeColor: K.skinShade, op: .75, shade: [[[-50, 96], [46, 94], [42, 142], [0, 164], [-46, 164]]] })
    + shape([[-62, 168], [-34, 190], [0, 198], [36, 188], [58, 164], [72, 182], [44, 212], [0, 224], [-44, 214], [-76, 186]], K.knit, { w: 3.8, shadeColor: K.knitShade, shade: [[[-80, 196], [0, 212], [80, 190], [80, 236], [-80, 236]]] })
  return `<clipPath id="bust"><path d="M-400 -400H300V270C190 314 90 326 0 326S-200 316 -300 280V-400Z"/></clipPath><g clip-path="url(#bust)">${group(hairBehind(520, -10) + body + group(ear() + face(o) + hairOver(440, 400) + crown(), 'rotate(-4)'), 'scale(.98)')}</g>`
}
/** A thin sheet of paper texture over flat colour, and edges that are not quite ruler-straight. */
const page = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><filter id="paper" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" result="a"/><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .14  .3 .2 0 0 -.21"/><feComposite in2="a" operator="in" result="g"/><feMerge><feMergeNode in="a"/><feMergeNode in="g"/></feMerge></filter></defs><g filter="url(#paper)">${body}</g></svg>`

if (process.argv[1].endsWith('ally.mjs')) {
  const root = new URL('../../', import.meta.url).pathname, { chromium } = createRequire(import.meta.url)('@playwright/test')
  const out = process.argv[2] ?? `${root}public/painted/ally`; mkdirSync(out, { recursive: true })
  const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch()), p = await b.newPage({ deviceScaleFactor: 2 })
  const shot = async (name, w, h, body) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>*{margin:0}body{background:transparent}svg{display:block}</style>${page(w, h, body)}`); await p.screenshot({ path: `${out}/${name}.png`, omitBackground: true }); execFileSync('cwebp', ['-quiet', '-q', '88', '-resize', String(w), String(h), `${out}/${name}.png`, '-o', `${out}/${name}.webp`]); if (!process.argv[2]) rmSync(`${out}/${name}.png`) }
  await shot('standing', 840, 1600, standing()); await shot('bust', 560, 580, group(bust(), 'translate(284 246)'))
  // The portrait over the lamp table: the same face, in front of the painted meadow.
  const sky = `data:image/webp;base64,${readFileSync(`${root}public/painted/plates/meadow.webp`).toString('base64')}`, inner = page(560, 720, group(bust(), 'translate(280 424) scale(1.18)'))
  await p.setViewportSize({ width: 560, height: 720 }); await p.setContent(`<style>*{margin:0}body{width:560px;height:720px;overflow:hidden;background:url(${sky}) 38% 40%/auto 128%}svg{display:block}</style>${inner}`); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/portrait.png` }); execFileSync('cwebp', ['-quiet', '-q', '84', '-resize', '420', '540', `${out}/portrait.png`, '-o', `${out}/portrait.webp`]); if (!process.argv[2]) rmSync(`${out}/portrait.png`)
  await b.close()
}
