import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Matrix4, Path, Shape, ShapeGeometry, Vector3 } from 'three'
import { seeded } from '../world/journey'

const A = new Vector3(), B = new Vector3(), C = new Vector3(), D = new Vector3(), N = new Vector3()
/** Collects boards, beams and walls into one geometry per paint. `tone` shifts a piece lighter or darker; `drop` is the distance below an overhang. */
export class Builder {
  position: number[] = []; normal: number[] = []; uv: number[] = []; info: number[] = []; index: number[] = []
  private r: () => number
  constructor(seed: number) { this.r = seeded(seed) }
  quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, u: number, v: number, tone = 0, drop = [9, 9, 9, 9], offset = [0, 0]) {
    const start = this.position.length / 3; N.subVectors(b, a).cross(D.subVectors(d, a)).normalize()
    for (const [i, p] of [a, b, c, d].entries()) { this.position.push(p.x, p.y, p.z); this.normal.push(N.x, N.y, N.z); this.uv.push((i === 1 || i === 2 ? u : 0) + offset[0], (i > 1 ? v : 0) + offset[1]); this.info.push(tone, drop[i]) }
    this.index.push(start, start + 1, start + 2, start, start + 2, start + 3)
  }
  /** A hewn length of timber (or a stone, or a board) from one point to another. Grain always runs along it. */
  beam(from: readonly number[], to: readonly number[], width: number, depth: number, { tone = (this.r() - .5) * .16, drop = 9, facing = [0, 0, 1], rough = .012, grain = [.7, .4], ends = true }: { tone?: number; drop?: number; facing?: readonly number[]; rough?: number; grain?: readonly number[]; ends?: boolean } = {}) {
    const a = new Vector3(...(from as [number, number, number])), b = new Vector3(...(to as [number, number, number])), along = b.clone().sub(a), long = along.length(); along.normalize()
    const out = new Vector3(...(facing as [number, number, number])); out.addScaledVector(along, -out.dot(along)).normalize(); const side = new Vector3().crossVectors(along, out)
    const ring = (at: Vector3) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, o]) => at.clone().addScaledVector(side, s * (width / 2 + (this.r() - .5) * rough * 2)).addScaledVector(out, o * (depth / 2 + (this.r() - .5) * rough * 2)))
    const p = ring(a), q = ring(b), off = [this.r(), this.r()]
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, w = (i % 2 ? depth : width) * grain[0]; this.quad(p[j], p[i], q[i], q[j], w, long * grain[1], tone, [drop, drop, drop, drop], [off[0] + i * .27, off[1]]) }
    if (ends) { this.quad(p[0], p[1], p[2], p[3], width * grain[0], depth * grain[0], tone - .1, [drop, drop, drop, drop], off); this.quad(q[3], q[2], q[1], q[0], width * grain[0], depth * grain[0], tone - .02, [drop, drop, drop, drop], off) }
  }
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tone = 0, scale = .5, rough = 0) {
    const j = () => (this.r() - .5) * rough * 2, v = (x: number, y: number, z: number) => new Vector3(x + j(), y + j(), z + j())
    const c = [v(x0, y0, z0), v(x1, y0, z0), v(x1, y1, z0), v(x0, y1, z0), v(x0, y0, z1), v(x1, y0, z1), v(x1, y1, z1), v(x0, y1, z1)], w = (x1 - x0) * scale, h = (y1 - y0) * scale, d = (z1 - z0) * scale, off = [this.r(), this.r()], far = [9, 9, 9, 9]
    for (const [a, b, e, f, u, t] of [[4, 5, 6, 7, w, h], [1, 0, 3, 2, w, h], [5, 1, 2, 6, d, h], [0, 4, 7, 3, d, h], [7, 6, 2, 3, w, d], [0, 1, 5, 4, w, d]] as const) this.quad(c[a], c[b], c[e], c[f], u, t, tone, far, off)
  }
  /** A stone worn smooth at its corners, filling the given box a little unevenly. */
  rock(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tone = 0, { round = .34, rough = .05, matrix, steps = 5 }: { round?: number; rough?: number; matrix?: Matrix4; steps?: number } = {}) {
    const n = steps, seed = this.r() * 40, mid = new Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), half = new Vector3((x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2), start = this.position.length / 3, off = [this.r(), this.r()], small = Math.min(half.x, half.y, half.z)
    const axes = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]] as const
    for (const [k, [u, v, w, side]] of axes.entries()) {
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
        // A box with its edges rolled over: move each point toward the core and push it out again along the way it faces.
        const c = [0, 0, 0]; c[u] = (i / n * 2 - 1) * side; c[v] = j / n * 2 - 1; c[w] = side; const h = [half.x, half.y, half.z], q = Math.min(small * .98, small * round * 2)
        A.set(...(c.map((t, d) => Math.sign(t) * Math.pow(Math.abs(t), .8) * h[d]) as [number, number, number])); B.set(...(A.toArray().map((t, d) => Math.max(-(h[d] - q), Math.min(h[d] - q, t))) as [number, number, number])); C.subVectors(A, B); if (C.lengthSq() < 1e-9) C.setComponent(w, side); C.normalize()
        const wob = 1 + rough * (Math.sin(C.x * 5 + seed + A.y * 6) + Math.sin(C.y * 4 + seed * 1.7 + A.x * 7) + Math.sin(C.z * 6 + seed * .6)) / 1.5; A.copy(B).addScaledVector(C, q).multiplyScalar(wob).add(mid); D.copy(C); if (matrix) { A.applyMatrix4(matrix); D.transformDirection(matrix) }
        this.position.push(A.x, A.y, A.z); this.normal.push(D.x, D.y, D.z); this.uv.push((A.getComponent(u) + A.getComponent(w) * .3) * .6 + off[0], (A.getComponent(v) + A.getComponent(w) * .2) * .6 + off[1]); this.info.push(tone, 9)
      }
      const o = start + k * (n + 1) ** 2
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i; this.index.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1) }
    }
  }
  /** A root or branch: round, tapering, knuckled here and there. */
  root(points: readonly Vector3[], radius: (t: number) => number, tone = 0, knots = .12, sides = 10) {
    const curve = new CatmullRomCurve3([...points], false, 'centripetal'), n = Math.max(6, points.length * 4), long = curve.getLength(), start = this.position.length / 3, seed = this.r() * 30, off = this.r(), out = new Vector3(0, 0, 1), side = new Vector3()
    for (let i = 0; i <= n; i++) {
      const t = i / n; curve.getPointAt(t, A); curve.getTangentAt(t, B); out.addScaledVector(B, -out.dot(B)).normalize(); side.crossVectors(B, out)
      for (let k = 0; k <= sides; k++) { const a = k / sides * Math.PI * 2, r = radius(t) * (1 + knots * (Math.sin(a * 3 + t * 9 + seed) + Math.sin(a * 2 - t * 14 + seed * 2) * .8)); C.set(0, 0, 0).addScaledVector(side, Math.cos(a)).addScaledVector(out, Math.sin(a)); this.position.push(A.x + C.x * r, A.y + C.y * r, A.z + C.z * r); this.normal.push(C.x, C.y, C.z); this.uv.push(k / sides * .32 + off, t * long * .5 + off); this.info.push(tone + Math.sin(a * 3 + t * 9 + seed) * .05, 9) }
      if (i < n) for (let k = 0; k < sides; k++) { const a = start + i * (sides + 1) + k, b = a + sides + 1; this.index.push(a, a + 1, b + 1, a, b + 1, b) }
    }
  }
  /** A flat outline with holes, placed by a matrix. Texture runs in metres; `eave` gives the overhang height above each point. */
  shape(shape: Shape, matrix: Matrix4, scale: number, tone = 0, eave?: (x: number, y: number) => number, turned = false) {
    const g = new ShapeGeometry(shape, 14), p = g.attributes.position, start = this.position.length / 3, n = new Vector3(0, 0, 1).transformDirection(matrix)
    for (let i = 0; i < p.count; i++) { A.set(p.getX(i), p.getY(i), 0); this.uv.push((turned ? A.y : A.x) * scale, (turned ? A.x : A.y) * scale); this.info.push(tone, eave ? eave(A.x, A.y) : 9); B.copy(A).applyMatrix4(matrix); this.position.push(B.x, B.y, B.z); this.normal.push(n.x, n.y, n.z) }
    for (let i = 0; i < g.index!.count; i++) this.index.push(start + g.index!.getX(i))
    g.dispose(); C.set(0, 0, 0)
  }
  geometry() {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.position), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(this.normal), 3))
    g.setAttribute('uv', new BufferAttribute(new Float32Array(this.uv), 2)); g.setAttribute('aInfo', new BufferAttribute(new Float32Array(this.info), 2)); g.setIndex(this.index); return g
  }
}
export const outline = (points: readonly (readonly number[])[]) => { const s = new Shape(); points.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s }
export const hole = (o: { x0: number; x1: number; y0: number; y1: number; round?: boolean }) => { const p = new Path(); if (o.round) return arch(p, (o.x0 + o.x1) / 2, o.x1 - o.x0, o.y1, o.y0); p.moveTo(o.x0, o.y0); p.lineTo(o.x0, o.y1); p.lineTo(o.x1, o.y1); p.lineTo(o.x1, o.y0); p.closePath(); return p }
export const roundHole = (x: number, y: number, r: number) => { const p = new Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p }
/** A door-shaped outline: straight sides and a half-round head. */
export const arch = <T extends Path>(path: T, x: number, width: number, height: number, foot = 0) => { const r = width / 2; path.moveTo(x - r, foot); path.lineTo(x - r, height - r); path.absarc(x, height - r, r, Math.PI, 0, true); path.lineTo(x + r, foot); path.closePath(); return path }
