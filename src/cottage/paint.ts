import { Color, DoubleSide, FrontSide, Mesh, MeshBasicMaterial, ShaderMaterial, Vector4 } from 'three'
import type { Material, MeshStandardMaterial, Object3D } from 'three'
import { mood, painted, paintGLSL, reliefGLSL } from '../world/mood'
import { tone } from '../world/palette'
import { room, windows } from './plan'

/** Light inside the room: sun through the right-hand windows, sky bounce, darker corners and the hearth. One description for walls and furniture alike. */
export const hearth = { uHearth: { value: 1 } }
const f = (n: number) => n.toFixed(3), [near, far] = windows.right.map(w => new Vector4(w.x0, w.y0, w.x1, w.y1))
export const roomGLSL = /* glsl */`
uniform float uHearth;
float throughWindow(vec2 h, vec4 r) {
  vec2 size = r.zw - r.xy, q = (h - r.xy) / size; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 0.;
  vec2 g = fract(q * vec2(4., 3.)), d = min(g, 1. - g) / vec2(4., 3.) * size;
  return smoothstep(.012, .05, min(d.x, d.y));
}
vec3 roomLight(vec3 P, vec3 N) { // x = soft light, y = sun, z = fire
  vec3 S = vec3(.827, .455, .331); vec2 wob = vec2(textureLod(uNoise, P.xz * .23 + P.y * .2, 2.).r, textureLod(uNoise, P.zx * .23 - P.y * .2, 2.).g) - .5;
  float t = (${f(room.x1)} - P.x) / S.x; vec2 h = vec2(P.z + S.z * t, P.y + S.y * t) + wob * .16;
  float sun = throughWindow(h, vec4(${near.toArray().map(f).join(',')})) + throughWindow(h, vec4(${far.toArray().map(f).join(',')}));
  vec2 leaf = vec2(sin(uTime * .8 + h.y), cos(uTime * .63 + h.x)) * .02 * uBreeze;
  float leaves = textureLod(uNoise, h * .19 + leaf, 0.).b * .6 + textureLod(uNoise, h * .47 - leaf, 0.).a * .4;
  sun *= smoothstep(-.02, .3, dot(N, S)) * mix(.28, 1., smoothstep(.36, .5, leaves));
  float roof = min(${f(room.top)}, ${f(room.eave)} + (${f(room.z1)} - P.z) * ${f(room.pitch)});
  vec3 d = max(vec3(0.), vec3(min(P.x - ${f(room.x0)}, ${f(room.x1)} - P.x), min(P.y, roof - P.y), min(P.z - ${f(room.z0)}, ${f(room.z1)} - P.z)));
  float lo = min(d.x, min(d.y, d.z)), hi = max(d.x, max(d.y, d.z)), corner = smoothstep(0., 1.3, d.x + d.y + d.z - lo - hi);
  float soft = .27 + corner * .3 + N.y * .1 + dot(N, vec3(.62, 0., .5)) * .13 + (P.x + 4.) * .012;
  soft -= .13 * smoothstep(-.5, .1, P.x) * smoothstep(-.8, -1.3, P.z) * smoothstep(2.5, 2.3, P.y); // under the loft
  soft -= .17 * smoothstep(2.6, 4.5, P.y);
  vec3 lamp = vec3(-.95, 1.35, -2.35) - P; soft += .2 * exp(-dot(lamp, lamp) * 1.3); vec3 lantern = vec3(-.35, 3.0, 1.35) - P; soft += .14 * exp(-dot(lantern, lantern) * .55);
  vec3 q = vec3(-3.15, .55, -.1) - P; float reach = dot(q, q);
  return vec3(soft, clamp(sun, 0., 1.), uHearth * exp(-reach * .3) * (.4 + .6 * max(0., dot(N, normalize(q)))));
}
`
type Paint = 'clay' | 'blue' | 'hearthstone' | 'green' | 'plaster' | 'timber' | 'planks' | 'shingles' | 'stone' | 'outerPlaster' | 'outerTimber' | 'weathered'
const palettes: Record<Paint, () => Color[]> = {
  plaster: () => [tone('woodDeep').lerp(tone('inkSoft'), .4), tone('woodLight').lerp(tone('stoneDeep'), .35), tone('cloudWarm').lerp(tone('pathLight'), .35), tone('paperShade'), tone('cloudGlow')],
  timber: () => [tone('woodShadow'), tone('woodDeep'), tone('wood').lerp(tone('woodDeep'), .35), tone('wood'), tone('woodLight')],
  planks: () => [tone('woodShadow'), tone('woodDeep').lerp(tone('wood'), .3), tone('wood'), tone('woodLight'), tone('pathLight')],
  shingles: () => [tone('roofDeep').lerp(tone('dusk'), .45), tone('roofDeep'), tone('roof'), tone('roofLight'), tone('pathLight').lerp(tone('roofLight'), .45)],
  stone: () => [tone('leafShadow').lerp(tone('stoneDeep'), .35), tone('stoneDeep'), tone('stone'), tone('stoneLight'), tone('cloudLight')],
  outerPlaster: () => [tone('woodDeep').lerp(tone('dusk'), .4), tone('wood').lerp(tone('woodDeep'), .25), tone('woodLight'), tone('pathLight'), tone('cloudGlow')],
  outerTimber: () => [tone('woodShadow').lerp(tone('dusk'), .3), tone('woodShadow'), tone('woodDeep'), tone('wood'), tone('woodLight')],
  clay: () => [tone('roofDeep').lerp(tone('woodShadow'), .5), tone('roofDeep'), tone('roof'), tone('roofLight'), tone('pathLight')],
  blue: () => [tone('dusk'), tone('barkCool'), tone('barkCool').lerp(tone('waterDeep'), .6), tone('waterDeep').lerp(tone('hazeLight'), .3), tone('hazeLight')],
  hearthstone: () => [tone('woodDeep').lerp(tone('dusk'), .4), tone('wood').lerp(tone('stoneDeep'), .5), tone('path').lerp(tone('stone'), .3), tone('pathLight').lerp(tone('stoneLight'), .4), tone('cloudGlow')],
  green: () => [tone('inkLeaf').lerp(tone('ink'), .5), tone('inkLeaf'), tone('leafDeep'), tone('leafMid'), tone('leaf')],
  weathered: () => [tone('leafShadow'), tone('inkLeaf'), tone('leafDeep').lerp(tone('leafMid'), .35), tone('leafMid').lerp(tone('leafLight'), .25), tone('leafLight')],
}
const maps: Record<Paint, string> = { plaster: 'plaster', timber: 'timber', planks: 'planks', shingles: 'shingles', stone: 'stone', outerPlaster: 'plaster', outerTimber: 'timber', weathered: 'planks', green: 'timber', hearthstone: 'stone', clay: 'plaster', blue: 'plaster' }

const vertexShader = /* glsl */`
attribute vec2 aInfo; varying vec2 vUv, vInfo; varying vec3 vWorld, vN;
void main() { vUv = uv; vInfo = aInfo; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`
export const indoorPaint = (paint: Paint) => new ShaderMaterial({
  uniforms: { ...mood, ...hearth, uMap: { value: painted(maps[paint], { repeat: true }) }, uTones: { value: palettes[paint]() } }, vertexShader,
  fragmentShader: /* glsl */`
    ${paintGLSL}${roomGLSL}
    uniform sampler2D uMap; uniform vec3 uTones[5]; varying vec2 vUv, vInfo; varying vec3 vWorld, vN;
    void main() {
      vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.), light = roomLight(vWorld + n * .01, n); float s = texture2D(uMap, vUv).r;
      float wash = texture2D(uNoise, vWorld.xy * .11 + vWorld.z * .13).r - .5;
      float v = light.x * .92 ${paint === 'plaster' ? '- .02 + (s - .5) * .62' : paint === 'green' ? '- .16 + (s - .5) * .4' : '+ (s - .5) * .5'} + vInfo.x + wash * .3 + light.y * .4 + light.z * .16;
      vec3 c = ramp5(v, uTones[0], uTones[1], uTones[2], uTones[3], uTones[4]);
      c = mix(c * vec3(.94, .97, 1.03), c * vec3(1.08, 1.03, .9), smoothstep(.1, .8, light.y)); c += c * vec3(.62, .24, .02) * light.z;
      gl_FragColor = vec4(min(c, vec3(1.)), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})
export const outdoorPaint = (paint: Paint, both = false) => new ShaderMaterial({
  side: both ? DoubleSide : FrontSide,
  uniforms: { ...mood, uMap: { value: painted(maps[paint], { repeat: true }) }, uTones: { value: palettes[paint]() }, uMoss: { value: [tone('leafDeep'), tone('leaf')] } }, vertexShader,
  fragmentShader: /* glsl */`
    ${paintGLSL}${reliefGLSL}
    uniform sampler2D uMap; uniform vec3 uTones[5], uMoss[2]; varying vec2 vUv, vInfo; varying vec3 vWorld, vN;
    void main() {
      vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.); float s = texture2D(uMap, vUv).r, pits = crumbs(vWorld * 1.1); n = embossed(n, vWorld, s + pits * .35, ${paint === 'outerPlaster' ? '.009' : '.018'});
      float side = clamp(dot(n, uSun), 0., 1.);
      // Shade from the eaves, and leaf shadow drifting over everything the sun reaches.
      float eave = smoothstep(.28, .5, vInfo.y + (texture2D(uNoise, vWorld.xy * .7 + vWorld.z).r - .5) * .3);
      vec2 fall = vec2(dot(vWorld, vec3(.72, .2, -.68)), vWorld.y * .8 - dot(vWorld.xz, vec2(.16, .2)));
      float leaves = smoothstep(.44, .54, dapple(fall * 1.1 + 7.)), lit = side * eave * mix(.28, 1., leaves);
      float v = ${paint === 'shingles' ? '.2' : '.25'} + (s - .48) * ${paint === 'shingles' ? '.62' : '.5'} + vInfo.x + lit * .56 + n.y * .05 + (pits - .5) * .1 + (texture2D(uNoise, vWorld.xy * .13 + vWorld.z * .1).g - .5) * .24;
      vec3 c = ramp5(v, uTones[0], uTones[1], uTones[2], uTones[3], uTones[4]); c = mix(c * vec3(.86, .95, 1.08), c, smoothstep(.05, .5, lit));
      ${paint === 'shingles' ? `float moss = smoothstep(.6, .7, texture2D(uNoise, vUv * .55).b * .7 + texture2D(uNoise, vUv * 1.9).r * .3 + (s - .5) * .3 - vInfo.x); c = mix(c, mix(uMoss[0], uMoss[1], clamp(lit + s * .4 - .1, 0., 1.)), moss * .5);` : ''}
      ${paint === 'stone' ? `float moss = smoothstep(.46, .66, n.y * .5 + texture2D(uNoise, vWorld.xy * .5 + vWorld.z * .4).b * .8); c = mix(c, mix(uMoss[0], uMoss[1], clamp(lit + s * .5, 0., 1.)), moss * .7);` : ''}
      gl_FragColor = vec4(haze(dusk(c, lit * .8), distance(cameraPosition, vWorld), vWorld.y), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})
/** Small panes. Behind them is the living room itself: a picture taken from the real room, set back from the glass so it shifts as you pass, between linen curtains and under a streak of sky. */
export const glassPaint = () => new ShaderMaterial({
  uniforms: { ...mood, uInside: { value: painted('through', { color: true }) }, uTones: { value: [tone('dusk'), tone('goldDeep').lerp(tone('wood'), .4), tone('cloudWarm'), tone('skyLight')] } }, vertexShader,
  fragmentShader: /* glsl */`
    ${paintGLSL}
    uniform sampler2D uInside; uniform vec3 uTones[4]; varying vec2 vUv, vInfo; varying vec3 vWorld, vN;
    void main() {
      vec3 n = normalize(vN), across = normalize(cross(vec3(0., 1., 0.), n)), ray = normalize(vWorld - cameraPosition); vec2 slide = vec2(dot(ray, across), ray.y) / max(.25, -dot(ray, n));
      float up = step(2.6, vWorld.y); vec2 q = mix(vec2(.5), vUv, vec2(.62, .66)) + slide * vec2(.3, .34) + vec2(up * .22, up * .16); q = .5 + clamp(q - .5, -.49, .49);
      vec3 c = texture2D(uInside, q).rgb * mix(1.06, .72, up);
      float brush = texture2D(uNoise, vWorld.xy * .6 + vWorld.z * .5).r, fold = sin(vUv.x * 95. + sin(vUv.y * 5.) * 1.3) * .5 + .5, side = min(vUv.x, 1. - vUv.x), hem = .15 + .035 * sin(vUv.y * 7. + 1.) + .05 * vUv.y;
      vec3 cloth = mix(uTones[1], uTones[2], .45 + fold * .3 + brush * .25) * mix(1., .82, up); c = mix(c, cloth, (1. - smoothstep(hem - .012, hem + .012, side)) * .94);
      vec2 p = vWorld.xy + vWorld.z; float streak = smoothstep(.72, .76, fract((p.x + p.y * .8) * .36 + texture2D(uNoise, p * .8 + .4).g * .1)) * .2, sky = smoothstep(.5, 1.05, vUv.y + brush * .3) * .13; c = mix(c, uTones[3], max(streak, sky) * uDay);
      c *= .74 + .26 * smoothstep(0., .1, min(min(side, 1. - vUv.y), vUv.y)); // the reveal shades the edges of the glass
      gl_FragColor = vec4(haze(dusk(c, .9), distance(cameraPosition, vWorld), vWorld.y), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})

/** Repaints a piece of furniture: keeps its own colours and pictures, and gives it the room's light and brushwork. */
export function paintFurniture(root: Object3D) {
  const done = new Map<Material, Material>()
  const repaint = (source: Material): Material => {
    if (source.userData.painted || !source.visible || !(source instanceof MeshBasicMaterial || 'roughness' in source)) return source
    if (source instanceof MeshBasicMaterial && (source.transparent || source.name === 'Midnight owner art paper')) return source
    const cached = done.get(source); if (cached) return cached
    const lit = source as MeshStandardMaterial, baked = source instanceof MeshBasicMaterial, own = source.onBeforeCompile, key = source.customProgramCacheKey.bind(source)
    const next = baked ? source : new MeshBasicMaterial({ name: lit.name, map: lit.map ?? lit.emissiveMap, color: lit.map || !lit.emissiveMap ? lit.color : new Color('#ffffff'), vertexColors: lit.vertexColors, side: lit.side, transparent: lit.transparent, opacity: lit.opacity, alphaTest: lit.alphaTest })
    const glow = !baked && !lit.emissiveMap && lit.emissive && lit.emissiveIntensity > .05 && lit.emissive.getHex() ? lit.emissive.clone().multiplyScalar(Math.min(1.2, lit.emissiveIntensity)) : null
    next.userData.painted = true
    next.onBeforeCompile = (program, renderer) => {
      own.call(source, program, renderer); Object.assign(program.uniforms, mood, hearth, { uGlow: { value: glow ?? new Color(0, 0, 0) } })
      program.vertexShader = program.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRoomP, vRoomN;')
        .replace('#include <project_vertex>', `#include <project_vertex>
          vRoomP = (modelMatrix * vec4(transformed, 1.)).xyz; vRoomN = mat3(modelMatrix) * normal;`)
      program.fragmentShader = program.fragmentShader.replace('#include <common>', `#include <common>\n${paintGLSL}${roomGLSL}\nvarying vec3 vRoomP, vRoomN; uniform vec3 uGlow;`)
        .replace('#include <opaque_fragment>', `{
          vec3 n = length(vRoomN) > .001 ? normalize(vRoomN) * (gl_FrontFacing ? 1. : -1.) : vec3(0., 1., 0.), light = roomLight(vRoomP + n * .02, n);
          float grain = (textureLod(uNoise, vRoomP.xy * .9 + vRoomP.z * 1.1, 0.).r - .5) * .5 + (textureLod(uNoise, vRoomP.zy * 2.6 + vRoomP.x * 1.9, 0.).g - .5) * .28;
          float v = clamp((light.x${baked ? ' + .06' : ''}) * 1.02 + grain * .3 + light.y * .5, 0., 1.);
          vec3 shade = ramp3(v, vec3(.4, .4, .47), vec3(.84, .8, .77), vec3(1.2, 1.13, .98));
          vec3 c = outgoingLight * shade * (1. + vec3(.7, .26, .02) * light.z) + uGlow;
          outgoingLight = c - max(vec3(0.), c - .62) * .62; // bright cloth and paper keep their shape instead of burning out
        }
        #include <opaque_fragment>`)
    }
    next.customProgramCacheKey = () => `${key()}-room-${baked ? 1 : 0}`; next.needsUpdate = true
    done.set(source, next); return next
  }
  root.traverse(o => { if (o instanceof Mesh) o.material = Array.isArray(o.material) ? o.material.map(repaint) : repaint(o.material as Material) })
}
