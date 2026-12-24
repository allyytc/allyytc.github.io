import { MathUtils } from 'three'

/** The cottage in numbers. Web space: x right, y up, z toward the clearing. The room floor is y = 0; the ground outside is y = -.34. */
export const room = { x0: -3.95, x1: 3.95, z0: -2.9, z1: 6.2, back: 3.9, eave: 2.75, top: 4.75, pitch: .95, backPitch: .5 } as const
export const shell = { x0: -4.25, x1: 4.25, z0: -3.2, z1: 6.5, foot: -.5, eave: 2.95, ridgeZ: 1.05 } as const
export const ridgeY = shell.eave + (shell.z1 - shell.ridgeZ) * room.pitch
/** Height of the outer roof surface over a given depth: steep toward the path, gentler behind so there is standing room upstairs. */
export const roofAt = (z: number) => ridgeY - (z > shell.ridgeZ ? (z - shell.ridgeZ) * room.pitch : (shell.ridgeZ - z) * room.backPitch)
/** The taller wing at the front left, with its gable toward the path. */
export const wing = { x0: -4.6, x1: -1.5, z1: 7.15, wall: 4.15, pitch: 1.42 } as const
export const wingRidge = { x: (wing.x0 + wing.x1) / 2, y: wing.wall + (wing.x1 - wing.x0) / 2 * wing.pitch } as const
export const doorway = { x: .5, width: 1.2, height: 2.2, z: 6.35 } as const // round-topped
/** `round`: the top is a half circle. */
export interface Opening { x0: number; x1: number; y0: number; y1: number; round?: boolean }
/** Windows, measured along each wall (x for front and back, z for the right side). */
export const windows = {
  front: [{ x0: 1.75, x1: 3.35, y0: .95, y1: 2.1 }] as Opening[],
  wing: [{ x0: -3.7, x1: -2.4, y0: .8, y1: 2.16 }, { x0: -3.67, x1: -2.43, y0: 3.8, y1: 5.34, round: true }] as Opening[],
  right: [{ x0: -.85, x1: 1.05, y0: .95, y1: 2.4 }, { x0: 2.6, x1: 4.4, y0: .95, y1: 2.4 }] as Opening[],
  back: [{ x0: 1.75, x1: 3.25, y0: 1.4, y1: 2.1 }] as Opening[],
}
/** The living room's own windows as they show from outside: the big one on the left, two on the right (one high over the stairs) and one over the landing; then the study's two upstairs. */
export const outerWindows = {
  left: [{ x0: -1.95, x1: .35, y0: .9, y1: 2.3 }, { x0: -.25, x1: 1.15, y0: 3.95, y1: 5.3 }] as Opening[],
  right: [{ x0: 2.6, x1: 4.4, y0: .95, y1: 2.3 }, { x0: -1.25, x1: -.15, y0: 2.8, y1: 4.1 }] as Opening[],
  wing: [{ x0: 3.54, x1: 4.56, y0: .5, y1: 2.21, round: true }] as Opening[], // the library's own, over its window seat
  back: [{ x0: 2.75, x1: 3.65, y0: 1.95, y1: 3.2 }, { x0: -3.14, x1: -1.64, y0: 4.02, y1: 5.3 }] as Opening[],
}
export const loftWindow = { x: 2.75, y: 3.42, r: .34 } as const

/** Whether a viewpoint is inside the room. */
export const indoors = (x: number, z: number) => x > shell.x0 && x < shell.x1 && z > shell.z0 && z < doorway.z

/** The front door: anything may ask for it to be open; it always swings there smoothly. */
export const door = { wanted: 0, open: 0, speed: 0 }
export function swingDoor(delta: number) {
  door.speed += ((door.wanted - door.open) * 34 - door.speed * 9) * delta
  door.open = MathUtils.clamp(door.open + door.speed * delta, 0, 1.06)
  return Math.abs(door.wanted - door.open) > .002 || Math.abs(door.speed) > .01
}
