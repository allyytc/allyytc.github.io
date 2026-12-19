import { AdditiveBlending, Box3, CanvasTexture, IcosahedronGeometry, Sprite, SpriteMaterial, Color, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, SRGBColorSpace, Shape, Vector3, CylinderGeometry, BoxGeometry } from 'three'
import type { Object3D } from 'three'
import { pivotBounds } from './layout/apply'

// Phase 7D layout. Coordinates are web/three space: x right, y up, z toward the viewer (Blender y = -z).
export const porchLightPosition = new Vector3(-5.4, 2.1, 2.2)
export const signpostPosition = [-2.0, -.3, 6.3] as const
const find = (root: Object3D, name: string) => { let hit: Object3D | undefined; root.traverse(o => { if (!hit && o.userData.stable_id === name) hit = o }); return hit }

/** Phase 7E: hearth, porch and roof are positioned in the Blender source. Only the retired directory meshes are hidden here. */
export function arrangeWorld(world: Object3D) {
  // The hearth faces away from the warm key light; lift its natural stone toward warm neutral so the cool fill does not turn it blue.
  // Materials are shared with the cached GLTF, so clone before tinting; multiplying the shared colour compounded on every reload (stone turned white).
  world.traverse(o => {
    if (!(o instanceof Mesh)) return
    const tint = (m: typeof o.material) => { if (!Array.isArray(m) && m.name.includes('7E warm stone') && 'color' in m) { const copy = m.clone() as typeof m & { color: Color }; copy.color.multiply(new Color(1.55, 1.2, .8)); return copy } return m }
    o.material = Array.isArray(o.material) ? o.material.map(tint) : tint(o.material)
  })
  for (const name of ['ProjectsSign', 'AboutSign', 'CommunitySign', 'ContactSign']) { const node = find(world, name); if (node) node.visible = false }
}

function labelTexture(text: string, width: number, height: number) {
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = Math.round(1024 * height / width)
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; texture.anisotropy = 4
  const draw = () => {
    const ctx = canvas.getContext('2d'); if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#f6ead2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    let size = canvas.height * .62
    ctx.font = `800 ${size}px Nunito, "Avenir Next", system-ui, sans-serif`
    const fit = canvas.width * .92 / ctx.measureText(text).width
    if (fit < 1) { size *= fit; ctx.font = `800 ${size}px Nunito, "Avenir Next", system-ui, sans-serif` }
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + size * .04)
    texture.needsUpdate = true
  }
  draw(); void document.fonts?.ready.then(draw)
  return texture
}

function plank(text: string, width: number, height: number, direction: 1 | -1, stableId: string | null, wood: MeshStandardMaterial, trim: MeshStandardMaterial) {
  const group = new Group(); if (stableId) { group.userData.stable_id = stableId; group.userData.noHitBox = true } // the boards are large and only 0.38 apart: their own meshes are the click target, a padded box would overlap its neighbours
  const tip = height * .45, shape = new Shape(), half = width / 2, h = height / 2
  if (direction === 1) shape.moveTo(-half, -h).lineTo(half, -h).lineTo(half + tip, 0).lineTo(half, h).lineTo(-half, h)
  else shape.moveTo(half, -h).lineTo(-half, -h).lineTo(-half - tip, 0).lineTo(-half, h).lineTo(half, h)
  shape.closePath()
  const body = new Mesh(new ExtrudeGeometry(shape, { depth: .09, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 }), wood)
  body.position.z = -.045; body.castShadow = true; group.add(body)
  const rim = new Mesh(new BoxGeometry(width + tip * .1, .035, .12), trim); rim.position.set(direction * tip * .05, h - .01, 0); group.add(rim)
  const rim2 = rim.clone(); rim2.position.y = -h + .01; group.add(rim2)
  const label = new Mesh(new PlaneGeometry(width * .9, height * .66), new MeshBasicMaterial({ map: labelTexture(text, width * .9, height * .66), transparent: true, toneMapped: false, side: DoubleSide, depthWrite: false }))
  label.position.set(0, 0, .062); group.add(label)
  return group
}

/** World-navigation signpost for the front field: large high-contrast labels, one stable id per destination. */
export function createSignpost() {
  const root = new Group(); root.name = 'Front field signpost'
  const wood = new MeshStandardMaterial({ color: '#4a2d1f', roughness: .78 })
  const post = new MeshStandardMaterial({ color: '#6f4938', roughness: .85 })
  const brass = new MeshStandardMaterial({ color: '#c59a60', roughness: .45, metalness: .5 })
  const stone = new MeshStandardMaterial({ color: '#59615a', roughness: 1 })
  const base = new Mesh(new CylinderGeometry(.5, .62, .2, 7), stone); base.position.y = .1; base.castShadow = true; root.add(base)
  const pole = new Mesh(new BoxGeometry(.2, 4.0, .2), post); pole.position.y = 2.1; pole.castShadow = true; root.add(pole)
  const cap = new Mesh(new BoxGeometry(.3, .12, .3), brass); cap.position.y = 4.15; root.add(cap)
  const lantern = new Mesh(new BoxGeometry(.2, .26, .2), new MeshBasicMaterial({ color: '#ffb35c', toneMapped: false })); lantern.position.y = 4.34; root.add(lantern)
  const rows: [string, 1 | -1, string, number][] = [['ALLY CHEN', -1, 'AboutSign', 3.4], ['CONTACT', 1, 'ContactSign', 2.62], ['RESUME', -1, 'ResumeSign', 2.02], ['PROJECTS', 1, 'ProjectsSign', 1.42], ['COMMUNITY', -1, 'CommunitySign', .82]]
  for (const [index, [text, direction, id, y]] of rows.entries()) {
    const board = plank(text, index === 0 ? 2.5 : 1.75, index === 0 ? .74 : .5, direction, id, wood, brass)
    board.position.set(direction * -.12, y, .12); root.add(board)
  }
  root.rotation.y = .55
  root.scale.setScalar(.64)
  root.position.set(signpostPosition[0], signpostPosition[1], signpostPosition[2])
  return root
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
  { id: 'porchLanternLamp', at: [0, .03, 0], size: 2.0, opacity: .38 }, // lantern pool on the deck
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
