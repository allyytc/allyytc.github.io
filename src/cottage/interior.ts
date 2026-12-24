import { Group, Matrix4, Mesh, Path, Vector3 } from 'three'
import { Builder, arch, hole, outline, roundHole } from './build'
import { indoorPaint } from './paint'
import { createProps } from './props'
import { doorway, loftWindow, room, windows } from './plan'
import type { Opening } from './plan'

const v = (x: number, y: number, z: number) => new Vector3(x, y, z)
/** Wall matrices: outline x runs along the wall, y up, and the painted face looks into the room. */
const facing = (origin: Vector3, along: Vector3) => new Matrix4().makeBasis(along, v(0, 1, 0), new Vector3().crossVectors(along, v(0, 1, 0))).setPosition(origin)

/** The inside of the cottage: limewashed walls, hewn beams, wide boards, small-paned windows. Furniture is separate. */
export function createInterior() {
  const { x0, x1, z0, z1, back, eave, top, pitch } = room, plaster = new Builder(31), timber = new Builder(37), floor = new Builder(41), stone = new Builder(43)
  const frontFlat = z1 - (top - eave) / pitch, backFlat = z0 + (top - back) / pitch
  floor.quad(v(x0, 0, z1), v(x1, 0, z1), v(x1, 0, z0), v(x0, 0, z0), (x1 - x0) / 2.3, (z1 - z0) / 3.4)
  // Walls. Side walls are drawn in (z, y); the left one is mirrored so that its face still looks inward.
  const backWall = outline([[x0, 0], [x1, 0], [x1, back], [x0, back]]); windows.back.forEach(o => backWall.holes.push(hole(o))); backWall.holes.push(roundHole(loftWindow.x, loftWindow.y, loftWindow.r))
  plaster.shape(backWall, facing(v(0, 0, z0), v(1, 0, 0)), .42)
  const profile = (s: number) => [[z0 * s, 0], [z1 * s, 0], [z1 * s, eave], [frontFlat * s, top], [backFlat * s, top], [z0 * s, back]]
  const right = outline(profile(1)); windows.right.forEach(o => right.holes.push(hole(o)))
  plaster.shape(right, facing(v(x1, 0, 0), v(0, 0, 1)), .42)
  plaster.shape(outline(profile(-1)), facing(v(x0, 0, 0), v(0, 0, -1)), .42)
  const front = outline([[-x1, 0], [-x0, 0], [-x0, eave], [-x1, eave]]); front.holes.push(arch(new Path(), -doorway.x, doorway.width, doorway.height, .001)); [windows.front[0], windows.wing[0]].forEach(o => front.holes.push(hole({ ...o, x0: -o.x1, x1: -o.x0 })))
  plaster.shape(front, facing(v(0, 0, z1), v(-1, 0, 0)), .42)
  // Boarded ceiling following the roof, with a flat collar.
  const lid = (za: number, ya: number, zb: number, yb: number) => floor.quad(v(x0, ya, za), v(x1, ya, za), v(x1, yb, zb), v(x0, yb, zb), (x1 - x0) / 2.6, Math.hypot(zb - za, yb - ya) / 3.4, -.1)
  lid(z0, back, backFlat, top); lid(backFlat, top, frontFlat, top); lid(frontFlat, top, z1, eave)
  const T = (a: readonly number[], b: readonly number[], w: number, d: number, face: readonly number[] = [0, 0, 1], tone?: number) => timber.beam(a, b, w, d, { facing: face, tone, rough: .014 })
  // Beams: ties across the ceiling, rafters down the front slope, posts and rails on the walls.
  for (const z of [backFlat, -.1, 1.9, frontFlat]) T([x0, top - .13, z], [x1, top - .13, z], .24, .26, [0, 1, 0])
  T([x0, top - .05, 2.9], [x1, top - .05, 2.9], .14, .14, [0, 1, 0])
  for (const x of [-3.85, -1.95, 0, 1.95, 3.85]) { T([x, top - .04, frontFlat], [x, eave - .02, z1], .16, .16, [0, 1, 1]); T([x, back - .02, z0], [x, top - .04, backFlat], .16, .16, [0, 1, -1]); T([x, top - .06, backFlat], [x, top - .06, frontFlat], .13, .1, [0, 1, 0]) }
  T([x0, back - .08, z0 + .06], [x1, back - .08, z0 + .06], .2, .16); T([x0, .09, z0 + .03], [x1, .09, z0 + .03], .17, .07)
  T([x0 + .08, 0, z0 + .08], [x0 + .08, back, z0 + .08], .2, .2); T([x1 - .08, 0, z0 + .08], [x1 - .08, back, z0 + .08], .2, .2)
  for (const [x, s] of [[x0, 1], [x1, -1]] as const) {
    const px = x + s * .06, face = [s, 0, 0]
    for (const z of [-1.15, 1.6, 4.75]) T([px, 0, z], [px, z > 4 ? 4.1 : top - .1, z], .2, .15, face)
    T([px, 2.62, z0], [px, 2.62, z1], .17, .13, face); T([px - s * .02, .09, z0], [px - s * .02, .09, z1], .17, .07, face)
    T([px, 2.7, -1.15], [px, 3.95, -2.2], .13, .11, face); T([px, 2.7, 1.6], [px, 4.5, .4], .13, .11, face); T([px, 2.7, 1.6], [px, 4.5, 2.8], .13, .11, face)
  }
  for (const x of [x0 + .08, -1.45, -.32, 1.32, x1 - .08]) T([x, 0, z1 - .05], [x, eave, z1 - .05], .17, .13, [0, 0, -1])
  T([x0, eave - .07, z1 - .05], [x1, eave - .07, z1 - .05], .2, .15, [0, 0, -1])
  // Windows: casing, sill and glazing bars. `place` turns along-wall, height, depth-into-wall into world space.
  const frame = (o: Opening, place: (a: number, y: number, d: number) => number[], face: readonly number[], bars: readonly [number, number]) => {
    const lining = (a: number[], b: number[]) => timber.beam(a, b, .05, .36, { facing: face, rough: 0, tone: .06 })
    lining(place(o.x0, o.y0, .16), place(o.x0, o.y1, .16)); lining(place(o.x1, o.y0, .16), place(o.x1, o.y1, .16)); lining(place(o.x0, o.y1, .16), place(o.x1, o.y1, .16)); lining(place(o.x0, o.y0, .16), place(o.x1, o.y0, .16))
    for (const [a, b] of [[place(o.x0 - .05, o.y0, -.03), place(o.x0 - .05, o.y1, -.03)], [place(o.x1 + .05, o.y0, -.03), place(o.x1 + .05, o.y1, -.03)], [place(o.x0 - .13, o.y1 + .05, -.03), place(o.x1 + .13, o.y1 + .05, -.03)]]) T(a, b, .11, .07, face)
    timber.beam(place(o.x0 - .15, o.y0 - .03, -.08), place(o.x1 + .15, o.y0 - .03, -.08), .06, .3, { facing: face, rough: .004, tone: .1 })
    for (let i = 1; i < bars[0]; i++) { const a = o.x0 + (o.x1 - o.x0) * i / bars[0]; timber.beam(place(a, o.y0, .1), place(a, o.y1, .1), i * 2 === bars[0] ? .06 : .032, .04, { facing: face, rough: 0, tone: .04 }) }
    for (let i = 1; i < bars[1]; i++) { const y = o.y0 + (o.y1 - o.y0) * i / bars[1]; timber.beam(place(o.x0, y, .1), place(o.x1, y, .1), .032, .04, { facing: face, rough: 0, tone: .04 }) }
  }
  windows.right.forEach(o => frame(o, (a, y, d) => [x1 + d, y, a], [-1, 0, 0], [4, 3])); windows.back.forEach(o => frame(o, (a, y, d) => [a, y, z0 - d], [0, 0, 1], [4, 2]))
  for (const o of [windows.front[0], windows.wing[0]]) frame(o, (a, y, d) => [a, y, z1 + d], [0, 0, -1], [4, 3])
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, b = (i + 1.06) / 14 * 6.283, at = (t: number, r: number) => [loftWindow.x + Math.cos(t) * r, loftWindow.y + Math.sin(t) * r, z0 + .02]; T(at(a, loftWindow.r + .02), at(b, loftWindow.r + .02), .09, .12) }
  T([loftWindow.x - loftWindow.r, loftWindow.y, z0 - .03], [loftWindow.x + loftWindow.r, loftWindow.y, z0 - .03], .035, .04); T([loftWindow.x, loftWindow.y - loftWindow.r, z0 - .03], [loftWindow.x, loftWindow.y + loftWindow.r, z0 - .03], .035, .04)
  // Door lining, and the chimney breast carried up through the ceiling.
  const R = doorway.width / 2, spring = doorway.height - R
  for (const s of [-1, 1]) timber.beam([doorway.x + s * R, 0, z1 + .14], [doorway.x + s * R, spring, z1 + .14], .06, .42, { facing: [0, 0, 1], rough: 0 })
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI, b = (i + 1.03) / 10 * Math.PI, at = (t: number) => [doorway.x + Math.cos(t) * R, spring + Math.sin(t) * R, z1 + .14]; timber.beam(at(a), at(b), .06, .42, { facing: [0, 0, 1], rough: 0 }) }
  for (let y = 3.55, k = 0; y < top; y += .24, k++) for (let i = 0; i < 3; i++) stone.box(-3.95, y, -.68 + i * .38 + (k % 2 ? .06 : 0), -3.2 + (i % 2) * .02, y + .225, -.68 + (i + 1) * .38 - .02 + (k % 2 ? .06 : 0), .1 + ((i * 7 + k * 3) % 5) * .03, .6, .012)
  const root = new Group(); root.name = 'Cottage room'
  for (const [builder, paint] of [[plaster, 'plaster'], [timber, 'timber'], [floor, 'planks'], [stone, 'hearthstone']] as const) { const mesh = new Mesh(builder.geometry(), indoorPaint(paint)); mesh.name = `Room ${paint}`; mesh.raycast = () => {}; root.add(mesh) }
  root.add(createProps())
  return root
}
