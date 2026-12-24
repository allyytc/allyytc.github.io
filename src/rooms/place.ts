import type { Vec3 } from '../studio/cameraViews'

/** Where the visitor is. Only the place they are in is drawn; the others wait (or have not been downloaded yet). */
export type Place = 'garden' | 'living' | 'sitting' | 'study' | 'community' | 'art' | 'room'
/** The painted rooms, which open into each other. */
export type Painted = 'living' | 'sitting' | 'study' | 'community' | 'art'
export const placeNames: Record<Place, string> = { garden: 'Outside the cottage', living: 'Living room', sitting: 'Sitting room and library', study: 'Study', community: 'Leadership room', art: 'Art room', room: 'Studio room' }

/** Every room stands where it is in the house: the living room right behind the front door, the study at the top of its stairs, the community room behind the green door across the hall with the art room beyond it, and the sitting room down two steps through the stone arch. */
export const origins: Record<Painted, Vec3> = { living: [0, 0, 0], study: [-1.09, 3, -.6], community: [0, 3, 0], sitting: [0, 0, 0], art: [0, 3, 0] }
export const at = (room: keyof typeof origins, x: number, y: number, z: number): Vec3 => { const o = origins[room]; return [o[0] + x, o[1] + y, o[2] + z] }

/** Rooms ask to be downloaded by being wanted; the walk between rooms waits at the door until the next one is loaded. */
const listeners = new Set<() => void>()
export const house = {
  now: 'garden' as Place,
  wanted: new Set<Place>(['living']),
  loaded: new Set<Place>(['garden']),
  /** Rooms whose files could not be fetched. The house stays open without them; a fresh page asks again. */
  failed: new Set<Place>(),
  /** How far each hinged leaf in the painted rooms has turned. The first is the front door, the second the green door at the top of the stairs, the third the red door to the art room. */
  doors: [0, 0, 0, 0],
  /** Whether the green door, and the red one, should be standing open. */
  gate: 0, red: 0,
  /** The room a visitor is being taken to without a walk (reduced motion): it is kept, however far off it is. */
  going: null as Place | null,
  /** When a press last cut a walk short. That press does nothing else. */
  skipped: -1e9,
}
/** Whether the loading screen has lifted. */
export const opened = { now: false }
export const onHouse = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } }
const tell = () => listeners.forEach(l => l())
export function want(place: Place) { if (!house.wanted.has(place) && !house.failed.has(place)) { house.wanted.add(place); tell() } }
/** Lets go of a room that is far away, so its pictures stop taking up memory. It is fetched again (from the browser's own store) when it is wanted. */
export function release(place: Place) { if (house.going !== place && house.wanted.has(place)) { house.wanted.delete(place); house.loaded.delete(place); tell() } }
/** This room cannot be shown: it is no longer waited for, and everyone listening finds another way. */
export function shut(place: Place) { if (!house.failed.has(place)) { house.failed.add(place); house.wanted.delete(place); house.loaded.delete(place); tell() } }
export function arrive(place: Place) { if (house.now !== place) { house.now = place; tell() } }
export function markLoaded(place: Place) { if (!house.loaded.has(place)) { house.loaded.add(place); tell() } }

/** The wash of paint that closes over the picture between rooms: 0 = clear, 1 = covered. */
let veil: HTMLElement | null = null, cover = 0
export const setVeil = (element: HTMLElement | null) => { veil = element; if (veil) paintVeil() }
const paintVeil = () => { if (veil) { veil.style.setProperty('--cover', cover.toFixed(3)); veil.style.visibility = cover > .002 ? 'visible' : 'hidden' } }
export const coverWith = (amount: number) => { cover = Math.min(1, Math.max(0, amount)); paintVeil() }
export const covered = () => cover
/** Whether a point on the screen lies over something that can be pressed, asked of whichever place is showing. */
export const probes: Partial<Record<Place, (x: number, y: number) => boolean>> = {}

/** Which rooms open into each other. */
export const next: Record<Exclude<Place, 'room'>, readonly Place[]> = { garden: ['living'], living: ['garden', 'sitting', 'study', 'community'], sitting: ['living'], study: ['living', 'community'], community: ['study', 'living', 'art'], art: ['community'] }
/** The rooms one passes on the way from one place to another: always the shortest way through the house. */
export function route(from: Place, to: Place): readonly Place[] {
  const ways: Place[][] = [[from]], met = new Set<Place>([from])
  for (const way of ways) { const last = way[way.length - 1]; if (last === to || last === 'room') return way; for (const p of next[last]) if (!met.has(p)) { met.add(p); ways.push([...way, p]) } }
  return [from, to]
}
