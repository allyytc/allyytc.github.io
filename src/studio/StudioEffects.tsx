import { Bloom, BrightnessContrast, EffectComposer, HueSaturation, TiltShift2, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'

/**
 * Screen effects for the cabin diorama: bloom so the fire, lamps, lantern and sun glints read as bright light, a gentle tilt-shift
 * (sharp middle band, soft top and bottom) for the miniature look, a light grade and vignette. The composer takes over tone
 * mapping from the renderer, so AgX is applied here as the final step to keep the established look.
 * Lighter 3D rendering skips this entirely; compact screens keep only bloom and tone mapping.
 */
export default function StudioEffects({ compact }: { compact: boolean }) {
  return compact
    ? <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={.82} luminanceSmoothing={.2} intensity={.55} radius={.62} />
        <ToneMapping mode={ToneMappingMode.AGX} />
      </EffectComposer>
    : <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={.82} luminanceSmoothing={.2} intensity={.7} radius={.68} />
        <TiltShift2 blur={.08} taper={.6} start={[0, .52]} end={[1, .52]} samples={8} />
        <ToneMapping mode={ToneMappingMode.AGX} />
        <HueSaturation saturation={.06} />
        <BrightnessContrast contrast={.05} />
        <Vignette offset={.32} darkness={.42} />
      </EffectComposer>
}
