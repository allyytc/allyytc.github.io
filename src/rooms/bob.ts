import { BufferAttribute, MathUtils, Matrix4, Vector3 } from 'three'
import type { Mesh, Object3D } from 'three'
import { awards } from '../content/awards'
import pinboard from './community-board.json' with { type: 'json' }
import type { Vec3 } from '../studio/cameraViews'
import { guide } from './guide'
import { honours, mantel } from './mantel'
import { house } from './place'
import type { Painted } from './place'
import { shelf } from './shelf'

/**
 * Whatever can be opened bobs; nothing else in the house does. The things are part of the big painted shapes, so each is found once by where
 * it stands (every loose piece lying wholly inside its box) and its corners are given a number; the paint shader then moves that number's
 * corners together. It costs no extra download and no extra drawing.
 */
interface Loose { id: string; /** middle of its foot, or for something hung up the nail it swings from */ at: Vec3; /** wide, tall, deep */ box: Vec3; turn?: number; /** how high it bobs, in metres */ rise: number; /** how far it rocks, in degrees */ sway: number; hung?: boolean; /** a shape of its own in the model, by name */ mesh?: string }
const D = Math.PI / 180, tile = (id: string, x: number, turn: number): Loose => ({ id, mesh: id, at: [x, 1.31, -2.145], box: [.29, .29, .15], turn: turn * D, rise: .034, sway: 5 })
export const loose: Record<Painted, readonly Loose[]> = {
  living: [
    ...awards.map((a): Loose => { const { at, box } = mantel[a.id]; return { id: a.id, mesh: a.id, at: [at[0], at[1] - box[1] / 2, at[2]], box, rise: .04, sway: 5 } }),
    { id: 'about', at: [2.71, .58, .135], box: [.2, .28, .26], turn: -35 * D, rise: .035, sway: 5 },
    { id: 'laptop', at: [-1.42, .435, -.37], box: [.52, .3, .54], turn: 35 * D, rise: .035, sway: 2.5 },
    { id: 'map', at: [-2.14, 2.2, -2.85], box: [1.06, .74, .1], rise: 0, sway: 2.2, hung: true },
  ],
  study: [
    tile('github', 1.9, -3), tile('linkedin', 2.27, -9),
    { id: 'computer', at: [.4, .768, -1.98], box: [.8, .64, .3], rise: .022, sway: 1.4 },
    { id: 'printer', at: [1.89, .795, -1.96], box: [.5, .52, .66], turn: 5 * D, rise: .022, sway: 1.8 },
    { id: 'letter', at: [2.38, .815, -1.95], box: [.36, .26, .16], rise: .04, sway: 5 },
  ],
  community: [
    ...pinboard.cards.map((c): Loose => ({ id: c.id, at: [pinboard.board.x + c.x, pinboard.board.y + c.y + .235, 2.46], box: [.54, .54, .09], rise: 0, sway: 3.4, hung: true })),
    { id: 'community', at: [pinboard.board.x, 2.35, 2.46], box: [1.3, .3, .16], rise: .02, sway: 1.2 },
  ],
  sitting: [
    { id: 'archive', at: [-3.58, .325, 5.21], box: [.36, .4, .26], turn: 46 * D, rise: .04, sway: 4 },
    { id: 'archive-skills', at: [-3.35, .325, 4.97], box: [.36, .4, .26], turn: 60 * D, rise: .04, sway: 4 },
  ],
  art: [
    { id: 'design', at: [-3.48, .63, 4.98], box: [1.12, 1.0, .34], turn: 152 * D, rise: .028, sway: 1.6 },
    { id: 'stickers', at: [-1.9, .735, 4.78], box: [.5, .12, .7], turn: -90 * D, rise: .04, sway: 2.6 },
  ],
}
/** Where each numbered thing is just now, in its room's own space; the paint shader reads these. */
export const SLOTS = Object.fromEntries(Object.keys(loose).map(room => [room, Array.from({ length: 10 }, () => new Matrix4())])) as Record<Painted, Matrix4[]>
/** How high each thing has risen, for the real buttons that lie over some of them. */
export const height: Record<string, number> = {}
/** What is being pointed at. */
export const touched = { now: null as string | null }

/** Gives the corners of everything loose in this shape their number. */
export function mark(mesh: Mesh, room: Painted) {
  const g = mesh.geometry, P = g.attributes.position, I = g.index, n = P.count; if (g.attributes.aBob) return
  const own = new Float32Array(n); g.setAttribute('aBob', new BufferAttribute(own, 1))
  mesh.updateMatrix(); const v = new Vector3(), name = mesh.name.toLowerCase(), whole = loose[room].findIndex(l => l.mesh && name.includes(l.mesh)); if (whole >= 0) { own.fill(whole + 1); return }
  if (!I) return
  // First everything that comes near any of the boxes is set aside, so that each box has only a little to look through.
  const boxes = loose[room].map((l, slot) => { const reach = Math.hypot(l.box[0], l.box[2]) / 2, low = l.at[1] - (l.hung ? l.box[1] - .04 : 0); return { l, slot, reach, low, high: low + l.box[1] } }).filter(b => !b.l.mesh)
  const near = new Int32Array(n).fill(-1), spots: number[] = []
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mesh.matrix); for (const b of boxes) if (v.y >= b.low && v.y <= b.high && Math.abs(v.x - b.l.at[0]) <= b.reach && Math.abs(v.z - b.l.at[2]) <= b.reach) { near[i] = spots.length / 3; spots.push(v.x, v.y, v.z); break } }
  if (!spots.length) return
  const corner = I.array, sides: number[] = [], piece = new Int32Array(spots.length / 3); for (let t = 0; t < corner.length; t += 3) { const a = near[corner[t]], b = near[corner[t + 1]], c = near[corner[t + 2]]; if (a >= 0 || b >= 0 || c >= 0) sides.push(a, b, c) }
  const numbers = new Uint8Array(piece.length)
  for (const { l, slot, low, high } of boxes) {
    const c = Math.cos(l.turn ?? 0), s = Math.sin(l.turn ?? 0), [w, , d] = l.box, same = new Map<number, number>(), up: number[] = [], held = new Set<number>()
    const root = (a: number) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a }
    piece.fill(-1)
    for (let i = 0; i < piece.length; i++) {
      const x = spots[i * 3], y = spots[i * 3 + 1], z = spots[i * 3 + 2]; if (y < low || y > high) continue; const dx = x - l.at[0], dz = z - l.at[2]; if (Math.abs(dx * c - dz * s) > w / 2 || Math.abs(dx * s + dz * c) > d / 2) continue
      const key = (Math.round(x * 5e3) + 65536) * 2 ** 34 + (Math.round(y * 5e3) + 65536) * 2 ** 17 + Math.round(z * 5e3) + 65536; let p = same.get(key); if (p === undefined) { p = up.length; up.push(p); same.set(key, p) } piece[i] = p
    }
    if (!up.length) continue
    for (let t = 0; t < sides.length; t += 3) { // corners that share a side belong together; a piece with a corner outside the box is not loose
      let first = -1, out = false; for (let k = 0; k < 3; k++) { const p = sides[t + k] < 0 ? -1 : piece[sides[t + k]]; if (p < 0) out = true; else if (first < 0) first = p; else up[root(p)] = root(first) }
      if (out && first >= 0) held.add(first)
    }
    const stuck = new Set([...held].map(root)); for (let i = 0; i < piece.length; i++) if (piece[i] >= 0 && !stuck.has(root(piece[i]))) numbers[i] = slot + 1
  }
  for (let i = 0; i < n; i++) if (near[i] >= 0) own[i] = numbers[near[i]]
}

/** On a phone everything is drawn small and nothing can be hovered over, so it bobs further. */
const reach = typeof innerWidth !== 'undefined' && innerWidth <= 600 ? 1.5 : 1
const lively: Record<string, { on: number; hot: number }> = {}, there = new Matrix4(), turn = new Matrix4(), back = new Matrix4(), axis = new Vector3(), riding = new Map<Object3D, { room: Painted; slot: number }>()
/** Something drawn separately that belongs to one of the things, such as the picture on the computer's screen, goes along with it. */
export function ride(object: Object3D, room: Painted, id: string) { object.matrixAutoUpdate = false; riding.set(object, { room, slot: loose[room].findIndex(l => l.id === id) }); return () => { riding.delete(object) } }
/** Moves everything in one room. Each thing keeps its own time; it rises, rocks to one side, lands level, and rocks to the other. True while it still has to settle. */
export function stir(room: Painted, t: number, delta: number, still: boolean, resting?: string) {
  const here = house.now === room && guide.climb === null && guide.walk === null; let moving = false
  loose[room].forEach((l, i) => {
    const s = lively[l.id] ??= { on: 0, hot: 0 }, hot = here && (touched.now === l.id || honours.hot === l.id || shelf.hot === l.id) ? 1 : 0, on = here && !still && resting !== l.id ? 1 : 0, dt = Math.min(delta, .05)
    s.on = MathUtils.damp(s.on, on, 3, dt); s.hot = still ? hot : MathUtils.damp(s.hot, hot, 9, dt); if (Math.abs(s.hot - hot) > .004 || Math.abs(s.on - on) > .004) moving = true
    const a = t * (2.3 + (i * .618 % 1) * .8) + i * 2.4, up = (.5 - .5 * Math.cos(a)) * s.on, rise = l.rise * reach * (up + s.hot * .7), lean = l.sway * D * Math.sqrt(reach) * (Math.sin(a / 2) * s.on * (1 + s.hot * .5) + Math.sin(t * 11) * s.hot * (still ? 0 : .22)), give = l.hung ? 0 : .03 * Math.sin(a) * s.on * (l.rise > .03 ? 1 : .3)
    height[l.id] = rise
    const m = SLOTS[room][i]; axis.set(Math.sin(l.turn ?? 0), 0, Math.cos(l.turn ?? 0))
    there.makeTranslation(l.at[0], l.at[1] + rise, l.at[2]); turn.makeRotationAxis(axis, lean).scale(axis.set(1 - give * .5 + (l.hung ? s.hot * .05 : 0), 1 + give + (l.hung ? s.hot * .05 : 0), 1 - give * .5)); back.makeTranslation(-l.at[0], -l.at[1], -l.at[2])
    m.copy(there).multiply(turn).multiply(back)
  })
  for (const [o, r] of riding) if (r.room === room) { o.updateMatrix(); o.matrix.premultiply(SLOTS[room][r.slot]); o.matrixWorldNeedsUpdate = true }
  return moving
}
if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__loose = loose
