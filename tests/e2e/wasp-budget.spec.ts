import { expect, test } from '@playwright/test'

test('under stress the specks make way and the bar plays on, and without Budget they do not', async ({ page }) => {
  test.setTimeout(90_000)
  await page.goto('/wasp/showcase')
  const scene = page.locator('#budget')
  await scene.scrollIntoViewIfNeeded()
  await expect(scene).toHaveAttribute('data-ready')
  const stage = scene.locator('[data-stage]')
  await stage.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await scene.getByRole('button', { name: 'Stress this page' }).click()
  // Where drawing them half as often is enough, they need not rest.
  await expect(stage).toHaveAttribute('data-level', /half|rest/, { timeout: 40_000 })
  const where = () => scene.locator('[data-bar]').evaluate((bar) => (bar as HTMLElement).style.transform)
  const before = await where()
  await expect.poll(where).not.toBe(before)

  const guard = scene.getByRole('switch', { name: 'Budget' })
  await guard.click()
  await expect(guard).toHaveAttribute('aria-checked', 'false')
  const speck = () => stage.locator('> span').first().evaluate((each) => each.style.transform)
  const held = await speck()
  await expect.poll(speck).not.toBe(held)
  await page.waitForTimeout(1500)
  await expect(stage).toHaveAttribute('data-level', 'full')
})

test('with reduced motion there is nothing to stress', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/wasp/showcase')
  const scene = page.locator('#budget')
  await scene.scrollIntoViewIfNeeded()
  await expect(scene).toHaveAttribute('data-ready')
  await expect(scene.getByRole('button', { name: 'Stress this page' })).toBeDisabled()

  await page.goto('/docs/wasp/budget')
  await expect(page.getByRole('status').filter({ hasText: 'Everything rests' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Keep the page busy' })).toBeDisabled()
})

for (const [path, part, press] of [['/wasp/showcase', '#clock canvas'], ['/wasp/showcase', '#budget [data-stage]', 'Stress this page'], ['/docs/wasp/budget', '.loaf', 'Keep the page busy']]) {
  test(`nothing from ${path} ${part} runs on after leaving the page`, async ({ page }) => {
    test.setTimeout(60_000)
    await page.addInitScript(() => {
      const ask = requestAnimationFrame
      Object.assign(window, { asked: 0 })
      window.requestAnimationFrame = (work) => {
        ;(window as unknown as { asked: number }).asked++
        return ask(work)
      }
    })
    const asked = () => page.evaluate(() => (window as unknown as { asked: number }).asked)
    await page.goto(path)
    await page.locator(part).evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
    if (press) await page.getByRole('button', { name: press }).click()
    const start = await asked()
    // Something is moving. How fast depends on the machine.
    await expect.poll(asked, { timeout: 15_000 }).toBeGreaterThan(start + 5)
    // This link opens a page without loading a new document, so whatever was left behind would still be here.
    const next = path === '/wasp/showcase' ? '/tools' : '/docs/faq'
    await page.locator(`a[href="${next}"]`).first().evaluate((link) => (link as HTMLElement).click())
    await expect(page).toHaveURL(new RegExp(`${next}$`))
    await expect(async () => {
      const before = await asked()
      await page.waitForTimeout(500)
      expect((await asked()) - before).toBeLessThan(5)
    }).toPass({ timeout: 15_000 })
  })
}

test('the example in the guide rests its crumbs while the page is busy', async ({ page }) => {
  test.setTimeout(60_000)
  await page.goto('/docs/wasp/budget')
  const status = page.getByRole('status').filter({ hasText: 'Crumbs' })
  await expect(status).toBeVisible()
  await page.getByRole('button', { name: 'Keep the page busy' }).click()
  await expect(status).toHaveText('Crumbs rest', { timeout: 30_000 })
  await expect(page.getByRole('button', { name: 'Let the page rest' })).toHaveAttribute('aria-pressed', 'true')
})
