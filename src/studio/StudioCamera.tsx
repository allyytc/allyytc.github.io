import { useEffect, useRef } from 'react'
import { CameraControls, CameraControlsImpl } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import type { PerspectiveCamera } from 'three'
import { cameraViews, fitDistance, framedView, lensFor, placeOf } from './cameraViews'
import { arrive, covered, coverWith, house, onHouse, probes, route, want } from '../rooms/place'
import type { Place } from '../rooms/place'
import { screen } from '../rooms/Rooms'
import { guide } from '../rooms/guide'
import { guided, leadFor, outward, passingBy, stroll, timing, waitAt, walkView } from '../rooms/stairs'
import type { CameraViewName } from './cameraViews'
import { gizmoState } from './layout/gizmoState'
import { introProgress, onIntroProgress } from '../intro/introState'
import { IN_BURROW, introPose, introWalk, stillAt, throughDoor, viewPose } from '../intro/introCamera'
import type { Pose } from '../intro/introCamera'
import { follow as bunny } from '../intro/follow'
import { door } from '../cottage/plan'
import type { NavigationRequest } from './interactions'

interface Props {
  request: NavigationRequest; reducedMotion: boolean
  blocked: boolean; touchEnabled: boolean; ready: boolean
  onSettled: (serial: number) => void; onReset: () => void
}
declare global {
  interface Window {
    __studioCamera?: { view: CameraViewName; position: number[]; target: number[]; zoom: number; azimuth: number; polar: number; minZoom: number; maxZoom: number; transitioning: boolean }
  }
}
const A = CameraControlsImpl.ACTION
/** On the path just short of the step: where one waits, with the guide, if the living room is not ready. */
const GATE = .4
export default function StudioCamera(props: Props) {
  const controls = useRef<CameraControls>(null)
  const revision = useRef(0)
  const moving = useRef(false)
  const objectGesture = useRef<number | null>(null)
  // Stable mappings must not overwrite the gesture guard during hover rerenders.
  const mouseButtons = useRef({ left: A.ROTATE, middle: A.NONE, right: A.NONE, wheel: A.DOLLY })
  const touches = useRef({ one: A.TOUCH_ROTATE, two: A.TOUCH_DOLLY_ROTATE, three: A.NONE })
  const latest = useRef(props)
  latest.current = props
  const { size, invalidate, camera, gl } = useThree()
  const compact = size.width <= 800 || window.matchMedia('(pointer: coarse)').matches
  const applyLimits = (rig: CameraControls, view: CameraViewName) => {
    const base = fitDistance(view, size.width, size.height)
    if (gizmoState.free) {
      rig.minAzimuthAngle = -Infinity; rig.maxAzimuthAngle = Infinity; rig.minPolarAngle = .02; rig.maxPolarAngle = Math.PI - .02
      rig.minDistance = base * .1; rig.maxDistance = base * 6
      const buttons = mouseButtons.current as { right: number }; buttons.right = A.TRUCK; rig.mouseButtons.right = A.TRUCK
    } else {
      // Each view can be looked around, but never far enough to pass through a wall; the editor retains unrestricted orbit.
      const { position: [px, , pz], target: [tx, , tz], orbit } = cameraViews[view], own = Boolean((cameraViews[view] as { picture?: unknown }).picture) || view === 'garden' || view === 'oldRoom', facing = Math.atan2(px - tx, pz - tz)
      rig.minAzimuthAngle = own ? orbit.azimuth[0] : facing - .4; rig.maxAzimuthAngle = own ? orbit.azimuth[1] : facing + .4; rig.minPolarAngle = own ? orbit.polar[0] : .8; rig.maxPolarAngle = own ? orbit.polar[1] : 1.55
      rig.minDistance = !['garden', 'room'].includes(placeOf(view)) ? base * .72 : Math.min(base * .45, 3); rig.maxDistance = view === 'garden' ? base * 1.08 : base
      const buttons = mouseButtons.current as { right: number }; buttons.right = A.NONE; rig.mouseButtons.right = A.NONE
    }
  }

  const lens = useRef(0)
  const setLens = (fov: number) => { const c = camera as PerspectiveCamera; if (Math.abs(c.fov - fov) > .001) { c.fov = fov; c.updateProjectionMatrix() } }
  const pose = (rig: CameraControls, p: Pose) => {
    rig.minAzimuthAngle = -Infinity; rig.maxAzimuthAngle = Infinity; rig.minPolarAngle = .02; rig.maxPolarAngle = Math.PI - .02; rig.minDistance = .1; rig.maxDistance = 200
    void rig.setLookAt(...p.position, ...p.target, false); rig.update(0); lens.current = p.fov; setLens(p.fov); invalidate()
  }
  const limit = useRef(GATE), walked = useRef(0), crossing = useRef<() => void>(() => {})
  const settle = (rig: CameraControls) => { const p = latest.current; applyLimits(rig, p.request.view); moving.current = false; rig.enabled = !p.blocked && p.ready && (!compact || p.touchEnabled); invalidate(); p.onSettled(p.request.serial) }
  /** The walk between the garden and the painted rooms: one unbroken move, whichever way it goes and however many of them it passes. Any press finishes it. */
  const cross = (rig: CameraControls, from: Pose, to: Pose, start: Place, end: Place, begun = 0) => {
    const token = revision.current, home = viewPose('default', size.width, size.height), stops = route(start, end), act = latest.current.request.id === 'projects' && end === 'study'
    const legs = stops.slice(1).map((b, i) => {
      const a = stops[i], p = i === 0 ? from : passingBy(a, b) ?? home, q = i === stops.length - 2 ? to : passingBy(b, stops[i + 2]) ?? home, outer = a === 'garden' || b === 'garden', { gone, when } = outer ? { gone: (t: number) => t, when: (t: number) => t } : stroll(i === 0, i === stops.length - 2)
      const up = a === 'garden' || !outer && outward(a, b), led = outer ? null : guided(walkView(a, b, p, q, gone), leadFor(a, b), up, size.width / size.height)
      return { a, b, outer, gone, ahead: led?.ahead, small: !outer && a !== 'living' && b !== 'living', green: a === 'community' || b === 'community', wait: outer ? GATE : when(waitAt(a, b, p, q)), up, view: led ? led.view : a === 'garden' ? (t: number) => throughDoor(t, p, q) : (t: number) => throughDoor(1 - t, q, p) }
    })
    const brisk = 1 + Math.min(.5, (legs.length - 1) * .25) // through several rooms at a livelier step
    const times = timing(legs, brisk)
    let frame = 0, last = 0, s = begun, t = times[0].when(begun), pace = 0, hurried = false, leg = 0, acted = false
    moving.current = true; rig.enabled = false; lens.current = from.fov; door.wanted = legs[0].outer ? 1 : 0
    const stop = () => { cancelAnimationFrame(frame); clearTimeout(listen); window.removeEventListener('pointerdown', hurry); window.removeEventListener('keydown', key); crossing.current = () => {} }
    const finish = () => { stop(); pose(rig, to); arrive(end); guide.climb = null; guide.walk = end === 'garden' ? 0 : null; door.wanted = 0; house.gate = house.red = 0; if (act && !acted) screen.wanted = 1; settle(rig) }
    const tick = (now: number) => {
      if (token !== revision.current) return
      const dt = last ? Math.min(.1, (now - last) / 1000) : 0, { b, outer, gone, ahead: lead, green, wait, up, view } = legs[leg], final = leg === legs.length - 1, open = house.loaded.has(b); last = now
      if (hurried && legs.every(l => house.loaded.has(l.b))) { finish(); return }
      // The walk is played like a film whose speed is already even (see `timing`): it gathers way at the start, and comes softly to rest at the end, or at the door if the next room is not ready. In passing through a room it carries straight on.
      const stopTime = open ? times[leg].length : times[leg].when(wait), ahead = Math.max(0, stopTime - t) + (final || !open ? 0 : 1)
      const wanted = ahead > .002 ? Math.min(1, .03 + Math.sqrt(ahead / .9)) : 0; pace = wanted < pace ? wanted : Math.min(wanted, pace + dt / .9); t = Math.min(stopTime, t + pace * dt); s = t >= times[leg].length - .003 ? 1 : times[leg].where(t)
      pose(rig, view(s))
      const far = gone(s), height = up ? far : 1 - far
      if (!outer) {
        const { a } = legs[leg]; guide.way = leadFor(a, b); guide.between = [a, b]; guide.rising = up; guide.climb = height; guide.ahead = lead!(s); guide.walk = null; door.wanted = 0; arrive(far > (b === 'living' ? a === 'sitting' ? .4 : .07 : b === 'sitting' ? .5 : b === 'art' ? .62 : a === 'art' ? .3 : a === 'living' ? .82 : .6) ? b : a); if (act && b === 'study' && !acted && far > .82) { acted = true; guide.act('type'); screen.wanted = 1 }
        // The green door swings as you come near it, and closes behind you.
        const { x, y, z } = camera.position; house.gate = green && y > 3.7 && house.loaded.has('community') && Math.hypot(x - 2.4, z - 2.36) < 1.95 ? 1 : 0; house.red = (a === 'art' || b === 'art') && house.loaded.has('art') && Math.hypot(x + 1.46, z - 2.99) < 3.3 ? 1 : 0
      }
      else { guide.climb = null; guide.walk = height; door.wanted = 1; walked.current = s }
      if (s >= .9995) { if (final) { finish(); return } leg++; s = t = 0 }
      frame = requestAnimationFrame(tick)
    }
    const hurry = () => { hurried = true; house.skipped = performance.now() }, key = (event: KeyboardEvent) => { if (!document.querySelector('dialog[open]') && ['Enter', ' ', 'Escape'].includes(event.key)) { event.preventDefault(); hurry() } }
    const listen = window.setTimeout(() => { window.addEventListener('pointerdown', hurry); window.addEventListener('keydown', key) }, 150)
    crossing.current = stop; frame = requestAnimationFrame(tick)
    return () => { revision.current++; stop(); guide.climb = null; house.gate = house.red = 0 }
  }
  /** Through the opening the camera follows the bunny itself, softly, and never the scrollbar: however fast the scroll, the bunny stays in the picture. */
  const seen = useRef({ p: -1, u: 0, x: 0, y: 0, z: 0, vp: 0, vu: 0 })
  const track = (rig: CameraControls, scrolled: number, delta: number) => {
    const c = seen.current, still = latest.current.reducedMotion, p = still ? stillAt(scrolled) : scrolled
    if (bunny.live) {
      const goal = still ? p : bunny.progress, fresh = c.p < 0 || still, soft = (rate: number) => fresh ? 1 : 1 - Math.exp(-Math.min(delta, .05) * rate), aim = soft(6)
      // Along the way it is drawn on a soft spring, so that the bunny's stop and go reaches the camera as one even glide.
      if (fresh) { c.p = goal; c.u = bunny.u; c.vp = c.vu = 0 }
      for (let left = Math.min(delta, .05); left > 1e-5; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120), k = 3.4, top = goal < .2 ? .14 : c.p > IN_BURROW - .01 ? .06 : .085 // never quicker than a stroll, the way in through the door included
        c.vp = Math.max(-top, Math.min(top, c.vp + ((goal - c.p) * k * k - 2 * k * c.vp) * h)); c.p += c.vp * h
        c.vu += ((bunny.u - c.u) * k * k - 2 * k * c.vu) * h; c.u += c.vu * h
      }
      if (Math.abs(goal - c.p) < 2e-4) c.p = goal
      c.u = Math.max(bunny.u - .09, Math.min(bunny.u + .06, c.u)); bunny.seen = c.p; c.x += (bunny.x - c.x) * aim; c.y += (bunny.y - c.y) * soft(4); c.z += (bunny.z - c.z) * aim
    }
    const at = bunny.live ? c.p : p, t = Math.min(limit.current, introWalk(at)); walked.current = t; guide.walk = at > .3 ? t : null
    pose(rig, introPose(at, size.width, size.height, limit.current, bunny.live ? { ...c, now: bunny } : undefined, bunny.live ? c.u : undefined))
    if (import.meta.env.DEV) { // for checking that the bunny is whole and in the picture, frame by frame
      camera.updateMatrixWorld(); const t = new Vector3(), right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0), foot = bunny.y + (bunny.dig < 1 ? 0 : bunny.lift), y = (h: number) => t.set(bunny.x, foot + h, bunny.z).project(camera).y, x = (w: number) => t.set(bunny.x, foot + .4, bunny.z).addScaledVector(right, w).project(camera).x
      ;(window as unknown as Record<string, unknown>).__framed = bunny.live && walked.current === 0 ? [x(-.3), y(0), x(.3), y(.95)].map(v => +v.toFixed(3)) : null
    }
  }
  const followIntro = () => {
    const rig = controls.current, progress = introProgress()
    if (!rig) return
    if (progress !== null) { track(rig, progress, 0); return }
    // Finished or skipped. If the room is there the visitor is in it; if not, they wait at the door and walk in when it is.
    const there = viewPose('default', size.width, size.height), here = introPose(IN_BURROW, size.width, size.height)
    if (house.loaded.has('living')) { pose(rig, there); arrive('living'); guide.walk = null; door.wanted = 0; settle(rig) }
    else cross(rig, here, there, 'garden', 'living', Math.max(GATE - .06, Math.min(walked.current, GATE)))
  }
  const follow = useRef(followIntro)
  follow.current = followIntro
  useEffect(() => onIntroProgress(() => follow.current()), [])
  useEffect(() => { // once the room has arrived, a visitor held at the door is let on gently
    let frame = 0
    const ease = () => { limit.current = Math.min(1, limit.current + .012); if (introProgress() !== null) follow.current(); if (limit.current < 1) frame = requestAnimationFrame(ease) }
    const check = () => { if (house.loaded.has('living') && limit.current === GATE) frame = requestAnimationFrame(ease) }
    check(); const off = onHouse(check)
    return () => { off(); cancelAnimationFrame(frame) }
  }, [])

  /** Going on to a room that still stands on its own: toward the stairs or the arch with the guide in front, a wash of paint while the next room comes in, and on to the view. About two seconds; any press hurries it along. */
  const passage = (rig: CameraControls, to: Place, animate: boolean) => {
    const token = revision.current, there = viewPose(props.request.view, size.width, size.height), smooth = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t) }
    const here: Pose = { position: camera.position.toArray(), target: rig.getTarget(new Vector3()).toArray(), fov: (camera as PerspectiveCamera).fov }
    const between = (t: number, a: Pose, b: Pose): Pose => ({ position: a.position.map((v, i) => v + (b.position[i] - v) * t) as unknown as Pose['position'], target: a.target.map((v, i) => v + (b.target[i] - v) * t) as unknown as Pose['target'], fov: a.fov + (b.fov - a.fov) * t })
        const act = props.request.id === 'projects' && to === 'study'
    const leave: Pose = between(.12, here, { ...here, position: here.target })
    const first = 340, second = act ? 1300 : 760
    let frame = 0, started = 0, stage = 0, hurried = false, waiting = false
    house.going = to; want(to)
    moving.current = true; rig.enabled = false; door.wanted = 0
    const finish = () => {
      arrive(to); pose(rig, there); applyLimits(rig, props.request.view); lens.current = there.fov; coverWith(0); guide.walk = null; stop(); settle(rig)
    }
    const enter = () => { arrive(to); stage = 2; started = 0; if (act) { guide.act('type'); screen.wanted = 1 } else guide.finish() }
    const tick = (now: number) => {
      if (token !== revision.current) return
      started ||= now; const t = (now - started) / (stage === 2 ? second : first)
      if (stage === 0) {
        pose(rig, between(smooth(t), here, leave)); coverWith(smooth((t - .1) / .9))
        if (t >= 1 || hurried) { coverWith(1); stage = 1 }
      } else if (stage === 1) {
        if (house.loaded.has(to)) { if (hurried) { guide.finish(); finish(); return } enter() } else if (!waiting) { waiting = true; invalidate() }
      } else {
        const close = between(.1, there, { ...there, position: there.target }), k = smooth(t * (act ? 1.5 : 1)), back: Pose = { ...there, position: there.position.map((v, i) => v + (there.position[i] - close.position[i]) * .9) as unknown as Pose['position'] }
        pose(rig, act ? between(k, viewPose('study', size.width, size.height), there) : between(k, to === 'living' ? close : back, there)); coverWith(1 - smooth(t * second / 480))
        if (t >= 1 || hurried) { if (hurried) guide.finish(); finish(); return }
      }
      frame = requestAnimationFrame(tick)
    }
    const hurry = () => { hurried = true; house.skipped = performance.now() }, listen = window.setTimeout(() => { window.addEventListener('pointerdown', hurry); window.addEventListener('keydown', hurry) }, 120)
    const stop = () => { if (house.going === to) house.going = null; cancelAnimationFrame(frame); clearTimeout(listen); window.removeEventListener('pointerdown', hurry); window.removeEventListener('keydown', hurry) }
    if (!animate) { if (house.loaded.has(to)) finish(); else { coverWith(1); hurried = true; stage = 1; frame = requestAnimationFrame(tick) } }
    else frame = requestAnimationFrame(tick)
    return () => { revision.current++; stop() }
  }

  const allowed = !props.blocked && props.ready && (!compact || props.touchEnabled)

  useEffect(() => {
    const rig = controls.current
    if (!rig) return
    const token = ++revision.current
    const preset = framedView(props.request.view, size.width, size.height)
    moving.current = true
    rig.enabled = false
    // While the scroll intro runs it owns the camera; a resize only needs the pose re-applied.
    if (introProgress() !== null) { moving.current = false; followIntro(); return () => { crossing.current() } }
    const to = placeOf(props.request.view), from = house.now
    for (const p of from === 'room' || to === 'room' ? [to] : route(from, to)) want(p) // every room on the way, not only the last
    const animate = props.request.serial > 0 && !props.reducedMotion
    const joined = from !== to && from !== 'room' && to !== 'room' // all the others open into each other
    if (from !== to && !joined || joined && !animate && !house.loaded.has(to) && to !== 'living') return passage(rig, to, animate)
    if (covered() > 0) coverWith(0)
    lens.current = lensFor(props.request.view, size.width, size.height)
    if (joined) {
      const there = viewPose(props.request.view, size.width, size.height), open = house.loaded.has(to)
      if (!animate && open) { pose(rig, there); arrive(to); guide.walk = guide.climb = null; door.wanted = 0; settle(rig); return }
      // Arriving on the site after the opening has been seen starts on the doorstep, and goes in as soon as the room is ready.
      const fresh = props.request.serial === 0, here: Pose = fresh ? introPose(IN_BURROW, size.width, size.height) : { position: camera.position.toArray(), target: rig.getTarget(new Vector3()).toArray(), fov: (camera as PerspectiveCamera).fov }
      return cross(rig, here, there, from, to, fresh ? GATE - .06 : 0)
    }
    door.wanted = 0
    applyLimits(rig, props.request.view)
    if (!animate) setLens(lens.current)
    // Pages open once the camera is most of the way there (owner request, 2026-12-19: the full ease-out tail felt slow);
    // controls still unlock only when the move has fully finished.
    // At the desk the guide gets there first: it wakes the computer by hopping along the keys, and then the page opens.
    const acting = animate && props.request.id === 'projects' && to === 'study'
    if (acting) { guide.act('type'); screen.wanted = 1 }
    const opened = () => { if (token === revision.current) latest.current.onSettled(latest.current.request.serial) }, early = animate ? window.setTimeout(opened, acting ? 1250 : 450) : 0, hurry = () => { guide.finish(); opened() }
    if (acting) window.addEventListener('pointerdown', hurry, { once: true })
    void Promise.all([
      rig.setLookAt(...preset.position, ...preset.target, animate),
    ]).then(() => {
      if (!acting) window.clearTimeout(early)
      if (token !== revision.current) return
      moving.current = false
      const p = latest.current
      rig.enabled = !p.blocked && p.ready && (!compact || p.touchEnabled)
      rig.update(0); invalidate(); if (!acting) p.onSettled(p.request.serial)
    })
    invalidate()
    return () => { revision.current++; window.clearTimeout(early); window.removeEventListener('pointerdown', hurry) }
  }, [props.request.serial, props.request.view, props.reducedMotion, size.width, size.height, compact, invalidate])

  useEffect(() => {
    const rig = controls.current
    if (rig) rig.enabled = allowed && !moving.current
  }, [allowed])
  // DEV-ONLY: the cabin editor toggles an unrestricted camera (full 360° orbit, wide zoom, right-drag pan).
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const toggle = (event: Event) => { gizmoState.free = Boolean((event as CustomEvent<boolean>).detail); const rig = controls.current; if (rig) { applyLimits(rig, latest.current.request.view); invalidate() } }
    window.addEventListener('cabin-editor-free-camera', toggle)
    return () => window.removeEventListener('cabin-editor-free-camera', toggle)
  }) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const canvas = gl.domElement
    const down = (event: PointerEvent) => {
      const rig = controls.current
      if (!rig) return
      canvas.focus({ preventScroll: true })
      const hit = gizmoState.hover || probes[house.now]?.(event.clientX, event.clientY)
      objectGesture.current = hit ? event.pointerId : null
      rig.mouseButtons.left = hit ? A.NONE : A.ROTATE
      rig.touches.one = hit ? A.NONE : A.TOUCH_ROTATE
    }
    const move = (event: PointerEvent) => {
      const rig = controls.current
      if (rig && objectGesture.current === event.pointerId) {
        rig.mouseButtons.left = A.NONE
        rig.touches.one = A.NONE
      }
    }
    const up = (event: PointerEvent) => {
      if (objectGesture.current !== event.pointerId) return
      objectGesture.current = null
      const rig = controls.current
      if (rig) { rig.mouseButtons.left = A.ROTATE; rig.touches.one = A.TOUCH_ROTATE }
    }
    const wheel = (event: WheelEvent) => {
      if (moving.current || latest.current.blocked || (compact && !latest.current.touchEnabled)) {
        event.stopImmediatePropagation()
        return
      }
      event.preventDefault()
    }
    const key = (event: KeyboardEvent) => {
      const rig = controls.current
      if (!rig || latest.current.blocked) return
      if (event.key === 'Home') { event.preventDefault(); latest.current.onReset(); return }
      if (moving.current) return
      const animated = !latest.current.reducedMotion
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault()
        void rig.rotate(event.key === 'ArrowLeft' ? -.06 : event.key === 'ArrowRight' ? .06 : 0, event.key === 'ArrowUp' ? -.04 : event.key === 'ArrowDown' ? .04 : 0, animated)
      } else if (['+', '=', '-', '_'].includes(event.key)) {
        event.preventDefault()
        void rig.dollyTo(rig.distance * (event.key === '-' || event.key === '_' ? 1.1 : .9), animated)
      }
      invalidate()
    }
    canvas.tabIndex = 0
    canvas.setAttribute('aria-label', 'Studio camera. Drag to look around, scroll or pinch to come closer. Arrow keys look around, plus and minus zoom, Home straightens the view. Everything else is in the house book.')
    canvas.style.touchAction = compact && props.touchEnabled ? 'none' : 'pan-y pinch-zoom'
    canvas.addEventListener('pointerdown', down, true)
    canvas.addEventListener('pointermove', move, true)
    canvas.addEventListener('pointerup', up, true)
    canvas.addEventListener('pointercancel', up, true)
    canvas.addEventListener('wheel', wheel, { capture: true, passive: false })
    canvas.addEventListener('keydown', key)
    return () => { canvas.removeEventListener('pointerdown', down, true); canvas.removeEventListener('pointermove', move, true); canvas.removeEventListener('pointerup', up, true); canvas.removeEventListener('pointercancel', up, true); canvas.removeEventListener('wheel', wheel, true); canvas.removeEventListener('keydown', key) }
  }, [gl, compact, props.touchEnabled, invalidate])
  useFrame((_, delta) => {
    const rig = controls.current, scrolled = introProgress(), fov = (camera as PerspectiveCamera).fov
    if (rig && scrolled !== null && bunny.live) { track(rig, scrolled, delta); return }
    if (lens.current && Math.abs(fov - lens.current) > .02) { setLens(fov + (lens.current - fov) * (1 - Math.exp(-Math.min(delta, .05) * 7))); invalidate() }
    if (rig && import.meta.env.DEV) window.__studioCamera = { view: latest.current.request.view, position: camera.position.toArray(), target: rig.getTarget(new Vector3()).toArray(), zoom: 1000 / rig.distance, azimuth: rig.azimuthAngle, polar: rig.polarAngle, minZoom: 1000 / rig.maxDistance, maxZoom: 1000 / rig.minDistance, transitioning: moving.current }
  }, -1)
  return <CameraControls ref={controls} makeDefault domElement={gl.domElement} enabled={allowed && !moving.current} smoothTime={.35} draggingSmoothTime={.18}
    mouseButtons={mouseButtons.current}
    touches={touches.current} />
}
