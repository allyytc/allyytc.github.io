import { useMemo } from 'react'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { Aces, Negative, steady } from './film'

/** Finishing glaze: a soft glow from fire, lamps, windows and fireflies, one ACES curve for the whole picture (see film.ts), and gently darker corners. */
export default function StudioEffects({ compact }: { compact: boolean }) {
  const [negative, aces] = useMemo(() => [new Negative(), new Aces()], [])
  return <EffectComposer multisampling={4}>
    <primitive object={negative} />
    <Bloom ref={steady} blendFunction={BlendFunction.ADD} mipmapBlur luminanceThreshold={.86} luminanceSmoothing={.25} intensity={compact ? .3 : .42} radius={.66} />
    <primitive object={aces} />
    <Vignette offset={.3} darkness={compact ? .18 : .34} />
  </EffectComposer>
}
