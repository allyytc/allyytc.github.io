// Trims the empty space round Ally's own (already transparent) drawing and saves the three crops the site uses: the whole figure, head to waist, and the head alone for the small map marker. Nothing in the drawing is changed.
//   node scripts/avatar/crop.mjs tmp/overnight/avatar/CHOSEN.webp
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
const from = process.argv[2], out = 'public/painted/ally', browser = await chromium.launch({ channel: 'chrome' }), page = await browser.newPage()
// x, y, width, height, measured on the picture: it covers x 235 to 776 and y 12 to 1535, so the full crop leaves 4 to 6 clear pixels on every side.
const crops = { avatar: [229, 6, 554, 1534], 'avatar-bust': [248, 6, 470, 556], 'avatar-face': [356, 2, 312, 312] }
for (const [name, box] of Object.entries(crops)) {
  const png = await page.evaluate(async ([src, [x, y, w, h]]) => {
    const image = new Image(); image.src = src; await image.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(image, -x, -y)
    const d = g.getImageData(0, 0, w, h); for (let i = 3; i < d.data.length; i += 4) if (d.data[i] >= 250) d.data[i] = 255; else if (d.data[i] < 8) d.data[i] = 0 // the file stores solid as about 250 to 254, and has an invisible speckle round the figure
    g.putImageData(d, 0, 0); return c.toDataURL().split(',')[1]
  }, [`data:image/webp;base64,${readFileSync(from).toString('base64')}`, box])
  writeFileSync(`${out}/${name}.png`, Buffer.from(png, 'base64')); execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', '-m', '6', `${out}/${name}.png`, '-o', `${out}/${name}.webp`]); rmSync(`${out}/${name}.png`)
}
await browser.close()
