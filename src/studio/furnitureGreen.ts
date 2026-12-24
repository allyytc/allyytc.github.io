import { Mesh } from 'three'
import type { Material, Object3D } from 'three'

/** Monstera leaf hue (sampled from its atlas texels, ≈143°), muted and slightly darker. Used for the pet bed bolster too. */
export const furnitureGreen = { hue: 143, saturation: .2, lightnessScale: .55, hex: '#4f6e5a', darkHex: '#41594a' } as const

const hslToRgb = (hue: number, saturation: string, lightness: string) => /* glsl */`
    float nl = ${lightness}, nh = ${(hue / 60).toFixed(4)};
    float C = (1.0 - abs(2.0 * nl - 1.0)) * ${saturation}, X = C * (1.0 - abs(mod(nh, 2.0) - 1.0));
    vec3 rgb = (nh < 1.0 ? vec3(C, X, 0.0) : nh < 2.0 ? vec3(X, C, 0.0) : nh < 3.0 ? vec3(0.0, C, X) : vec3(0.0, X, C)) + (nl - C * .5);`

/**
 * Recolour objects that share the baked atlas without touching the texture; each texel keeps its baked shading.
 * `green` objects change only their green texels; the sticker book maps those same cover texels to deep green cloth. Cream pages, markings and wood keep their baked detail. `white` objects become warm white;
 * `window` lights only the pale glass panes a warm amber, bright enough for bloom to pick up (frames stay as baked).
 */
type Mode = 'green' | 'cloth' | 'white' | 'window'
const recolours: Record<string, Mode> = { StickerBook: 'cloth', ReadingArmchair: 'green', DeskChair: 'green', LoftBed: 'green', ReadingLamp: 'green', DeskLamp: 'green', WindowWall: 'window' }

const shader = (mode: Mode) => /* glsl */`
#include <map_fragment>
#ifdef USE_MAP
{
  // Detect green on the raw atlas texel: the warm baked tint pushes pale sage toward yellow.
  vec3 t = pow(max(sampledDiffuseColor.rgb, vec3(0.0)), vec3(1.0 / 2.2));
  float tx = max(t.r, max(t.g, t.b)), tn = min(t.r, min(t.g, t.b)), td = tx - tn, tl = (tx + tn) * .5;
  float s = td / max(1e-4, 1.0 - abs(2.0 * tl - 1.0)), h = 0.0;
  if (td > 1e-4) { if (tx == t.r) h = mod((t.g - t.b) / td, 6.0); else if (tx == t.g) h = (t.b - t.r) / td + 2.0; else h = (t.r - t.g) / td + 4.0; }
  h *= 60.0;
  vec3 c = pow(max(diffuseColor.rgb, vec3(0.0)), vec3(1.0 / 2.2)); // keep the tinted, baked shading
  float l = (max(c.r, max(c.g, c.b)) + min(c.r, min(c.g, c.b))) * .5;
${mode === 'window' ? `  float wood = step(10.0, h) * step(h, 48.0); // orange frames: only near-grey texels in this hue range count as glass
  float w = smoothstep(.58, .74, tl) * (1.0 - smoothstep(.3, .45, s)) * (1.0 - wood * smoothstep(.14, .26, s));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.98, .46, .15) * (.78 + .3 * tl), w); // saturated amber kept low: AgX bleaches bright orange to cream` : (mode === 'green' || mode === 'cloth') ? `  float w = smoothstep(60.0, 72.0, h) * (1.0 - smoothstep(170.0, 190.0, h)) * smoothstep(.05, .1, s);
  if (w > 0.0) {${hslToRgb(mode === 'cloth' ? 151 : furnitureGreen.hue, mode === 'cloth' ? '.36' : furnitureGreen.saturation.toFixed(3), `l * ${mode === 'cloth' ? '.5' : furnitureGreen.lightnessScale.toFixed(3)}`)}
    diffuseColor.rgb = pow(mix(c, rgb, w), vec3(2.2));
  }` : `  {${hslToRgb(40, '.18', 'min(.97, .62 + .4 * l)')}
    diffuseColor.rgb = pow(rgb, vec3(2.2));
  }`}
}
#endif
`

/** Call after per-mesh material cloning (the remap must not leak into the shared atlas material). */
export function applyFurnitureGreen(root: Object3D) {
  root.traverse(o => {
    let id: unknown
    for (let n: Object3D | null = o; n && id === undefined; n = n.parent) id = n.userData.stable_id
    const mode = recolours[String(id)]
    if (!(o instanceof Mesh) || !mode) return
    const code = shader(mode)
    for (const material of (Array.isArray(o.material) ? o.material : [o.material]) as Material[]) {
      material.onBeforeCompile = program => { program.fragmentShader = program.fragmentShader.replace('#include <map_fragment>', code) }
      material.customProgramCacheKey = () => `recolour-${mode}`
      material.needsUpdate = true
    }
  })
}
