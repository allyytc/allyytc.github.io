import { createCabinForest } from './CabinForest'
import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { ContactShadows, SoftShadows, useCursor, useProgress } from '@react-three/drei'
import { AgXToneMapping, CircleGeometry, Color, Mesh, MeshBasicMaterial, PCFSoftShadowMap, Raycaster, Vector2, Vector3, PointLight } from 'three'
import type { Object3D } from 'three'
import type { Panel } from '../components/PortfolioDialog'
import { sceneConfig } from './sceneConfig'
import { usePrinterPaper } from './usePrinterPaper'
import StudioCamera from './StudioCamera'
import Pets from './Pets'
import { relocateMonstera } from './monstera'
import { paintEaselArtwork } from './easelPainting'
import { createLogWalls } from './logWalls'
import { applyLoftDim } from './loftDim'
import { applyFurnitureGreen } from './furnitureGreen'
import { setClockTime, setupWallClock } from './wallClock'
import type { ClockHands } from './wallClock'
import { applyCommunityCards } from './communityCards'
import { createForestFloorDetail } from './forestFloor'
import { applyLayout, buildPivots, isObjectHidden, savedLayout } from './layout/apply'
import { addDeskLampLight, addWindowSpill, addFlameGlow, addGlowPools, arrangeWorld, createSignpost, porchLightPosition } from './worldLayout'
import { addContactShadows } from './contactShadows'
import { attachHitTargets } from './hitTargets'
import type { CameraViewName } from './cameraViews'
import { interactions, interactionForObject } from './interactions'
import type { CameraCommand, InteractionId, NavigationRequest } from './interactions'
import type { RefObject } from 'react'
import { configureStudioLoader, GLTFLoader, studioModelUrl, compactStudioModelUrl, cabinWorldUrl, cabinTreesUrl } from './modelLoader'

// Local correction for the bright baked bedding/window corner; preserve the room's lighting.
const loftSurfaceBrightness: Readonly<Record<string, number>> = {
  LoftBed: .65,
  WindowWall: .7,
  WindowLedge: .72,
  LoftRails: .85,
}

interface StudioProps {
  onNavigate: (id: InteractionId, view?: CameraViewName) => void
  request: NavigationRequest
  command: CameraCommand
  onSettled: (serial: number) => void
  onReset: () => void
  touchEnabled: boolean
  ready: boolean
  onReady: () => void
  onUnavailable?: () => void
  onPrinted: () => void
  panel: Panel
  paperOut: boolean
  reducedMotion: boolean
  lightRendering?: boolean
}
type Hotspot = InteractionId | null
interface Tooltip { x: number; y: number; label: string }

declare global {
  interface Window {
    __studioScene?: { version: string; targets: string[] }
    __studioPick?: (x: number, y: number) => string[]
    __studioMetrics?: { calls: number; triangles: number; peakCalls: number; peakTriangles: number; textures: number; geometries: number; activeFrameMs: number; frames: number; paperProgress: number }
  }
}

// DEV-ONLY editor modules: not referenced (and therefore not bundled) in production builds.
const EditorScene = import.meta.env.DEV ? lazy(() => import('./editor/EditorScene')) : null
const EditorPanel = import.meta.env.DEV ? lazy(() => import('./editor/EditorPanel')) : null
// Screen effects load separately and never download with Lighter 3D rendering.
const StudioEffects = lazy(() => import('./StudioEffects'))

function Loading() {
  const { progress, active } = useProgress()
  return active ? <div className="scene-loading" role="status">Opening the studio · {Math.round(progress)}%</div> : null
}

function Desk(props: StudioProps & { modelUrl: string; onTooltip: (tooltip: Tooltip | null) => void; probe: RefObject<((x: number, y: number) => boolean) | null> }) {
  const [{scene}, {scene:world}, {scene:trees}] = useLoader(GLTFLoader, [props.modelUrl,cabinWorldUrl,cabinTreesUrl], configureStudioLoader)
  const { invalidate: invalidateCards } = useThree()
  const model = useMemo(() => {
    const loadedTextures=new Set<string>()
    scene.traverse(object=>{if(object instanceof Mesh)for(const material of Array.isArray(object.material)?object.material:[object.material])if('map'in material&&material.map&&material.map.image?.width>0)loadedTextures.add(material.map.name)})
    if(!['loft7d-static-baked','loft7d-soft-color'].every(name=>loadedTextures.has(name)))throw new Error('Required studio texture could not load')
    const copy = scene.clone(true)
    // Retired floor-level About plaque: remove its geometry before pivots and hit targets exist.
    const retiredPlaques: Object3D[] = []
    copy.traverse(o => { if (o.userData.stable_id === 'AboutBook') retiredPlaques.push(o) })
    retiredPlaques.forEach(o => o.removeFromParent())
    copy.traverse(o=>{if(['ProjectsSign','AboutSign','CommunitySign','ContactSign'].includes(String(o.userData.stable_id)))o.visible=false})
    relocateMonstera(copy)
    const worldCopy = world.clone(true)
    arrangeWorld(worldCopy)
    copy.add(worldCopy)
    copy.add(createSignpost())
    applyCommunityCards(copy, () => invalidateCards())
    copy.add(createCabinForest(trees,window.innerWidth<=600))
    // The small plot of land continues as forest floor all the way to the horizon (same material, so lighting matches).
    let groundMaterial: Mesh['material'] | undefined
    copy.traverse(o => { if (!groundMaterial && o instanceof Mesh && o.userData.stable_id === undefined && o.parent?.userData.stable_id === 'ForestGround') groundMaterial = o.material })
    copy.traverse(o => { if (!groundMaterial && o.userData.stable_id === 'ForestGround' && o instanceof Mesh) groundMaterial = o.material })
    if (groundMaterial) {
      const floor = new Mesh(new CircleGeometry(90, 56), Array.isArray(groundMaterial) ? groundMaterial[0] : groundMaterial)
      floor.name = 'Distant forest floor'; floor.rotation.x = -Math.PI / 2; floor.position.y = -.375; floor.raycast = () => {}; floor.receiveShadow = false
      copy.add(floor)
    }
    copy.add(createForestFloorDetail())
    // Midnight Spruce palette: pull the baked pastel upholstery toward moss/sage.
    copy.traverse(o => { if (o.userData.stable_id === 'SoftFurnishings') o.traverse(m => { if (m instanceof Mesh) for (const mat of Array.isArray(m.material) ? m.material : [m.material]) if ('color' in mat && mat.color instanceof Color) mat.color.set('#a9cf93') }) })
    copy.traverse(child => {
      if ('isMesh' in child) {
        // Static geometry contains Blender direct + indirect illumination.
        // Only the PBR interaction targets participate in realtime lighting.
        const baked = child instanceof Mesh && (Array.isArray(child.material) ? child.material : [child.material]).every(m => m instanceof MeshBasicMaterial)
        if (child instanceof Mesh) {
          child.material = Array.isArray(child.material) ? child.material.map(m => m.clone()) : child.material.clone()
        }
        if(child instanceof Mesh && baked)for(const m of Array.isArray(child.material)?child.material:[child.material])if(m instanceof MeshBasicMaterial)m.color.setRGB(.7,.57,.42) // sunset hour: baked daylight warmed toward golden light
        const brightness = loftSurfaceBrightness[String(child.userData.stable_id)]
        if (child instanceof Mesh && brightness !== undefined) {
          for (const material of Array.isArray(child.material) ? child.material : [child.material]) {
            if ('color' in material && material.color instanceof Color) material.color.multiplyScalar(brightness)
          }
        }
        child.castShadow = !baked && !('isInstancedMesh' in child)
        child.receiveShadow = !baked
      }
    })
    applyFurnitureGreen(copy)
    removeStickerBookBadge(copy)
    setupWallClock(copy)
    applyLoftDim(copy) // after the recolour: it chains onto that shader hook
    copy.add(createLogWalls()) // added after material cloning: the logs keep their own lit materials
    // The left plaster shell is thinner than a log; its sage faces showed between the courses, so the logs stand alone there.
    const leftShell = copy.getObjectByName('LeftReturnWall001'); if (leftShell) leftShell.visible = false
    addWindowSpill(copy)
    if (import.meta.env.DEV) {
      const targets: string[] = []
      copy.traverse(o => { if (o.userData.stable_id) targets.push(String(o.userData.stable_id)) })
      window.__studioScene = { version: sceneConfig.version, targets }
    }
    return copy
  }, [scene,world,trees])
  const { invalidate: redraw } = useThree()
  // Independently movable units (layout.json offsets are applied here, in production too).
  const pivots = useMemo(() => { const built = buildPivots(model); attachHitTargets(model, built); addGlowPools(built); addFlameGlow(built); addDeskLampLight(built); addContactShadows(built); applyLayout(built, savedLayout); return built }, [model])
  const [editing, setEditing] = useState(false)
  const editor = useRef<typeof import('./editor/store') | null>(null)
  useEffect(() => {
    if (!import.meta.env.DEV) return
    let off = () => {}
    void import('./editor/store').then(module => {
      editor.current = module; module.store.register(pivots, () => redraw())
      const update = () => setEditing(module.getState().active)
      off = module.subscribe(update); update()
    })
    return () => off()
  }, [pivots, redraw])
  useEffect(() => {
    // The exported GLB drops the canvas image; the easel shows an original procedurally painted landscape (owner request: artwork, not the flyer).
    const texture = paintEaselArtwork()
    let matched = 0
    model.traverse(o => { if (o instanceof Mesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m.name === 'Midnight owner art paper' && 'map' in m) { matched++; (m as MeshBasicMaterial).map = texture; (m as MeshBasicMaterial).color.set('#ffffff'); m.needsUpdate = true } })
    if (matched) redraw()
    return () => texture.dispose()
  }, [model, redraw])
  useEffect(() => { props.onReady() }, [props.onReady])
  const [hovered, setHovered] = useState<Hotspot>(null)
  useCursor(Boolean(hovered), 'pointer', 'auto')
  const { invalidate, gl, camera, size } = useThree()
  useEffect(() => { // DEV hook: world point -> CSS pixels, used to plan scenery against the real camera framing
    if (!import.meta.env.DEV) return
    ;(window as unknown as Record<string, unknown>).__studioProject = (x: number, y: number, z: number) => { const v = new Vector3(x, y, z).project(camera); return { x: (v.x + 1) / 2 * size.width, y: (1 - v.y) / 2 * size.height } }
  }, [camera, size.width, size.height])
  useEffect(() => {
    const anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy())
    model.traverse(o => {
      if (!(o instanceof Mesh)) return
      for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
        if ('map' in material && material.map && material.map.anisotropy !== anisotropy) {
          material.map.anisotropy = anisotropy
          material.map.needsUpdate = true
        }
      }
    })
    invalidate()
  }, [model, gl, invalidate])
  useEffect(() => {
    if (!import.meta.env.DEV) return
    window.__studioPick = (x, y) => {
      const ray = new Raycaster()
      ray.setFromCamera(new Vector2(x, y), camera)
      return ray.intersectObject(model, true).slice(0, 6).map(hit => `${hit.object.name}:${interactionForObject(hit.object) ?? 'fixed'}`)
    }
    return () => { delete window.__studioPick }
  }, [camera, model])
  useEffect(() => {
    props.probe.current = (x, y) => {
      const rect = gl.domElement.getBoundingClientRect()
      const ray = new Raycaster()
      ray.setFromCamera(new Vector2((x - rect.left) / rect.width * 2 - 1, -(y - rect.top) / rect.height * 2 + 1), camera)
      return Boolean(interactionForObject(ray.intersectObject(model, true)[0]?.object ?? model))
    }
    return () => { props.probe.current = null }
  }, [model, camera, gl, props.probe])
  useEffect(() => {
    const originals: { color: Color; saved: Color }[] = []
    model.traverse(o => {
      if (!(o instanceof Mesh) || !hovered || interactionForObject(o) !== hovered) return
      for (const mat of Array.isArray(o.material) ? o.material : [o.material]) if ('color' in mat && mat.color instanceof Color) {
        originals.push({ color: mat.color, saved: mat.color.clone() }); mat.color.multiplyScalar(1.15)
      }
    })
    invalidate()
    return () => { originals.forEach(({ color, saved }) => color.copy(saved)); invalidate() }
  }, [model, hovered, invalidate])
  // Click-target boxes stay invisible: the owner removed the tinted hover/click box (2026-12-19); the hovered object brightens and lifts instead.
  useEffect(() => { setHovered(null); props.onTooltip(null) }, [props.request.serial, props.panel, props.onTooltip])
  // Hover pop: the hovered piece lifts and swells slightly on a springy curve, then settles back when the pointer leaves.
  const hoverTargets = useMemo(() => {
    const found = new Set<Object3D>()
    if (hovered) model.traverse(o => { if (o.userData.hit && o.userData.interactionId === hovered && o.parent?.userData.editId) found.add(o.parent) })
    return found
  }, [model, hovered])
  const hoverAnim = useRef(new Map<Object3D, { amount: number; velocity: number; scale: number; y: number }>())
  useFrame((_, rawDelta) => {
    const anim = hoverAnim.current, delta = Math.min(rawDelta, 1 / 30)
    if (editing || props.reducedMotion) { anim.forEach((s, pivot) => { pivot.scale.setScalar(s.scale); pivot.position.y = s.y }); anim.clear(); return }
    hoverTargets.forEach(pivot => { if (!anim.has(pivot)) anim.set(pivot, { amount: 0, velocity: 0, scale: pivot.scale.x, y: pivot.position.y }) })
    let moving = false
    anim.forEach((s, pivot) => {
      const goal = hoverTargets.has(pivot) ? 1 : 0
      s.velocity += (goal - s.amount) * 260 * delta; s.velocity *= Math.exp(-17 * delta); s.amount += s.velocity * delta
      if (Math.abs(goal - s.amount) < .001 && Math.abs(s.velocity) < .01) { s.amount = goal; s.velocity = 0 }
      pivot.scale.setScalar(s.scale * (1 + .05 * s.amount)); pivot.position.y = s.y + .045 * s.amount
      if (goal === 0 && s.amount === 0) anim.delete(pivot); else if (s.amount !== goal) moving = true
    })
    if (moving) invalidate()
  })
  const amount = usePrinterPaper(model, props.paperOut, props.reducedMotion, props.request.serial, props.onPrinted)
  const samples = useRef({ count: 0, ms: 0 })
  const warmup = useRef(0)
  const peak = useRef({ calls: 0, triangles: 0 })
  // DEV metrics: the effect composer renders several passes per frame (the last is a 1-triangle screen quad), so render
  // stats accumulate over the whole frame and are reset here after reading, instead of after every render call.
  useEffect(() => { if (!import.meta.env.DEV) return; gl.info.autoReset = false; return () => { gl.info.autoReset = true } }, [gl])
  useFrame((_, delta) => {
    if (warmup.current++ < 3) invalidate()
    if (import.meta.env.DEV) {
      peak.current.calls = Math.max(peak.current.calls, gl.info.render.calls)
      peak.current.triangles = Math.max(peak.current.triangles, gl.info.render.triangles)
      if (delta < .1 && delta > 0) {
        samples.current.count++
        samples.current.ms += delta * 1000
      }
      window.__studioMetrics = { calls: gl.info.render.calls, triangles: gl.info.render.triangles,
        peakCalls: peak.current.calls, peakTriangles: peak.current.triangles,
        textures: gl.info.memory.textures, geometries: gl.info.memory.geometries,
        activeFrameMs: samples.current.count ? samples.current.ms / samples.current.count : 0, frames: samples.current.count, paperProgress: amount.current }
      gl.info.reset() // this callback runs before the frame renders: the read above is the previous frame's total
    }
  })

  const activate = (event: ThreeEvent<MouseEvent>) => {
    if (isObjectHidden(event.object)) return
    if (editing) {
      event.stopPropagation()
      let node: Object3D | null = event.object; let id: string | null = null
      while (node && !id) { id = (node.userData.editId as string | undefined) ?? null; node = node.parent }
      editor.current?.store.select(id)
      if (!id) editor.current?.store.message('That part is locked architecture (baked into the model). See the editor guide.')
      return
    }
    const target = interactionForObject(event.object)
    if (!target || event.delta > 6) return
    event.stopPropagation()
    setHovered(null)
    props.onTooltip(null)
    let objectView: CameraViewName | undefined
    for (let node: Object3D | null = event.object; node && !objectView; node = node.parent) objectView = interactions[target].viewByObject?.[String(node.userData.objectId ?? node.userData.stable_id ?? '')]
    props.onNavigate(target, objectView)
  }
  const over = (event: ThreeEvent<PointerEvent>) => {
    if (isObjectHidden(event.object)) return
    event.stopPropagation()
    if (editing) { setHovered(null); props.onTooltip(null); return }
    const target = interactionForObject(event.object)
    setHovered(target)
    if (!target) { props.onTooltip(null); return }
    const anchor = event.point.clone()
    anchor.y += .2
    anchor.project(camera)
    props.onTooltip({ x: Math.max(Math.min(145, size.width / 2), Math.min(size.width - Math.min(145, size.width / 2), (anchor.x + 1) * size.width / 2)), y: Math.max(50, Math.min(size.height - 22, (1 - anchor.y) * size.height / 2)), label: hoverLabelFor(event.object) ?? interactions[target].label })
  }
  const hoverLabelFor = (object: Object3D) => { for (let node: Object3D | null = object; node; node = node.parent) if (typeof node.userData.hoverLabel === 'string') return node.userData.hoverLabel; return undefined }
  const out = () => { setHovered(null); props.onTooltip(null) }
  return <group onClick={activate} onPointerOver={over} onPointerMove={over} onPointerOut={out}>
    <primitive object={model} />
</group>
}

/** The baked sticker-book cover carries a small raised badge (its own quad, the mesh's highest faces) whose atlas texels are
 * too low-res to read, over cover texels that hold a baked dark square. Press the badge flush into the cover and give it the
 * leather texels from a neighbouring patch of the same cover, so only the brown leather and the STICKERS lettering remain. */
function removeStickerBookBadge(root: Object3D) {
  root.traverse(o => {
    if (!(o instanceof Mesh) || o.userData.stable_id !== 'StickerBook' || o.userData.badgeRemoved) return
    const index = o.geometry.index, position = o.geometry.attributes.position, uv = o.geometry.attributes.uv
    if (!index || !uv) return
    let top = -Infinity
    for (let i = 0; i < position.count; i++) top = Math.max(top, position.getY(i))
    const badge = new Set<number>(), faces: { ids: number[]; y: number; area: number }[] = []
    const a = new Vector3(), b = new Vector3(), c = new Vector3()
    for (let t = 0; t < index.count; t += 3) {
      const ids = [index.getX(t), index.getX(t + 1), index.getX(t + 2)]
      if (ids.every(i => position.getY(i) > top - 1e-3)) { ids.forEach(i => badge.add(i)); continue }
      a.fromBufferAttribute(position, ids[0]); b.fromBufferAttribute(position, ids[1]).sub(a); c.fromBufferAttribute(position, ids[2]).sub(a)
      const normal = b.clone().cross(c), area = normal.length() / 2
      if (area > 0 && normal.y / (area * 2) > .9) faces.push({ ids, y: a.y, area })
    }
    if (!badge.size || badge.size > 24 || !faces.length) return // only a small cap of vertices
    const cover = faces.reduce((best, face) => face.area > best.area ? face : best) // the cover's own large top face
    const coverFaces = faces.filter(face => Math.abs(face.y - cover.y) < 1e-3)
    // Barycentric UV of the cover at (x, z); null outside the cover's top faces.
    const sample = (x: number, z: number) => {
      for (const { ids } of coverFaces) {
        const [p0, p1, p2] = ids.map(i => [position.getX(i), position.getZ(i)])
        const d = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1])
        const w0 = ((p1[1] - p2[1]) * (x - p2[0]) + (p2[0] - p1[0]) * (z - p2[1])) / d, w1 = ((p2[1] - p0[1]) * (x - p2[0]) + (p0[0] - p2[0]) * (z - p2[1])) / d, w2 = 1 - w0 - w1
        if (w0 >= -1e-4 && w1 >= -1e-4 && w2 >= -1e-4) return [0, 1].map(k => w0 * uv.getComponent(ids[0], k) + w1 * uv.getComponent(ids[1], k) + w2 * uv.getComponent(ids[2], k))
      }
      return null
    }
    const vertices = [...badge]
    const cx = vertices.reduce((sum, i) => sum + position.getX(i), 0) / vertices.length, cz = vertices.reduce((sum, i) => sum + position.getZ(i), 0) / vertices.length
    // Grow the patch a little so it also hides the baked halo around the badge; prefer the plain leather beside it, away from the lettering.
    const grown = vertices.map(i => [cx + (position.getX(i) - cx) * 1.3, cz + (position.getZ(i) - cz) * 1.3])
    for (const [dx, dz] of [[.1, 0], [-.1, 0], [0, -.1], [0, .1]]) {
      const flat = sample(cx + dx, cz + dz) // one plain leather texel just beside the badge: no baked edges inside the patch
      if (!flat) continue
      const uvs = grown.map(() => flat)
      vertices.forEach((i, k) => { uv.setXY(i, uvs[k]![0], uvs[k]![1]); position.setXYZ(i, grown[k][0], cover.y + 2e-4, grown[k][1]) })
      uv.needsUpdate = true; position.needsUpdate = true; o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere()
      o.userData.badgeRemoved = true
      return
    }
  })
}

/** Keeps the wall clock on local time: one update per second, aligned to the second boundary (frameloop is on demand). */
function WallClockTicker() {
  const {scene,invalidate}=useThree()
  useEffect(()=>{
    let timer=0
    const tick=()=>{
      let hands: ClockHands|undefined
      scene.traverse(o=>{if(!hands&&o.userData.liveHands)hands=o.userData.liveHands as ClockHands})
      if(hands){setClockTime(hands,new Date());if(!document.hidden)invalidate()}
      timer=window.setTimeout(tick,1000-new Date().getMilliseconds()+5)
    }
    tick()
    return()=>clearTimeout(timer)
  },[scene,invalidate])
  return null
}

function HearthLight({reducedMotion,low,blocked}:{reducedMotion:boolean;low:boolean;blocked:boolean}) {
  const light=useRef<PointLight>(null)
  const flame=useRef<Object3D|null>(null)
  const glows=useRef<Object3D[]>([])
  const {invalidate,scene}=useThree()
  useEffect(()=>{if(reducedMotion||low||blocked)return;const timer=window.setInterval(()=>{if(!document.hidden)invalidate()},33);return()=>clearInterval(timer)},[reducedMotion,low,blocked,invalidate])
  useFrame(({clock})=>{
    const t=clock.elapsedTime,calm=low||reducedMotion
    if(!light.current)light.current=scene.getObjectByName('light:hearth') as PointLight | undefined ?? null
    if(light.current)light.current.intensity=calm?2.2:2.2+Math.sin(t*3.7)*.16+Math.sin(t*7.3)*.07
    if(!flame.current)scene.traverse(o=>{if(!flame.current&&o.userData.stable_id==='FireEmbers')flame.current=o})
    if(flame.current)flame.current.scale.y=calm?1:1+Math.sin(t*8.1)*.035+Math.sin(t*13.7)*.02
    if(!glows.current.length)glows.current=[scene.getObjectByName('glow:flame'),scene.getObjectByName('glow:fireplace')].filter((o):o is Object3D=>Boolean(o))
    const pulse=calm?1:1+Math.sin(t*6.3)*.09+Math.sin(t*11.9)*.05
    glows.current.forEach(g=>{const m=(g as Mesh).material as MeshBasicMaterial;m.opacity=(g.userData.baseOpacity as number)*pulse;g.scale.setScalar(calm?1:1+(pulse-1)*.6)})
  })
  return null
}

function ContextHealth({ onLost }: { onLost: () => void }) {
  const { gl } = useThree()
  useEffect(()=>{const canvas=gl.domElement;const lost=(event:Event)=>{event.preventDefault();onLost()};canvas.addEventListener('webglcontextlost',lost);return()=>canvas.removeEventListener('webglcontextlost',lost)},[gl,onLost])
  return null
}
const StudioCanvas = memo(function StudioCanvas(props: StudioProps & { modelUrl: string; compact: boolean; onTooltip: (value: Tooltip | null) => void; onLost: () => void; probe: RefObject<((x:number,y:number)=>boolean)|null> }) {
  const low=Boolean(props.lightRendering)
  return <Canvas orthographic camera={{ position: [...sceneConfig.camera], zoom: 80, near: .1, far: 60 }} shadows dpr={[1, low?1:props.compact?1.25:1.5]} frameloop="demand"
    gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    onCreated={({ gl }) => { gl.toneMapping = AgXToneMapping; gl.toneMappingExposure = 1.15; gl.shadowMap.type = PCFSoftShadowMap }}
    fallback={<div className="scene-fallback">Use Studio Menu if 3D is unavailable.</div>}
    aria-label="A cutaway timber cabin in a spruce woodland, with an attached art porch, easel, fireplace reading nook, loft, workstation and archive, where a small white poodle wanders the floor and naps in a dog bed beside a sleeping grey-and-white cat. The monitor and wooden Projects sign open projects; the printer opens Resume. Equivalent destinations are available in Studio Menu.">
    <ContextHealth onLost={props.onLost} />
    {EditorScene && <Suspense fallback={null}><EditorScene /></Suspense>}
    <StudioCamera request={props.request} command={props.command} reducedMotion={props.reducedMotion} blocked={Boolean(props.panel)} touchEnabled={props.touchEnabled} ready={props.ready} onSettled={props.onSettled} onReset={props.onReset} probe={props.probe} />
    {!low && <SoftShadows size={30} samples={12} focus={.3} />}
    <fog attach="fog" args={['#5c3f55',18,66]} />
    <hemisphereLight args={['#a497d6', '#6e4a30', 1.3]} />
    <HearthLight reducedMotion={props.reducedMotion} low={low} blocked={Boolean(props.panel)} />
    <WallClockTicker />
    <pointLight position={porchLightPosition.toArray()} color="#ffb967" intensity={4.2} distance={5.5} decay={2} />
    <pointLight position={[-2,1.8,-1.6]} color="#ffd090" intensity={2.4} distance={3} decay={2} />
    <directionalLight position={[-8, 5.2, 4]} color="#ff9a48" intensity={5} castShadow shadow-mapSize={low?[1024,1024]:[2048,2048]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-near={.1} shadow-camera-far={25} shadow-bias={-.0002} shadow-normalBias={.025} shadow-radius={4} />
    <directionalLight position={[4, 5, -3]} color="#7a7fc4" intensity={1.05} />
    <directionalLight position={[0, 3, -3]} color="#ffc47e" intensity={.95} />
    <Suspense fallback={null}><Desk {...props} /></Suspense>
    <Pets reducedMotion={props.reducedMotion} blocked={Boolean(props.panel)} low={low} />
    {!low && <Suspense fallback={null}><StudioEffects compact={props.compact} /></Suspense>}
    <ContactShadows position={[0, -.34, 0]} opacity={.22} scale={19} blur={2.7} far={5} resolution={512} frames={1} color="#061c16" />
  </Canvas>
})
export default function Studio(props: StudioProps) {
  const [tooltip, setTooltip] = useState<Tooltip | null>(null)
  const [lost,setLost]=useState(false)
  const [compact]=useState(()=>window.innerWidth<=600)
  const probe = useRef<((x: number, y: number) => boolean) | null>(null)
  const onTooltip=useCallback((next:Tooltip|null)=>setTooltip(previous=>previous&&next&&previous.label===next.label&&Math.abs(previous.x-next.x)<2&&Math.abs(previous.y-next.y)<2?previous:next),[])
  const onLost=useCallback(()=>{setLost(true);props.onUnavailable?.()},[props.onUnavailable])
  if(lost)return <div className="scene-fallback" role="status"><strong>The studio paused because its graphics context was lost.</strong><p>All portfolio content is still available in Studio Menu.</p><button onClick={()=>setLost(false)}>Restart the studio</button></div>
  return <>{EditorPanel && <Suspense fallback={null}><EditorPanel /></Suspense>}<StudioCanvas {...props} compact={compact} modelUrl={compact?compactStudioModelUrl:studioModelUrl} probe={probe} onTooltip={onTooltip} onLost={onLost} /><Loading />{tooltip&&!props.panel&&<div className="hotspot-tooltip" style={{position:'absolute',left:tooltip.x,top:tooltip.y,transform:'translate(-50%, -100%)',pointerEvents:'none'}}><span>{tooltip.label} <i aria-hidden="true">↗</i></span></div>}</>
}
