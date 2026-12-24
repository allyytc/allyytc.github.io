import { Color, OrthographicCamera, Scene, Vector2, Vector3, WebGLRenderer } from 'three'
import type { Name } from './cast'
import { Figure } from './figure'
import type { Pose } from './rig'

/** The same dustlings for the page and the map: a small picture of the real thing, drawn off to one side and copied where it is needed. */
let studio: { gl: WebGLRenderer; scene: Scene; camera: OrthographicCamera } | null | undefined
const folk = new Map<Name, Figure>(), all = new Color('#e9dcc6').multiplyScalar(.86), key = new Color('#fff1d6').multiplyScalar(.74), toward = new Vector3(-.55, .8, .5)
const open = () => { if (studio !== undefined) return studio; try { const gl = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); gl.setClearColor(0, 0); const camera = new OrthographicCamera(); studio = { gl, scene: new Scene(), camera } } catch { studio = null } return studio }
export const canSnap = () => Boolean(open())
/** Draw one on a page canvas of `wide` by `tall` (page pixels, at `sharp` screen pixels each), its feet at x, y. `unit` is how many page pixels one body unit takes. */
export function snap(c: CanvasRenderingContext2D, name: Name, p: Pose, at: { x: number; y: number; unit: number; wide: number; tall: number; sharp: number; clock: number }) {
  const s = open(); if (!s) return; let f = folk.get(name); if (!f) { f = new Figure(name, 22); f.lightBy(all, key, toward); folk.set(name, f) }
  const w = Math.round(at.wide * at.sharp), h = Math.round(at.tall * at.sharp), { gl, scene, camera } = s, side = p.way < 0 ? -1 : 1
  const z = gl.getSize(new Vector2()); if (z.x < w || z.y < h) gl.setSize(Math.max(z.x, w), Math.max(z.y, h), false); gl.setViewport(0, 0, w, h); gl.setScissor(0, 0, w, h); gl.setScissorTest(true)
  Object.assign(camera, { left: -at.x / at.unit, right: (at.wide - at.x) / at.unit, top: at.y / at.unit, bottom: -(at.tall - at.y) / at.unit, near: 1, far: 4000 }); camera.position.set(0, 230, 1500); camera.up.set(0, 1, 0); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix()
  f.set({ ...p, way: Math.abs(p.way) }, { side, yaw: p.way * .75, swing: 0, tumble: 0, clock: at.clock }); scene.clear(); scene.add(f.group); gl.clear(); gl.render(scene, camera)
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(gl.domElement, 0, gl.domElement.height - h, w, h, 0, 0, w, h); c.restore()
}
