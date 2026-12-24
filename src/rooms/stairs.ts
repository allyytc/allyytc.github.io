import { CatmullRomCurve3, MathUtils, Vector3 } from 'three'
import type { Vec3 } from '../studio/cameraViews'
import type { Pose } from '../intro/introCamera'
import type { Place } from './place'

/** The stairs in numbers, as scripts/rooms/living.py builds them: five steps to a landing in the corner, then ten back over them to the upper hall. */
const stairs = { x0: 1.98, x1: 2.86, landing: 1, foot: -.62, turn: -1.86, first: 5, u0: 2.96, second: 10, top: .78, up: 3 } as const
/** Eye height along the climb, and a point to look toward from each place. */
const eyes: readonly Vec3[] = [[2.2, 1.7, .75], [2.42, 1.82, -.35], [2.44, 2.35, -1.45], [2.86, 2.62, -2.2], [3.4, 2.95, -1.6], [3.42, 3.75, -.35], [3.32, 4.46, .72], [2.7, 4.52, 1.32], [1.76, 4.5, 1.4], [.75, 4.5, 1.42]]
/** Going up you look where you are headed. */
const looks: readonly Vec3[] = [[2.5, 1.5, -1.9], [2.6, 2.05, -2.9], [3.1, 2.5, -2.9], [4.3, 3.0, -1.5], [3.6, 3.7, .6], [3.3, 4.35, 2.2], [2.3, 4.4, 2.2], [.6, 4.35, 1.2], [-1.2, 4.25, .2], [-1.5, 4.15, -.9]]
/** Coming down you look ahead too: out of the door, down the long flight, then over the banister into the living room. */
const down: readonly Vec3[] = [[.3, 4.5, 1.5], [1.76, 4.5, 1.4], [2.7, 4.52, 1.25], [3.33, 4.46, .72], [3.42, 3.75, -.35], [3.4, 2.95, -1.6], [2.86, 2.62, -2.15], [2.44, 2.4, -1.55], [2.42, 1.82, -.35], [2.2, 1.7, .75]]
const ahead: readonly Vec3[] = [[3.2, 4.35, 1.25], [3.9, 4.25, .5], [3.7, 3.9, -1.2], [3.3, 3.1, -2.7], [3.1, 2.6, -2.9], [2.3, 2.2, -2.7], [.6, 1.6, -1.3], [.1, 1.2, -.3], [-.5, 1.0, -.2], [-.9, .9, -.6]]
/** To the community room the climb is the same, and then you turn to the green door instead of the study. */
const eyesC: readonly Vec3[] = [...eyes.slice(0, 7), [2.92, 4.5, 1.22], [2.46, 4.5, 1.62], [2.42, 4.5, 2.3], [2.46, 4.5, 3.0], [2.72, 4.5, 3.6]]
const looksC: readonly Vec3[] = [...looks.slice(0, 7), [2.5, 4.4, 2.9], [2.42, 4.35, 3.8], [2.3, 4.35, 5], [1.3, 4.32, 4.7], [.3, 4.3, 3.9]]
/** Out of the community room: round to the door, across the hall and down. */
const out: readonly Vec3[] = [[2.76, 4.5, 3.66], [2.48, 4.5, 3.05], [2.42, 4.5, 2.35]], outAhead: readonly Vec3[] = [[1.9, 4.35, 2.2], [2.4, 4.35, 1.0], [2.6, 4.32, .7]]
const downC = [...out, [2.82, 4.5, 1.4] as Vec3, ...down.slice(3)], aheadC = [...outAhead, [3.6, 4.2, .1] as Vec3, ...ahead.slice(3)]
/** Across the hall between the two rooms upstairs. */
const over: readonly Vec3[] = [[.3, 4.5, 1.5], [1.5, 4.5, 1.42], [2.2, 4.5, 1.62], [2.42, 4.5, 2.3], [2.46, 4.5, 3.0], [2.72, 4.5, 3.6]], overLooks: readonly Vec3[] = [[3.2, 4.35, 1.25], [3.0, 4.35, 2.0], [2.44, 4.35, 3.6], [2.3, 4.35, 5], [1.3, 4.32, 4.7], [.3, 4.3, 3.9]]
const back: readonly Vec3[] = [...out, [2.2, 4.5, 1.62], [1.5, 4.5, 1.42], [.75, 4.5, 1.42]], backLooks: readonly Vec3[] = [outAhead[0], outAhead[1], [1.9, 4.35, .8], [.6, 4.35, 1.2], [-1.2, 4.25, .2], [-1.5, 4.15, -.9]]
/** Through the red door into the art room, and back out past the table. */
const eyesA: readonly Vec3[] = [[2.2, 4.5, 3.5], [.6, 4.5, 3.08], [-.8, 4.5, 3.0], [-1.6, 4.5, 2.99]], looksA: readonly Vec3[] = [[-1.4, 4.35, 3.1], [-1.6, 4.35, 3.0], [-3.2, 4.3, 3.2], [-3.3, 4.2, 4.4]]
const eyesB: readonly Vec3[] = [[-1.95, 4.5, 2.98], [-1.1, 4.5, 3.0], [.3, 4.5, 3.06], [1.7, 4.5, 3.35], [2.6, 4.5, 3.6]], looksB: readonly Vec3[] = [[-1.0, 4.35, 3.0], [1.2, 4.32, 3.15], [2.6, 4.32, 3.2], [2.7, 4.32, 2.4], [1.5, 4.3, 2.6]]
/** Down the two steps through the stone arch, along the window and round to face the shelves; and back up. */
const eyesS: readonly Vec3[] = [[.5, 1.7, 3.7], [-.6, 1.62, 4.05], [-1.7, 1.5, 4.05], [-2.35, 1.34, 4.45], [-2.35, 1.36, 5.2]], looksS: readonly Vec3[] = [[-1.8, 1.3, 4.05], [-3.4, 1.05, 4.1], [-3.8, .95, 4.2], [-4.0, .9, 4.0], [-3.8, .82, 3.8]]
const eyesT: readonly Vec3[] = [[-2.5, 1.36, 4.9], [-2.2, 1.42, 4.15], [-1.5, 1.55, 4.05], [-.4, 1.65, 3.85], [.7, 1.74, 3.4]], looksT: readonly Vec3[] = [[-1.5, 1.3, 4.0], [-.2, 1.3, 3.75], [.5, 1.2, 2.8], [.3, 1.05, .3], [-.1, .92, -1.2]]
/** A walk by the stairs or the hall. `wait` is where one stops if the next room is not ready: a share of the way, or the last point before its door. */
interface Walk { eyes: readonly Vec3[]; looks: readonly Vec3[]; wait: number; before?: number }
const walks: Record<string, Walk> = {
  'living>study': { eyes, looks, wait: .72 }, 'study>living': { eyes: down, looks: ahead, wait: 1 },
  'living>community': { eyes: eyesC, looks: looksC, wait: .7, before: 9 }, 'community>living': { eyes: downC, looks: aheadC, wait: 1 },
  'study>community': { eyes: over, looks: overLooks, wait: .5, before: 3 }, 'community>study': { eyes: back, looks: backLooks, wait: .6, before: 5 },
  'community>art': { eyes: eyesA, looks: looksA, wait: .6, before: 3 }, 'art>community': { eyes: eyesB, looks: looksB, wait: .3 },
  'living>sitting': { eyes: eyesS, looks: looksS, wait: .45, before: 2 }, 'sitting>living': { eyes: eyesT, looks: looksT, wait: 1 },
}
/** One continuous move from any view in one room to any view in the next. */
/** Where you are as you pass through a room on the way to another: over its floor, already facing the next door. */
const passing: Record<string, Pose> = { 'community>art': { position: [2.3, 4.5, 3.45], target: [-1.2, 4.35, 3.1], fov: 62 }, 'art>community': { position: [2.35, 4.5, 3.4], target: [2.4, 4.35, 1.4], fov: 62 } }
export const passingBy = (by: Place, to: Place) => by === 'community' ? passing[to === 'art' ? 'community>art' : 'art>community'] : null
export const walkView = (a: Place, b: Place, from: Pose, to: Pose, gone: (t: number) => number) => { const w = walks[`${a}>${b}`]; return follow(w.eyes, w.looks, from, to, gone) }
export function waitAt(a: Place, b: Place, from: Pose, to: Pose) {
  const w = walks[`${a}>${b}`]; if (!w.before) return w.wait
  const path = new CatmullRomCurve3([from.position, ...w.eyes, to.position].map(p => new Vector3(...p)), false, 'catmullrom', .5), n = w.eyes.length + 1, all = path.getLengths(n * 20)
  return all[w.before * 20] / all[n * 20]
}
/** Setting off and arriving: over the first and last stretch the feet do little while the head already turns, so one looks where one is going before one goes. `gone` is how much of the way lies behind you at `t`; `when` is the other way round. */
const EASE = .15
export function stroll(first: boolean, final: boolean) {
  const a = first ? EASE : 1e-4, b = final ? EASE : 1e-4, all = 1 - a / 2 - b / 2, gone = (t: number) => (t < a ? t * t / (2 * a) : t < 1 - b ? t - a / 2 : all - (1 - t) ** 2 / (2 * b)) / all
  return { gone, when: (w: number) => { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (gone(m) < w) lo = m; else hi = m } return hi } }
}
/** How far either side of you, as a share of the way, a turn is spread: one starts to look round before the landing and finishes after it. */
const SPREAD = .13, LEAD = .035
function follow(eyes: readonly Vec3[], looks: readonly Vec3[], from: Pose, to: Pose, gone: (t: number) => number): (t: number) => Pose {
  const V = (p: readonly number[]) => new Vector3(p[0], p[1], p[2]), path = new CatmullRomCurve3([V(from.position), ...eyes.map(V), V(to.position)], false, 'catmullrom', .5); path.arcLengthDivisions = 120
  const all = [from, ...eyes.map((position, i) => ({ position, target: looks[i] })), to], along = (t: number) => path.getUtoTmapping(MathUtils.clamp(t, 0, 1), 0)
  // Turning is eased as an angle, not as a point sliding through the room, so the look never whips round.
  let last = 0
  const aims = new CatmullRomCurve3(all.map((k, i) => { const d = V(k.target).sub(V(k.position)), yaw = Math.atan2(d.x, d.z); last = i ? last + MathUtils.euclideanModulo(yaw - last + Math.PI, Math.PI * 2) - Math.PI : yaw; return new Vector3(last, Math.atan2(d.y, Math.hypot(d.x, d.z)), d.length()) }), false, 'catmullrom', .5)
  const aim = new Vector3(), one = new Vector3()
  return step => {
    const at = path.getPoint(along(gone(step))), t = step + LEAD * Math.sin(Math.PI * step) ** 2, wide = Math.min(SPREAD, t, 1 - t); let sum = 0; aim.set(0, 0, 0) // both ends are met exactly
    for (let i = -4; i <= 4; i++) { const share = 5 - Math.abs(i); aim.addScaledVector(aims.getPoint(along(t + wide * i / 4), one), share); sum += share }
    aim.divideScalar(sum)
    const far = Math.max(.6, aim.z), flat = Math.cos(aim.y) * far, fov = MathUtils.lerp(MathUtils.lerp(from.fov, 62, MathUtils.smoothstep(t, 0, .2)), to.fov, MathUtils.smoothstep(t, .78, 1))
    return { position: at.toArray() as Vec3, target: [at.x + Math.sin(aim.x) * flat, at.y + Math.sin(aim.y) * far, at.z + Math.cos(aim.x) * flat], fov }
  }
}
/** A stroll: metres and radians a second. Outside there is more room to move, in the small rooms less. */
const EASY = { indoors: 1.9, small: 1.5, outdoors: 4.2, turning: 1.05 }
/** The whole walk told in seconds: for each leg, how long after its start one is at each share of it. Slow and quick stretches are blended into each other, so the pace never lurches. */
export function timing(legs: readonly { outer: boolean; small: boolean; view: (t: number) => Pose }[], brisk = 1) {
  const N = 120, rates: number[] = []
  for (const { outer, small, view } of legs) {
    let last = view(0), way = new Vector3(...last.target).sub(new Vector3(...last.position)).normalize()
    for (let i = 1; i <= N; i++) {
      const pose = view(i / N), now = new Vector3(...pose.target).sub(new Vector3(...pose.position)).normalize(), gone = Math.hypot(...pose.position.map((v, k) => v - last.position[k])), out = outer ? MathUtils.smoothstep(pose.position[2], 5, 9) : 0
      rates.push(Math.hypot(gone / MathUtils.lerp(small ? EASY.small : EASY.indoors, EASY.outdoors, out), way.angleTo(now) / EASY.turning) / brisk); last = pose; way = now
    }
  }
  const blend = (list: readonly number[], reach: number) => list.map((_, i) => { let sum = 0, all = 0; for (let k = -reach; k <= reach; k++) { const share = Math.cos(k / (reach + 1) * Math.PI / 2) ** 2; sum += list[Math.min(list.length - 1, Math.max(0, i + k))] * share; all += share } return Math.max(1e-4, sum / all) })
  const even = blend(rates, 18), soft = blend(even.map((v, i) => Math.max(v, rates[i])), 9).map((v, i) => Math.max(v, rates[i])) // blended, but never quicker than the sharpest turns allow
  return legs.map((_, l) => { const at = [0]; for (let i = 0; i < N; i++) at.push(at[i] + soft[l * N + i]); return {
    length: at[N], when: (s: number) => { const x = MathUtils.clamp(s, 0, 1) * N, i = Math.min(N - 1, Math.floor(x)); return at[i] + (at[i + 1] - at[i]) * (x - i) },
    where: (t: number) => { let a = 0, b = N; while (b - a > 1) { const m = a + b >> 1; if (at[m] <= t) a = m; else b = m } return Math.min(1, (a + (t - at[a]) / (at[a + 1] - at[a])) / N) } } })
}
const trail = (points: readonly Vec3[]) => new CatmullRomCurve3(points.map(p => new Vector3(...p)), false, 'centripetal')
const steps: readonly Vec3[] = [[.98, 0, -1.42], [1.5, 0, -.35], [2.3, 0, -.25], [2.42, .3, -.9], [2.42, 1, -1.9], [2.7, 1, -2.35], [3.3, 1, -2.3], [3.43, 1.2, -1.7], [3.43, 2.1, -.5], [3.4, 3, .85]]
const toDesk: readonly Vec3[] = [[1.76, 3, 1.4], [.6, 3, 1.1], [-.2, 3, .1], [-.62, 3, -.85], [-.73, 3.5, -1.3], [-.16, 3.767, -2.3]], toTable: readonly Vec3[] = [[2.4, 3, 2.35], [2.3, 3, 2.95], [1.75, 3, 3.2], [1.28, 3.12, 3.42], [.9, 3.41, 3.58]]
/** Where the guide goes ahead of you: from the hearth, step by step to the top, then onto the desk in the study or the table in the community room; or across the hall from one to the other. If the room is not ready it stops at `stop` and waits in plain sight at `spot`. */
export interface Lead { to: Place; path: CatmullRomCurve3; stop: number; spot: Vector3; hall?: boolean }
const leads: Record<'study' | 'community' | 'hall' | 'art' | 'back' | 'sitting', Lead> = {
  sitting: { to: 'sitting', path: trail([[.98, 0, -1.42], [1.1, 0, .4], [.7, 0, 2.3], [-.4, 0, 3.7], [-1.45, 0, 4.05], [-1.95, -.1, 4.05], [-2.4, -.23, 4.08], [-2.75, -.34, 4.05], [-3.05, -.34, 3.95]]), stop: .62, spot: new Vector3(-1.25, 0, 4.42) },
  art: { to: 'art', path: trail([[.9, 3.41, 3.58], [.35, 3.2, 3.2], [-.1, 3, 2.95], [-.9, 3, 2.98], [-1.5, 3, 2.98], [-2.15, 3, 3.3], [-2.4, 3, 4.2], [-2.72, 3, 5.0]]), stop: .5, spot: new Vector3(-1.02, 3, 3.3), hall: true },
  back: { to: 'art', path: trail([[.9, 3.41, 3.58], [1.4, 3, 3.2], [2.1, 3, 3.05], [2.9, 3, 3.25], [2.95, 3, 2.95], [2.1, 3, 2.88], [.9, 3, 2.95], [-.1, 3, 2.95], [-.9, 3, 2.98], [-1.5, 3, 2.98], [-2.15, 3, 3.3], [-2.4, 3, 4.2], [-2.72, 3, 5.0]]), stop: .5, spot: new Vector3(-1.02, 3, 3.3), hall: true }, // read backwards: out of the art room, on past the table, round, and up onto it as you turn
  study: { to: 'study', path: trail([...steps, [2.8, 3, 1.35], ...toDesk]), stop: .76, spot: new Vector3(-.5, 3, 1.55) },
  community: { to: 'community', path: trail([...steps, [2.95, 3, 1.4], [2.55, 3, 1.8], ...toTable]), stop: .72, spot: new Vector3(2.16, 3, 2.06) },
  hall: { to: 'community', path: trail([...[...toDesk].reverse(), [2.2, 3, 1.75], ...toTable]), stop: .54, spot: new Vector3(2.16, 3, 2.06), hall: true },
}
export const leadFor = (a: Place, b: Place): Lead => b === 'art' ? leads.art : a === 'art' ? leads.back : a === 'sitting' || b === 'sitting' ? leads.sitting : a !== 'living' && b !== 'living' ? leads.hall : leads[a === 'community' || b === 'community' ? 'community' : 'study']
/** Every walk is told one way, away from the living room; the other way it is the same path run backwards. */
const depth: Partial<Record<Place, number>> = { living: 0, study: 1, sitting: 1, community: 2, art: 3 }
export const outward = (a: Place, b: Place) => (depth[b] ?? 0) > (depth[a] ?? 0)
/** The height of whatever is underfoot at a point on the way. */
export function footing(p: Vector3) {
  const s = stairs, rise = s.landing / s.first, lift = (s.up - s.landing) / s.second
  if (p.x > s.x0 - .1 && p.x < s.x1 + .05 && p.z < s.foot && p.y < 1.2) return Math.min(s.landing, rise * (1 + Math.floor((s.foot - p.z) / ((s.foot - s.turn) / (s.first - 1)))))
  if (p.x > s.u0 && p.z > s.turn && p.z < s.top && p.y > .9) return s.landing + lift * (1 + Math.floor((p.z - s.turn) / ((s.top - s.turn) / s.second)))
  return p.y
}
/** How far ahead of you the guide keeps, in metres. */
const AHEAD = 2.7
/** Ties the guide to a walk: where it is along its own way at every moment (always the same few steps in front of you, starting from wherever it stands), and the view turned as little as it takes, softly, to keep it in the picture. */
export function guided(view: (t: number) => Pose, lead: Lead, rising: boolean, aspect: number) {
  const N = 240, long = lead.path.getLength(), M = Math.ceil(long / .06), dots = lead.path.getSpacedPoints(M); if (!rising) dots.reverse()
  const each = long / M, poses = Array.from({ length: N + 1 }, (_, i) => view(i / N)), blur = (list: readonly number[], reach: number) => list.map((v, i) => { const wide = Math.min(reach, i, list.length - 1 - i); if (!wide) return v; let sum = 0, all = 0; for (let k = -wide; k <= wide; k++) { const share = Math.cos(k / (wide + 1) * Math.PI / 2) ** 2; sum += list[i + k] * share; all += share } return sum / all })
  const feet = new Vector3(); let near = 0, first = 0, most = 0
  const going = blur(poses.map((p, i) => {
    feet.set(p.position[0], p.position[1] - 1.5, p.position[2]); let best = Infinity, at = near; for (let j = near; j <= Math.min(M, near + Math.ceil(3 / each)); j++) { const d = dots[j].distanceTo(feet); if (d < best - 1e-4) { best = d; at = j } } near = at
    if (!i) first = -near * each; const gap = MathUtils.lerp(first, AHEAD, MathUtils.smoothstep(i / N, 0, .3)); return most = Math.max(most, MathUtils.clamp(near * each + gap, 0, long))
  }), 8)
  const spot = new Vector3(), turn = [0, 0], turns = poses.map((p, i) => {
    const x = going[i] / each, j = Math.min(M - 1, Math.floor(x)); spot.lerpVectors(dots[j], dots[j + 1], x - j); const [cx, cy, cz] = p.position, tan = Math.tan(p.fov * Math.PI / 360)
    const yawV = Math.atan2(p.target[0] - cx, p.target[2] - cz), pitchV = Math.atan2(p.target[1] - cy, Math.hypot(p.target[0] - cx, p.target[2] - cz)), flat = Math.hypot(spot.x - cx, spot.z - cz), low = Math.atan(.74 * tan), wide = Math.atan(Math.min(.6 * aspect, .62) * tan)
    const off = Math.atan2(Math.sin(Math.atan2(spot.x - cx, spot.z - cz) - yawV), Math.cos(Math.atan2(spot.x - cx, spot.z - cz) - yawV)), drop = Math.atan2(spot.y + .1 - cy, flat) - pitchV, much = MathUtils.smoothstep(i / N, .01, .09) * (1 - MathUtils.smoothstep(i / N, .8, .98))
    turn[0] = (off - MathUtils.clamp(off, -wide, wide)) * much; turn[1] = Math.max(-.62, Math.min(0, drop + low)) * much; return [...turn]
  }), yaws = blur(blur(turns.map(q => q[0]), 16), 12), pitches = blur(blur(turns.map(q => q[1]), 16), 12)
  const read = (list: readonly number[], t: number) => { const x = MathUtils.clamp(t, 0, 1) * N, i = Math.min(N - 1, Math.floor(x)), f = x - i, a = list[Math.max(0, i - 1)], b = list[i], c = list[i + 1], d = list[Math.min(N, i + 2)]; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))) }
  return {
    ahead: (t: number) => { const u = MathUtils.clamp(read(going, t) / long, 0, 1); return rising ? u : 1 - u },
    view: (t: number): Pose => {
      const p = view(t), x = p.target[0] - p.position[0], y = p.target[1] - p.position[1], z = p.target[2] - p.position[2], far = Math.hypot(x, y, z), yaw = Math.atan2(x, z) + read(yaws, t), pitch = Math.max(-1.2, Math.atan2(y, Math.hypot(x, z)) + read(pitches, t))
      return { ...p, target: [p.position[0] + Math.sin(yaw) * Math.cos(pitch) * far, p.position[1] + Math.sin(pitch) * far, p.position[2] + Math.cos(yaw) * Math.cos(pitch) * far] }
    },
  }
}
