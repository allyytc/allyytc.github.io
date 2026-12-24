// Photographs page backgrounds out of the site's own painted world. Needs the dev server on 5173.
// node scripts/painted/plates.mjs <outDir> [name,name]   → <outDir>/<name>.png (then cwebp into public/painted/plates)
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
const [out = 'tmp/plates', only] = process.argv.slice(2); mkdirSync(out, { recursive: true })
// name: [scene (intro scroll 0..1, or 'garden' / 'room'), camera position, look-at, vertical field of view, width, height, extra names to hide]
const house = ['Cottage grounds', 'Cottage door'], woods = [...house, 'Painted trunks', 'Painted leaves', 'Painted light']
const plates = {
  sky: ['garden', [-6, 3.2, 20], [-26, 12.5, -80], 36, 2000, 1000, woods],
  sky2: ['garden', [6, 2.5, 20], [30, 11, -80], 36, 2000, 1000, woods],
  sky3: ['garden', [0, 2.5, 20], [0, 11, -80], 40, 2000, 1000, woods],
  meadow: ['garden', [7.2, .95, 15.5], [11, .85, 5], 30, 2000, 700],
  cottage: ['garden', [6.2, 2.0, 17.8], [3.0, 2.6, 4], 40, 2000, 900],
  stream: ['garden', [-7.5, 1.7, 18.5], [-14, .9, 4], 42, 2000, 900],
  forest: [.02, null, null, 0, 2000, 900],
  glade: [.24, null, null, 0, 2000, 900],
}
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const [name, [where, eye, look, fov, width, height, hidden = []]] of Object.entries(plates)) {
  if (only && !only.split(',').includes(name)) continue
  const intro = typeof where === 'number', page = await browser.newPage({ viewport: { width, height } })
  if (!intro) await page.addInitScript(() => sessionStorage.setItem('intro-seen', '1'))
  await page.goto('http://127.0.0.1:5173/' + (intro ? '?intro' : '')); await page.waitForFunction(() => (window.__studioMetrics?.frames ?? 0) > 2, null, { timeout: 40000 }); await page.waitForTimeout(1500)
  if (intro) await page.evaluate(v => { const e = document.querySelector('.intro'); e.scrollTop = v * (e.scrollHeight - e.clientHeight) }, where)
  if (where === 'garden') await page.evaluate(() => document.querySelector('.place-toggle').click())
  await page.waitForTimeout(4500)
  const data = await page.evaluate(([eye, look, fov, hidden]) => {
    const { camera, scene, gl } = window.__studioThree, cam = camera.clone()
    if (eye) { cam.position.set(...eye); cam.up.set(0, 1, 0); cam.lookAt(...look); cam.fov = fov; cam.updateProjectionMatrix() }
    cam.updateMatrixWorld(true); const off = hidden.map(n => scene.getObjectByName(n)).filter(o => o?.visible); off.forEach(o => { o.visible = false })
    gl.setRenderTarget(null); gl.autoClear = true; gl.render(scene, cam); const url = gl.domElement.toDataURL('image/png'); off.forEach(o => { o.visible = true }); return url
  }, [eye, look, fov, ['Bunny', 'Front field signpost', ...hidden]])
  writeFileSync(`${out}/${name}.png`, Buffer.from(data.split(',')[1], 'base64')); console.log(name); await page.close()
}
await browser.close()
