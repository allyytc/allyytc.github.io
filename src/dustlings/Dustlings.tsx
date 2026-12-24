import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CanvasTexture, Color, CustomBlending, DstColorFactor, Group, MathUtils, Mesh, MeshBasicMaterial, OneFactor, PlaneGeometry, ShaderMaterial, Vector3, ZeroFactor } from 'three'
import type { Camera } from 'three'
import { door } from '../cottage/plan'
import type { Vec3 } from '../studio/cameraViews'
import { seeded, smooth } from '../world/journey'
import { guide, hearthside, wayIn } from '../rooms/guide'
import type { Errand } from '../rooms/guide'
import { house, probes } from '../rooms/place'
import type { Painted } from '../rooms/place'
import { footing } from '../rooms/stairs'
import type { Lead } from '../rooms/stairs'
import type { Name } from './cast'
import { Figure } from './figure'
import { Fur, lamp, puffs, skins } from './fur'
import { posed } from './poses'
import type { Act, Moment } from './poses'
import { sketch, sketchCount } from './sketches'
import { letter, useDustlings } from './store'

/** One thing on a dustling's round: hop to a spot, then do something there for a while (seconds, from–to). `face` is a direction in the room. */
export interface Step { to?: Vec3; /** in one jump, whatever lies between */ leap?: boolean; act?: Act; for?: readonly [number, number]; face?: number }
export interface Life { name: Name; at: Vec3; face: number; round: readonly Step[]; size?: number; guide?: boolean; /** keeps near another and tidies up after it */ follows?: Name; /** where it dives when it is startled */ hideout?: Vec3 }
/** The light of a room as the dustlings feel it: a general colour, and lamps, fires and windows that are warmer or cooler close by. */
export interface Light { all: string; lamps: readonly { at: Vec3; color: string; reach: number; power: number }[] }

let disc: CanvasTexture | undefined
export const softDisc = () => { if (disc) return disc; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.45, '#ffffff90'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return disc = new CanvasTexture(c) }
let foot: CanvasTexture | undefined
/** The shadow right under a body: dark in the middle, gone at the rim. It is multiplied onto the floor in a warm brown, so sunny boards darken to amber and never to green. */
const underfoot = () => { if (foot) return foot; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#ffffffd8'); g.addColorStop(.74, '#ffffff58'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return foot = new CanvasTexture(c) }
/** Deep amber where it is darkest and lighter amber toward the rim: the floor keeps its own warmth all the way out. */
const shade = () => new ShaderMaterial({ uniforms: { uMap: { value: underfoot() }, uDeep: { value: 0 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40, blending: CustomBlending, blendSrc: DstColorFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D uMap; uniform float uDeep; varying vec2 vUv; void main() { gl_FragColor = vec4(pow(vec3(.3, .165, .1), vec3(texture2D(uMap, vUv).a * uDeep)), 1.); }' })
const up = new Vector3(0, 1, 0), UNIT = 1 / 300, nearest = (angle: number, to: number) => to + Math.atan2(Math.sin(angle - to), Math.cos(angle - to))

/** The pointer, shared by all of them; far away when there is none. */
const pointer = { x: -1e4, y: -1e4, seen: 0, tap: 0, tapX: 0, tapY: 0 }
/** Little heaps that Bristle leaves and Lint collects. */
interface Heap { mesh: Group; pos: Vector3; size: number; want: number }
/** Little drawings that Doodle leaves on the floor. The oldest fades when there is another to make. */
interface Note { mesh: Mesh; show: number; want: number; made: number }

/** There is one guide, though every room keeps a place for it: where it was last seen, in the house, and how big. Whichever room shows it next carries on from there. */
const shown = { room: null as Painted | null, pos: new Vector3(), size: .3 }

class Dustling {
  mesh = new Group(); figure: Figure; shadow: Mesh; pos: Vector3; act: Act = 'rest'; hop = -1; asleep = false; readonly size: number
  private yaw = 0; private last = new Vector3(); private drag = new Vector3(); private pull = new Vector3()
  private from = new Vector3(); private goal: Vector3; private hopTime = .3; private arc = .06; ground: number; private left = 0; private time = 0; private rest = 0; private clock: number; private r: () => number
  private face: number; private heading: number; private side = 1; private stretch = 1; private spring = 0; private blink = 2; private step = -1; private errand: Errand = null; private queue: Step[] = []; private rush = 0; private current: Step = {}; store = 0
  private walked = 0; private walking = false; private calm = 0; private start = new Vector3(); private route: 'door' | 'stairs' | null = null; private along: Lead | null = null; private held = 0; private grow = 1; private look: [number, number] = [0, 0]; private bumped = 0; private noticed = 0
  screen = { x: 0, y: 0, r: 0, seen: false }
  private all: Color; private lamps: { at: Vec3; r: number; g: number; b: number; reach: number }[]
  constructor(readonly life: Life, seed: number, fine: number, light: Light, private heaps: Heap[], private notes: Note[]) {
    this.all = new Color(light.all); this.lamps = light.lamps.map(l => { const c = new Color(l.color).multiplyScalar(l.power); return { at: l.at, r: c.r, g: c.g, b: c.b, reach: l.reach } })
    this.size = life.size ?? .3; this.pos = new Vector3(...life.at); this.goal = this.pos.clone(); this.ground = this.pos.y; this.face = this.heading = life.face; this.r = seeded(seed); this.clock = this.r() * 60; this.store = life.name === 'sprout' ? .2 : 0
    this.figure = new Figure(life.name, fine); this.mesh.add(this.figure.group); this.mesh.name = `dustling ${life.name}`; this.mesh.scale.setScalar(this.size * UNIT); this.last.copy(this.pos)
    this.shadow = new Mesh(new PlaneGeometry(this.size * 1.55, this.size * .95), shade()); this.shadow.rotation.x = -Math.PI / 2; this.shadow.raycast = () => {}; this.shadow.renderOrder = 1
  }
  private hopTo(to: Vector3, time: number, arc: number) { this.from.copy(this.pos); this.goal.copy(to); this.hop = 0; this.hopTime = time; this.arc = arc; const x = to.x - this.pos.x, z = to.z - this.pos.z; if (Math.hypot(x, z) > .005) this.face = Math.atan2(x, z) }
  /** Take the next short hop toward `end`; true once there. */
  private toward(end: Vector3, leap = false) {
    const gap = end.clone().sub(this.pos), flat = Math.hypot(gap.x, gap.z), quick = this.rush > 0, stride = quick ? this.rush : .16; if (flat < .012 && Math.abs(gap.y) < .012) return true
    if (leap && flat < 1.3) { this.hopTo(end, .34 + flat * .22, .16 + flat * .14 + Math.max(0, gap.y) * .3); return false }
    const climb = Math.abs(gap.y) > .03, n = climb && flat < .6 ? 1 : Math.max(1, Math.ceil(flat / stride)), next = this.pos.clone().addScaledVector(gap, 1 / n); if (n > 1) next.y = this.pos.y
    this.hopTo(next, (quick ? .2 : .29) * (climb ? 1.5 : 1), climb ? Math.max(.1, Math.abs(gap.y) * .35 + .07) : quick ? .12 : .065); return false
  }
  private listen() {
    if (!this.life.guide || guide.errand === this.errand) return
    this.errand = guide.errand; const e = this.errand; if (!e) return
    this.hop = -1; this.left = 0; this.pos.y = this.ground
    if (e.kind === 'lead' && house.now === 'living') { this.rush = .5; this.queue = [...e.steps.map(to => ({ to })), { act: 'rest', for: [1, 1] }] }
    if (e.kind === 'type' && house.now === 'study') { const y = .803; this.current = {}; this.rush = .16; this.queue = [{ to: [.01, .77, -1.72], leap: true }, { to: [.17, y, -1.6] }, { to: [.28, y, -1.57] }, { to: [.38, y, -1.62] }, { to: [.49, y, -1.58] }, { to: [.72, .797, -1.58] }, { to: [.93, .767, -1.62] }, { act: 'glad', for: [3, 4], face: -.2 }] }
  }
  /** Back to the start of its round, as when the visitor comes into the room. */
  home() { this.pos.set(...this.life.at); this.ground = this.pos.y; this.goal.copy(this.pos); this.hop = -1; this.queue = []; this.step = -1; this.left = 0; this.rush = 0; this.heading = this.face = this.life.face; this.act = 'rest'; this.route = null }
  /** Coming into the room ahead of the visitor: from where the guide was last seen to its own place. If that is far off, as when a walk is cut short, it is simply there already. */
  takeOver() {
    this.home(); const from = shown.pos.clone().sub(this.origin); if (from.distanceTo(this.pos) > 2) return
    this.pos.copy(from); this.last.copy(from); this.goal.copy(from); this.ground = from.y; this.grow = shown.size / this.size
    this.rush = .3; this.queue = [{ to: this.life.at, leap: Math.abs(from.y - this.life.at[1]) > .05 }, { act: 'wave', for: [1.6, 2.2], face: this.life.face }]
  }
  /** Another room shows it now, so the next walk begins afresh from wherever it is by then. */
  hand() { this.route = null; this.along = null }
  /** Where it is, for whoever shows it next. */
  report(room: Painted) { shown.room = room; shown.pos.copy(this.pos).add(this.origin).setY(this.origin.y + this.ground); shown.size = this.size * this.grow }
  private next() {
    const mine = !this.queue.length, step = this.queue.shift() ?? (this.rush = 0, this.step = (this.step + 1) % this.life.round.length, this.life.round[this.step]); this.current = step
    const [a, b] = step.for ?? [0, 0]; this.left = a + (b - a) * this.r(); this.act = step.act ?? 'rest'; if (!step.to && step.face !== undefined) this.face = step.face; this.time = 0
    if (mine && this.life.name === 'bristle' && this.act === 'work' && this.r() < .22) { this.act = 'trip'; this.left = 3 }
    if (this.life.name === 'bristle' && this.act === 'work') this.sweepUp()
    if (this.life.name === 'doodle' && mine && this.act === 'glad') this.leaveDrawing()
  }
  private sweepUp() { const free = this.heaps.find(h => h.want === 0 && h.size < .02); if (free) { const a = this.face + .5; free.pos.set(this.pos.x + Math.sin(a) * .34, this.ground, this.pos.z + Math.cos(a) * .3); free.want = 1 } }
  private leaveDrawing() {
    const kept = this.notes.filter(n => n.want).sort((a, b) => a.made - b.made); if (kept.length > 2) kept[0].want = 0
    const free = this.notes.filter(n => !n.want && n.show < .02); if (!free.length) return; const n = free[Math.floor(this.r() * free.length)], a = this.face + (this.r() < .5 ? -.8 : .8)
    n.mesh.position.set(this.pos.x + Math.sin(a) * .27, this.ground + .004, this.pos.z + Math.cos(a) * .27); n.mesh.rotation.set(-Math.PI / 2, 0, this.face + (this.r() - .5) * .8 + Math.PI); n.want = 1; n.made = this.clock
  }
  /** Interrupt whatever it was doing. */
  private now(...steps: Step[]) { if (this.hop >= 0) { this.hop = -1; this.pos.y = this.ground } this.queue = steps; this.left = 0; this.current = {}; this.time = 0; this.rest = 0; this.next() }
  /** Clicked: up with a start, off in a hurry, a moment to wonder, and back. */
  scatter(away: number) {
    if (this.walking || this.queue.length > 3) return; const back: Vec3 = [this.pos.x, this.ground, this.pos.z], hide = this.life.hideout; this.rush = .26
    if (hide) { this.now({ act: 'startle', for: [.4, .5] }, { to: hide }, { act: 'hide', for: [2.4, 3.6] }, { act: 'rest', for: [1, 2] }, { to: back }, { act: 'rest', for: [1, 2] }); return }
    const perch = this.life.at[1] > .3 && house.now !== 'living' ? .06 : .3, x = this.pos.x + Math.sin(away) * perch, z = this.pos.z + Math.cos(away) * perch
    this.now({ act: 'startle', for: [.45, .6] }, { to: [x, this.ground, z] }, { act: 'puzzled', for: [1.6, 2.4] }, { to: back }, { act: 'glad', for: [1.6, 2] })
  }
  /** Two of them walk into each other: both sit back, confused, and hop apart. */
  bump(from: Vector3) { if (this.clock < this.bumped || this.walking || this.act === 'sleep' || this.queue.length) return false; this.bumped = this.clock + 14; const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z); this.rush = 0; this.now({ act: 'puzzled', for: [1.5, 2] }, { to: [this.pos.x + Math.sin(a) * .16, this.ground, this.pos.z + Math.cos(a) * .16] }, { act: 'rest', for: [1, 1.6] }); return true }
  /** Lint: after the sweeper, from heap to heap, until there is so much dust that it has to come out. */
  private gather(folk: readonly Dustling[]) {
    if (this.queue.length || this.hop >= 0 || this.left > 0) return
    if (this.store >= .98) { this.store = 0; this.now({ act: 'sneeze', for: [2.3, 2.4] }, { act: 'puzzled', for: [1.4, 1.8] }); return }
    const heap = this.heaps.filter(h => h.want > 0 && h.size > .6).sort((a, b) => a.pos.distanceTo(this.pos) - b.pos.distanceTo(this.pos))[0]
    if (heap) { if (heap.pos.distanceTo(this.pos) < .1) { heap.want = 0; this.store = Math.min(1, this.store + .34); this.now({ act: 'work', for: [2.6, 3.4] }) } else this.now({ to: [heap.pos.x, this.ground, heap.pos.z] }) ; return }
    const lead = folk.find(f => f.life.name === this.life.follows); if (lead) { const gap = lead.pos.clone().sub(this.pos).setY(0); if (gap.length() > .62) { gap.setLength(gap.length() - .46); this.now({ to: [this.pos.x + gap.x, this.ground, this.pos.z + gap.z] }, { act: this.r() < .5 ? 'work' : 'rest', for: [2, 4] }); return } }
    this.now({ act: this.r() < .35 ? 'work' : 'rest', for: [3, 6] })
  }
  /** Leading you in. Its place on the way is tied to yours, so it keeps ahead whether you scroll fast, stop, or turn back. */
  private lead(dt: number, walk: number, camera: Camera) {
    const ready = house.loaded.has('living'), out = smooth(.3, .95, door.open), want = ready ? MathUtils.clamp((walk - .22) / .7, 0, 1) : 0
    if (this.route !== 'door') { this.route = 'door'; this.walked = walk > .6 ? 1 : 0 }
    const before = this.walked; this.walked = MathUtils.damp(before, want, 5, dt); if (Math.abs(this.walked - want) < .0008) this.walked = want
    const p = this.walked * wayIn.getLength() / .54 % 1, going = Math.abs(this.walked - before) / Math.max(dt, .001) > .012 && this.walked > 0 && this.walked < 1
    wayIn.getPointAt(this.walked, this.pos); this.ground = this.pos.y; if (out < 1 && this.walked === 0) this.pos.z -= (1 - out) * 1.5 // comes out to the step as the door swings
    const air = going ? Math.sin(p * Math.PI) : out > 0 && out < 1 ? Math.abs(Math.sin(out * Math.PI * 3)) : 0
    this.stride(dt, going, air, p, going ? wayIn.getTangentAt(MathUtils.clamp(this.walked, .001, .999)) : null, this.walked < before, camera, out > .9)
  }
  /** Leading the way by the stairs or the hall, always a few steps ahead, and waiting just inside the next door if the room is not ready. */
  private mount(dt: number, camera: Camera) {
    const way = guide.way, path = way.path, want = guide.rising && !house.loaded.has(way.to) ? Math.min(way.stop, guide.ahead) : guide.ahead
    if (this.route !== 'stairs' || this.along !== way) { this.route = 'stairs'; this.along = way; this.walked = guide.rising ? 0 : 1; this.start.copy(shown.pos).sub(path.getPointAt(this.walked)); if (this.start.length() > 2.5) this.start.set(0, 0, 0); this.last.copy(shown.pos); this.grow = shown.size / this.size; this.ground = shown.pos.y }
    const before = this.walked; this.walked = MathUtils.damp(before, want, 7, dt); if (Math.abs(this.walked - want) < .0008) this.walked = want
    const p = this.walked * path.getLength() / .5 % 1, going = Math.abs(this.walked - before) / Math.max(dt, .001) > .008 && this.walked < 1, air = going ? Math.sin(p * Math.PI) : 0
    path.getPointAt(this.walked, this.pos).addScaledVector(this.start, 1 - smooth(0, .12, guide.rising ? this.walked : 1 - this.walked)); this.held = MathUtils.damp(this.held, guide.rising && !house.loaded.has(way.to) && this.walked > way.stop - .06 ? 1 : 0, 4, dt); if (this.held > .002) this.pos.lerp(way.spot, this.held)
    const foot = footing(this.pos); this.ground = this.walking && Math.abs(foot - this.ground) < .6 ? MathUtils.damp(this.ground, foot, 22, dt) : foot
    this.stride(dt, going, air, p, going ? path.getTangentAt(MathUtils.clamp(this.walked, .001, .999)) : null, this.walked < before, camera, true)
  }
  private stride(dt: number, going: boolean, air: number, p: number, along: Vector3 | null, back: boolean, camera: Camera, wave: boolean) {
    this.pos.y = this.ground + air * .13; if (along) { this.face = Math.atan2(along.x, along.z) + (back ? Math.PI : 0); this.calm = 0 } else { this.calm += dt; this.face = Math.atan2(camera.position.x - this.pos.x, camera.position.z - this.pos.z) }
    this.act = !going && this.calm > .25 && wave ? 'wave' : 'work'; this.hop = air > .02 ? p : -1; this.stretch = MathUtils.damp(this.stretch, 1 + (air > .02 ? .13 * Math.abs(1 - 2 * p) : 0), 20, dt); this.goal.copy(this.pos); this.current = {}; this.time += dt; this.walking = true
  }
  update(dt: number, still: boolean, camera: Camera, folk: readonly Dustling[], width: number, height: number) {
    const me = this.life
    if (still) { this.act = me.round.find(s => s.act && s.act !== 'rest')?.act ?? 'rest'; this.store = me.name === 'sprout' ? .85 : .4; this.draw(camera, true); return }
    this.clock += dt; this.grow = MathUtils.damp(this.grow, 1, 2.5, dt); const guiding = me.guide && me.at === hearthside
    if (guiding && guide.climb !== null) this.mount(dt, camera)
    else if (guiding && guide.walk !== null && (house.now === 'living' || house.now === 'garden')) this.lead(dt, guide.walk, camera)
    else {
      this.route = null; this.along = null
      if (this.walking) { this.walking = false; this.walked = 0; this.hop = -1; this.pos.y = this.ground; this.queue = [{ to: me.at }, { act: 'wave', for: [1.6, 2.2], face: me.face }]; this.rush = .4; this.left = 0; this.current = {} }
      this.listen(); if (me.follows) this.gather(folk)
      if (this.hop >= 0) { // up off a crouch, stretch, and land with weight
        this.hop = Math.min(1, this.hop + dt / this.hopTime); const p = this.hop; this.pos.lerpVectors(this.from, this.goal, p); this.ground = MathUtils.lerp(this.from.y, this.goal.y, p > .5 ? 1 : 0); this.pos.y += this.arc * 4 * p * (1 - p)
        const reach = Math.min(1, this.arc / .08); this.stretch = MathUtils.damp(this.stretch, 1 + .16 * reach * Math.abs(1 - 2 * p), 22, dt)
        if (p >= 1) { this.hop = -1; this.pos.copy(this.goal); this.ground = this.pos.y; this.spring = -2.4 * reach - .4; this.rest = this.rush ? .03 : .06 + .16 * this.r() }
      } else {
        this.spring += (1 - this.stretch) * 420 * dt; this.spring *= Math.exp(-14 * dt); this.stretch += this.spring * dt * 1.6
        if (this.rest > 0) this.rest -= dt
        else if (this.current.to && !this.toward(new Vector3(...this.current.to), this.current.leap)) this.time = 0
        else if (this.hop < 0) { if (this.current.to && this.time === 0 && this.current.face !== undefined) this.face = this.current.face; this.time += dt; if ((this.left -= dt) <= 0) this.next() }
      }
      if (me.name === 'sprout') this.store = this.act === 'work' ? Math.min(1, this.store + dt * .035) : this.store
    }
    this.heading += (nearest(this.face, this.heading) - this.heading) * (1 - Math.exp(-dt * (this.rush || this.walking ? 14 : 8)))
    this.blink -= dt; if (this.blink < -.13) this.blink = 1.8 + this.r() * 4.6
    // Whoever is near the pointer looks at it, and is pleased if it stays.
    const s = this.screen, dx = pointer.x - s.x, dy = pointer.y - s.y, d = Math.hypot(dx, dy), near = s.seen && d < Math.max(210, s.r * 5) && performance.now() - pointer.seen < 9000, k = near ? 1 / Math.max(d, 40) : 0
    this.look[0] = MathUtils.damp(this.look[0], near ? MathUtils.clamp(dx * k * 1.5, -1.3, 1.3) : Math.sin(this.clock * .43) * .5 * Math.max(0, Math.sin(this.clock * .19)), 7, dt); this.look[1] = MathUtils.damp(this.look[1], near ? MathUtils.clamp(dy * k * 1.3, -1, 1.1) : 0, 7, dt)
    if (s.seen && d < s.r && !this.walking) { this.noticed += dt; if (this.noticed > .25 && this.noticed < 9 && this.hop < 0) { this.noticed = 10; this.rush = 0; this.now({ act: this.act === 'sleep' ? 'puzzled' : 'glad', for: [1.7, 2.1] }) } } else if (d > s.r * 1.6) this.noticed = 0
    void width; void height; this.draw(camera, false, dt)
  }
  private moment: Moment = { act: 'rest', t: 0, clock: 0, look: [0, 0], way: 0, hop: -1, stretch: 1 }
  private draw(camera: Camera, still: boolean, dt = 0) {
    const m = this.moment, toX = camera.position.x - this.origin.x - this.pos.x, toZ = camera.position.z - this.origin.z - this.pos.z, e = camera.matrixWorld.elements, yaw = Math.atan2(e[8], e[10])
    // The room direction it faces becomes left or right in the picture. It turns only when that is clear, so it never flickers.
    const across = Math.sin(this.heading - yaw); if (Math.abs(across) > .22) this.side = Math.sign(across)
    m.act = this.hop >= 0 && !this.walking && !['trip', 'startle'].includes(this.act) ? (this.life.name === 'lint' ? 'rest' : 'carry') : this.act; m.t = this.time; m.clock = this.clock; m.way = MathUtils.clamp(Math.abs(across) * (this.hop >= 0 ? 1.1 : .8), 0, 1); m.look = [this.look[0] * this.side, this.look[1]]; m.hop = this.hop; m.stretch = MathUtils.clamp(this.stretch, .74, 1.26); m.store = this.store; m.blink = this.blink < 0; m.still = still
    const p = posed(this.life.name, m); if (this.life.follows && this.hop >= 0) p.roll = this.hop * Math.PI * 2 // Lint does not hop so much as roll
    // The body really turns: to its side or away while it hops, and nearly to the viewer when it stops, so that its face shows.
    const rel = nearest(this.heading - yaw, 0), toward = Math.atan2(toX, toZ) - yaw, at = Math.sin(rel) * .8, going = this.hop >= 0 || (this.walking && this.act !== 'wave'), want = going ? MathUtils.clamp(rel, -2.3, 2.3) : at; this.yaw = still ? at : MathUtils.damp(this.yaw, want, going ? 14 : 7, dt)
    // The fur trails behind a hop and settles after it.
    if (dt > 0) { this.pull.copy(this.pos).sub(this.last).divideScalar(dt).clampLength(0, 2.4).multiplyScalar(-.34); this.last.copy(this.pos); this.pull.applyAxisAngle(up, -yaw - this.yaw); this.drag.lerp(this.pull, 1 - Math.exp(-dt * 9)) } this.figure.sway.value.copy(this.drag)
    const roll = this.life.follows && this.hop >= 0 ? this.hop * Math.PI * 2 : 0 // Lint does not hop so much as roll
    this.light(yaw); this.figure.set(p, { side: this.side, yaw: this.yaw + nearest(toward, 0) * .6, swing: going || Math.abs(this.yaw - at) > .02 ? this.yaw - at : 0, tumble: roll, clock: still ? 2 : this.clock })
    this.mesh.position.set(this.pos.x, this.pos.y - .004, this.pos.z); this.mesh.rotation.y = yaw; this.mesh.scale.setScalar(this.size * this.grow * UNIT)
    const high = Math.max(0, 1 - Math.max(0, this.pos.y - this.ground) / .35), s = this.shadow; s.position.set(this.pos.x + Math.sin(yaw) * this.size * .1, this.ground + .02, this.pos.z + Math.cos(yaw) * this.size * .1); s.rotation.set(-Math.PI / 2, 0, yaw); s.scale.setScalar((.8 + .2 * high) * p.fluff * this.grow); (s.material as ShaderMaterial).uniforms.uDeep.value = .85 * high
  }
  private ambient = new Color(); private key = new Color(); private from_ = new Vector3(); origin = new Vector3()
  /** The room's light where this corner of it stands. The nearest lamp, fire or window is the side it comes from; without one it falls softly from above. */
  private light(yaw: number) {
    const a = this.ambient.copy(this.all).multiplyScalar(.66), k = this.key.copy(this.all).multiplyScalar(1.05), v = this.from_.set(-.45, .8, .5).applyAxisAngle(up, yaw).multiplyScalar(.5), y = this.pos.y + this.size * .4
    for (const l of this.lamps) { const x = l.at[0] - this.pos.x, h = l.at[1] - y, z = l.at[2] - this.pos.z, d = Math.hypot(x, h, z), f = 1 / (1 + (d / l.reach) ** 2 * 2.4), n = Math.max(d, .05), s = f * 2.4 * l.r; v.x += x / n * s; v.y += h / n * s; v.z += z / n * s; a.r += l.r * f * .3; a.g += l.g * f * .3; a.b += l.b * f * .3; k.r += l.r * f * .95; k.g += l.g * f * .95; k.b += l.b * f * .95 }
    a.b *= .92; k.b *= .86; k.r *= 1.04; this.figure.lightBy(a, k, v) // everything in the house is lit a little golden
  }
  place(camera: Camera, width: number, height: number) {
    const v = this.lampAt.copy(this.pos).add(this.origin); v.y += this.size * .4; v.project(camera); const s = this.screen; s.seen = v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1; s.x = (v.x + 1) * width / 2; s.y = (1 - v.y) * height / 2
    v.copy(this.pos).add(this.origin).applyMatrix4(camera.matrixWorldInverse); s.r = this.size * .5 / Math.max(.2, -v.z) * camera.projectionMatrix.elements[5] * height / 2
  }
  private lampAt = new Vector3()
  dispose() { this.figure.dispose(); this.shadow.geometry.dispose(); (this.shadow.material as ShaderMaterial).dispose() }
}

export default function Dustlings({ lives, light, place, still, origin }: { lives: readonly Life[]; light: Light; place: Painted; still: boolean; origin: Vec3 }) {
  const { invalidate, gl } = useThree(), out = useDustlings()
  const { group, all, heaps, notes } = useMemo(() => {
    const group = new Group(); group.name = `Dustlings: ${place}`; const fine = innerWidth <= 600 || matchMedia('(pointer: coarse)').matches ? 15 : 26, dust = lamp(); dust.ambient.value.set(light.all).multiplyScalar(.8); dust.key.value.set(light.all).multiplyScalar(.6)
    const heaps: Heap[] = lives.some(l => l.name === 'bristle') ? [0, 1, 2].map(i => { const mesh = new Group(), fur = new Fur(skins(puffs([{ at: [0, 12, 0], r: 15 }, { at: [20, 7, 5], r: 9 }, { at: [-20, 8, 4], r: 11 }, { at: [6, 7, 15], r: 9 }, { at: [-5, 24, -2], r: 8 }]), 10), { color: '#cfc3b5', tip: '#f1e8dc', reach: 13, thick: .9 }, dust, { clock: { value: i * 9 }, sway: { value: new Vector3() } }, 2); fur.own.high.value = 0; mesh.add(...fur.meshes); mesh.userData.fur = fur; mesh.visible = false; group.add(mesh); return { mesh, pos: new Vector3(), size: 0, want: 0 } }) : []
    const notes: Note[] = lives.some(l => l.name === 'doodle') ? Array.from({ length: sketchCount }, (_, i) => { const m = new Mesh(new PlaneGeometry(.2, .2), new MeshBasicMaterial({ map: sketch(i), color: light.all, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -50 })); m.raycast = () => {}; m.visible = false; m.renderOrder = 1; group.add(m); return { mesh: m, show: 0, want: 0, made: 0 } }) : []
    const all = lives.map((life, i) => { const d = new Dustling(life, 31 + i * 17 + place.length, fine, light, heaps, notes); d.origin.set(...origin); if (life.guide) d.mesh.visible = d.shadow.visible = false; group.add(d.shadow, d.mesh); return d })
    return { group, all, heaps, notes }
  }, [lives, light, place, origin])
  useEffect(() => { invalidate(); if (import.meta.env.DEV) (window as unknown as Record<string, unknown>)[`__folk_${place}`] = all; return () => { all.forEach(d => d.dispose()); heaps.forEach(h => { const f = h.mesh.userData.fur as Fur; f.geometry.solid.dispose(); f.geometry.hair.dispose(); f.dispose() }); notes.forEach(n => { const m = n.mesh.material as MeshBasicMaterial; n.mesh.geometry.dispose(); m.map?.dispose(); m.dispose() }) } }, [all, heaps, notes, place, invalidate])
  useEffect(() => { // They only watch the pointer; nothing they do can take a click away from the room.
    if (still) return
    const at = (e: PointerEvent) => { const r = gl.domElement.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
    const move = (e: PointerEvent) => { if (e.target !== gl.domElement) { pointer.x = pointer.y = -1e4; return } [pointer.x, pointer.y] = at(e); pointer.seen = performance.now() }
    const down = (e: PointerEvent) => { [pointer.tapX, pointer.tapY] = at(e); pointer.tap = performance.now() }
    const up = (e: PointerEvent) => {
      if (e.target !== gl.domElement || house.now !== place || performance.now() - pointer.tap > 500) return; const [x, y] = at(e); if (Math.hypot(x - pointer.tapX, y - pointer.tapY) > 8 || probes[place]?.(e.clientX, e.clientY)) return
      const hit = all.filter(d => d.screen.seen && Math.hypot(x - d.screen.x, y - d.screen.y) < Math.max(d.screen.r, 22)).sort((a, b) => a.screen.r - b.screen.r)[0]; if (!hit) return
      all.forEach(d => { const gap = d.pos.distanceTo(hit.pos); if (d === hit) d.scatter(Math.sin(performance.now()) * 3); else if (gap < .9) d.scatter(Math.atan2(d.pos.x - hit.pos.x, d.pos.z - hit.pos.z)) })
    }
    window.addEventListener('pointermove', move, { passive: true }); window.addEventListener('pointerdown', down, { passive: true }); window.addEventListener('pointerup', up, { passive: true })
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up) }
  }, [all, gl, place, still])
  const seen = useMemo(() => ({ here: false }), [])
  useFrame(({ camera, size }, delta) => {
    group.visible = out; const button = letter.button, here = house.now === place, leading = place === 'living' && (guide.walk !== null || guide.climb !== null)
    if (!out) { if (button) button.style.visibility = 'hidden'; return }
    if (here && !seen.here && !leading && guide.errand?.kind !== 'type') all.forEach(d => d.home()); seen.here = here
    // On a walk the living room's guide is the one that leads, wherever it goes; otherwise it is the one of the room you are in. Never both.
    const mine = place === 'living' ? guide.climb !== null || house.now === 'living' || house.now === 'garden' : here && guide.climb === null, own = all.find(d => d.life.guide)
    if (own) { own.mesh.visible = own.shadow.visible = mine; if (!mine) own.hand(); else if (!still && place !== 'living' && shown.room && shown.room !== place) own.takeOver() }
    if (!here && !leading) return
    const dt = Math.min(delta, .05)
    all.forEach(d => { if (d === own && !mine) return; d.update(dt, still, camera, all, size.width, size.height); d.place(camera, size.width, size.height) }); if (own && mine) own.report(place)
    if (!still) for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; if (a.hop < 0 && b.hop < 0 && Math.abs(a.pos.y - b.pos.y) < .1 && a.pos.distanceTo(b.pos) < (a.size + b.size) * .3 && a.bump(b.pos)) b.bump(a.pos) }
    for (const h of heaps) { h.size = MathUtils.damp(h.size, h.want, 4, dt); h.mesh.visible = h.size > .03; h.mesh.position.copy(h.pos); h.mesh.scale.setScalar(h.size * .0011) }
    for (const n of notes) { n.show = MathUtils.damp(n.show, n.want, 1.6, dt); n.mesh.visible = n.show > .02; (n.mesh.material as MeshBasicMaterial).opacity = n.show * .8 }
    // Pebble's envelope is a real button, kept lying over it.
    const pebble = own
    if (button && here && pebble) { const s = pebble.screen, w = Math.max(44, s.r * 1.3), ok = s.seen && guide.climb === null && guide.walk === null && s.x > w && s.y > 60 && s.x < size.width - w && s.y < size.height - 60; button.style.visibility = ok ? 'visible' : 'hidden'; if (ok) Object.assign(button.style, { transform: `translate(${(s.x - w / 2).toFixed(1)}px, ${(s.y - w * .35).toFixed(1)}px)`, width: `${w.toFixed(0)}px`, height: `${Math.max(44, w * .75).toFixed(0)}px` }) }
  })
  return <primitive object={group} />
}
