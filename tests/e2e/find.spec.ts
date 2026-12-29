import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/** Clipboards need permission and differ between browsers, so what is copied is kept in the page. */
const keepCopies = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text: string) => void ((window as never as { copied: string }).copied = text) } })
  })
const copied = (page: Page) => page.evaluate(() => (window as never as { copied?: string }).copied)

test.describe('search', () => {
  test('the chosen result runs beside the list, and changes with the arrow keys', async ({ page, isMobile }) => {
    test.skip(isMobile, 'A phone has no room beside the list.')
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/docs/introduction')
    await page.getByRole('button', { name: 'Search' }).click()
    const box = page.getByRole('combobox')
    await box.fill('helix')
    const preview = page.locator('dialog[open] [data-preview]')
    await expect(page.getByRole('option', { name: /Helix Loader/ })).toHaveAttribute('aria-selected', 'true')
    await expect(preview.locator('[role="status"], svg, span').first()).toBeAttached()
    await box.fill('pricing')
    await expect(preview.locator('iframe')).toHaveAttribute('src', '/preview/pricing-table')
    await box.press('ArrowDown')
    await expect(preview.locator('iframe')).toHaveCount(0)
    // However tall what runs in it is, the box stays on the screen.
    const dialog = (await page.locator('dialog[open]').boundingBox())!
    expect(dialog.y + dialog.height).toBeLessThanOrEqual(page.viewportSize()!.height)
    expect(errors).toEqual([])
  })

  test('on a phone nothing is run or fetched for a preview that has no room', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Wide screens have the preview.')
    const asked: string[] = []
    page.on('request', (request) => asked.push(request.url()))
    await page.goto('/')
    await page.getByRole('button', { name: 'Search', exact: true }).tap()
    await page.getByRole('combobox').fill('helix')
    await expect(page.getByRole('option', { name: /Helix Loader/ })).toBeVisible()
    await page.waitForTimeout(700)
    await expect(page.locator('dialog[open] [data-preview]')).toHaveCount(0)
    expect(asked.filter((url) => url.endsWith('/previews.json'))).toEqual([])
  })

  test('the install command is copied from the keyboard and from the button', async ({ page }) => {
    await keepCopies(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    const box = page.getByRole('combobox')
    await box.fill('helix')
    await expect(page.getByRole('option', { name: /Helix Loader/ })).toBeVisible()
    await box.press('Control+c')
    await expect.poll(() => copied(page)).toMatch(/^npx shadcn@latest add http.*\/r\/helix-loader\.json$/)
    await box.fill('magnetic button')
    await page.locator('dialog[open]').getByRole('button', { name: /^Copy .*Magnetic Button/ }).click()
    await expect.poll(() => copied(page)).toMatch(/magnetic-button\.json$/)
    // A guide cannot be installed, so nothing offers to.
    await box.fill('browser support')
    await expect(page.locator('dialog[open]').getByRole('button', { name: /^Copy / })).toHaveCount(0)
  })

  test('text picked out in the box is copied as text', async ({ page }) => {
    await keepCopies(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    const box = page.getByRole('combobox')
    await box.fill('helix')
    await expect(page.getByRole('option', { name: /Helix Loader/ })).toBeVisible()
    await box.selectText()
    await box.press('Control+c')
    expect(await copied(page)).toBeUndefined()
  })

  test('open, it is accessible', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    await page.getByRole('combobox').fill('card')
    await expect(page.getByRole('option').first()).toBeVisible()
    await expect(async () => {
      const { violations } = await new AxeBuilder({ page }).include('dialog[open]').analyze()
      expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical').map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join()}`)).toEqual([])
    }).toPass({ timeout: 15_000 })
  })
})

test('a card copies its install command without being opened', async ({ page }) => {
  await keepCopies(page)
  await page.goto('/components')
  await page.getByRole('button', { name: 'Copy the install command for Magnetic Button' }).click()
  await expect.poll(() => copied(page)).toMatch(/\/r\/magnetic-button\.json$/)
  await expect(page).toHaveURL('/components')
})

test('a card grows into the stage of its page, alone', async ({ page }) => {
  await page.goto('/components')
  test.skip(!(await page.evaluate(() => 'startViewTransition' in document)), 'This browser changes the page without it.')
  await page.evaluate(() => {
    const seen: string[] = []
    ;(window as never as { seen: string[] }).seen = seen
    const start = document.startViewTransition.bind(document)
    document.startViewTransition = ((change: never) => {
      const transition = start(change)
      void transition.ready.then(() => {
        for (const animation of document.getAnimations()) {
          const name = /::view-transition-group\((stage-[\w-]+)\)/.exec((animation.effect as KeyframeEffect)?.pseudoElement ?? '')?.[1]
          if (name) seen.push(name)
        }
      })
      return transition
    }) as typeof document.startViewTransition
  })
  const card = page.getByRole('main').getByRole('link', { name: 'Liquid Metal Button', exact: true })
  await card.hover()
  // The next page has to be here already for the two to be joined.
  await page.waitForLoadState('networkidle')
  await card.click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Liquid Metal Button', { timeout: 15_000 })
  await expect.poll(() => page.evaluate(() => (window as never as { seen: string[] }).seen)).toEqual(['stage-liquid-metal-button'])
})

test('a shader on a card gives its WebGL context back once it has scrolled away', async ({ page }) => {
  await page.addInitScript(() => {
    const open = new Set<WebGLRenderingContext>()
    Object.assign(window, { open })
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...given: Parameters<typeof original>) {
      const context = original.apply(this, given)
      if (context && String(given[0]).startsWith('webgl')) open.add(context as WebGLRenderingContext)
      return context
    } as typeof original
  })
  const alive = () => page.evaluate(() => [...(window as unknown as { open: Set<WebGLRenderingContext> }).open].filter((each) => !each.isContextLost()).length)
  await page.goto('/backgrounds')
  test.skip(!(await page.evaluate(() => document.createElement('canvas').getContext('webgl'))), 'This machine has no WebGL, so there is nothing to give back.')
  await page.evaluate(() => (window as unknown as { open: Set<unknown> }).open.clear())
  await page.locator('#shaders').scrollIntoViewIfNeeded()
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  await expect.poll(alive, { timeout: 15_000 }).toBeGreaterThan(0)
  await page.setViewportSize({ width: 390, height: 500 })
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await expect.poll(alive, { timeout: 15_000 }).toBe(0)
})
