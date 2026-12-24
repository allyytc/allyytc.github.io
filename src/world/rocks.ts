import { BufferAttribute, BufferGeometry, CatmullRomCurve3, IcosahedronGeometry, Mesh, ShaderMaterial, Vector3 } from 'three'
import type { Texture } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { mirrorUniforms } from './mirror'
import { groundHeight, seeded, sightAt, steppingStones, stream, streamDistance, trail, trailDistance, waterLevel } from './journey'
import { mood, painted, paintGLSL, reliefGLSL } from './mood'
import { greens, meadowGLSL } from './terrain'
import { tone } from './palette'

/** Boulders, stream stones, stepping stones and the flat slabs of the path, all in one mesh. */
export function createRocks(plan: Texture, compact: boolean) {
  const r = seeded(909), position: number[] = [], normal: number[] = [], moss: number[] = []
  const rock = (x: number, y: number, z: number, sx: number, sy: number, sz: number, mossy: number, detail = 3, flat = Infinity) => { // `flat`: worn level at this height, to stand on
    const ball = new IcosahedronGeometry(1, detail), p = ball.attributes.position, spin = r() * 6.28, seed = r() * 100, v = new Vector3()
    const planes = Array.from({ length: 9 }, () => new Vector3(r() - .5, (r() - .35) * .9, r() - .5).normalize()), cuts = planes.map(() => .6 + r() * .26)
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize()
      let k = 1 + .09 * Math.sin(v.x * 4 + seed) * Math.cos(v.z * 5 + seed)
      planes.forEach((n, j) => { const d = v.dot(n) * k; if (d > cuts[j]) k *= 1 - (1 - cuts[j] / d) * .85 }) // chiselled faces
      v.multiplyScalar(k); const X = v.x * sx, Z = v.z * sz
      p.setXYZ(i, x + X * Math.cos(spin) - Z * Math.sin(spin), Math.min(flat, y + v.y * sy), z + X * Math.sin(spin) + Z * Math.cos(spin))
    }
    // Half faceted, half smooth: planes stay readable without showing triangles.
    ball.deleteAttribute('normal'); ball.deleteAttribute('uv')
    const whole = mergeVertices(ball, 1e-4); whole.computeVertexNormals()
    const n = whole.attributes.normal, q = whole.attributes.position, order = whole.index!
    for (let i = 0; i < order.count; i++) { const k = order.getX(i); position.push(q.getX(k), q.getY(k), q.getZ(k)); normal.push(n.getX(k), n.getY(k), n.getZ(k)); moss.push(mossy) }
  }
  const stone = (x: number, z: number, s: number, mossy: number, sunk = .3) => { if (s > .16 && sightAt(x, z)[0] < .5 + s || trailDistance(x, z) < s * 1.4 + .3) return; /* the bunny needs the trail clear */ rock(x, groundHeight(x, z) + s * (.62 - sunk), z, s * (.9 + r() * .5), s * (.55 + r() * .3), s * (.8 + r() * .35), mossy, s > .5 ? 4 : 2) }
  // The wood: mossy boulders shouldering the trail.
  for (const [x, z, s] of [[-1.9, 41.6, .62], [-5.6, 40.6, .8], [-4.7, 39.6, .42], [1.5, 38.6, .5], [-1.7, 35.8, .7], [-2.6, 35, .36], [3.9, 34.4, .66], [2.9, 30.9, .56], [-1.5, 28.6, .62], [-4.4, 26.6, .85], [-.2, 24.6, .5], [-5, 22.4, .6], [-.3, 20.2, .55]] as const) stone(x, z, s, .85)
  for (let i = 0; i < (compact ? 40 : 95); i++) { const u = r() * .62, p = trail.getPointAt(u), t = trail.getTangentAt(u), off = (r() < .5 ? -1 : 1) * (.68 + r() * 2.6); stone(p.x - t.z * off, p.z + t.x * off, .08 + r() * .2, .5, .25) }
  // The stream: stones along both banks and in the water.
  for (let i = 0; i < (compact ? 70 : 130); i++) { const u = .12 + r() * .74, p = stream.getPointAt(u), t = stream.getTangentAt(u), off = (r() < .5 ? -1 : 1) * (.75 + r() * .85), x = p.x - t.z * off, z = p.z + t.x * off; if (trailDistance(x, z) > .75) stone(x, z, .12 + r() * r() * .62, .35, .34) }
  // Stepping stones where the trail crosses.
  for (const s of steppingStones) rock(s.x, waterLevel - .08, s.z, s.r * 1.22, .3, s.r * 1.12, .15, 4, s.top)
  // Slabs set into the path across the meadow.
  for (let i = 0; i < 46; i++) { const u = .62 + i / 46 * .345, p = trail.getPointAt(u), t = trail.getTangentAt(u), off = (r() - .5) * .62; if (streamDistance(p.x, p.z) < 1.5) continue; const x = p.x - t.z * off, z = p.z + t.x * off; rock(x, groundHeight(x, z) - .022, z, .2 + r() * .17, .06, .15 + r() * .12, 0, 2) }
  // Boulders settled round the cottage.
  for (const [x, z, s] of [[-5.6, 6.9, .42], [-6.3, 4.4, .6], [5.6, 3.2, .5], [5.8, -.6, .74], [6.2, -3.3, .5], [-1.0, 7.9, .24], [5.0, 6.9, .34], [4.75, 7.3, .2]] as const) stone(x, z, s, .55)
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3)); g.setAttribute('aMoss', new BufferAttribute(new Float32Array(moss), 1))
  const mesh = new Mesh(g, new ShaderMaterial({
    uniforms: { ...mood, uPlan: { value: plan }, uGreens: { value: greens() }, uStone: { value: painted('stone', { repeat: true }) },
      uTones: { value: [tone('leafShadow').lerp(tone('stoneDeep'), .3), tone('stoneDeep'), tone('stone'), tone('stoneLight'), tone('cloudLight')] } },
    vertexShader: /* glsl */`attribute float aMoss; varying vec3 vWorld, vN; varying float vMoss; void main() { vWorld = position; vN = normal; vMoss = aMoss; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */`
      ${paintGLSL}${reliefGLSL}${meadowGLSL}
      uniform sampler2D uStone; uniform vec3 uTones[5]; float streamNear(vec2 p) { return planAt(p).g * 4.; } varying vec3 vWorld, vN; varying float vMoss;
      void main() {
        vec3 n = normalize(vN); float s = mix(texture2D(uStone, vWorld.xy * .5).r, texture2D(uStone, vWorld.zx * .5).r, smoothstep(.3, .7, abs(n.y)));
        float pits = crumbs(vWorld * 1.6); n = embossed(n, vWorld, s * .5 + pits * .5, .03);
        float lit = sunAt(vWorld.xz, planAt(vWorld.xz).b), side = clamp(dot(n, uSun), 0., 1.);
        float v = (pits - .5) * .16 + .13 + s * .3 + side * .24 + lit * side * .52 + (n.y - .3) * .08;
        vec3 c = ramp5(v, uTones[0], uTones[1], uTones[2], uTones[3], uTones[4]);
        float moss = smoothstep(.42, .62, n.y * .55 + (texture2D(uNoise, vWorld.xz * .7).r - .5) * 1.1 + vMoss * .42 - .08);
        c = mix(c, meadowColor(.38 + s * .4, lit * (.5 + side * .5)), moss * step(.01, vMoss));
        c *= 1. - .45 * (1. - smoothstep(${(waterLevel - .02).toFixed(3)}, ${(waterLevel + .07).toFixed(3)}, vWorld.y)) * step(vMoss, .4);
        // Light thrown up by the ripples plays on stone close over the water.
        c += uTones[4] * caustic(vWorld.xz * 1.7 + vWorld.y * 2.) * lit * .3 * (1. - smoothstep(.02, .34, vWorld.y - ${waterLevel.toFixed(3)})) * smoothstep(3.2, 1.6, streamNear(vWorld.xz));
        gl_FragColor = vec4(haze(dusk(c, lit * side), distance(cameraPosition, vWorld), vWorld.y), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }))
  mesh.name = 'Painted stones'; mesh.raycast = () => {}; mesh.frustumCulled = false
  return mesh
}

export function createStream(plan: Texture) {
  const rows = 260, across = 6, half = 1.45, position: number[] = [], uv: number[] = [], index: number[] = [], long = (stream as CatmullRomCurve3).getLength()
  for (let i = 0; i <= rows; i++) {
    const u = i / rows, p = stream.getPointAt(u), t = stream.getTangentAt(u)
    for (let k = 0; k <= across; k++) { const o = (k / across - .5) * 2 * half; position.push(p.x - t.z * o, Math.min(waterLevel, groundHeight(p.x, p.z) + .32), p.z + t.x * o); uv.push(k / across * 2 - 1, u * long) }
    if (i < rows) for (let k = 0; k < across; k++) { const a = i * (across + 1) + k, b = a + across + 1; index.push(a, a + 1, b, b, a + 1, b + 1) }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(index); g.computeVertexNormals()
  const mesh = new Mesh(g, new ShaderMaterial({
    uniforms: { ...mood, uPlan: { value: plan }, uGreens: { value: greens() }, uBed: { value: [tone('path').lerp(tone('leafShadow'), .45), tone('pathLight')] }, ...mirrorUniforms, uTones: { value: [tone('waterDeep').lerp(tone('leafShadow'), .35), tone('waterDeep'), tone('water'), tone('skyPale'), tone('waterLight')] } },
    vertexShader: /* glsl */`varying vec2 vUv; varying vec3 vWorld; void main() { vUv = uv; vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */`
      ${paintGLSL}${meadowGLSL}
      uniform vec3 uTones[5], uBed[2]; uniform sampler2D uMirror; uniform mat4 uMirrorMatrix; uniform float uMirrorOn; varying vec2 vUv; varying vec3 vWorld;
      void main() {
        float flow = vUv.y * .9 - uTime * .55 * max(.25, uBreeze), lit = sunAt(vWorld.xz, planAt(vWorld.xz).b);
        float wob = (texture2D(uNoise, vec2(vUv.x * .12, vUv.y * .05)).r - .5) * .7;
        float a = texture2D(uNoise, vec2((vUv.x + wob) * .22, flow * .045)).g, b = texture2D(uNoise, vec2((vUv.x + wob) * .5 + .3, flow * .09 + .4)).b, c0 = texture2D(uNoise, vec2((vUv.x + wob) * 1.1, flow * .16)).a;
        vec3 view = normalize(cameraPosition - vWorld); float graze = pow(1. - clamp(view.y, 0., 1.), 2.);
        float v = .16 + a * .34 + graze * .3 + lit * .2; vec3 c = ramp5(v, uTones[0], uTones[1], uTones[2], uTones[3], uTones[4]);
        // Towards the banks one sees down to the gravel, with the sun's net of light moving over it.
        float shallow = smoothstep(.3, .92, abs(vUv.x) + (a - .5) * .5) * smoothstep(.12, .5, view.y), net = caustic(vWorld.xz * 1.15);
        vec3 bed = mix(uBed[0], uBed[1], crumbs(vWorld * 1.4) * .7 + lit * .25); c = mix(c, mix(bed, uTones[2], .35), shallow * .62); c += uTones[4] * net * lit * (.1 + shallow * .34) * smoothstep(.1, .45, view.y);
        // Long pale strokes riding the current, and foam where it meets the stones.
        float stroke = smoothstep(.62, .67, b * .6 + c0 * .42 + lit * .05); c = mix(c, uTones[4], stroke * (.35 + lit * .6) * (1. - .5 * uMirrorOn));
        float edge = smoothstep(.62, .84, abs(vUv.x) + (c0 - .5) * .4); c = mix(c, uTones[3], smoothstep(.0, .5, edge) * (1. - edge) * 1.6);
        c = haze(dusk(c, lit * (.4 + stroke * .6)), distance(cameraPosition, vWorld), vWorld.y);
        vec4 m = uMirrorMatrix * vec4(vWorld, 1.); vec2 ripple = vec2(b - .5, c0 - .5) * vec2(.05, .12);
        c = mix(c, texture2D(uMirror, m.xy / m.w + ripple).rgb, uMirrorOn * (.2 + .6 * pow(1. - clamp(view.y, 0., 1.), 2.5)) * (1. - stroke * .7));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }))
  mesh.name = 'Painted stream'; mesh.raycast = () => {}; mesh.frustumCulled = false
  return mesh
}
