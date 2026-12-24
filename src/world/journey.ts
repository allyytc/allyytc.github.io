import { CatmullRomCurve3, Vector3 } from 'three'

/** Everything that decides where things are: the trail from the deep wood to the cottage door, the bunny's burrow beside it, the stream, and the lie of the land. */
export const floorY = -.34 // the ground the cottage stands on
export const burrow = new Vector3(3.25, floorY, 8.45)
/** The grassy bank the burrow is dug into, just behind its opening. */
export const burrowYaw = -.62 // it looks toward the path and the door
const bank = { x: 3.62, z: 7.93, r: 1.3, high: .98 }
export const nearBank = (x: number, z: number) => Math.hypot(x - bank.x, z - bank.z)
export const trail = new CatmullRomCurve3([
  [-4.2, 47], [-3.2, 42.5], [-.6, 38], [1.6, 33.5], [.6, 29], [-2.2, 25], [-2.6, 21], [.2, 17.4], [2.5, 14.2], [2.6, 11.6], [1.7, 9.4], [.75, 8.0], [.5, 6.8],
].map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal')
export const stream = new CatmullRomCurve3([
  [-13, -30], [-14, -16], [-12.4, -7], [-10.6, 1], [-8.6, 7], [-3.6, 10.8], [2.9, 12.3], [9, 12.9], [16, 12], [26, 14], [46, 13],
].map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal')

const sample = (curve: CatmullRomCurve3, n: number) => curve.getSpacedPoints(n).map(p => [p.x, p.z] as const)
const trailPoints = sample(trail, 90), streamPoints = sample(stream, 90)
function distance(points: readonly (readonly [number, number])[], x: number, z: number) {
  let best = 1e9
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i], [bx, bz] = points[i + 1], dx = bx - ax, dz = bz - az
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), px = ax + dx * t - x, pz = az + dz * t - z
    best = Math.min(best, px * px + pz * pz)
  }
  return Math.sqrt(best)
}
export const trailDistance = (x: number, z: number) => distance(trailPoints, x, z)
export const streamDistance = (x: number, z: number) => distance(streamPoints, x, z)
export const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const wave = (x: number, z: number) => Math.sin(x * .31 + z * .17) * .5 + Math.sin(x * .13 - z * .23 + 2) * .7 + Math.sin(x * .57 + z * .49 + 4) * .22

/** Distance outside the cabin's own flat plot (0 on it). */
const plot = (x: number, z: number) => Math.hypot(Math.max(0, Math.abs(x + .2) - 6.6), Math.max(0, Math.abs(z - 2.8) - 6.6))
/** Ground height: flat under the cabin and trail, rolling elsewhere, falling away behind the cabin so it sits on a hilltop. */
export function landHeight(x: number, z: number) {
  const near = trailDistance(x, z), water = streamDistance(x, z), away = smooth(0, 7, plot(x, z))
  const rolling = wave(x, z) * .42 * away * smooth(.6, 4, near)
  const banks = smooth(2.2, 9, near) * smooth(20, 27, z) * 1.15 // the wood rises gently either side of the trail
  const hill = -smooth(6, 34, -z) * 7.5 - smooth(14, 44, Math.abs(x)) * smooth(16, 0, z) * 4.5
  const bed = -.5 * (1 - smooth(.35, 1.55, water))
  return floorY + rolling + banks + hill + bed
}
export const bankHeight = (x: number, z: number) => bank.high * (1 - smooth(.3, bank.r, nearBank(x, z))) * (1 - smooth(-.16, .1, (x - burrow.x) * Math.sin(burrowYaw) + (z - burrow.z) * Math.cos(burrowYaw))) // cut away in front of the opening
/** Under the house the ground is dug out, so nothing green comes up through the library's sunken floor. */
export const dugOut = (x: number, z: number) => (x > -4.3 && x < 4 && z > -2.9 && z < 6.1) || (x > -4.3 && x < -1.6 && z > 1.5 && z < 6.8) ? .6 : 0
export const groundHeight = (x: number, z: number) => landHeight(x, z) + bankHeight(x, z) - dugOut(x, z)
export const waterLevel = floorY - .17
/** How many hops the trail is long, and where each one ends. */
export const SITES = 33
export const restAt = (i: number) => i / SITES * .992
/** The stepping stones where the trail crosses the stream: one under every landing place, and one between each two. The bunny lands on them, so the stones and its feet are laid out from this one list. */
export const steppingStones: readonly { x: number; z: number; r: number; top: number }[] = Array.from({ length: SITES * 2 + 1 }, (_, i) => ({ p: trail.getPointAt(restAt(i / 2)), landing: i % 2 === 0 })).filter(s => streamDistance(s.p.x, s.p.z) < 1.3).map(({ p, landing }) => ({ x: p.x, z: p.z, r: landing ? .46 : .33, top: waterLevel + (landing ? .1 : .06) }))
/** Where feet land: the two doorsteps, a stepping stone, or the ground; nothing goes below the water. */
export const stepHeight = (x: number, z: number) => {
  if (Math.abs(x - .5) < 1.05 && z < 7.0) return -.01
  if (Math.abs(x - .5) < 1.2 && z < 7.44) return -.17
  const stone = steppingStones.find(s => Math.hypot(x - s.x, z - s.z) < s.r * .9)
  return Math.max(groundHeight(x, z), stone ? stone.top : streamDistance(x, z) < 1.45 ? waterLevel : -99)
}

export function seeded(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 } }

/** Openings in the canopy where sun reaches the forest floor: x, z, radius. Shafts of light stand in the same places. */
export const glades: readonly (readonly [number, number, number])[] = [[-2.7, 41, 1.9], [1.4, 34.6, 1.8], [-.6, 27.6, 2.2], [-4.9, 34.2, 1.3], [4.9, 30.2, 1.4], [-6.2, 41.8, 1.1], [-2.8, 22, 3.6]]

// The intro camera along the trail: travel, side angle from straight behind the bunny, distance, height, how far ahead to look, look height.
const keys = [
  [0, .8, 4.0, .72, .62, .82], [.12, .48, 4.2, .9, 1, .92], [.3, -.42, 4.5, 1.05, 1.2, 1.05], [.48, .36, 4.7, 1.15, 1.6, 1.1], [.6, .1, 5.4, 1.35, 3, 1.5], [.72, .34, 5.8, 1.75, 3.4, 1.7], [.86, .3, 5.6, 1.7, 1.8, 1.25], [1, .14, 6.3, 1.5, 0, 1.0],
]
export function cameraKeys(u: number) {
  const i = Math.max(1, keys.findIndex(k => k[0] >= u)), a = keys[i - 1], b = keys[i], t = smooth(0, 1, (u - a[0]) / (b[0] - a[0]))
  return a.map((v, k) => v + (b[k] - v) * t)
}
const here = new Vector3(), next = new Vector3(), last = new Vector3()
export function trailPose(u: number) {
  u = Math.max(0, u)
  trail.getPointAt(Math.min(.999, u), here); trail.getPointAt(Math.min(.999, u + .035), next); trail.getPointAt(Math.max(0, u - .035), last)
  return { point: here, heading: Math.atan2(next.x - last.x, next.z - last.z) }
}
export function cameraGround(u: number, further = 1): readonly [number, number] {
  const { point, heading } = trailPose(u), [, side, near] = cameraKeys(u), reach = near * further, back = heading + Math.PI + side
  return [point.x + Math.sin(back) * reach, point.z + Math.cos(back) * reach]
}

/** The lines of sight from the opening's camera to the bunny, desktop and phone. Nothing tall may stand in them. */
const sightLines = Array.from({ length: 121 }, (_, i) => { const u = i / 120 * .992, p = trailPose(u).point.clone(); return [.8, 1.32].map(k => [...cameraGround(u, k), p.x, p.z] as const) }).flat()
/** How far a spot is from the nearest line of sight, and how close to the bunny along it (0 at the lens, 1 at the bunny). */
export function sightAt(x: number, z: number): readonly [number, number] {
  let best = 1e9, along = 0
  for (const [ax, az, bx, bz] of sightLines) { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), d = Math.hypot(ax + dx * t - x, az + dz * t - z); if (d < best) { best = d; along = t } }
  return [best, along]
}
