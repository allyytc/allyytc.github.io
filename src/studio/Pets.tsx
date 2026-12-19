import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Html } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { createPortal, useFrame, useThree } from '@react-three/fiber'
import { BoxGeometry, CatmullRomCurve3, Mesh, MeshBasicMaterial, Vector3 } from 'three'
import type { Object3D } from 'three'
import { bed, bedHeightAt, buildPoodle, buildPetBed, floorY } from './petModels'

// A white toy poodle laps the open cabin floor on fixed, furniture-clear routes. Most laps end with a rest by the hearth;
// every so often the lap detours into the dog bed under the loft for a nap beside the sleeping cat.
type Pose = 'sit' | 'lie'
interface Lap { curve: CatmullRomCurve3; length: number; stopAt: number; hold: number; blend: number; pose: Pose; heading: number; walk: number; duration: number }
const speed = .42 // units per second
const pathOf = (points: readonly (readonly [number, number])[]) => new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z)), true, 'centripetal')
function lap(points: readonly (readonly [number, number])[], stop: readonly [number, number], pose: Pose, heading: number, hold: number, blend: number): Lap {
  const curve = pathOf(points), length = curve.getLength(), target = new Vector3(stop[0], 0, stop[1])
  let stopAt = 0, best = Infinity
  for (let i = 0; i < 600; i++) { const d = curve.getPointAt(i / 600).distanceTo(target); if (d < best) { best = d; stopAt = i / 600 } }
  const walk = length / speed
  return { curve, length, stopAt, hold, blend, pose, heading, walk, duration: walk + hold }
}
// Both laps start at the desk front so they chain seamlessly. Hearth lap: under the staircase, round the window side,
// along the front edge, then up past the fireplace.
const hearthLap = lap([
  [-2.45, -.2], [-1.2, -.28], [-.1, -.42], [.9, -.5], [1.75, -.42], [2.65, -.1], [2.75, .7], [2.55, 1.35], [1.6, 1.55], [1.3, 2.3],
  [.2, 2.42], [-1.2, 2.47], [-2.5, 2.35], [-2.62, 1.4], [-2.6, .5],
], [-2.62, 1.15], 'sit', -Math.PI / 2, 5.5, .45)
// Bed lap: same loop, but steps in over the bed's low front lip, naps, and steps back out toward the window side.
const nap = [bed.x - .18, bed.z + .13] as const
const bedLap = lap([
  [-2.45, -.2], [-1.2, -.28], [-.1, -.42], [.9, -.5], [bed.x - 1, -.55], [bed.x - .5, bed.z + .9], nap, [bed.x + .25, bed.z + .8], [2.85, -.15], [2.75, .7], [2.55, 1.35], [1.6, 1.55], [1.3, 2.3],
  [.2, 2.42], [-1.2, 2.47], [-2.5, 2.35], [-2.62, 1.4], [-2.6, .5],
], nap, 'lie', .45, 14, .9)
const cycle = [hearthLap, bedLap, hearthLap]
const cycleSeconds = cycle.reduce((sum, l) => sum + l.duration, 0)

const smooth = (v: number) => { const x = Math.min(1, Math.max(0, v)); return x * x * (3 - 2 * x) }
const angleLerp = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const point = new Vector3(), tangent = new Vector3()

/** Where the dog is at time t (seconds into the cycle), and how far into its rest pose it is. */
function sample(t: number) {
  let l = cycle[0]
  for (const candidate of cycle) { l = candidate; if (t < candidate.duration) break; t -= candidate.duration }
  const arrive = l.stopAt * l.walk
  let u: number, k = 0
  if (t < arrive) u = t / l.walk
  else if (t < arrive + l.hold) { u = l.stopAt; const s = t - arrive; k = smooth(Math.min(s, l.hold - s) / l.blend) }
  else u = (t - l.hold) / l.walk
  l.curve.getPointAt(Math.min(u, 1) % 1, point); l.curve.getTangentAt(Math.min(u, 1) % 1, tangent)
  return { lap: l, k, resting: t >= arrive && t < arrive + l.hold, restSeconds: t - arrive }
}

// Invisible hover targets: the pet meshes themselves stay decorative (raycast disabled), so these proxies carry the name tags.
const hitMaterial = new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
function NameTag({ parent, name, size, center, labelY, active }: { parent: Object3D; name: string; size: readonly [number, number, number]; center: readonly [number, number, number]; labelY: number; active: boolean }) {
  const [hover, setHover] = useState(false)
  const hit = useMemo(() => { const m = new Mesh(new BoxGeometry(...size), hitMaterial); m.position.set(...center); m.name = `${name} hover target`; return m }, [name, size, center])
  useEffect(() => { parent.add(hit); return () => { parent.remove(hit); hit.geometry.dispose() } }, [parent, hit])
  const enter = (event: ThreeEvent<PointerEvent>) => { event.stopPropagation(); setHover(true) }
  let label: ReactNode = null
  if (hover && active) label = <Html position={[center[0], labelY, center[2]]} zIndexRange={[3, 3]} style={{ pointerEvents: 'none' }}><div className="hotspot-tooltip pet-name-tag"><span>{name}</span></div></Html>
  return <>
    <primitive object={hit} onPointerOver={enter} onPointerMove={enter} onPointerOut={() => setHover(false)} />
    {label && createPortal(label, parent)}
  </>
}

/** Decorative pets. They animate only while the scene is idle and motion is allowed; with reduced motion the dog naps in the bed. */
export default function Pets({ reducedMotion, blocked, low }: { reducedMotion: boolean; blocked: boolean; low: boolean }) {
  const dog = useMemo(buildPoodle, [])
  const petBed = useMemo(buildPetBed, [])
  const { invalidate } = useThree()
  const clock = useRef(0) // starts at the desk, heading for the staircase
  const heading = useRef<number | null>(null)
  useEffect(() => () => { dog.dispose(); petBed.dispose() }, [dog, petBed])
  useEffect(() => { // DEV hook for visual checks: jump the dog's routine to a moment (e.g. the bed nap)
    if (!import.meta.env.DEV) return
    const w = window as unknown as Record<string, unknown>
    w.__petsSeek = (seconds: number) => { clock.current = ((seconds % cycleSeconds) + cycleSeconds) % cycleSeconds; heading.current = null; invalidate() }
    w.__petsMoments = { cycleSeconds, bedNap: hearthLap.duration + bedLap.stopAt * bedLap.walk + bedLap.hold / 2, hearthSit: hearthLap.stopAt * hearthLap.walk + hearthLap.hold / 2 }
    return () => { delete w.__petsSeek; delete w.__petsMoments }
  }, [invalidate])
  const animate = !reducedMotion && !blocked
  useEffect(() => {
    if (!animate) { invalidate(); return }
    const timer = window.setInterval(() => { if (!document.hidden) invalidate() }, low ? 66 : 33)
    return () => clearInterval(timer)
  }, [animate, low, invalidate])

  useFrame((_, delta) => {
    if (animate) clock.current = (clock.current + Math.min(delta, .1)) % cycleSeconds
    const t = clock.current
    let k: number, pose: Pose, rest: number
    if (reducedMotion) { // still life: napping in the bed
      bedLap.curve.getPointAt(bedLap.stopAt, point)
      k = 1; pose = 'lie'; rest = 0; heading.current = bedLap.heading
    } else {
      const s = sample(t); k = s.k; pose = s.lap.pose; rest = s.restSeconds
      const target = angleLerp(Math.atan2(tangent.x, tangent.z), s.lap.heading, k)
      heading.current = heading.current === null ? target : angleLerp(heading.current, target, Math.min(1, delta * 7))
    }
    dog.root.position.set(point.x, floorY + bedHeightAt(point.x, point.z), point.z)
    dog.root.rotation.y = heading.current ?? 0

    const sit = pose === 'sit' ? k : 0, lie = pose === 'lie' ? k : 0, walking = 1 - k
    const phase = (t * speed / .19) * Math.PI // one stride ≈ 0.38 units
    const lift = Math.abs(Math.sin(phase)) * .012 * walking
    const breath = reducedMotion ? 0 : Math.sin(t * 2.1)
    dog.body.position.y = lerp(dog.legLength - .091 * sit, .05, lie) + lift
    dog.body.rotation.x = -.45 * sit + Math.sin(phase * 2) * .02 * walking
    dog.body.scale.y = 1 + breath * .015 * lie
    dog.skirt.scale.set(1 + .06 * lie, 1 - .12 * lie, 1)
    for (const leg of dog.legs) {
      const swing = Math.sin(phase + leg.phase) * .5 * walking
      leg.pivot.rotation.x = swing + (leg.front ? .45 * sit - 1.35 * lie : -.78 * sit + 1.2 * lie)
    }
    dog.head.position.y = dog.headBaseY - .045 * lie
    dog.head.rotation.x = .3 * sit + .22 * lie + Math.sin(phase * 2 + .6) * .04 * walking
    dog.head.rotation.y = sit * Math.sin(rest * .9) * .35 // looks around by the fire
    dog.tail.rotation.z = reducedMotion ? 0 : Math.sin(t * (sit > .5 ? 7 : 11)) * .4 * (1 - lie * .85)

    // The cat sleeps throughout: slow breathing and an occasional ear flick.
    petBed.breathing.forEach(o => { o.userData.baseScaleY ??= o.scale.y; o.scale.y = (o.userData.baseScaleY as number) * (1 + Math.sin(t * 1.6) * .035 * (reducedMotion ? 0 : 1)) })
    const flick = (t % 9.5) < .35 && !reducedMotion ? Math.sin((t % 9.5) / .35 * Math.PI) : 0
    petBed.ear.rotation.z = -.3 - flick * .5
  })
  const cat = useMemo(() => petBed.root.getObjectByName('Sleeping Siberian cat')!, [petBed])
  return <>
    <primitive object={petBed.root} /><primitive object={dog.root} />
    <NameTag parent={dog.root} name="Noodle" size={[.26, .5, .5]} center={[0, .25, .02]} labelY={.42} active={!blocked} />
    <NameTag parent={cat} name="Ube" size={[.4, .22, .36]} center={[0, .09, .02]} labelY={.24} active={!blocked} />
  </>
}
