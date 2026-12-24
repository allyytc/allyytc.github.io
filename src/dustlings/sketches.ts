import { CanvasTexture, SRGBColorSpace } from 'three'
import { seeded } from '../world/journey'

type Pen = (x: CanvasRenderingContext2D, r: () => number) => void
/** One wobbly pencil line through the given points. */
const line = (x: CanvasRenderingContext2D, r: () => number, points: readonly (readonly [number, number])[], shut = false) => {
  for (let pass = 0; pass < 2; pass++) { x.beginPath(); const p = points.map(([a, b]) => [a + (r() - .5) * 3, b + (r() - .5) * 3]); x.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) { const q = p[i - 1]; x.quadraticCurveTo(q[0], q[1], (q[0] + p[i][0]) / 2, (q[1] + p[i][1]) / 2) } if (shut) x.closePath(); else x.lineTo(p[p.length - 1][0], p[p.length - 1][1]); x.stroke() }
}
const ring = (cx: number, cy: number, a: number, b = a, n = 14) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * a, cy + Math.sin(i / n * Math.PI * 2) * b] as const)
/** What a dustling draws when nobody is looking: a leaf, a toadstool, the sun, a friend with long ears, a star. */
const subjects: readonly Pen[] = [
  (x, r) => { line(x, r, [[64, 112], [62, 80], [65, 50], [64, 20]]); for (const [y, w] of [[92, 26], [72, 30], [52, 24], [36, 14]]) for (const s of [-1, 1]) line(x, r, [[64, y], [64 + s * w * .6, y - 14], [64 + s * w, y - 12], [64 + s * w * .5, y - 1], [64, y]]) },
  (x, r) => { line(x, r, [[24, 66], [32, 36], [64, 22], [96, 36], [104, 66], [64, 72], [24, 66]]); line(x, r, [[52, 70], [50, 104], [64, 108], [78, 104], [76, 70]]); for (const [a, b, q] of [[48, 48, 6], [70, 38, 5], [84, 54, 6]]) line(x, r, ring(a, b, q, q, 8)) },
  (x, r) => { line(x, r, ring(64, 64, 20)); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; line(x, r, [[64 + Math.cos(a) * 28, 64 + Math.sin(a) * 28], [64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44]]) } },
  (x, r) => { line(x, r, ring(64, 80, 30, 26)); for (const s of [-1, 1]) line(x, r, [[64 + s * 8, 58], [64 + s * 12, 22], [64 + s * 24, 20], [64 + s * 24, 60]]); x.fillRect(53, 76, 4, 4); x.fillRect(71, 76, 4, 4) },
  (x, r) => line(x, r, Array.from({ length: 11 }, (_, i) => { const a = i / 10 * Math.PI * 2 - Math.PI / 2, q = i % 2 ? 18 : 44; return [64 + Math.cos(a) * q, 66 + Math.sin(a) * q] as const }), true),
]
const colors = ['#5c4a3c', '#8a4a34', '#4e5f3a', '#5c4a3c', '#7a5a24']
export const sketchCount = subjects.length
export const sketch = (i: number) => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!, r = seeded(900 + i * 13)
  x.strokeStyle = x.fillStyle = colors[i % colors.length]; x.lineWidth = 3.2; x.lineCap = x.lineJoin = 'round'; x.globalAlpha = .85; subjects[i % subjects.length](x, r)
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t
}
