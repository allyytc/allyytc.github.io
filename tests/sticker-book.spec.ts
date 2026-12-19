import { expect, test } from '@playwright/test'

for (const width of [1440, 820, 390, 320]) {
  test(`sticker book preserves all collections and turns pages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#stickers', { waitUntil: 'domcontentloaded' })
    const book = page.locator('.sticker-book')
    await expect(page.locator('.sticker-book-dialog')).toHaveAttribute('open', '')
    await expect(page.locator('.portfolio-dialog')).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Studio sections' })).toHaveCount(0)
    await expect(book.getByRole('tab')).toHaveCount(4)
    await expect(book.getByRole('tabpanel')).toHaveCount(1)
    const sources = new Set<string>()
    const heights: number[] = []
    for (const [name, count] of [['BeaverHacks 2026', 6], ['Innovation Jam 2026', 4], ['Engineers’ Week 2026', 5], ['Startup Hub', 3]]) {
      const tab = book.getByRole('tab', { name: String(name), exact: true })
      await tab.click()
      await expect(tab).toHaveAttribute('aria-selected', 'true')
      await expect(book.getByRole('tabpanel').locator('img')).toHaveCount(Number(count))
      await expect(book.getByRole('status')).toHaveCount(0)
      for (const image of await book.getByRole('tabpanel').locator('img').all()) {
        await image.evaluate(img => img.decode())
        sources.add(await image.getAttribute('src') ?? '')
      }
      await expect(book.getByRole('tabpanel').locator('figcaption')).toHaveCount(Number(count))
      expect(await book.getByRole('tabpanel').locator('.sticker-book-leaf').evaluate(el => getComputedStyle(el).backgroundImage)).toBe('none')
      heights.push((await book.getByRole('tabpanel').boundingBox())!.height)
      expect(await page.locator('.sticker-book-dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
      expect(await book.getByRole('tabpanel').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
      const overlapping = await book.locator('.sticker-book-collage').evaluate(root => {
        const bounds = [...root.querySelectorAll('.sticker-cutout')].map(element => element.getBoundingClientRect())
        return bounds.some((a, index) => bounds.slice(index + 1).some(b => Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top)))
      })
      expect(overlapping).toBe(false)
    }
    expect(sources.size).toBe(18)
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1)
    await expect(book.locator('.sticker-book-pagination')).toHaveCount(0)
    const tab = book.getByRole('tab', { name: 'Engineers’ Week 2026', exact: true })
    await tab.focus()
    await page.keyboard.press('Home')
    await expect(book.getByRole('tab', { name: 'BeaverHacks 2026', exact: true })).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(book.getByRole('tab', { name: 'Innovation Jam 2026', exact: true })).toBeFocused()
    await expect(book.getByRole('tabpanel')).toContainText('Innovation Jam 2026')
    await expect(book.locator('.sticker-book-page-footer')).toHaveCount(0)
    await expect(book.getByRole('tabpanel').locator('a')).toHaveCount(0)
  })
}

for (const width of [1440, 390]) {
test(`page turns keep both paper layers and serialize rapid navigation at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#stickers', { waitUntil: 'domcontentloaded' })
  const book = page.locator('.sticker-book'), stage = book.getByRole('tabpanel')
  const next = book.getByRole('tab', { name: 'Innovation Jam 2026', exact: true })
  // Read the short animation in its first DOM commit, before GPU load can consume the 400ms turn.
  const firstTurn = await next.evaluate(button => new Promise<{ turn: string | null; hidden: string | null; name: string; duration: string; baseAnimation: string; baseCount: number }>(resolve => {
    const stage = document.getElementById('sticker-book-page')!
    const observer = new MutationObserver(() => {
      const plane = stage.querySelector('.sticker-book-turn-plane')
      if (!plane) return
      const style = getComputedStyle(plane), base = stage.querySelector(':scope > .sticker-book-leaf')!
      observer.disconnect()
      resolve({ turn: stage.getAttribute('data-turn'), hidden: plane.getAttribute('aria-hidden'), name: style.animationName, duration: style.animationDuration, baseAnimation: getComputedStyle(base).animationName, baseCount: stage.querySelectorAll(':scope > .sticker-book-leaf').length })
    })
    observer.observe(stage, { childList: true, subtree: true })
    button.click()
  }))
  expect(firstTurn).toEqual({ turn: 'forward', hidden: 'true', name: 'sticker-turn-forward', duration: '0.4s', baseAnimation: 'none', baseCount: 1 })
  await expect(stage).not.toHaveAttribute('data-turn', /.+/)
  await expect(stage.locator('h4')).toHaveText('Innovation Jam 2026')
  await book.getByRole('tab', { name: 'BeaverHacks 2026', exact: true }).click()
  await expect(stage).toHaveAttribute('data-turn', 'backward')
  await expect(stage.locator('.sticker-book-turn-plane')).toHaveCSS('animation-name', 'sticker-turn-backward')
  await expect(stage).not.toHaveAttribute('data-turn', /.+/)
  await expect(stage.locator('h4')).toHaveText('BeaverHacks 2026')
  // Three rapid requests return to the current page, including while decoding a new sheet.
  await book.getByRole('tablist').evaluate(list => { const tabs = list.querySelectorAll<HTMLButtonElement>('button'); tabs[1].click(); tabs[2].click(); tabs[0].click() })
  await expect(stage).toHaveAttribute('aria-busy', 'false')
  await expect(book.getByRole('tab', { name: 'BeaverHacks 2026', exact: true })).toHaveAttribute('aria-selected', 'true')
  await next.click()
  await expect(stage).toHaveAttribute('data-turn', 'forward')
  await book.getByRole('tab', { name: 'Engineers’ Week 2026', exact: true }).click()
  await expect(book.getByRole('tab', { name: 'Engineers’ Week 2026', exact: true })).toHaveAttribute('aria-selected', 'true')
  await expect(stage).not.toHaveAttribute('data-turn', /.+/)
  await expect(stage.locator('h4')).toHaveText('Engineers’ Week 2026')
  await next.click()
  await expect(stage).toHaveAttribute('data-turn', 'backward')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(stage).not.toHaveAttribute('data-turn', /.+/)
  await expect(stage).toHaveAttribute('aria-busy', 'false')
})

}

test('the standalone book traps focus, closes to its opener and replaces the menu dialog', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const menu = page.getByRole('button', { name: /^Studio Menu/ })
  await menu.click()
  await page.getByRole('button', { name: 'Open Sticker book', exact: true }).click()
  const modal = page.locator('.sticker-book-dialog[open]')
  await expect(modal).toBeVisible()
  await expect(page.getByRole('button', { name: 'Close sticker book', exact: true })).toBeFocused()
  for (let index = 0; index < 9; index++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement?.closest('.sticker-book-dialog'))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(modal).toHaveCount(0)
  await expect(menu).toBeFocused()
  await menu.click()
  await page.getByRole('button', { name: 'Open Projects', exact: true }).click()
  await expect(page.locator('.portfolio-dialog[open]')).toBeVisible()
  await page.getByRole('navigation', { name: 'Studio sections' }).getByRole('link', { name: 'Stickers', exact: true }).click()
  await expect(modal).toBeVisible()
  await expect(page.locator('.portfolio-dialog')).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Studio sections' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Close sticker book', exact: true }).click()
  await expect(modal).toHaveCount(0)
})
