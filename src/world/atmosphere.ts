import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NormalBlending, PlaneGeometry, Points, ShaderMaterial, Vector3 } from 'three'
import { glades, groundHeight, seeded, trail } from './journey'
import { mood, paintGLSL } from './mood'
import { tone } from './palette'

/** Shafts of light, fireflies, ground mist and floating pollen. */
export function createAtmosphere(compact: boolean) {
  const group = new Group(), r = seeded(33); group.name = 'Painted light'
  const instanced = (rows: number[][]) => { const card = new PlaneGeometry(1, 1), g = new InstancedBufferGeometry(); g.index = card.index; g.setAttribute('position', card.attributes.position); g.setAttribute('uv', card.attributes.uv); g.setAttribute('aSpot', new InstancedBufferAttribute(new Float32Array(rows.flatMap(v => v.slice(0, 4))), 4)); g.setAttribute('aLook', new InstancedBufferAttribute(new Float32Array(rows.flatMap(v => v.slice(4, 8))), 4)); g.instanceCount = rows.length; return g }
  const shafts: number[][] = []
  for (const [x, z, R] of glades) for (let i = 0; i < 4; i++) shafts.push([x + (r() - .5) * R * 1.3, groundHeight(x, z), z + (r() - .5) * R * .9, 11, R * (.14 + r() * .36), r() * 6.28, .5 + r() * .5, z > 23 ? 1 : .4])
  for (const [x, z] of [[-8.4, -5], [-9.4, 7], [8.2, -4.4], [12, 3]] as const) for (let i = 0; i < 2; i++) shafts.push([x + r() * 2, groundHeight(x, z), z + r(), 12, .7 + r() * .8, r() * 6.28, .42, 2])
  const shaft = new Mesh(instanced(shafts), new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, uniforms: { ...mood, uGold: { value: tone('gold') }, uPaleGold: { value: tone('cloudGlow') } },
    vertexShader: /* glsl */`
      ${paintGLSL}
      attribute vec4 aSpot, aLook; varying vec2 vUv; varying vec3 vInfo; varying float vNear;
      void main() { // each card leans along the sun's direction and turns to face the viewer
        vec3 along = normalize(uSun * vec3(1., 1.35, 1.)), base = aSpot.xyz - along * .6, look = normalize(cameraPosition - base), side = normalize(cross(along, look));
        vec3 p = base + along * (uv.y * aSpot.w) + side * position.x * aLook.x * (1.1 + uv.y * .5);
        vUv = uv; vInfo = aLook.yzw; vNear = smoothstep(1.2, 4., distance(cameraPosition, p)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: /* glsl */`
      ${paintGLSL}
      uniform vec3 uGold, uPaleGold; varying vec2 vUv; varying vec3 vInfo; varying float vNear;
      void main() {
        float edge = smoothstep(0., .42, vUv.x) * smoothstep(1., .58, vUv.x), streak = texture2D(uNoise, vec2(vUv.x * .22 + vInfo.x, uTime * .008 + vInfo.x)).r;
        float a = edge * smoothstep(0., .1, vUv.y) * smoothstep(1., .3, vUv.y) * (.35 + smoothstep(.35, .7, streak) * .9) * (.82 + .18 * sin(uTime * .33 + vInfo.x)) * vInfo.y * vNear;
        float when = vInfo.z > 1.5 ? uDay * .34 : (1. - uDay * .82) * vInfo.z; gl_FragColor = vec4(mix(uPaleGold, uGold, .7) * a * when * .27, 1.);
        #include <colorspace_fragment>
      }`,
  }))
  shaft.renderOrder = 6; shaft.frustumCulled = false; group.add(shaft)

  // Mist lies in the hollows of the wood and thins to nothing at its edge.
  const banks: number[][] = []
  for (let i = 0; i < (compact ? 14 : 26); i++) { const p = trail.getPointAt(.02 + i / 26 * .56), side = i % 2 ? 1 : -1, off = side * (2.5 + r() * 7); banks.push([p.x + off, groundHeight(p.x + off, p.z) + .35 + r() * .5, p.z - 1 + r() * 3, 6 + r() * 6, r() * 6.28, .5 + r() * .5, r(), 0]) }
  const mist = new Mesh(instanced(banks), new ShaderMaterial({
    transparent: true, depthWrite: false, blending: NormalBlending, uniforms: { ...mood },
    vertexShader: /* glsl */`
      attribute vec4 aSpot, aLook; uniform float uTime, uBreeze; varying vec2 vUv; varying vec3 vInfo; varying float vNear;
      void main() { vec3 c = aSpot.xyz; c.x += sin(uTime * .06 + aLook.x) * 1.6 * uBreeze; vec4 v = viewMatrix * vec4(c, 1.); v.xy += position.xy * vec2(aSpot.w, aSpot.w * .26); vUv = uv; vInfo = aLook.xyz; vNear = smoothstep(2., 7., -v.z); gl_Position = projectionMatrix * v; }`,
    fragmentShader: /* glsl */`
      ${paintGLSL}
      varying vec2 vUv; varying vec3 vInfo; varying float vNear;
      void main() { vec2 q = vUv * 2. - 1.; float n = texture2D(uNoise, vUv * vec2(.34, .14) + vec2(vInfo.x + uTime * .004 * uBreeze, vInfo.z)).r; float a = smoothstep(1., .1, length(q)) * smoothstep(.32, .75, n + .12) * vInfo.y * vNear * (1. - uDay) * .5; gl_FragColor = vec4(uFogFar * 1.08, a);
        #include <colorspace_fragment>
      }`,
  }))
  mist.renderOrder = 5; mist.frustumCulled = false; group.add(mist)

  const specks: number[] = [], looks: number[] = [], flies = compact ? 80 : 150, pollen = compact ? 60 : 130
  for (let i = 0; i < flies; i++) { const u = r() * .64, p = trail.getPointAt(u), x = p.x + (r() - .5) * 11, z = p.z + (r() - .5) * 4; specks.push(x, groundHeight(x, z) + .25 + Math.pow(r(), 1.5) * 2.8, z); looks.push(r() * 6.28, .6 + r() * .8, 0) }
  for (let i = 0; i < pollen; i++) { specks.push((r() - .5) * 26, .2 + r() * 5, -4 + r() * 24); looks.push(r() * 6.28, .3 + r() * .6, 1) }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(specks), 3)); g.setAttribute('aLook', new BufferAttribute(new Float32Array(looks), 3))
  const points = new Points(g, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...mood, uGlow: { value: tone('firefly') }, uScale: { value: 1 } },
    vertexShader: /* glsl */`
      attribute vec3 aLook; uniform float uTime, uDay, uBreeze, uScale; varying float vA, vKind;
      void main() {
        vec3 p = position; float t = uTime * max(uBreeze, 0.), a = aLook.x;
        p += vec3(sin(t * .37 + a * 3.), sin(t * .53 + a * 5.) * .6, cos(t * .31 + a * 4.)) * mix(.7, 1.3, aLook.z); vKind = aLook.z;
        float blink = smoothstep(-.35, .7, sin(t * (.8 + aLook.y) + a * 7.)); vA = aLook.z > .5 ? uDay * (.25 + .3 * blink) : (1. - uDay) * (.12 + blink);
        vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(64., uScale * aLook.y * mix(210., 46., aLook.z) / max(.6, -v.z)); vA *= smoothstep(.4, 1.6, -v.z);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uGlow; varying float vA, vKind;
      void main() { float d = length(gl_PointCoord - .5) * 2.; float core = smoothstep(.24, .1, d), halo = pow(max(0., 1. - d), 2.6); gl_FragColor = vec4(uGlow * (core * 1.7 + halo * .75) * vA, 1.);
        #include <colorspace_fragment>
      }`,
  }))
  points.renderOrder = 7; points.frustumCulled = false; group.add(points); group.userData.points = points
  group.traverse(o => { o.raycast = () => {} })
  return group
}
export type Atmosphere = Group
export { Vector3 }
