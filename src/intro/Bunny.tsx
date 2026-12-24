import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { CircleGeometry, Mesh, ShaderMaterial, Vector3 } from 'three'
import { configureStudioLoader, GLTFLoader } from '../studio/modelLoader'
import { door } from '../cottage/plan'
import { SITES, burrow, burrowYaw, restAt, seeded, smooth, stepHeight, trail, trailPose } from '../world/journey'
import { getPlan } from '../world/terrain'
import { createBunny, hopTravel } from './bunnyRig'
import type { Pose } from './bunnyRig'
import { introProgress, onIntroProgress } from './introState'
import { AT_DOOR, DIG, IN_BURROW, NUDGED, bunnyTravel, stillAt } from './introCamera'
import { FRONT, digSpot, follow, homing, moments } from './follow'
import BurrowSoil from './BurrowSoil'
import Soil from './Soil'

const SIZE = 1.12, TAU = Math.PI * 2
export const bunnyUrl = `${import.meta.env.BASE_URL}models/bunny.glb`
const near = (angle: number, to: number) => { let d = (angle - to) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return to + d }
/** Resting places: along the trail to the cottage step (SITES), then across the grass to the front of the burrow (HOME). It does not hop in, the roots are in the way: it digs, crawls in and looks out (`homing`). */
const sites = Array.from({ length: SITES + 1 }, (_, i) => { const u = restAt(i), p = trail.getPointAt(u); return { x: p.x, z: p.z, y: stepHeight(p.x, p.z), yaw: trailPose(u).heading } })
const ahead = (d: number) => [burrow.x + Math.sin(burrowYaw) * d, burrow.z + Math.cos(burrowYaw) * d] as const
for (const [x, z] of [[1.3, 7.28], [2.0, 8.5], ahead(FRONT)]) sites.push({ x, z, y: stepHeight(x, z), yaw: burrowYaw + Math.PI })
/** One, two or three resting places in a hop: how long it takes and how high it goes. However far behind the scroll it is, it hops like a bunny and never whizzes. */
const GAIT = [[.62, .26], [.78, .36], [.92, .46]] as const
const HOME = sites.length - 1, home = sites[HOME]

interface Hop { x0: number; z0: number; y0: number; yaw0: number; x1: number; z1: number; y1: number; yaw1: number; to: number; time: number; span: number; height: number; strength: number }

/** The bunny lives on resting places and only ever moves by hopping between them, in either direction. */
export default function Bunny({ reducedMotion }: { reducedMotion: boolean }) {
  const gltf = useLoader(GLTFLoader, bunnyUrl, configureStudioLoader)
  const { invalidate } = useThree()
  const { bunny, shadow } = useMemo(() => {
    const bunny = createBunny(clone(gltf.scene), getPlan()); bunny.root.scale.setScalar(SIZE)
    const shadow = new Mesh(new CircleGeometry(1, 24), new ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, uniforms: { uFade: { value: 1 } },
      vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uFade; varying vec2 vP; void main() { float d = length(vP); gl_FragColor = vec4(.03, .1, .11, smoothstep(1., .25, d) * .55 * uFade); }' }))
    shadow.rotation.x = -Math.PI / 2; shadow.raycast = () => {}; shadow.renderOrder = 1
    return { bunny, shadow }
  }, [gltf])
  useEffect(() => { follow.live = true; return () => { follow.live = false } }, [])
  useEffect(() => () => { bunny.dispose(); shadow.geometry.dispose(); shadow.material.dispose() }, [bunny, shadow])
  useEffect(() => {
    let timer = 0
    const sync = () => { const run = introProgress() !== null; if (run && !timer) { const tick = () => { if (!document.hidden) invalidate(); timer = requestAnimationFrame(tick) }; timer = requestAnimationFrame(tick) } if (!run && timer) { cancelAnimationFrame(timer); timer = 0 } invalidate() }
    sync(); const off = onIntroProgress(sync)
    return () => { off(); cancelAnimationFrame(timer) }
  }, [reducedMotion, invalidate])

  const life = useRef({ site: introProgress() === null ? HOME : 0, dig: introProgress() === null ? 1 : 0, den: introProgress() === null ? 1 : 0, yaw: Number.NaN, hop: null as Hop | null, idle: 0, look: [0, 0, 0, 0], goal: [0, 0], nextLook: 1.1, blinkAt: 2, twitch: [0, 0] as [number, number], twitchAt: 1.6, tall: 0, tallGoal: 0, tallAt: 4.5, random: seeded(91) })
  const camera = useRef(new Vector3())
  useFrame((state, rawDelta) => {
    if (introProgress() === null && bunny.root.parent && !bunny.root.parent.visible) return // nobody can see it: it rests
    const L = life.current, delta = Math.min(rawDelta, .05), scrolled = introProgress(), progress = scrolled !== null && reducedMotion ? stillAt(scrolled) : scrolled, r = L.random, time = state.clock.elapsedTime
    camera.current.copy(state.camera.position)
    const place = (i: number) => sites[Math.min(HOME, Math.max(0, i))]
    const out = progress === null ? 1 : Math.min(1, Math.max(0, progress / DIG))
    if (reducedMotion || progress === null) L.dig = out
    else if (L.site === 0 && !L.hop) { const gap = out - L.dig, pace = (progress > DIG + .05 ? .95 : .3) + Math.abs(gap) * .9; L.dig += Math.sign(gap) * Math.min(Math.abs(gap), pace * delta) }
    const goal = progress === null ? HOME : L.dig < 1 && L.site === 0 && !reducedMotion ? 0 : progress < NUDGED ? bunnyTravel(progress) * SITES : SITES + Math.min(1, (progress - NUDGED) / (IN_BURROW - .025 - NUDGED)) * (HOME - SITES)
    const facing = (i: number) => { // at the very start it sits side-on to the viewer
      if (i !== 0) return place(i).yaw
      const c = camera.current; return Math.atan2(c.x - sites[0].x, c.z - sites[0].z) + 1.05
    }
    if (progress === null && (reducedMotion || L.site < HOME || L.hop)) { L.site = HOME; L.hop = null; L.den = 1; L.yaw = burrowYaw }
    if (progress !== null && reducedMotion) { L.site = Math.min(HOME, Math.round(goal)); L.hop = null; L.den = L.site === HOME ? 1 : 0; L.yaw = L.site === HOME ? burrowYaw : L.site === 0 ? facing(0) : place(L.site).yaw + .5 } // still pictures: it is simply there, half turned to you
    if (Number.isNaN(L.yaw)) L.yaw = facing(L.site)
    // At its own front door: into the hole, or, if you have turned back, out of it again.
    const homeward = L.site === HOME && !L.hop && goal >= HOME, square = Math.abs(near(home.yaw, L.yaw) - L.yaw)
    if (homeward && L.den === 0 && square > .6) L.hop = { x0: home.x, z0: home.z, y0: home.y, yaw0: L.yaw, x1: home.x, z1: home.z, y1: home.y, yaw1: near(home.yaw, L.yaw), to: HOME, time: 0, span: .5, height: .12, strength: .5 }
    else if (!reducedMotion && (homeward && square < .12 || L.den > 0)) L.den = Math.min(1, Math.max(0, L.den + (homeward ? 1 : -1.8) * delta / homing.span * (progress !== null && progress > .95 ? 1.25 : 1)))
    if (!L.hop && L.den === 0) {
      const behind = goal - L.site, size = Math.abs(behind)
      if (size > .55 || (goal >= HOME && L.site < HOME)) {
        const direction = Math.sign(behind), stride = size > 13 && direction > 0 ? 3 : size > 3.2 ? 2 : 1, to = direction > 0 && L.site < SITES ? Math.min(SITES, L.site + stride) : Math.min(HOME, Math.max(0, L.site + direction * (L.site > SITES ? 1 : stride)))
        const a = place(L.site), b = place(to), yaw = near(Math.atan2(b.x - a.x, b.z - a.z), L.yaw), swing = Math.abs(yaw - L.yaw)
        const from = { x0: a.x, z0: a.z, y0: a.y, yaw0: L.yaw }
        if (swing > 1.15) L.hop = { ...from, x1: a.x, z1: a.z, y1: a.y, yaw1: L.yaw + Math.sign(yaw - L.yaw) * Math.min(swing, 1.9), to: L.site, time: 0, span: .5, height: .12, strength: .5 } // turn round on the spot first
        else L.hop = { ...from, x1: b.x, z1: b.z, y1: b.y, yaw1: yaw, to, time: 0, span: GAIT[Math.min(3, Math.abs(to - L.site)) - 1][0], height: GAIT[Math.min(3, Math.abs(to - L.site)) - 1][1], strength: 1 }
      }
    }
    let phase = 0, strength = 1, height = 0, x: number, y: number, z: number
    if (L.hop) {
      const h = L.hop; h.time += delta; phase = Math.min(1, h.time / h.span); strength = h.strength; height = h.height
      const t = hopTravel(phase), turn = Math.min(1, Math.max(0, (phase - .1) / .5)), s = turn * turn * (3 - 2 * turn)
      x = h.x0 + (h.x1 - h.x0) * t; z = h.z0 + (h.z1 - h.z0) * t; y = h.y0 + (h.y1 - h.y0) * t; L.yaw = h.yaw0 + (h.yaw1 - h.yaw0) * s
      L.idle = 0; L.goal = [0, 0]; L.nextLook = .55; L.tallGoal = 0; L.tallAt = 3 + r() * 3
      if (phase >= 1) { L.site = h.to; L.hop = null; phase = 0 }
    } else {
      const p = place(L.site), yaw = near(facing(L.site), L.yaw)
      x = p.x; y = p.y; z = p.z; L.idle += delta
      if (L.den > 0) L.yaw = near(L.den < homing.turned ? home.yaw : burrowYaw, L.yaw); else if (L.site >= SITES || L.site === 0) L.yaw += (yaw - L.yaw) * Math.min(1, delta * (L.site === HOME ? 6 : 3))
      // Looking about: quick turns of the head with pauses between, and now and then a glance at you.
      if (L.idle > L.nextLook) { const you = near(Math.atan2(camera.current.x - x, camera.current.z - z) - L.yaw, 0), glance = r() < .55; L.goal = glance ? [Math.max(-1.05, Math.min(1.05, you)), -.12] : [(r() - .5) * 1.5, (r() - .6) * .4]; L.nextLook = L.idle + 1 + r() * 2.2 }
      if (L.idle > L.tallAt) { L.tallGoal = L.tallGoal ? 0 : 1; L.tallAt = L.idle + (L.tallGoal ? 1.8 + r() * 1.6 : 5 + r() * 5) }
    }
    // Digging out of the ground: ears, half a head, a look round, a spring, a shake.
    const d = L.dig, buried = L.site === 0 && !L.hop && d < 1
    let shake = 0
    if (buried) {
      const beat = time % 3.4, peep = d < .15 && !reducedMotion ? Math.max(0, Math.sin((beat - .25) * 2.4)) * (beat < 1.56 ? 1 : 0) * .55 : 0, s = moments.spring(d), over = hopTravel(s), you = Math.atan2(camera.current.x - digSpot.x, camera.current.z - digSpot.z)
      const depth = 1.16 - .4 * Math.max(moments.ears(d), peep) - .4 * moments.head(d) + .16 * moments.crouch(d)
      x = digSpot.x + (sites[0].x - digSpot.x) * over; z = digSpot.z + (sites[0].z - digSpot.z) * over; y = digSpot.y + (sites[0].y - digSpot.y) * over - (s > 0 ? depth * Math.max(0, 1 - s / .36) : depth)
      phase = s > 0 && s < 1 ? .2 + s * .8 : 0; strength = 1; height = .2
      L.yaw = you + .3 + (near(facing(0), you) - you - .3) * smooth(.2, .9, s); L.goal = s > 0 ? [0, 0] : [moments.look(d) * 1.05 - .28 * (1 - Math.abs(moments.look(d))), d > .62 ? -.1 : 0]; L.idle = 0; L.tallGoal = 0
      shake = moments.shake(d); shake = Math.sin(shake * Math.PI) * Math.sin(shake * 46)
    }
    // Going home. Its body is lower than the roots all the way in, and what shows at the end is a head in a hole.
    const held = import.meta.env.DEV ? (window as unknown as { __den?: number }).__den : undefined; if (held !== undefined && L.site === HOME) L.den = held // DEV: hold one moment of it for inspection
    const den = L.site === HOME && !L.hop ? L.den : 0, digging = homing.dig(den) * (reducedMotion ? 0 : 1)
    if (den > 0) {
      ;[x, z] = ahead(homing.at(den)); y = burrow.y - homing.sunk(den) + (home.y - burrow.y) * (1 - smooth(0, .12, den)); L.tallGoal = 0
      if (den < homing.turned) { L.goal = [Math.sin(time * 3.1) * .12, .3 * digging]; L.idle = 0 } else if (den < 1) { L.goal = [homing.look(den) * .8, -.06]; L.idle = 0; L.nextLook = .9 } else L.goal[0] = Math.max(-.75, Math.min(.75, L.goal[0]))
    }
    const forced = import.meta.env.DEV ? (window as unknown as { __bunnyPhase?: number }).__bunnyPhase : undefined // DEV: hold one phase of a hop for inspection
    if (forced !== undefined) { const a = place(L.site), b = place(L.site + 1), t = hopTravel(forced); phase = forced; strength = 1; height = .3; x = a.x + (b.x - a.x) * t; z = a.z + (b.z - a.z) * t; y = a.y; L.yaw = Math.atan2(b.x - a.x, b.z - a.z); L.goal = [0, 0] }
    const [yaw, pitch, vy, vp] = L.look, stiff = 62, damp = 12 // head on a spring: snaps round, eases to rest
    const ay = (L.goal[0] - yaw) * stiff - vy * damp, ap = (L.goal[1] - pitch) * stiff - vp * damp
    L.look = [yaw + vy * delta, pitch + vp * delta, vy + ay * delta, vp + ap * delta]
    // At the step it stands up, leans on the door and pushes; the door answers to how far it has been pushed.
    const pushing = progress !== null && L.site === SITES && !L.hop ? smooth(AT_DOOR + .008, NUDGED - .02, progress) : 0, lean = Math.sin(Math.min(1, pushing) * Math.PI)
    if (progress !== null) door.wanted = progress > IN_BURROW - .06 ? 1 : L.site > SITES || (L.site === SITES && L.hop && progress > NUDGED - .02) ? 1 : L.site === SITES ? smooth(.45, 1, pushing) : 0
    if (pushing > 0) { L.goal = [0, -.1 - lean * .2]; L.idle = 0; z -= lean * .13 }
    L.tall += ((L.site > SITES || den > 0 ? 0 : buried && d < .79 ? .8 : pushing > 0 && pushing < 1 ? 1 : L.tallGoal) - L.tall) * Math.min(1, delta * 5)
    if (time > L.twitchAt) { L.twitch[r() < .5 ? 0 : 1] = 1; L.twitchAt = time + .5 + r() * 2.6 }
    L.twitch = [L.twitch[0] * Math.exp(-delta * 9), L.twitch[1] * Math.exp(-delta * 9)]
    if (time > L.blinkAt + .16) L.blinkAt = time + 1.6 + r() * 3.4
    const blink = time > L.blinkAt ? Math.sin((time - L.blinkAt) / .16 * Math.PI) : 0, still = reducedMotion ? 0 : 1
    const pose: Pose = { dig: digging, flat: homing.flat(den), phase, strength, lookYaw: L.look[0], lookPitch: L.look[1], tall: L.tall, time: time * still, blink: Math.max(0, blink) * still, sniff: Math.sin(time * 41) * Math.max(0, Math.sin(time * 1.9 + Math.sin(time * .7))) * still, earTwitch: [(L.twitch[0] + Math.abs(shake) * .8) * Math.sin(time * 34), (L.twitch[1] + Math.abs(shake) * .8) * Math.sin(time * 34 + 1)], breathe: Math.sin(time * 5.2) * still }
    const { root } = bunny; root.position.set(x, y, z); root.rotation.set(0, L.yaw + shake * .1 + Math.sin(time * 15) * .06 * digging, shake * .2 + Math.sin(time * 15 + 1) * .05 * digging); bunny.pose(pose, height, delta)
    const inside = den > 0 ? 1 - smooth(-.4, .3, homing.at(den)) : 0
    bunny.materials.forEach(m => { m.uniforms.uShelter.value = inside * .6 })
    const lifted = Math.max(0, bunny.root.children[0].position.y); shadow.position.set(x, stepHeight(x, z) + .03, z)
    const s = .34 * SIZE * (1 + lifted * .5); shadow.scale.set(s, s * 1.25, 1); shadow.rotation.z = L.yaw; shadow.material.uniforms.uFade.value = (1 - Math.min(.7, lifted * 1.4)) * (1 - inside) * (buried ? smooth(.5, 1, moments.spring(d)) : 1)
    // Tell the camera and the page where it has got to.
    const span = L.hop ? hopTravel(phase) * (L.hop.to - L.site) : 0, along = L.site + span
    follow.dig = d; follow.den = den; follow.u = Math.min(1, Math.max(0, along / SITES)) * .992; follow.x = x; follow.z = z; if (den > 0) [follow.x, follow.z] = ahead(Math.max(.2, homing.at(den))); follow.y = den > 0 ? burrow.y : stepHeight(x, z); follow.lift = lifted
    follow.progress = progress === null ? 1 : L.site === 0 && d < 1 ? d * DIG : along < SITES ? DIG + along / SITES * (AT_DOOR - DIG) : along === SITES ? Math.min(NUDGED, Math.max(AT_DOOR, progress)) : along < HOME ? NUDGED + (along - SITES) / (HOME - SITES) * (IN_BURROW - .025 - NUDGED) : den < .97 ? IN_BURROW - .025 + .02 * den : Math.max(progress, IN_BURROW - .005)
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__bunny = { site: L.site, phase, hopping: Boolean(L.hop), x, y, z, lifted, dig: d, den, yaw: L.yaw, camera: state.camera.position.toArray() }
  }, -2)
  return <group name="Bunny"><primitive object={bunny.root} /><primitive object={shadow} />{introProgress() !== null && <Soil still={reducedMotion} />}<BurrowSoil /></group>
}
