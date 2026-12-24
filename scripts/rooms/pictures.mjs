// Small pictures used inside the painted rooms: what is on the study's computer, and the glimpse behind each hall door.
// node scripts/rooms/pictures.mjs <study render> <folder of old-room glimpses>   (needs the dev server on 5173 for the project list)
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync } from 'node:fs'
const root = new URL('../../', import.meta.url).pathname, out = root + 'public/rooms', { chromium } = createRequire(import.meta.url)('@playwright/test'), [study, glimpses] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome' }), page = await b.newPage({ viewport: { width: 1366, height: 800 } }), webp = (from, name, q = 82) => execFileSync('cwebp', ['-quiet', '-q', `${q}`, from, '-o', `${out}/${name}.webp`])
await page.goto('http://127.0.0.1:5173/content.html')
const list = await page.evaluate(async () => { const { projects } = await import('/src/content/projects.ts'); return projects.map(p => ({ id: p.id, title: p.title, group: p.displayGroup, src: p.thumbnail?.src ?? p.thumbnail?.url ?? p.thumbnail?.path ?? null })) })
console.log(list)
const pick = ['korbit', 'impact-studio', 'er-overwatch', 'lantern', 'combocraft', 'unwrap', 'afterlife-metro', 'cddc'].map(id => list.find(p => p.id === id)).filter(p => p?.src).slice(0, 6)
await page.evaluate(pick => {
  document.head.innerHTML = '<style>@font-face{font-family:D;src:url(/fonts/Cormorant.woff2)}@font-face{font-family:S;src:url(/fonts/AlegreyaSans-Medium.woff2)}*{box-sizing:border-box;margin:0}body{width:1366px;height:800px;background:#a9c9c4 url(/painted/plates/meadow.webp) 40% 60%/cover;display:grid;place-items:center;font-family:S;color:#3a2a20}main{width:1246px;height:700px;background:#fbf1d3;border:5px solid #3a2a20;border-radius:22px;overflow:hidden;box-shadow:0 18px 50px #14262a80}header{height:104px;display:flex;align-items:center;gap:16px;padding:0 34px;background:#cfe0a8;border-bottom:5px solid #3a2a20}h1{font:700 66px D;margin-right:auto}i{width:24px;height:24px;border-radius:50%;border:4px solid #3a2a20}section{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;padding:30px 34px}figure{border:4px solid #3a2a20;border-radius:14px;overflow:hidden;background:#fff9e6}img{display:block;width:100%;height:190px;object-fit:cover}figcaption{font:600 28px S;padding:8px 14px 10px;white-space:nowrap;overflow:hidden}</style>'
  document.body.innerHTML = `<main><header><h1>Projects</h1><i style="background:#f4dc80"></i><i style="background:#7f9f43"></i><i style="background:#d9603f"></i></header><section>${pick.map(p => `<figure><img src="${p.src.startsWith('http') || p.src.startsWith('/') ? p.src : '/' + p.src}"><figcaption>${p.title}</figcaption></figure>`).join('')}</section></main>`
}, pick)
await page.waitForTimeout(1500); await page.screenshot({ path: out + '/t.png' }); webp(out + '/t.png', 'screen-projects')
const crop = (from, name, soft = 1.6) => { execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', from, '-vf', "crop='min(iw,ih*.6)':'min(ih,iw/.6)',scale=432:720,gblur=sigma=" + soft, out + '/t.png']); webp(out + '/t.png', name, 72) }
if (study) crop(study, 'beyond-study')
for (const n of ['art', 'community', 'sitting']) { const f = `${glimpses}/${n}.png`; if (glimpses && existsSync(f)) crop(f, 'beyond-' + n, 7) }
rmSync(out + '/t.png', { force: true }); await b.close()
