import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

test('continuous albums preserve every photo, wrap with manual controls and open full images', async ({ page }) => {
  await page.goto('/#events/beaverhacks2026')
  await expect(page.locator('.photo-carousel')).toHaveCount(2)
  await expect(page.locator('.sticker-carousel .screenshot-button')).toHaveCount(1)
  for (const [label, count] of [['Event Photos', 28], ['Merch Photos', 12]] as const) {
    const album = page.getByRole('region', { name: `${label} photo carousel`, exact: true })
    const original = album.locator('.photo-carousel-group').first()
    await expect(original.locator('button')).toHaveCount(count)
    expect(new Set(await original.locator('img').evaluateAll(images => images.map(img => img.getAttribute('src')))).size).toBe(count)
    await expect(album.locator('.photo-carousel-group').last()).toHaveAttribute('aria-hidden', 'true')
    expect(await original.locator('img').evaluateAll(images => images.every(img => img.getAttribute('width') && img.getAttribute('height')))).toBe(true)
    await expect(album.getByRole('button', { name: `Pause ${label}` })).toHaveCount(0)
    const viewport = album.locator('.photo-carousel-viewport')
    await viewport.scrollIntoViewIfNeeded()
    const initial = await viewport.evaluate(el => el.scrollLeft)
    await album.getByRole('button', { name: `Previous photos in ${label}` }).click()
    expect(await viewport.evaluate(el => el.scrollLeft)).toBeGreaterThan(initial)
    await album.getByRole('button', { name: `Next photos in ${label}` }).click()
    expect(await viewport.evaluate(el => el.scrollLeft)).toBeLessThan(2)
    const photo = original.locator('button').first()
    await photo.click()
    await expect(page.locator('.image-lightbox[open] .lightbox-toolbar > span')).toHaveText(`1 / ${count}`)
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('.image-lightbox[open] .lightbox-toolbar > span')).toHaveText(`2 / ${count}`)
    await page.keyboard.press('Escape')
    await expect(photo).toBeFocused()
  }
})

test('albums drift, loop seamlessly and support explicit pause and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#events/beaverhacks2026')
  const album = page.locator('.photo-carousel').first(), viewport = album.locator('.photo-carousel-viewport')
  await viewport.scrollIntoViewIfNeeded()
  await page.mouse.move(0, 0)
  await expect.poll(() => viewport.evaluate(el => el.scrollLeft)).toBeGreaterThan(5)
  await viewport.evaluate(el => { const width = el.querySelector('.photo-carousel-group')!.getBoundingClientRect().width; el.scrollLeft = width - 2 })
  await expect.poll(() => viewport.evaluate(el => el.scrollLeft)).toBeLessThan(100)
  await album.getByRole('button', { name: 'Pause Event Photos', exact: true }).click()
  await page.locator('.beaverhacks-hero h3').focus()
  await viewport.scrollIntoViewIfNeeded()
  await page.mouse.move(0, 0)
  const paused = await viewport.evaluate(el => el.scrollLeft)
  await page.waitForTimeout(250)
  expect(await viewport.evaluate(el => el.scrollLeft)).toBe(paused)
  await album.getByRole('button', { name: 'Play Event Photos', exact: true }).click()
  await page.locator('.beaverhacks-hero h3').focus()
  await viewport.scrollIntoViewIfNeeded()
  await page.mouse.move(0, 0)
  await expect.poll(() => viewport.evaluate(el => el.scrollLeft)).toBeGreaterThan(paused + 5)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(album.getByRole('button', { name: 'Pause Event Photos', exact: true })).toHaveCount(0)
  const stopped = await viewport.evaluate(el => el.scrollLeft)
  await page.waitForTimeout(250)
  expect(await viewport.evaluate(el => el.scrollLeft)).toBe(stopped)
})

test('mobile albums scroll naturally with touch and fit the panel', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/#events/beaverhacks2026')
  const viewport = page.locator('.photo-carousel-viewport').first()
  await viewport.scrollIntoViewIfNeeded()
  const bounds = (await viewport.boundingBox())!, touch = await context.newCDPSession(page)
  const x = bounds.x + bounds.width * .8, y = bounds.y + bounds.height / 2
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  for (const distance of [30, 60, 100]) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - distance, y }] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect.poll(() => viewport.evaluate(el => el.scrollLeft)).toBeGreaterThan(10)
  await expect(page.locator('.image-lightbox[open]')).toHaveCount(0)
  expect(await page.locator('.portfolio-dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await context.close()
})


test('stickers show one card at a time and wrap through all six designs manually', async ({ page }) => {
  await page.goto('/#events/beaverhacks2026')
  const album = page.getByRole('region', { name: 'BeaverHacks 2026 original artwork', exact: true })
  const sources = new Set<string>()
  const next = album.getByRole('button', { name: 'Next sticker', exact: true })
  await next.focus()
  for (let number = 1; number <= 6; number++) {
    await expect(album.locator('.screenshot-button img')).toHaveCount(1)
    await expect(album.locator('.sticker-carousel-controls span')).toHaveText(`${number} / 6`)
    sources.add(await album.locator('img').getAttribute('src') ?? '')
    await page.keyboard.press('ArrowRight')
  }
  expect(sources.size).toBe(6)
  await expect(album.locator('.sticker-carousel-controls span')).toHaveText('1 / 6')
  await album.getByRole('button', { name: 'Previous sticker', exact: true }).click()
  await expect(album.locator('.sticker-carousel-controls span')).toHaveText('6 / 6')
  await album.locator('.screenshot-button').click()
  await expect(page.locator('.image-lightbox[open]')).toHaveCount(0)
  await expect(album.getByRole('button')).toHaveCount(2)
})

for (const [event, photos, designs] of [['innovationJam2026', 9, [4, 4, 3, 1]], ['engineersWeek', 12, [5]]] as const) {
  test(`${event} shares the event layout and preserves its photo and design collections`, async ({ page }) => {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`/#events/${event}`)
      await expect(page.locator('.beaverhacks-hero h3')).toBeVisible()
      const originalPhotos = page.locator('.photo-carousel-group').first()
      await expect(originalPhotos.locator('img')).toHaveCount(photos)
      expect(await originalPhotos.locator('img').evaluateAll(images => images.every(img => img.getAttribute('width') && img.getAttribute('height')))).toBe(true)
      await expect(page.locator('.bh-role-columns > .case-section')).toHaveCount(3)
      await expect(page.locator('.sticker-carousel')).toHaveCount(designs.length)
      for (const [group, count] of designs.entries()) {
        const carousel = page.locator('.sticker-carousel').nth(group)
        const sources = new Set<string>()
        for (let index = 1; index <= count; index++) {
          sources.add(await carousel.locator('img').getAttribute('src') ?? '')
          if (count > 1) {
            await expect(carousel.locator('.sticker-carousel-controls span')).toHaveText(`${index} / ${count}`)
            await carousel.getByRole('button').nth(1).click()
          }
        }
        expect(sources.size).toBe(count)
        if (count > 1) await expect(carousel.locator('.sticker-carousel-controls span')).toHaveText(`1 / ${count}`)
        else await expect(carousel.getByRole('button')).toHaveCount(0)
        await carousel.locator('img').click()
        await expect(page.locator('.image-lightbox[open]')).toHaveCount(0)
      }
      await expect(page.locator('.bh-contact .case-links a')).toHaveCount(5)
      await expect(page.getByRole('navigation', { name: 'Event design links' })).toHaveCount(0)
      expect(await page.locator('.portfolio-dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    }
  })
}


test('carousel photos retain their original colors and position on hover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const event of ['beaverhacks2026', 'innovationJam2026', 'engineersWeek']) {
    await page.goto(`/#events/${event}`)
    await expect(page.locator('.photo-carousel').first()).toBeVisible()
    for (const carousel of await page.locator('.photo-carousel').all()) {
      const photo = carousel.locator('.photo-carousel-item').first()
      await photo.hover()
      await expect.poll(() => photo.evaluate(el => {
        const style = getComputedStyle(el)
        return { filter: style.filter, translate: style.translate, scale: style.scale }
      })).toEqual({ filter: 'none', translate: 'none', scale: 'none' })
      await expect(carousel.locator('img').first()).toHaveCSS('filter', 'none')
    }
  }
})


test('community event cards keep consistent 4:3 image frames with intrinsic photo dimensions', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#community')
    await expect(page.locator('.event-card')).toHaveCount(3)
    const heights: number[] = []
    for (const card of await page.locator('.event-card').all()) {
      const frame = card.locator('.event-card-image')
      await frame.scrollIntoViewIfNeeded()
      await frame.locator('img').evaluate(img => img.decode())
      const bounds = (await frame.boundingBox())!
      expect(Math.abs(bounds.width / bounds.height - 4 / 3)).toBeLessThan(.01)
      expect((await frame.locator('img').boundingBox())!.height).toBeCloseTo(bounds.height, 0)
      heights.push(bounds.height)
      await expect(card.locator('strong')).toBeVisible()
      await expect(card.locator('.event-card-more')).toBeVisible()
    }
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1)
    expect(await page.locator('.portfolio-dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
})
