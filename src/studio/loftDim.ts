import { Mesh, MeshBasicMaterial } from 'three'
import type { Object3D } from 'three'

// The baked atlas still carries the old daylight hotspot around the loft bed. Pull those baked texels down toward the
// rest of the loft with a soft world-space falloff; only the loft level is touched (the room floor below keeps its bake).
const centre = [2.75, 2.75, -1.9], radius = [2.1, 1.25], strength = .38

export function applyLoftDim(root: Object3D) {
  root.traverse(o => {
    if (!(o instanceof Mesh)) return
    for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!(material instanceof MeshBasicMaterial) || material.userData.loftDim) continue
      material.userData.loftDim = true
      const previous = material.onBeforeCompile.bind(material), previousKey = material.customProgramCacheKey.bind(material)
      material.onBeforeCompile = (program, renderer) => {
        previous(program, renderer)
        program.vertexShader = program.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vLoftWorld;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvLoftWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;')
        program.fragmentShader = program.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vLoftWorld;')
          .replace('#include <opaque_fragment>', `{
            vec2 d = (vLoftWorld.xz - vec2(${centre[0].toFixed(3)}, ${centre[2].toFixed(3)})) / ${radius[0].toFixed(3)};
            float level = smoothstep(2.05, 2.35, vLoftWorld.y) * (1.0 - smoothstep(${(centre[1] + radius[1]).toFixed(3)}, ${(centre[1] + radius[1] + .6).toFixed(3)}, vLoftWorld.y));
            outgoingLight *= 1.0 - ${strength.toFixed(3)} * level * (1.0 - smoothstep(.25, 1.0, length(d)));
          }
          #include <opaque_fragment>`)
      }
      material.customProgramCacheKey = () => `${previousKey()}-loftdim`
      material.needsUpdate = true
    }
  })
}
