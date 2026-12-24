import { BackSide, BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry } from 'three'
import { mood, painted, paintGLSL } from './mood'
import { seeded } from './journey'
import { tone } from './palette'

/** Sky dome, four depths of drifting painted cloud, and blue hills. */
export function createSky(compact: boolean) {
  const group = new Group(); group.name = 'Painted sky'
  const dome = new Mesh(new SphereGeometry(240, 32, 20), new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms: { ...mood, uTones: { value: [tone('skyPale'), tone('skyLight'), tone('sky'), tone('skyDeep')] }, uWood: { value: [tone('hazeBlue').lerp(tone('hazeLight'), .4), tone('dusk').lerp(tone('hazeBlue'), .4), tone('nightDeep')] } },
    vertexShader: /* glsl */`varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */`
      ${paintGLSL}
      uniform vec3 uTones[4], uWood[3]; varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir); float brushed = (texture2D(uNoise, vec2(atan(d.x, -d.z) * .5, d.y * 1.7)).r - .5) * .07, h = d.y + brushed;
        vec3 day = mix(uTones[0], uTones[1], smoothstep(-.03, .13, h)); day = mix(day, uTones[2], smoothstep(.1, .3, h)); day = mix(day, uTones[3], smoothstep(.26, .62, h));
        float leaves = texture2D(uNoise, vec2(atan(d.x, -d.z) * 1.6, d.y * 1.9)).g;
        vec3 wood = mix(uWood[0], uWood[1], smoothstep(.02, .26, h + (leaves - .5) * .22)); wood = mix(wood, uWood[2], smoothstep(.2, .62, h + (leaves - .5) * .4));
        gl_FragColor = vec4(mix(wood, day, uDay), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }))
  dome.renderOrder = -20; dome.frustumCulled = false; group.add(dome)

  // name, x, base height, distance behind the cabin, width, aspect, drift speed, haze, mirrored
  const layers: [string, number, number, number, number, number, number, number, boolean][] = [
    ['cloud-bank', -52, -9, -150, 118, .5, .1, .34, true], ['cloud-bank', 66, -9, -146, 112, .5, .1, .3, false],
    ['cloud-tower', -37, -11, -118, 66, 1, .16, .06, false], ['cloud-bank', 34, -10, -112, 74, .5, .2, .08, false],
    ['cloud-tower', 88, -14, -124, 62, 1, .16, .1, true], ['cloud-tower', -112, -14, -122, 66, 1, .16, .1, true],
    ['cloud-puff', 12, 9, -96, 26, .6, .34, .04, true], ['cloud-puff', -70, 6, -98, 34, .6, .34, .05, false],
    ['cloud-wisps', 20, 26, -92, 52, .375, .5, 0, false], ['cloud-wisps', -34, 33, -90, 56, .375, .56, 0, true],
  ]
  const material = (map: string, haze: number, speed: number, flip: boolean) => new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide,
    uniforms: { ...mood, uMap: { value: painted(map, { color: true }) }, uHaze: { value: haze }, uSpeed: { value: speed }, uFlip: { value: flip ? 1 : 0 }, uPale: { value: tone('skyPale') } },
    vertexShader: /* glsl */`
      uniform float uTime, uSpeed; varying vec2 vUv;
      void main() { vUv = uv; vec4 p = modelMatrix * vec4(position, 1.); float middle = modelMatrix[3].x; p.x += mod(middle + uTime * uSpeed + 150., 300.) - 150. - middle; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap; uniform float uHaze, uFlip, uDay; uniform vec3 uPale; varying vec2 vUv;
      void main() {
        vec4 t = texture2D(uMap, vec2(mix(vUv.x, 1. - vUv.x, uFlip), vUv.y)); if (t.a * uDay < .01) discard;
        gl_FragColor = vec4(mix(t.rgb, uPale, clamp(uHaze + (1. - smoothstep(.0, .4, vUv.y)) * .35, 0., 1.)), t.a * uDay);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  layers.forEach(([map, x, y, z, w, aspect, speed, haze, flip], i) => {
    if (compact && (i === 4 || i === 7)) return
    const mesh = new Mesh(new PlaneGeometry(w, w * aspect), material(map, haze, speed, flip)); mesh.position.set(x, y + w * aspect / 2, z); mesh.renderOrder = -19 + i; mesh.frustumCulled = false; group.add(mesh)
  })

  // Hills: flat washes with tree-covered shoulders, each range paler and bluer than the one before.
  const hill = (z: number, top: number, seed: number, a: Parameters<typeof tone>[0], b: Parameters<typeof tone>[0], pale: number, order: number) => {
    const r = seeded(seed), n = 160, w = 330, position: number[] = [], index: number[] = [], phases = Array.from({ length: 5 }, () => r() * 6.28)
    for (let i = 0; i <= n; i++) { const x = (i / n - .5) * w, y = top * (.62 + .22 * Math.sin(x * .021 + phases[0]) + .16 * Math.sin(x * .047 + phases[1]) + .05 * Math.sin(x * .13 + phases[2])) + Math.abs(Math.sin(x * 1.9 + phases[3]) + Math.sin(x * 3.1 + phases[4])) * .16; position.push(x, y, z, x, -26, z); if (i < n) { const k = i * 2; index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3)); g.setIndex(index)
    const mesh = new Mesh(g, new ShaderMaterial({
      side: DoubleSide, uniforms: { ...mood, uA: { value: tone(a) }, uB: { value: tone(b) }, uPale: { value: tone('skyPale') }, uAmount: { value: pale } },
      vertexShader: /* glsl */`varying vec3 vWorld; void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
      fragmentShader: /* glsl */`
        ${paintGLSL}
        uniform vec3 uA, uB, uPale; uniform float uAmount; varying vec3 vWorld;
        void main() {
          float a = texture2D(uNoise, vWorld.xy * vec2(.018, .06)).r, b = texture2D(uNoise, vWorld.xy * vec2(.07, .16)).g, cloud = smoothstep(.45, .6, texture2D(uNoise, vec2(vWorld.x * .006 - uTime * .0009, .3)).b);
          vec3 c = mix(uA, uB, smoothstep(.4, .56, a * .7 + b * .34 - cloud * .12)); c = mix(c, uPale, clamp(uAmount + (1. - smoothstep(-9., 3., vWorld.y)) * .3, 0., 1.));
          gl_FragColor = vec4(mix(uFogFar, c, uDay), 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })); mesh.renderOrder = order; mesh.frustumCulled = false; group.add(mesh)
  }
  hill(-104, 9.5, 5, 'hazeBlue', 'skyLight', .34, -8); hill(-84, 5.4, 9, 'hazeTeal', 'hazeBlue', .2, -7); hill(-64, 1.4, 14, 'leafDeep', 'leaf', .16, -6)
  group.traverse(o => { o.raycast = () => {} })
  return group
}
