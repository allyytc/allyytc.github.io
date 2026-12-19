import { Box3, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from 'three'
import type { Object3D } from 'three'
import { pivotBounds } from './layout/apply'
import { glowTexture } from './worldLayout'

// Phase 7G: the baked atlas can no longer carry furniture shadows (they stayed behind when furniture moved). These soft blobs are parented to each piece's edit pivot,
// so the shadow is always under the piece's CURRENT location and rotates/scales with it.
const casters: readonly (readonly [id: string, strength: number])[] = [
  ['desk', .34], ['deskChair', .3], ['readingArmchair', .38], ['conversationTable', .3], ['deskPlant', .26], ['entrancePlant', .26], ['floorPlant2', .2],
  ['skillsCabinet', .3], ['experienceShelf', .32], ['windowBench', .26], ['porchSupplyTable', .26], ['porchStool', .24], ['easel', .26], ['porchFern', .2], ['readingLamp', .2], ['nookSideTable', .24], ['designDesk', .3], ['bedMonstera', .24],
]
export function addContactShadows(pivots: Map<string, { pivot: Object3D }>) {
  const texture = glowTexture()
  for (const [id, strength] of casters) {
    const item = pivots.get(id); if (!item || item.pivot.getObjectByName(`shadow:${id}`)) continue
    item.pivot.updateMatrixWorld(true)
    const box = pivotBounds(item.pivot, new Box3()); if (box.isEmpty()) continue
    const size = box.getSize(new Vector3()), centre = box.getCenter(new Vector3()), local = item.pivot.worldToLocal(new Vector3(centre.x, box.min.y, centre.z))
    const material = new MeshBasicMaterial({ map: texture, color: '#1c0d05', transparent: true, opacity: strength, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })
    const blob = new Mesh(new PlaneGeometry(Math.max(size.x, .35) * 1.28, Math.max(size.z, .35) * 1.28), material)
    blob.name = `shadow:${id}`; blob.rotation.x = -Math.PI / 2; blob.position.set(local.x, local.y + .014, local.z); blob.renderOrder = 1; blob.raycast = () => {}
    item.pivot.add(blob)
  }
}
