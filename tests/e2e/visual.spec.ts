import { expect, test } from '@playwright/test'
import { catalog } from '../../catalog/index'

// Screenshots differ between operating systems, so these run on the maintainer's machine only.
test.skip(Boolean(process.env.CI), 'local only')
test.use({ contextOptions: { reducedMotion: 'reduce' }, colorScheme: 'dark' })

for (const { name } of catalog) {
  test(`${name} looks the same`, async ({ page }) => {
    await page.goto(`/components/${name}`)
    const stage = page.getByTestId('stage')
    await expect(stage.locator('> *').first()).toBeVisible()
    await page.waitForLoadState('networkidle')
    await expect(stage).toHaveScreenshot(`${name}.png`, { maxDiffPixelRatio: 0.01 })
  })
}
