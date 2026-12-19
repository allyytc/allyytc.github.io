import { Box3, BoxGeometry, Matrix4, Mesh, MeshBasicMaterial, Vector3 } from 'three'
import type { Object3D } from 'three'
import { interactionList } from './interactions'
import type { InteractionId } from './interactions'
import { pivotBounds } from './layout/apply'
import type { EditPivot } from './layout/apply'

// Phase 7G: every click target is a CHILD of the edit pivot that owns the object it covers, in that pivot's local space. There is no second, absolute copy of a position:
// moving, rotating, scaling, hiding or undoing a piece moves/disables its click target with it. Names start with `hit:` so bounds/collision code ignores them.
const PAD = .02, MIN = .16 // small padding: wooden sign boards are only 0.38 apart, so larger boxes would overlap their neighbours
const owningPivot = (node: Object3D): Object3D | null => { for (let n: Object3D | null = node; n; n = n.parent) if (n.userData.editId) return n; return null }
const isHidden = (node: Object3D) => { for (let n: Object3D | null = node; n; n = n.parent) if (!n.visible) return true; return false }
function localBox(pivot: Object3D, world: Box3) {
  const inverse = new Matrix4().copy(pivot.matrixWorld).invert(), local = new Box3(), corner = new Vector3()
  for (const x of [world.min.x, world.max.x]) for (const y of [world.min.y, world.max.y]) for (const z of [world.min.z, world.max.z]) local.expandByPoint(corner.set(x, y, z).applyMatrix4(inverse))
  return local
}
function addHit(parent: Object3D, pivot: Object3D, world: Box3, action: InteractionId, key: string, objectId: string, hoverLabel?: string) {
  const box = localBox(pivot, world.clone().expandByScalar(PAD)), size = box.getSize(new Vector3()).max(new Vector3(MIN, MIN, MIN))
  const mesh = new Mesh(new BoxGeometry(size.x, size.y, size.z), new MeshBasicMaterial({ visible: false, transparent: true, opacity: .045, color: '#cbdab4', depthWrite: false }))
  mesh.name = `hit:${key}`; mesh.position.copy(box.getCenter(new Vector3())); mesh.userData = { interactionId: action, hit: true, objectId, ...(hoverLabel ? { hoverLabel } : {}) }
  parent.add(mesh)
}
/** Call after the edit pivots exist and BEFORE the saved layout is applied (pivots are at their baked placement, so local boxes are exact). */
export function attachHitTargets(model: Object3D, pivots: Map<string, EditPivot>) {
  model.updateMatrixWorld(true)
  for (const entry of interactionList) {
    for (const id of entry.hitObjects ?? entry.objects) {
      model.traverse(node => {
        if (node.userData.stable_id !== id || node.userData.noHitBox || isHidden(node)) return
        const pivot = owningPivot(node) ?? model
        if (pivot.getObjectByName(`hit:${entry.id}-${id}`)) return // idempotent (React StrictMode builds twice)
        const world = new Box3().setFromObject(node); if (world.isEmpty()) return
        addHit(pivot, pivot, world, entry.id, `${entry.id}-${id}`, id, typeof node.userData.hoverLabel === 'string' ? node.userData.hoverLabel : undefined)
      })
    }
    // A whole editable piece (e.g. the window bench) as a target: sized from the pivot's content, so it follows the piece wherever it is placed.
    for (const pivotId of entry.hitPivots ?? []) {
      const item = pivots.get(pivotId); if (!item || item.pivot.getObjectByName(`hit:${entry.id}-${pivotId}`)) continue
      const world = pivotBounds(item.pivot, new Box3()); if (!world.isEmpty()) addHit(item.pivot, item.pivot, world, entry.id, `${entry.id}-${pivotId}`, pivotId)
    }
  }
}
