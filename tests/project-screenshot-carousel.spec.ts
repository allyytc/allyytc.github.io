import { expect, test } from '@playwright/test'

for (const width of [1440, 390]) {
  test(`KO.rbit screenshots use one manual slide at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#projects/korbit', { waitUntil: 'domcontentloaded' })
    const gallery = page.getByRole('region', { name: 'KO.rbit screenshots', exact: true })
    await expect(gallery.locator('figure')).toHaveCount(1)
    const sources = new Set<string>()
    for (let index = 1; index <= 5; index++) {
      await expect(gallery.locator('.screenshot-carousel-controls span')).toHaveText(`${index} / 5`)
      await expect(gallery.locator('figcaption')).not.toBeEmpty()
      sources.add(await gallery.locator('img').getAttribute('src') ?? '')
      await gallery.getByRole('button', { name: 'Next screenshot', exact: true }).click()
    }
    expect(sources.size).toBe(5)
    await expect(gallery.locator('.screenshot-carousel-controls span')).toHaveText('1 / 5')
    await gallery.getByRole('button', { name: 'Previous screenshot', exact: true }).click()
    await expect(gallery.locator('.screenshot-carousel-controls span')).toHaveText('5 / 5')
    await page.keyboard.press('ArrowRight')
    await expect(gallery.locator('.screenshot-carousel-controls span')).toHaveText('1 / 5')
    const image = gallery.locator('.screenshot-button')
    await image.click()
    await expect(page.locator('.image-lightbox[open] .lightbox-toolbar > span')).toHaveText('1 / 5')
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('.image-lightbox[open] .lightbox-toolbar > span')).toHaveText('2 / 5')
    await page.keyboard.press('Escape')
    await expect(image).toBeFocused()
    expect(await page.locator('.portfolio-dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  })
}
