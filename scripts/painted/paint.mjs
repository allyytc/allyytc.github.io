// Paints every texture used by the painted world. Run: node scripts/painted/paint.mjs [name ...]
// Output: public/painted/*.webp. All artwork is original and generated from this code and src/theme/palette.json.
import { createRequire } from 'node:module'
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../..')
const { chromium } = createRequire(import.meta.url)('@playwright/test')
const palette = JSON.parse(readFileSync(resolve(root, 'src/theme/palette.json'), 'utf8'))
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser = await chromium.launch({ executablePath: existsSync(chrome) ? chrome : undefined })
const page = await browser.newPage()
page.on('console', m => console.log('  ', m.text())); page.on('pageerror', e => console.error(e))
for (const file of ['lib.js', ...readdirSync(here).filter(f => f.endsWith('.js') && f !== 'lib.js')]) await page.addScriptTag({ path: resolve(here, file) })
const { jobs } = await import('./jobs.mjs')
const only = process.argv.slice(2), out = resolve(root, 'public/painted'); mkdirSync(out, { recursive: true })
for (const [name, { code, quality = .86, type = 'image/webp' }] of Object.entries(jobs)) {
  if (only.length && !only.includes(name)) continue
  const data = await page.evaluate(([code, pal, quality, type]) => new Function('pal', `return (${code})(pal)`)(pal).toDataURL(type, quality), [code.toString(), palette, quality, type])
  const bytes = Buffer.from(data.split(',')[1], 'base64'), file = `${name}.${type.split('/')[1]}`
  writeFileSync(resolve(out, file), bytes); console.log(file, (bytes.length / 1024).toFixed(0) + ' KB')
}
await browser.close()
