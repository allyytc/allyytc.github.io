import { Box3, BufferAttribute, BufferGeometry, Mesh, Vector3 } from 'three'
import type { Object3D } from 'three'
import { bed } from './petModels'

/** A compact copy holding only the vertices the given triangles use (so bounds, shadows and editor gizmos are correct). */
function subset(source: BufferGeometry, triangles: number[]) {
  const remap = new Map<number, number>(), order: number[] = []
  const index = triangles.map(i => { let j = remap.get(i); if (j === undefined) { j = order.length; remap.set(i, j); order.push(i) } return j })
  const out = new BufferGeometry()
  for (const [name, attribute] of Object.entries(source.attributes)) {
    const size = attribute.itemSize, data = new (attribute.array.constructor as Float32ArrayConstructor)(order.length * size)
    order.forEach((i, j) => { for (let k = 0; k < size; k++) data[j * size + k] = attribute.array[i * size + k] })
    out.setAttribute(name, new BufferAttribute(data, size, attribute.normalized))
  }
  out.setIndex(index)
  return out
}

/**
 * FloorPlant2 is one merged export mesh: the archive plants (x < -1.5) plus the monstera that stood behind the staircase.
 * Cut the monstera's triangles into their own mesh (stable id `BedMonstera`, editable in the cabin editor) and stand it
 * beside the dog bed. Must run before edit pivots are built. The cached GLTF geometry is never modified.
 */
export function relocateMonstera(root: Object3D) {
  let source: Mesh | undefined
  root.traverse(o => { if (!source && o instanceof Mesh && o.userData.stable_id === 'FloorPlant2') source = o })
  if (!source?.geometry.index || !source.parent) return
  root.updateMatrixWorld(true)
  const geometry = source.geometry, index = geometry.index!, position = geometry.attributes.position
  const toRoot = root.matrixWorld.clone().invert().multiply(source.matrixWorld)
  const keep: number[] = [], take: number[] = [], v = new Vector3(), box = new Box3()
  for (let i = 0; i < index.count; i += 3) {
    let x = 0
    for (let k = 0; k < 3; k++) x += v.fromBufferAttribute(position, index.getX(i + k)).applyMatrix4(toRoot).x
    const target = x / 3 > -1.5 ? take : keep
    for (let k = 0; k < 3; k++) { target.push(index.getX(i + k)); if (target === take) box.expandByPoint(v.fromBufferAttribute(position, index.getX(i + k)).applyMatrix4(toRoot)) }
  }
  if (!take.length || !keep.length) return
  source.geometry = subset(geometry, keep)
  const cut = subset(geometry, take)
  const plant = new Mesh(cut, source.material)
  plant.name = 'BedMonstera'; plant.userData.stable_id = 'BedMonstera'
  toRoot.decompose(plant.position, plant.quaternion, plant.scale)
  // Stand it in the back corner on the bed's left, between the bed and the staircase.
  const centre = box.getCenter(new Vector3())
  plant.position.x += bed.x - bed.a - .4 - centre.x
  plant.position.z += bed.z - .28 - centre.z
  root.add(plant)
}
