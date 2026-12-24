import { AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, LatheGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, Shape, SphereGeometry, TorusGeometry, Vector2 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { lit } from './fur'
import type { Lamp } from './fur'

/** What they carry, each modelled small and solid. Same units as the body, y up, and each stands on or is held at its own origin. */
type V = [number, number, number]
const bit = (g: BufferGeometry, color: string, at: V = [0, 0, 0], turn: V = [0, 0, 0], scale: V = [1, 1, 1], glow = 0) => {
  const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); q.scale(...scale); q.rotateX(turn[0]); q.rotateY(turn[1]); q.rotateZ(turn[2]); q.translate(...at)
  const n = q.attributes.position.count, c = new Color(color), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b, glow], i * 4); q.setAttribute('paint', new BufferAttribute(a, 4)); return q
}
const rod = (r: number, h: number, r2 = r, n = 12) => new CylinderGeometry(r2, r, h, n), ball = (r: number) => new SphereGeometry(r, 14, 10), H = Math.PI / 2
const book = (x: number, y: number, w: number, h: number, d: number, col: string, turn: number) => [
  bit(new BoxGeometry(w - 6, h - 7, d - 6), '#f3e4c5', [x + 3, y + h / 2, 0], [0, turn, 0]), ...[0, h - 4].map(v => bit(new BoxGeometry(w, 4, d), col, [x, y + v + 2, 0], [0, turn, 0])),
  bit(rod(h / 2, d, h / 2, 14), col, [x - Math.cos(turn) * w / 2, y + h / 2, Math.sin(turn) * w / 2], [H, turn, 0], [.42, 1, 1]), ...[-.3, .3].map(k => bit(rod(h / 2 + .8, 3, h / 2 + .8, 14), '#e2c88f', [x - Math.cos(turn) * w / 2 + Math.sin(turn) * k * d, y + h / 2, Math.sin(turn) * w / 2 + Math.cos(turn) * k * d], [H, turn, 0], [.42, 1, 1]))]
const TIN = '#9fb6b3', DARK = '#6c5747', WOOD = '#a97c4f'
const make: Record<string, () => BufferGeometry[]> = {
  twig: () => [bit(rod(6, 94, 4.4, 8), '#8a6545', [2, 38, 0], [0, 0, -.05]), bit(rod(3.4, 26, 2.4, 7), '#7a573c', [13, 54, 2], [0, 0, -.95]), bit(ball(4.6), '#5a3f2c', [4, 85, 0])],
  log: () => [bit(rod(17, 108, 16, 16), '#8b6244', [0, 0, 0], [0, 0, H]), ...[-54.4, 54.4].map(x => bit(rod(15.4, 1.4, 15.4, 16), '#e0be8c', [x, 0, 0], [0, 0, H])), ...[-54.9, 54.9].map(x => bit(rod(8, 1.4, 8, 16), '#cfa672', [x, 0, 0], [0, 0, H])), bit(rod(6, 18, 5, 8), '#8b6244', [18, 16, 6], [.4, 0, -.4])],
  broom: () => [bit(rod(5.2, 126, 4.6), WOOD, [0, 108, 0]), bit(ball(6), WOOD, [0, 171, 0]), ...Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = Math.sqrt(i / 26), x = Math.cos(a) * r, z = Math.sin(a) * r * .5; return bit(rod(4.6, 60, 3, 6), i % 3 ? '#e2b96e' : '#cf9f54', [x * 20, 20 - r * 2, z * 20], [z * .5, 0, -x * .42 * -1]) }), bit(rod(18, 14, 13, 16), '#a5533a', [0, 50, 0], [0, 0, 0], [1, 1, .62])],
  can: () => [bit(rod(29, 56, 24, 20), TIN, [-2, -2, 0]), bit(new TorusGeometry(24.4, 2.4, 8, 22), '#8aa3a0', [-2, 26, 0], [H, 0, 0]), bit(rod(22, 1, 22, 20), '#5d7776', [-2, 25, 0]), bit(rod(6.5, 46, 4.6, 10), TIN, [37, 6, 0], [0, 0, -.92]), bit(rod(5, 9, 11, 12), '#b9ccc9', [56, 21, 0], [0, 0, -.92]), bit(new TorusGeometry(20, 3.4, 8, 18, 3.3), '#7b9391', [-28, 4, 0], [0, 0, H]), bit(new TorusGeometry(15, 3, 8, 16, Math.PI), '#7b9391', [-2, 27, 0])],
  drop: () => [bit(new LatheGeometry([[0, 9], [1.5, 5], [4.4, -1], [4.8, -4], [3, -7], [0, -8]].map(p => new Vector2(...(p as [number, number]))).reverse(), 12), '#b4dce8', [0, 0, 0], [0, 0, 0], [1, 1, 1], .35)],
  pot: () => [bit(rod(22, 38, 29, 22), '#cf8259', [0, 19, 0]), bit(rod(34, 15, 35.5, 22), '#dd9a70', [0, 44, 0]), bit(rod(30, 2, 30, 22), '#5b4031', [0, 51, 0])],
  stem: () => [bit(rod(3.6, 72, 2.6, 8), '#6f7f45', [0, 34, 0])],
  leaf: () => { const g = new SphereGeometry(1, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = 1 - .35 * x; p.setXYZ(i, 27 + x * 27, p.getY(i) * 3.4 + 5 * (1 - x * x), p.getZ(i) * 14 * k) } g.computeVertexNormals(); return [bit(g, '#8fa45c', [0, 0, 0], [.9, 0, 0])] },
  books: () => [...book(2, 0, 122, 32, 78, '#8d4f3d', .06), ...book(4, 32, 106, 28, 72, '#6d7d52', -.09), ...book(-2, 60, 100, 26, 68, '#b0714e', .12)],
  tome: () => book(2, -4, 140, 50, 92, '#4f6b63', 0),
  letter: () => { const g = new Shape(); g.moveTo(-47, 31); g.lineTo(47, 31); g.lineTo(3, -5); g.quadraticCurveTo(0, -7, -3, -5); return [bit(new BoxGeometry(98, 64, 5), '#f7ead0'), bit(new ExtrudeGeometry(g, { depth: 2, bevelEnabled: true, bevelSize: .8, bevelThickness: .8, bevelSegments: 1 }), '#fff6e2', [0, 0, 2.6]), bit(rod(9.5, 4, 8.6, 16), '#b9503a', [0, -4, 6.6], [H, 0, 0]), bit(ball(4), '#cf6a50', [0, -4, 7.6], [0, 0, 0], [1, 1, .5])] },
  pencil: () => [bit(rod(7, 84, 7, 6), '#e2ab4c', [0, 42, 0]), bit(rod(7, 20, 1.6, 10), '#f0d8b0', [0, 94, 0]), bit(rod(2.6, 8, .4, 8), '#3a302b', [0, 103, 0]), bit(rod(7.2, 6, 7.2, 10), '#b9bdb4', [0, -2, 0]), bit(ball(7), '#d98a7c', [0, -6, 0])],
  jar: () => [bit(rod(26, 52, 30, 22), '#e9d5b8', [0, 26, 0]), bit(new TorusGeometry(29, 3, 8, 24), '#f3e4cb', [0, 52, 0], [H, 0, 0]), bit(rod(27, 1, 27, 20), '#a68a68', [0, 49, 0]), bit(new TorusGeometry(29, 1.8, 6, 24), '#b4774a', [0, 38, 0], [H, 0, 0]), bit(rod(5.6, 66, 5.6, 6), '#7f9ba0', [-15, 72, -3], [0, 0, .14]), bit(rod(5.6, 16, .8, 8), '#f0d8b0', [-20.6, 112, -3], [0, 0, .14]), bit(rod(3.6, 58, 3.6, 8), WOOD, [13, 70, 3], [0, 0, -.13]), bit(rod(5.4, 10, 5.4, 10), '#c9bfa8', [17.4, 101, 3], [0, 0, -.13]), bit(ball(9), '#a5533a', [19.6, 117, 3], [0, 0, -.13], [.8, 1.7, .8]), bit(rod(4, 54, 4, 6), '#7d9160', [2, 66, 12], [.12, 0, .05])],
  cloth: () => { const g = new PlaneGeometry(48, 72, 14, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = (36 - y) / 72; p.setXYZ(i, x * (.72 + .4 * k), y + Math.cos(x * .26) * 4 * k, Math.sin(x * .3) * 7 * k + Math.sin(x * .13 + 1) * 5) } g.computeVertexNormals(); return [bit(g, '#f4e6c9'), bit(new TorusGeometry(13, 2, 6, 14, 5), '#e6c79b', [0, 34, 0], [H, 0, 0], [1.2, .6, 1])] },
  spark: () => { const s = new Shape(); [[0, 24], [4, 5], [18, 0], [4, -5], [0, -24], [-4, -5], [-18, 0], [-4, 5]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return [bit(new ExtrudeGeometry(s, { depth: 2, bevelEnabled: true, bevelSize: 1, bevelThickness: 2, bevelSegments: 1 }), '#fff0bd', [0, 0, 0], [0, 0, 0], [1, 1, 1], 1)] },
  lantern: () => [bit(rod(31, 9, 27, 20), DARK, [0, 5, 0]), bit(rod(21, 54, 19, 18), '#ffd98a', [0, 38, 0], [0, 0, 0], [1, 1, 1], 1), bit(ball(9), '#fff6d8', [0, 34, 12], [0, 0, 0], [1, 1.5, 1], 1), ...[0, 1, 2, 3, 4, 5].map(i => bit(rod(2.4, 58, 2.2, 6), DARK, [Math.cos(i * 1.047 + .5) * 23, 38, Math.sin(i * 1.047 + .5) * 23])), bit(rod(30, 7, 24, 20), DARK, [0, 68, 0]), bit(rod(24, 18, 9, 20), '#7d6753', [0, 80, 0]), bit(new TorusGeometry(13, 2.8, 8, 18), DARK, [0, 100, 0])],
  zed: () => [[0, 10, H, 16], [0, 0, -.76, 22], [0, -10, H, 17]].map(([x, y, a, l]) => bit(new CapsuleGeometry(2.8, l, 4, 8), '#8c7b70', [x, y, 0], [0, 0, a], [1, 1, 1], .2)),
  lines: () => [-.5, 0, .5].map(a => bit(new CapsuleGeometry(2.6, 24, 4, 8), '#9b887b', [a * 48, Math.abs(a) * -6, 0], [0, 0, -a * .9], [1, 1, 1], .2)),
}
const shapes = new Map<string, BufferGeometry>(), shapeOf = (part: string) => { let g = shapes.get(part); if (!g) { g = mergeGeometries(make[part]())!; shapes.set(part, g) } return g }
let halo: CanvasTexture | undefined
const glow = () => { if (halo) return halo; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#ffedb4'); g.addColorStop(.22, '#ffb95aa0'); g.addColorStop(.55, '#ff8a2e38'); g.addColorStop(1, '#ff7a1e00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return halo = new CanvasTexture(c) }
export const isThing = (part: string) => part in make || part === 'coal'
export class Thing {
  readonly meshes: Mesh[]; private fade: { value: number } | null = null
  constructor(readonly part: string, light: Lamp) {
    if (part === 'coal') { const m = new Mesh(new PlaneGeometry(52, 52), new MeshBasicMaterial({ map: glow(), transparent: true, depthWrite: false, blending: AdditiveBlending })); m.renderOrder = 5; this.meshes = [m] }
    else { this.fade = { value: 1 }; const loose = ['drop', 'spark', 'zed', 'lines'].includes(part); this.meshes = [new Mesh(shapeOf(part), new ShaderMaterial({ side: DoubleSide, transparent: loose, uniforms: { ...light, fade: this.fade }, vertexShader: /* glsl */`attribute vec4 paint; varying vec4 vPaint; varying vec3 vN, vV; void main() { vec4 w = modelMatrix * vec4(position, 1.); vPaint = paint; vN = normalize(mat3(modelMatrix) * normal); vV = isOrthographic ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: /* glsl */`uniform float fade; ${lit} varying vec4 vPaint; varying vec3 vN, vV; void main() { vec3 n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.) n = -n; float rim = pow(1. - dot(n, v), 3.); vec3 c = vPaint.rgb * mix(fall(n, 1.) + (key + ambient) * rim * .22, vec3(1.12), vPaint.a); gl_FragColor = vec4(c, fade);\n#include <colorspace_fragment>\n}` }))]; if (loose) this.meshes[0].renderOrder = 6 }
    this.meshes.forEach(m => { m.raycast = () => {}; m.frustumCulled = false })
  }
  alpha(v: number) { if (this.fade) this.fade.value = v; else (this.meshes[0].material as MeshBasicMaterial).opacity = v }
  dispose() { this.meshes.forEach(m => { (m.material as ShaderMaterial).dispose(); if (this.part === 'coal') m.geometry.dispose() }) }
}
