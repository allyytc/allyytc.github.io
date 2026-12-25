import { expect, test } from './base'

test('the Games filter shows every game; hackathon games keep their own heading under All projects', async ({ page }) => {
  await page.goto('/#projects')
  const filters = page.getByRole('navigation', { name: 'Project categories' })
  const ids = (region: string) => page.getByRole('region', { name: region }).locator('article').evaluateAll(cards => cards.map(card => (card as HTMLElement).dataset.projectId).sort())
  await expect(page.getByRole('region', { name: 'Games projects' })).toBeVisible()
  expect(await ids('Games projects')).toEqual(['afterlife-metro', 'family-computer'])
  expect(await ids('Hackathon projects')).toEqual(expect.arrayContaining(['combocraft', 'korbit']))
  await filters.getByRole('button', { name: 'Games', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Hackathon projects' })).toHaveCount(0)
  expect(await ids('Games projects')).toEqual(['afterlife-metro', 'combocraft', 'family-computer', 'korbit'])
  await page.locator('#project-card-family-computer').click()
  await expect(page).toHaveURL(/#projects\/family-computer$/)
  await expect(page.locator('.case-overview')).toBeVisible()
})
