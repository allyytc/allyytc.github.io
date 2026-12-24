import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three'
import { burrow, burrowYaw, groundHeight, seeded } from '../world/journey'
import { follow, homing } from './follow'
import { earth, earthLump } from './Soil'

const FLUNG = 84, HEAPED = 70, G = 9.8, ox = Math.sin(burrowYaw), oz = Math.cos(burrowYaw)
/** What the bunny throws out behind it as it digs itself back into its burrow, and the loose earth that is left lying at the mouth. All of it depends only on how far in the bunny is, so it runs backwards too. */
export default function BurrowSoil() {
  const { mesh, dispose } = useMemo(() => {
    const { stone, paint } = earthLump(), mesh = new InstancedMesh(stone, paint, FLUNG + HEAPED), r = seeded(59), c = new Color(); mesh.name = 'Burrow soil'; mesh.frustumCulled = false; mesh.raycast = () => {}
    for (let i = 0; i < mesh.count; i++) mesh.setColorAt(i, c.set(earth[Math.floor(r() * earth.length)]))
    return { mesh, dispose: () => { stone.dispose(); paint.dispose(); mesh.dispose() } }
  }, [])
  useEffect(() => dispose, [dispose])
  const bits = useMemo(() => { const r = seeded(17), axis = () => new Vector3(r() - .5, r() - .5, r() - .5).normalize(); return {
    flung: Array.from({ length: FLUNG }, (_, i) => ({ when: .1 + (Math.floor(i / 7) + r() * .5) / (FLUNG / 7) * .42, a: (r() - .5) * 1.5, out: .7 + r() * 1.25, up: 1.1 + r() * 1.7, s: .011 + r() * .024, spin: 5 + r() * 11, side: (r() - .5) * .24, axis: axis() })),
    heaped: Array.from({ length: HEAPED }, (_, i) => { const side = i % 2 ? 1 : -1, w = Math.sqrt(r()); return { across: side * (.27 + w * .24), along: .36 + r() * .44, high: (1 - w) * .055, s: .014 + r() ** 2 * .042, when: .12 + r() * .4, t: r() * 6.28, axis: axis() } }),
  } }, [])
  const m = useMemo(() => new Matrix4(), []), q = useMemo(() => new Quaternion(), []), at = useMemo(() => new Vector3(), []), size = useMemo(() => new Vector3(), [])
  useFrame(() => {
    const d = follow.den; mesh.visible = d > .08; if (!mesh.visible) return
    const spot = (along: number, across: number) => [burrow.x + ox * along + oz * across, burrow.z + oz * along - ox * across] as const
    bits.flung.forEach((b, i) => {
      const t = Math.max(0, d - b.when) * homing.span, end = (b.up + Math.sqrt(b.up * b.up + 2 * G * .08)) / G, k = Math.min(t, end), from = homing.nose(b.when), [x, z] = spot(from + Math.cos(b.a) * b.out * k, b.side + Math.sin(b.a) * b.out * k)
      at.set(x, Math.max(groundHeight(x, z) + b.s * .4, burrow.y + .08 + b.up * k - G * k * k / 2), z); mesh.setMatrixAt(i, m.compose(at, q.setFromAxisAngle(b.axis, b.spin * k), size.setScalar(t > 0 ? b.s : 0)))
    })
    bits.heaped.forEach((b, i) => {
      const grown = Math.min(1, Math.max(0, (d - b.when) / .08)), [x, z] = spot(b.along, b.across)
      at.set(x, groundHeight(x, z) + b.high * grown + b.s * .2, z); mesh.setMatrixAt(FLUNG + i, m.compose(at, q.setFromAxisAngle(b.axis, b.t), size.setScalar(b.s * grown)))
    })
    mesh.instanceMatrix.needsUpdate = true
  })
  return <primitive object={mesh} />
}
