import { expect, test } from '@playwright/test'

test('Skills and Experience open independent popups from routes and the section picker', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#skills')
  await expect(page.getByRole('heading', { name: 'Skills', exact: true })).toBeVisible()
  await expect(page.locator('.skill-label')).toHaveCount(40)
  await expect(page.locator('.career-timeline')).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Archive sections' })).toHaveCount(0)
  await page.getByRole('navigation',{name:'Studio sections'}).getByRole('link',{name:'Experience',exact:true}).click()
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeVisible()
  await expect(page.locator('.career-timeline > li')).toHaveCount(3)
  await expect(page.locator('.skills-explorer')).toHaveCount(0)
  await expect(page).toHaveURL(/#experience$/)
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Skills', exact: true })).toBeVisible()
  await expect(page.locator('.skill-label')).toHaveCount(40)
})
