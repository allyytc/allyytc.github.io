import { HalfFloatType, Matrix4, PerspectiveCamera, Plane, Vector3, Vector4, WebGLRenderTarget } from 'three'
import type { Camera, Object3D, Scene, WebGLRenderer } from 'three'
import { stream, waterLevel } from './journey'

/** The stream mirrors the wood, the sky and the cottage: the scene drawn once more from under the water, small, and only while the stream is near and in view. */
const LAYER = 5, WIDTH = 480
export const mirrorUniforms = { uMirror: { value: null as WebGLRenderTarget['texture'] | null }, uMirrorMatrix: { value: new Matrix4() }, uMirrorOn: { value: 0 } }
export const reflects = (o: Object3D) => o.traverse(m => m.layers.enable(LAYER))

export function createMirror(scene: Scene) {
  const target = new WebGLRenderTarget(WIDTH, Math.round(WIDTH * .6), { type: HalfFloatType }), low = new PerspectiveCamera(), p = new Vector3(), look = new Vector3(), up = new Vector3(), plane = new Plane(), clip = new Vector4(), q = new Vector4()
  const spots = Array.from({ length: 40 }, (_, i) => stream.getPointAt(i / 39).setY(waterLevel)); let turn = 0, dressed: Object3D | undefined
  low.layers.set(LAYER)
  const near = (camera: Camera) => { camera.getWorldPosition(p); return p.y > waterLevel && spots.some(s => s.distanceTo(p) < 15 && Math.abs(look.copy(s).project(camera).x) < 1.25 && Math.abs(look.y) < 1.25 && look.z < 1) }
  return {
    /** Every second frame is plenty for moving water. */
    draw(gl: WebGLRenderer, camera: PerspectiveCamera) {
      const on = near(camera); mirrorUniforms.uMirrorOn.value += ((on ? 1 : 0) - mirrorUniforms.uMirrorOn.value) * .12
      if (!on || turn++ % 2) return
      const house = scene.getObjectByName('Cottage'); if (house && house !== dressed) { dressed = house; reflects(house); const door = scene.getObjectByName('Cottage door'); if (door) reflects(door) }
      const flip = (v: Vector3) => v.setY(2 * waterLevel - v.y)
      camera.getWorldPosition(p); camera.getWorldDirection(look).add(p); up.set(0, 1, 0).applyQuaternion(camera.quaternion).setY(-up.y)
      low.position.copy(flip(p)); low.up.copy(up); low.lookAt(flip(look)); low.projectionMatrix.copy(camera.projectionMatrix); low.updateMatrixWorld()
      mirrorUniforms.uMirrorMatrix.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(low.projectionMatrix).multiply(low.matrixWorldInverse)
      // Cut away everything under the water by tilting the near plane onto its surface (Lengyel).
      plane.setFromNormalAndCoplanarPoint(up.set(0, 1, 0), look.set(0, waterLevel, 0)).applyMatrix4(low.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
      const m = low.projectionMatrix.elements; q.set((Math.sign(clip.x) + m[8]) / m[0], (Math.sign(clip.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]); clip.multiplyScalar(2 / clip.dot(q)); m[2] = clip.x; m[6] = clip.y; m[10] = clip.z + 1; m[14] = clip.w
      mirrorUniforms.uMirror.value = target.texture; if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__mirror = { target, low }
      const before = gl.getRenderTarget(); gl.setRenderTarget(target); gl.clear(); gl.render(scene, low); gl.setRenderTarget(before)
    },
    dispose() { target.dispose(); mirrorUniforms.uMirrorOn.value = 0 },
  }
}
