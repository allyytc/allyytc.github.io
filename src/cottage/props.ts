import { CylinderGeometry, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, Sphere, Vector3 } from 'three'
import { seeded } from '../world/journey'
import { mood, painted, paintGLSL } from '../world/mood'
import { tone } from '../world/palette'
import { Builder } from './build'
import { hearth, indoorPaint, roomGLSL } from './paint'
import { room, windows } from './plan'

/** The small things that make the room lived in: trailing plants, a lantern, lights on a string, curtains, prints, a round rug and a few books. Decoration only. */
export function createProps() {
  const root = new Group(); root.name = 'Room details'; const r = seeded(808)
  const wood = new Builder(131), cloth = new Builder(137), leaf: number[] = [], out: number[] = [], pots = new Builder(139), blue = new Builder(151)
  const clump = (x: number, y: number, z: number, size: number, n: readonly number[]) => { leaf.push(x, y, z, size); out.push(n[0], n[1], n[2], Math.floor(r() * 4) + r() * .999) }
  // Baskets hanging from the ties, with ivy falling out of them.
  for (const [x, y, z, top, s] of [[-1.75, 3.42, 1.9, 4.5, 1], [.62, 3.78, -.1, 4.5, .8], [3.35, 3.2, 1.9, 4.5, .9]] as const) {
    const R = .2 * s, n = 9; for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, p = (t: number, k: number, h: number) => new Vector3(x + Math.cos(t) * R * k, y + h * s, z + Math.sin(t) * R * k); pots.quad(p(b, .62, -.2), p(a, .62, -.2), p(a, 1, 0), p(b, 1, 0), .12, .16, (i % 2) * .05); if (i % 3 === 0) wood.beam(p(a, .96, 0).toArray(), [x, top - .75 * s, z], .012, .012, { rough: 0, ends: false }) }
    wood.beam([x, top - .76 * s, z], [x, top, z], .014, .014, { rough: 0, ends: false })
    for (let i = 0; i < 16; i++) { const a = i * 2.4, d = R * (.4 + r() * .8); clump(x + Math.cos(a) * d, y + (.02 + r() * .16) * s, z + Math.sin(a) * d, (.24 + r() * .1) * s, [Math.cos(a) * .7, .7, Math.sin(a) * .7]) }
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + r(), long = (.3 + r() * .7) * s; for (let i = 0; i < 7; i++) { const t = i / 6; clump(x + Math.cos(a) * R * (1.05 + t * .12), y - t * long, z + Math.sin(a) * R * (1.05 + t * .12), (.17 - t * .06) * s, [Math.cos(a), .2, Math.sin(a)]) } }
  }
  // Ivy that has found its way in along the beams.
  const creep = (a: readonly number[], b: readonly number[], count: number, size: number, n: readonly number[]) => { for (let i = 0; i < count; i++) { const t = r(); clump(a[0] + (b[0] - a[0]) * t + (r() - .5) * .12, a[1] + (b[1] - a[1]) * t + (r() - .5) * .14, a[2] + (b[2] - a[2]) * t + (r() - .5) * .08, size * (.7 + r() * .6), n) } }
  creep([-3.7, 3.75, -2.6], [-1.3, 3.72, -2.62], 22, .2, [0, .3, 1]); creep([-3.62, 3.7, -2.6], [-3.62, 2.75, -2.6], 12, .17, [.3, .2, 1]); creep([3.62, 3.75, -2.6], [2.3, 3.78, -2.62], 13, .19, [0, .3, 1]); creep([3.74, 2.65, -.8], [3.74, 2.66, 1.1], 20, .19, [-1, .3, .2]); creep([3.76, 2.6, 1.05], [3.78, 1.5, 1.2], 11, .16, [-1, .3, .2])
  // Curtains, tied back.
  const drape = (z: number, dir: number, y0: number, y1: number) => { const n = 9, at = (i: number, y: number) => { const t = i / n, tie = Math.exp(-Math.pow((y - 1.35) / .42, 2)), wide = .46 * (1 - tie * .55); return new Vector3(room.x1 - .12 - Math.abs(Math.sin(t * 9.4)) * .05, y, z + dir * t * wide) }; const rows = 8; for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = y0 + (y1 - y0) * j / rows, b = y0 + (y1 - y0) * (j + 1) / rows, fold = Math.sin((i + .5) / n * 9.4) * .1 - .02, q = [at(i, a), at(i + 1, a), at(i + 1, b), at(i, b)]; if (dir > 0) cloth.quad(q[0], q[1], q[2], q[3], .08, .2, fold); else cloth.quad(q[1], q[0], q[3], q[2], .08, .2, fold) } }
  for (const w of windows.right) { drape(w.x0 - .16, 1, .72, 2.56); drape(w.x1 + .16, -1, .72, 2.56); wood.beam([room.x1 - .13, 2.58, w.x0 - .3], [room.x1 - .13, 2.58, w.x1 + .3], .035, .035, { rough: 0, facing: [1, 0, 0] }) }
  // A braided round rug between the door and the stairs.
  const rings = 7, seg = 40, cx = 1.05, cz = 3.0; for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) { const p = (a: number, q: number) => new Vector3(cx + Math.cos(a) * q, .018 + (k % 2) * .003, cz + Math.sin(a) * q), a = i / seg * 6.283, b = (i + 1) / seg * 6.283, q0 = k / rings * 1.12, q1 = (k + 1) / rings * 1.12; (k === 2 || k === 5 ? blue : cloth).quad(p(a, q1), p(a, q0), p(b, q0), p(b, q1), .1, .1, ((i % 2) - .5) * .06 + (k % 2) * .05) }
  // Mantel: books, a jug of flowers, a candle. Mantel top is found by eye from the hearth model.
  const mantel = 1.655, mx = -3.2
  for (const [i, [h, w, t]] of [[.24, .05, .1], [.27, .045, -.05], [.22, .06, .05], [.25, .04, -.12]].entries()) (i % 2 ? blue : pots).box(mx - .1, mantel, -.86 + i * .068, mx + .08, mantel + h, -.86 + i * .068 + w, t, .9, .003)
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = (i + 1) / 10 * 6.283, p = (t: number, q: number, y: number) => new Vector3(mx + Math.cos(t) * q, mantel + y, .52 + Math.sin(t) * q); cloth.quad(p(b, .05, 0), p(a, .05, 0), p(a, .085, .1), p(b, .085, .1), .1, .1, .04); cloth.quad(p(b, .085, .1), p(a, .085, .1), p(a, .05, .2), p(b, .05, .2), .1, .1, .08) }
  for (let i = 0; i < 9; i++) { const a = i * 2.4; clump(mx + Math.cos(a) * .07, mantel + .28 + r() * .1, .52 + Math.sin(a) * .07, .17, [Math.cos(a) * .5, .8, Math.sin(a) * .5]) }
  cloth.box(mx - .025, mantel, -.35, mx + .025, mantel + .13, -.3, .12, .9, .002)
  // Framed leaf studies between the board and the loft.
  for (const [x, y, w, h] of [[-.48, 2.92, .34, .44], [-.5, 1.72, .3, .38]] as const) { const z = room.z0 + .035; for (const [a, b] of [[[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z]], [[x - w / 2, y + h / 2, z], [x + w / 2, y + h / 2, z]], [[x - w / 2, y - h / 2, z], [x - w / 2, y + h / 2, z]], [[x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z]]]) wood.beam(a, b, .035, .04, { rough: .001 }); cloth.quad(new Vector3(x - w / 2, y - h / 2, z - .005), new Vector3(x + w / 2, y - h / 2, z - .005), new Vector3(x + w / 2, y + h / 2, z - .005), new Vector3(x - w / 2, y + h / 2, z - .005), .3, .3, .1); clump(x, y, z + .02, w * .82, [0, 0, 1]) }
  // Lights strung from beam to beam, and a lantern over the middle of the room.
  const glow = new MeshBasicMaterial({ color: '#ffe3a1' }), dots: Vector3[] = []
  for (const [a, b, dip] of [[new Vector3(-3.8, 4.36, 1.78), new Vector3(0, 4.4, 1.78), .5], [new Vector3(0, 4.4, 1.78), new Vector3(3.8, 4.36, 1.78), .5]] as const) { let last = a.clone(); const n = 13; for (let i = 1; i <= n; i++) { const t = i / n, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * dip; wood.beam(last.toArray(), p.toArray(), .009, .009, { rough: 0, ends: false, tone: -.2 }); if (i < n) dots.push(p.clone().add(new Vector3(0, -.04, 0))); last = p } }
  const pearl = new CylinderGeometry(.018, .026, .06, 6), beads = new InstancedMesh(pearl, glow, dots.length); beads.raycast = () => {}; for (const p of dots) { beads.setMatrixAt(dots.indexOf(p), new Matrix4().makeTranslation(p)) }
  const [lx, ly, lz] = [0, 3.05 - 4.6, 0], lamp = new Builder(157); lamp.beam([lx, ly + .3, lz], [lx, 0, lz], .016, .016, { rough: 0, ends: false }); for (const [y, s] of [[ly - .19, .1], [ly + .17, .11], [ly + .23, .07]] as const) lamp.box(lx - s, y, lz - s, lx + s, y + .035, lz + s, -.12, .8, 0); for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) lamp.beam([lx + p * .085, ly - .17, lz + q * .085], [lx + p * .085, ly + .18, lz + q * .085], .016, .016, { rough: 0, tone: -.1 })
  const flame = new Mesh(new CylinderGeometry(.045, .055, .2, 8), new MeshBasicMaterial({ color: '#ffd98c' })); flame.position.set(lx, ly - .03, lz); flame.raycast = () => {}
  const hanging = new Group(); hanging.name = 'Room lantern'; hanging.position.set(-.35, 4.6, 1.35); const cage = new Mesh(lamp.geometry(), indoorPaint('timber')); cage.raycast = () => {}; hanging.add(cage, flame)
  const card = new PlaneGeometry(1, 1), g = new InstancedBufferGeometry(); g.index = card.index; g.setAttribute('position', card.attributes.position); g.setAttribute('uv', card.attributes.uv); g.setAttribute('aSpot', new InstancedBufferAttribute(new Float32Array(leaf), 4)); g.setAttribute('aOut', new InstancedBufferAttribute(new Float32Array(out), 4)); g.instanceCount = leaf.length / 4; g.boundingSphere = new Sphere(new Vector3(0, 2, 1), 9)
  const leaves = new Mesh(g, new ShaderMaterial({ side: DoubleSide, uniforms: { ...mood, ...hearth, uLeaf: { value: painted('leaf-clumps') }, uTones: { value: [tone('leafShadow'), tone('leafDeep'), tone('leafMid'), tone('leaf'), tone('leafLight')] } },
    vertexShader: /* glsl */`attribute vec4 aSpot, aOut; varying vec2 vUv; varying vec3 vWorld, vOut; uniform float uTime, uBreeze;
      void main() { float k = floor(aOut.w), own = fract(aOut.w) * 6.28, roll = own * .25 + sin(uTime * .9 + own) * .03 * uBreeze, s = sin(roll), c = cos(roll); vec4 view = viewMatrix * vec4(aSpot.xyz, 1.); view.xy += mat2(c, s, -s, c) * position.xy * aSpot.w; vWorld = aSpot.xyz; vOut = aOut.xyz; vUv = uv * .5 + vec2(mod(k, 2.), floor(k / 2.)) * .5; gl_Position = projectionMatrix * view; }`,
    fragmentShader: /* glsl */`${paintGLSL}${roomGLSL}
      uniform sampler2D uLeaf; uniform vec3 uTones[5]; varying vec2 vUv; varying vec3 vWorld, vOut;
      void main() { vec4 t = texture2D(uLeaf, vUv); if (t.a < .42) discard; vec3 light = roomLight(vWorld, normalize(vOut)); vec3 c = ramp5(light.x * .75 + (t.r - .4) * .7 + light.y * .35, uTones[0], uTones[1], uTones[2], uTones[3], uTones[4]); gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); leaves.frustumCulled = false; leaves.raycast = () => {}
  for (const [b, paint] of [[wood, 'timber'], [cloth, 'plaster'], [pots, 'clay'], [blue, 'blue']] as const) { const m = new Mesh(b.geometry(), indoorPaint(paint)); m.raycast = () => {}; root.add(m) }
  root.add(beads, hanging, leaves)
  return root
}
