import { expect, test, type Page } from '@playwright/test'

const slider = (page: Page) => page.getByRole('slider', { name: 'Wingbeat' })
const turn = (page: Page) => page.locator('main [data-blade]').first().evaluate((blade) => Number(/rotate\((-?[\d.]+)deg\)/.exec((blade as SVGElement).style.transform)?.[1] ?? 0))
/** The page is awake once the wings answer the slider. */
const awake = (page: Page) =>
  expect(async () => {
    await slider(page).fill('0.29')
    expect(await turn(page)).toBeGreaterThan(30)
  }).toPass({ timeout: 20_000 })

test('the logo beats its wings by itself, by slider and by press, and always comes to rest open', async ({ page }) => {
  await page.goto('/wasp')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('WEFIK WASP')
  await awake(page)
  await slider(page).fill('1')
  expect(await turn(page)).toBe(0)
  await expect(page.locator('main [data-beat]').first()).toHaveCSS('opacity', '0.16')
  await page.getByRole('button', { name: 'Beat the wings' }).click()
  await expect.poll(() => turn(page)).toBeGreaterThan(5)
  await expect(slider(page)).toHaveValue('1', { timeout: 15_000 })
  expect(await turn(page)).toBe(0)
})

test('with reduced motion the logo keeps still until it is moved by hand', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/wasp')
  await page.waitForTimeout(1200)
  expect(await turn(page)).toBe(0)
  await awake(page)
})

test('a page that runs WASP can be told apart from one that does not', async ({ page }) => {
  await page.goto('/wasp')
  await expect.poll(() => page.evaluate(() => (window as { WEFIK_WASP?: string }).WEFIK_WASP)).toMatch(/^\d+\.\d+\.\d+$/)
  await page.goto('/docs/faq')
  expect(await page.evaluate(() => 'WEFIK_WASP' in window)).toBe(false)
})

test('the six demos do what their code says', async ({ page }) => {
  await page.goto('/wasp')
  await awake(page)
  const stage = (name: string) => page.locator(`[data-call="${name}"]`)

  await stage('tween').scrollIntoViewIfNeeded()
  await expect(stage('tween').locator('.bar').last()).toHaveCSS('transform', /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/)

  await stage('scrub').scrollIntoViewIfNeeded()
  const filled = () => stage('scrub').locator('.fill').evaluate((line) => new DOMMatrix(getComputedStyle(line).transform).a)
  await expect.poll(filled).toBeLessThan(0.05)
  await stage('scrub').getByRole('region').evaluate((box) => box.scrollTo({ top: box.scrollHeight, behavior: 'instant' }))
  await expect.poll(filled).toBeGreaterThan(0.99)

  const order = () => stage('shuffle').locator('li').allTextContents()
  const before = await order()
  await page.getByRole('button', { name: 'Move the first to the end' }).click()
  expect(await order()).toEqual([...before.slice(1), before[0]])
  await expect(stage('shuffle').locator('[style*="translate"]')).toHaveCount(0)

  const puck = stage('flick').locator('.puck')
  await puck.scrollIntoViewIfNeeded()
  const at = async () => Math.round((await puck.boundingBox())!.x)
  const [home, box] = [await at(), (await puck.boundingBox())!]
  await page.mouse.move(box.x + 48, box.y + 48)
  await page.mouse.down()
  await page.mouse.move(box.x + 98, box.y + 48, { steps: 5 })
  expect(await at()).toBe(home + 50)
  await page.mouse.up()
  await expect.poll(at, { timeout: 15_000 }).toBe(home)
})

test('the Time Machine opens on the homepage, and leaves with it', async ({ page, isMobile }) => {
  await page.goto('/wasp')
  await awake(page)
  const bar = page.getByRole('region', { name: 'WASP Time Machine' })
  await page.getByRole('button', { name: 'Open it on this page' }).click()
  await expect(bar).toBeVisible()
  await bar.getByRole('button', { name: 'Close' }).click()
  await expect(bar).toHaveCount(0)
  await page.getByRole('button', { name: 'Open it on this page' }).click()
  await expect(bar).toBeVisible()
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await page.getByRole('navigation', { name: 'WEFIK WASP' }).getByRole('link', { name: isMobile ? 'Showcase' : 'Compare' }).click()
  await expect(page).toHaveURL(isMobile ? '/wasp/showcase' : '/wasp/compare')
  await expect(bar).toHaveCount(0)
})

test('leaving while the Time Machine is still on its way does not open it on the next page', async ({ page }) => {
  await page.goto('/wasp')
  await awake(page)
  // Only the Time Machine's own file is held back, until the page has been left.
  let release = () => {}
  const left = new Promise<void>((done) => (release = done))
  let held = 0
  await page.route('**/*.js', async (route) => {
    const response = await route.fetch()
    if ((await response.text()).includes('data-wasp-time')) {
      held++
      await left
    }
    await route.fulfill({ response })
  })
  await page.getByRole('button', { name: 'Open it on this page' }).click()
  await expect.poll(() => held).toBeGreaterThan(0)
  await page.getByRole('navigation', { name: 'WEFIK WASP' }).getByRole('link', { name: 'Compare' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('WASP beside GSAP')
  release()
  await page.waitForTimeout(1500)
  await expect(page.getByRole('region', { name: 'WASP Time Machine' })).toHaveCount(0)
})

test('no two landmarks of the WASP pages share a name', async ({ page }) => {
  for (const path of ['/wasp', '/wasp/showcase', '/wasp/compare', '/wasp/brand']) {
    await page.goto(path)
    const names = await page.locator('nav').evaluateAll((all) => all.map((nav) => nav.getAttribute('aria-label')))
    expect(new Set(names).size, path).toBe(names.length)
  }
})

test('a link from the homepage lands on its scene in the showcase', async ({ page }) => {
  await page.goto('/wasp')
  await page.getByRole('link', { name: 'Try it in the showcase: Flow' }).click()
  await expect(page).toHaveURL('/wasp/showcase#flow')
  await expect(page.locator('#flow-title')).toBeInViewport()
})

test('every logo file on the brand page is there to download', async ({ page, request }) => {
  await page.goto('/wasp/brand')
  const links = page.locator('a[download]')
  await expect(links).toHaveCount(5)
  for (const link of await links.all()) {
    const file = await request.get((await link.getAttribute('href'))!)
    expect(file.headers()['content-type']).toContain('image/svg+xml')
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the homepage shows the whole logo, the words and the code', async ({ page }) => {
    await page.goto('/wasp')
    await expect(page.locator('main [data-blade]').first()).toBeVisible()
    await expect(page.getByText('Admit one')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Six calls, most of a website' })).toBeVisible()
    await expect(page.locator('main')).toContainText('flow(() => list.append(list.children[0]))')
  })
})
