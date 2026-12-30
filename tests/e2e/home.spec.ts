import AxeBuilder from '@axe-core/playwright'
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

test('a tab chosen just as the last card is being cleared away still brings its card', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome can be slowed down, which holds the moment open.')
  test.setTimeout(90_000)
  await page.goto('/')
  const cards = page.getByRole('region', { name: 'What you get' })
  await cards.getByRole('tab', { name: 'Own' }).scrollIntoViewIfNeeded()
  await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 6 })
  // Clicks from inside the page, a few ms apart from one try to the next, so that one of them meets the timer.
  const empty = await page.evaluate(async () => {
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
    const tabs = [...document.querySelectorAll<HTMLElement>('[aria-label="What you get"] [role="tab"]')]
    const missing: number[] = []
    for (let gap = 340; gap <= 500; gap += 10) {
      tabs[2].click()
      await wait(gap)
      tabs[3].click()
      // A slow machine may need longer; an empty stage stays empty.
      const right = () => document.querySelectorAll('.showcase-panel').length === 1 && document.querySelector('.showcase-panel[data-open]')
      for (let i = 0; i < 40 && !(i > 8 && right()); i++) await wait(100)
      if (!right()) missing.push(gap)
    }
    return missing
  })
  expect(empty).toEqual([])
})

test('going back to a tab before the other one has come leaves nothing behind', async ({ page }) => {
  await page.goto('/')
  const cards = page.getByRole('region', { name: 'What you get' })
  await cards.scrollIntoViewIfNeeded()
  await cards.getByRole('tab', { name: 'Own' }).click()
  await expect(cards.locator('.showcase-panel')).toHaveCount(1)
  await cards.getByRole('tab').evaluateAll((all) => {
    const tabs = all as HTMLElement[]
    const own = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true')!
    tabs.find((tab) => tab !== own)!.click()
    own.click()
  })
  await page.waitForTimeout(1500)
  await expect(cards.locator('.showcase-panel')).toHaveCount(1)
  await expect(cards.locator('.showcase-panel[data-open]')).toHaveCount(1)
})

test('everything in a card stays inside the stage, at every width', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The widths are set here, so one project is enough.')
  // Twenty-eight cards, each with its drawing read back pixel by pixel.
  test.setTimeout(90_000)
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

test.describe('the page unfolds', () => {
  const button = 'Unfold this page'
  const scene = '.unfold[open] [data-scene]'

  test('it opens from exactly the page, folds into the mark, and leaves nothing behind', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/')
    await expect(page.locator('html[data-intro]')).not.toBeAttached()
    const before = await page.evaluate(() => ({ html: document.querySelector('main')!.outerHTML.length, y: scrollY, wide: document.documentElement.scrollWidth }))
    await page.getByRole('button', { name: button }).first().click()
    const dialog = page.getByRole('dialog', { name: 'This page, unfolded' })
    await expect(dialog).toBeVisible()
    const slider = dialog.getByRole('slider', { name: 'Unfold' })
    await expect(slider).toHaveAttribute('aria-valuetext', 'Taken apart')
    // Every line of the headline lies in the copy, once, where it lies on the page.
    await slider.fill('0')
    const gap = () => page.evaluate(() => {
      const [real, copy] = [document.querySelector('main h1')!, document.querySelector('.unfold[open] [data-plate]:nth-child(2) h1')!].map((element) => element.getBoundingClientRect())
      return Math.max(Math.abs(real.left - copy.left), Math.abs(real.top - copy.top), Math.abs(real.width - copy.width), Math.abs(real.height - copy.height))
    })
    await expect.poll(gap).toBeLessThan(1.5)
    await dialog.getByRole('button', { name: 'Fold into our mark' }).click()
    await expect(slider).toHaveAttribute('aria-valuetext', 'The mark')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(page.locator('.unfold [data-sheet] *, .unfold [data-row]')).toHaveCount(0)
    await expect(page.getByRole('button', { name: button }).first()).toBeFocused()
    const after = await page.evaluate(() => ({ y: scrollY, wide: document.documentElement.scrollWidth }))
    expect(after).toEqual({ y: before.y, wide: before.wide })
    expect(errors).toEqual([])
  })

  test('it turns by hand and by keyboard, and the page beneath stays where it is', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: button }).first().click()
    await expect(page.getByRole('slider', { name: 'Unfold' })).toHaveAttribute('aria-valuetext', 'Taken apart')
    const pose = () => page.locator(scene).evaluate((element) => Number(/rotateZ\((-?[\d.]+)/.exec((element as HTMLElement).style.transform)![1]))
    const stage = page.getByRole('group', { name: /three layers/ })
    // Reaching for the button may have scrolled the page a little. From here on it has to hold still.
    const at = await page.evaluate(() => scrollY)
    await stage.focus()
    for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight')
    await expect.poll(pose).toBeGreaterThan(5)
    const { width, height } = page.viewportSize()!
    await page.mouse.move(width * 0.3, height * 0.4)
    await page.mouse.down()
    await page.mouse.move(width * 0.9, height * 0.4, { steps: 8 })
    await page.mouse.up()
    await expect.poll(pose).toBeLessThan(0)
    await page.mouse.wheel(0, 600)
    await page.waitForTimeout(300)
    expect(await page.evaluate(() => scrollY)).toBe(at)
  })

  test('it opens on any part of the page, more than once, and Escape works at any moment', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/')
    // If the page has moved, the message says which part of it changed its height meanwhile.
    const heights = () => page.evaluate(() => [...document.querySelectorAll('main section[aria-label]')].map((section) => `${section.getAttribute('aria-label')} ${Math.round(section.getBoundingClientRect().height)}`))
    for (const name of ['What you get', 'Playground', 'Signature movements', 'Try it', 'Featured', 'Get started']) {
      await page.locator(`section[aria-label="${name}"]`).evaluate((section) => section.scrollIntoView({ behavior: 'instant', block: 'center' }))
      const at = await page.evaluate(() => scrollY)
      const before = await heights()
      // Pressed from script, so that reaching for the button does not move the page.
      await page.getByRole('button', { name: button }).first().evaluate((element: HTMLElement) => element.click())
      await expect(page.locator('.unfold[open] [data-sheet] *').first()).toBeAttached()
      await page.keyboard.press('Escape')
      await expect(page.locator('.unfold[open]')).toHaveCount(0)
      expect(Math.abs((await page.evaluate(() => scrollY)) - at), `${name}. Changed: ${(await heights()).filter((each) => !before.includes(each)).join(', ') || 'no section'}`).toBeLessThan(2)
    }
    expect(errors).toEqual([])
  })

  test('closed and opened again at once, it stays open', async ({ page }) => {
    await page.goto('/')
    const press = page.getByRole('button', { name: button }).first()
    await press.click()
    await expect(page.locator('.unfold[open] [data-sheet] *').first()).toBeAttached()
    await page.evaluate(() => {
      const dialog = document.querySelector('.unfold[open]') as HTMLDialogElement
      // The browser closes it by itself on a second Escape, and only says so a moment later.
      dialog.close()
      ;[...document.querySelectorAll('button')].find((each) => each.textContent === 'Unfold this page')!.click()
    })
    await page.waitForTimeout(600)
    await expect(page.locator('.unfold[open] [data-sheet] *').first()).toBeAttached()
    await page.keyboard.press('Escape')
    await expect(page.locator('.unfold[open]')).toHaveCount(0)
  })

  test('the layers lie apart in space, in every browser', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('button', { name: button }).first().click()
    await expect(page.getByRole('slider', { name: 'Unfold' })).toHaveValue('0.5')
    // Some test machines draw without 3D, and then nothing on any page has depth.
    const deep = await page.evaluate(() => {
      const box = document.createElement('div')
      box.innerHTML = '<div style="position:fixed;width:9px;height:9px;transform-style:preserve-3d;transform:rotateX(60deg)"><i style="position:absolute;inset:0;transform:translateZ(200px)"></i><i style="position:absolute;inset:0"></i></div>'
      document.body.append(box)
      const [near, far] = [...box.querySelectorAll('i')].map((each) => each.getBoundingClientRect().top)
      box.remove()
      return Math.abs(near - far) > 50
    })
    test.skip(!deep, 'This browser has no 3D here.')
    const tops = await page.locator('.unfold[open] [data-plate]').evaluateAll((plates) => plates.map((plate) => plate.getBoundingClientRect().top))
    expect(tops[0] - tops[1]).toBeGreaterThan(40)
    expect(tops[1] - tops[2]).toBeGreaterThan(40)
    // A copied frame would run its page a second time.
    expect(await page.locator('.unfold iframe[srcdoc], .unfold iframe[src]').count()).toBe(0)
  })

  test('with reduced motion it is a still view, with the same controls', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('button', { name: button }).first().click()
    await expect(page.getByRole('slider', { name: 'Unfold' })).toHaveValue('0.5')
    const pose = () => page.locator(scene).evaluate((element) => (element as HTMLElement).style.transform)
    const first = await pose()
    await page.waitForTimeout(500)
    expect(await pose()).toBe(first)
    await page.getByRole('button', { name: 'Back to the page' }).click()
    await expect(page.getByRole('dialog', { name: 'This page, unfolded' })).toBeHidden()
  })

  test('open, it is accessible', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: button }).first().click()
    await expect(page.getByRole('slider', { name: 'Unfold' })).toHaveAttribute('aria-valuetext', 'Taken apart')
    // The labels fade in, so what is judged is what they settle on.
    await expect(async () => {
      const { violations } = await new AxeBuilder({ page }).include('.unfold[open]').analyze()
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join()}`)).toEqual([])
    }).toPass({ timeout: 15_000 })
  })
})

test('the headline counts as painted when the page opens, not seconds later', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome reports when the largest thing was painted.')
  await page.addInitScript(() => {
    const seen: number[] = []
    Object.assign(window, { seen })
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if ((entry as unknown as { element?: Element }).element?.closest('h1')) seen.push(entry.startTime)
    }).observe({ type: 'largest-contentful-paint', buffered: true })
  })
  await page.goto('/')
  await page.waitForTimeout(4000)
  const [first, headline] = await page.evaluate(() => [performance.getEntriesByName('first-contentful-paint')[0].startTime, (window as unknown as { seen: number[] }).seen])
  expect(headline).not.toHaveLength(0)
  // Chrome keeps the time of the largest paint, so a later, larger one would be the score.
  expect(Math.max(...(headline as number[])) - (first as number)).toBeLessThan(1000)
})
