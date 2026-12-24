import { BufferAttribute, BufferGeometry, CanvasTexture, Color, Mesh, ShaderMaterial, LinearFilter } from 'three'
import type { Texture } from 'three'
import { bankHeight, dugOut, glades, groundHeight, landHeight, nearBank, smooth, streamDistance, trailDistance } from './journey'
import { mood, painted, paintGLSL } from './mood'
import { tone } from './palette'
import type { TreeSpot } from './trees'

let currentPlan: Texture | undefined
/** The ground plan of the world on screen, for things that walk on it. */
export const getPlan = () => currentPlan ?? (currentPlan = new CanvasTexture(document.createElement('canvas')))
export const area = { x0: -46, z0: -46, w: 92, d: 100 }
/** Ground plan baked once: red = distance to the trail, green = distance to the stream, blue = shade cast by trees. */
export function groundPlan(trees: TreeSpot[], compact: boolean): Texture {
  const scale = compact ? 5 : 8, w = area.w * scale, h = area.d * scale
  const shade = document.createElement('canvas'); shade.width = w; shade.height = h
  const s = shade.getContext('2d', { willReadFrequently: true })!; s.fillStyle = '#000'; s.fillRect(0, 0, w, h)
  const px = (x: number) => (x - area.x0) * scale, pz = (z: number) => (z - area.z0) * scale
  let seed = 7; const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const blot = (x: number, z: number, r: number, color: string) => { const g = s.createRadialGradient(px(x), pz(z), 0, px(x), pz(z), r * scale); g.addColorStop(0, color); g.addColorStop(.62, color); g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)')); s.fillStyle = g; s.beginPath(); s.arc(px(x), pz(z), r * scale, 0, 7); s.fill() }
  for (const t of trees) { // crowns throw loose groups of leaf shadow away from the sun
    const reach = t.height * .3
    for (let i = 0; i < 13; i++) { const a = random() * 6.28, d = Math.sqrt(random()) * t.crown; blot(t.x - reach * .7 + Math.cos(a) * d, t.z - reach * .72 + Math.sin(a) * d * .8, t.crown * (.3 + random() * .28), 'rgba(255,255,255,.42)') }
    blot(t.x, t.z, t.radius * 3.4, 'rgba(255,255,255,.7)')
  }
  for (const [x, z, r] of glades) for (let i = 0; i < 9; i++) { const a = random() * 6.28, d = Math.sqrt(random()) * r * .7; blot(x + Math.cos(a) * d, z + Math.sin(a) * d * .7, r * (.3 + random() * .35), 'rgba(0,0,0,.5)') }
  // Distances change slowly, so they are measured on a coarse grid and blended between.
  const cell = compact ? 3 : 4, gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, field = new Float32Array(gw * gh * 2)
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const x = area.x0 + i * cell / scale, z = area.z0 + j * cell / scale, k = (j * gw + i) * 2; field[k] = trailDistance(x, z) / 3 * 255; field[k + 1] = streamDistance(x, z) / 4 * 255 }
  const image = s.getImageData(0, 0, w, h), data = image.data
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const gx = (i + .5) / cell, gz = (j + .5) / cell, ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz, q = (iz * gw + ix) * 2, k = (j * w + i) * 4
    const at = (o: number) => Math.min(255, (field[q + o] * (1 - fx) + field[q + 2 + o] * fx) * (1 - fz) + (field[q + gw * 2 + o] * (1 - fx) + field[q + gw * 2 + 2 + o] * fx) * fz)
    data[k + 2] = data[k]; data[k] = at(0); data[k + 1] = at(1)
  }
  s.putImageData(image, 0, 0)
  const texture = new CanvasTexture(shade); texture.flipY = false; texture.generateMipmaps = false; texture.minFilter = LinearFilter
  return currentPlan = texture
}

/** GLSL shared by the ground and everything growing on it, so blades take exactly the colour of the ground they stand in. */
export const meadowGLSL = /* glsl */`
uniform sampler2D uPlan;
uniform vec3 uGreens[5];
vec3 planAt(vec2 p) { return textureLod(uPlan, (p - vec2(${area.x0}., ${area.z0}.)) / vec2(${area.w}., ${area.d}.), 0.).rgb; }
float sunAt(vec2 p, float shade) { // how much sun lands here: leaf shade broken up by moving dapple, plus slow cloud shadows
  float open = 1. - shade, d = dapple(p);
  float lit = smoothstep(.42, .6, open + (d - .5) * mix(1.5, .8, open));
  float cloud = smoothstep(.56, .74, textureLod(uNoise, p * .009 + uTime * .0016, 0.).g) * .5 * uDay;
  return lit * (1. - cloud) * mix(.8, 1., uDay);
}
float meadowTone(vec2 p) { float a = textureLod(uNoise, p * .035, 0.).r, b = textureLod(uNoise, p * .16 + .3, 0.).g; return .5 + (a - .5) * .5 + (b - .5) * .28; }
vec3 meadowColor(float v, float lit) { return ramp5(v * .5 + lit * .46 - .06, uGreens[0], uGreens[1], uGreens[2], uGreens[3], uGreens[4]); }
`
export const greens = () => [tone('leafShadow'), tone('leafDeep'), tone('leafMid').lerp(tone('leaf'), .25), tone('leaf').lerp(tone('leafLight'), .55), tone('leafLight').lerp(tone('leafGlow'), .6)]

export function createGround(plan: Texture, compact: boolean) {
  // Grid lines crowd together near the middle, where the camera travels.
  const nx = compact ? 90 : 150, nz = compact ? 120 : 200
  const position = new Float32Array((nx + 1) * (nz + 1) * 3), index: number[] = []
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx * 2 - 1, x = (u * .35 + u * u * u * .65) * 90, v = j / nz, z = v < .16 ? -110 + (v / .16) * 74 : -36 + (v - .16) / .84 * 96
    position.set([x, landHeight(x, z) - dugOut(x, z), z], (j * (nx + 1) + i) * 3)
    if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + nx + 1; index.push(a, b, a + 1, b, b + 1, a + 1) }
  }
  const geometry = new BufferGeometry(); geometry.setAttribute('position', new BufferAttribute(position, 3)); geometry.setIndex(index); geometry.computeVertexNormals()
  const material = new ShaderMaterial({
    uniforms: {
      ...mood, uPlan: { value: plan }, uGreens: { value: greens() },
      uMeadow: { value: painted('meadow', { repeat: true }) }, uEarth: { value: painted('earth', { repeat: true }) },
      uPath: { value: [tone('wood').lerp(tone('leafShadow'), .35), tone('path'), tone('pathLight')] as Color[] },
    },
    vertexShader: /* glsl */`varying vec3 vWorld; varying vec3 vNormal2; void main() { vWorld = (modelMatrix * vec4(position, 1.)).xyz; vNormal2 = normal; gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.); }`,
    fragmentShader: /* glsl */`
      ${paintGLSL}${meadowGLSL}
      uniform sampler2D uMeadow, uEarth; uniform vec3 uPath[3];
      varying vec3 vWorld; varying vec3 vNormal2;
      void main() {
        vec2 p = vWorld.xz; vec3 plan = planAt(p); float dist = distance(cameraPosition, vWorld);
        bool outside = p.y < -45. || abs(p.x) > 45.;
        float shade = outside ? 0. : plan.b, lit = sunAt(p, shade), edge = (texture2D(uNoise, p * .31).r - .5) * .9 + (texture2D(uNoise, p * 1.3).g - .5) * .35;
        float strokes = mix(texture2D(uMeadow, p * .21).r, texture2D(uMeadow, p * .083 + .37).r, smoothstep(4., 24., dist));
        float slope = clamp(dot(normalize(vNormal2), uSun), 0., 1.);
        vec3 c = meadowColor(meadowTone(p) + (strokes - .46) * .85 + (slope - .62) * .5, lit);
        if (!outside) {
          float trail = plan.r * 3. + edge * .5, bank = plan.g * 4. + edge * .55, e = texture2D(uEarth, p * .42).r;
          float dust = 1. - smoothstep(.42, .62, trail);
          dust *= 1. - .6 * smoothstep(.6, .85, texture2D(uNoise, p * .5 + .4).b); // grass creeping over the path
          vec3 earth = ramp3(.06 + lit * .58 + (e - .5) * .85, uPath[0], uPath[1], uPath[2]);
          c = mix(c, earth, max(dust, (1. - smoothstep(.95, 1.25, bank)) * .95));
          c *= 1. - .42 * (1. - smoothstep(0., .22, abs(trail - .62))) * (1. - lit * .6) * step(plan.r, .9);
          c = mix(c, uPath[0] * .5, 1. - smoothstep(.45, 1., bank));
        }
        gl_FragColor = vec4(haze(dusk(c, lit), dist, vWorld.y), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new Mesh(geometry, material); mesh.name = 'Painted ground'; mesh.raycast = () => {}
  // The bunny's bank is small and round, so it gets its own finer patch of the same ground.
  const n = 40, size = 3, spot: number[] = [], order: number[] = []
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = 3.62 + (i / n - .5) * size, z = 7.93 + (j / n - .5) * size, h = bankHeight(x, z); spot.push(x, groundHeight(x, z) + (h > .002 ? .004 : -.03) + Math.sin(x * 7 + z * 5) * .02 * smooth(1.1, .4, nearBank(x, z)), z); if (i < n && j < n) { const a = j * (n + 1) + i, b = a + n + 1; order.push(a, b, a + 1, b, b + 1, a + 1) } }
  const patch = new BufferGeometry(); patch.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); patch.setIndex(order); patch.computeVertexNormals()
  const mound = new Mesh(patch, material); mound.name = 'Burrow bank'; mound.raycast = () => {}; mesh.add(mound)
  return mesh
}
export { smooth }
