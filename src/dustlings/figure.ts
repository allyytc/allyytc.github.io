import { Group, Mesh, Quaternion, SphereGeometry, TorusGeometry, Vector3, MeshBasicMaterial, Color } from 'three'
import type { BufferGeometry } from 'three'
import { cast } from './cast'
import type { Name } from './cast'
import { body, core, ear, Fur, lamp, puffs, skins, surface } from './fur'
import type { Core, Skins } from './fur'
import type { Pose, Prop } from './rig'
import { Thing } from './things'

const DUST = [{ r: 8, color: '#d8cbbc', tip: '#efe6da' }, { r: 10, color: '#e0d4c5', tip: '#f8f0e5' }, { r: 14, color: '#cfc2b4', tip: '#e8ddd1' }] as const
const made = new Map<string, Skins>(), once = (key: string, f: () => Skins) => { let g = made.get(key); if (!g) made.set(key, g = f()); return g }
let arc: BufferGeometry | undefined, bead: BufferGeometry | undefined
/** Which way round and how it is moving, on top of its pose: `side` −1 or 1 mirrors what it holds, `yaw` turns the body (0 faces the viewer), `tumble` rolls it forward. */
export interface Stand { side: number; yaw: number; swing: number; tumble: number; clock: number }

/** One dustling as a real little body in space: fur, two ears, a tail, a face and whatever it is holding. */
export class Figure {
  readonly group = new Group(); readonly light = lamp(); readonly sway = { value: new Vector3() }
  private clock = { value: 0 }; private squash = new Group(); private lean = new Group(); private turn = new Group(); private hold = new Group(); private free = new Group(); private face = new Group()
  private core: Core; private coat: Fur; private furs: Fur[] = []; private ears: Group[]; private paws: Group[]; private eyes: { open: Mesh; arc: Mesh }[]; private mouth: Mesh; private oh: Mesh; private ink: MeshBasicMaterial
  private pool = new Map<string, { group: Group; thing: Thing | Fur; busy: boolean }[]>()
  constructor(readonly name: Name, private count: number) {
    const b = cast[name], c = this.core = core(b.w, b.h, b.wild), shared = { clock: this.clock, sway: this.sway }, coat = { color: b.color, tip: b.tip, pink: b.pink }, seed = name.length * 3 + name.charCodeAt(0)
    const fur = (g: Skins, reach: number, order: number, into: Group, thick = 1) => { const f = new Fur(g, { ...coat, reach, thick }, this.light, shared, order); into.add(...f.meshes); this.furs.push(f); return f }
    const few = Math.max(5, Math.round(count * .42))
    this.coat = fur(once(`${name}${count}`, () => skins(body(c, seed), count)), c.fur, 4, this.turn); this.coat.own.high.value = b.h * .42
    this.ears = b.ears.map((e, i) => { const g = new Group(); g.position.set(e.at[0], e.at[1], e.lop ? c.z * .12 : -6); g.rotation.y = e.lop ? Math.sign(e.at[0]) * .5 : Math.sign(e.at[0]) * .12; fur(once(`${name}.ear${i}.${few}`, () => skins(ear(e.line, e.wide, !!e.lop), few)), 11, 3, g, 1.1).own.high.value = 0; this.turn.add(g); return g })
    const tail = new Group(); tail.position.set(0, b.h * .27, -c.z - 4); fur(once(`tail${few}`, () => skins(puffs([{ at: [0, 0, 0], r: 24 }]), few)), 24, 3, tail).own.high.value = 0; this.turn.add(tail)
    this.paws = [0, 1].map(() => { const g = new Group(); fur(once(`paw${few}`, () => skins(puffs([{ at: [0, 0, 0], r: 15, flat: .86 }]), few)), 10, 3, g, 1.1).own.high.value = 0; this.hold.add(g); return g })
    // A tiny face: two beads and a small upside-down smile, set into the short fur.
    this.ink = new MeshBasicMaterial({ color: b.pale ? '#fff3df' : '#33271f' }); bead ??= new SphereGeometry(1, 14, 12); arc ??= new TorusGeometry(1, .24, 8, 16, Math.PI)
    const shine = new MeshBasicMaterial({ color: b.pale ? '#ffffff' : '#fff6e8' }); this.shine = shine
    const mesh = (g: BufferGeometry, at: Group, m = this.ink) => { const k = new Mesh(g, m); k.raycast = () => {}; at.add(k); return k }, y = b.h * .55, set = (x: number, y0: number) => surface(c, x, y0) + c.fur * .2
    this.eyes = [-1, 1].map(q => { const g = new Group(), x = q * 28; g.position.set(x, y, set(x, y)); g.rotation.y = q * .24; this.face.add(g); const open = mesh(bead!, g); open.scale.set(6.6, 8, 4); if (!b.pale) { const s = mesh(bead!, open as unknown as Group, shine); s.position.set(-.34, .42, .78); s.scale.set(.26, .24, .2) } const a = mesh(arc!, g); a.scale.set(9.5, 7.5, 9); return { open, arc: a } })
    this.mouth = mesh(arc, this.face); this.mouth.position.set(0, y - 17, set(0, y - 17) + 1); this.mouth.scale.set(4.2, 3.4, 6); this.oh = mesh(bead, this.face); this.oh.position.set(0, y - 19, set(0, y - 19)); this.oh.scale.set(4.6, 6, 3); this.coat.own.cheek.value.set(56, y - 24, surface(c, 56, y - 24) + c.fur * .3)
    this.turn.add(this.face); this.squash.add(this.turn, this.hold); this.lean.add(this.squash); this.group.add(this.lean, this.free)
  }
  private shine: MeshBasicMaterial
  /** Just in front of the fur at a place on the body, for paws and carried things. */
  private front(x: number, y: number) { const c = this.core; return Math.max(24, surface(c, Math.max(-c.x * .92, Math.min(c.x * .92, x)), Math.max(c.mid - c.down * .8, y)) + c.fur * .42) }
  private place(q: Prop) {
    const dust = q.part.startsWith('dust') ? DUST[Number(q.part[4])] : null, list = this.pool.get(q.part) ?? this.pool.set(q.part, []).get(q.part)!; let it = list.find(l => !l.busy)
    if (!it) { const group = new Group(), few = Math.max(5, Math.round(this.count * .4)), thing = dust ? new Fur(once(`${q.part}.${few}`, () => skins(puffs([{ at: [0, 0, 0], r: dust.r * .7 }, { at: [dust.r * .8, -dust.r * .25, 2], r: dust.r * .4 }, { at: [-dust.r * .75, -dust.r * .1, -2], r: dust.r * .5 }]), few)), { color: dust.color, tip: dust.tip, reach: dust.r * 1.2, thick: .9 }, this.light, { clock: this.clock, sway: this.sway }, 5) : new Thing(q.part, this.light); if (thing instanceof Fur) thing.own.high.value = 0; group.add(...thing.meshes); it = { group, thing, busy: false }; list.push(it) }
    it.busy = true; const g = it.group, home = q.free ? this.free : this.hold; if (g.parent !== home) home.add(g); g.visible = true
    const deep = { books: 26, tome: 30, letter: 16, broom: 14, log: 12, jar: 20, lantern: 26, can: 16, cloth: 12 }[q.part] ?? 4, k = q.size ?? 1
    g.position.set(q.x, -q.y, q.part === 'pot' || q.part === 'stem' || q.part === 'leaf' ? 20 : q.part === 'coal' ? (q.front ? 40 : -20) : q.front ? (q.free ? Math.max(30, this.front(q.x, -q.y) * .6) : this.front(q.x, -q.y + (q.part === 'broom' || q.part === 'pencil' ? 70 : 0))) + deep : -20); g.rotation.set(0, q.part === 'can' ? -.25 : q.part === 'books' ? -.22 : 0, -(q.turn ?? 0)); g.scale.set(k * (q.sx ?? 1), k * Math.abs(q.sy ?? 1), k * (q.sx ?? 1)); if (q.part === 'leaf' && (q.sy ?? 1) < 0) g.rotation.set(Math.PI, 0, (q.turn ?? 0)); const alpha = Math.min(1, q.alpha ?? 1)
    if (it.thing instanceof Fur) { it.thing.own.opacity.value = alpha; it.thing.meshes[0].visible = false } else it.thing.alpha(alpha)
  }
  private q = new Quaternion(); private e = new Quaternion(); private up = new Vector3(0, 1, 0); private right = new Vector3(1, 0, 0); private ahead = new Vector3(0, 0, 1)
  set(p: Pose, s: Stand) {
    const b = cast[this.name], W = p.sx * p.fluff, H = p.sy * p.fluff, mid = b.h * .42 * H; this.clock.value = s.clock
    this.lean.position.set(0, 0, 0); this.lean.quaternion.setFromAxisAngle(this.ahead, -p.roll * s.side); if (s.tumble) this.lean.quaternion.multiply(this.q.setFromAxisAngle(this.up, s.yaw)).multiply(this.e.setFromAxisAngle(this.right, s.tumble)).multiply(this.q.setFromAxisAngle(this.up, -s.yaw))
    this.right.set(0, -mid, 0).applyQuaternion(this.lean.quaternion); this.lean.position.set(this.right.x, mid + this.right.y + p.lift, this.right.z); this.right.set(1, 0, 0)
    this.squash.scale.set(W, H, W); this.turn.rotation.set(Math.max(-.2, Math.min(.2, p.look[1] * .1)), s.yaw + p.look[0] * .2 * s.side, 0, 'YXZ'); this.hold.scale.x = this.free.scale.x = s.side; this.hold.rotation.y = s.swing; this.free.rotation.y = s.swing
    this.ears.forEach((g, i) => { g.rotation.z = -p.ears[i]; g.rotation.x = b.ears[i].lop ? 0 : -Math.abs(p.ears[i]) * .5 })
    this.face.position.set(p.look[0] * 5 * s.side, -p.look[1] * 5, 0)
    for (const e of this.eyes) { const open = p.eyes === 'open' || p.eyes === 'wide', k = p.eyes === 'wide' ? 1.24 : 1; e.open.visible = open; e.arc.visible = !open; e.open.scale.set(6.6 * k, 8 * k, 4); e.arc.rotation.z = p.eyes === 'glad' ? 0 : Math.PI; e.arc.position.y = p.eyes === 'glad' ? -3 : 3 }
    this.mouth.visible = p.mouth === 'small'; this.oh.visible = p.mouth === 'oh'; this.coat.own.blush.value = p.blush * (b.pale ? .55 : 1)
    this.paws.forEach((g, i) => { const q = p.paws[i]; g.visible = Boolean(q); if (q) { const f = this.front(q[0], -q[1]); g.position.set(q[0], -q[1], f + (Math.abs(q[0]) > this.core.x ? 0 : 4)) } })
    for (const l of this.pool.values()) for (const i of l) i.busy = false
    for (const q of p.props) if ((q.alpha ?? 1) > .02) this.place(q)
    for (const l of this.pool.values()) for (const i of l) if (!i.busy) i.group.visible = false
  }
  /** The light it stands in: a soft all-round colour, and one stronger light from a side. */
  lightBy(ambient: Color, key: Color, toward: Vector3) { this.light.ambient.value.copy(ambient); this.light.key.value.copy(key); this.light.toward.value.copy(toward).normalize() }
  dispose() { this.furs.forEach(f => f.dispose()); this.ink.dispose(); this.shine.dispose(); for (const l of this.pool.values()) for (const i of l) i.thing.dispose() }
}
