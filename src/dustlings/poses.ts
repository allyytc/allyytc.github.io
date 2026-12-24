import type { Name, Pose, Prop } from './rig'
import { pose } from './rig'

const wave = (t: number, s: number, o = 0) => Math.sin(t * s + o), clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v) }
const between = (t: number, a: number, b: number, c: number, d: number) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)))
/** What a dustling can be doing. `work` is its own job. */
export type Act = 'rest' | 'work' | 'sleep' | 'glad' | 'warm' | 'startle' | 'hide' | 'puzzled' | 'peek' | 'sneeze' | 'trip' | 'wave' | 'carry'
export interface Moment { act: Act; /** seconds since it began */ t: number; /** its own running clock, never in step with the others */ clock: number; look: [number, number]; way: number; /** hop progress 0–1, or −1 on the ground */ hop: number; stretch: number; /** how much dust Lint has, how tall the plant is, and so on: 0–1 */ store?: number; blink?: boolean; still?: boolean }

/** The whole drawing for one moment. The same moment always gives the same drawing. */
export function posed(name: Name, m: Moment): Pose {
  const p = pose(), { t, clock: c, act } = m, still = !!m.still, air = m.hop >= 0, breathe = still ? 0 : wave(c, 2.1) * .012
  p.way = m.way; p.look = [...m.look]; p.sy = m.stretch + breathe; p.sx = 1 / Math.sqrt(p.sy)
  // An ear flicks now and then; both trail behind a hop.
  const flick = (o: number) => { const k = (c * .23 + o) % 1; return k < .05 ? Math.sin(k / .05 * Math.PI * 3) * .16 : 0 }
  if (!still) p.ears = [wave(c, 1.3) * .025 + flick(.1), wave(c, 1.1, 2) * .025 - flick(.62)]
  if (air) { const v = 1 - 2 * m.hop; p.ears = [p.ears[0] - v * .22, p.ears[1] + v * .22]; p.roll = -v * .1 * (m.way || 0) }
  if (m.blink) p.eyes = 'shut'
  const add = (...q: Prop[]) => p.props.push(...q)
  if (act === 'sleep') { const b = still ? 0 : wave(c, 1.25); p.eyes = 'shut'; p.sy = .84 + b * .025; p.sx = 1.09 - b * .012; p.look = [0, 1.3]; p.ears = [-.1 + b * .02, .1 - b * .02]; if (!still) for (const i of [0, 1, 2]) { const k = (c * .22 + i / 3) % 1; add({ part: 'zed', x: 96 + k * 44 + Math.sin(k * 6 + i) * 7, y: -165 - k * 90, turn: Math.sin(k * 5) * .25, size: .5 + k * .7, alpha: Math.sin(k * Math.PI) * .9, front: true, free: true }) } }
  else if (act === 'glad') { p.eyes = 'glad'; p.blush = .8; const b = Math.abs(wave(t, 6)) * clamp(1.6 - t); p.lift = b * 34; p.sy += b * .06; p.ears = [-b * .16, b * .16] }
  else if (act === 'warm') { const b = wave(c, 1.6); p.eyes = c % 7 < 5.4 ? 'glad' : 'open'; p.blush = .5; const x = m.way * 60; p.paws = [[x - 26, -62 + b * 2], [x + 26, -62 - b * 2]] }
  else if (act === 'startle') { const k = Math.exp(-t * 4); p.eyes = 'wide'; p.mouth = 'oh'; p.sy = 1 + k * .22 - Math.exp(-t * 14) * .3; p.sx = 1 / Math.sqrt(p.sy); p.ears = [-.12 - k * .18, .12 + k * .18]; if (t < 1) add({ part: 'lines', x: 118, y: -210, turn: .5, size: .9, alpha: 1 - t, front: true }) }
  else if (act === 'hide') { const k = ease(t * 3); p.sy = 1 - k * .16; p.sx = 1 + k * .07; p.eyes = 'shut'; p.paws = [[-28, -118 * k - 20], [28, -118 * k - 20]]; p.ears = [-k * .2, k * .2] }
  else if (act === 'puzzled') { p.roll = wave(t, 2.2) * .09; p.look = [wave(t, 1.7), -.6]; p.ears = [-.1 + wave(t, 3) * .1, -.16]; p.eyes = m.blink ? 'shut' : 'open' }
  else if (act === 'peek') { p.paws = [[-46, -14], [46, -14]]; p.look = [m.look[0], m.look[1] - .2] }
  else if (act === 'wave') { const b = wave(t, 9); p.eyes = 'glad'; p.blush = .7; p.paws = [[118, -118 + b * 13], null]; p.roll = .05 + b * .012 }
  else if (act === 'sneeze') { const up = between(t, 0, .7, .75, .85), out = t > .78 ? Math.exp(-(t - .78) * 3.4) : 0; p.eyes = t < 1.5 ? 'shut' : 'wide'; p.mouth = t < .78 ? 'oh' : 'small'; p.sy = 1 + up * .13 - out * .24; p.sx = 1 / Math.sqrt(p.sy); p.roll = -up * .1 + out * .1; if (t > .76) for (let i = 0; i < 9; i++) { const a = -2.9 + i * .33, k = clamp((t - .76) / 1.5); add({ part: `dust${i % 3}`, x: Math.cos(a) * (60 + 190 * ease(k * 1.4)), y: -90 + Math.sin(a) * (30 + 150 * ease(k * 1.3)) + k * k * 120, turn: i + k * 2, size: .5 + (i % 3) * .14, alpha: 1 - k * k, front: true }) } }
  if (act === 'work' || act === 'trip' || act === 'carry') job(name, p, m, add)
  return p
}

/** The jobs. Each has its own rhythm and small mishaps. */
function job(name: Name, p: Pose, { t, clock: c, act, store = 0, still, hop }: Moment, add: (...q: Prop[]) => void) {
  const f = still ? 0 : 1
  if (name === 'ember') { // pokes the fire, then holds out its paws
    const k = c % 9, poke = k < 5 ? 1 : 0, q = poke * Math.max(0, wave(c, 2.4)) ** 2 * f
    if (act === 'carry') { add({ part: 'log', x: 0, y: -58, turn: -.05, front: true }); p.paws = [[-34, -42], [34, -42]]; return }
    if (poke) { add({ part: 'twig', x: 88 + q * 20, y: -66, turn: 1.12 + q * .1, front: true, size: 1.05 }, { part: 'coal', x: 166 + q * 20, y: -101 + q * 8, size: .7 + q * .5, alpha: .55 + q * .45, front: true, glow: true }); p.paws = [[92 + q * 20, -64], null]; p.look[0] += .5; p.sx += q * .03 }
    else { p.eyes = 'glad'; const b = wave(c, 3) * 2 * f; p.paws = [[62, -78 + b], [102, -76 - b]] }
  } else if (name === 'lint') { // rolls over and over, gathering dust
    const n = Math.round(store * 8); p.fluff = 1 + store * .22; const spots = [[-70, -58], [38, -44], [84, -96], [-26, -130], [66, -140], [-98, -104], [4, -84], [100, -48]]; for (let i = 0; i < n; i++) add({ part: `dust${i % 3}`, x: spots[i][0], y: spots[i][1], turn: i, size: .62 + (i % 2) * .16, front: true })
    p.eyes = 'glad'; p.mouth = 'small'; if (hop < 0 && f) p.roll = wave(c, 2) * .16
  } else if (name === 'bristle') {
    if (act === 'trip') { const k = ease(t / .35), up = ease((t - 2) / .5), d = k * (1 - up); p.roll = 1.25 * d; p.lift = Math.sin(clamp(t / .35) * Math.PI) * 26 + d * 34; p.eyes = t < 2 ? 'shut' : 'wide'; p.mouth = 'oh'; p.ears = [d * .3, d * .3]; add({ part: 'broom', x: 110 + 60 * d, y: -6, turn: .2 + 1.3 * d, front: true, free: true }); if (t < 2) for (const i of [0, 1, 2]) add({ part: 'spark', x: Math.cos(t * 4 + i * 2.1) * 62 + 74, y: -176 + Math.sin(t * 4 + i * 2.1) * 16, size: .55, front: true, free: true, alpha: k }); return }
    const q = wave(c, 3.4) * f; add({ part: 'broom', x: 80 + q * 20, y: -4, turn: -.24 + q * .2, front: true }); p.paws = [[74 + q * 5, -78], [94 + q * 7, -106]]; p.roll = q * .03; p.look[0] += .4; if (hop < 0) for (let i = 0; i < 3; i++) { const k = (c * .54 + i / 3) % 1; add({ part: `dust${i}`, x: 118 + k * 60, y: -16 - Math.sin(k * 3.1) * 30, size: .4 + k * .2, alpha: f * Math.sin(k * 3.1) * .8, front: true }) }
  } else if (name === 'sprout') { // tips the can; the plant stands taller for it
    const pour = f * between(c % 7, .6, 1.2, 3.8, 4.4), g = still ? .85 : store; if (hop < 0 && act !== 'carry') { add({ part: 'pot', x: 196, y: 0, free: true, size: .95 }, { part: 'stem', x: 196, y: -46, sy: .35 + g * .85, sx: .9, free: true }); for (const [i, y] of [22, 44, 62].entries()) { const o = clamp(g * 3.4 - i * .8); if (o > .02) for (const q of [-1, 1]) add({ part: 'leaf', x: 196, y: -46 - y * (.35 + g * .85), turn: q > 0 ? -.45 - wave(c, 1.5, i) * .05 * f : Math.PI + .45 + wave(c, 1.5, i) * .05 * f, size: o * (.86 - i * .16), sy: q, free: true }) } }
    add({ part: 'can', x: 92, y: -78 - pour * 20, turn: pour * .42, front: true }); p.paws = [[66, -76 - pour * 16], null]; p.look[0] += .6; if (pour > .7) for (let i = 0; i < 5; i++) { const k = (c * 1.7 + i / 5) % 1; add({ part: 'drop', x: 152 + k * 30, y: -80 + k * k * 46, size: .8, alpha: 1 - k * .5, front: true }) } if (c % 7 > 5) p.eyes = 'glad'
  } else if (name === 'pippin') {
    const heavy = c % 16 > 9 && act !== 'carry'; if (heavy) { const k = (c % 16 - 9) / 7, up = f * between(k, .1, .3, .62, .72), sh = up * wave(c, 26) * 2.4; add({ part: 'tome', x: 40 + sh, y: -20 - up * 62, turn: -.05 + sh * .02 - up * .06, front: true }); p.paws = [[-14 + sh, -14 - up * 62], [92 + sh, -14 - up * 62]]; p.eyes = up > .4 ? 'shut' : 'open'; p.sy -= up * .07; p.sx += up * .05; if (up > .6) add({ part: 'drop', x: -92, y: -196, size: .9, front: true }) }
    else { const q = wave(c, 1.8) * f; add({ part: 'books', x: 104, y: act === 'carry' ? -34 : 0, turn: q * .012, front: true, free: act !== 'carry' }); p.paws = [[62, -66 + q * 3], null]; p.look[0] += .6 }
  } else if (name === 'pebble') { add({ part: 'letter', x: p.way * 30 + 6, y: -72 + wave(c, 2) * 2 * f, turn: -.09 + wave(c, 1.6) * .03 * f, front: true }); p.mouth = 'none' }
  else if (name === 'doodle') {
    if (hop >= 0 || act === 'carry') { add({ part: 'pencil', x: 78, y: -46, turn: .5, front: true }); p.paws = [[84, -64], null]; return }
    const q = c % 10; add({ part: 'jar', x: 158, y: 0, front: true, free: true }); if (q < 6) { const a = f * wave(c, 7) * 7, b = f * wave(c, 4.3) * 5; add({ part: 'pencil', x: 84 + a + 26, y: -20 + b * .4 - 82, turn: Math.PI + .42 + a * .012, front: true }); p.paws = [[98 + a, -62 + b * .4], null]; p.look = [1.2, 1.1] } else { p.eyes = 'glad'; p.paws = [[122, -46], null] }
  } else if (name === 'misty') { const a = c * 4.2 * f, x = 110 + Math.cos(a) * 20, y = -150 + Math.sin(a) * 17; add({ part: 'cloth', x, y, turn: Math.cos(a) * .14, front: true }); p.paws = [[x - 24, y + 22], null]; p.look = [1, -.7]; p.sy += .02; const k = c * .5 % 1; for (const i of [0, 1]) add({ part: 'spark', x: 150 + i * 34, y: -226 + i * 52, size: Math.sin(((k + i * .5) % 1) * Math.PI) * .95 * (still ? .8 : 1) + (still ? .2 : 0), front: true, glow: true }) }
  else { // Dozy: awake just long enough to lift the lantern, then the eyes close
    const k = c % 12, nod = still ? .4 : k > 6 ? ease((k - 6) / 3) * (1 - Math.max(0, wave(k, 3)) ** 8 * .5) : 0; add({ part: 'lantern', x: 176, y: -4 - (1 - nod) * 12, turn: wave(c, 1.4) * .04 * f, free: true, front: true, glow: true }, { part: 'coal', x: 176, y: -44 - (1 - nod) * 12, size: 4.6 + wave(c, 5) * .12 * f, alpha: .34, free: true, glow: true }); p.paws = [[132, -46], null]; p.sy -= nod * .08; p.look = [.3, nod * 1.4]; if (nod > .35) p.eyes = 'shut' }
}
