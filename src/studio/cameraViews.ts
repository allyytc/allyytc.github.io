import sceneBounds from './sceneBounds.json' with { type: 'json' }
export type Vec3 = readonly [number, number, number]
export interface CameraView {
  position: Vec3
  target: Vec3
  span: readonly [number, number]
  // CameraControls constrains each orbit around the measured focus area.
  orbit: { azimuth: readonly [number, number]; polar: readonly [number, number] }
  zoom: readonly [number, number]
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
// Owner-chosen starting angle (Dec 2026): a lower, more frontal, closer view with the porch, hearth, loft and signs all in frame.
// Fitted from the owner's screenshot: azimuth .31, polar 1.26, ~1.2x the old framing. Width span stays wide so narrow screens still fit the cabin.
const overviewAzimuth = .39, overviewPolar = 1.26, overviewDistance = Math.hypot(10, 9, 16)
const overview = view([-1.127, 2.155, .634], [
  overviewDistance * Math.sin(overviewPolar) * Math.sin(overviewAzimuth),
  overviewDistance * Math.cos(overviewPolar),
  overviewDistance * Math.sin(overviewPolar) * Math.cos(overviewAzimuth),
], [13.6, 8.45])
overview.zoom = [.82, 1.05]
overview.orbit = { azimuth: [overviewAzimuth - .14, overviewAzimuth + .14], polar: [overviewPolar - .12, overviewPolar + .07] }
export const cameraViews = {
  default: overview,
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
export function fitCamera(viewName: CameraViewName, width: number, height: number, zoom = 1) {
  const preset = cameraViews[viewName]
  const multiplier = Math.max(preset.zoom[0], Math.min(preset.zoom[1], zoom))
  return Math.min(width / preset.span[0], height / preset.span[1]) * multiplier
}
