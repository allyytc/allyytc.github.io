import { useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { useLoader, useThree } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, Group, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, Points, ShaderChunk, ShaderMaterial, SRGBColorSpace, Vector3 } from 'three'
import type { Texture } from 'three'
import { configureStudioLoader, GLTFLoader } from '../studio/modelLoader'
import { mood } from '../world/mood'
import { blank, PictureLoader, pour, UprightPictureLoader } from '../world/pictures'
import { seeded } from '../world/journey'
import { house, markLoaded, origins } from './place'
import type { Painted } from './place'
import { mark, SLOTS } from './bob'

const base = import.meta.env.BASE_URL
/** Shared by every painted room: lamplight breathing, and the angle each door stands at. */
export const roomUniforms = { uTime: mood.uTime, uBreeze: mood.uBreeze, uDoor: { value: house.doors }, uHinge: { value: Array.from({ length: 4 }, () => new Vector3()) } }

/** A light in the room that worn brass, glaze and waxed boards catch as one walks past. In the room's own space. */
export interface Glint { at: readonly [number, number, number]; tone: string }
/**
 * The one part of a surface that cannot be painted in advance: how it answers the light from where one stands. Lightness changes in the
 * painting stand in for a normal map (grain, scuffs, brush marks), noise makes the smoothness uneven, and whatever is painted in shadow stays dull.
 */
const shine = /* glsl */`
uniform sampler2D uNoise; uniform vec3 uGlint[3], uGlintTone[3]; varying vec3 vSpot, vFace; varying vec2 vGloss;
vec3 answer(vec3 paint) {
  float l = dot(paint, vec3(.3, .59, .11)), lx = dFdx(l), ly = dFdy(l); vec3 px = dFdx(vSpot), py = dFdy(vSpot);
  if (vGloss.x < .05 && vGloss.y < .5) return paint;
  vec3 n = normalize(vFace), see = normalize(cameraPosition - vSpot); n *= dot(n, see) < 0. ? -1. : 1.;
  vec3 r1 = cross(py, n), r2 = cross(n, px); float det = dot(px, r1);
  n = normalize(abs(det) * n - sign(det) * clamp(lx, -.25, .25) * r1 * .01 - sign(det) * clamp(ly, -.25, .25) * r2 * .01);
  float g = vGloss.x, smear = textureLod(uNoise, vSpot.xz * .9 + vSpot.y * .7, 0.).r - .5, scuff = textureLod(uNoise, vSpot.zy * 3.1 + vSpot.x * 2.3, 0.).g - .5;
  float rough = clamp(mix(.62, .2, g) + smear * .5 + scuff * .25, .14, .95), a = rough * rough, nv = max(dot(n, see), 0.), lit = smoothstep(.015, .22, l), edge = pow(1. - nv, 5.);
  vec3 tint = mix(vec3(1.), paint / max(max(paint.r, paint.g), .05), smoothstep(.7, .85, g)), add = vec3(0.);
  if (vGloss.y > .5) { // light coming through and round the edge of a leaf
    float behind = pow(max(dot(-see, normalize(uGlint[0] - vSpot)), 0.), 2.); return paint + paint * uGlintTone[0] * behind * .35 + uGlintTone[0] * edge * .05 * lit;
  }
  for (int i = 0; i < 3; i++) {
    vec3 to = uGlint[i] - vSpot; float d2 = dot(to, to); to /= sqrt(d2); vec3 h = normalize(to + see); float nh = max(dot(n, h), 0.), q = nh * nh * (a * a - 1.) + 1., D = a * a / (3.1416 * q * q);
    add += uGlintTone[i] * min(D, 14.) * max(dot(n, to), 0.) * (.04 + g * g * .5 + .5 * pow(1. - max(dot(to, h), 0.), 5.)) / (1. + d2 * .35);
  }
  return paint + tint * (min(add * .55, vec3(.8)) * lit + uGlintTone[0] * edge * (1. - rough) * .12 * lit);
}`
/** The room is one finished painting wrapped round its shapes: no lights to compute, only leaves that stir and doors that swing. */
function paintedMaterial(map: Texture, glints: readonly Glint[], room: Painted) {
  const material = new MeshBasicMaterial({ map, side: DoubleSide })
  material.onBeforeCompile = shader => {
    const g = [0, 1, 2].map(i => glints[i] ?? { at: [0, -50, 0], tone: '#000000' })
    Object.assign(shader.uniforms, roomUniforms, { uBob: { value: SLOTS[room] }, uNoise: mood.uNoise, uGlint: { value: g.map(l => new Vector3(...l.at)) }, uGlintTone: { value: g.map(l => new Color(l.tone)) } })
    // Sample inside each painted piece: at a smoothed edge the plain way reads a speck past its border.
    const inside = (code: string, chunk: 'uv_pars_vertex' | 'uv_pars_fragment') => code.replace(`#include <${chunk}>`, ShaderChunk[chunk].replaceAll('varying vec2 vMapUv', 'centroid varying vec2 vMapUv'))
    shader.fragmentShader = inside(shader.fragmentShader, 'uv_pars_fragment').replace('#include <common>', `#include <common>${shine}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      diffuseColor.rgb = answer(diffuseColor.rgb);`)
    shader.vertexShader = inside(shader.vertexShader, 'uv_pars_vertex').replace('#include <common>', `#include <common>
      attribute vec4 color; attribute float aBob; uniform mat4 uBob[10]; uniform float uTime, uBreeze, uDoor[4]; uniform vec3 uHinge[4]; varying vec3 vSpot, vFace; varying vec2 vGloss;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 face = normal;
      int own = int(aBob + .5) - 1; if (own >= 0) { mat4 m = uBob[own]; transformed = (m * vec4(transformed, 1.)).xyz; face = mat3(m) * face; }
      if (color.r > .5) { float a = position.x * 3.1 + position.z * 2.3; transformed += uBreeze * vec3(sin(uTime * 1.1 + a) + .5 * sin(uTime * 2.7 + a * 2.), .35 * sin(uTime * .9 + a * 1.7), cos(uTime * .8 + a)) * .0035; }
      int leaf = int(color.g * 4. + .5) - 1;
      for (int i = 0; i < 4; i++) if (i == leaf) { float s = sin(uDoor[i]), c = cos(uDoor[i]); vec3 q = transformed - uHinge[i]; transformed = uHinge[i] + vec3(q.x * c + q.z * s, q.y, q.z * c - q.x * s); face = vec3(face.x * c + face.z * s, face.y, face.z * c - face.x * s); }
      vSpot = (modelMatrix * vec4(transformed, 1.)).xyz; vFace = mat3(modelMatrix) * face; vGloss = vec2(color.b, step(.5, color.r));`)
  }
  material.customProgramCacheKey = () => 'painted-room-bob'
  return material
}

const motes = (compact: boolean, size: readonly [number, number, number]) => {
  const n = compact ? 50 : 110, r = seeded(77), spot = new Float32Array(n * 3), own = new Float32Array(n)
  for (let i = 0; i < n; i++) { spot.set([(r() - .5) * size[0], .3 + r() * (size[1] - .5), (r() - .5) * size[2]], i * 3); own[i] = r() }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(spot, 3)); g.setAttribute('aOwn', new BufferAttribute(own, 1))
  const points = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...roomUniforms },
    vertexShader: `attribute float aOwn; uniform float uTime, uBreeze; varying float vGlow; void main() { float t = uTime * (.05 + aOwn * .05) + aOwn * 40.; vec3 p = position + vec3(sin(t * 1.7), sin(t * 1.1 + 2.) * .7, cos(t * 1.3)) * .28; vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; vGlow = .25 + .75 * pow(max(0., .5 + .5 * sin(t * 9. + aOwn * 9.)), 3.); gl_PointSize = clamp((5. + aOwn * 7.) / -v.z, 1.5, 9.); }`,
    fragmentShader: 'varying float vGlow; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(1., .86, .58, (1. - smoothstep(.1, .5, d)) * vGlow * .5); }' }))
  points.frustumCulled = false; points.raycast = () => {}; return points
}

export interface Outlook { picture: string; at: readonly [number, number, number]; size: readonly [number, number]; turn?: number }
/** A slanting sheet of window light: from a sill edge down along the sun. */
export interface Shaft { from: readonly [number, number, number]; along: readonly [number, number, number]; drop: readonly [number, number, number]; strength?: number }
interface Props { name: Painted; glints?: readonly Glint[]; parts: readonly string[]; compact: boolean; outlooks: readonly Outlook[]; shafts: readonly Shaft[]; size: readonly [number, number, number]; middle?: readonly [number, number]; children?: ReactNode }

const centre = [0, 0] as const
const none: readonly Glint[] = []
export default function PaintedRoom({ name, glints = none, parts, compact, outlooks, shafts, size, middle = centre, children }: Props) {
  const { gl, invalidate } = useThree()
  const { scene } = useLoader(GLTFLoader, `${base}rooms/${name}.glb`, configureStudioLoader)
  const pictures = useLoader(PictureLoader, parts.map(p => `${base}rooms/${name}-${p}${compact ? '-small' : ''}.webp`))
  const paint = useMemo(() => pictures.map(blank), [pictures])
  const views = useLoader(UprightPictureLoader, outlooks.map(o => `${base}painted/plates/${o.picture}.webp`))
  const room = useMemo(() => {
    const root = new Group(); root.name = `Room: ${name}`
    for (const t of paint) { t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); t.generateMipmaps = true }
    const walls = scene.clone(true), lights = glints.map(g => ({ ...g, at: [g.at[0] + origins[name][0], g.at[1] + origins[name][1], g.at[2] + origins[name][2]] as const }))
    walls.traverse(o => { if (o instanceof Mesh && o.name === 'Backing') { o.material = new MeshBasicMaterial({ color: '#2b1a12', side: DoubleSide }); o.raycast = () => {} } else if (o instanceof Mesh) { const i = parts.findIndex(p => o.name.toLowerCase().includes(p)); if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); mark(o, name); o.material = paintedMaterial(paint[Math.max(0, i)], lights, name); o.raycast = () => {} } })
    root.add(walls)
    outlooks.forEach((o, i) => { const t = views[i]; t.colorSpace = SRGBColorSpace; const m = new Mesh(new PlaneGeometry(...o.size), new MeshBasicMaterial({ map: t, color: '#ffffff' })); m.position.set(...o.at); m.rotation.y = (o.turn ?? 0) * Math.PI / 180; m.raycast = () => {}; root.add(m) })
    for (const s of shafts) {
      const g = new PlaneGeometry(1, 1), p = g.attributes.position, a = new Vector3(...s.from), u = new Vector3(...s.along), v = new Vector3(...s.drop)
      for (let i = 0; i < 4; i++) { const q = a.clone().addScaledVector(u, p.getX(i) + .5).addScaledVector(v, .5 - p.getY(i)); p.setXYZ(i, q.x, q.y, q.z) }
      g.computeVertexNormals()
      const m = new Mesh(g, new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { ...roomUniforms, uNoise: mood.uNoise, uPower: { value: s.strength ?? .16 } },
        vertexShader: 'varying vec2 vUv; varying vec3 vSee, vFace; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vSee = cameraPosition - w.xyz; vFace = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `uniform sampler2D uNoise; uniform float uTime, uBreeze, uPower; varying vec2 vUv; varying vec3 vSee, vFace; void main() { float d = clamp(1. - vUv.y, 0., 1.), bars = .45 + .55 * smoothstep(.3, .62, texture2D(uNoise, vec2(vUv.x * .5 + uTime * .004, d * .05 + uTime * .002)).r); float edge = smoothstep(0., .22, vUv.x) * (1. - smoothstep(.78, 1., vUv.x)) * smoothstep(0., .06, d) * pow(1. - d, 1.3); edge *= smoothstep(.06, .4, abs(dot(normalize(vSee), normalize(vFace)))) * smoothstep(.5, 1.8, length(vSee)); /* a flat sheet of light must not be seen from its edge */ gl_FragColor = vec4(vec3(1., .85, .56) * uPower * bars * edge, 1.); }` }))
      m.raycast = () => {}; root.add(m)
    }
    const dust = motes(compact, size); dust.position.set(middle[0], 0, middle[1]); root.add(dust); root.position.set(...origins[name])
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>)[`__${name}`] = root
    return root
  }, [scene, paint, views, name, glints, parts, compact, outlooks, shafts, size, middle, gl])
  useEffect(() => {
    // Hand the large pictures to the graphics card a strip per frame, then say the room is ready to walk into.
    let i = 0, stop = () => {}
    const next = () => { if (i < paint.length) { const k = i++; stop = pour(gl, pictures[k], paint[k], next) } else { markLoaded(name); invalidate() } }
    next()
    return () => stop()
  }, [pictures, paint, gl, name, invalidate])
  useEffect(() => () => { // a room that has been let go of gives its memory back
    if (house.wanted.has(name)) return
    paint.forEach(t => t.dispose()); useLoader.clear(PictureLoader, parts.map(p => `${base}rooms/${name}-${p}${compact ? '-small' : ''}.webp`)); useLoader.clear(GLTFLoader, `${base}rooms/${name}.glb`)
  }, [paint, name, parts, compact])
  useEffect(() => () => { room.traverse(o => { if (o instanceof Mesh || o instanceof Points) { o.geometry.dispose(); (o.material as MeshBasicMaterial).dispose() } }) }, [room])
  return <><primitive object={room} /><group position={origins[name] as [number, number, number]}>{children}</group></>
}
