import { CanvasTexture, Color, CylinderGeometry, Group, InstancedMesh, MeshStandardMaterial, Object3D, RepeatWrapping, SRGBColorSpace } from 'three'

// Original procedural log-cabin walls laid over the exported wall shells (back boards, left plaster, the strip under the
// windows). Wall-mounted pieces, windows, the fireplace and the porch doorway stay where they are. Three/web space.
const radius = .13, course = radius * 2

interface Run { axis: 'x' | 'z'; at: number; from: number; to: number; bottom: number; top: number; offset: number }
const runs: Run[] = [
  // Back wall: centred in the board/plaster shell, courses up under the roof; ends overhang both corners.
  { axis: 'x', at: -2.8, from: -4.12, to: 4.12, bottom: 0, top: 3.82, offset: 0 },
  // Left wall: back corner (notched against the back wall, half a course up) to the porch doorway.
  { axis: 'z', at: -3.81, from: -3.06, to: 2.0, bottom: 0, top: 3.52, offset: radius },
  // Right wall: only the solid strip below the window ledge.
  { axis: 'z', at: 3.87, from: -3.06, to: .68, bottom: 0, top: .7, offset: radius },
]

function barkTexture() {
  const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 512
  const ctx = canvas.getContext('2d')!
  let seed = 7; const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  ctx.fillStyle = '#8a5a37'; ctx.fillRect(0, 0, 256, 512)
  for (let i = 0; i < 700; i++) { // grain runs along the log: thin streaks of varying tone
    const x = rand() * 256, y = rand() * 512, len = 40 + rand() * 160, shade = rand()
    ctx.strokeStyle = shade < .5 ? `rgba(60,34,18,${.25 + rand() * .3})` : `rgba(190,130,80,${.15 + rand() * .2})`
    ctx.lineWidth = .8 + rand() * 2.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rand() - .5) * 4, y + len); ctx.stroke()
  }
  for (let i = 0; i < 26; i++) { const x = rand() * 256, y = rand() * 512; ctx.fillStyle = 'rgba(45,25,14,.55)'; ctx.beginPath(); ctx.ellipse(x, y, 4 + rand() * 6, 3 + rand() * 4, 0, 0, 6.3); ctx.fill() } // knots
  const texture = new CanvasTexture(canvas); texture.wrapS = texture.wrapT = RepeatWrapping; texture.repeat.set(1, 3); texture.colorSpace = SRGBColorSpace; texture.anisotropy = 4
  return texture
}

function endGrainTexture() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#6e4529'; ctx.beginPath(); ctx.arc(128, 128, 128, 0, 6.3); ctx.fill() // bark rim
  ctx.fillStyle = '#d8ac72'; ctx.beginPath(); ctx.arc(128, 128, 112, 0, 6.3); ctx.fill()
  for (let r = 104; r > 6; r -= 9 + (r % 5)) { ctx.strokeStyle = `rgba(150,95,50,${.35 + (r % 3) * .1})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(128 + (112 - r) * .04, 128, r, r * .97, 0, 0, 6.3); ctx.stroke() } // growth rings
  ctx.strokeStyle = 'rgba(90,55,30,.6)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(205, 70); ctx.stroke() // drying check
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; texture.anisotropy = 4
  return texture
}

/** Round logs in interleaved courses with overhanging corner ends and end grain at the doorway and the cutaway edges. */
export function createLogWalls() {
  const root = new Group(); root.name = 'Log walls'
  const bark = barkTexture(), grain = endGrainTexture()
  // A faint warm self-light keeps the logs in family with the baked, sunlit interior.
  const side = new MeshStandardMaterial({ map: bark, roughness: .92, emissive: '#3a2212', emissiveIntensity: .55 })
  const cap = new MeshStandardMaterial({ map: grain, roughness: .85, emissive: '#3a2414', emissiveIntensity: .5 })
  const geometry = new CylinderGeometry(radius, radius, 1, 14, 1)
  const placements: { x: number; y: number; z: number; length: number; axis: 'x' | 'z' }[] = []
  for (const run of runs) for (let y = run.bottom + radius + run.offset; y + radius * .4 <= run.top; y += course) {
    placements.push({ axis: run.axis, length: run.to - run.from, y, x: run.axis === 'x' ? (run.from + run.to) / 2 : run.at, z: run.axis === 'x' ? run.at : (run.from + run.to) / 2 })
  }
  const logs = new InstancedMesh(geometry, [side, cap, cap], placements.length)
  const dummy = new Object3D(), tint = new Color()
  let seed = 3; const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  placements.forEach((p, i) => {
    dummy.position.set(p.x, p.y, p.z)
    dummy.rotation.set(p.axis === 'z' ? Math.PI / 2 : 0, 0, p.axis === 'x' ? Math.PI / 2 : 0)
    dummy.rotateY(rand() * Math.PI * 2) // vary the grain and knots from log to log
    dummy.scale.set(1 + (rand() - .5) * .06, p.length, 1 + (rand() - .5) * .06)
    dummy.updateMatrix(); logs.setMatrixAt(i, dummy.matrix)
    const v = .86 + rand() * .22; logs.setColorAt(i, tint.setRGB(v, v * (.97 + rand() * .05), v * (.93 + rand() * .07)))
  })
  logs.receiveShadow = true; logs.castShadow = false; logs.raycast = () => {}
  root.add(logs)
  root.userData.dispose = () => { geometry.dispose(); side.dispose(); cap.dispose(); bark.dispose(); grain.dispose() }
  return root
}
