import { Box3, CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Vector3 } from 'three'
import type { Material, Object3D } from 'three'
import { hex } from '../world/palette'

/** New artwork laid over three details baked into the original model: the computer's screen, the sticker book's cover and the pinboard's old plaque. */
const meshesOf = (root: Object3D, id: string) => {
  const found: Mesh[] = []
  root.traverse(o => { if (!(o instanceof Mesh)) return; for (let n: Object3D | null = o; n; n = n.parent) if (n.userData.stable_id === id) { found.push(o); return } })
  return found
}
function canvasTexture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void, redraw: () => void) {
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; texture.anisotropy = 8
  const draw = () => { const ctx = canvas.getContext('2d'); if (!ctx) return; paint(ctx); texture.needsUpdate = true; redraw() }
  draw(); void Promise.all([document.fonts?.load('700 40px Cormorant'), document.fonts?.load('600 40px Cormorant')]).then(draw).catch(() => {})
  return { texture, draw }
}

function paintScreen(root: Object3D, redraw: () => void) {
  const parts = meshesOf(root, 'ProjectsMonitor'), named = (word: string) => parts.find(m => (m.material as Material).name.includes(word))
  const panel = named('Cream'), text = named('Ink'), pins = named('Sage'); if (!panel || !text || !pins) return
  const box = new Box3().setFromObject(panel), front = new Box3().setFromObject(pins).max.z; box.min.y = Math.max(box.min.y, 1.0)
  const size = box.getSize(new Vector3()), middle = box.getCenter(new Vector3()), W = 1024, H = Math.round(W * size.y / size.x), sky = new Image()
  const { texture, draw } = canvasTexture(W, H, ctx => {
    ctx.fillStyle = hex('skyLight'); ctx.fillRect(0, 0, W, H)
    if (sky.complete && sky.naturalWidth) { const s = Math.max(W / sky.naturalWidth, H / sky.naturalHeight); ctx.drawImage(sky, (W - sky.naturalWidth * s) / 2, (H - sky.naturalHeight * s) * .4, sky.naturalWidth * s, sky.naturalHeight * s) }
    ctx.fillStyle = 'rgba(16,62,98,.34)'; ctx.fillRect(0, 0, W, H)
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = '700 184px Cormorant, Georgia, serif'
    ctx.shadowColor = 'rgba(15,40,62,.75)'; ctx.shadowBlur = 26; ctx.fillStyle = '#fffaec'; ctx.fillText('Hi, I’m Ally', W / 2, H * .47); ctx.fillText('Hi, I’m Ally', W / 2, H * .47); ctx.shadowBlur = 0
    const w = 400, h = 104, x = (W - w) / 2, y = H * .62; ctx.fillStyle = '#2f6048'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill()
    ctx.font = '600 66px Cormorant, Georgia, serif'; ctx.fillStyle = '#fffaec'; ctx.fillText('Projects', W / 2 - 24, y + 72)
    ctx.strokeStyle = '#fffaec'; ctx.lineWidth = 6; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(W / 2 + 104, y + 54); ctx.lineTo(W / 2 + 148, y + 54); ctx.moveTo(W / 2 + 132, y + 38); ctx.lineTo(W / 2 + 148, y + 54); ctx.lineTo(W / 2 + 132, y + 70); ctx.stroke()
  }, redraw)
  sky.onload = draw; sky.src = `${import.meta.env.BASE_URL}painted/plates/sky.webp`
  const face = new Mesh(new PlaneGeometry(size.x * .955, size.y * .93), new MeshBasicMaterial({ map: texture })); (face.material as Material).userData.painted = true
  face.name = 'Painted screen'; face.position.set(middle.x, middle.y, front + .003); root.add(face); face.updateMatrixWorld(); panel.attach(face); text.visible = pins.visible = false
}

function paintCover(root: Object3D, redraw: () => void) {
  const book = meshesOf(root, 'StickerBook')[0]; if (!book) return
  const box = new Box3().setFromObject(book), size = box.getSize(new Vector3()), middle = box.getCenter(new Vector3()), W = 1024, H = Math.round(W * size.z / size.x)
  const { texture } = canvasTexture(W, H, ctx => {
    ctx.fillStyle = '#2f6048'; ctx.fillRect(0, 0, W, H)
    for (let i = 0; i < 900; i++) { const a = Math.sin(i * 12.99) * 43758.5, b = Math.sin(i * 78.23) * 12543.1, x = (a - Math.floor(a)) * W, y = (b - Math.floor(b)) * H; ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(10,32,24,.06)'; ctx.beginPath(); ctx.ellipse(x, y, 46, 9, i, 0, 7); ctx.fill() } // brushed cloth
    ctx.fillStyle = 'rgba(12,38,28,.34)'; ctx.fillRect(0, 0, 74, H)
    ctx.strokeStyle = '#ecd08a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(112, 44, W - 156, H - 88, 26); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(132, 64, W - 196, H - 128, 16); ctx.stroke()
    const cx = (112 + W - 44) / 2; ctx.textAlign = 'center'; ctx.fillStyle = '#ecd08a'; ctx.font = '700 196px Cormorant, Georgia, serif'; ctx.fillText('Stickers', cx, H * .55)
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(cx + s * (34 + i * 38), H * .69 + Math.sin(i * .9) * 8); ctx.rotate(s * (i % 2 ? .7 : -.7)); ctx.beginPath(); ctx.ellipse(0, 0, 21, 8, 0, 0, 7); ctx.fill(); ctx.restore() }
    ctx.beginPath(); ctx.arc(cx, H * .69, 9, 0, 7); ctx.fill()
  }, redraw)
  const cover = new Mesh(new PlaneGeometry(size.x * .985, size.z * .985), new MeshBasicMaterial({ map: texture })); cover.name = 'Painted cover'
  cover.rotation.x = -Math.PI / 2; cover.position.set(middle.x, box.max.y + .002, middle.z); root.add(cover); cover.updateMatrixWorld(); book.attach(cover) // moves with the book
}

/** The plaque and its lettering are part of the board's mesh; the painted Community sign hangs in their place. */
function clearPlaque(root: Object3D) {
  const at = new Vector3()
  for (const mesh of meshesOf(root, 'CommunityBoard')) {
    const index = mesh.geometry.index; if (!index) continue
    const geometry = mesh.geometry.clone(), next = geometry.index!, p = geometry.attributes.position
    for (let t = 0; t < next.count; t += 3) if ([0, 1, 2].every(k => mesh.localToWorld(at.fromBufferAttribute(p, next.getX(t + k))).y > 2.5)) { next.setX(t + 1, next.getX(t)); next.setX(t + 2, next.getX(t)) }
    mesh.geometry = geometry
  }
}

export function repaintDetails(root: Object3D, redraw: () => void) { root.updateMatrixWorld(true); paintScreen(root, redraw); paintCover(root, redraw); clearPlaque(root) }
