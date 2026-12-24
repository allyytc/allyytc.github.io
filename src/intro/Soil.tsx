import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, CircleGeometry, Color, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, Quaternion, ShaderMaterial, Vector3 } from 'three'
import { groundHeight, seeded } from '../world/journey'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { mood, paintGLSL, reliefGLSL } from '../world/mood'
import { digSpot, eye, follow, moments } from './follow'

const LUMPS = 210, LOOSE = 46, G = 9.8
export const earth = ['#3f2718', '#4c301e', '#5a3a25', '#66442c', '#744f34']
/** One crumb of earth, and how it is painted. */
export function earthLump() {
  const ball = new IcosahedronGeometry(1, 2); ball.deleteAttribute('normal'); ball.deleteAttribute('uv'); const stone = mergeVertices(ball, 1e-3); const p = stone.attributes.position, v = new Vector3()
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .2 * Math.sin(v.x * 4.1 + 1) * Math.cos(v.y * 3.3 + v.z * 3.7) + .11 * Math.sin(v.x * 9 + v.y * 7) * Math.sin(v.z * 8 + 2); p.setXYZ(i, v.x * k, v.y * k * .8, v.z * k) } stone.computeVertexNormals()
  const paint = new ShaderMaterial({ uniforms: { ...mood },
    vertexShader: 'varying vec3 vW, vN, vC; void main() { mat4 m = modelMatrix * instanceMatrix; vec4 w = m * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(m) * normal); vC = instanceColor; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${paintGLSL}${reliefGLSL} varying vec3 vW, vN, vC; void main() { float g = texture2D(uNoise, vW.xz * 2.6 + vW.y * 1.7).g * .3 + texture2D(uNoise, vW.xz * 7. + vW.y * 5.).a * .3 + texture2D(uNoise, vW.xy * 17. + vW.z * 13.).r * .4; vec3 n = embossed(normalize(vN), vW, g, .05); float side = smoothstep(-.5, .95, dot(n, uSun) + (g - .5) * .9); vec3 c = vC * mix(vec3(.5, .52, .66), vec3(1.55, 1.36, 1.05), side) * (.6 + g * .8); gl_FragColor = vec4(haze(dusk(c, side * .75 + .1), distance(cameraPosition, vW), vW.y), 1.);
      #include <colorspace_fragment>
    }` })
  return { stone, paint }
}
/** The mound the bunny comes up through: lumps that stir, crumbs that roll away, and what it kicks up as it springs out and shakes itself. */
export default function Soil({ still }: { still: boolean }) {
  const { group, lumps, loose, dispose } = useMemo(() => {
    const group = new Group(); group.name = 'Dug soil'
    const { stone, paint } = earthLump()
    const lumps = new InstancedMesh(stone, paint, LUMPS), loose = new InstancedMesh(stone, paint, LOOSE), r = seeded(77), c = new Color()
    for (const m of [lumps, loose]) { m.frustumCulled = false; m.raycast = () => {}; for (let i = 0; i < m.count; i++) m.setColorAt(i, c.set(earth[Math.floor(r() * earth.length)])); group.add(m) }
    // The turned earth round the hole, and the dark of the hole itself.
    const patch = new Mesh(new CircleGeometry(1, 40), new ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { ...mood, uOpen: { value: 0 } },
      vertexShader: 'varying vec2 vP; varying vec3 vW; void main() { vP = position.xy; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `${paintGLSL} uniform float uOpen; varying vec2 vP; varying vec3 vW; void main() { float d = length(vP), g = texture2D(uNoise, vW.xz * 1.3).r, f = texture2D(uNoise, vW.xz * 4.).b; float a = smoothstep(1., .62, d + (g - .5) * .5); vec3 c = mix(vec3(.38, .23, .13), vec3(.2, .11, .06), smoothstep(.3, .7, f)); float hole = smoothstep(.36, .27, d + (f - .5) * .06) * uOpen; c = mix(c, vec3(.05, .026, .016), hole); gl_FragColor = vec4(haze(mix(dusk(c, .35), c, .6), distance(cameraPosition, vW), vW.y), a);
        #include <colorspace_fragment>
      }` })); patch.rotation.x = -Math.PI / 2; patch.position.set(digSpot.x, digSpot.y + .035, digSpot.z); patch.raycast = () => {}; group.add(patch)
    // The heap itself: a ring of thrown-up earth, lower on the side you look from, falling into the hole.
    const spokes = 56, rings = 16, at: number[] = [], order: number[] = []
    for (let j = 0; j <= rings; j++) for (let i = 0; i <= spokes; i++) { const a = i / spokes * Math.PI * 2, d = .14 + j / rings * .66; at.push(Math.cos(a) * d, 0, Math.sin(a) * d); if (i < spokes && j < rings) { const k = j * (spokes + 1) + i; order.push(k, k + 1, k + spokes + 1, k + 1, k + spokes + 2, k + spokes + 1) } }
    const ring = new BufferGeometry(); ring.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); ring.setIndex(order)
    const heap = new Mesh(ring, new ShaderMaterial({ uniforms: { ...mood, uEye: { value: eye }, uSwell: { value: 0 }, uOpen: { value: 0 } },
      vertexShader: `${paintGLSL} uniform float uEye, uSwell, uOpen; varying vec3 vW, vN; varying float vD;
        float high(vec2 p) { float d = length(p), front = .5 + .5 * dot(p / max(d, .001), vec2(sin(uEye), cos(uEye))), n = textureLod(uNoise, p * .9 + .3, 0.).r * .7 + textureLod(uNoise, p * 2.7, 0.).g * .3; float rim = exp(-pow((d - .37) / .17, 2.)) * .17 * (1. - .62 * front), dome = (1. - smoothstep(.1, .5, d)) * .15 * (1. - uOpen); return (rim + dome) * uSwell * (.55 + n * .9) - .05 * smoothstep(.55, .8, d) - .06 * uOpen * (1. - smoothstep(.16, .3, d)); }
        void main() { float e = .02; vec2 p = position.xz; float h = high(p); vN = normalize(vec3(high(p - vec2(e, 0.)) - high(p + vec2(e, 0.)), 2. * e, high(p - vec2(0., e)) - high(p + vec2(0., e)))); vD = length(p); vec4 w = modelMatrix * vec4(p.x, h, p.y, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `${paintGLSL}${reliefGLSL} uniform float uOpen; varying vec3 vW, vN; varying float vD; void main() { float g = texture2D(uNoise, vW.xz * 3.1).g * .35 + texture2D(uNoise, vW.xz * 8.).a * .3 + texture2D(uNoise, vW.xz * 21.).b * .35; vec3 n = embossed(normalize(vN), vW, g, .04); float side = smoothstep(-.3, 1., dot(n, uSun) + (g - .5) * .9); vec3 c = mix(vec3(.13, .07, .045), vec3(.46, .275, .155), side) * (.65 + g * .7); c = mix(c, vec3(.05, .026, .016), uOpen * smoothstep(.31, .2, vD + (g - .5) * .06)); gl_FragColor = vec4(haze(mix(dusk(c, side * .7), c, .4), distance(cameraPosition, vW), vW.y), 1.);
        #include <colorspace_fragment>
      }` })); heap.position.set(digSpot.x, digSpot.y + .035, digSpot.z); heap.frustumCulled = false; heap.raycast = () => {}; group.add(heap)
    return { group, lumps, loose, patch, dispose: () => { stone.dispose(); paint.dispose(); patch.geometry.dispose(); ring.dispose(); heap.material.dispose(); patch.material.dispose(); lumps.dispose(); loose.dispose() } }
  }, [])
  useEffect(() => dispose, [dispose])
  const bits = useMemo(() => {
    const r = seeded(31)
    return {
      lumps: Array.from({ length: LUMPS }, (_, i) => { const a = i * 2.39996 + r() * .5, q = .2 + Math.sqrt(r()) * .4; return { a, q, s: (.016 + r() ** 3 * .066) * (q > .5 ? .75 : 1), t: r() * 6.28, roll: i % 5 === 0 ? .25 + r() * .55 : 0, when: .02 + r() * .3, axis: new Vector3(r() - .5, r() - .5, r() - .5).normalize() } }),
      loose: Array.from({ length: LOOSE }, (_, i) => ({ a: r() * 6.28, out: .5 + r() * 1.3, up: 1.5 + r() * 1.9, s: .014 + r() * .032, when: i < 9 ? .36 + r() * .03 : i < 22 ? .79 + r() * .015 : .915 + (i - 22) * .0055, body: i >= 22, spin: 5 + r() * 12, axis: new Vector3(r() - .5, r() - .5, r() - .5).normalize() })),
    }
  }, [])
  const m = useMemo(() => new Matrix4(), []), q = useMemo(() => new Quaternion(), []), at = useMemo(() => new Vector3(), []), size = useMemo(() => new Vector3(), [])
  useFrame(({ clock }) => {
    const d = follow.dig, t = still ? 0 : clock.elapsedTime, swell = .42 + .58 * Math.min(1, d / .24), patch = group.children[2] as Mesh<CircleGeometry, ShaderMaterial>, heap = group.children[3] as Mesh<BufferGeometry, ShaderMaterial>, open = Math.min(1, Math.max(0, (d - .1) / .2))
    // Alive before anyone scrolls: every few seconds something moves under there.
    const beat = t % 3.4, stir = still ? 0 : Math.max(Math.max(0, Math.sin(beat * 2.2)) * (beat < 1.43 ? 1 : 0) * (d < .3 ? 1 : 0), moments.crouch(d), d > .02 && d < .4 ? .55 : 0)
    patch.scale.setScalar(.72 + .22 * swell); patch.material.uniforms.uOpen.value = heap.material.uniforms.uOpen.value = open; heap.material.uniforms.uSwell.value = swell * (1 + stir * .05)
    const emerged = moments.ears(d) * .8 + moments.head(d) * .2
    bits.lumps.forEach((b, i) => {
      const go = b.roll * Math.min(1, Math.max(0, (d - b.when) / .16)), away = b.q + go * go * (3 - 2 * go) / Math.max(b.roll, .01) * (b.roll ? 1 : 0) * .5 + (b.q < .38 ? emerged * (.4 + b.s - b.q) : 0), front = .5 + .5 * Math.sin(b.a + eye)
      const rim = .15 * Math.exp(-(((away - .37) / .17) ** 2)) * swell * (1 - .7 * front) + (b.q < .3 ? .12 * swell * (1 - emerged) : 0), shiver = stir * .012
      const x = digSpot.x + Math.cos(b.a) * away, z = digSpot.z + Math.sin(b.a) * away
      at.set(x + Math.sin(t * 23 + b.t) * shiver, groundHeight(x, z) + rim + b.s * .2 + Math.abs(Math.sin(t * 17 + b.t * 3)) * shiver * 1.6, z + Math.cos(t * 21 + b.t * 2) * shiver)
      q.setFromAxisAngle(b.axis, b.t + (away - b.q) * 9 + Math.sin(t * 19 + b.t) * stir * .16); lumps.setMatrixAt(i, m.compose(at, q, size.setScalar(b.s)))
    })
    bits.loose.forEach((b, i) => {
      const s = (d - b.when) * (b.body ? 9 : 7), from = b.body ? { x: follow.x, y: follow.y + .42, z: follow.z } : { x: digSpot.x, y: digSpot.y + .1, z: digSpot.z }
      const end = (b.up * (b.body ? .55 : 1) + Math.sqrt((b.up * (b.body ? .55 : 1)) ** 2 + 2 * G * .1)) / G, k = Math.min(s, end), up = b.up * (b.body ? .55 : 1), on = s > 0 && (b.body ? d < 1 : true), x = from.x + Math.cos(b.a) * b.out * k * .8, z = from.z + Math.sin(b.a) * b.out * k * .8
      at.set(x, Math.max(groundHeight(x, z) + b.s * .4, from.y + up * k - G * k * k / 2), z); q.setFromAxisAngle(b.axis, b.spin * k); loose.setMatrixAt(i, m.compose(at, q, size.setScalar(on ? b.s : 0)))
    })
    lumps.instanceMatrix.needsUpdate = loose.instanceMatrix.needsUpdate = true
  })
  return <primitive object={group} />
}
