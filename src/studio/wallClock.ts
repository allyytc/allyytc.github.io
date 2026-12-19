import { BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import type { Object3D } from 'three'

/**
 * Live wall clock (owner request, 2026-12-19). The model bakes both hands into the clock mesh (hour hand at 9, minute
 * hand at 12, pivot at the face centre). Their triangles are lifted out into separate meshes that keep the original
 * texture, so the hands look unchanged, and a thin rust second hand is added so the clock visibly ticks.
 */
const CENTER = { x: -2.8, y: 3.22 }
const FACE_Z = -2.5455 // printed face and ticks sit at about -2.546; only the raised hands stand in front of it
const REACH = .15

export interface ClockHands { hour: Object3D; minute: Object3D; second: Object3D }

export function setupWallClock(root: Object3D): ClockHands | null {
  let clock: Mesh | undefined
  root.traverse(o => { if (!clock && o instanceof Mesh && o.name.startsWith('WallClock')) clock = o })
  if (!clock || clock.userData.liveHands) return (clock?.userData.liveHands as ClockHands | undefined) ?? null
  const geometry = clock.geometry as BufferGeometry, index = geometry.index, position = geometry.attributes.position
  if (!index) return null
  // The geometry is shared by every copy of the cached model: extract the hands once and reuse them.
  const cached = geometry.userData.clockHands as { hourGeometry: BufferGeometry; minuteGeometry: BufferGeometry } | undefined
  const { hourGeometry, minuteGeometry } = cached ?? extractHands(geometry, index, position)
  if (!hourGeometry) return null
  const pivot = new Group(); pivot.name = 'WallClockHands'; pivot.position.set(CENTER.x, CENTER.y, 0)
  const hourMesh = new Mesh(hourGeometry, clock.material), minuteMesh = new Mesh(minuteGeometry!, clock.material)
  hourMesh.rotation.z = -Math.PI / 2 // baked pointing at 9 o'clock; a clockwise quarter turn re-bases it to 12
  const hourArm = new Group(); hourArm.add(hourMesh)
  const secondGeometry = minuteGeometry!.clone(); secondGeometry.scale(.55, 1.12, 1); secondGeometry.translate(0, 0, .0045)
  const second = new Mesh(secondGeometry, new MeshBasicMaterial({ color: '#a4532f' }))
  pivot.add(hourArm, minuteMesh, second)
  clock.add(pivot)
  // The face texture keeps faint baked shadows of the old hands (12 and 9 o'clock): cover them with thin strips that sample a
  // clean patch of the face, sitting just above the face and below the live hands.
  const clean = cleanFaceUv(geometry, index, position)
  if (clean) {
    const strip = (w: number, h: number, x: number, y: number) => {
      const plane = new PlaneGeometry(w, h); const uv = plane.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, clean[0], clean[1])
      const mesh = new Mesh(plane, clock!.material); mesh.position.set(CENTER.x + x, CENTER.y + y, -2.5457); return mesh
    }
    clock.add(strip(.022, .14, 0, .068), strip(.1, .022, -.048, 0))
  }
  const hands = { hour: hourArm, minute: minuteMesh, second }
  clock.userData.liveHands = hands
  return hands
}

function extractHands(geometry: BufferGeometry, index: BufferAttribute, position: BufferGeometry['attributes'][string]): { hourGeometry?: BufferGeometry; minuteGeometry?: BufferGeometry } {
  const hour: number[] = [], minute: number[] = []
  for (let t = 0; t < index.count / 3; t++) {
    const v = [index.getX(t * 3), index.getX(t * 3 + 1), index.getX(t * 3 + 2)]
    const cx = v.reduce((s, i) => s + position.getX(i), 0) / 3, cy = v.reduce((s, i) => s + position.getY(i), 0) / 3
    const zMin = Math.min(...v.map(i => position.getZ(i))), zMax = Math.max(...v.map(i => position.getZ(i)))
    if (zMin < FACE_Z || Math.hypot(cx - CENTER.x, cy - CENTER.y) > REACH) continue
    ;(zMax > -2.5335 || cx < CENTER.x - .003 ? hour : minute).push(t)
  }
  if (!hour.length || !minute.length) return { hourGeometry: undefined, minuteGeometry: undefined }
  const extract = (triangles: number[]) => {
    const out = new BufferGeometry()
    for (const name of Object.keys(geometry.attributes)) {
      const source = geometry.attributes[name], size = source.itemSize, data = new Float32Array(triangles.length * 3 * size)
      triangles.forEach((t, n) => { for (let k = 0; k < 3; k++) { const i = index.getX(t * 3 + k); for (let c = 0; c < size; c++) data[(n * 3 + k) * size + c] = source.getComponent(i, c) } })
      out.setAttribute(name, new BufferAttribute(data, size))
    }
    out.translate(-CENTER.x, -CENTER.y, 0) // pivot on the face centre
    return out
  }
  const hourGeometry = extract(hour), minuteGeometry = extract(minute)
  // Remove the baked hands from the clock body by collapsing their triangles.
  const indices = index.array as Uint16Array | Uint32Array
  for (const t of [...hour, ...minute]) indices[t * 3 + 1] = indices[t * 3 + 2] = indices[t * 3]
  index.needsUpdate = true
  geometry.userData.clockHands = { hourGeometry, minuteGeometry }
  return { hourGeometry, minuteGeometry }
}

/** Face UV at about the 4 o'clock position, halfway out (plain face, clear of ticks and hand shadows), interpolated inside
 * the front-facing face triangle that contains that point. */
function cleanFaceUv(geometry: BufferGeometry, index: BufferAttribute, position: BufferGeometry['attributes'][string]): [number, number] | null {
  const uv = geometry.attributes.uv, normal = geometry.attributes.normal
  if (!uv || !normal) return null
  const px = CENTER.x + .055, py = CENTER.y - .035
  let best: [number, number] | null = null, bestZ = -Infinity
  for (let t = 0; t < index.count / 3; t++) {
    const [a, b, c] = [index.getX(t * 3), index.getX(t * 3 + 1), index.getX(t * 3 + 2)]
    if (a === b || normal.getZ(a) < .9 || position.getZ(a) > FACE_Z) continue
    const ax = position.getX(a), ay = position.getY(a), bx = position.getX(b), by = position.getY(b), cx = position.getX(c), cy = position.getY(c)
    const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(det) < 1e-12) continue
    const wa = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / det, wb = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / det, wc = 1 - wa - wb
    if (wa < 0 || wb < 0 || wc < 0) continue
    // the frontmost containing triangle is the printed face (the rim and backing sit further back)
    const z = position.getZ(a); if (z <= bestZ) continue
    bestZ = z; best = [wa * uv.getX(a) + wb * uv.getX(b) + wc * uv.getX(c), wa * uv.getY(a) + wb * uv.getY(b) + wc * uv.getY(c)]
  }
  return best
}

/** Seen from the room, clockwise is a negative rotation about z; every hand rests at 12. */
export function setClockTime(hands: ClockHands, date: Date) {
  const s = date.getSeconds(), m = date.getMinutes() + s / 60, h = (date.getHours() % 12) + m / 60
  hands.second.rotation.z = -s / 60 * Math.PI * 2
  hands.minute.rotation.z = -m / 60 * Math.PI * 2
  hands.hour.rotation.z = -h / 12 * Math.PI * 2
}
