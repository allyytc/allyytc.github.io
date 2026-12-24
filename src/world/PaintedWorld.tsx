import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Group, Mesh } from 'three'
import type { Material, PerspectiveCamera, Points, ShaderMaterial } from 'three'
import { house } from '../rooms/place'
import { createAtmosphere } from './atmosphere'
import { createMirror, reflects } from './mirror'
import { mood } from './mood'
import { createPlants } from './plants'
import { createRocks, createStream } from './rocks'
import { createSky } from './sky'
import { createGround, groundPlan } from './terrain'
import { createTrees, plantTrees } from './trees'

function build(compact: boolean) {
  const world = new Group(); world.name = 'Painted world'
  const spots = plantTrees(compact), plan = groundPlan(spots, compact), trees = createTrees(spots, plan, compact), plants = createPlants(plan, compact), light = createAtmosphere(compact)
  const sky = createSky(compact), ground = createGround(plan, compact), rocks = createRocks(plan, compact); for (const o of [sky, ground, rocks, trees.trunks, trees.canopy]) reflects(o)
  world.add(sky, ground, createStream(plan), rocks, trees.trunks, trees.canopy, plants.grass, plants.flowers, light)
  const dispose = () => { plan.dispose(); world.traverse(o => { if (o instanceof Mesh || (o as Points).isPoints) { (o as Mesh).geometry.dispose(); ((o as Mesh).material as Material).dispose() } }) }
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__world = { leaves: trees.count, plants: plants.count, trees: spots.length, mood }
  return { world, dispose, points: light.userData.points as Points }
}

/** The painted landscape around the cabin: one clock, one wind and one light for everything in it. */
export default function PaintedWorld({ compact, reducedMotion }: { compact: boolean; reducedMotion: boolean }) {
  const { world, dispose, points } = useMemo(() => build(compact), [compact])
  const { gl, scene } = useThree(), mirror = useMemo(() => compact ? null : createMirror(scene), [compact, scene]) // phones keep the painted sheen alone
  useEffect(() => () => mirror?.dispose(), [mirror])
  useEffect(() => dispose, [dispose])
  useEffect(() => { mood.uBreeze.value = reducedMotion ? 0 : 1 }, [reducedMotion])
  useFrame((state, delta) => {
    if (!reducedMotion) mood.uTime.value += Math.min(delta, .05)
    ;(points.material as ShaderMaterial).uniforms.uScale.value = state.size.height * gl.getPixelRatio() / 900
    if (house.now === 'garden') mirror?.draw(gl, state.camera as PerspectiveCamera)
  })
  return <primitive object={world} />
}
