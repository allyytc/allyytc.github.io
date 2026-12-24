import { CatmullRomCurve3, Vector3 } from 'three'
import type { Vec3 } from '../studio/cameraViews'
import { leadFor } from './stairs'
import type { Place } from './place'

/** What the guide has been asked to do. The camera sets it; the little one itself decides how to move. */
export type Errand = { kind: 'lead'; steps: readonly Vec3[]; since: number } | { kind: 'type'; since: number } | null
const now = () => performance.now() / 1000
export const guide = {
  errand: null as Errand,
  /** How far the visitor is on the walk between the path and the living room (0 to 1); null when nobody is walking. */
  walk: null as number | null,
  /** How far along the stairs or the hall the visitor is (0 to 1), which way they are going, and the guide's own way there. */
  climb: null as number | null,
  rising: true,
  /** Where the guide should be along its own way just now (0 to 1), so that it stays a few steps in front. */
  ahead: 0,
  /** The two rooms the visitor is walking between. */
  between: ['living', 'study'] as readonly [Place, Place],
  way: leadFor('living', 'study'),
  /** Hop off toward another room, ahead of the visitor. */
  lead(steps: readonly Vec3[]) { guide.errand = { kind: 'lead', steps, since: now() } },
  /** Run along the keyboard, then the mouse. */
  act(kind: 'type') { guide.errand = { kind, since: now() } },
  finish() { guide.errand = null },
}
/** Where the guide waits for you on the step, and the way it goes in: round the rug to the hearth. */
export const doorstep: Vec3 = [.84, -.01, 6.86], hearthside: Vec3 = [.98, 0, -1.42]
export const wayIn = new CatmullRomCurve3([doorstep, [.6, 0, 5.7], [.72, 0, 4.3], [1.1, 0, 2.4], [1.2, 0, .9], [1.2, 0, -.4], hearthside].map(p => new Vector3(...(p as [number, number, number]))), false, 'centripetal')
