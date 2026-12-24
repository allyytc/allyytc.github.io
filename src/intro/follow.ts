import { trailPose, stepHeight, trail } from '../world/journey'

/** Where it stops in front of its burrow. */
export const FRONT = 1.05
/** Where the bunny is just now. It writes this every frame of the opening; the camera, the soil and the page read it, so all of them follow the bunny and not the scrollbar. */
export const follow = {
  /** The bunny is on stage (its model has arrived). */
  live: false,
  /** How far it has dug itself out: 0 under the ground, 1 out, shaken and ready to go. */
  dig: 0,
  /** How far it is with going home: 0 in front of its burrow, 1 dug in, turned round and looking out. */
  den: 0,
  /** The scroll position this moment of the bunny belongs to. */
  progress: 0,
  /** Its place along the trail (0 to 1), and the ground under it. */
  u: 0, x: 0, y: 0, z: 0,
  /** How high it is off the ground. */
  lift: 0,
  /** The scroll position the camera has got to, following it. */
  seen: 0,
}

/** The first resting place on the trail, and the hole it digs itself out of, to the left of it as the visitor sees it. */
const start = trail.getPointAt(0)
/** The way from the hole toward the visitor. */
export const eye = trailPose(0).heading + Math.PI + .8
export const digSpot = { x: start.x - Math.cos(eye) * .8, z: start.z + Math.sin(eye) * .8, y: 0 }
digSpot.y = stepHeight(digSpot.x, digSpot.z)
const ease = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** The digging out, moment by moment, all in terms of `dig` so that it runs backwards as well as forwards. */
export const moments = {
  ears: (d: number) => ease(.15, .27, d),
  head: (d: number) => ease(.35, .43, d) + Math.sin(ease(.41, .49, d) * Math.PI) * .12,
  crouch: (d: number) => ease(.75, .79, d) * (1 - ease(.79, .81, d)),
  spring: (d: number) => Math.min(1, Math.max(0, (d - .79) / .12)),
  shake: (d: number) => Math.min(1, Math.max(0, (d - .915) / .085)),
  /** Where the head turns: left, right, then to you. */
  look: (d: number) => (ease(.49, .53, d) - 2 * ease(.57, .61, d) + ease(.65, .69, d)),
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** Going home, moment by moment, in terms of `den`: it digs at the mouth, crawls in low, turns round where nobody sees it, and puts its head out. Distances are metres out from the mouth along the way it looks. */
export const homing = {
  /** How long it all takes, in seconds. */
  span: 3.9,
  dig: (d: number) => ease(.06, .13, d) * (1 - ease(.52, .6, d)),
  crawl: (d: number) => ease(.34, .6, d),
  /** Past this it faces out again. */
  turned: .64,
  at: (d: number) => d < .64 ? mix(mix(FRONT, .8, ease(0, .12, d)), -.9, ease(.34, .6, d)) : mix(-.9, .4, ease(.66, .81, d)) - .3 * ease(.9, .98, d), // right out, so that its ears come up clear of the roots, then back a little
  sunk: (d: number) => d < .64 ? .05 * ease(.06, .13, d) + .15 * ease(.32, .43, d) : .17,
  /** Ears down while it passes under the roots, up again once its head is out. */
  flat: (d: number) => ease(.27, .35, d) * (1 - ease(.81, .9, d)),
  /** Where its front paws are throwing earth from. */
  nose: (d: number) => Math.max(.2, homing.at(d) - .42),
  look: (d: number) => (ease(.88, .91, d) - 2 * ease(.93, .955, d) + ease(.975, 1, d)),
}
