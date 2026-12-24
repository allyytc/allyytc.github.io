import { CatmullRomCurve3, Vector3 } from 'three'
import { doorway } from '../cottage/plan'
import { framedView, lensFor } from '../studio/cameraViews'
import type { CameraViewName, Vec3 } from '../studio/cameraViews'
import { SITES, burrow, cameraKeys, groundHeight, restAt, smooth, streamDistance, trail, trailPose } from '../world/journey'
import { setDay } from '../world/mood'
import { digSpot } from './follow'

/** Scroll in five parts: the bunny digs itself out, leads to the door, nudges it, hops back to its burrow, and then you go in. */
export const DIG = .14, AT_DOOR = .64, NUDGED = .71, IN_BURROW = .81
/** Where the bunny lands on the first stepping stone in the water. */
export const AT_WATER = DIG + Array.from({ length: SITES }, (_, i) => i).find(i => { const p = trail.getPointAt(restAt(i)); return streamDistance(p.x, p.z) < 1.45 })! / SITES * (AT_DOOR - DIG)
/** With reduced motion the opening is a short set of still pictures, one per stretch of the scroll, each with the bunny in it. */
const stills = [.066, .2, .36, .5, .64, .705, IN_BURROW]
export const stillAt = (progress: number) => progress > .9 ? 1 : stills[Math.min(stills.length - 1, Math.floor(progress / .9 * stills.length))]
export interface Pose { position: Vec3; target: Vec3; fov: number }
const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const bunnyTravel = (progress: number) => Math.min(1, Math.max(0, (progress - DIG) / (AT_DOOR - DIG)))

/** The walk between a place in the garden and a view of the room. t = 0 is outside, 1 is inside; the middle is the doorway. */
export function throughDoor(t: number, from: Pose, to: Pose): Pose {
  const V = (p: Vec3) => new Vector3(...p), door = doorway.x, eye = new CatmullRomCurve3([V(from.position), new Vector3(door + .06, 1.5, 9.4), new Vector3(door, 1.58, 6.5), V(to.position)], false, 'catmullrom', .35)
  const look = new CatmullRomCurve3([V(from.target), new Vector3(door, 1.42, 5.2), new Vector3(door - .1, 1.45, 1.6), V(to.target)], false, 'catmullrom', .35)
  return { position: eye.getPoint(t).toArray() as Vec3, target: look.getPoint(t).toArray() as Vec3, fov: mix(from.fov, to.fov, smooth(.25, .95, t)) }
}
export const viewPose = (view: CameraViewName, width: number, height: number): Pose => { const { position, target } = framedView(view, width, height); return { position, target, fov: lensFor(view, width, height) } }

/** How far along the walk from the burrow to the living room a scroll position is: 0 is the garden, 1 the finished view. */
export const introWalk = (progress: number) => { const w = Math.min(1, Math.max(0, (progress - IN_BURROW) / (.99 - IN_BURROW))); return (w < .3 ? w * w / .6 : w < .7 ? w - .15 : .7 - (1 - w) ** 2 / .6) / .7 } // it sets off and arrives gently
interface Spot { x: number; y: number; z: number }
/** Where the camera takes the bunny to be, softened, and where it is right now. */
export interface Seen extends Spot { now?: Spot }
/** Turns the camera as little as it takes to keep the bunny whole and clear in the lower middle of the picture. */
function frame(pose: Pose, seen: Spot, aspect: number, sunk: number, side = aspect < 1 ? .16 : .24, over = aspect < 1 ? .2 : .3): Pose {
  const [cx, cy, cz] = pose.position, tan = Math.tan(pose.fov * Math.PI / 360), way = (x: number, y: number, z: number) => [Math.atan2(x - cx, z - cz), Math.atan2(y - cy, Math.hypot(x - cx, z - cz))] as const
  const [yawB, pitchB] = way(seen.x, seen.y + .42, seen.z), [yawV, pitchV] = way(...pose.target), wide = Math.atan(side * tan * aspect), low = Math.atan(sunk * tan), high = Math.atan(over * tan)
  const turn = Math.atan2(Math.sin(yawB - yawV), Math.cos(yawB - yawV)), yaw = yawB - Math.max(-wide, Math.min(wide, turn)), pitch = pitchB - Math.max(-low, Math.min(-high, pitchB - pitchV)), far = Math.hypot(pose.target[0] - cx, pose.target[1] - cy, pose.target[2] - cz)
  return { ...pose, target: [cx + Math.sin(yaw) * Math.cos(pitch) * far, cy + Math.sin(pitch) * far, cz + Math.cos(yaw) * Math.cos(pitch) * far] }
}
/** `limit` holds the visitor on the path while the room is still on its way; `seen` is where the bunny really is, `along` where the camera has got to on the trail. */
export function introPose(progress: number, width: number, height: number, limit = 1, seen?: Seen, along?: number): Pose {
  const u = Math.min(.999, along ?? bunnyTravel(progress)), [, side, reach, rise, lead, look] = cameraKeys(u), tall = width < height
  const { point, heading } = trailPose(u), near = smooth(DIG * .8, DIG * 2, progress), distance = reach * (tall ? 1.32 : 1) * mix(tall ? .74 : .8, tall ? .94 : .87, near), back = heading + Math.PI + side
  const x = point.x + Math.sin(back) * distance, z = point.z + Math.cos(back) * distance, ground = groundHeight(point.x, point.z)
  // The wood is blue and dim; day opens as the trees do.
  setDay(smooth(.47, .74, u))
  const loose: Pose = { position: [x, Math.max(ground, groundHeight(x, z)) + rise * (tall ? 1.2 : 1), z], target: [point.x + Math.sin(heading) * lead, ground + look, point.z + Math.cos(heading) * lead], fov: tall ? 44 : 32 }
  const rest = progress >= IN_BURROW ? burrow : progress < DIG * .8 ? digSpot : { x: point.x, y: ground, z: point.z }, soft = frame(loose, seen ?? rest, width / height, mix(mix(tall ? .24 : .36, tall ? .4 : .44, near), tall ? .3 : .34, smooth(NUDGED, IN_BURROW - .03, progress)))
  // However quickly it hops, it never leaves the picture.
  const pose = seen?.now ? frame(soft, seen.now, width / height, tall ? .62 : .48, tall ? .5 : .66, -.05) : soft
  const walk = Math.min(limit, introWalk(progress))
  return walk ? throughDoor(walk, pose, viewPose('default', width, height)) : pose
}
