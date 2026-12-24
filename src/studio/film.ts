import { Effect } from 'postprocessing'
import type { BloomEffect } from 'postprocessing'
import { Matrix3 } from 'three'

/**
 * One ACES curve for the whole site, applied once, at the very end (Stephen Hill's fit of the ACES film response).
 * Every colour here was mixed by eye to look right on a screen, so the finished paint first goes through the same curve backwards. Glow is then
 * added as real light, and the curve brings it all to the screen: paint arrives exactly as mixed, while bright light rolls off softly instead of clipping.
 */
const into = new Matrix3().set(.59719, .35458, .04823, .076, .90834, .01566, .0284, .13383, .83777), out = new Matrix3().set(1.60475, -.53108, -.07367, -.10208, 1.10813, -.00605, -.00327, -.07276, 1.07602)
const glsl = (m: Matrix3) => `mat3(${m.elements.map(v => v.toFixed(7)).join(', ')})`

export class Negative extends Effect {
  constructor() {
    super('Negative', `void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
      vec3 y = clamp(${glsl(out.clone().invert())} * clamp(inputColor.rgb, 0., 1.), 0., .985), b = .0245786 - .4329510 * y, a = 1. - .983729 * y;
      outputColor = vec4(${glsl(into.clone().invert())} * ((sqrt(b * b + 4. * a * (.000090537 + .238081 * y)) - b) / (2. * a)), inputColor.a);
    }`)
  }
}
export class Aces extends Effect {
  constructor() {
    super('Aces', `void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
      vec3 v = max(${glsl(into)} * inputColor.rgb, 0.);
      outputColor = vec4(clamp(${glsl(out)} * ((v * (v + .0245786) - .000090537) / (v * (.983729 * v + .4329510) + .238081)), 0., 1.), inputColor.a);
    }`)
  }
}
/**
 * Now and then one pixel of a painted surface comes out as "not a number". By itself nobody would see it, but the glow blurs the whole picture together, and that one pixel
 * turned an entire frame black. Such pixels are left out before the glow is gathered. (The bits are looked at directly: graphics drivers may optimise isnan() away.)
 */
export function steady(bloom: BloomEffect | null) {
  const material = bloom?.luminanceMaterial, plain = 'vec4 texel=texture2D(inputBuffer,vUv);'
  if (!material || !material.fragmentShader.includes(plain) || material.fragmentShader.includes('floatBitsToUint')) return // once is enough: React may hand it over twice
  material.fragmentShader = material.fragmentShader.replace(plain, 'vec4 texel=texture2D(inputBuffer,vUv);if(any(equal(floatBitsToUint(texel)&0x7f800000u,uvec4(0x7f800000u))))texel=vec4(0.0);texel=min(texel,vec4(64.0));'); material.needsUpdate = true
}
