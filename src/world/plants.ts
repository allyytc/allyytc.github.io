import { DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Sphere, Vector3 } from 'three'
import type { Texture } from 'three'
import { burrow, burrowYaw, glades, groundHeight, seeded, sightAt, smooth, streamDistance, trail, trailDistance } from './journey'
import { digSpot } from '../intro/follow'
import { mood, painted, paintGLSL } from './mood'
import { greens, meadowGLSL } from './terrain'

/** The cottage's own footprint, its wing and the doorstep. */
export const underHouse = (x: number, z: number) => (x > -4.8 && x < 4.5 && z > -3.5 && z < (x < -1.35 ? 7.35 : 6.72)) || (Math.abs(x - .5) < 1.25 && z < 7.55 && z > 6)
/** Grass tufts and flowers, thickest where the camera passes. Each stands in, and takes its colour from, the painted ground. */
export function createPlants(plan: Texture, compact: boolean) {
  const r = seeded(4242), grass: number[] = [], flowers: number[] = []
  const ok = (x: number, z: number, near = .62) => !underHouse(x, z) && trailDistance(x, z) > near && streamDistance(x, z) > 1.2 && Math.hypot(x - burrow.x - Math.sin(burrowYaw) * .45, z - burrow.z - Math.cos(burrowYaw) * .45) > .62
  const tuft = (x: number, z: number, size: number) => { if (z > 7 && size > .2) { const [off] = sightAt(x, z); size *= .55 + .45 * smooth(.25, .9, off) } grass.push(x, groundHeight(x, z) - .02, z, size, Math.floor(r() * 4), r() * 6.28, r() < .5 ? -1 : 1, 0) }
  const flower = (x: number, z: number, size: number, cell: number) => { if (z > 7 && size > .3) size *= .6 + .4 * smooth(.25, .9, sightAt(x, z)[0]); flowers.push(x, groundHeight(x, z) - .02, z, size, cell, r() * 6.28, r() < .5 ? -1 : 1, 0) }
  const along = compact ? 3400 : 8200
  for (let i = 0; i < along; i++) {
    const u = r(), p = trail.getPointAt(u), t = trail.getTangentAt(u), off = (r() < .5 ? -1 : 1) * (.55 + Math.pow(r(), 1.7) * 7), x = p.x - t.z * off + (r() - .5) * .5, z = p.z + t.x * off + (r() - .5) * .5
    if (ok(x, z)) tuft(x, z, (.2 + r() * .26) * (1 + smooth(1, 3.4, Math.abs(off)) * .5))
  }
  for (let i = 0; i < (compact ? 3400 : 9000); i++) { const x = (r() - .5) * 38 - 1, z = -7 + r() * 25; if (ok(x, z)) tuft(x, z, .17 + r() * .22) }
  // Short turf round the hole where the walk begins, low enough to hide nothing, so the ground there is never one flat green.
  for (let i = 0; i < (compact ? 1500 : 2600); i++) { const a = r() * 6.28, d = 1 + Math.pow(r(), .75) * 4.4, x = digSpot.x + Math.cos(a) * d, z = digSpot.z + Math.sin(a) * d; if (ok(x, z, .78)) tuft(x, z, .11 + r() * .085) }
  // A soft skirt of grass where the cottage meets the ground, the stream banks and the burrow.
  const walls: readonly (readonly [number, number, number, number])[] = [[-4.95, 7.5, -1.3, 7.5], [-1.2, 6.9, -.8, 7.0], [1.8, 6.95, 4.6, 6.95], [4.7, 6.8, 4.7, -3.4], [-4.95, 7.4, -4.95, 1]]
  for (const [x0, z0, x1, z1] of walls) { const n = Math.hypot(x1 - x0, z1 - z0) * (compact ? 9 : 24); for (let i = 0; i < n; i++) { const t = r(), x = x0 + (x1 - x0) * t + (r() - .5) * .34, z = z0 + (z1 - z0) * t + (r() - .5) * .34; if (!underHouse(x, z)) tuft(x, z, .24 + r() * .24) } }
  for (let i = 0; i < 260; i++) { const a = r() * 6.28, d = Math.sqrt(r()); { const x = 3.62 + Math.cos(a) * d * 1.3, z = 7.9 + Math.sin(a) * d * 1.3, front = (x - burrow.x) * Math.sin(burrowYaw) + (z - burrow.z) * Math.cos(burrowYaw), aside = Math.abs((x - burrow.x) * Math.cos(burrowYaw) - (z - burrow.z) * Math.sin(burrowYaw)); if (front < -.16 || aside > .62) tuft(x, z, .15 + r() * .15) } }
  // Flowers grow in drifts of one kind, never scattered evenly.
  const drift = (x: number, z: number, spread: number, count: number, cell: number, size: number) => { for (let i = 0; i < count; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * spread, X = x + Math.cos(a) * d * 1.5, Z = z + Math.sin(a) * d; if (ok(X, Z, .72)) flower(X, Z, size * (.75 + r() * .5), cell) } }
  for (let i = 0; i < 34; i++) { const u = i / 34 * .97, p = trail.getPointAt(u), t = trail.getTangentAt(u), off = (i % 2 ? -1 : 1) * (1.1 + r() * 1.7), deep = p.z > 20; drift(p.x - t.z * off, p.z + t.x * off, .8 + r() * .5, compact ? 8 : 15, deep ? [3, 1, 0, 5, 3][i % 5] : [0, 1, 2, 0, 4, 1][i % 6], .3) }
  for (const [x, z] of glades) drift(x + 1, z + .6, 1.6, compact ? 8 : 18, 3, .3)
  for (let i = 0; i < (compact ? 26 : 58); i++) { const x = (r() - .5) * 34, z = -6 + r() * 23; if (ok(x, z)) drift(x, z, .8 + r() * 1.3, compact ? 7 : 13, [0, 0, 2, 1, 4, 5, 0][i % 7], .25) }
  drift(4.75, 8.3, .4, 11, 0, .28); drift(2.5, 7.55, .28, 9, 1, .26); drift(3.8, 7.5, .5, 9, 2, .24)
  // Beds under the windows and round the corners of the cottage.
  for (const [x, z, s, n, kind] of [[2.1, 7.0, .3, 13, 1], [2.9, 7.05, .3, 13, 4], [4.2, 7.1, .35, 12, 0], [-3.5, 7.65, .34, 14, 2], [-2.4, 7.7, .34, 14, 0], [-1.0, 7.15, .22, 8, 1], [5.1, 5.6, .5, 14, 1], [5.1, 2.4, .5, 12, 5], [5.0, -.6, .5, 12, 0], [-5.3, 6, .5, 12, 1]] as const) drift(x, z, s, n, kind, .36)
  // Ferns and clover fill the wood floor.
  for (let i = 0; i < (compact ? 120 : 300); i++) { const x = (r() - .5) * 22, z = 19.5 + r() * 27; if (ok(x, z, 1.2)) flower(x, z, .42 + r() * .42, r() < .72 ? 7 : 6) }
  const build = (rows: number[], tall: number) => {
    const card = new PlaneGeometry(1, 1, 1, 3); card.translate(0, .5, 0)
    const g = new InstancedBufferGeometry(); g.index = card.index; g.setAttribute('position', card.attributes.position); g.setAttribute('uv', card.attributes.uv)
    const n = rows.length / 8, a = new Float32Array(n * 4), b = new Float32Array(n * 4)
    for (let i = 0; i < n; i++) { a.set(rows.slice(i * 8, i * 8 + 4), i * 4); b.set(rows.slice(i * 8 + 4, i * 8 + 8), i * 4) }
    g.setAttribute('aSpot', new InstancedBufferAttribute(a, 4)); g.setAttribute('aKind', new InstancedBufferAttribute(b, 4)); g.instanceCount = n; g.boundingSphere = new Sphere(new Vector3(), 200)
    g.userData.tall = tall; return g
  }
  const make = (rows: number[], color: boolean) => {
    const mesh = new Mesh(build(rows, 1), material(plan, color)); mesh.name = color ? 'Painted flowers' : 'Painted grass'; mesh.frustumCulled = false; mesh.raycast = () => {}; return mesh
  }
  return { grass: make(grass, false), flowers: make(flowers, true), count: (grass.length + flowers.length) / 8 }
}

const material = (plan: Texture, color: boolean) => new ShaderMaterial({
  side: DoubleSide, defines: color ? { FLOWER: 1 } : {},
  uniforms: { ...mood, uPlan: { value: plan }, uGreens: { value: greens() }, uMap: { value: color ? painted('flowers', { color: true }) : painted('grass') } },
  vertexShader: /* glsl */`
    ${paintGLSL}${meadowGLSL}
    attribute vec4 aSpot, aKind; varying vec2 vUv; varying vec4 vTone; varying float vDist, vHigh, vThrough;
    void main() {
      vec3 p = aSpot.xyz; vec3 look = cameraPosition - p; float dist = length(look); vec2 side = normalize(vec2(look.z, -look.x) + vec2(sin(aKind.y), cos(aKind.y)) * .25 * dist);
      #ifdef FLOWER
        float fade = 1. - smoothstep(34., 46., dist); float wide = aSpot.w * 1.5, tall = aSpot.w * 1.5;
      #else
        float fade = 1. - smoothstep(17., 27., dist + sin(aKind.y * 7.) * 3.); float wide = aSpot.w * 1.75, tall = aSpot.w * 1.45;
      #endif
      float h = position.y, g = gust(p.xz), bend = h * h * (g * (.5 + .22 * sin(uTime * 2.1 + aKind.y + p.x)) + .05 * sin(uTime * 4.3 + aKind.y * 3.) * uBreeze);
      p.xz += side * position.x * wide * aKind.z; p.y += h * tall * fade * (1. - bend * .35); p.xz += uWind * bend * tall * .85;
      float shade = planAt(aSpot.xz).b;
      vTone = vec4(meadowTone(aSpot.xz), sunAt(aSpot.xz, shade), aKind.y, g); vDist = dist; vHigh = p.y; vThrough = pow(max(0., dot(normalize(p - cameraPosition), normalize(uSun * vec3(1., .45, 1.)))), 3.) * h * vTone.y;
      #ifdef FLOWER
        vUv = (uv + vec2(mod(aKind.x, 4.), 1. - floor(aKind.x / 4.))) * vec2(.25, .5);
      #else
        vUv = vec2((uv.x + aKind.x) * .25, uv.y);
      #endif
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
    }`,
  fragmentShader: /* glsl */`
    ${paintGLSL}
    uniform vec3 uGreens[5]; uniform sampler2D uMap; varying vec2 vUv; varying vec4 vTone; varying float vDist, vHigh, vThrough;
    void main() {
      vec4 tex = texture2D(uMap, vUv); if (tex.a < .4) discard; float lit = vTone.y;
      #ifdef FLOWER
        vec3 c = tex.rgb * mix(vec3(.5, .62, .72), vec3(1.06, 1.04, .98), lit); float glow = max(tex.b, tex.r) > .5 ? .3 : 0.; lit = max(lit, glow);
      #else
        float v = vTone.x + (tex.r - .4) * .95 + vTone.w * .06; vec3 c = ramp5(v * .5 + lit * .46 - .06, uGreens[0], uGreens[1], uGreens[2], uGreens[3], uGreens[4]);
      #endif
      c += c * vec3(1.05, .9, .35) * vThrough * .55; // blades and petals glow with the sun behind them
      gl_FragColor = vec4(haze(dusk(c, lit), vDist, vHigh), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})
