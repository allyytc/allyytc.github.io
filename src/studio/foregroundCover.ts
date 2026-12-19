import { BufferGeometry, DoubleSide, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three'

interface Planting { position: number[]; rotation: number }

/** Original low ground cover, with two shared geometries and no asset downloads. */
export function createForegroundCover(plantings: Planting[]) {
  const group = new Group()
  group.name = 'Foreground grass and stones'
  let seed = 73
  const random = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647 }
  const blades: number[] = []
  for (let i = 0; i < 7; i++) {
    const angle = i * 2.39996, width = .025 + random() * .035
    const x = Math.cos(angle) * .09, z = Math.sin(angle) * .09
    const height = .19 + random() * .22
    const dx = Math.cos(angle) * width, dz = Math.sin(angle) * width
    blades.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + Math.cos(angle) * .15, height, z + Math.sin(angle) * .15)
  }
  const grassGeometry = new BufferGeometry()
  grassGeometry.setAttribute('position', new Float32BufferAttribute(blades, 3))
  grassGeometry.computeVertexNormals()
  const grass = new InstancedMesh(grassGeometry, new MeshStandardMaterial({ color: '#7f8a59', roughness: 1, side: DoubleSide }), plantings.length * 4)
  grass.name = 'Low sage grass clumps'
  const stones = new InstancedMesh(new IcosahedronGeometry(1, 0), new MeshStandardMaterial({ color: '#8b8275', roughness: 1, flatShading: true }), plantings.length * 2)
  stones.name = 'Scattered warm grey stones'
  const matrix = new Matrix4(), quaternion = new Quaternion(), up = new Vector3(0, 1, 0)
  let grassIndex = 0, stoneIndex = 0
  plantings.forEach((p, index) => {
    // Alternate grass-led, mixed and stone-led patches with uneven spacing.
    const grassCount = [4, 2, 1][index % 3], stoneCount = [1, 1, 2][index % 3]
    for (let i = 0; i < grassCount; i++) {
      const scale = .7 + random() * .6
      quaternion.setFromAxisAngle(up, random() * Math.PI * 2)
      matrix.compose(new Vector3(p.position[0] + (random() - .5) * .9, -.315, p.position[2] + (random() - .5) * .75), quaternion, new Vector3(scale, scale, scale))
      grass.setMatrixAt(grassIndex++, matrix)
    }
    for (let i = 0; i < stoneCount; i++) {
      const scale = .12 + random() * .2
      quaternion.setFromAxisAngle(up, p.rotation + random() * 2)
      matrix.compose(new Vector3(p.position[0] + (random() - .5) * .9, -.34 + scale * .3, p.position[2] + (random() - .5) * .8), quaternion, new Vector3(scale * (1.2 + random()), scale * .65, scale))
      stones.setMatrixAt(stoneIndex++, matrix)
    }
  })
  grass.count = grassIndex; stones.count = stoneIndex
  grass.receiveShadow = true; stones.receiveShadow = true
  grass.computeBoundingSphere(); stones.computeBoundingSphere()
  group.add(grass, stones)
  return group
}
