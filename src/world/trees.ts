import { BufferAttribute, BufferGeometry, Color, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Sphere, Vector3 } from 'three'
import type { Texture } from 'three'
import { cameraGround, glades, groundHeight, seeded, smooth, streamDistance, trail, trailDistance } from './journey'
import { mood, painted, paintGLSL, reliefGLSL } from './mood'
import { meadowGLSL } from './terrain'
import { tone } from './palette'

export interface TreeSpot { x: number; z: number; height: number; radius: number; crown: number; kind: 'wood' | 'meadow' | 'far'; seed: number; tint: number }
const woodEdge = 19.5 // the wood ends here and the clearing begins

/** Where every tree stands. The view across the clearing to the cabin and the sky behind it stays open. */
export function plantTrees(compact: boolean): TreeSpot[] {
  const r = seeded(2024), spots: TreeSpot[] = []
  const free = (x: number, z: number, gap: number) => spots.every(t => Math.hypot(t.x - x, t.z - z) > gap + t.radius)
  const wood = (x: number, z: number, big: number) => spots.push({ x, z, height: 12.5 + r() * 5, radius: (.34 + r() * .34) * big, crown: 2.7 + r() * 1.3, kind: 'wood', seed: Math.floor(r() * 1e6) + 1, tint: r() })
  // Great trunks placed by hand beside the trail: they frame the opening view.
  for (const [x, z, big] of [[-7.4, 42.4, 1.75], [.8, 41.8, 1.35], [-8.6, 37.2, 1.5], [3.4, 37.4, 1.6], [-3.9, 36.6, 1.1], [-1.6, 32.2, 1.15], [5.2, 32.6, 1.45], [-5.6, 30.2, 1.6], [3.9, 27.4, 1.3], [-6.6, 24.6, 1.5], [2.7, 22.8, 1.55], [-6.9, 20.4, 1.2]] as const) wood(x, z, big)
  for (let i = 0; i < (compact ? 900 : 1700) && spots.length < (compact ? 62 : 104); i++) {
    const z = woodEdge - .5 + r() * 34, x = (r() - .5) * 50, d = trailDistance(x, z)
    if (d < 2.5 + r() * 1.4 || !free(x, z, 1.7 + r() * 1.4)) continue
    if (z > 45 && Math.abs(x + 4) < 5) continue // keep the camera's own starting place clear
    if (z < 25 && x > -1 && x < 10) continue // and the place you stand to look at the cottage
    wood(x, z, 1)
  }
  // Round-headed trees around the clearing.
  const meadow = (x: number, z: number, height: number, crown: number) => spots.push({ x, z, height, radius: height * .042, crown, kind: 'meadow', seed: Math.floor(r() * 1e6) + 1, tint: r() })
  for (const [x, z, h, c] of [
    [-11.2, -4.2, 8.6, 2.9], [-14.6, -8.2, 9.6, 3.3], [-9.2, -9, 7.4, 2.6], [-17.5, -1.5, 8.8, 3], [-16.4, 5.4, 9.4, 3.2], [-21, 9, 9, 3.1], [-13.4, 11.4, 8.2, 2.7],
    [8.4, -5.6, 8.8, 3], [11.8, -2.2, 9.8, 3.3], [10.2, -10.4, 8.4, 2.9], [15.4, -7, 9.6, 3.2], [15.8, 1.6, 8.8, 3], [18.6, 7, 9.6, 3.3], [12.8, 5.2, 7.4, 2.5], [22, -3, 9, 3.1],
  ] as const) meadow(x, z, h, c)
  for (let i = 0; i < 420 && spots.length < (compact ? 104 : 168); i++) {
    const x = (r() - .5) * 84, z = -40 + r() * 58, away = Math.hypot(x * .8, z)
    if (away < 19 || streamDistance(x, z) < 2.2 || (Math.abs(x) < 11 && z < -8) || !free(x, z, 3.4)) continue
    const h = 6.8 + r() * 4; meadow(x, z, h, h * (.31 + r() * .06))
  }
  return spots
}

interface Leafage { centre: number[]; normal: number[]; data: number[]; tree: number[] }
const up = new Vector3(0, 1, 0)

/** One merged mesh for all trunks and boughs, one instanced mesh for all leaf clumps. */
export function createTrees(spots: TreeSpot[], plan: Texture, compact: boolean) {
  const position: number[] = [], normal: number[] = [], uv: number[] = [], sway: number[] = [], index: number[] = []
  const leaves: Leafage = { centre: [], normal: [], data: [], tree: [] }
  const tube = (points: Vector3[], radii: number[], sides: number, height: number, phase: number, around: number) => {
    const start = position.length / 3; let run = 0
    points.forEach((p, i) => {
      const ahead = points[Math.min(points.length - 1, i + 1)].clone().sub(points[Math.max(0, i - 1)]).normalize()
      const side = new Vector3().crossVectors(ahead, Math.abs(ahead.y) > .95 ? new Vector3(1, 0, 0) : up).normalize(), other = new Vector3().crossVectors(side, ahead)
      if (i) run += p.distanceTo(points[i - 1])
      for (let k = 0; k <= sides; k++) {
        const a = k / sides * Math.PI * 2, n = side.clone().multiplyScalar(Math.cos(a)).addScaledVector(other, Math.sin(a))
        // The foot of a trunk spreads into roots; higher up it is only slightly out of round.
        const foot = i < 3 && sides > 7 ? 1 + Math.pow(1 - i / 3, 2) * (.55 + .5 * Math.max(0, Math.sin(a * 5 + phase))) : 1 + .08 * Math.sin(a * 3 + phase + i)
        position.push(p.x + n.x * radii[i] * foot, p.y + n.y * radii[i], p.z + n.z * radii[i] * foot)
        normal.push(n.x, n.y, n.z); uv.push(k / sides * around, run * .24 + phase); sway.push(Math.pow(Math.max(0, p.y - points[0].y * 0) / height, 2) * .22, phase)
        if (i < points.length - 1 && k < sides) { const q = start + i * (sides + 1) + k; index.push(q, q + sides + 1, q + 1, q + 1, q + sides + 1, q + sides + 2) }
      }
    })
  }
  const clump = (p: Vector3, n: Vector3, size: number, depth: number, t: { phase: number; tint: number }, limp: number, lit: number, r: () => number) => {
    leaves.centre.push(p.x, p.y, p.z); leaves.normal.push(n.x, n.y, n.z); leaves.data.push(size, (r() - .5) * 1.5, Math.floor(r() * 4), depth); leaves.tree.push(t.phase, limp, t.tint, lit)
  }
  /** A bough of leaves: clumps over the skin of a squashed ball, darker toward the middle and underside. */
  const crown = (c: Vector3, R: number, count: number, size: number, t: { phase: number; tint: number }, limp: number, lit: number, r: () => number, flat = .78, heart?: Vector3) => {
    for (let i = 0; i < count; i++) {
      const y = 1 - (i + .5) / count * 1.86, ring = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + r() * .7, q = .72 + r() * .34
      const n = new Vector3(Math.cos(a) * ring, y, Math.sin(a) * ring), p = c.clone().add(new Vector3(n.x * R * q, n.y * R * flat * q, n.z * R * q))
      const out = heart ? n.clone().lerp(p.clone().sub(heart).normalize(), .55).normalize() : n
      clump(p, out, size * (.78 + r() * .5), .5 + n.y * .5, t, limp, lit, r)
    }
  }
  for (const s of spots) {
    const r = seeded(s.seed), base = groundHeight(s.x, s.z) - .25, phase = r() * 6.28, t = { phase, tint: s.tint }
    const distant = s.kind === 'meadow' ? Math.hypot(s.x, s.z) > 24 : trailDistance(s.x, s.z) > 9
    const lean = new Vector3((r() - .5) * s.height * .12, 0, (r() - .5) * s.height * .08), bow = new Vector3((r() - .5) * .7, 0, (r() - .5) * .5)
    const at = (f: number) => new Vector3(s.x, base + s.height * f, s.z).addScaledVector(lean, f * f).addScaledVector(bow, Math.sin(f * Math.PI))
    const top = s.kind === 'wood' ? .92 : .66, rings = distant ? 5 : 11, steps = Array.from({ length: rings }, (_, i) => Math.pow(i / (rings - 1), 1.5) * top)
    tube(steps.map(at), steps.map(f => s.radius * (1 - f * (s.kind === 'wood' ? .62 : .8)) * (f < .02 ? 1.12 : 1)), distant ? 6 : s.kind === 'wood' ? 15 : 10, s.height, phase, s.kind === 'wood' ? Math.max(1, Math.round(s.radius * 3)) : 1)
    const bough = (f: number, a: number, long: number, rise: number) => {
      const from = at(f), tip = from.clone().add(new Vector3(Math.cos(a) * long, long * rise, Math.sin(a) * long)), mid = from.clone().lerp(tip, .5).add(new Vector3(0, -long * .08, 0)), w = s.radius * (1 - f * .6) * .3
      tube([from, mid, tip], [w, w * .62, w * .22], distant ? 4 : 6, s.height, phase, 1); return tip
    }
    if (s.kind === 'wood') {
      const near = !distant, count = near ? 5 : 2
      for (let i = 0; i < count; i++) { const tip = bough(.52 + i / count * .34, i * 2.4 + phase, s.crown * (.7 + r() * .3), .3); crown(tip, s.crown * .72, compact ? 9 : near ? 15 : 9, near ? 1.7 : 2.4, t, .5, .35, r, .6) }
      // Low sprays hang into the picture near the trail.
      if (near) for (let i = 0; i < 3; i++) { const a = i * 2.1 + phase * 2, f = .25 + r() * .2, tip = bough(f, a, 1.5 + r() * 1.4, .12); if (trailDistance(tip.x, tip.z) > 1.7 && !lens.some(e => Math.hypot(e[0] - tip.x, e[1] - tip.z) < 2)) crown(tip, .95, compact ? 7 : 11, .95, t, .8, glades.some(g => Math.hypot(g[0] - tip.x, g[1] - tip.z) < g[2] + 1.2) ? .9 : .18, r, .5) }
    } else {
      const heart = at(.6), R = s.crown, balls = distant ? 4 : 7, per = distant ? (compact ? 8 : 12) : compact ? 16 : 27
      crown(at(.72), R * .92, distant ? per : Math.round(per * 1.4), R * (distant ? .62 : .46), t, .42, 1, r, .86, heart)
      for (let i = 0; i < balls; i++) {
        const a = i / balls * 6.28 + phase, f = .5 + (i % 3) * .13 + r() * .06, tip = distant ? at(f).add(new Vector3(Math.cos(a) * R * .62, 0, Math.sin(a) * R * .62)) : bough(Math.max(.34, f - .14), a, R * .72, .34)
        crown(tip, R * (.5 + r() * .16), per, R * (distant ? .5 : .36), t, .6, 1, r, .8, heart)
      }
    }
  }
  const bushes = plantBushes(clump, compact); growIvy(clump, compact)
  const wood = new BufferGeometry()
  wood.setAttribute('position', new BufferAttribute(new Float32Array(position), 3)); wood.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3))
  wood.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); wood.setAttribute('aSway', new BufferAttribute(new Float32Array(sway), 2)); wood.setIndex(index)
  const trunks = new Mesh(wood, barkMaterial(plan)); trunks.name = 'Painted trunks'; trunks.frustumCulled = false
  const card = new PlaneGeometry(1, 1), leaf = new InstancedBufferGeometry(); leaf.index = card.index; leaf.setAttribute('position', card.attributes.position); leaf.setAttribute('uv', card.attributes.uv)
  leaf.setAttribute('aCentre', new InstancedBufferAttribute(new Float32Array(leaves.centre), 3)); leaf.setAttribute('aOut', new InstancedBufferAttribute(new Float32Array(leaves.normal), 3))
  leaf.setAttribute('aData', new InstancedBufferAttribute(new Float32Array(leaves.data), 4)); leaf.setAttribute('aTree', new InstancedBufferAttribute(new Float32Array(leaves.tree), 4))
  leaf.instanceCount = leaves.centre.length / 3; leaf.boundingSphere = new Sphere(new Vector3(0, 0, 0), 200)
  const canopy = new Mesh(leaf, leafMaterial(plan)); canopy.name = 'Painted leaves'; canopy.frustumCulled = false
  for (const m of [trunks, canopy]) m.raycast = () => {}
  return { trunks, canopy, count: leaf.instanceCount, bushes }
}

// Places the intro camera passes through: kept free of bushes.
const lens = Array.from({ length: 60 }, (_, i) => cameraGround(i / 60))
/** Whether something this wide would come between the camera (wide or phone) and the bunny. */
const sight = Array.from({ length: 90 }, (_, i) => { const u = i / 90, p = trail.getPointAt(u); return [1, 1.32].map(k => [...cameraGround(u, k), p.x, p.z] as const) }).flat()
const hides = (x: number, z: number, R: number) => sight.some(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(ax + dx * t - x, az + dz * t - z) < R * .8 + .25 })
function plantBushes(clump: (p: Vector3, n: Vector3, size: number, depth: number, t: { phase: number; tint: number }, limp: number, lit: number, r: () => number) => void, compact: boolean) {
  const r = seeded(77); let made = 0
  const bush = (x: number, z: number, R: number, lit: number, tint: number) => {
    if (hides(x, z, R)) return
    const phase = r() * 6.28, y = groundHeight(x, z), count = Math.round((compact ? 9 : 17) * (.7 + R * .5)); made++
    for (let i = 0; i < count; i++) {
      const v = 1 - (i + .5) / count, ring = Math.sqrt(1 - v * v), a = i * 2.39996 + phase, q = .7 + r() * .4, n = new Vector3(Math.cos(a) * ring, v + .1, Math.sin(a) * ring).normalize()
      clump(new Vector3(x + n.x * R * q, y + .12 * R + Math.max(.02, v) * R * .78 * q, z + n.z * R * q), n, R * (.62 + r() * .34), .25 + v * .75, { phase, tint }, .5, lit, r)
    }
  }
  // Undergrowth beside the trail, brightest where the sun gets in.
  for (let i = 0; i < 40; i++) for (const side of [-1, 1]) {
    const u = (i + r() * .8) / 40 * .66, p = trail.getPointAt(u), t = trail.getTangentAt(u), off = side * (1.75 + r() * 2.6), x = p.x - t.z * off, z = p.z + t.x * off
    if (trailDistance(x, z) < 1.35 || z < 18 || z > 45.4 || lens.some(e => Math.hypot(e[0] - x, e[1] - z) < 1.5)) continue
    const sun = Math.max(...glades.map(g => 1 - smooth(g[2] * .7, g[2] * 1.7, Math.hypot(g[0] - x, g[1] - z))))
    bush(x, z, .42 + r() * .5, .1 + sun * .95, r())
  }
  for (let i = 0; i < (compact ? 40 : 90); i++) { const x = (r() - .5) * 40, z = 20 + r() * 32; if (trailDistance(x, z) > 4.4) bush(x, z, .7 + r() * .8, .12, r()) }
  // Around the clearing and along the stream.
  for (const [x, z, R] of [[-7.9, -3.6, .9], [-6.4, 5.6, .7], [-5.5, 3.2, .6], [-9.3, 5.4, .8], [5.5, 5.9, .55], [5.4, 1.2, .6], [-5.2, 7.9, .42], [3.9, 7.0, .3], [-1.25, 7.6, .34], [6.4, -2.6, .85], [6.9, .4, .7], [8.3, 3, .9], [6.1, -4.6, 1], [9.6, 7.6, .7], [-12.6, 3.4, .9], [-5.4, 9.2, .5], [6.2, 10.6, .66], [-1.4, 13.6, .6], [7.4, 15, .8], [-4.4, 14.8, .8], [-15, 9, 1.1], [13, 9.6, .9], [-9, -6.6, 1.1], [3.2, -5.2, .9], [-2.6, -5.4, .9]] as const) bush(x, z, R, 1, r())
  for (let i = 0; i < (compact ? 26 : 60); i++) { const x = (r() - .5) * 60, z = -20 + r() * 38; if (Math.hypot(x * .8, z) > 13 && streamDistance(x, z) > 1.8 && trailDistance(x, z) > 2) bush(x, z, .7 + r() * .7, 1, r()) }
  return made
}

/** Ivy on the cottage: up the corners, over the door, along the eaves and across the tiles. */
function growIvy(clump: (p: Vector3, n: Vector3, size: number, depth: number, t: { phase: number; tint: number }, limp: number, lit: number, r: () => number) => void, compact: boolean) {
  const r = seeded(515), k = compact ? .55 : 1
  const climb = (points: readonly (readonly [number, number, number])[], out: readonly [number, number, number], width: number, count: number, size: number, tint: number, taper = .4) => {
    const phase = r() * 6.28, n0 = new Vector3(...out).normalize(), lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1], p[2] - points[i][2])), total = lengths.reduce((a, b) => a + b, 0)
    for (let i = 0; i < count * k; i++) {
      const along = Math.pow(r(), 1.25); let d = along * total, j = 0; while (j < lengths.length - 1 && d > lengths[j]) d -= lengths[j++]
      const a = points[j], b = points[j + 1], t = d / lengths[j], w = width * (1 - along * taper) * (r() + r() - 1), side = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize().cross(n0), s = size * (.62 + r() * .55) * (1 - along * .3) / Math.sqrt(k)
      const p = new Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t).addScaledVector(side, w).addScaledVector(n0, .04 + r() * .13)
      clump(p, n0.clone().add(new Vector3((r() - .5) * .9, .25 + (r() - .3) * .6, (r() - .5) * .5)).normalize(), s, .35 + r() * .55, { phase, tint: tint + (r() - .5) * .3 }, .22, 1, r)
    }
  }
  const front: [number, number, number] = [0, 0, 1], roof: [number, number, number] = [0, .72, .69]
  climb([[-1.42, -.2, 7.22], [-1.5, 2.2, 7.25], [-1.62, 4.2, 7.28], [-2.3, 5.3, 7.5], [-2.9, 6.3, 7.65]], front, .3, 105, .46, .35)
  climb([[-4.6, -.2, 7.25], [-4.5, 1.8, 7.25], [-4.62, 3.3, 7.25]], front, .3, 52, .44, .55, .6)
  climb([[-1.35, 1.9, 6.6], [-.5, 2.45, 6.8], [.5, 2.62, 6.95], [1.35, 2.5, 6.9], [1.5, 1.9, 6.65]], front, .16, 62, .32, .4, 0)
  climb([[4.22, -.2, 6.62], [4.2, 1.6, 6.66], [4.15, 2.6, 7.0], [3.6, 3.3, 6.6], [3.75, 4.3, 5.6]], [.25, .1, 1], .32, 92, .44, .5)
  climb([[4.4, -.2, 5.9], [4.42, 1.6, 5.7], [4.45, 3.2, 5.3], [4.5, 4.2, 4.6]], [1, 0, .1], .42, 64, .44, .4)
  climb([[-1.3, 3.0, 6.75], [-.9, 3.9, 5.75], [-1.0, 5.2, 4.4], [-.6, 6.2, 3.3]], roof, .4, 62, .42, .7)
  climb([[1.5, 2.66, 7.1], [2.4, 2.7, 7.08], [3.6, 2.66, 7.1]], roof, .12, 40, .34, .45, 0)
  climb([[-3.7, 6.2, .5], [-3.6, 7.6, .45], [-3.5, 8.9, .42]], front, .3, 34, .4, .6)
  climb([[4.75, 5.4, 3.7], [4.7, 6.6, 2.5], [4.6, 7.8, 1.2]], roof, .24, 36, .4, .5)
}

const barkMaterial = (plan: Texture) => new ShaderMaterial({
  uniforms: { ...mood, uPlan: { value: plan }, uGreens: { value: [tone('leaf'), tone('leaf'), tone('leaf'), tone('leaf'), tone('leaf')] as Color[] }, uBark: { value: painted('bark', { repeat: true }) },
    uTones: { value: [tone('leafShadow').lerp(tone('barkDeep'), .6), tone('barkDeep').lerp(tone('bark'), .55), tone('bark').lerp(tone('stone'), .25), tone('barkLit'), tone('barkLit').lerp(tone('cloudLight'), .5)] } },
  vertexShader: /* glsl */`
    ${paintGLSL}
    attribute vec2 aSway; varying vec2 vUv; varying vec3 vWorld, vN;
    void main() { vUv = uv; vN = normal; vec3 p = position; float g = gust(p.xz); p.xz += uWind * aSway.x * g * (.8 + sin(uTime * .9 + aSway.y) * .6); vWorld = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
  fragmentShader: /* glsl */`
    ${paintGLSL}${reliefGLSL}${meadowGLSL}
    uniform sampler2D uBark; uniform vec3 uTones[5]; varying vec2 vUv; varying vec3 vWorld, vN;
    void main() {
      float dist = distance(cameraPosition, vWorld), bark = texture2D(uBark, vUv).r;
      vec3 n = embossed(normalize(vN), vWorld, bark, .06); float side = dot(n, uSun);
      // Patches of sun fall across the trunk in flat, sharp-edged shapes.
      vec2 fall = vec2(dot(vWorld, vec3(.72, .12, -.68)), vWorld.y * .62 - dot(vWorld.xz, vec2(.2, .2)));
      float patch1 = smoothstep(.55, .585, dapple(fall * 1.35 + 3.) + (bark - .5) * .12) * smoothstep(-.15, .3, side);
      float open = 1. - planAt(vWorld.xz).b, reach = mix(smoothstep(.2, .75, open) * .55 + .45, 1., uDay) * smoothstep(9., 2., vWorld.y - 0.) ;
      float lit = clamp(patch1 * mix(reach, 1., uDay * .6), 0., 1.);
      float v = .1 + bark * .42 + clamp(side, -.4, 1.) * mix(.1, .28, uDay) + lit * .5 - .16 * (1. - smoothstep(0., 1.1, vWorld.y + .6));
      vec3 c = ramp5(v, uTones[0], uTones[1], uTones[2], uTones[3], uTones[4]);
      float moss = smoothstep(.5, .66, texture2D(uNoise, vWorld.xy * .3 + vWorld.z * .2).g + (1. - smoothstep(-.3, 2.4, vWorld.y)) * .22 - n.x * .12);
      c = mix(c, uGreens[0] * (.32 + bark * .75), moss * .55 * (1. - lit * .7));
      float rim = pow(1. - abs(dot(n, normalize(cameraPosition - vWorld))), 3.);
      c += uFogFar * rim * .1 * (1. - uDay);
      gl_FragColor = vec4(haze(dusk(c, lit * .95), dist, vWorld.y), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})

const leafMaterial = (plan: Texture) => new ShaderMaterial({
  side: DoubleSide,
  uniforms: { ...mood, uPlan: { value: plan }, uLeaf: { value: painted('leaf-clumps') },
    uGreens: { value: [tone('leafShadow'), tone('leafDeep'), tone('leafMid'), tone('leaf').lerp(tone('leafLight'), .35), tone('leafGlow')] },
    uWarm: { value: [tone('leafDeep').lerp(tone('leafShadow'), .4), tone('leafMid').lerp(tone('leafDeep'), .3), tone('leaf'), tone('leafLight'), tone('leafGlow').lerp(tone('gold'), .3)] } },
  vertexShader: /* glsl */`
    ${paintGLSL}
    attribute vec3 aCentre, aOut; attribute vec4 aData, aTree; varying vec2 vUv; varying vec3 vWorld, vOut; varying vec4 vInfo;
    void main() {
      vec3 c = aCentre; float g = gust(c.xz), own = aTree.x + dot(aCentre, vec3(1.7, 2.3, 1.1));
      // The bough swings with the gust, each clump a little late; leaves flutter fastest at the height of it.
      float swing = sin(uTime * (1.05 + aTree.y * .5) + aTree.x + c.y * .35) * .55 + .6;
      c.xz += uWind * g * swing * aTree.y * .34; c.y += sin(uTime * 1.7 + own) * .035 * g;
      float roll = aData.y + (sin(uTime * 2.3 + own * 1.7) * .07 + sin(uTime * 6.1 + own * 3.1) * .035) * g;
      float s = sin(roll), k = cos(roll); vec2 q = mat2(k, s, -s, k) * position.xy * aData.x * (1. + sin(uTime * 7.3 + own * 5.) * .018 * g);
      vec4 view = viewMatrix * vec4(c, 1.); q *= smoothstep(1.5, 3.1, -view.z); view.xy += q; view.z += aData.x * .12;
      vWorld = c; vOut = aOut; vInfo = vec4(aData.w, aTree.z, aTree.w, own);
      vUv = uv * .5 + vec2(mod(aData.z, 2.), floor(aData.z / 2.)) * .5;
      gl_Position = projectionMatrix * view;
    }`,
  fragmentShader: /* glsl */`
    ${paintGLSL}
    uniform sampler2D uLeaf; uniform vec3 uGreens[5], uWarm[5]; varying vec2 vUv; varying vec3 vWorld, vOut; varying vec4 vInfo;
    void main() {
      vec4 tex = texture2D(uLeaf, vUv); if (tex.a < .42) discard;
      float dist = distance(cameraPosition, vWorld), side = dot(normalize(vOut), uSun) * .5 + .5;
      float patch1 = smoothstep(.44, .56, dapple(vWorld.xz * .9 + vWorld.y * .4));
      float sun = vInfo.z * mix(.55 + patch1 * .45, .35 + patch1 * .65, uDay);
      float v = .02 + tex.r * .34 + side * side * .5 * mix(.5, 1., sun) + sun * .2 * tex.r + (vInfo.x - .6) * .24;
      vec3 c = mix(ramp5(v, uGreens[0], uGreens[1], uGreens[2], uGreens[3], uGreens[4]), ramp5(v, uWarm[0], uWarm[1], uWarm[2], uWarm[3], uWarm[4]), smoothstep(.35, .9, vInfo.y));
      // Light coming through leaves seen against the sun.
      float through = pow(max(0., dot(normalize(vWorld - cameraPosition), uSun)), 3.) * tex.r; c += uWarm[4] * through * .35 * sun;
      gl_FragColor = vec4(haze(dusk(c, clamp(sun * (.25 + v), 0., 1.) * smoothstep(.25, .7, sun)), dist, vWorld.y), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})
