import { AdditiveBlending, Box3, CanvasTexture, IcosahedronGeometry, Sprite, SpriteMaterial, Color, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, SRGBColorSpace, Shape, Vector3 } from 'three'
import type { Object3D } from 'three'
import { BufferAttribute } from 'three'
import type { ShaderMaterial } from 'three'
import { pivotBounds } from './layout/apply'
import { Builder } from '../cottage/build'
import { indoorPaint, outdoorPaint } from '../cottage/paint'
import { hex } from '../world/palette'

// Phase 7D layout. Coordinates are web/three space: x right, y up, z toward the viewer (Blender y = -z).
export const signpostPosition = [-1.55, -.36, 9.0] as const
const find = (root: Object3D, name: string) => { let hit: Object3D | undefined; root.traverse(o => { if (!hit && o.userData.stable_id === name) hit = o }); return hit }

/** Phase 7E: hearth, porch and roof are positioned in the Blender source. Only the retired directory meshes are hidden here. */
export function arrangeWorld(world: Object3D) {
  // Warm the hearth's stone a little so it sits with the timber.
  // Materials are shared with the cached GLTF, so clone before tinting; multiplying the shared colour compounded on every reload (stone turned white).
  world.traverse(o => {
    if (!(o instanceof Mesh)) return
    const tint = (m: typeof o.material) => { if (!Array.isArray(m) && m.name.includes('mortar shadow') && 'color' in m) { const copy = m.clone() as typeof m & { color: Color }; copy.color.set('#a58d6f'); return copy } if (!Array.isArray(m) && m.name.includes('7E warm stone') && 'color' in m) { const copy = m.clone() as typeof m & { color: Color }; copy.color.multiply(new Color(1.02, .9, .72)); return copy } return m }
    o.material = Array.isArray(o.material) ? o.material.map(tint) : tint(o.material)
  })
  for (const name of ['ProjectsSign', 'AboutSign', 'CommunitySign', 'ContactSign']) { const node = find(world, name); if (node) node.visible = false }
}

function labelTexture(text: string, width: number, height: number) {
  const canvas = document.createElement('canvas'); canvas.width = 768; canvas.height = Math.round(768 * height / width)
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; texture.anisotropy = 8
  const draw = () => {
    const ctx = canvas.getContext('2d'); if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'
    const font = (size: number) => { ctx.font = `700 ${size}px Cormorant, Georgia, serif` }
    let size = canvas.height * 1.02; font(size)
    const fit = canvas.width * .94 / ctx.measureText(text).width; if (fit < 1) { size *= fit; font(size) }
    const y = canvas.height / 2 + size * .27
    ctx.fillStyle = hex('woodShadow'); ctx.globalAlpha = .55; ctx.fillText(text, canvas.width / 2 + size * .014, y + size * .026); ctx.globalAlpha = 1
    ctx.fillStyle = hex('cream'); ctx.fillText(text, canvas.width / 2, y)
    texture.needsUpdate = true
  }
  draw(); void document.fonts?.load('700 40px Cormorant').then(draw).catch(() => {})
  return texture
}

/** A painted board: hand-cut outline, a pale line round the edge and its name in cream. Its own mesh is the click target. */
function board(text: string, width: number, height: number, direction: 1 | -1 | 0, id: string, paint: (edge: boolean) => ShaderMaterial) {
  const group = new Group(); group.userData.stable_id = id; group.userData.noHitBox = true
  const tip = direction ? height * .5 : 0, h = height / 2, w = width / 2, wob = (i: number) => Math.sin(i * 7.3 + text.length * 3.1) * height * .022
  const points = direction === 0 ? [[-w, -h + wob(1)], [0, -h + wob(2)], [w, -h + wob(3)], [w + wob(4), 0], [w, h + wob(5)], [0, h + wob(6)], [-w, h + wob(7)], [-w + wob(8), 0]]
    : [[-w * direction, -h + wob(1)], [0, -h + wob(2)], [w * direction, -h + wob(3)], [(w + tip) * direction, wob(4)], [w * direction, h + wob(5)], [0, h + wob(6)], [-w * direction, h + wob(7)], [-w * direction + direction * height * .1, 0]]
  if (direction === -1) points.reverse()
  const make = (grow: number, depth: number) => {
    const shape = new Shape(); points.forEach(([x, y], i) => { const X = x * (1 + grow / w), Y = y * (1 + grow / h); if (i) shape.lineTo(X, Y); else shape.moveTo(X, Y) }); shape.closePath()
    const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: false }), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getY(i) * .8 + text.length * .13, p.getX(i) * .45)
    g.setAttribute('aInfo', new BufferAttribute(new Float32Array(p.count * 2).map((_, i) => i % 2 ? 9 : 0), 2)); return g
  }
  const back = new Mesh(make(height * .05, .06), paint(true)), face = new Mesh(make(-height * .03, .07), paint(false)); group.add(back, face)
  const label = new Mesh(new PlaneGeometry(width * .92, height * .72), new MeshBasicMaterial({ map: labelTexture(text, width * .92, height * .72), transparent: true, depthWrite: false })); label.position.set(direction * tip * .3, 0, .074); group.add(label)
  return group
}
const signs = [['Ally Chen', 'AboutSign'], ['Projects', 'ProjectsSign'], ['Community', 'CommunitySign'], ['Resume', 'ResumeSign'], ['Contact', 'ContactSign']] as const

/** Finger-post beside the garden path: every destination, readable from the gate. */
export function createSignpost() {
  const root = new Group(); root.name = 'Front field signpost'
  const face = outdoorPaint('weathered'), edge = outdoorPaint('outerTimber'), b = new Builder(121)
  b.beam([0, -.2, 0], [.03, 2.62, 0], .13, .13, { rough: .02 }); b.beam([.03, 2.6, 0], [.03, 2.72, 0], .2, .2, { rough: .01 })
  const post = new Mesh(b.geometry(), outdoorPaint('outerTimber')); post.raycast = () => {}; root.add(post)
  signs.forEach(([text, id], i) => { const direction = i % 2 ? 1 : -1, first = i === 0, sign = board(text, first ? 1.42 : 1.14, first ? .42 : .33, direction, id, e => e ? edge : face); sign.position.set(direction * -.08, first ? 2.3 : 2.3 - .06 - i * .385, .07); sign.rotation.z = Math.sin(i * 5.1) * .035; root.add(sign) })
  root.rotation.y = .3; root.position.set(...signpostPosition)
  return root
}

/** The same five signs indoors, hung on cords from the edge of the loft. */
export function createHangingSigns() {
  const root = new Group(); root.name = 'Hanging signs'; const face = indoorPaint('green'), edge = indoorPaint('timber'), cords = new Builder(127), z = -.93
  const hang = (text: string, id: string, x: number, y: number, w: number, h: number, from: number) => { const sign = board(text, w, h, 0, id, e => e ? edge : face); sign.position.set(x, y, z); sign.rotation.z = Math.sin(x * 9) * .012; root.add(sign); for (const s of [-1, 1]) cords.beam([x + s * w * .36, y + h * .4, z + .03], [x + s * w * .36, from, z + .03], .014, .014, { rough: 0, ends: false }) }
  const tall = innerWidth < innerHeight // a phone sees less of the room's width, so its signs hang in a cluster within view
  hang(signs[0][0], signs[0][1], tall ? 1.86 : 2.42, 2.86, 1.2, .36, 3.16)
  signs.slice(1).forEach(([text, id], i) => tall ? hang(text, id, 1.55 + (i % 2) * .62, 2.14 - (i >> 1) * .3, .59, .25, i > 1 ? 2.04 : 2.36) : hang(text, id, 1.42 + i * .645, 2.12 - (i % 2) * .025, .6, .24, 2.36))
  const title = board('Community', 1.16, .32, 0, 'CommunitySign', e => e ? edge : face); title.position.set(-1.8, 2.87, -2.37); root.add(title) // over the board's old plaque
  const lines = new Mesh(cords.geometry(), indoorPaint('timber')); lines.raycast = () => {}; root.add(lines); return root
}

export function glowTexture() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d'); if (!ctx) return new CanvasTexture(canvas)
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,170,80,.95)'); g.addColorStop(.35, 'rgba(255,130,50,.45)'); g.addColorStop(1, 'rgba(255,110,40,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128)
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; return texture
}
const poolSpecs: { id: string; at: [number, number, number]; size: number; opacity: number; vertical?: boolean }[] = [
  { id: 'desk', at: [.55, .865, -.15], size: 1.2, opacity: .55 }, // lamp pool on the desktop (the desk lamp is on)
]
/** Firelight starts at the actual flames, behind the masonry face, and follows the fireplace's edit pivot. */
export function addFlameGlow(pivots: Map<string, { pivot: Object3D }>) {
  const item = pivots.get('fireplace'); if (!item || item.pivot.getObjectByName('glow:flame')) return
  item.pivot.updateMatrixWorld(true)
  let embers: Object3D | undefined
  item.pivot.traverse(o => { if (o.userData.stable_id === 'FireEmbers') embers = o })
  if (!embers) return
  const fire = new Box3().setFromObject(embers), centre = fire.getCenter(new Vector3())
  const local = (point: Vector3) => item.pivot.worldToLocal(point)
  const texture = glowTexture()
  const bloom = new Mesh(new PlaneGeometry(.86, .82), new MeshBasicMaterial({ map: texture, transparent: true, opacity: .68, blending: AdditiveBlending, depthWrite: false, depthTest: true, side: DoubleSide, toneMapped: false }))
  // Opening faces +X. Keep the glow just ahead of the flames but inside the stone arch.
  bloom.name = 'glow:flame'; bloom.position.copy(local(new Vector3(fire.max.x + .015, centre.y, centre.z))); bloom.rotation.y = Math.PI / 2
  bloom.renderOrder = 3; bloom.raycast = () => {}; bloom.userData.baseOpacity = .68; item.pivot.add(bloom)
  const spill = new Mesh(new PlaneGeometry(1.8, 1.15), new MeshBasicMaterial({ map: texture, transparent: true, opacity: .38, blending: AdditiveBlending, depthWrite: false, depthTest: true, toneMapped: false }))
  spill.name = 'glow:fireplace'; spill.position.copy(local(new Vector3(centre.x + .65, .035, centre.z))); spill.rotation.x = -Math.PI / 2
  spill.renderOrder = 2; spill.raycast = () => {}; spill.userData.baseOpacity = .38; item.pivot.add(spill)
  const light = new PointLight('#ff8238', 2.2, 4.2, 2)
  light.name = 'light:hearth'; light.position.copy(local(centre.clone())); item.pivot.add(light)
}
/** The desk lamp is switched on: a lit bulb, a soft halo, a warm wash on the wall behind it and a real light for the PBR props nearby. Follows the lamp's edit pivot. */
export function addDeskLampLight(pivots: Map<string, { pivot: Object3D }>) {
  const item = pivots.get('deskLamp'); if (!item || item.pivot.getObjectByName('glow:lampBulb')) return
  const lamp = pivotBounds(item.pivot, new Box3()); if (lamp.isEmpty()) return
  const centre = lamp.getCenter(new Vector3()), local = (x: number, y: number, z: number) => item.pivot.worldToLocal(new Vector3(x, y, z))
  const bulbAt = local(centre.x, lamp.max.y - .1, centre.z)
  const bulb = new Mesh(new IcosahedronGeometry(.026, 2), new MeshBasicMaterial({ color: '#fff3d6', toneMapped: false }))
  bulb.name = 'glow:lampBulb'; bulb.position.copy(bulbAt); bulb.raycast = () => {}; item.pivot.add(bulb)
  const texture = glowTexture()
  const halo = new Sprite(new SpriteMaterial({ map: texture, color: '#ffd9a0', transparent: true, opacity: .7, blending: AdditiveBlending, depthWrite: false, toneMapped: false }))
  halo.name = 'glow:lampHalo'; halo.position.copy(bulbAt); halo.scale.setScalar(.62); halo.renderOrder = 3; halo.raycast = () => {}; item.pivot.add(halo)
  const wash = new Mesh(new PlaneGeometry(1.6, 1.2), new MeshBasicMaterial({ map: texture, transparent: true, opacity: .45, blending: AdditiveBlending, depthWrite: false, toneMapped: false }))
  wash.name = 'glow:lampWall'; wash.position.copy(local(centre.x, lamp.max.y - .05, lamp.min.z - .05)); wash.renderOrder = 2; wash.raycast = () => {}; item.pivot.add(wash)
  const light = new PointLight('#ffcf8f', 1.8, 2.6, 2); light.name = 'light:deskLamp'; light.position.copy(bulbAt); item.pivot.add(light)
}
/** Warm light from inside the cabin falling on the ground outside the window wall, and porch lamp glass that actually glows (bloom picks it up). */
export function addWindowSpill(root: Object3D) {
  const spill = new Mesh(new PlaneGeometry(1.7, 3.8), new MeshBasicMaterial({ map: glowTexture(), color: '#ffb46a', transparent: true, opacity: .42, blending: AdditiveBlending, depthWrite: false, toneMapped: false }))
  spill.name = 'glow:windowSpill'; spill.rotation.x = -Math.PI / 2; spill.position.set(4.75, -.3, -1.0); spill.renderOrder = 2; spill.raycast = () => {}
  root.add(spill)
  root.traverse(o => {
    if (!(o instanceof Mesh)) return
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m.name === 'Midnight warm lamp glass' && m instanceof MeshStandardMaterial) { m.emissive.set('#ffb35c'); m.emissiveIntensity = 2.4 }
  })
}
/** Cheap additive light pools for baked (unlit) surfaces: parented to the object pivots so they follow edited layouts. */
export function addGlowPools(pivots: Map<string, { pivot: Object3D; base: { position: { y: number } } }>) {
  const texture = glowTexture()
  for (const spec of poolSpecs) {
    const item = pivots.get(spec.id); if (!item || item.pivot.getObjectByName(`glow:${spec.id}`)) continue
    const pool = new Mesh(new PlaneGeometry(spec.size, spec.size), new MeshBasicMaterial({ map: texture, transparent: true, opacity: spec.opacity, blending: AdditiveBlending, depthWrite: false, toneMapped: false }))
    pool.name = `glow:${spec.id}`; pool.rotation.x = -Math.PI / 2; pool.position.set(spec.at[0], spec.at[1] - item.base.position.y, spec.at[2]); pool.renderOrder = 2; pool.raycast = () => {}
    item.pivot.add(pool)
  }
}
