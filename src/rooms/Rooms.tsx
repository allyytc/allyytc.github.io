import type { ReactNode } from 'react'
import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { AdditiveBlending, CanvasTexture, Color, Group, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry, Raycaster, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderTarget } from 'three'
import type { Camera, Object3D, WebGLRenderer } from 'three'
import type { CameraViewName, Vec3 } from '../studio/cameraViews'
import type { InteractionId } from '../studio/interactions'
import { usePrinterPaper } from '../studio/usePrinterPaper'
import { door } from '../cottage/plan'
import { mood, painted } from '../world/mood'
import { height, ride, stir, touched } from './bob'
import { guide, hearthside } from './guide'
import PaintedRoom, { roomUniforms } from './PaintedRoom'
import type { Glint, Outlook, Shaft } from './PaintedRoom'
import Dustlings, { softDisc } from '../dustlings/Dustlings'
import type { Life, Light } from '../dustlings/Dustlings'
import type { Name } from '../dustlings/rig'
import { awards } from '../content/awards'
import { awardLabel } from './AwardButtons'
import { honours, mantel } from './mantel'
import { interactions } from '../studio/interactions'
import pinboard from './community-board.json' with { type: 'json' }
import { shelf } from './shelf'
import type { ShelfLink } from './shelf'
import { house, next, onHouse, opened, origins, probes, release, shut, want } from './place'
import type { Painted, Place } from './place'

const base = import.meta.env.BASE_URL
roomUniforms.uHinge.value[0].set(-.1, 0, 6.37); roomUniforms.uHinge.value[1].set(2.8, 0, 2.36); roomUniforms.uHinge.value[2].set(-1.45, 0, 3.37)

const P = Math.PI
/** Everyone at home. Each works at its own pace and mostly keeps still; there are never more than a few in one room. */
const ember: Life = { name: 'ember', size: .29, at: [-.42, .115, -2.02], face: 1.75, round: [{ act: 'work', for: [14, 20] }, { act: 'rest', for: [4, 7], face: .5 }, { act: 'work', for: [10, 16], face: 1.75 }, { act: 'glad', for: [2, 2.6], face: .6 }] }
/** Someone different is always warming up beside Ember. */
const cold: Name = (['sprout', 'misty', 'doodle', 'pippin'] as const)[Math.floor(Math.random() * 4)]
/** Dozy means to keep watch, but falls asleep in a different corner of the house every time. */
const corners: readonly { room: Painted; at: Vec3; face: number }[] = [{ room: 'living', at: [2.42, 1, -2.3], face: .1 }, { room: 'living', at: [-.95, 0, -1.72], face: .5 }, { room: 'study', at: [-1.9, 0, -1.7], face: .5 }, { room: 'community', at: [1.75, 0, 2.95], face: .7 }, { room: 'sitting', at: [-3.72, -.34, 4.66], face: .6 }, { room: 'art', at: [-1.98, .24, 3.86], face: -.9 }]
const corner = corners[Math.floor(Math.random() * corners.length)]
const dozy = (room: Painted): Life[] => corner.room === room ? [{ name: 'dozy', size: .32, at: corner.at, face: corner.face, round: [{ act: 'sleep', for: [18, 30] }, { act: 'work', for: [7, 9] }] }] : []
const livingFolk: readonly Life[] = [
  { name: 'pebble', size: .3, guide: true, at: hearthside, face: .25, round: [{ act: 'wave', for: [2, 2.8] }, { act: 'work', for: [7, 12] }, { to: [.72, 0, -1.2], face: .1 }, { act: 'work', for: [7, 11] }, { act: 'glad', for: [2, 3] }, { to: hearthside, face: .25 }, { act: 'work', for: [9, 14] }] },
  { name: 'bristle', at: [1.2, 0, -.4], face: .9, round: [{ act: 'work', for: [5, 8] }, { act: 'rest', for: [6, 10] }, { to: [.98, 0, -.15], face: 1.2 }, { act: 'work', for: [4, 7] }, { act: 'rest', for: [7, 11] }, { to: [1.38, 0, -.55], face: 1 }, { act: 'work', for: [5, 8] }, { act: 'rest', for: [5, 9] }, { to: [1.2, 0, -.4], face: .9 }] },
  { name: 'lint', size: .27, at: [1.42, 0, -.06], face: .2, follows: 'bristle', round: [{ act: 'rest', for: [4, 6] }] },
  ember,
  { name: cold, size: .27, at: [.62, .115, -2.0], face: -1.7, round: [{ act: 'warm', for: [16, 26] }, { act: 'glad', for: [2, 2.6] }, { act: 'rest', for: [4, 8], face: -.3 }, { act: 'warm', for: [14, 22], face: -1.7 }] },
  ...dozy('living'),
]
const livingLight: Light = { all: '#dcc7a6', lamps: [{ at: [.12, .35, -2.45], color: '#ff9d52', reach: .8, power: .75 }, { at: [-2.32, 1.3, -2.4], color: '#ffc985', reach: 1, power: .35 }, { at: [-3.9, 1.6, -.8], color: '#fff0cc', reach: 2.4, power: .4 }, { at: [2.7, 1.2, -.1], color: '#ffc985', reach: .8, power: .3 }] }
/** In the study: Misty polishes the window, Sprout waters the sill, and Pebble keeps the computer company. */
const studyFolk: readonly Life[] = [
  { name: 'pebble', guide: true, size: .22, at: [.93, .767, -1.7], face: -.3, round: [{ act: 'work', for: [7, 11] }, { act: 'wave', for: [2, 2.6] }, { act: 'work', for: [8, 13] }, { to: [.95, .767, -1.5], face: -.5 }, { act: 'work', for: [7, 11] }, { to: [.93, .767, -1.7], face: -.3 }] },
  { name: 'sprout', size: .2, at: [-1.05, 1.022, -2.28], face: P / 2, round: [{ act: 'work', for: [14, 21] }, { act: 'rest', for: [5, 9], face: .1 }, { act: 'work', for: [12, 18], face: P / 2 }, { act: 'glad', for: [2.4, 3], face: .6 }] },
  { name: 'misty', size: .26, at: [-.75, 0, -.3], face: -1.2, round: [{ act: 'work', for: [6, 10] }, { act: 'rest', for: [5, 9], face: .3 }, { act: 'work', for: [6, 9], face: -1.2 }, { act: 'glad', for: [2, 2.6], face: .2 }] },
  ...dozy('study'),
]
const studyLight: Light = { all: '#dcc8a8', lamps: [{ at: [-2.6, 1.6, .9], color: '#fff0cc', reach: 2, power: .45 }, { at: [1.5, 1.2, -1.9], color: '#ffc985', reach: .7, power: .4 }] }
/** In the community room: Pebble on the table, and Pippin putting the records and books in order. */
const communityFolk: readonly Life[] = [
  { name: 'pebble', guide: true, size: .22, at: [.9, .41, 3.58], face: 1.2, round: [{ act: 'wave', for: [2, 2.6] }, { act: 'work', for: [9, 14] }, { act: 'glad', for: [2, 2.8] }, { act: 'work', for: [9, 14], face: .5 }, { act: 'work', for: [8, 12], face: 1.2 }] },
  { name: 'pippin', size: .19, at: [.37, .764, 2.64], face: P / 2, round: [{ act: 'work', for: [14, 22] }, { act: 'rest', for: [5, 9], face: .9 }, { act: 'glad', for: [2.2, 3], face: .7 }] },
  ...dozy('community'),
]
const communityLight: Light = { all: '#dcc8a8', lamps: [{ at: [.5, 1.6, 5], color: '#fff0cc', reach: 1.6, power: .4 }, { at: [2.9, 1.6, 5], color: '#fff0cc', reach: 1.6, power: .4 }] }
/** In the library: Pebble by the table with the post, and Pippin sorting books, diving behind them when startled. */
const sittingFolk: readonly Life[] = [
  { name: 'pebble', guide: true, size: .26, at: [-3.0, -.34, 4.62], face: .7, round: [{ act: 'wave', for: [2, 2.6] }, { act: 'work', for: [9, 14] }, { act: 'glad', for: [2, 2.8] }, { act: 'work', for: [9, 14], face: .3 }, { act: 'work', for: [8, 12], face: .7 }] },
  { name: 'pippin', size: .26, at: [-3.5, -.34, 4.02], face: .7, hideout: [-3.3, -.34, 3.62], round: [{ act: 'work', for: [12, 18] }, { act: 'rest', for: [5, 8], face: .3 }, { to: [-3.05, -.34, 4.0], face: .4 }, { act: 'work', for: [10, 15] }, { act: 'trip', for: [2.2, 2.4] }, { act: 'puzzled', for: [1.6, 2.2] }, { to: [-3.5, -.34, 4.02], face: .7 }] },
  ...dozy('sitting'),
]
const sittingLight: Light = { all: '#d8c4a2', lamps: [{ at: [-4.1, 1.2, 4.05], color: '#fff0cc', reach: 1.8, power: .45 }, { at: [-3.3, .5, 3.2], color: '#ffc985', reach: .8, power: .35 }] }
/** In the art room: Doodle tidies the pencils and brushes, and now and then leaves a drawing on the floor. */
const artFolk: readonly Life[] = [
  { name: 'pebble', guide: true, size: .26, at: [-2.72, 0, 5.72], face: 3.3, round: [{ act: 'wave', for: [2, 2.6] }, { act: 'work', for: [9, 14] }, { act: 'glad', for: [2, 2.8] }, { act: 'work', for: [9, 14], face: 2.7 }, { act: 'work', for: [8, 12], face: 3.3 }] },
  { name: 'doodle', size: .28, at: [-2.5, 0, 5.16], face: 3.3, round: [{ act: 'work', for: [12, 18] }, { act: 'glad', for: [2.2, 3] }, { act: 'rest', for: [5, 9] }, { to: [-2.36, 0, 5.5], face: 3.0 }, { act: 'work', for: [10, 16] }, { act: 'glad', for: [2, 2.6] }, { act: 'rest', for: [4, 8] }, { to: [-2.5, 0, 5.16], face: 3.3 }] },
  ...dozy('art'),
]
const artLight: Light = { all: '#dcc8a8', lamps: [{ at: [-2.9, 1.4, 6.3], color: '#fff3d6', reach: 2.4, power: .5 }] }
interface Shared { compact: boolean; reducedMotion: boolean; onLabel: (at: { x: number; y: number; label: string } | null) => void }
interface Props extends Shared { onNavigate: (id: InteractionId) => void; onGo: (view: CameraViewName) => void; onMap: () => void; onProject: (id: string) => void; printing: boolean; sequence: number; onPrinted: () => void }

/** What worn brass, glaze and waxed boards catch in each room: its window first, then its fire and lamps (the same places as in scripts/rooms). */
const glints: Record<Painted, readonly Glint[]> = {
  living: [{ at: [-4.6, 2.2, -.9], tone: '#ffe6b4' }, { at: [.12, .45, -2.3], tone: '#ff9a4e' }, { at: [-.35, 2.26, -.62], tone: '#ffcf8c' }],
  study: [{ at: [-1.3, 1.95, -2.8], tone: '#e9f1ee' }, { at: [1.12, 1.1, -1.88], tone: '#ffcf8c' }, { at: [-.55, 2.33, .55], tone: '#ffcf8c' }],
  community: [{ at: [.55, 2.0, 5.6], tone: '#eef2ea' }, { at: [-.2, 2.08, 3.6], tone: '#ffcf8c' }, { at: [-.55, 1.12, 2.62], tone: '#ffc07a' }],
  sitting: [{ at: [-4.8, 1.5, 4.2], tone: '#fff0c8' }, { at: [-3.05, 2.04, 4.84], tone: '#ffcf8c' }, { at: [-3.3, .45, 3.2], tone: '#ffc07a' }],
  art: [{ at: [-2.9, 1.8, 7.0], tone: '#eef4f0' }, { at: [-2.9, 2.32, 4.52], tone: '#ffcf8c' }, { at: [-1.78, 1.05, 5.18], tone: '#ffc07a' }],
}
/** An unseen shape that can be pointed at. It answers only while the visitor is in its room. */
function Spot({ id, place, box, at, label, onPick, onHover, onLabel, turn = 0, above = 0 }: Shared & { /** which of the bobbing things it belongs to */ id?: string; place: Place; box: Vec3; at: Vec3; label: string; turn?: number; above?: number; onPick: () => void; onHover?: (on: boolean) => void }) {
  const [over, setOver] = useState(false), { camera, size } = useThree(), mesh = useRef<Mesh>(null), top = useMemo(() => new Vector3(), [])
  useCursor(over, 'pointer', 'auto')
  const show = (event: ThreeEvent<PointerEvent>) => {
    if (house.now !== place) return
    event.stopPropagation(); if (!over) { setOver(true); if (id) touched.now = id; onHover?.(true) }
    mesh.current!.getWorldPosition(top); top.y += box[1] / 2 + above; top.project(camera)
    onLabel({ x: MathUtils.clamp((top.x + 1) * size.width / 2, 90, size.width - 90), y: MathUtils.clamp((1 - top.y) * size.height / 2, 60, size.height - 30), label })
  }
  const hide = () => { if (over) { setOver(false); if (id && touched.now === id) touched.now = null; onHover?.(false); onLabel(null) } }
  return <mesh ref={mesh} visible={false} position={at as [number, number, number]} rotation-y={turn} userData={{ spot: place }} onPointerOver={show} onPointerMove={show} onPointerOut={hide}
    onClick={event => { if (house.now !== place || event.delta > 6 || guide.climb !== null || performance.now() - house.skipped < 600) return; event.stopPropagation(); hide(); onPick() }}><boxGeometry args={box as [number, number, number]} /></mesh>
}

/** Tongues of flame painted on one sheet: they rise, lean and break, and never repeat. */
const flameSheet = () => new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uTime: mood.uTime, uNoise: mood.uNoise, uBreeze: mood.uBreeze },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform sampler2D uNoise; uniform float uTime, uBreeze; varying vec2 vUv;
    void main() {
      float t = uTime * .55 * max(.12, uBreeze), y = vUv.y, x = vUv.x - .5;
      float lean = (texture2D(uNoise, vec2(x * .3 + .2, y * .22 - t * .5)).r - .5) * .5 * y;
      float a = texture2D(uNoise, vec2((x + lean) * .62, y * .3 - t)).r, b = texture2D(uNoise, vec2((x + lean) * 1.5 + .4, y * .6 - t * 1.7)).g;
      float tall = (1. - pow(abs(x + lean * .4) * 2.1, 1.7)) * (.62 + .38 * sin(x * 17. + sin(t * 3.) * 2.) * sin(t * 2.3 + x * 5.)), heat = tall * 1.15 - y * 1.05 + (a * .7 + b * .45 - .55) * .95;
      heat *= smoothstep(.0, .07, y) * smoothstep(.5, .38, abs(x));
      vec3 c = mix(vec3(.62, .13, .02), vec3(1., .47, .09), smoothstep(.1, .34, heat)); c = mix(c, vec3(1., .8, .36), smoothstep(.36, .6, heat)); c = mix(c, vec3(1., .96, .74), smoothstep(.62, .86, heat));
      gl_FragColor = vec4(c * smoothstep(.06, .2, heat), 1.);
    }` })
const glow = (color: string, w: number, h: number, at: Vec3, power: number) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: softDisc(), color, transparent: true, opacity: power, blending: AdditiveBlending, depthWrite: false })); m.position.set(...at); m.userData.power = power; return m }
const livingViews: readonly Outlook[] = [], livingShafts: readonly Shaft[] = [{ from: [-3.9, 2.25, -1.85], along: [0, 0, 2.1], drop: [4.0, -2.2, .85], strength: .12 }, { from: [-3.9, 2.05, -1.5], along: [0, 0, 1.5], drop: [3.5, -2.0, .75], strength: .09 }]
const livingSize = [7.4, 2.7, 6.2] as const, livingMiddle = [0, .2] as const, livingParts = ['shell', 'timber', 'furniture', 'things', 'door', 'upstairs', 'gate', 'cup25', 'cup26', 'star26', 'fame'] as const
/** The awards on the mantel: each hops a little higher when it is pointed at or focused, and opens its project. */
function Awards({ onProject, ...shared }: Shared & { onProject: (id: string) => void }) {
  const { scene, invalidate, size } = useThree(), pieces = useRef<(Mesh | undefined)[]>([]), up = useRef(awards.map(() => 0)), corner = useMemo(() => new Vector3(), [])
  useFrame(({ camera }, delta) => {
    if (!pieces.current.some(Boolean)) scene.getObjectByName('Room: living')?.traverse(o => { const i = awards.findIndex(a => (o as Mesh).isMesh && o.name.toLowerCase().includes(a.id)); if (i >= 0) pieces.current[i] = o as Mesh })
    awards.forEach((a, i) => {
      const { at, box } = mantel[a.id], want = honours.hot === a.id && house.now === 'living' ? 1 : 0, next = shared.reducedMotion ? want : MathUtils.damp(up.current[i], want, 10, Math.min(delta, .05)), k = Math.abs(next - want) < .002 ? want : next, piece = pieces.current[i]
      if (k !== up.current[i]) invalidate(); up.current[i] = k;
      if (piece) { (piece.material as MeshBasicMaterial).color.setRGB(1 + k * .16, 1 + k * .13, 1 + k * .06) }
      const button = honours.buttons[a.id]; if (!button) return // keep the real button lying over it
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
      if (house.now === 'living' && guide.climb === null && guide.walk === null) for (const sx of [-.5, .5]) for (const sy of [-.5, .5]) { corner.set(at[0] + sx * box[0], at[1] + sy * box[1] + (height[a.id] ?? 0), at[2] + .06).project(camera); const x = (corner.x + 1) * size.width / 2, y = (1 - corner.y) * size.height / 2; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
      const seen = x0 > 0 && y0 > 0 && x1 < size.width && y1 < size.height; button.style.visibility = seen ? 'visible' : 'hidden'; if (seen) Object.assign(button.style, { left: `${x0 - 3}px`, top: `${y0 - 3}px`, width: `${x1 - x0 + 6}px`, height: `${y1 - y0 + 6}px` })
    })
  })
  useEffect(() => () => { for (const b of Object.values(honours.buttons)) if (b) b.style.visibility = 'hidden' }, [])
  return <>{awards.map(a => <Spot key={a.id} id={a.id} {...shared} place="living" above={.14} label={awardLabel(a)} at={mantel[a.id].at} box={mantel[a.id].box} onPick={() => onProject(a.projectId)} onHover={on => { honours.hot = on ? a.id : honours.hot === a.id ? null : honours.hot; invalidate() }} />)}</>
}
function Living({ onNavigate, onGo, onMap, onProject, printing: _printing, sequence: _sequence, onPrinted: _onPrinted, ...shared }: Props) {
  const wall = useLoader(TextureLoader, `${base}painted/map/wall.webp`), { scene } = useThree(), leaf = useRef<Object3D | undefined>(undefined)
  const extra = useMemo(() => {
    const g = new Group(), flat = (o: Object3D) => { o.raycast = () => {}; g.add(o) }; wall.colorSpace = SRGBColorSpace; wall.anisotropy = 8
    const map = new Mesh(new PlaneGeometry(.88, .611), new MeshBasicMaterial({ map: wall, color: '#ecc992', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 })); map.position.set(-2.14, 1.86, -2.836); map.name = 'map'; flat(map)
    for (const [x, z, w, h] of [[.12, -2.58, .92, .62], [.05, -2.5, .7, .46], [.2, -2.66, .74, .54]] as const) { const m = new Mesh(new PlaneGeometry(w, h), flameSheet()); m.position.set(x, .2 + h / 2, z); m.name = 'flame'; flat(m) }
    for (const [c, w, h, at, power] of [['#ff8a35', 1.9, 1.4, [.12, .5, -2.3], .34], ['#ffb860', .95, .95, [-2.32, 1.36, -2.5], .2], ['#ffb860', .95, .95, [2.71, 1.04, -.1], .16], ['#ffb860', .9, .9, [-3.49, .98, .9], .16], ['#ffc070', .8, .7, [-.35, 2.24, -.5], .2]] as const) { const m = glow(c, w, h, at as Vec3, power); m.name = 'glow'; flat(m) }
    return g
  }, [wall])
  useEffect(() => ride(extra.getObjectByName('map')!, 'living', 'map'), [extra])
  useEffect(() => () => extra.traverse(o => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshBasicMaterial).dispose() } }), [extra])
  useFrame(({ clock, camera, invalidate }, delta) => {
    house.doors[0] = door.open * 1.72
    const ajar = house.gate * 1.95; if (Math.abs(house.doors[1] - ajar) > .001) { house.doors[1] = shared.reducedMotion ? ajar : MathUtils.damp(house.doors[1], ajar, 4.2, Math.min(delta, .05)); invalidate() } else house.doors[1] = ajar
    if (!leaf.current) scene.getObjectByName('Room: living')?.traverse(o => { if (/door/i.test(o.name)) leaf.current = o }); if (leaf.current) leaf.current.visible = house.now === 'living'
    const t = clock.elapsedTime, beat = shared.reducedMotion ? 1 : 1 + Math.sin(t * 3.7) * .06 + Math.sin(t * 7.3) * .04 + Math.sin(t * 13.1) * .025
    extra.children.forEach((o, i) => { if (o.name !== 'glow') return; o.quaternion.copy(camera.quaternion); ((o as Mesh).material as MeshBasicMaterial).opacity = o.userData.power * (i < 5 ? beat : 1) })
  })
  const spot = { ...shared, place: 'living' as const }
  return <PaintedRoom name="living" glints={glints.living} parts={livingParts} compact={shared.compact} outlooks={livingViews} shafts={livingShafts} size={livingSize} middle={livingMiddle}>
    <primitive object={extra} />
    <Awards {...shared} onProject={onProject} />
    <Spot {...spot} id="map" label="House map" at={[-2.14, 1.86, -2.82]} box={[1.0, .74, .1]} onPick={onMap} />
    <Spot {...spot} id="about" label="About me" at={[2.72, .72, .13]} box={[.26, .3, .24]} onPick={() => onNavigate('about')} />
    <Spot {...spot} id="laptop" label="Projects, up in the study" at={[-1.4, .58, -.4]} box={[.42, .3, .36]} onPick={() => onNavigate('projects')} />
    <Spot {...spot} label="Up to the study" at={[2.44, .62, -1.3]} box={[.84, 1.2, 1.3]} onPick={() => onGo('study')} />
    <Spot {...spot} label="Down to the library" at={[-1.6, 1.1, 4.05]} box={[.2, 2.1, 1.3]} onPick={() => onGo('sitting')} />
    <Spot {...spot} label="Step outside" at={[.5, 1.1, 6.15]} box={[1.15, 2.1, .2]} onPick={() => onGo('garden')} />
  </PaintedRoom>
}

const studyViews: readonly Outlook[] = [] // its windows look out on the real garden
const studyShafts: readonly Shaft[] = [{ from: [-2.62, 2.28, .35], along: [0, 0, 1.35], drop: [2.7, -1.95, -.7], strength: .15 }, { from: [-2.62, 2.1, .5], along: [0, 0, 1.1], drop: [2.4, -1.85, -.62], strength: .11 }, { from: [.5, 3.72, -.1], along: [1.0, 0, 0], drop: [-.7, -3.5, .9], strength: .1 }]
const studySize = [5.2, 3.2, 4.8] as const, studyParts = ['shell', 'furniture', 'details', 'github', 'linkedin'] as const
/** Where each glazed block stands on the ledge: its middle, and how far it is turned. */
const blocks = [{ id: 'github', at: [1.9, 1.454, -2.145], turn: -3 }, { id: 'linkedin', at: [2.27, 1.454, -2.145], turn: -9 }] as const satisfies readonly { id: ShelfLink; at: Vec3; turn: number }[]
/** The computer screen: asleep until you point at it or a small visitor lands on the keyboard. */
export const screen = { wake: 0, wanted: 0 }
function Study({ onNavigate, onGo: _onGo, onMap: _onMap, onProject: _onProject, printing, sequence, onPrinted, ...shared }: Props) {
  const picture = useLoader(TextureLoader, `${base}rooms/screen-projects.webp`), { invalidate } = useThree()
  const glass = useMemo(() => { picture.colorSpace = SRGBColorSpace; picture.anisotropy = 8; const m = new Mesh(new PlaneGeometry(.638, .374), new MeshBasicMaterial({ map: picture })); m.position.set(.4 - Math.sin(4 * Math.PI / 180) * .024, .765 + .375, -1.98 + .0235); m.rotation.y = -4 * Math.PI / 180; m.raycast = () => {}; return m }, [picture])
  const dim = useMemo(() => new Color('#b9b2a2'), []), bright = useMemo(() => new Color('#ffffff'), [])
  const tray = useMemo(() => { const g = new Group(), sheet = new Mesh(new PlaneGeometry(.2, .27), new MeshBasicMaterial({ color: '#f6ead0' })); g.position.set(1.896, .866, -1.88); g.rotation.y = 5 * P / 180; sheet.rotation.x = -P / 2 + .12; sheet.position.z = -.06; sheet.userData.stable_id = 'ResumePaper'; sheet.raycast = () => {}; g.add(sheet); return g }, [])
  useEffect(() => () => { tray.traverse(o => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshBasicMaterial).dispose() } }) }, [tray])
  useEffect(() => { const off = [ride(glass, 'study', 'computer'), ride(tray, 'study', 'printer')]; return () => off.forEach(f => f()) }, [glass, tray])
  const paper = usePrinterPaper(tray, printing, shared.reducedMotion, sequence, onPrinted), raised = useRef([0, 0]), tiles = useRef<(Mesh | undefined)[]>([]), corner = useMemo(() => new Vector3(), []), { scene, size } = useThree()
  useFrame(({ camera }, delta) => {
    tray.visible = paper.current > .02
    if (!tiles.current[0]) scene.getObjectByName('Room: study')?.traverse(o => { const i = blocks.findIndex(b => (o as Mesh).isMesh && o.name.toLowerCase().includes(b.id)); if (i >= 0) tiles.current[i] = o as Mesh })
    blocks.forEach((b, i) => {
      const want = shelf.hot === b.id && house.now === 'study' ? 1 : 0, next = shared.reducedMotion ? want : MathUtils.damp(raised.current[i], want, 10, Math.min(delta, .05)), k = Math.abs(next - want) < .002 ? want : next, tile = tiles.current[i]
      if (k !== raised.current[i]) invalidate(); raised.current[i] = k
      if (tile) { (tile.material as MeshBasicMaterial).color.setRGB(1 + k * .12, 1 + k * .09, 1 + k * .03) }
      // Keep the real link lying over its block.
      const link = shelf.links[b.id]; if (!link) return
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; const [ox, oy, oz] = origins.study
      if (house.now === 'study' && guide.climb === null) for (const sx of [-.136, .136]) for (const sy of [-.136, .136]) { corner.set(ox + b.at[0] + sx, oy + b.at[1] + sy + (height[b.id] ?? 0), oz + b.at[2] + .06).project(camera); const x = (corner.x + 1) * size.width / 2, y = (1 - corner.y) * size.height / 2; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
      const seen = x0 > 0 && y0 > 0 && x1 < size.width && y1 < size.height
      link.style.visibility = seen ? 'visible' : 'hidden'; if (seen) Object.assign(link.style, { left: `${x0 - 4}px`, top: `${y0 - 4}px`, width: `${x1 - x0 + 8}px`, height: `${y1 - y0 + 8}px` })
    })
  })
  useEffect(() => () => { for (const link of Object.values(shelf.links)) if (link) link.style.visibility = 'hidden' }, [])
  useFrame((_, delta) => { const next = MathUtils.damp(screen.wake, screen.wanted, 9, Math.min(delta, .05)); if (Math.abs(next - screen.wake) > .0005) invalidate(); screen.wake = next; (glass.material as MeshBasicMaterial).color.copy(dim).lerp(bright, next) })
  return <PaintedRoom name="study" glints={glints.study} parts={studyParts} compact={shared.compact} outlooks={studyViews} shafts={studyShafts} size={studySize}>
    <primitive object={glass} /><primitive object={tray} />
    {blocks.map(b => <Spot key={b.id} id={b.id} {...shared} place="study" label={b.id === 'github' ? 'GitHub' : 'LinkedIn'} at={b.at} turn={b.turn * P / 180} box={[.29, .29, .15]} onPick={() => onNavigate(b.id)} onHover={on => { shelf.hot = on ? b.id : shelf.hot === b.id ? null : shelf.hot; invalidate() }} />)}
    <Spot {...shared} id="printer" place="study" label="Print my resume" at={[1.89, .98, -1.93]} box={[.48, .36, .42]} onPick={() => onNavigate('resume')} />
    <Spot {...shared} id="letter" place="study" label="Write to me" at={[2.36, .92, -1.9]} box={[.34, .24, .3]} onPick={() => onNavigate('contact')} />
    <Spot {...shared} id="computer" place="study" label="Projects" at={[.42, 1.1, -1.9]} box={[.86, .62, .36]} onPick={() => onNavigate('projects')} onHover={on => { screen.wanted = on ? 1 : 0; invalidate() }} />
    <Spot {...shared} id="computer" place="study" label="Projects" at={[.42, .8, -1.6]} box={[.86, .08, .32]} onPick={() => onNavigate('projects')} onHover={on => { screen.wanted = on ? 1 : 0; invalidate() }} />
    <Doorway room={null}><Suspense fallback={null}><Dustlings lives={studyFolk} light={studyLight} place="study" origin={origins.study} still={shared.reducedMotion} /></Suspense></Doorway>
  </PaintedRoom>
}

/** The words under a photograph. */
function caption(text: string, redraw: () => void) {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 112
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; texture.anisotropy = 8
  const write = () => {
    const ctx = canvas.getContext('2d'); if (!ctx) return
    ctx.clearRect(0, 0, 512, 112); ctx.fillStyle = '#3d2918'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; let size = 74; const font = () => { ctx.font = `500 ${size}px 'Alegreya Sans', sans-serif` }; font()
    const fit = 492 / ctx.measureText(text).width; if (fit < 1) { size *= fit; font() }
    ctx.fillText(text, 256, 60); texture.needsUpdate = true; redraw()
  }
  write(); void document.fonts?.load("500 74px 'Alegreya Sans'").then(write, () => {})
  return texture
}
const communityViews: readonly Outlook[] = [], communityShafts: readonly Shaft[] = [{ from: [.22, 2.08, 5.0], along: [.66, 0, 0], drop: [.52, -2.0, -2.05], strength: .15 }, { from: [2.62, 2.08, 5.0], along: [.66, 0, 0], drop: [.52, -2.0, -2.05], strength: .13 }]
const communitySize = [4.8, 2.3, 2.4] as const, communityMiddle = [1.2, 3.6] as const, communityParts = ['shell', 'furniture', 'details', 'leaf'] as const
/** The pinboard. The papers are part of the painted room; the photographs and their names lie on them here, so they stay sharp. */
function Community({ onNavigate, onGo, onMap: _onMap, onProject: _onProject, printing: _printing, sequence: _sequence, onPrinted: _onPrinted, ...shared }: Props) {
  const { invalidate } = useThree(), photos = useLoader(TextureLoader, pinboard.cards.map(c => `${base}media/world/${c.file}`)), hot = useRef<string | null>(null), { board, photo } = pinboard
  const cards = useMemo(() => {
    const g = new Group()
    pinboard.cards.forEach((c, i) => {
      const t = photos[i]; t.colorSpace = SRGBColorSpace; t.anisotropy = 8; const card = new Group(); card.position.set(board.x + c.x, board.y + c.y, 2.4545); card.rotation.z = c.turn * P / 180
      const picture = new Mesh(new PlaneGeometry(photo[0], photo[1]), new MeshBasicMaterial({ map: t, color: '#f6ead4' })); picture.position.y = photo[2]
      const words = new Mesh(new PlaneGeometry(.4, .0875), new MeshBasicMaterial({ map: caption(c.label, invalidate), transparent: true, depthWrite: false })); words.position.set(0, -.181, .0005)
      for (const m of [picture, words]) { m.raycast = () => {}; card.add(m) } g.add(card)
    })
    return g
  }, [photos, board, photo, invalidate])
  useEffect(() => () => cards.traverse(o => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshBasicMaterial).map?.dispose(); (o.material as MeshBasicMaterial).dispose() } }), [cards])
  useEffect(() => { const off = pinboard.cards.map((c, i) => ride(cards.children[i], 'community', c.id)); return () => off.forEach(f => f()) }, [cards])
  const up = useRef(pinboard.cards.map(() => 0)), plain = useMemo(() => new Color('#f6ead4'), []), lit = useMemo(() => new Color('#ffffff'), [])
  useFrame((_, delta) => pinboard.cards.forEach((c, i) => {
    const want = hot.current === c.id && house.now === 'community' ? 1 : 0, was = up.current[i]; if (was === want) return
    const next = shared.reducedMotion ? want : MathUtils.damp(was, want, 11, Math.min(delta, .05)), k = Math.abs(next - want) < .003 ? want : next, card = cards.children[i]; up.current[i] = k;
    ((card.children[0] as Mesh).material as MeshBasicMaterial).color.lerpColors(plain, lit, k); invalidate()
  }))
  const spot = { ...shared, place: 'community' as const }
  return <PaintedRoom name="community" glints={glints.community} parts={communityParts} compact={shared.compact} outlooks={communityViews} shafts={communityShafts} size={communitySize} middle={communityMiddle}>
    <primitive object={cards} />
    {pinboard.cards.map(c => <Spot key={c.id} id={c.id} {...spot} label={interactions[c.id as InteractionId].label} at={[board.x + c.x, board.y + c.y, 2.47]} box={[.46, .49, .05]} onPick={() => onNavigate(c.id as InteractionId)} onHover={on => { hot.current = on ? c.id : hot.current === c.id ? null : hot.current; invalidate() }} />)}
    <Spot {...spot} id="community" label="Clubs & events" at={[board.x, 2.46, 2.46]} box={[1.1, .24, .08]} onPick={() => onNavigate('community')} />
    <Spot {...spot} label="Back downstairs" at={[2.4, 1, 2.4]} box={[.8, 1.96, .14]} onPick={() => onGo('default')} />
    <Spot {...spot} label="Through to the art room" at={[-1.4, .95, 2.99]} box={[.14, 1.88, .76]} onPick={() => onGo('art')} />
    <Doorway room={null}><Suspense fallback={null}><Dustlings lives={communityFolk} light={communityLight} place="community" origin={origins.community} still={shared.reducedMotion} /></Suspense></Doorway>
  </PaintedRoom>
}

const noViews: readonly Outlook[] = [], roomParts = ['shell', 'furniture', 'details'] as const, artParts = [...roomParts, 'leaf'] as const
const sittingShafts: readonly Shaft[] = [{ from: [-4.2, 1.95, 3.68], along: [0, 0, .74], drop: [2.0, -2.1, .3], strength: .16 }, { from: [-4.2, 1.7, 3.8], along: [0, 0, .5], drop: [1.7, -1.9, .26], strength: .12 }], sittingSize = [2.2, 2.7, 3.8] as const, sittingMiddle = [-3.05, 4.7] as const
/** The library: two big books on the round table open her experience and her skills. */
function Sitting({ onNavigate, onGo, onMap: _onMap, onProject: _onProject, printing: _printing, sequence: _sequence, onPrinted: _onPrinted, ...shared }: Props) {
  const spot = { ...shared, place: 'sitting' as const }
  return <PaintedRoom name="sitting" glints={glints.sitting} parts={roomParts} compact={shared.compact} outlooks={noViews} shafts={sittingShafts} size={sittingSize} middle={sittingMiddle}>
    <Spot {...spot} id="archive" label="Experience" at={[-3.58, .52, 5.21]} box={[.3, .38, .16]} turn={46 * P / 180} onPick={() => onNavigate('archive')} />
    <Spot {...spot} id="archive-skills" label="Skills" at={[-3.35, .52, 4.97]} box={[.3, .38, .16]} turn={60 * P / 180} onPick={() => onNavigate('archive-skills')} />
    <Spot {...spot} label="Back to the living room" at={[-1.8, 1.0, 4.05]} box={[.2, 2.3, 1.3]} onPick={() => onGo('default')} />
    <Doorway room={null}><Suspense fallback={null}><Dustlings lives={sittingFolk} light={sittingLight} place="sitting" origin={origins.sitting} still={shared.reducedMotion} /></Suspense></Doorway>
  </PaintedRoom>
}
const artShafts: readonly Shaft[] = [{ from: [-3.4, 2.05, 6.6], along: [1.0, 0, 0], drop: [.45, -2.0, -2.2], strength: .16 }, { from: [-3.2, 1.8, 6.6], along: [.6, 0, 0], drop: [.4, -1.75, -1.9], strength: .12 }], artSize = [2.4, 2.6, 4] as const, artMiddle = [-2.9, 4.6] as const
/** The art room: the canvas on the easel opens her designs, the book on the drawers her stickers. */
function Art({ onNavigate, onGo, onMap: _onMap, onProject: _onProject, printing: _printing, sequence: _sequence, onPrinted: _onPrinted, ...shared }: Props) {
  const spot = { ...shared, place: 'art' as const }
  return <PaintedRoom name="art" glints={glints.art} parts={artParts} compact={shared.compact} outlooks={noViews} shafts={artShafts} size={artSize} middle={artMiddle}>
    <Spot {...spot} id="design" label="My designs" at={[-3.48, 1.1, 4.98]} box={[.98, .94, .16]} turn={152 * P / 180} onPick={() => onNavigate('design')} />
    <Spot {...spot} id="stickers" label="Sticker book" at={[-1.9, .82, 4.78]} box={[.42, .16, .62]} onPick={() => onNavigate('stickers')} />
    <Spot {...spot} label="Back to the leadership room" at={[-1.5, .95, 2.99]} box={[.14, 1.88, .76]} onPick={() => onGo('community')} />
    <Doorway room={null}><Suspense fallback={null}><Dustlings lives={artFolk} light={artLight} place="art" origin={origins.art} still={shared.reducedMotion} /></Suspense></Doorway>
  </PaintedRoom>
}

/** A painted glimpse of the study with boards before it, seen through its doorway until the room itself has arrived. */
function Glimpse() {
  const group = useRef<Group>(null), picture = useMemo(() => painted('through-study', { color: true }), [])
  useFrame(({ camera }) => { if (group.current) group.current.visible = !house.loaded.has('study') && camera.position.y > 2.3 && (camera.position.z < 2.45 ? guide.climb !== null && guide.between.includes('living') : house.doors[1] > .01) })
  return <group ref={group} visible={false}>
    <mesh position={[-1.6, 5, .8]} rotation-y={P / 2} raycast={() => {}}><planeGeometry args={[7.6, 4.28]} /><meshBasicMaterial map={picture} /></mesh>
    <mesh position={[.05, 2.985, .8]} rotation-x={-P / 2} raycast={() => {}}><planeGeometry args={[3.3, 7.6]} /><meshBasicMaterial color="#94602f" /></mesh>
    <mesh position={[.05, 4.7, 2.1]} rotation-y={P} raycast={() => {}}><planeGeometry args={[3.3, 3.5]} /><meshBasicMaterial color="#d8b77a" /></mesh>
  </group>
}

/** The library as it looks from the arch where one waits for it, standing just behind the arch until the room itself has arrived. */
function ArchGlimpse() {
  const pane = useRef<Mesh>(null), picture = useMemo(() => painted('through-library', { color: true }), []), far = 1.45, tall = 2 * far * Math.tan(39 * P / 180)
  useLayoutEffect(() => { const m = pane.current!, eye = new Vector3(-.6, 1.62, 4.05), way = new Vector3(-3.4, 1.05, 4.1).sub(eye).normalize(); m.position.copy(eye).addScaledVector(way, far); m.lookAt(eye) }, [far])
  useFrame(({ camera }) => { if (pane.current) pane.current.visible = !house.loaded.has('sitting') && house.now === 'living' && camera.position.y < 2.3 })
  return <mesh ref={pane} visible={false} raycast={() => {}}><planeGeometry args={[tall * .75, tall]} /><meshBasicMaterial map={picture} /></mesh>
}

/** Hands finished shapes to the graphics card a few at a time, out of sight, so nothing is met for the first time in the middle of the walk. */
const easel = { stage: new Scene(), target: new WebGLRenderTarget(8, 8), queue: [] as { o: Object3D; asked: number }[], known: Object.assign(new WeakSet<Object3D>(), { size: 0 }), frame: 0 }
easel.stage.matrixWorldAutoUpdate = false
function prepare(roots: readonly (Object3D | null | undefined)[]) { for (const root of roots) root?.traverse(o => { if (((o as Mesh).isMesh || (o as Mesh & { isPoints?: boolean }).isPoints) && !easel.known.has(o)) { easel.known.add(o); easel.known.size++; easel.queue.push({ o, asked: 0 }) } }) }
/** Shaders are asked for first and left to compile beside the page; the shape itself follows some frames later, one at a time. */
/** Whether every shape so far has been handed over. */
export const allPrepared = () => easel.known.size > 0 && !easel.queue.length
function prepareNext(gl: WebGLRenderer, camera: Camera, scene: Scene) {
  if (!easel.queue.length) return false
  const now = ++easel.frame, before = gl.getRenderTarget(), next = easel.queue.find(q => !q.asked), first = easel.queue[0]; gl.setRenderTarget(easel.target)
  if (next) { next.asked = now; const kids = next.o.children; next.o.children = []; gl.compile(next.o, camera, scene); next.o.children = kids }
  if (first.asked && now - first.asked > (opened.now ? 24 : 40)) {
    easel.queue.shift(); const { o } = first, kids = o.children, culled = o.frustumCulled, seen = o.visible
    o.frustumCulled = false; o.visible = true; o.updateWorldMatrix(true, false); o.children = []; easel.stage.children = [o]; gl.render(easel.stage, camera); easel.stage.children = []; o.children = kids; o.frustumCulled = culled; o.visible = seen
  }
  gl.setRenderTarget(before); return true
}

const all = ['living', 'sitting', 'study', 'community', 'art'] as const satisfies readonly Painted[]
/** A room whose files will not load closes its own door and leaves the rest of the house standing. */
class Doorway extends Component<{ room: Painted | null; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { if (this.props.room) shut(this.props.room) }
  render() { return this.state.failed ? null : this.props.children }
}

/** The rooms. Their files are all here before the door opens; each is put together when it is first wanted, drawn only while it can be seen, and let go of when the visitor is far from it. */
export default function Rooms(props: Props) {
  const [wanted, setWanted] = useState(() => new Set(house.wanted)), groups = useRef<Partial<Record<Painted, Group | null>>>({}), folk = useRef<Group>(null), { scene, camera, gl } = useThree()
  const hold = useMemo(() => Object.fromEntries(all.map(r => [r, (g: Group | null) => { groups.current[r] = g }])) as Record<Painted, (g: Group | null) => void>, [])
  useEffect(() => onHouse(() => setWanted(new Set(house.wanted))), [])
  useEffect(() => { // the rooms next door are put together quietly, one after another, once the visitor has settled; rooms that are no longer near are let go
    const thrifty = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData, order: readonly Painted[] = ['sitting', 'study', 'community', 'art']
    let timer = 0
    const plan = () => {
      clearTimeout(timer); if (house.now === 'garden' && !house.loaded.has('living') || house.now === 'room') return
      timer = window.setTimeout(() => {
        if (guide.climb !== null || guide.walk !== null && house.now === 'living') { plan(); return }
        if (house.now === 'garden') return
        const near = next[house.now as Exclude<Place, 'room'>]; for (const r of order) if (r !== house.now && !near.includes(r) && !(r === 'study' && house.now === 'art')) release(r) // from the art room the study is still seen across the hall on the way back
        if (thrifty || [...house.wanted].some(r => !house.loaded.has(r))) return
        const wish = order.find(r => near.includes(r) && !house.wanted.has(r)); if (wish) want(wish)
      }, 1200)
    }
    const off = onHouse(plan); plan(); return () => { off(); clearTimeout(timer) }
  }, [])
  useEffect(() => {
    const ray = new Raycaster(), test = (x: number, y: number) => { const r = gl.domElement.getBoundingClientRect(); ray.setFromCamera(new Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), camera); const root = groups.current[house.now as Painted]; return Boolean(root && ray.intersectObject(root, true).some(h => h.object.userData.spot === house.now)) }
    for (const r of all) probes[r] = test
    return () => { for (const r of all) delete probes[r] }
  }, [camera, gl])
  const below = useRef<Object3D[]>([]), { invalidate } = useThree(), told = useRef(0)
  useFrame(({ clock }, delta) => {
    if (house.loaded.size !== told.current && house.loaded.has('living')) { told.current = house.loaded.size; prepare([groups.current.living, folk.current, scene.getObjectByName('Cottage'), scene.getObjectByName('Cottage door'), scene.getObjectByName('Burrow'), scene.getObjectByName('Bunny'), scene.getObjectByName('Painted world'), ...all.slice(1).map(r => groups.current[r])]) }
    const climbing = guide.climb !== null, walking = guide.walk !== null && guide.walk > 0 && guide.walk < 1 || climbing; if (!walking) for (let i = opened.now ? 1 : 12; i > 0 && prepareNext(gl, camera, scene); i--) invalidate() // several at a time behind the loading screen
    const ajar = house.red * 2.15; if (Math.abs(house.doors[2] - ajar) > .001) { house.doors[2] = props.reducedMotion ? ajar : MathUtils.damp(house.doors[2], ajar, 4.2, Math.min(delta, .05)); invalidate() } else house.doors[2] = ajar
    for (const r of all) if (house.loaded.has(r) && stir(r, clock.elapsedTime, delta, props.reducedMotion, props.printing ? 'printer' : undefined)) invalidate()
    // The library and the living room see each other through the arch. From the rooms upstairs only the stairs and the hall can be seen; from the living room those rooms are out of sight until you are most of the way up.
    const { now } = house, ways = climbing ? guide.between : [now], on = (r: Painted) => ways.includes(r) || now === r, done = (r: Painted) => house.loaded.has(r), // a half-poured painting is never shown
       high = camera.position.y > 2.3, g = groups.current
    const lit = on('living') || on('sitting') || (now === 'garden' && door.open > .015), above = !lit && (on('study') || on('community'))
    if (g.living) { g.living.visible = (lit || above) && done('living'); if (!below.current.length) g.living.traverse(o => { if ((o as Mesh).isMesh && /furniture|things|door/i.test(o.name)) below.current.push(o) }) }
    for (const o of below.current) if (above) o.visible = false; else if (!/door/i.test(o.name)) o.visible = true
    if (folk.current) folk.current.visible = lit || climbing && Boolean(guide.way.hall)
    if (g.sitting) g.sitting.visible = done('sitting') && (on('sitting') || on('living') && !high)
    if (g.study) { // its open doorway is passed on the way to the community room, and seen from in there while the green door stands open; then the dark sheet behind its walls, which would cover the pinboard, is taken away
      const across = camera.position.z >= 2.45, back = g.study.getObjectByName('Backing'); if (back) back.visible = !across
      g.study.visible = done('study') && high && (across ? on('community') && house.doors[1] > .01 : on('study') || climbing && on('living'))
    }
    if (g.community) g.community.visible = done('community') && on('community') && high
    if (g.art) g.art.visible = done('art') && on('art')
    if (now === 'garden' && guide.walk === 0 && door.wanted === 0 && door.open < .02) guide.walk = null // the door has closed behind the guide
  }, -1)
  return <>
    <group ref={hold.living}><Suspense fallback={null}><Living {...props} /></Suspense></group>
    <group ref={folk} position={origins.living as [number, number, number]}><Doorway room={null}><Suspense fallback={null}><Dustlings lives={livingFolk} light={livingLight} place="living" origin={origins.living} still={props.reducedMotion} /></Suspense></Doorway></group>
    <group ref={hold.sitting}>{wanted.has('sitting') && <Doorway room="sitting"><Suspense fallback={null}><Sitting {...props} /></Suspense></Doorway>}</group>
    <group ref={hold.study}>{wanted.has('study') && <Doorway room="study"><Suspense fallback={null}><Study {...props} /></Suspense></Doorway>}</group>
    <group ref={hold.community}>{wanted.has('community') && <Doorway room="community"><Suspense fallback={null}><Community {...props} /></Suspense></Doorway>}</group>
    <group ref={hold.art}>{wanted.has('art') && <Doorway room="art"><Suspense fallback={null}><Art {...props} /></Suspense></Doorway>}</group>
    <Glimpse /><ArchGlimpse />
  </>
}
