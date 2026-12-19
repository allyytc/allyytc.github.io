import { expect, test } from '@playwright/test'

test('clicking the room book zooms to its brown cover and opens straight to the pages', async ({ page }) => {
  test.setTimeout(60000)
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.waitForFunction('Boolean(window.__studioScene && window.__studioProject && window.__studioViews)', { timeout: 45000 })
  const book = await page.evaluate(async () => {
    const storePath = '/src/studio/editor/store.ts', layoutPath = '/src/studio/layout/apply.ts'
    const { runtime } = await import(storePath), { pivotBounds } = await import(layoutPath)
    const pivot = runtime.pivots.get('stickerBook').pivot
    const center = pivotBounds(pivot).getCenter(pivot.position.clone())
    const hooks = window as unknown as { __studioProject: (x: number, y: number, z: number) => { x: number; y: number } }
    const point = hooks.__studioProject(center.x, center.y, center.z)
    const canvas = document.querySelector('canvas')!.getBoundingClientRect()
    const materialKeys: string[] = []
    pivot.traverse((node: { material?: { customProgramCacheKey: () => string } | { customProgramCacheKey: () => string }[] }) => {
      if (node.material) for (const material of Array.isArray(node.material) ? node.material : [node.material]) materialKeys.push(material.customProgramCacheKey())
    })
    return { x: canvas.left + point.x, y: canvas.top + point.y, materialKeys }
  })
  expect(book.materialKeys.some(key => key.startsWith('recolour-brown'))).toBe(true)
  await page.mouse.click(book.x, book.y)
  await page.waitForFunction('window.__studioCamera?.view === "stickerBook"')
  await expect(page.locator('.sticker-book-dialog[open]')).toBeVisible()
  expect(await page.evaluate('window.__studioCamera.transitioning')).toBe(false)
  await expect(page.locator('.sticker-book-front-cover')).toHaveCount(0)
  await expect(page.locator('.sticker-book-cover')).toHaveCSS('animation-name', 'none')
  await expect(page.getByRole('heading', { name: 'BeaverHacks 2026', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Close sticker book' }).click()
  expect(await page.evaluate('window.__studioCamera.view')).toBe('stickerBook')
})
