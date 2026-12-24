import { test as base } from '@playwright/test'
export { expect } from '@playwright/test'
export type { Page, Locator, Browser } from '@playwright/test'

/** The scroll intro covers the studio on a first visit; these tests start inside, as after "Skip intro". */
export const test = base.extend({
  page: async ({ page }, use) => { await page.addInitScript(() => sessionStorage.setItem('intro-seen', '1')); await use(page) },
})
