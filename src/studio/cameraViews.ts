import sceneBounds from './sceneBounds.json' with { type: 'json' }
import { at } from '../rooms/place'
import type { Place } from '../rooms/place'
export type Vec3 = readonly [number, number, number]
export interface CameraView {
  position: Vec3
  target: Vec3
  span: readonly [number, number]
  // CameraControls constrains each orbit around the measured focus area.
  orbit: { azimuth: readonly [number, number]; polar: readonly [number, number] }
  zoom: readonly [number, number]
  /** The new rooms are composed like pictures: a fixed spot, with a lens that widens in tall windows so that nothing important is cut off. */
  picture?: { wide: Picture; tall: Picture }
}
/** fov = lens in a wide window; across = the least the picture must show from side to side, in degrees; turn/tilt = how far one can look around. */
export interface Picture { at: Vec3; to: Vec3; fov: number; across: number }
function picture(wide: Picture, tall: Picture, turn: number, tilt: number): CameraView {
  const offset: Vec3 = [wide.at[0] - wide.to[0], wide.at[1] - wide.to[1], wide.at[2] - wide.to[2]], azimuth = Math.atan2(offset[0], offset[2]), polar = Math.acos(offset[1] / Math.hypot(...offset))
  return { target: wide.to, position: wide.at, span: [4, 3], orbit: { azimuth: [azimuth - turn, azimuth + turn], polar: [polar - tilt, Math.min(1.62, polar + tilt)] }, zoom: [.9, 1.25], picture: { wide, tall } }
}
function view(target: Vec3, offset: Vec3, span: readonly [number, number]): CameraView {
  const azimuth = Math.atan2(offset[0], offset[2])
  return {
    target, span,
    position: [target[0] + offset[0], target[1] + offset[1], target[2] + offset[2]],
    orbit: { azimuth: [azimuth - .18, azimuth + .18], polar: [.85, 1.28] },
    zoom: [.9, 1.25],
  }
}
interface Bounds { min: number[]; max: number[]; center: number[]; size: number[] }
const nodes = sceneBounds.nodes as Record<string, Bounds>
function union(names: string[]): Bounds {
  const boxes = names.map(n => nodes[n])
  const min = [0, 1, 2].map(i => Math.min(...boxes.map(b => b.min[i])))
  const max = [0, 1, 2].map(i => Math.max(...boxes.map(b => b.max[i])))
  return { min, max, center: min.map((v, i) => (v + max[i]) / 2), size: min.map((v, i) => max[i] - v) }
}
function measured(bounds: Bounds, offset: Vec3, minimumSpan: readonly [number, number], lift = 0): CameraView {
  const target: Vec3 = [bounds.center[0], bounds.center[1] + lift, bounds.center[2]]
  const length = Math.hypot(...offset)
  const horizontal = Math.hypot(offset[0], offset[2])
  const right = [offset[2] / horizontal, 0, -offset[0] / horizontal]
  const direction = offset.map(v => v / length)
  const up = [direction[1] * right[2], direction[2] * right[0] - direction[0] * right[2], -direction[1] * right[0]]
  let width = 0, height = 0
  for (const x of [bounds.min[0], bounds.max[0]]) for (const y of [bounds.min[1], bounds.max[1]]) for (const z of [bounds.min[2], bounds.max[2]]) {
    const p = [x - target[0], y - target[1], z - target[2]]
    width = Math.max(width, Math.abs(p.reduce((n, v, i) => n + v * right[i], 0)) * 2)
    height = Math.max(height, Math.abs(p.reduce((n, v, i) => n + v * up[i], 0)) * 2)
  }
  return view(target, offset, [Math.max(minimumSpan[0], width * 1.2), Math.max(minimumSpan[1], height * 1.2)])
}
/** Re-aim a fitted view at the same target from owner-chosen angles, tightening the frame by `closer`. */
function reframe(base: CameraView, azimuth: number, polar: number, closer: number, lift = 0): CameraView {
  const distance = Math.hypot(base.position[0] - base.target[0], base.position[1] - base.target[1], base.position[2] - base.target[2])
  const offset: Vec3 = [distance * Math.sin(polar) * Math.sin(azimuth), distance * Math.cos(polar), distance * Math.sin(polar) * Math.cos(azimuth)]
  return view([base.target[0], base.target[1] + lift, base.target[2]], offset, [base.span[0] / closer, base.span[1] / closer])
}
// Just inside the front door, at standing height: the whole room with its walls, ceiling and windows.
const home = view([.02, 1.5, -.35], [.2, .42, 5.75], [8.4, 5.2])
home.orbit = { azimuth: [-.5, .52], polar: [1.16, 1.56] }
// The living room as you come in: sofa and window on the left, the fire ahead, the stairs on the right.
const living = picture({ at: at('living', 1.42, 1.78, 2.95), to: at('living', -.24, .84, -1.9), fov: 54, across: 77 }, { at: at('living', 1.05, 1.72, 3.7), to: at('living', -.05, .95, -1.9), fov: 70, across: 48 }, .3, .13)
/** A closer look at one thing in the living room. */
const near = (from: Vec3, to: Vec3, across: number, tall: Vec3 = from) => picture({ at: from, to, fov: 40, across }, { at: tall, to, fov: 56, across: across * .8 }, .25, .12)
const study = picture({ at: at('study', 0, 1.5, 2.4), to: at('study', -.08, 1.13, -1.6), fov: 54, across: 74 }, { at: at('study', .55, 1.5, 2.45), to: at('study', 1.0, 1.12, -1.9), fov: 74, across: 46 }, .3, .14)
const studyDesk = picture({ at: at('study', .34, 1.38, -.42), to: at('study', .4, 1.08, -2), fov: 46, across: 58 }, { at: at('study', .4, 1.4, -.1), to: at('study', .4, 1.08, -2), fov: 60, across: 36 }, .3, .14)
// The contact corner beside the desk: the two blocks, the printer and the letter.
const studyContact = picture({ at: at('study', 1.78, 1.46, -.5), to: at('study', 2.1, 1.15, -2.05), fov: 46, across: 50 }, { at: at('study', 1.72, 1.46, -.2), to: at('study', 2.12, 1.15, -2.05), fov: 58, across: 34 }, .28, .12)
// The community room: from beside its door, along the table to the far wall with the board on the right; and close to the board.
const community = picture({ at: at('community', 3.3, 1.52, 3.86), to: at('community', 1.0, 1.2, 3.36), fov: 56, across: 76 }, { at: at('community', 2.75, 1.5, 4.15), to: at('community', 1.5, 1.34, 3.35), fov: 76, across: 42 }, .3, .13)
const communityBoard = picture({ at: at('community', .5, 1.52, 4.3), to: at('community', .45, 1.64, 2.4), fov: 52, across: 72 }, { at: at('community', 2.05, 1.5, 4.2), to: at('community', .75, 1.62, 2.45), fov: 70, across: 42 }, .2, .1)
// The art room: from just inside its red door toward the big window, then close to the easel and the sticker book.
const art = picture({ at: at('art', -2.3, 1.56, 2.86), to: at('art', -2.98, 1.12, 5.4), fov: 62, across: 82 }, { at: at('art', -2.3, 1.6, 2.72), to: at('art', -2.95, 1.35, 5.4), fov: 76, across: 44 }, .24, .12)
const artEasel = picture({ at: at('art', -2.72, 1.42, 3.5), to: at('art', -3.46, 1.06, 4.86), fov: 50, across: 62 }, { at: at('art', -2.66, 1.44, 3.3), to: at('art', -3.42, 1.06, 4.86), fov: 62, across: 38 }, .2, .1)
const artBook = picture({ at: at('art', -2.42, 1.42, 4.5), to: at('art', -1.86, .78, 4.76), fov: 48, across: 60 }, { at: at('art', -2.46, 1.44, 4.46), to: at('art', -1.86, .78, 4.76), fov: 60, across: 40 }, .18, .1)
// The sitting room and library: from the front window seat, past the round table to the shelves; and close to the two big books.
const sitting = picture({ at: at('sitting', -2.28, 1.42, 5.92), to: at('sitting', -3.46, .78, 3.7), fov: 64, across: 84 }, { at: at('sitting', -2.4, 1.42, 6.05), to: at('sitting', -3.3, .92, 3.7), fov: 76, across: 46 }, .24, .12)
const sittingBooks = picture({ at: at('sitting', -2.8, 1.12, 5.96), to: at('sitting', -3.4, .5, 5.12), fov: 46, across: 58 }, { at: at('sitting', -2.8, 1.14, 5.98), to: at('sitting', -3.4, .5, 5.12), fov: 58, across: 40 }, .18, .1)
// From the path across the clearing: the cottage, its garden and the burrow.
const garden = view([.1, 3.55, 5.6], [4.6, -1.3, 16], [13, 11])
garden.orbit = { azimuth: [-.28, .72], polar: [1.36, 1.62] }
export const cameraViews = {
  default: living,
  livingTable: near([-.35, 1.34, .72], [-1.4, .52, -.32], 46),
  garden,
  study,
  studyDesk,
  studyContact,
  community,
  communityBoard,
  art,
  artEasel,
  artBook,
  sitting,
  sittingBooks,
  // The first big room. It keeps the art, community and fireside sections until their own rooms are built.
  oldRoom: home,
  // Owner's Projects reference (Dec 2026): a near-frontal, closer desk view with the bookcase, staircase and armchair at the edges.
  workstation: reframe(measured(sceneBounds.zones.workstation, [8, 7.95, 13], [5.5, 4.2], .18), .32, 1.09, 1.4, -.22),
  stickerBook: measured(nodes.StickerBook, [1, 2.5, 3.5], [1.2, 1.0]),
  // Owner's porch/canvas reference: a lower, nearly frontal angle with the hearth alongside.
  designCorner: view([-5.6,1.1,1.8], [3.6,2.2,8.8], [5.0,4.0]),
  // Owner's Community reference (Dec 2026): eye level with the board, sign above and the monitor below, hearth chimney at left.
  communityPinboard: reframe(measured(union(['Community_ESC', 'Community_StartupHub', 'Community_DFA', 'Community_BeaverHacks', 'Community_AIClub', 'Community_BeaverHacks2026', 'Community_InnovationJam2026', 'Community_EngineersWeek']), [1.6, 4.5, 11], [4, 3.3]), .12, 1.33, 1.15),
  readingNook: view([-2.9,1.5,1.1], [5,5.2,11], [5.2,4.2]),
  archive: measured(sceneBounds.zones.archive, [6.5, 5.5, 11], [3.6, 3]),
  printer: measured(union(['PrinterBody', 'ResumePaper']), [7, 7, 12], [3.5, 2.7]),
  externalLinks: measured(union(['ExternalGitHub', 'ExternalLinkedIn']), [5, 6.8, 12], [3.7, 3]),
  // Phase 7G. Base targets sit on the objects' baked positions; layout/apply.ts translates them by each anchor's saved offset.
  aboutPortrait: view([.14, 3.02, -2.65], [4.8, 3.3, 7.7], [3.0, 2.5]),
  experienceShelf: measured(nodes.ExperienceVolume, [5, 6.8, 12], [3.7, 3]),
  loftBedding: view([2.1, 2.9, -1.9], [7, 7.5, 12], [4.5, 3.5]),
} satisfies Record<string, CameraView>
export type CameraViewName = keyof typeof cameraViews
export const placeOf = (view: CameraViewName): Place => view === 'garden' ? 'garden' : view === 'default' || view.startsWith('living') ? 'living' : view.startsWith('study') ? 'study' : view === 'community' || view === 'communityBoard' ? 'community' : view === 'art' || view === 'artEasel' || view === 'artBook' ? 'art' : view.startsWith('sitting') ? 'sitting' : 'room'
/** The view to rest on in each place. */
export const overviewOf: Record<Place, CameraViewName> = { garden: 'garden', living: 'default', study: 'study', community: 'community', sitting: 'sitting', art: 'art', room: 'oldRoom' }
const pictureOf = (view: CameraViewName, width: number, height: number) => { const own = (cameraViews[view] as CameraView).picture; return own && (width < height * .95 ? own.tall : own.wide) }
/** The room needs a wide lens to be seen from inside; close views and the garden use a gentler one. */
export function lensFor(viewName: CameraViewName, width: number, height: number) {
  const tall = width < height, own = pictureOf(viewName, width, height)
  if (own) return Math.min(82, Math.max(own.fov, Math.atan(Math.tan(own.across * Math.PI / 360) / (width / height)) * 360 / Math.PI))
  if (viewName === 'garden') return tall ? 56 : 38
  const wide = Math.min(tall ? 82 : 74, Math.max(46, Math.atan(.76 / (width / height)) * 360 / Math.PI))
  return viewName === 'oldRoom' ? wide : tall ? 66 : 40
}
/** Distance at which a view's span just fits the window. */
export function fitDistance(viewName: CameraViewName, width: number, height: number) {
  const own = pictureOf(viewName, width, height)
  if (own) return Math.hypot(own.at[0] - own.to[0], own.at[1] - own.to[1], own.at[2] - own.to[2])
  const { position, target, span: [w, h] } = cameraViews[viewName] as CameraView, half = Math.tan(lensFor(viewName, width, height) * Math.PI / 360)
  const wanted = Math.max(h / 2 / half, w / 2 / half / (width / height))
  if (viewName === 'garden') return Math.min(wanted, 16.5)
  // Indoors the viewer never backs through a wall.
  const offset = position.map((v, i) => v - target[i]), length = Math.hypot(...offset), low = [-3.6, .5, -2.6], high = [3.6, 3.7, 5.55]
  const free = offset.reduce((best, d, i) => Math.abs(d) < 1e-6 ? best : Math.min(best, ((d > 0 ? high[i] : low[i]) - target[i]) / (d / length)), Infinity)
  return Math.min(wanted, Math.max(.8, free))
}
/** Camera position and target for a view in a given window. The authored position only supplies the direction. */
export function framedView(viewName: CameraViewName, width: number, height: number): { distance: number; target: Vec3; position: Vec3 } {
  const own = pictureOf(viewName, width, height)
  if (own) return { distance: fitDistance(viewName, width, height), target: own.to, position: own.at }
  const { position, target: aim } = cameraViews[viewName], distance = fitDistance(viewName, width, height)
  const target: Vec3 = viewName === 'oldRoom' && width < height ? [aim[0] + .26, aim[1] + .12, aim[2]] : aim
  const offset = position.map((v, i) => v - aim[i]), length = Math.hypot(...offset)
  return { distance, target, position: target.map((v, i) => v + offset[i] / length * distance) as unknown as Vec3 }
}
