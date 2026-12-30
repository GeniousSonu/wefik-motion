import { expect, test, type Page } from '@playwright/test'

/* eslint-disable @typescript-eslint/no-explicit-any */
declare const wasp: any

async function blank(page: Page) {
  await page.goto('/robots.txt')
  await page.setContent('<!DOCTYPE html><style>@keyframes spin{to{rotate:360deg}}.box{width:40px;height:40px;background:#ccc}#css{animation:spin 4s linear infinite}</style><div class="box" id="a"></div><div class="box" id="css"></div><ul><li class="row big:wide"><i style="display:block">1</i></li><li class="row">2</li></ul><button id="b">Page</button>')
  await page.addScriptTag({ url: '/wasp/wasp.dev.js' })
  await page.evaluate(() => {
    Object.assign(window, { shut: wasp.timeMachine(), pressed: 0 })
    document.getElementById('b')!.onclick = () => (window as any).pressed++
  })
}
const x = (page: Page) => page.evaluate(() => new DOMMatrix(getComputedStyle(document.getElementById('a')!).transform).e)
const spin = (page: Page) => page.evaluate(() => document.getElementById('css')!.getAnimations()[0].currentTime as number)
const bar = (page: Page) => page.getByRole('region', { name: 'WASP Time Machine' })
const back = (page: Page, seconds: number) =>
  bar(page).getByRole('slider', { name: 'Moment' }).evaluate((slider: HTMLInputElement, to) => {
    slider.value = String(-to)
    slider.dispatchEvent(new Event('input'))
  }, seconds)

test('it holds the page, turns it back, and lets it go on without a jump', async ({ page }) => {
  await blank(page)
  await page.evaluate(() => void wasp.animate('#a', { x: [0, 1000] }, { duration: 10, ease: 'linear' }))
  // On a slow machine it takes longer until there is half a second to go back to.
  await expect.poll(() => bar(page).getByRole('slider').getAttribute('min').then(Number), { timeout: 20_000 }).toBeLessThan(-0.7)
  await bar(page).getByRole('button', { name: 'Hold' }).click()
  const [here, turn] = [await x(page), await spin(page)]
  await page.waitForTimeout(600)
  expect([await x(page), await spin(page)]).toEqual([here, turn])

  await back(page, 0.5)
  await expect(bar(page).getByText('0.50 s ago')).toBeVisible()
  const past = await x(page)
  expect(here - past).toBeGreaterThan(20)
  expect(here - past).toBeLessThan(90)
  expect(turn - (await spin(page))).toBeCloseTo(500, -1)

  // From the first frame after letting go, it is a little further than it was held, and not half a second on.
  const steps = await page.evaluate(async () => {
    const seen: number[] = []
    document.querySelector('[data-wasp-time]')!.shadowRoot!.querySelector<HTMLElement>('[data-hold]')!.click()
    for (let i = 0; i < 4; i++) {
      await new Promise((done) => requestAnimationFrame(done))
      seen.push(new DOMMatrix(getComputedStyle(document.getElementById('a')!).transform).e)
    }
    return seen
  })
  expect(steps[0]).toBeGreaterThanOrEqual(here - 0.01)
  expect(steps[0] - here).toBeLessThan(4)
  await expect.poll(() => x(page)).toBeGreaterThan(here + 10)
})

test('an animation that is over can still be turned back, and does not end twice', async ({ page }) => {
  await blank(page)
  await page.evaluate(async () => {
    Object.assign(window, { ends: 0 })
    document.getElementById('css')!.getAnimations()[0].cancel()
    const once = document.getElementById('b')!.animate({ opacity: [0, 1] }, { duration: 300, fill: 'both' })
    once.onfinish = () => (window as any).ends++
    await wasp.animate('#a', { x: [0, 100] }, { duration: 0.6, ease: 'linear', onComplete: () => (window as any).ends++ }).finished
  })
  await page.waitForTimeout(900)
  // The 0.9 s in which nothing moved are not counted.
  await back(page, 0.3)
  const middle = await x(page)
  expect(middle).toBeGreaterThan(15)
  expect(middle).toBeLessThan(85)
  await bar(page).getByRole('button', { name: 'Play' }).click()
  await page.waitForTimeout(300)
  expect(await x(page)).toBe(100)
  expect(await page.evaluate(() => (window as any).ends)).toBe(2)
})

test('styles are put back at once, also where the page has transitions of its own', async ({ page }) => {
  await blank(page)
  const sliding = await page.evaluate(async () => {
    const box = document.getElementById('a')!
    // The clock stands still while nothing moves, so this has to be the only thing that does.
    document.getElementById('css')!.getAnimations()[0].cancel()
    await wasp.animate(box, { x: [0, 100] }, { duration: 0.6, ease: 'linear' }).finished
    // Added in the same frame as the last step, it would turn that step into a slide of 5 seconds.
    await new Promise((done) => setTimeout(done, 200))
    document.head.insertAdjacentHTML('beforeend', '<style>#a{transition:transform 5s linear}</style>')
    await new Promise((done) => setTimeout(done, 200))
    return document.getAnimations().length
  })
  expect(sliding).toBe(0)
  await back(page, 0.3)
  const at = await page.evaluate(() => {
    const box = document.getElementById('a')!
    return { shown: new DOMMatrix(getComputedStyle(box).transform).e, written: new DOMMatrix(box.style.transform).e }
  })
  expect(at.written).toBeGreaterThan(15)
  expect(at.written).toBeLessThan(85)
  expect(at.shown).toBeCloseTo(at.written, 0)
})

test('what was over or paused before Hold is left alone', async ({ page }) => {
  await blank(page)
  const after = await page.evaluate(async () => {
    const [hold, b] = [document.querySelector('[data-wasp-time]')!.shadowRoot!.querySelector<HTMLElement>('[data-hold]')!, document.getElementById('b')!]
    document.getElementById('css')!.getAnimations()[0].cancel()
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
    let ends = 0
    const over = b.animate({ opacity: [0, 1] }, { duration: 200, fill: 'both' })
    over.onfinish = () => ends++
    const still = b.animate({ rotate: ['0deg', '90deg'] }, { duration: 9000 })
    await over.finished
    still.pause()
    await wait(200)
    still.currentTime = 4000
    hold.click()
    await wait(200)
    hold.click()
    await wait(500)
    return { ends, over: over.playState, still: still.playState, at: still.currentTime }
  })
  expect(after).toEqual({ ends: 1, over: 'finished', still: 'paused', at: 4000 })
})

test('the speed the page has chosen is kept, and given back', async ({ page }) => {
  await blank(page)
  await page.evaluate(() => {
    wasp.configure({ speed: 0.5 })
    wasp.animate('#a', { x: [0, 1000] }, { duration: 10, ease: 'linear' })
  })
  const speed = () => page.evaluate(() => wasp.hooks.speed)
  await bar(page).getByRole('button', { name: 'Hold' }).click()
  await bar(page).getByRole('button', { name: 'Play' }).click()
  await page.waitForTimeout(200)
  expect(await speed()).toBe(0.5)
  await bar(page).getByRole('button', { name: 'Tenth speed' }).click()
  expect(await speed()).toBe(0.1)
  await bar(page).getByRole('button', { name: 'Close' }).click()
  await page.waitForTimeout(200)
  expect(await speed()).toBe(0.5)
})

test('an element that is picked says what moves it, in code, and the page does not feel the press', async ({ page }) => {
  await blank(page)
  await page.evaluate(() => {
    wasp.animate('.row', { opacity: [0, 1], y: [40, null], color: "it's" }, { duration: 0.8, ease: wasp.eases.out, stagger: wasp.stagger(0.1), repeat: Infinity, decorative: true })
  })
  await page.locator('i').evaluate((part) => part.animate({ color: ['red', 'blue'] }, 60_000))
  await bar(page).getByRole('button', { name: 'Pick' }).click()
  await page.locator('.row').first().click()
  const code = "// Take stagger from your own code: it is a function.\nanimate('.row', { opacity: [0, 1], y: [40, null], color: 'it\\'s' }, { duration: 0.8, ease: 'out', repeat: Infinity, decorative: true })"
  await expect(bar(page).locator('pre')).toHaveText(code)
  await expect(bar(page).getByText(/^Running, \d+%$/)).toBeVisible()

  await bar(page).getByRole('button', { name: 'Pick' }).click()
  await page.locator('#b').click()
  await expect(bar(page).getByText('Nothing has moved it lately.')).toBeVisible()
  expect(await page.evaluate(() => (window as any).pressed)).toBe(0)
  await page.locator('#b').click()
  expect(await page.evaluate(() => (window as any).pressed)).toBe(1)

  await bar(page).getByRole('combobox', { name: 'Elements that moved' }).focus()
  await bar(page).getByRole('combobox', { name: 'Elements that moved' }).selectOption({ label: '.row' })
  await expect(bar(page).locator('pre')).toBeVisible()
})

test('closed, it leaves the page as it would have been', async ({ page }) => {
  await blank(page)
  const native = await page.evaluate(() => /native code/.test(String(Function.prototype.toString.call(requestAnimationFrame))))
  expect(native).toBe(false)
  await page.evaluate(() => void wasp.animate('#a', { x: [0, 1000] }, { duration: 10, ease: 'linear' }))
  await page.waitForTimeout(400)
  await bar(page).getByRole('button', { name: 'Tenth speed' }).click()
  await bar(page).getByRole('button', { name: 'Hold' }).click()
  await bar(page).getByRole('button', { name: 'Close' }).click()
  await expect(bar(page)).toHaveCount(0)
  expect(await page.evaluate(() => /native code/.test(Function.prototype.toString.call(requestAnimationFrame)))).toBe(true)
  const from = await x(page)
  await page.waitForTimeout(500)
  expect(await x(page)).toBeGreaterThan(from + 20)
  expect(await page.evaluate(() => document.getElementById('css')!.getAnimations()[0].playState)).toBe('running')
})

test('it is in no file that visitors get', async ({ request }) => {
  expect(await (await request.get('/wasp/wasp.dev.js')).text()).toContain('data-wasp-time')
  expect(await (await request.get('/wasp/wasp.min.js')).text()).not.toContain('data-wasp-time')
})

test('the guide fetches it when it is asked for, and picks the kettle apart', async ({ page }) => {
  const scripts: Promise<string>[] = []
  page.on('response', (response) => {
    if (/\.js(\?|$)/.test(response.url())) scripts.push(response.text().catch(() => ''))
  })
  const has = async () => (await Promise.all(scripts)).some((text) => text.includes('data-wasp-time'))
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/docs/wasp/time-machine')
  const start = page.getByRole('button', { name: 'Open the Time Machine' })
  await expect(start).toBeVisible()
  await page.waitForLoadState('networkidle')
  expect(await has()).toBe(false)
  await start.click()
  await expect(bar(page)).toBeVisible()
  await bar(page).getByRole('button', { name: 'Pick' }).click()
  await page.locator('.kettle').click({ force: true })
  await expect(bar(page).locator('pre').first()).toHaveText("animate('.kettle', { y: [-90, 0], rotate: [-14, 0] }, { duration: 1.1, ease: 'outBounce' })")
  expect(await has()).toBe(true)

  // Leaving the page closes it.
  await page.locator('a[href="/docs/faq"]').first().evaluate((link) => (link as HTMLElement).click())
  await expect(page).toHaveURL(/faq$/)
  await expect(bar(page)).toHaveCount(0)
  expect(errors).toEqual([])
})
