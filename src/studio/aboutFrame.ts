import { AdditiveBlending, BoxGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace, Shape, TextureLoader, TubeGeometry, Vector3 } from 'three'
import { glowTexture } from './worldLayout'

// Phase 7G: the About destination in the room is a framed photograph of Ally with a brass picture light.
// Origin = the wall surface at the frame centre; the object extends toward +z (into the room). Moves as one editable unit (registry id `aboutFrame`, wall plane).
export const aboutFrameAlt = 'Framed portrait of Ally Chen smiling, long dark hair with light highlights, in front of a red brick wall'
const PHOTO = 'media/world/about-frame-portrait.jpg' // 4:5 face-centred crop of media/headshot.jpg (original untouched)
/** Interior face of the rear wall (z = -2.65) between the community board and the clock, above the loft rail. */
export const aboutFrameBase = [.14, 2.98, -2.65] as const
const OUTER_W = .62, OUTER_H = .76, OPEN_W = .5, OPEN_H = .64, MAT_W = .46, MAT_H = .6, PHOTO_W = .4, PHOTO_H = .5

function woodTexture() {
  const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256
  const ctx = canvas.getContext('2d')!; ctx.fillStyle = '#5b3825'; ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 90; i++) { ctx.strokeStyle = `rgba(${i % 3 ? '30,16,8' : '120,80,48'},${.05 + (i % 7) * .018})`; ctx.lineWidth = .6 + (i % 4) * .5; const x = (i * 37) % 256; ctx.beginPath(); ctx.moveTo(x, 0); ctx.bezierCurveTo(x + 6, 80, x - 7, 170, x + 2, 256); ctx.stroke() }
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; texture.wrapS = texture.wrapT = RepeatWrapping; return texture
}
function ring(outerW: number, outerH: number, innerW: number, innerH: number, depth: number, bevel: number) {
  const shape = new Shape(); shape.moveTo(-outerW / 2, -outerH / 2).lineTo(outerW / 2, -outerH / 2).lineTo(outerW / 2, outerH / 2).lineTo(-outerW / 2, outerH / 2).closePath()
  const hole = new Shape(); hole.moveTo(-innerW / 2, -innerH / 2).lineTo(-innerW / 2, innerH / 2).lineTo(innerW / 2, innerH / 2).lineTo(innerW / 2, -innerH / 2).closePath(); shape.holes.push(hole)
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 })
}

export function createAboutFrame(redraw: () => void) {
  const root = new Group(); root.name = 'About portrait frame'; root.userData.stable_id = 'AboutFrame'; root.userData.hoverLabel = 'Meet Ally'
  const walnut = new MeshStandardMaterial({ color: '#8a5a3a', map: woodTexture(), roughness: .52, metalness: .02 })
  const brass = new MeshStandardMaterial({ color: '#c59a5a', roughness: .38, metalness: .65 })
  // Walnut moulding: stepped outer rail + inner brass slip, beveled so the corners catch the light.
  const outer = new Mesh(ring(OUTER_W, OUTER_H, OPEN_W, OPEN_H, .04, .011), walnut); outer.position.z = .004; outer.name = 'Walnut frame'; outer.castShadow = false; root.add(outer)
  const rail = new Mesh(ring(OPEN_W + .032, OPEN_H + .032, OPEN_W - .004, OPEN_H - .004, .02, .004), walnut); rail.position.z = .054; root.add(rail)
  const slip = new Mesh(ring(MAT_W + .014, MAT_H + .014, MAT_W - .004, MAT_H - .004, .012, .002), brass); slip.position.z = .03; root.add(slip)
  const mat = new Mesh(new PlaneGeometry(MAT_W, MAT_H), new MeshStandardMaterial({ color: '#e9dcc0', roughness: .95 })); mat.position.z = .034; root.add(mat)
  const photoMaterial = new MeshBasicMaterial({ color: '#d9cbb4', toneMapped: false })
  const photo = new Mesh(new PlaneGeometry(PHOTO_W, PHOTO_H), photoMaterial); photo.position.z = .0365; photo.name = 'Portrait of Ally Chen'; photo.userData.alt = aboutFrameAlt; root.add(photo)
  new TextureLoader().load(`${import.meta.env.BASE_URL}${PHOTO}`, texture => {
    texture.colorSpace = SRGBColorSpace; texture.anisotropy = 4; photoMaterial.map = texture; photoMaterial.color = new Color('#f1e6d4'); photoMaterial.needsUpdate = true; redraw()
  }, undefined, () => console.warn('About frame portrait missing:', PHOTO))
  // Soft contact shadow on the wall (light comes from the upper left of the room).
  const shadowTexture = glowTexture()
  const shadow = new Mesh(new PlaneGeometry(OUTER_W + .3, OUTER_H + .3), new MeshBasicMaterial({ map: shadowTexture, color: '#150a04', transparent: true, opacity: .42, depthWrite: false, toneMapped: false }))
  shadow.name = 'shadow:aboutFrame'; shadow.position.set(.02, -.03, .0015); shadow.raycast = () => {}; shadow.renderOrder = 1; root.add(shadow)
  // Brass picture light above the frame.
  const topY = OUTER_H / 2, lampY = topY + .115
  const plate = new Mesh(new BoxGeometry(.07, .035, .012), brass); plate.position.set(0, lampY, .006); root.add(plate)
  for (const side of [-1, 1]) {
    const arm = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(side * .12, lampY, .012), new Vector3(side * .12, lampY + .012, .07), new Vector3(side * .12, lampY - .01, .125)]), 10, .006, 6), brass); root.add(arm)
  }
  const bar = new Mesh(new CylinderGeometry(.006, .006, .26, 6), brass); bar.rotation.z = Math.PI / 2; bar.position.set(0, lampY, .012); root.add(bar)
  const shade = new Mesh(new CylinderGeometry(.03, .03, .34, 18, 1, true, Math.PI * .1, Math.PI * .9), new MeshStandardMaterial({ color: '#b78c4c', roughness: .42, metalness: .6, side: DoubleSide }))
  shade.rotation.set(0, 0, Math.PI / 2); shade.rotation.x = Math.PI; shade.position.set(0, lampY - .01, .135); shade.name = 'Brass picture light'; root.add(shade)
  const bulb = new Mesh(new PlaneGeometry(.31, .035), new MeshBasicMaterial({ color: '#ffd596', toneMapped: false })); bulb.rotation.x = Math.PI / 2 + .35; bulb.position.set(0, lampY - .034, .135); bulb.raycast = () => {}; root.add(bulb)
  // Warm wash on the frame and wall (additive, like the other baked-scene light pools; parented so it travels with the frame).
  const wash = new Mesh(new PlaneGeometry(1.15, 1.15), new MeshBasicMaterial({ map: glowTexture(), transparent: true, opacity: .5, blending: AdditiveBlending, depthWrite: false, toneMapped: false }))
  wash.name = 'glow:aboutLamp'; wash.position.set(0, topY - .1, .012); wash.renderOrder = 3; wash.raycast = () => {}; root.add(wash)
  root.traverse(o => { if (o instanceof Mesh && !o.name.startsWith('shadow:')) o.castShadow = false })
  root.position.set(...aboutFrameBase) // baked placement; the saved layout stores offsets from here
  return root
}
