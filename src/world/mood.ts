import { Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, Vector2, Vector3, SRGBColorSpace } from 'three'
import type { Texture } from 'three'
import { tone } from './palette'
import { PictureLoader } from './pictures'

/** Four independent tiling noises in one small texture; every shader uses it for brush edges, dapple and gusts. */
function noiseTexture(size = 256) {
  const hash = (x: number, y: number, s: number) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295 }
  const value = (x: number, y: number, wrap: number, s: number) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = (n: number) => ((n % wrap) + wrap) % wrap
    const a = hash(w(ix), w(iy), s), b = hash(w(ix + 1), w(iy), s), c = hash(w(ix), w(iy + 1), s), d = hash(w(ix + 1), w(iy + 1), s)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
  }
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) for (let k = 0; k < 4; k++) {
    let v = 0, amp = .5, cells = 8, total = 0
    for (let o = 0; o < 4; o++) { v += amp * value(x / size * cells, y / size * cells, cells, k * 31 + o); total += amp; amp *= .52; cells *= 2 }
    data[(y * size + x) * 4 + k] = Math.min(255, Math.max(0, ((v / total - .5) * 1.7 + .5) * 255))
  }
  const texture = new DataTexture(data, size, size, RGBAFormat)
  texture.wrapS = texture.wrapT = RepeatWrapping; texture.magFilter = LinearFilter; texture.minFilter = LinearMipmapLinearFilter; texture.generateMipmaps = true; texture.needsUpdate = true
  return texture
}

/** Uniform objects shared by reference between every painted material: change one here and the whole world follows. */
export const mood = {
  uTime: { value: 0 },
  uDay: { value: 1 }, // 0 = blue forest before sunrise, 1 = bright clearing
  uBreeze: { value: 1 }, // 0 stops the wind (reduced motion)
  uSun: { value: new Vector3(.52, .66, .54).normalize() },
  uWind: { value: new Vector2(.86, .5) },
  uNoise: { value: noiseTexture() as Texture },
  uFogNear: { value: new Color() },
  uFogFar: { value: new Color() },
  uFogDensity: { value: .01 },
}
const dawn = { near: tone('night').lerp(tone('hazeBlue'), .5), far: tone('hazeBlue').lerp(tone('hazeLight'), .22) }
const noon = { near: tone('hazeTeal').lerp(tone('hazeLight'), .6), far: tone('skyPale') }
export function setDay(day: number) {
  mood.uDay.value = day
  mood.uFogNear.value.copy(dawn.near).lerp(noon.near, day)
  mood.uFogFar.value.copy(dawn.far).lerp(noon.far, day)
  mood.uFogDensity.value = .036 + (.0105 - .036) * day
}
setDay(1)

const loader = new PictureLoader(true), cache = new Map<string, Texture>()
export function painted(name: string, options: { repeat?: boolean; color?: boolean } = {}) {
  let texture = cache.get(name)
  if (!texture) {
    texture = loader.load(`${import.meta.env.BASE_URL}painted/${name}.webp`)
    if (options.repeat) texture.wrapS = texture.wrapT = RepeatWrapping
    if (options.color) texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 4
    cache.set(name, texture)
  }
  return texture
}

/** Whether every painted texture asked for so far has arrived. */
export const paintDry = () => cache.size > 0 && [...cache.values()].every(t => Boolean(t.image))

/** Shared GLSL: brush noise, travelling gusts, dappled light, tone ramps, dusk grading and haze. */
export const paintGLSL = /* glsl */`
uniform float uTime, uDay, uBreeze, uFogDensity;
uniform vec3 uSun, uFogNear, uFogFar;
uniform vec2 uWind;
uniform sampler2D uNoise;
float gust(vec2 p) { // slow fronts of wind crossing the land
  vec2 q = p * .021 - uWind * uTime * .017;
  float front = textureLod(uNoise, q, 0.).r, eddy = textureLod(uNoise, p * .07 - uWind * uTime * .05, 0.).g;
  return uBreeze * (.16 + smoothstep(.42, .82, front) * .95 + eddy * .2);
}
float dapple(vec2 p) { // holes in moving leaves
  vec2 sway = vec2(sin(uTime * .7 + p.y * .4), cos(uTime * .6 + p.x * .5)) * .012 * uBreeze;
  float a = textureLod(uNoise, p * .085 + sway, 0.).b, b = textureLod(uNoise, p * .24 - sway * 1.6, 0.).a;
  return a * .62 + b * .38;
}
vec3 ramp5(float v, vec3 a, vec3 b, vec3 c, vec3 d, vec3 e) { // flat tones with short brushed joins
  v = min(clamp(v, 0., 1.) * 4., 3.999); float f = smoothstep(.26, .74, fract(v));
  return v < 1. ? mix(a, b, f) : v < 2. ? mix(b, c, f) : v < 3. ? mix(c, d, f) : mix(d, e, min(1., f));
}
vec3 ramp3(float v, vec3 a, vec3 b, vec3 c) { v = clamp(v, 0., 1.) * 2.; float f = smoothstep(.22, .78, fract(min(v, 1.999))); return v < 1. ? mix(a, b, f) : mix(b, c, f); }
vec3 dusk(vec3 c, float lit) { // before sunrise everything unlit sinks into blue, and lit paint glows
  vec3 cool = vec3(dot(c, vec3(.3, .55, .15))) * vec3(.13, .36, .5) + c * vec3(.1, .22, .25);
  return mix(mix(cool, c * vec3(1.22, 1.16, .82), lit), c, uDay);
}
float crumbs(vec3 p) { return texture2D(uNoise, p.xz * 1.9 + p.y * 1.3).g * .55 + texture2D(uNoise, p.xy * 5.3 + p.z * 4.1).a * .45; }
float caustic(vec2 p) { // sunlight gathered into a drifting net by the ripples above
  vec2 q = p + (vec2(textureLod(uNoise, p * .11 + uTime * .013, 0.).r, textureLod(uNoise, p * .11 - uTime * .011 + .5, 0.).g) - .5) * 1.4;
  float a = abs(textureLod(uNoise, q * .1 + uTime * .006, 0.).b - .5), b = abs(textureLod(uNoise, q * .13 - uTime * .007 + .37, 0.).a - .5);
  return smoothstep(.075, .0, min(a, b)) * (.45 + .55 * smoothstep(.14, .0, max(a, b)));
}
vec3 haze(vec3 c, float dist, float height) {
  float f = 1. - exp(-pow(dist * uFogDensity, 1.35));
  f *= mix(clamp(1.12 - height * .035, .5, 1.), 1., uDay);
  return mix(c, mix(uFogNear, uFogFar, f), clamp(f, 0., .96));
}
`
/** For fragment shaders only: it measures slopes from one pixel to the next. */
export const reliefGLSL = /* glsl */`
vec3 embossed(vec3 n, vec3 p, float h, float deep) { // the strokes themselves stand up from the surface a little, as a normal map would have them
  vec3 px = dFdx(p), py = dFdy(p), a = cross(py, n), b = cross(n, px); float det = dot(px, a); deep /= 1. + dot(px, px) * 9e4 + dot(py, py) * 9e4; // far off, relief melts into the paint
  return normalize(abs(det) * n - sign(det) * deep * (clamp(dFdx(h), -.3, .3) * a + clamp(dFdy(h), -.3, .3) * b) + n * 1e-9);
}
`
export const paintUniforms = () => ({ ...mood })
