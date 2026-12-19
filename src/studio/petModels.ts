import { BoxGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three'
import type { BufferGeometry, Material, Object3D, Texture } from 'three'
import { glowTexture } from './worldLayout'
import { furnitureGreen } from './furnitureGreen'

// Original procedural models (no external assets): a white toy poodle, a bolster dog bed that replaces the day bed under the loft,
// and a white-and-grey Siberian cat asleep in the bed. Three/web space; the cabin floor top is y ≈ 0.01.
export const floorY = .012
export const bed = { x: 2.3, z: -1.85, a: .62, b: .48, cushionTop: .08 } as const
const tubeRadius = .085, rimFalloff = .17
const smooth = (v: number) => { const x = Math.min(1, Math.max(0, v)); return x * x * (3 - 2 * x) }
/** Bolster centre height: it dips at the front (+z) so the dog can step in. */
const rimHeight = (theta: number) => .13 - .065 * smooth((Math.sin(theta) - .5) / .5)

/** Height of the bed surface (above the floor) at a world point; 0 outside the bed. */
export function bedHeightAt(x: number, z: number) {
  const lx = (x - bed.x) / bed.a, lz = (z - bed.z) / bed.b, e = Math.hypot(lx, lz)
  let h = e < 1 ? bed.cushionTop : 0
  const d = Math.abs(e - 1)
  if (d < rimFalloff) h = Math.max(h, rimHeight(Math.atan2(lz, lx)) + tubeRadius * Math.sqrt(1 - (d / rimFalloff) ** 2))
  return h
}

function kit() {
  const geometries: BufferGeometry[] = [], materials: Material[] = [], textures: Texture[] = []
  const geo = <T extends BufferGeometry>(g: T) => { geometries.push(g); return g }
  const mat = <T extends Material>(m: T) => { materials.push(m); return m }
  const part = (parent: Object3D, g: BufferGeometry, m: Material, at: [number, number, number], scale: [number, number, number], rotation?: [number, number, number], shadow = true) => {
    const mesh = new Mesh(g, m); mesh.position.set(...at); mesh.scale.set(...scale); if (rotation) mesh.rotation.set(...rotation)
    mesh.castShadow = shadow; parent.add(mesh); return mesh
  }
  const blob = (parent: Object3D, w: number, d: number, opacity: number) => {
    const texture = glowTexture(); textures.push(texture)
    const shadow = new Mesh(geo(new PlaneGeometry(w, d)), mat(new MeshBasicMaterial({ map: texture, color: '#1c0d05', transparent: true, opacity, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })))
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = .004; shadow.renderOrder = 1; parent.add(shadow); return shadow
  }
  const dispose = () => { geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); textures.forEach(t => t.dispose()) }
  return { geo, mat, part, blob, dispose }
}
const decorative = (root: Object3D) => root.traverse(o => { o.raycast = () => {} }) // never intercept room clicks or hover

export interface DogRig { root: Group; body: Group; skirt: Group; head: Group; tail: Group; legs: { pivot: Group; phase: number; front: boolean }[]; headBaseY: number; legLength: number; dispose: () => void }

/** White toy poodle: topknot, ear poms, chest mane, clipped waist, hip and ankle puffs, tail pom and a sage collar. */
export function buildPoodle(): DogRig {
  const { geo, mat, part, blob, dispose } = kit()
  const legLength = .15
  const fur = mat(new MeshStandardMaterial({ color: '#fffaf1', emissive: '#3b3128', roughness: 1, flatShading: true })) // faint warm self-light keeps it reading white under the cool fill
  const skin = mat(new MeshStandardMaterial({ color: '#e7ddd1', roughness: .95, flatShading: true }))
  const dark = mat(new MeshStandardMaterial({ color: '#241917', roughness: .5 }))
  const collar = mat(new MeshStandardMaterial({ color: '#7f9f69', roughness: .7 }))
  const pom = geo(new IcosahedronGeometry(1, 1)), limb = geo(new CylinderGeometry(1, 1, 1, 7)), ball = geo(new IcosahedronGeometry(1, 2))

  const root = new Group(); root.name = 'Poodle'
  const rearZ = -.105, frontZ = .1
  const body = new Group(); body.position.set(0, legLength, rearZ); root.add(body) // pivots at the rear hip: sitting is one tilt
  const shape = new Group(); shape.position.z = -rearZ; body.add(shape) // children use body-centred z
  const skirt = new Group(); shape.add(skirt) // coat group: the mane and hip puff squash slightly when lying down
  part(skirt, pom, fur, [0, .065, .065], [.105, .11, .115]) // chest mane
  part(skirt, pom, fur, [0, .055, -.115], [.075, .072, .075]) // hip puff
  part(shape, limb, skin, [0, .05, -.03], [.048, .13, .048], [Math.PI / 2, 0, 0]) // clipped waist
  const tail = new Group(); tail.position.set(0, .1, -.17); shape.add(tail)
  part(tail, limb, skin, [0, .03, -.012], [.012, .07, .012], [-.4, 0, 0])
  part(tail, pom, fur, [0, .075, -.03], [.042, .045, .042])
  part(shape, limb, skin, [0, .14, .12], [.034, .1, .034], [.35, 0, 0]) // neck
  part(shape, geo(new TorusGeometry(.036, .009, 6, 14)), collar, [0, .115, .11], [1, 1, 1], [Math.PI / 2 - .35, 0, 0])
  const headBaseY = .205
  const head = new Group(); head.position.set(0, headBaseY, .15); shape.add(head)
  part(head, pom, fur, [0, 0, 0], [.062, .06, .066]) // skull
  part(head, pom, fur, [0, .062, -.008], [.064, .058, .062]) // topknot
  part(head, limb, skin, [0, -.018, .07], [.026, .085, .024], [Math.PI / 2 - .12, 0, 0]) // muzzle
  part(head, ball, dark, [0, -.012, .112], [.016, .014, .014]) // nose
  for (const side of [-1, 1]) {
    part(head, ball, dark, [side * .03, .012, .052], [.01, .011, .008]) // eye
    part(head, pom, fur, [side * .062, -.04, -.008], [.034, .068, .042], [0, 0, side * .18]) // ear pom
  }
  const legs: DogRig['legs'] = []
  for (const [x, z, phase, front] of [[-.052, frontZ, 0, true], [.052, frontZ, Math.PI, true], [-.05, rearZ, Math.PI, false], [.05, rearZ, 0, false]] as const) {
    const pivot = new Group(); pivot.position.set(x, 0, z); shape.add(pivot)
    part(pivot, limb, skin, [0, -legLength / 2, 0], [.02, legLength, .02])
    part(pivot, pom, fur, [0, -legLength + .035, 0], [.04, .042, .04]) // ankle puff
    part(pivot, ball, skin, [0, -legLength + .006, .01], [.022, .008, .03]) // paw
    if (!front) part(pivot, pom, fur, [0, -.005, -.005], [.05, .06, .055]) // thigh puff
    legs.push({ pivot, phase, front })
  }
  blob(root, .3, .44, .32)
  decorative(root)
  return { root, body, skirt, head, tail, legs, headBaseY, legLength, dispose }
}

export interface PetBedRig { root: Group; breathing: Object3D[]; ear: Object3D; dispose: () => void }

/** The dog bed with the Siberian cat already asleep in its back corner. */
export function buildPetBed(): PetBedRig {
  const { geo, mat, part, blob, dispose } = kit()
  const root = new Group(); root.name = 'Dog bed and sleeping cat'; root.position.set(bed.x, floorY, bed.z)
  const bolster = mat(new MeshStandardMaterial({ color: furnitureGreen.hex, roughness: .95 }))
  const cushion = mat(new MeshStandardMaterial({ color: '#efe5d2', roughness: 1 }))
  const base = mat(new MeshStandardMaterial({ color: furnitureGreen.darkHex, roughness: 1 }))
  const blanket = mat(new MeshStandardMaterial({ color: '#b97a5c', roughness: 1 }))
  const disc = geo(new CylinderGeometry(1, 1, 1, 48))
  part(root, disc, base, [0, .025, 0], [bed.a * 1.04, .05, bed.b * 1.04], undefined, false)
  part(root, disc, cushion, [0, .045, 0], [bed.a * .9, .07, bed.b * .9], undefined, false).receiveShadow = true
  const rim = new CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => { const t = i / 48 * Math.PI * 2; return new Vector3(Math.cos(t) * bed.a, rimHeight(t), Math.sin(t) * bed.b) }), true, 'centripetal')
  const ring = part(root, geo(new TubeGeometry(rim, 120, tubeRadius, 14, true)), bolster, [0, 0, 0], [1, 1, 1]); ring.receiveShadow = true
  const throwRug = part(root, geo(new BoxGeometry(1, 1, 1)), blanket, [.2, bed.cushionTop + .006, -.13], [.4, .012, .3], [0, .35, 0], false); throwRug.receiveShadow = true
  blob(root, bed.a * 2.5, bed.b * 2.5, .34)

  // Siberian: grey back and head, white ruff, muzzle and paws; curled nose-to-tail, head toward the room.
  const greyDark = mat(new MeshStandardMaterial({ color: '#7b8088', roughness: 1, flatShading: true }))
  const grey = mat(new MeshStandardMaterial({ color: '#9ca0a7', roughness: 1, flatShading: true }))
  const greyLight = mat(new MeshStandardMaterial({ color: '#babdc2', roughness: 1, flatShading: true }))
  const white = mat(new MeshStandardMaterial({ color: '#fbf8f2', emissive: '#2e2a26', roughness: 1, flatShading: true }))
  const ink = mat(new MeshStandardMaterial({ color: '#2a2224', roughness: .6 }))
  const pink = mat(new MeshStandardMaterial({ color: '#c98c8c', roughness: .7 }))
  const pom = geo(new IcosahedronGeometry(1, 3))
  const cat = new Group(); cat.name = 'Sleeping Siberian cat'; cat.position.set(.2, bed.cushionTop + .012, -.13); cat.rotation.y = -.75; root.add(cat)
  const breathing: Object3D[] = []
  breathing.push(part(cat, pom, grey, [0, .075, 0], [.16, .085, .125])) // curled body
  breathing.push(part(cat, pom, greyDark, [-.07, .09, -.035], [.095, .075, .085])) // haunch
  breathing.push(part(cat, pom, white, [.02, .055, .06], [.13, .055, .075])) // white belly fluff along the curl
  part(cat, pom, white, [.085, .06, .08], [.085, .06, .065]) // chest ruff
  part(cat, pom, white, [.03, .025, .11], [.035, .02, .03]) // tucked paws
  part(cat, pom, white, [.105, .022, .1], [.032, .018, .028])
  const tailPath = new CatmullRomCurve3([[-.15, .05, -.02], [-.15, .045, .08], [-.07, .04, .135], [.04, .04, .145], [.12, .045, .12]].map(([x, y, z]) => new Vector3(x, y, z)))
  part(cat, geo(new TubeGeometry(tailPath, 24, .03, 8, false)), grey, [0, 0, 0], [1, 1, 1])
  part(cat, pom, greyLight, [.125, .046, .118], [.034, .032, .036]) // fluffy tail tip
  const head = new Group(); head.position.set(.1, .09, .085); head.rotation.set(.35, .55, -.2); cat.add(head) // resting on the curl
  part(head, pom, greyLight, [0, 0, 0], [.064, .056, .06])
  part(head, pom, white, [0, -.02, .042], [.034, .024, .026]) // white muzzle
  part(head, pom, pink, [0, -.006, .066], [.008, .006, .005]) // nose
  for (const side of [-1, 1]) part(head, geo(new BoxGeometry(1, 1, 1)), ink, [side * .025, .01, .053], [.022, .004, .004], [0, side * -.35, side * -.18]) // closed eyes
  const earCone = geo(new ConeGeometry(.026, .055, 5))
  const ears = [-1, 1].map(side => {
    const ear = new Group(); ear.position.set(side * .036, .045, -.005); ear.rotation.z = side * -.3; head.add(ear)
    part(ear, earCone, greyDark, [0, .022, 0], [1, 1, .6])
    part(ear, pom, white, [0, .012, .008], [.01, .018, .004]) // ear tufts
    return ear
  })
  decorative(root)
  return { root, breathing, ear: ears[1], dispose }
}
