import { expect, test } from '@playwright/test'

const names = ['Install', 'Own', 'Move', 'Browse'] as const
const drawings = { Install: /^Install belt/, Own: /^File stack/, Move: /^Falling dominoes/, Browse: /^Category rack/ }

test('the cards change without laying the page out on every frame, and stop when they are asked to', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome counts layouts for a page.')
  await page.goto('/')
  const cards = page.getByRole('region', { name: 'What you get' })
  await cards.getByRole('tab', { name: 'Own' }).scrollIntoViewIfNeeded()
  await page.waitForTimeout(800)
  const meter = await page.context().newCDPSession(page)
  await meter.send('Performance.enable')
  const layouts = async () => (await meter.send('Performance.getMetrics')).metrics.find(({ name }) => name === 'LayoutCount')!.value
  const before = await layouts()
  for (let i = 0; i < 8; i++) {
    await cards.getByRole('tab', { name: names[i % 4] }).click()
    await page.waitForTimeout(450)
  }
  // Each change mounts one card and later removes one. Laid out on every frame it would be some thirty a change.
  expect((await layouts()) - before).toBeLessThan(8 * 12)
  await expect(cards.getByRole('tab', { name: 'Browse' })).toHaveAttribute('aria-selected', 'true')
  await expect(cards.locator('.showcase-panel')).toHaveCount(1)
})

test('everything in a card stays inside the stage, at every width', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The widths are set here, so one project is enough.')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const cards = page.getByRole('region', { name: 'What you get' })
  for (const width of [320, 390, 640, 768, 1024, 1194, 2560]) {
    await page.setViewportSize({ width, height: 900 })
    for (const name of names) {
      await cards.getByRole('tab', { name }).click()
      // The new card has arrived, and the one before it has gone.
      await expect(cards.getByRole('group', { name: drawings[name] })).toBeVisible()
      await expect(cards.locator('.showcase-panel')).toHaveCount(1)
      const outside = await cards.locator('[role="tabpanel"]').evaluate((stage) => {
        const box = stage.getBoundingClientRect()
        return [...stage.querySelectorAll('h3, code, li, a, button, canvas')].filter((element) => {
          const own = element.getBoundingClientRect()
          return own.left < box.left || own.right > box.right || own.top < box.top || own.bottom > box.bottom || element.scrollWidth > element.clientWidth + 1
        }).map((element) => `${element.tagName} ${element.textContent}`)
      })
      expect(outside, `${name} at ${width}`).toEqual([])
      // The drawing itself: nothing is painted on the outermost pixels of its area.
      const touches = await cards.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
        const { width: w, height: h } = canvas
        const pen = canvas.getContext('2d')!
        return [pen.getImageData(0, 0, w, 1), pen.getImageData(0, h - 1, w, 1), pen.getImageData(0, 0, 1, h), pen.getImageData(w - 1, 0, 1, h)].some(({ data }) => data.some((value) => value > 0))
      })
      expect(touches, `the drawing of ${name} at ${width}`).toBe(false)
    }
  }
})

test('header, headings and content share their edges', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The widths are set here, so one project is enough.')
  await page.goto('/')
  // The logo is on its way for the first moment.
  await expect(page.locator('html[data-intro]')).not.toBeAttached()
  for (const width of [390, 1024, 1194, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 })
    const edges = await page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
      const [logo, nav, heading, stage, footer] = ['header .logo', 'header nav', '[aria-label="What you get"] h2', '[role="tabpanel"]', 'footer'].map(box)
      return { left: [logo.left, heading.left, stage.left, footer.left], right: [nav.right, stage.right, footer.right] }
    })
    for (const side of Object.values(edges)) expect(Math.max(...side) - Math.min(...side), `${JSON.stringify(edges)} at ${width}`).toBeLessThan(2)
  }
})

test('the intro plays once a session, on the homepage, and hides nothing', async ({ page }) => {
  const marked = () => page.evaluate(() => 'intro' in document.documentElement.dataset)
  await page.goto('/', { waitUntil: 'commit' })
  await expect(page.locator('html[data-intro]')).toBeAttached()
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.locator('html[data-intro]')).not.toBeAttached()
  await page.reload()
  expect(await marked()).toBe(false)
})

test('the intro is left out with reduced motion and on other pages', async ({ page }) => {
  await page.goto('/docs/introduction')
  expect(await page.evaluate(() => sessionStorage.wefikIntro)).toBeUndefined()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  expect(await page.evaluate(() => sessionStorage.wefikIntro)).toBeUndefined()
})

test('a line shows only when the next page takes its time', async ({ page }) => {
  // Without anything fetched ahead, every page change has to wait for the answer, which is held back here.
  let wait = 900
  await page.route(/_rsc=/, async (route) => {
    if (route.request().headers()['next-router-prefetch']) return route.abort()
    await new Promise((done) => setTimeout(done, wait))
    await route.continue().catch(() => {})
  })
  await page.goto('/docs/faq')
  const line = page.getByRole('progressbar', { name: 'Loading the page' })
  await page.locator('main').getByRole('link', { name: 'Performance' }).click()
  await expect(line).toBeVisible()
  await expect(page).toHaveURL('/docs/performance')
  await expect(line).toHaveCount(0)
  wait = 0
})
