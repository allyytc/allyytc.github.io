import { test, expect } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { korbit } from '../src/content/catalog'
import type { Page } from '@playwright/test'
const evidence='docs/portfolio/evidence/phase6a'
const captures='docs/portfolio/evidence/phase7b/regression'
async function openCase(page:Page) {
  await page.goto('/')
  await page.getByRole('button',{name:'Projects',exact:true}).click()
  await page.getByRole('button',{name:'View KO.rbit'}).click()
  await expect(page.getByRole('heading',{name:'KO.rbit',exact:true})).toBeFocused()
}
test('image lightbox keyboard navigation, video embed, other-project navigation and back focus',async({page})=>{
  await openCase(page)
  const button=page.getByRole('button',{name:/Enlarge image 1:/})
  await button.click()
  const viewer=page.getByRole('dialog',{name:'Project image viewer'})
  await expect(viewer).toBeVisible();await expect(page.getByRole('dialog')).toHaveCount(2)
  await page.keyboard.press('ArrowRight')
  await expect(viewer.locator('figcaption')).toHaveText(korbit.media[1].caption!)
  await page.screenshot({path:`${captures}/image-lightbox.png`,fullPage:true})
  await page.keyboard.press('Escape');await expect(viewer).toHaveCount(0);await expect(button).toBeFocused();await expect(page.getByRole('dialog')).toHaveCount(1)
  await page.route('https://www.youtube.com/embed/**',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Embed request verified</title>'}))
  await page.getByRole('button',{name:'Load demo video'}).click()
  const iframe=page.getByTitle('KO.rbit demo - DubHacks 2026',{exact:true})
  await expect(iframe).toHaveAttribute('src','https://www.youtube.com/embed/Ta64tj6uJc4')
  await expect(page.getByRole('link',{name:'Watch on YouTube'})).toHaveAttribute('href','https://www.youtube.com/watch?v=Ta64tj6uJc4')
  await page.getByRole('navigation',{name:'Other projects'}).getByRole('button',{name:'ER Overwatch'}).click()
  await expect(page.getByRole('heading',{name:'ER Overwatch',exact:true})).toBeFocused()
  await page.getByRole('button',{name:'Back to Projects'}).click()
  await expect(page.getByRole('button',{name:'View ER Overwatch'})).toBeFocused()
  await page.getByRole('button',{name:'View KO.rbit'}).click()
  await page.getByRole('button',{name:'Back to Studio'}).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.waitForFunction(()=>window.__studioCamera?.view==='default'&&!window.__studioCamera.transitioning)
})
test('mobile case study remains readable and image viewer closes to the thumbnail',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'})
  await openCase(page)
  expect(await page.getByRole('dialog').evaluate(node=>node.scrollWidth<=node.clientWidth+1)).toBe(true)
  await page.screenshot({path:`${captures}/case-mobile-top.png`,fullPage:true})
  const button=page.getByRole('button',{name:/Enlarge image 3:/})
  await button.click();await expect(page.getByRole('dialog',{name:'Project image viewer'})).toBeVisible()
  await page.getByRole('button',{name:'Close image',exact:true}).click();await expect(button).toBeFocused()
  await page.screenshot({path:`${captures}/case-mobile-gallery.png`,fullPage:true})
})
test('missing optional fields do not create blank case-study sections; real technical text supports disclosure',async({page})=>{
  await page.goto('/tests/fixtures/case-study.html')
  await expect(page.getByRole('heading',{name:'Unwrap',exact:true})).toBeVisible()
  await expect(page.getByRole('heading',{name:'Problem',exact:true})).toHaveCount(0)
  await expect(page.getByRole('heading',{name:'Gallery',exact:true})).toHaveCount(0)
  await expect(page.getByRole('heading',{name:'Implementation',exact:true})).toHaveCount(0)
  await expect(page.getByRole('heading',{name:'More projects'})).toHaveCount(0)
  await expect(page.locator('figure,img,video,iframe,.case-awards,.status-pill')).toHaveCount(0)
  await page.getByText('Expand source technical details',{exact:true}).click()
  await expect(page.getByText('React, TypeScript, JavaScript, Vite, Three.js, React Three Fiber',{exact:false})).toBeVisible()
})
test('migration ledger covers every source media file, source page and original project without marking all migrated',async()=>{
  const ledger=JSON.parse(await readFile(`${evidence}/migration-index.json`,'utf8'))
  expect(ledger.records.filter((r:{kind:string})=>r.kind==='media')).toHaveLength(244)
  expect(ledger.records.filter((r:{kind:string})=>r.kind==='page')).toHaveLength(6)
  expect(ledger.records.filter((r:{kind:string})=>r.kind==='organization')).toHaveLength(5)
  expect(ledger.records.filter((r:{kind:string})=>r.kind==='project')).toHaveLength(10)
  expect(ledger.records.filter((r:{kind:string;migrationStatus:string})=>r.kind==='project'&&r.migrationStatus==='complete example').map((r:{title:string})=>r.title)).toEqual(['KO.rbit'])
  for(const item of ledger.records) for(const field of ['originalSource','destination','migrationStatus','mediaStatus','linkVerificationStatus','missingInformation','verificationNotes'])expect(typeof item[field]).toBe('string')
})
