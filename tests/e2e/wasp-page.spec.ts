import { expect, test, type Page } from '@playwright/test'

const letter = (page: Page, index = 1) => page.locator('.wasp-name > [data-letter]').nth(index)
const left = async (page: Page, index = 1) => Math.round((await letter(page, index).boundingBox())!.x)
const settled = (page: Page) => expect(page.locator('.wasp-name > [data-moving]')).toHaveCount(0, { timeout: 15_000 })
const openBar = async (page: Page, isMobile: boolean) => {
  if (isMobile) await page.getByRole('button', { name: 'Controls' }).click()
}

test('a letter of the name can be dragged away, and springs back when let go', async ({ page }) => {
  await page.goto('/wasp')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/WEFIK WASP/)
  await expect(letter(page)).toHaveCSS('cursor', 'grab')
  await settled(page)
  const home = await left(page)
  const box = (await letter(page).boundingBox())!
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 80, y + 30, { steps: 5 })
  expect(await left(page)).toBe(home + 80)
  await expect(letter(page)).toHaveAttribute('data-moving')
  await page.mouse.up()
  await settled(page)
  expect(await left(page)).toBe(home)
  // A finger moving up or down over the letters has to scroll the page.
  await expect(letter(page)).toHaveCSS('touch-action', 'pan-y')
})

test('Pause all holds every letter still, scrolling goes on, and Play all lets them land', async ({ page, isMobile }) => {
  await page.goto('/wasp')
  await expect(letter(page)).toHaveCSS('cursor', 'grab')
  await settled(page)
  await openBar(page, isMobile)
  await page.getByRole('button', { name: /throw them all/ }).click()
  await page.waitForTimeout(350)
  await page.getByRole('button', { name: 'Pause all' }).click()
  const poses = () => page.locator('.wasp-name > [data-letter] > span').evaluateAll((faces) => faces.map((face) => (face as HTMLElement).style.transform))
  await page.waitForTimeout(100)
  const held = await poses()
  expect(held.some((pose) => /translate3d\(0px, -?\d{2,}/.test(pose))).toBe(true)
  await page.waitForTimeout(400)
  expect(await poses()).toEqual(held)
  await page.getByRole('slider', { name: 'Position in the page' }).fill('0.5')
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(1000)
  await page.getByRole('slider', { name: 'Position in the page' }).fill('0')
  await page.getByRole('button', { name: 'Play all' }).click()
  await settled(page)
  expect(await left(page)).toBeGreaterThanOrEqual(0)
})

test('the timeline follows its playhead both ways, and the page follows with it', async ({ page }) => {
  await page.goto('/wasp')
  const playhead = page.getByRole('slider', { name: 'Timeline playhead' })
  await playhead.scrollIntoViewIfNeeded()
  const dial = page.locator('#timelines .dial')
  const button = page.locator('#timelines .buy')
  await playhead.fill('1')
  await expect(button).toHaveCSS('transform', /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/)
  const end = await page.evaluate(() => scrollY)
  await playhead.fill('0.6')
  await expect(page.locator('[data-clock]')).toHaveText(/^2\.2/)
  // Two steps overlap there, and both lines of code are marked.
  await expect(page.locator('.wasp-code > [data-active]')).toHaveText([/'\.hole'/, /'\.dial'/])
  await expect(button).toHaveCSS('transform', 'matrix(0, 0, 0, 0, 0, 0)')
  expect(await page.evaluate(() => scrollY)).toBeLessThan(end)
  await playhead.fill('0.1')
  await expect(dial).toHaveCSS('transform', /^matrix\(0, 0, 0, 0/)
  // The scene is held still in the view all the while.
  expect(await page.locator('[data-hold]').evaluate((hold) => Math.round(hold.getBoundingClientRect().top))).toBe(0)
})

test('with reduced motion the timeline is a still scene with a button for each step', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/wasp')
  await expect(page.locator('[data-hold]')).toHaveCSS('position', 'static')
  await expect(page.locator('[data-clock]')).toHaveText('3.70 s')
  const before = await page.locator('#timelines').boundingBox()
  await page.getByRole('button', { name: '3. Aerial' }).click()
  await expect(page.locator('[data-clock]')).toHaveText('1.80 s')
  await expect(page.locator('#timelines .buy')).toHaveCSS('transform', 'matrix(0, 0, 0, 0, 0, 0)')
  expect((await page.locator('#timelines').boundingBox())!.height).toBe(before!.height)
})

test('on a screen too low to hold the scene, the playhead moves the card and not the page', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 390 })
  await page.goto('/wasp')
  const playhead = page.getByRole('slider', { name: 'Timeline playhead' })
  await playhead.scrollIntoViewIfNeeded()
  await playhead.fill('0.5')
  const at = await page.evaluate(() => scrollY)
  await playhead.fill('0')
  await expect(page.locator('[data-clock]')).toHaveText('0.00 s')
  expect(await page.evaluate(() => scrollY)).toBe(at)
})

test('the finished card fits its stage on every screen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The sizes are set here, so one project is enough.')
  await page.goto('/wasp')
  for (const [width, height] of [[320, 568], [390, 664], [844, 390], [768, 1024], [1024, 640], [1440, 900], [2560, 1300]]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(150)
    await page.getByRole('slider', { name: 'Timeline playhead' }).fill('1')
    await expect(page.locator('[data-clock]')).toHaveText('3.70 s')
    const spare = await page.evaluate(() => {
      const [card, stage, hold] = ['#timelines .card', '#timelines [data-preview]', '[data-hold]'].map((each) => document.querySelector(each)!)
      const [inner, outer] = [card.getBoundingClientRect(), stage.getBoundingClientRect()]
      return { card: Math.round(Math.min(inner.top - outer.top, outer.bottom - inner.bottom)), hold: hold.scrollHeight - hold.clientHeight }
    })
    expect(spare.card, `card at ${width}x${height}`).toBeGreaterThanOrEqual(0)
    expect(spare.hold, `scene at ${width}x${height}`).toBeLessThanOrEqual(1)
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the name, the finished card and the code are all there to read', async ({ page }) => {
    await page.goto('/wasp')
    await expect(letter(page, 3)).toBeVisible()
    await expect(page.locator('#timelines .word').first()).toBeVisible()
    await expect(page.locator('#timelines .buy')).toHaveCSS('transform', 'none')
    await expect(page.locator('.wasp-code')).toContainText(".to('.card'")
  })
})
