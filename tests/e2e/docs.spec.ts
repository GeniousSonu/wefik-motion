import { expect, test } from '@playwright/test'

test('a page can be copied as Markdown, and read at its own address', async ({ page, request }) => {
  const text = await (await request.get('/docs/wasp/quick-start.md')).text()
  expect(text).toContain('# WASP quick start')
  await page.addInitScript(() => {
    // Clipboards differ between browsers and need permission, so what is handed over is kept here.
    Object.defineProperty(navigator, 'clipboard', { value: { write: async ([item]: ClipboardItem[]) => void ((window as never as { copied: string }).copied = await (await item.getType('text/plain')).text()) } })
  })
  await page.goto('/docs/wasp/quick-start')
  await page.getByRole('button', { name: 'Copy page as Markdown' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Copied' })).toBeVisible()
  expect(await page.evaluate(() => (window as never as { copied: string }).copied)).toBe(text)
})

test('the package manager is chosen once, for every command', async ({ page }) => {
  await page.goto('/docs/installation')
  await page.getByRole('button', { name: 'pnpm' }).first().click()
  await expect(page.getByText('pnpm add tailwindcss @tailwindcss/vite')).toBeVisible()
  await page.goto('/docs/getting-started')
  await expect(page.getByText('pnpm dlx shadcn@latest init -d')).toBeVisible()
})

test('the page without a framework runs in its frame', async ({ page }) => {
  await page.goto('/docs/wasp/frameworks')
  await page.getByRole('heading', { name: 'No framework' }).scrollIntoViewIfNeeded()
  await page.getByRole('link', { name: 'Where wasp.min.js comes from' }).scrollIntoViewIfNeeded()
  const heading = page.frameLocator('iframe[title="index.html, running"]').getByRole('heading', { name: 'Slow bread, on time.' })
  await expect(heading).toBeVisible()
  // Split into words by the engine, so the script has run.
  await expect(heading.locator('[data-wasp-part]').first()).toBeVisible()
  await expect(page.frameLocator('iframe[title="index.html, running"]').getByText('Salt')).toHaveCSS('opacity', '1')
})

test('dragging the playhead of the timeline example moves the ticket', async ({ page }) => {
  await page.goto('/docs/wasp/timeline')
  const stamp = page.getByLabel('Live result').getByText('PAID')
  await expect(stamp).toHaveCSS('opacity', '1')
  await page.getByRole('slider', { name: 'Playhead' }).fill('0')
  await expect(stamp).toHaveCSS('opacity', '0')
})

test('search finds a section inside a guide', async ({ page }) => {
  await page.goto('/docs/introduction')
  await page.getByRole('button', { name: 'Search' }).click()
  await page.getByRole('combobox').fill('stiffness and damping')
  await page.getByRole('option', { name: /Stiffness and damping/ }).first().click()
  await expect(page).toHaveURL(/\/docs\/wasp\/springs#stiffness-and-damping$/)
  await expect(page.getByRole('heading', { name: 'Stiffness and damping' })).toBeInViewport()
})
