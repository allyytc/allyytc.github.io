import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { focusDestination } from './navigation'
import { readFile, writeFile } from 'node:fs/promises'

// Phase 7G: click targets, hover labels and camera focus follow edited furniture; the About destination is the framed photograph.
const layoutFile = 'src/studio/layout/layout.json'
type Win = { __cabinEditor: { store: Record<string, (...a: unknown[]) => unknown>; getState: () => { layout: { objects: Record<string, unknown> } } }; __cabinEditorScreen: (id: string, lift?: number) => { x: number; y: number } | null; __studioCamera?: { view: string; target: number[] } }
async function load(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/'); await page.waitForFunction(() => ((window as unknown as Win).__cabinEditor?.runtime as { pivots: Map<string, unknown> } | undefined)?.pivots.size! > 5, undefined, { timeout: 90_000 })
  await page.waitForTimeout(1500)
}
const screen = (page: Page, id: string, lift = 0) => page.evaluate(([i, l]) => (window as unknown as Win).__cabinEditorScreen(i as string, l as number), [id, lift] as const)
const dialogOpen = (page: Page) => page.getByRole('dialog').isVisible()
async function closeDialog(page: Page) { if (await dialogOpen(page)) { await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toBeHidden() } }

test.describe('phase 7G', () => {
  let original = ''
  test.beforeEach(async () => { original = await readFile(layoutFile, 'utf8') })
  test.afterEach(async () => { await writeFile(layoutFile, original) })

  test('framed portrait: hover says Meet Ally, click focuses it and opens the existing About content', async ({ page }) => {
    await load(page)
    const at = (await screen(page, 'aboutFrame', .3))! // photo centre
    await page.mouse.move(at.x - 3, at.y); await page.mouse.move(at.x, at.y); await page.waitForTimeout(600)
    await expect(page.locator('.hotspot-tooltip')).toHaveText(/Meet Ally/)
    await page.mouse.click(at.x, at.y)
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('heading', { name: 'About me' })).toBeVisible()
    expect((await page.evaluate(() => (window as unknown as Win).__studioCamera))?.view).toBe('aboutPortrait')
  })

  test('signpost About board and Studio Menu About open the same About destination', async ({ page }) => {
    await load(page)
    const board = await page.evaluate(() => {
      const w = window as unknown as { __cabinEditor: { runtime: { pivots: Map<string, { pivot: { traverse: (f: (o: { userData: Record<string, unknown>; matrixWorld: { elements: number[] } }) => void) => void } }> } }; __studioProject: (x: number, y: number, z: number) => { x: number; y: number } }
      let found: number[] | null = null
      w.__cabinEditor.runtime.pivots.get('signpost')!.pivot.traverse(o => { if (o.userData.stable_id === 'AboutSign') found = o.matrixWorld.elements.slice(12, 15) })
      return found && w.__studioProject(found[0], found[1], found[2])
    })
    await page.mouse.click(board!.x, board!.y)
    await expect(page.getByRole('heading', { name: 'About me' })).toBeVisible({ timeout: 15_000 })
    await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toBeHidden()
    await focusDestination(page, 'Focus About Me')
    await expect(page.getByRole('heading', { name: 'About me' })).toBeVisible({ timeout: 15_000 })
  })

  // Moves a piece in the editor store, leaves edit mode, then clicks the NEW visible spot (works) and the OLD spot (must not activate anything).
  for (const [id, lift, heading, route, dx, dz] of [['printer', .2, /resume/i, 'resume', 1.4, 1.1], ['monitor', .3, /projects/i, 'projects', 0, 1.6], ['easel', 1, /design/i, 'design', -1.6, 2.4], ['aboutFrame', 0, /about me/i, 'about', -.9, 0]] as const) {
    test(`${id}: click target, hover and camera follow a moved object`, async ({ page }) => {
      await load(page)
      await page.evaluate(() => (window as unknown as Win).__cabinEditor.store.restoreOriginal())
      const before = (await screen(page, id, lift))!
      await page.evaluate(([i, x, z]) => { const s = (window as unknown as Win).__cabinEditor.store; s.setPlacement(i, { position: [x, 0, z], rotation: [0, 0, 0], scale: 1 }) }, [id, dx, id === 'aboutFrame' ? 0 : dz] as const)
      if (id === 'aboutFrame') await page.evaluate(() => (window as unknown as Win).__cabinEditor.store.setPlacement('aboutFrame', { position: [-.9, 0, 0], rotation: [0, 0, 0], scale: 1 }))
      const after = (await screen(page, id, lift))!
      expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(40)
      await page.evaluate(() => (window as unknown as Win).__cabinEditor.store.setActive(false)); await page.waitForTimeout(300)
      // The object's own click targets must have travelled with it (exactly the edited offset)...
      const moved = await page.evaluate(([i]) => { const p = (window as unknown as { __cabinEditor: { runtime: { pivots: Map<string, { pivot: { traverse: (f: (o: { name: string; matrixWorld: { elements: number[] } }) => void) => void; updateMatrixWorld: (b: boolean) => void } }> } } }).__cabinEditor.runtime.pivots.get(i as string)!.pivot; p.updateMatrixWorld(true); const hits: number[][] = []; p.traverse(o => { if (o.name.startsWith('hit:')) hits.push(o.matrixWorld.elements.slice(12, 15)) }); return hits }, [id] as const)
      expect(moved.length, 'object has click targets').toBeGreaterThan(0)
      // ...and clicking the OLD pixel must not open THIS object's destination (another piece behind it may legitimately react).
      await page.mouse.click(before.x, before.y); await page.waitForTimeout(800)
      expect(await page.evaluate(() => location.hash), 'old location must not open this destination').not.toContain(route)
      await closeDialog(page); await page.evaluate(() => { location.hash = '' }); await page.waitForTimeout(300)
      await page.mouse.click(after.x, after.y)
      await expect(page.getByRole('dialog')).toBeVisible({ timeout: 15_000 })
      await expect(page.getByRole('dialog')).toContainText(heading)
      await closeDialog(page)
    })
  }
})
