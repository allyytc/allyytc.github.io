import { cast } from './cast'
import type { Name } from './cast'

/** One moment of a dustling, in plain numbers: poses.ts makes it and figure.ts stands the little one up in it.
 *  A body is about 300 units wide; here y points down and the ground is 0, as on paper. */
export type { Name } from './cast'
export type Eyes = 'open' | 'glad' | 'shut' | 'wide'
export type Mouth = 'small' | 'oh' | 'none'
/** Something carried or lying beside it. `front` puts it before the body, otherwise behind. `free` things do not move with the body. */
export interface Prop { part: string; x: number; y: number; turn?: number; size?: number; sx?: number; sy?: number; alpha?: number; front?: boolean; free?: boolean; glow?: boolean }
export interface Pose {
  /** Squash and stretch, lean in radians, height off the ground, and how far it is turned to its side (0 to 1). */
  sx: number; sy: number; roll: number; lift: number; way: number; fluff: number
  ears: [number, number]; eyes: Eyes; mouth: Mouth; look: [number, number]; blush: number
  paws: ([number, number] | null)[]; props: Prop[]
}
export const pose = (): Pose => ({ sx: 1, sy: 1, roll: 0, lift: 0, way: 0, fluff: 1, ears: [0, 0], eyes: 'open', mouth: 'small', look: [0, 0], blush: 0, paws: [null, null], props: [] })
/** Half the width and the full height of each body. */
export const shape: Record<Name, { w: number; h: number }> = cast
