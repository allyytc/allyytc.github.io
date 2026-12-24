import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, DataTexture, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, RepeatWrapping, RGBAFormat, ShaderMaterial, Sphere, Vector3 } from 'three'
import { seeded } from '../world/journey'

/** Fur is many thin see-through skins around a small body, each showing a slice of every hair. Hairs thin out, bend and let light through toward
 *  their ends, so the edge is air rather than a line. */
export interface Lamp { ambient: { value: Color }; key: { value: Color }; toward: { value: Vector3 } }
export const lamp = (): Lamp => ({ ambient: { value: new Color(.62, .62, .62) }, key: { value: new Color(.5, .5, .5) }, toward: { value: new Vector3(-.5, .75, .45).normalize() } })
/** How the light falls on everything the dustlings are made of. */
export const lit = /* glsl */`
uniform vec3 ambient, key, toward;
vec3 fall(vec3 n, float open) { float w = dot(n, toward) * .5 + .5; return ambient * (.78 + .22 * n.y) * open + key * w * w * mix(open, 1., .3); }`

let hairs: DataTexture | undefined
/** One tile of hairs seen from above: how near a hair's middle, how long that hair is, how light it is. */
const strands = () => {
  if (hairs) return hairs
  const N = 256, G = 38, r = seeded(77), pts = Array.from({ length: G * G }, (_, i) => ({ x: (i % G + .1 + r() * .8) / G, y: (Math.floor(i / G) + .1 + r() * .8) / G, long: r(), tone: r() })), d = new Uint8Array(N * N * 4)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x + .5) / N, v = (y + .5) / N, cx = Math.floor(u * G), cy = Math.floor(v * G); let best = 9, who = pts[0]
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = pts[(cy + j + G) % G * G + (cx + i + G) % G]; let dx = Math.abs(p.x - u), dy = Math.abs(p.y - v); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const q = Math.hypot(dx, dy) * G; if (q < best) { best = q; who = p } }
    d.set([Math.max(0, 1 - best / .72) * 255, who.long * 255, who.tone * 255, 255], (y * N + x) * 4)
  }
  hairs = new DataTexture(d, N, N, RGBAFormat); hairs.wrapS = hairs.wrapT = RepeatWrapping; hairs.magFilter = LinearFilter; hairs.minFilter = LinearMipmapLinearFilter; hairs.generateMipmaps = true; hairs.needsUpdate = true
  return hairs
}

const vertex = /* glsl */`
attribute vec2 comb; attribute float fur; attribute float pink; attribute float layer;
uniform float reach, clock; uniform vec3 sway;
varying vec2 vComb; varying float vLayer, vPink, vHigh; varying vec3 vN, vV;
void main() {
  float l = layer, b = l * l * reach * fur; vec3 q = position * .031;
  vec3 curl = vec3(sin(q.y * 2.3 + q.z * 1.7 + 1.), sin(q.x * 2.1 - q.z * 2.4), sin(q.x * 1.9 + q.y * 2.6 + 2.)) * .3;
  curl += vec3(sin(clock * 1.3 + q.y * 3.), 0., cos(clock * 1.1 + q.x * 3.)) * .045 + sway; curl.y -= .16;
  vec3 p = position + normal * reach * fur * l + curl * b;
  vec4 w = modelMatrix * vec4(p, 1.); vN = normalize(mat3(modelMatrix) * normal); vV = isOrthographic ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : normalize(cameraPosition - w.xyz);
  vComb = comb; vLayer = l; vPink = pink; vHigh = position.y; gl_Position = projectionMatrix * viewMatrix * w;
}`
const fragment = /* glsl */`
uniform sampler2D hairs; uniform vec3 color, tip, rose, cheek; uniform float opacity, blush, high, thick; ${lit}
varying vec2 vComb; varying float vLayer, vPink, vHigh; varying vec3 vN, vV;
void main() {
  vec4 s = texture2D(hairs, vComb), tuft = texture2D(hairs, vComb * .21 + .37 + (s.rg - .5) * .012); float lock = smoothstep(.1, .8, tuft.r);
  float l = vLayer, a = 1.;
  if (l > .001) { float len = mix(.5, .9, tuft.g * .5 + s.g * .5) * mix(.72, 1.06, lock) + .16 * pow(s.g, 8.), h = l / len, mist = (1. - l) * (1. - l) * .2; float t = mix(1., .24, h) * thick; a = h > 1. ? 0. : smoothstep(1. - t, 1.5 - t, s.r + .16) * pow(1. - h, .75); a = max(a, mist); if (a < .012) discard; }
  vec3 n = normalize(vN), v = normalize(vV); float open = mix(.7, 1., pow(l, .5)) * (high > 0. ? mix(.8, 1., smoothstep(0., high, vHigh)) : 1.), rim = pow(1. - abs(dot(n, v)), 2.2);
  vec3 c = mix(color, tip, clamp(.12 + l * .95 + (s.b - .5) * .3 + (tuft.b - .5) * .2, 0., 1.)); c *= mix(1., mix(.74, 1.1, lock), min(1., l * 1.6) * (1. - vPink)); c = mix(c, rose, vPink * .62);
  if (blush > 0.) c = mix(c, vec3(.92, .46, .38), blush * cheekness() );
  vec3 o = c * fall(n, open) + mix(c, vec3(1.), .25) * (key * .9 + ambient * .5) * rim * (.25 + .75 * l);
  gl_FragColor = vec4(o, a * opacity);
  #include <colorspace_fragment>
}`.replace('void main() {', 'varying vec3 vP;\nfloat cheekness() { vec3 d = vP - vec3(sign(vP.x) * cheek.x, cheek.y, cheek.z); return .62 * exp(-dot(d, d) / 420.); }\nvoid main() {')
const vert = vertex.replace('varying vec2 vComb;', 'varying vec3 vP; varying vec2 vComb;').replace('vComb = comb;', 'vP = p; vComb = comb;')

/** A sphere made of six squares, so that hairs lie evenly on it: unit directions, with a place on the tile of hairs for each. */
function ball(n: number) {
  const dir: Vector3[] = [], comb: [number, number][] = [], index: number[] = [], quarter = Math.PI / 4
  for (let f = 0; f < 6; f++) { const o = dir.length; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const a = Math.tan((i / n * 2 - 1) * quarter), b = Math.tan((j / n * 2 - 1) * quarter), s = f % 2 ? -1 : 1, v = f < 2 ? new Vector3(a * s, b, s) : f < 4 ? new Vector3(s, b, -a * s) : new Vector3(a, s, -b * s); dir.push(v.normalize()); comb.push([i / n + f * .31, j / n + f * .17]) } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = o + j * (n + 1) + i; index.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1) } }
  return { dir, comb, index }
}
type Shape = { position: number[]; normal: number[]; comb: number[]; fur: number[]; pink: number[]; index: number[] }
/** How a body is built inside its fur, so that eyes and paws can be set on its surface. */
export interface Core { x: number; z: number; mid: number; up: number; down: number; fur: number }
export const core = (w: number, h: number, wild: number): Core => { const fur = w * .4 * (.6 + .4 * wild); return { x: w * 1.08 - fur * .66, z: w - fur * .66, mid: h * .43, up: h * .6 - fur * .66, down: h * .43 - fur * .12, fur } }
export const surface = (c: Core, x: number, y: number) => { const v = (y - c.mid) / (y > c.mid ? c.up : c.down); return c.z * Math.sqrt(Math.max(0, 1 - (x / c.x) ** 2 - v * v)) }
const smooth = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** A round body, a little lumpy, sitting down on the floor. The fur is shorter round the face and under it. */
export function body(c: Core, seed: number): Shape {
  const { dir, comb, index } = ball(14), out: Shape = { position: [], normal: [], comb: [], fur: [], pink: [], index }
  dir.forEach((d, i) => {
    const low = d.y < 0 ? -d.y : 0, lump = 1 + .035 * Math.sin(d.x * 5 + seed) * Math.cos(d.y * 4 + seed * 2) + .025 * Math.sin(d.z * 6 + seed * 3), broad = 1 + low * .2 * (1 - low), x = d.x * c.x * lump * broad, z = d.z * c.z * lump * broad, y = c.mid + d.y * (d.y > 0 ? c.up : c.down) * (d.y < 0 ? (1 - (1 - low) ** 1.62) / Math.max(low, .001) : lump)
    out.position.push(x, y, z); const n = new Vector3(d.x / c.x, d.y / (d.y > 0 ? c.up : c.down), d.z / c.z).normalize(); n.y = Math.max(n.y, -.18); n.normalize(); // nothing hangs through the floor
    out.normal.push(n.x, n.y, n.z); out.comb.push(comb[i][0], comb[i][1])
    const face = smooth(.5, .92, d.z) * smooth(-.35, .05, d.y) * (1 - smooth(.45, .75, d.y)); out.fur.push((1 - face * .64) * (1 - smooth(.5, .95, low) * .6) * (1 + .06 * smooth(.6, 1, d.y))); out.pink.push(0)
  }); return out
}
/** Small round things: paws, tails, dust. */
export function puffs(list: readonly { at: [number, number, number]; r: number; flat?: number }[]): Shape {
  const out: Shape = { position: [], normal: [], comb: [], fur: [], pink: [], index: [] }, { dir, comb, index } = ball(6)
  list.forEach((p, k) => { const o = out.position.length / 3; dir.forEach((d, i) => { out.position.push(p.at[0] + d.x * p.r, p.at[1] + d.y * p.r * (p.flat ?? 1), p.at[2] + d.z * p.r); out.normal.push(d.x, d.y, d.z); out.comb.push(comb[i][0] * p.r / 34 + k * .4, comb[i][1] * p.r / 34); out.fur.push(1); out.pink.push(0) }); out.index.push(...index.map(i => i + o)) }); return out
}
/** An ear: a soft flat leaf bent along its line, hollow and pink in front. */
export function ear(line: readonly [number, number][], wide: number, lop: boolean): Shape {
  const out: Shape = { position: [], normal: [], comb: [], fur: [], pink: [], index: [] }, path = new CatmullRomCurve3(line.map(([x, y]) => new Vector3(x, y, 0))), T = 18, A = 20, long = path.getLength()
  for (let j = 0; j <= T; j++) {
    const t = j / T, u = Math.min(.999, 1 - (1 - t) ** 1.35), at = path.getPointAt(u), g = path.getTangentAt(u), half = wide / 2 * (.66 + .34 * Math.sin(Math.min(u / .6, 1) * Math.PI / 2)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - .72) / .28) ** 2))
    for (let i = 0; i <= A; i++) {
      const a = i / A * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), hollow = s > 0 ? 1 - 1.15 * (1 - c * c) ** 2 : 1, z = s * half * .36 * hollow + (lop ? Math.sin(u * 2.2) * 14 : -u * u * 16)
      out.position.push(at.x - g.y * c * half, at.y + g.x * c * half, z); out.comb.push(u * long / 190, i / A * Math.max(1, Math.round(wide * 2 / 190 * 2)) / 2)
      const inside = s > 0 ? smooth(.2, .75, s) * smooth(.02, .24, u) * (1 - smooth(.8, .97, u)) : 0; out.pink.push(inside); out.fur.push(1 - inside * .62); out.normal.push(0, 0, 0)
    }
  }
  for (let j = 0; j < T; j++) for (let i = 0; i < A; i++) { const k = j * (A + 1) + i; out.index.push(k, k + 1, k + A + 2, k, k + A + 2, k + A + 1) }
  // Smooth outward directions, joined where the skin meets itself.
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(out.position), 3)); g.setIndex(out.index); g.computeVertexNormals(); const n = g.attributes.normal, v = new Vector3(), w = new Vector3(), mid = new Vector3()
  for (let j = 0; j <= T; j++) { const row = j * (A + 1); mid.set(0, 0, 0); for (let i = 0; i < A; i++) mid.add(v.fromArray(out.position, (row + i) * 3)); mid.divideScalar(A); v.fromBufferAttribute(n, row).add(w.fromBufferAttribute(n, row + A)).normalize(); n.setXYZ(row, v.x, v.y, v.z); n.setXYZ(row + A, v.x, v.y, v.z); if (j === T) { const e = path.getTangentAt(.999); for (let i = 0; i <= A; i++) n.setXYZ(row + i, e.x, e.y, 0) } }
  v.fromBufferAttribute(n, 5 * (A + 1)); w.fromArray(out.position, 5 * (A + 1) * 3).sub(path.getPointAt(Math.min(.999, 1 - (1 - 5 / T) ** 1.35))); const flip = v.dot(w) < 0 ? -1 : 1
  out.normal = Array.from(n.array as Float32Array, x => x * flip); if (flip < 0) for (let i = 0; i < out.index.length; i += 3) [out.index[i + 1], out.index[i + 2]] = [out.index[i + 2], out.index[i + 1]]; g.dispose(); return out
}
/** Give a shape its skins: the first is the solid body, the rest are hair. */
export function skins(s: Shape, count: number) {
  const make = (layers: number[]) => { const g = new InstancedBufferGeometry(); g.setIndex(s.index); for (const [k, n] of [['position', 3], ['normal', 3], ['comb', 2], ['fur', 1], ['pink', 1]] as const) g.setAttribute(k, new BufferAttribute(new Float32Array(s[k]), n)); g.setAttribute('layer', new InstancedBufferAttribute(new Float32Array(layers), 1)); g.instanceCount = layers.length; g.boundingSphere = new Sphere(new Vector3(0, 100, 0), 400); return g }
  return { solid: make([0]), hair: make(Array.from({ length: count }, (_, i) => ((i + 1) / count) ** 1.06)) }
}
export type Skins = ReturnType<typeof skins>
export interface Coat { color: string; tip: string; pink?: string; reach: number; thick?: number }
/** One furry thing: its solid body and its hair, sharing the light of whoever it belongs to. */
export class Fur {
  readonly meshes: Mesh[]; readonly own; private mats: ShaderMaterial[]
  constructor(readonly geometry: Skins, coat: Coat, light: Lamp, shared: { clock: { value: number }; sway: { value: Vector3 } }, order: number) {
    this.own = { hairs: { value: strands() }, color: { value: new Color(coat.color) }, tip: { value: new Color(coat.tip) }, rose: { value: new Color(coat.pink ?? coat.color) }, reach: { value: coat.reach }, thick: { value: coat.thick ?? 1 }, opacity: { value: 1 }, blush: { value: 0 }, cheek: { value: new Vector3() }, high: { value: 60 }, ...light, ...shared }
    this.mats = [false, true].map(hair => new ShaderMaterial({ vertexShader: vert, fragmentShader: fragment, uniforms: this.own, transparent: hair, depthWrite: !hair })); this.meshes = [geometry.solid, geometry.hair].map((g, i) => { const m = new Mesh(g, this.mats[i]); m.raycast = () => {}; m.renderOrder = i ? order : 0; return m })
  }
  dispose() { this.mats.forEach(m => m.dispose()) }
}
