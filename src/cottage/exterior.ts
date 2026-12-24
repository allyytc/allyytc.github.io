import { BoxGeometry, BufferAttribute, BufferGeometry, Color, DoubleSide, ExtrudeGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, Shape, Vector3 } from 'three'
import { burrow, burrowYaw, seeded } from '../world/journey'
import { Builder, arch, hole, outline } from './build'
import { glassPaint, outdoorPaint } from './paint'
import { doorway, outerWindows, ridgeY, room, roofAt, shell, windows, wing, wingRidge } from './plan'
import type { Opening } from './plan'

const v = (x: number, y: number, z: number) => new Vector3(x, y, z)
const facing = (origin: Vector3, along: Vector3) => new Matrix4().makeBasis(along, v(0, 1, 0), new Vector3().crossVectors(along, v(0, 1, 0))).setPosition(origin)

/** The cottage from outside: stone foot, timber and plaster walls, steep tiled roofs, a wing with its gable to the path, two dormers and a chimney. */
export function createExterior() {
  const r = seeded(5150), plaster = new Builder(61), timber = new Builder(67), tiles = new Builder(71), stone = new Builder(73), glass = new Builder(79), green = new Builder(83)
  const { x0, x1, z0, z1, foot, eave, ridgeZ } = shell, sill = .22
  const under = (edge: number) => (_: number, y: number) => edge - y
  // Walls.
  const half = doorway.width / 2, head = Array.from({ length: 21 }, (_, i) => [doorway.x + Math.cos(i / 20 * Math.PI) * half, doorway.height - half + Math.sin(i / 20 * Math.PI) * half])
  const front = outline([[wing.x1, sill], [doorway.x - half, sill], ...head.reverse(), [doorway.x + half, sill], [x1, sill], [x1, eave], [wing.x1, eave]])
  windows.front.forEach(o => front.holes.push(hole(o)))
  plaster.shape(front, facing(v(0, 0, z1), v(1, 0, 0)), .42, 0, under(2.6))
  const gable = outline([[-z1, sill], [-z0, sill], [-z0, roofAt(z0)], [-ridgeZ, ridgeY], [-z1, eave]]); outerWindows.right.forEach(o => gable.holes.push(hole({ ...o, x0: -o.x1, x1: -o.x0 })))
  const attic: Opening = { x0: -1.6, x1: -.5, y0: 4.7, y1: 5.7 }; gable.holes.push(hole(attic))
  plaster.shape(gable, facing(v(x1, 0, 0), v(0, 0, -1)), .42, 0, (x, y) => (roofAt(-x) - y) * .8)
  const leftWall = outline([[z0, sill], [z1, sill], [z1, eave], [ridgeZ, ridgeY], [z0, roofAt(z0)]]), backWall = outline([[-x1, sill], [-x0, sill], [-x0, roofAt(z0)], [-x1, roofAt(z0)]]); outerWindows.left.forEach(o => leftWall.holes.push(hole(o))); outerWindows.back.forEach(o => backWall.holes.push(hole({ ...o, x0: -o.x1, x1: -o.x0 })))
  plaster.shape(leftWall, facing(v(x0, 0, 0), v(0, 0, 1)), .42, -.1, (x, y) => (roofAt(x) - y) * .8)
  plaster.shape(backWall, facing(v(0, 0, z0), v(-1, 0, 0)), .42, -.08)
  const wingFront = outline([[wing.x0, sill], [wing.x1, sill], [wing.x1, wing.wall], [wingRidge.x, wingRidge.y], [wing.x0, wing.wall]]); windows.wing.forEach(o => wingFront.holes.push(hole(o)))
  plaster.shape(wingFront, facing(v(0, 0, wing.z1), v(1, 0, 0)), .42, .02, (x, y) => (wingRidge.y - Math.abs(x - wingRidge.x) * wing.pitch - y) * .62)
  const meet = z1 - (wing.wall - eave) / room.pitch
  plaster.shape(outline([[-wing.z1, sill], [-z1, sill], [-z1, eave], [-meet, wing.wall], [-wing.z1, wing.wall]]), facing(v(wing.x1, 0, 0), v(0, 0, -1)), .42, 0, under(wing.wall - .1))
  const side = outline([[1.35, sill], [wing.z1, sill], [wing.z1, wing.wall], [1.35, wing.wall]]); outerWindows.wing.forEach(o => side.holes.push(hole(o)))
  plaster.shape(side, facing(v(wing.x0, 0, 0), v(0, 0, 1)), .42, -.06, under(wing.wall - .1))
  // Timber framing, standing a little proud of the plaster.
  const T = (a: readonly number[], b: readonly number[], w = .2, face: readonly number[] = [0, 0, 1], drop = 9, d = .13) => timber.beam(a, b, w, d, { facing: face, drop, rough: .018, grain: [.8, .4] })
  const zf = z1 + .03, zw = wing.z1 + .03, xr = x1 + .03
  for (const x of [-.32, 1.36, 3.72, x1 - .06]) T([x, sill, zf], [x, eave, zf], .19)
  T([wing.x1, sill + .06, zf], [-.2, sill + .06, zf], .2); T([1.2, sill + .06, zf], [x1, sill + .06, zf], .2); T([wing.x1, 2.5, zf], [x1, 2.5, zf], .2, [0, 0, 1], .1); T([1.4, .82, zf], [x1, .82, zf], .15); T([1.42, .3, zf], [2.1, .8, zf], .12); T([3.68, .3, zf], [3.1, .8, zf], .12); T([-1.4, .3, zf], [-.4, 1.5, zf], .14); T([-1.5, 1.55, zf], [-.32, 1.55, zf], .14)
  for (const x of [wing.x0 + .09, -3.95, -2.15, wing.x1 - .09]) T([x, sill, zw], [x, wing.wall + (x < -4 || x > -2 ? 0 : .5), zw], .2)
  for (const [y, a, b] of [[sill + .06, wing.x0, wing.x1], [2.68, wing.x0, wing.x1], [wing.wall, wing.x0, -3.76], [wing.wall, -2.34, wing.x1]] as const) T([a, y, zw + .02], [b, y, zw + .02], .22, [0, 0, 1], 9, .17)
  T([wing.x0 + .1, .32, zw], [-4, 2.55, zw], .13); T([wing.x1 - .1, .32, zw], [-2.12, 2.55, zw], .13); T([-3.95, 2.78, zw], [wing.x0 + .15, 4.05, zw], .13); T([-2.15, 2.78, zw], [wing.x1 - .15, 4.05, zw], .13); T([wingRidge.x, 5.55, zw], [wingRidge.x, wingRidge.y - .2, zw], .15); T([wingRidge.x - .62, 5.56, zw], [wingRidge.x + .62, 5.56, zw], .14)
  for (const z of [z0 + .08, -1.3, 1.5, 2.2, 4.85, z1 - .08]) T([xr, sill, z], [xr, roofAt(z) - .2, z], .2, [1, 0, 0])
  for (const y of [sill + .06, 2.68, 4.45]) { const half = y > 3 ? (ridgeY - y) / room.pitch : 9; T([xr, y, z0], [xr, y, Math.min(z1, ridgeZ + half)], .2, [1, 0, 0]) }
  for (const [za, ya, zb, yb] of [[-1.2, .35, -3, 2.5], [4.95, .35, 6.35, 2.4], [1.55, .35, 2.15, .9], [2.2, 2.8, 4.7, 4.3], [-.7, 4.6, .3, 6.6], [2.9, 4.6, 1.8, 6.6]] as const) T([xr, ya, za], [xr, yb, zb], .13, [1, 0, 0])
  // The left and back walls are framed too, for anyone who wanders round.
  for (const z of [z0 + .08, -2.2]) T([x0 - .03, sill, z], [x0 - .03, roofAt(z) - .2, z], .2, [-1, 0, 0]); T([x0 - .03, sill, .6], [x0 - .03, 2.68, .6], .2, [-1, 0, 0]); for (const y of [sill + .06, 2.68, 3.72]) T([x0 - .03, y, z0], [x0 - .03, y, 1.35], .2, [-1, 0, 0]); T([x0 - .03, 3.8, -2.1], [x0 - .03, 5.6, -.6], .13, [-1, 0, 0])
  for (const x of [x0 + .06, -1.35, .4, 2.5, 3.9, x1 - .06]) T([x, sill, z0 - .03], [x, roofAt(z0) - .1, z0 - .03], .2, [0, 0, -1]); for (const y of [sill + .06, 1.75, 3.72]) T([x0, y, z0 - .03], [x1, y, z0 - .03], .2, [0, 0, -1]); for (const [a, b] of [[-1.8, .3], [-2, -4.1], [.5, 2.4]]) T([a, .35, z0 - .03], [b, 1.65, z0 - .03], .13, [0, 0, -1])
  for (const x of [wing.x0 - .03]) { for (const z of [1.4, 3.1, 5.1, wing.z1 - .1]) T([x, sill, z], [x, wing.wall, z], .2, [-1, 0, 0]); for (const y of [sill + .06, 2.68, wing.wall - .06]) T([x, y, 1.35], [x, y, wing.z1], .2, [-1, 0, 0]); T([x, .35, 5.2], [x, 2.5, wing.z1 - .3], .13, [-1, 0, 0]); T([x, 2.8, 5], [x, 4, 3.2], .13, [-1, 0, 0]) }
  // An oak frame lines the doorway, so there is no gap round the leaf.
  { const R = doorway.width / 2, spring = doorway.height - R, z = z1 - .16
    for (const s of [-1, 1]) timber.box(doorway.x + s * (R + .06) - .08, -.08, z - .2, doorway.x + s * (R + .06) + .08, spring + .02, z + .2, -.04, .6, .003)
    for (let i = 0; i < 14; i++) { const p = (t: number, k: number, d: number) => v(doorway.x + Math.cos(t * Math.PI) * k, spring + Math.sin(t * Math.PI) * k, d), a = i / 14, b = (i + 1) / 14, k = R - .02, o = R + .18; timber.quad(p(b, k, z - .2), p(a, k, z - .2), p(a, k, z + .2), p(b, k, z + .2), .1, .25, -.1); timber.quad(p(b, k, z + .2), p(a, k, z + .2), p(a, o, z + .2), p(b, o, z + .2), .1, .15, -.02) }
    timber.box(doorway.x - R - .1, -.1, z - .22, doorway.x + R + .1, .012, z + .24, .08, .6, .003) }
  // Windows: glass, casing, bars.
  const pane = (o: Opening, place: (a: number, y: number, d: number) => number[], face: readonly number[], bars: readonly [number, number], tone = 0) => {
    const p = (a: number, y: number, d: number) => new Vector3(...(place(a, y, d) as [number, number, number])), flip = p(1, 0, 0).sub(p(0, 0, 0)).cross(p(0, 1, 0).sub(p(0, 0, 0))).dot(v(face[0], face[1], face[2])) < 0
    const [a, b] = flip ? [o.x1, o.x0] : [o.x0, o.x1]; glass.quad(p(a, o.y0, -.08), p(b, o.y0, -.08), p(b, o.y1, -.08), p(a, o.y1, -.08), 1, 1, tone)
    const B = (s: number[], e: number[], w: number, d: number, t = .12) => timber.beam(s, e, w, d, { facing: face, rough: .005, tone: t })
    const r = (o.x1 - o.x0) / 2, top = o.round ? o.y1 - r : o.y1 + .06, over = (q: number) => o.round ? top + Math.sqrt(Math.max(0, r * r - (q - o.x0 - r) ** 2)) : o.y1
    B(place(o.x0 - .04, o.y0 - .06, .05), place(o.x0 - .04, top, .05), .12, .16); B(place(o.x1 + .04, o.y0 - .06, .05), place(o.x1 + .04, top, .05), .12, .16)
    if (o.round) for (let i = 0; i < 12; i++) { const at = (k: number) => place(o.x0 + r - Math.cos(k / 12 * Math.PI) * (r + .04), top + Math.sin(k / 12 * Math.PI) * (r + .04), .05); B(at(i - .06), at(i + 1.06), .12, .16) } else B(place(o.x0 - .14, o.y1 + .06, .06), place(o.x1 + .14, o.y1 + .06, .06), .13, .2)
    B(place(o.x0 - .16, o.y0 - .05, .1), place(o.x1 + .16, o.y0 - .05, .1), .09, .28, .2)
    for (let i = 1; i < bars[0]; i++) { const q = o.x0 + (o.x1 - o.x0) * i / bars[0]; B(place(q, o.y0, -.03), place(q, over(q), -.03), i * 2 === bars[0] ? .07 : .035, .05, .16) }
    for (let i = 1; i < bars[1]; i++) { const y = o.y0 + (o.y1 - o.y0) * i / bars[1]; const cut = o.round && y > top ? r - Math.sqrt(Math.max(0, r * r - (y - top) ** 2)) : 0; B(place(o.x0 + cut, y, -.03), place(o.x1 - cut, y, -.03), .035, .05, .16) }
  }
  const onFront = (z: number) => (a: number, y: number, d: number) => [a, y, z + d], onRight = (a: number, y: number, d: number) => [x1 + d, y, a]
  windows.front.forEach(o => pane(o, onFront(z1), [0, 0, 1], [4, 3])); windows.wing.forEach((o, i) => pane(o, onFront(wing.z1), [0, 0, 1], i ? [4, 5] : [4, 3])); outerWindows.wing.forEach(o => pane(o, (a, y, d) => [wing.x0 - d, y, a], [-1, 0, 0], [4, 5])); outerWindows.right.forEach((o, i) => pane(o, onRight, [1, 0, 0], i ? [3, 4] : [4, 3])); outerWindows.left.forEach(o => pane(o, (a, y, d) => [x0 - d, y, a], [-1, 0, 0], [4, 3])); outerWindows.back.forEach(o => pane(o, (a, y, d) => [a, y, z0 - d], [0, 0, -1], [2, 3])); pane({ x0: .5, x1: 1.6, y0: 4.7, y1: 5.7 }, onRight, [1, 0, 0], [3, 3])
  // Painted shutters and a planted box under the front window.
  for (const [a, b] of [[1.42, 1.7], [3.4, 3.68]]) { green.box(a, .9, z1 + .06, b, 2.14, z1 + .11, 0, .9, .004); for (const y of [1.05, 1.95]) green.box(a + .02, y, z1 + .11, b - .02, y + .08, z1 + .135, .12, .9, .003) }
  const sillBox = (a: number, b: number, y: number, z: number) => { green.box(a, y - .2, z + .12, b, y, z + .4, -.02, .9, .006) }
  sillBox(1.8, 3.3, .92, z1); sillBox(-3.65, -2.45, .78, wing.z1)
  // Roofs: gently sagging planes of tiles with thickness, boards along the gables and a capped ridge.
  const plane = (at: (s: number, t: number) => Vector3, wide: number, tall: number, tone = 0, nu = 10, nv = 6) => {
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const s = i / nu, S = (i + 1) / nu, t = j / nv, q = (j + 1) / nv; tiles.quad(at(s, t), at(S, t), at(S, q), at(s, q), wide / nu / 3.4, tall / nv / 3.4, tone, [9, 9, 9, 9], [s * wide / 3.4, t * tall / 3.4]) }
  }
  const sag = (s: number, t: number) => -Math.sin(s * Math.PI) * .1 * t - Math.sin(s * 9 + t * 5) * .012, over = .6, left = x0 - .5, rightEdge = x1 + .5
  const slope = (side: 1 | -1, lift: number) => (s: number, t: number) => { const reach = side > 0 ? z1 + over - ridgeZ : ridgeZ - z0 + over, x = side > 0 ? left + (rightEdge - left) * s : rightEdge - (rightEdge - left) * s, z = ridgeZ + side * reach * (1 - t); return v(x, ridgeY - reach * (1 - t) * (side > 0 ? room.pitch : room.backPitch) + sag(s, t) + lift + .12 - Math.pow(1 - t, 6) * -.05, z) }
  const wide = rightEdge - left
  plane(slope(1, .1), wide, 8.3, 0, 14, 8); plane(slope(-1, .1), wide, 5.4, -.1, 10, 5)
  // The soffit seen from below, dark.
  const f0 = slope(1, -.04); timber.quad(f0(0, .14), f0(1, .14), f0(1, 0), f0(0, 0), 3, .4, -.22)
  timber.beam([left, slope(1, 0)(0, 0).y + .01, z1 + over], [rightEdge, slope(1, 0)(1, 0).y + .01, z1 + over], .15, .07, { tone: -.02 })
  for (const x of [left + .03, rightEdge - .03]) for (const side of [1, -1] as const) { const p = slope(side, .02), s = (x > 0) === (side > 0) ? 1 : 0, a = p(s, 0), b = p(s, 1); timber.beam([x, a.y, a.z], [x, b.y, b.z], .24, .09, { facing: [1, 0, 0], tone: .02 }) }
  // Undersides where the roof runs past the gables, so the boards never hang in the air.
  for (const side of [1, -1] as const) { const u = slope(side, -.04); for (const [p, q] of [[0, .075], [.925, 1]]) for (let j = 0; j < 6; j++) timber.quad(u(p, (j + 1) / 6), u(q, (j + 1) / 6), u(q, j / 6), u(p, j / 6), .4, 1, -.22) }
  const cap = (a: Vector3, b: Vector3, n: number) => { for (let i = 0; i < n; i++) { const p = a.clone().lerp(b, i / n), q = a.clone().lerp(b, (i + 1.12) / n); tiles.beam([p.x, p.y + .02 * (i % 2), p.z], [q.x, q.y + .02 * (i % 2), q.z], .3, .16, { facing: [0, 1, 0], tone: .06 + (r() - .5) * .2, rough: .02, grain: [.3, .12] }) } }
  for (let i = 0; i < 4; i++) cap(slope(1, .12)(i / 4, 1), slope(1, .12)((i + 1) / 4, 1), 7)
  // Wing roof.
  const reachX = (wing.x1 - wing.x0) / 2 + .42, zFront = wing.z1 + .5, zBack = 2.3
  const wingSlope = (side: 1 | -1, lift = .1) => (s: number, t: number) => v(wingRidge.x + side * reachX * (1 - t), wingRidge.y - reachX * (1 - t) * wing.pitch + lift + .1 - Math.sin(s * Math.PI) * .06 * t + Math.pow(1 - t, 5) * .09, side > 0 ? zFront - (zFront - zBack) * s : zBack + (zFront - zBack) * s)
  plane(wingSlope(1), 5.4, 3.5, .02, 8, 6); plane(wingSlope(-1), 5.4, 3.5, -.06, 8, 6)
  for (const side of [1, -1] as const) { const p = wingSlope(side, .02), s = side > 0 ? 0 : 1, a = p(s, 0), b = p(s, 1), u = wingSlope(side, -.03); timber.beam([a.x, a.y, zFront], [b.x, b.y + .04, zFront], .26, .1, { tone: .04 }); const e = [u(0, 0), u(1, 0), u(1, .25), u(0, .25)]; timber.quad(e[3], e[2], e[1], e[0], 2, .4, -.24) }
  cap(v(wingRidge.x, wingRidge.y + .25, zFront), v(wingRidge.x, wingRidge.y + .22, zBack + .6), 13)
  // Two dormers looking down the path.
  for (const x of [.55, 2.95]) {
    const w = .52, z = 5.15, base = roofAt(z) + .12, wall = base + .72, peak = wall + w * 1.15
    const face = outline([[x - w, base - .1], [x + w, base - .1], [x + w, wall], [x, peak], [x - w, wall]]), o = { x0: x - .3, x1: x + .3, y0: base + .12, y1: base + .68 }; face.holes.push(hole(o))
    plaster.shape(face, facing(v(0, 0, z), v(1, 0, 0)), .42, .02, (a, y) => (peak - Math.abs(a - x) * 1.15 - y) * .9); pane(o, onFront(z), [0, 0, 1], [2, 2])
    for (const s of [-1, 1]) {
      const far = z - (wall - base) / room.pitch, e = s > 0 ? [v(x + w, base - .12, z), v(x + w, wall, far), v(x + w, wall, z)] : [v(x - w, base - .12, z), v(x - w, wall, z), v(x - w, wall, far)]; plaster.quad(e[0], e[1], e[2], e[0], .3, .3, -.05)
      const out = w + .16, low = peak - out * 1.15 + .1, ridgeBack = z - (peak - base) / room.pitch - .25, lowBack = z - (low - base) / room.pitch - .1, edge = v(x + s * out, low, z + .24), high = v(x, peak + .1, z + .24), highBack = v(x, peak + .1, ridgeBack), edgeBack = v(x + s * out, low, lowBack)
      if (s > 0) tiles.quad(edge, edgeBack, highBack, high, .45, .3, .03); else tiles.quad(edgeBack, edge, high, highBack, .45, .3, -.02)
      timber.beam([edge.x, edge.y - .04, edge.z], [high.x, high.y - .04, high.z], .13, .07, { tone: .04 })
    }
    cap(v(x, peak + .13, z + .26), v(x, peak + .13, z - 1.35), 5)
  }
  // Rubble foot, chimney, doorstep and the stones round the door.
  const course = (from: readonly number[], to: readonly number[], out: readonly number[], skip?: (x: number) => boolean) => {
    for (let k = 0; k < 2; k++) { const long = Math.hypot(to[0] - from[0], to[1] - from[1]); for (let d = -(k * .2); d < long;) { const w = .34 + r() * .36, a = Math.max(0, d), b = Math.min(long, d + w) - .015; d += w; if (b - a < .08) continue
      const X = (t: number) => from[0] + (to[0] - from[0]) * t / long, Z = (t: number) => from[1] + (to[1] - from[1]) * t / long; if (skip?.((X(a) + X(b)) / 2)) continue
      const p = .11 + r() * .09, y = foot + k * .4; stone.rock(Math.min(X(a), X(b)) - (out[0] ? .1 : 0) + (out[0] > 0 ? .05 : 0), y, Math.min(Z(a), Z(b)) - (out[1] ? .1 : 0), Math.max(X(a), X(b)) + (out[0] > 0 ? p : 0), y + .39, Math.max(Z(a), Z(b)) + (out[1] > 0 ? p : 0), (r() - .5) * .22, { round: .42, steps: 4 }) } }
  }
  course([wing.x1, z1], [x1 + .06, z1], [0, 1], x => Math.abs(x - doorway.x) < doorway.width / 2 + .05); course([wing.x0 - .06, wing.z1], [wing.x1 + .06, wing.z1], [0, 1]); course([x1, z0], [x1, z1], [1, 0]); course([wing.x1, z1], [wing.x1, wing.z1], [1, 0]); course([x0, z0], [x0, 2], [-1, 0]); course([x0, z0], [x1, z0], [0, -1]); course([wing.x0, 1], [wing.x0, wing.z1], [-1, 0])
  for (let y = roofAt(-.1) - .9, k = 0; y < ridgeY + 1.5; y += .27, k++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const w = .46 - k * .006, s = k % 2 ? .07 : -.07, cx = -3.45, cz = -.1, a = i ? cx + s : cx - w, b = i ? cx + w : cx + s - .015, c = j ? cz - s : cz - w, d = j ? cz + w : cz - s - .015; stone.rock(a, y, c, b, y + .265, d, (r() - .5) * .22, { round: .3, steps: 3 }) }
  stone.box(-4.02, ridgeY + 1.48, -.68, -2.88, ridgeY + 1.62, .48, .1, .6, .02); for (const x of [-3.68, -3.22]) stone.beam([x, ridgeY + 1.6, -.1], [x, ridgeY + 2, -.1], .26, .26, { tone: -.05 })
  const R = doorway.width / 2, spring = doorway.height - R
  for (let i = 0; i < 11; i++) { const a = (i + .5) / 11 * Math.PI, wide = (R + .13) * Math.PI / 11 / 2, deep = .13 + r() * .03; stone.rock(-wide, -.1, -.18, wide, deep, .17 + r() * .04, (r() - .4) * .2, { round: .4, matrix: new Matrix4().makeRotationZ(a - Math.PI / 2).setPosition(doorway.x + Math.cos(a) * (R + .1), spring + Math.sin(a) * (R + .1), z1 + .02) }) }
  for (const s of [-1, 1]) for (let y = -.34, k = 0; y < spring - .05; y += .325, k++) { const w = (k % 2 ? .2 : .3) + r() * .05, a = doorway.x + s * (R - .01), b = a + s * w; stone.rock(Math.min(a, b), y, z1 - .16, Math.max(a, b), y + .325, z1 + .18 + r() * .04, (r() - .4) * .2, { round: .38 }) }
  for (const [a, b, y, z, e] of [[-.42, 1.42, -.05, z1 - .16, 7.0], [-.62, 1.62, -.21, 6.9, 7.42]] as const) { const cut = a + (b - a) * (.42 + r() * .2); stone.rock(a, foot, z, cut + .005, y + .045, e, .06, { round: .16, rough: .012, steps: 7 }); stone.rock(cut - .005, foot, z, b, y + .04, e + .05, 0, { round: .16, rough: .012, steps: 7 }) }
  const root = new Group(); root.name = 'Cottage'
  const materials = { plaster: outdoorPaint('outerPlaster'), timber: outdoorPaint('outerTimber'), tiles: outdoorPaint('shingles'), stone: outdoorPaint('stone'), green: outdoorPaint('weathered'), glass: glassPaint() }
  for (const [name, builder] of Object.entries({ plaster, timber, tiles, stone, green, glass }) as [keyof typeof materials, Builder][]) { const mesh = new Mesh(builder.geometry(), materials[name]); mesh.name = `Cottage ${name}`; mesh.raycast = () => {}; root.add(mesh) }
  root.add(createLantern())
  return root
}

function createLantern() {
  const b = new Builder(97), x = -.55, y = 2.0, z = shell.z1 + .28
  b.beam([x, y + .3, z - .3], [x, y + .3, z + .02], .04, .04, { rough: 0 }); b.beam([x, y + .3, z], [x, y + .2, z], .03, .03, { rough: 0 }); b.box(x - .1, y + .14, z - .1, x + .1, y + .19, z + .1, -.1, .6, 0); b.box(x - .09, y - .13, z - .09, x + .09, y - .09, z + .09, -.1, .6, 0)
  for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.beam([x + p * .08, y - .1, z + q * .08], [x + p * .08, y + .15, z + q * .08], .022, .022, { rough: 0 })
  const g = new Group(), lamp = new Mesh(new BoxGeometry(.12, .22, .12), new MeshBasicMaterial({ color: '#ffd68a' })); lamp.position.set(x, y + .02, z); lamp.raycast = () => {}
  const cage = new Mesh(b.geometry(), outdoorPaint('outerTimber')); cage.raycast = () => {}; g.add(cage, lamp); return g
}

/** The front door on its hinge: green boards, iron straps and a ring. The empty box in front of it is what a click lands on. */
export function createDoor() {
  const hinge = new Group(); hinge.name = 'Cottage door'; const w = doorway.width - .05, left = doorway.x - w / 2, h = doorway.height - .03
  hinge.position.set(left, 0, doorway.z)
  const s = arch(new Shape(), w / 2, w, h, .02) as Shape, g = new ExtrudeGeometry(s, { depth: .07, bevelEnabled: false, curveSegments: 12 }); g.translate(0, 0, -.035)
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * .55 + .02, p.getY(i) * .4)
  g.setAttribute('aInfo', new BufferAttribute(new Float32Array(p.count * 2).map((_, i) => i % 2 ? 9 : .04), 2))
  const boards = new Mesh(g, outdoorPaint('weathered', true)); boards.raycast = () => {}; hinge.add(boards)
  const iron = new Builder(101); for (const y of [.42, 1.5]) for (const z of [.045, -.045]) iron.box(.02, y, Math.min(z, 0) - .008, w * .72, y + .07, Math.max(z, 0) + .008, -.18, .6, .004)
  for (const z of [.075, -.075]) { iron.box(w - .2, 1.0, z - .02, w - .1, 1.12, z + .02, -.1, .6, .004); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, b = (i + 1) / 8 * 6.283; iron.beam([w - .15 + Math.cos(a) * .06, .98 + Math.sin(a) * .06, z], [w - .15 + Math.cos(b) * .06, .98 + Math.sin(b) * .06, z], .018, .018, { rough: 0, tone: .12 }) } }
  const straps = new Mesh(iron.geometry(), outdoorPaint('outerTimber')); straps.raycast = () => {}; hinge.add(straps)
  const touch = new Mesh(new BoxGeometry(doorway.width + .5, doorway.height + .3, .7), new MeshBasicMaterial({ visible: false })); touch.name = 'hit:door'; touch.position.set(doorway.x, doorway.height / 2, doorway.z + .3); touch.userData = { zone: 'out', place: 'inside', hoverLabel: 'Go inside' }
  return { hinge, touch }
}

/** The bunny's hole: an arch of old roots and stones in a grassy bank, with the dark behind it. */
export function createBurrow() {
  const root = new Group(); root.name = 'Burrow'; root.position.copy(burrow); root.rotation.y = burrowYaw
  const stone = new Builder(103), roots = new Builder(107), dark = new BufferGeometry(), r = seeded(33), W = .43, H = .6
  const at = (a: number, k: number, z: number) => new Vector3(Math.cos(a) * W * k, Math.pow(Math.max(0, Math.sin(a)), .85) * H * k - .04, z)
  // Old roots, thick and round, winding over the opening and into the ground either side.
  for (let strand = 0; strand < 5; strand++) {
    const k = 1.07 + strand * .085, z = .2 - strand * .06, wave = r() * 6, thick = .1 - strand * .008, foot = .1 + r() * .22
    const p = Array.from({ length: 12 }, (_, i) => { const a = .02 + (Math.PI - .04) * i / 11; return at(a, k + Math.sin(a * 3 + wave) * .05, z + Math.cos(a * 4 + wave) * .045) })
    p.unshift(new Vector3(p[0].x + foot, -.2, z + .12 + r() * .1)); p.push(new Vector3(p[p.length - 1].x - foot * .9, -.2, z + .1 + r() * .14))
    roots.root(p, t => thick * (.62 + .5 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) + .1 * Math.sin(t * 23 + wave)), (strand % 2 ? .07 : -.03) + (r() - .5) * .06)
  }
  // Boulders shouldering the roots, half sunk in the grass.
  for (const [x, y, s, z] of [[-.74, .08, .21, .26], [.76, .06, .23, .2], [-1.02, .04, .17, .14], [1.04, .03, .18, .24], [-.56, -.04, .13, .46], [.58, -.05, .12, .48], [-.84, .34, .15, .06], [.88, .36, .16, .0]]) stone.rock(x - s, y - s * .8, z - s * .85, x + s, y + s * .75, z + s * .85, (r() - .5) * .16, { round: .5, rough: .07, steps: 7 })
  // The way down: earth that darkens toward the back, so the hole has a depth to it.
  const rings = [1.1, .92, .74, .56, .38, .2, .01], shades = ['#6b4629', '#4b2f1c', '#352114', '#26180f', '#1c120c', '#160e0a', '#140c09'].map(c => new Color(c)), n = 22, spot: number[] = [], shade: number[] = [], tri: number[] = []
  rings.forEach((k, j) => { for (let i = 0; i <= n; i++) { const p = at(i / n * Math.PI, k, .12 - j * .003); spot.push(p.x + (1 - k) * .05, p.y * .94 - (i === 0 || i === n ? .14 : 0), p.z); shade.push(shades[j].r, shades[j].g, shades[j].b); if (j && i) { const a = (j - 1) * (n + 1) + i, b = j * (n + 1) + i; tri.push(a - 1, a, b, a - 1, b, b - 1) } } })
  dark.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); dark.setAttribute('color', new BufferAttribute(new Float32Array(shade), 3)); dark.setIndex(tri); const way = new Mesh(dark, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide })); way.raycast = () => {}; root.add(way)
  // Rootlets hanging in the mouth, and a little tuft of them on the brow.
  for (const [a, k] of [[1.05, .26], [1.5, .15], [1.85, .24], [2.2, .32], [.8, .16]]) roots.root([at(a, 1.05, .2), at(a, .97, .25).add(new Vector3(.02, -.03, 0)), at(a, 1 - k, .23).add(new Vector3((r() - .5) * .06, 0, 0))], t => .016 * (1.15 - t), 0, .1, 6)
  for (const [b, paint] of [[stone, 'stone'], [roots, 'outerTimber']] as const) { const m = new Mesh(b.geometry(), outdoorPaint(paint)); m.raycast = () => {}; root.add(m) }
  return root
}
/** The hole looks toward the path and the door. */
export { burrowYaw } from '../world/journey'
