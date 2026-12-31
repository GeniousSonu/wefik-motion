import { expect, test, type Page } from '@playwright/test'

const letter = (page: Page, index = 1) => page.locator('.wasp-name > [data-letter]').nth(index)
const left = async (page: Page, index = 1) => Math.round((await letter(page, index).boundingBox())!.x)
const settled = (page: Page) => expect(page.locator('.wasp-name > [data-moving]')).toHaveCount(0, { timeout: 15_000 })
const openBar = async (page: Page, isMobile: boolean) => {
  if (isMobile) await page.getByRole('button', { name: 'Controls' }).click()
}

test('a letter of the name can be dragged away, and springs back when let go', async ({ page }) => {
  await page.goto('/wasp/showcase')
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
  await page.goto('/wasp/showcase')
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
  await page.goto('/wasp/showcase')
  const playhead = page.getByRole('slider', { name: 'Timeline playhead' })
  await playhead.scrollIntoViewIfNeeded()
  const dial = page.locator('#timelines .dial')
  const button = page.locator('#timelines .buy')
  // Asked again until it answers: the scene's script may still be on its way.
  await expect(async () => {
    await playhead.fill('1')
    await expect(button).toHaveCSS('transform', /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/, { timeout: 1500 })
  }).toPass({ timeout: 15_000 })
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
  await page.goto('/wasp/showcase')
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
  await page.goto('/wasp/showcase')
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
  await page.goto('/wasp/showcase')
  for (const [width, height] of [[320, 568], [390, 664], [844, 390], [768, 1024], [1024, 640], [1440, 900], [2560, 1300]]) {
    await page.setViewportSize({ width, height })
    // The playhead moves the page, so while a new size is still settling the end of the scene may move away again.
    await expect(async () => {
      await page.getByRole('slider', { name: 'Timeline playhead' }).fill('1')
      await expect(page.locator('[data-clock]')).toHaveText('3.70 s', { timeout: 1500 })
    }).toPass({ timeout: 15_000 })
    const spare = await page.evaluate(() => {
      const [card, stage, hold] = ['#timelines .card', '#timelines [data-preview]', '[data-hold]'].map((each) => document.querySelector(each)!)
      const [inner, outer] = [card.getBoundingClientRect(), stage.getBoundingClientRect()]
      return { card: Math.round(Math.min(inner.top - outer.top, outer.bottom - inner.bottom)), hold: hold.scrollHeight - hold.clientHeight }
    })
    expect(spare.card, `card at ${width}x${height}`).toBeGreaterThanOrEqual(0)
    expect(spare.hold, `scene at ${width}x${height}`).toBeLessThanOrEqual(1)
  }
})

test('the pictures of the Flow scene fit their board in every layout, and the keyboard keeps its place', async ({ page }) => {
  await page.goto('/wasp/showcase')
  const scene = page.locator('#flow')
  await scene.scrollIntoViewIfNeeded()
  await expect(scene).toHaveAttribute('data-ready')
  const pictures = scene.locator('[data-tile]')
  const still = () => expect(scene.locator('[data-moving], [data-flow-ghost]')).toHaveCount(0)
  const fits = async (what: string) => {
    await still()
    const spare = await scene.locator('[data-board]').evaluate((board) => {
      const outer = board.getBoundingClientRect()
      return Math.min(...[...board.querySelectorAll('li')].map((each) => outer.bottom - each.getBoundingClientRect().bottom))
    })
    expect(spare, what).toBeGreaterThanOrEqual(-1)
  }
  const farm = scene.getByRole('button', { name: 'Farm hills' })
  await farm.click()
  await expect(farm).toHaveAttribute('aria-pressed', 'true')
  for (const layout of ['Grid', 'List', 'Groups']) {
    await scene.getByRole('button', { name: layout, exact: true }).click()
    await fits(layout)
  }
  await farm.press('Enter')
  await expect(farm).toBeFocused()
  // All at once: whatever is asked halfway, the board ends up tidy.
  await scene.getByRole('button', { name: 'Shuffle' }).click()
  await scene.getByRole('button', { name: 'Take one away' }).click()
  await scene.getByRole('button', { name: 'Grid', exact: true }).click()
  await expect(pictures).toHaveCount(7)
  await scene.getByRole('button', { name: 'Put one back' }).click()
  await expect(pictures).toHaveCount(8)
  await fits('Grid again')
  expect(await pictures.evaluateAll((all) => all.map((each) => (each as HTMLElement).style.cssText).join(''))).toBe('')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the name, the finished card and the code are all there to read', async ({ page }) => {
    await page.goto('/wasp/showcase')
    await expect(letter(page, 3)).toBeVisible()
    await expect(page.locator('#timelines .word').first()).toBeVisible()
    await expect(page.locator('#timelines .buy')).toHaveCSS('transform', 'none')
    await expect(page.locator('.wasp-code')).toContainText(".to('.card'")
  })
})

/** Scenes fetch their script when they come near. */
const reach = async (page: Page, id: string) => {
  const scene = page.locator(`#${id}`)
  await scene.scrollIntoViewIfNeeded()
  await expect(scene).toHaveAttribute('data-ready')
  return scene
}

test('a scene brings its script only when it comes near', async ({ page }) => {
  await page.goto('/wasp/showcase')
  await settled(page)
  await expect(page.locator('#touch')).not.toHaveAttribute('data-ready')
  await reach(page, 'touch')
})

test('the dots run while they are seen, and the count falls to nothing once they are not', async ({ page }) => {
  await page.goto('/wasp/showcase')
  const scene = await reach(page, 'clock')
  const running = scene.locator('[data-out="running"]')
  await scene.locator('canvas').scrollIntoViewIfNeeded()
  const dots = Number(await scene.locator('[data-count]').textContent())
  await expect.poll(async () => Number(await running.textContent())).toBeGreaterThanOrEqual(dots)
  await running.evaluate((element) => scrollTo({ top: element.getBoundingClientRect().top + scrollY - 80, behavior: 'instant' }))
  await expect(running).toHaveText('0')
  await expect(scene.locator('[data-out="loops"]')).toHaveText('0')
})

test('pressing a lane runs that lane alone', async ({ page }) => {
  await page.goto('/wasp/showcase')
  const scene = await reach(page, 'feels')
  await scene.locator('ol').scrollIntoViewIfNeeded()
  const moving = scene.locator('[data-runner][data-moving]')
  await scene.getByRole('button', { name: 'Race them all' }).click()
  await expect(moving.first()).toBeVisible()
  await expect(moving).toHaveCount(0)
  await scene.getByRole('button', { name: 'Run cinematic' }).click()
  await expect(moving).toHaveCount(1)
  await expect(scene.locator('[data-lane="cinematic"] [data-moving]')).toHaveCount(1)
  await expect(moving).toHaveCount(0)
})

test('scrolling down carries the story sideways to its last panel', async ({ page }) => {
  await page.goto('/wasp/showcase')
  const scene = await reach(page, 'scroll')
  // Whole pixels, on the outer side of each line: a fraction past the start already moves the row by more than one.
  const go = (part: number) => scene.evaluate((element, at) => scrollTo({ top: Math[at ? 'ceil' : 'floor'](element.getBoundingClientRect().top + scrollY + ((element as HTMLElement).offsetHeight - innerHeight) * at), behavior: 'instant' }), part)
  const edge = (name: string) => scene.locator('article', { has: page.getByRole('heading', { name }) }).evaluate((panel) => Math.round(panel.getBoundingClientRect().left))
  await go(0)
  await expect.poll(() => edge('Trigger')).toBe(0)
  await go(1)
  await expect.poll(() => edge('Depth')).toBe(0)
  await go(0)
  await expect.poll(() => edge('Trigger')).toBe(0)
})

test('smooth scrolling still scrolls while everything else is paused', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Only a wheel can be smoothed.')
  await page.goto('/wasp/showcase')
  const scene = await reach(page, 'scroll')
  await scene.getByRole('button', { name: 'Smooth' }).click()
  await page.getByRole('button', { name: 'Pause all' }).click()
  const from = await page.evaluate(() => scrollY)
  await page.mouse.move(700, 400)
  await page.mouse.wheel(0, 300)
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(Math.round(from + 300))
})

test('a thrown card goes to the bottom of the pile, and the sliders set the spring', async ({ page }) => {
  await page.goto('/wasp/showcase')
  const scene = await reach(page, 'touch')
  const order = () => scene.locator('[data-card]').evaluateAll((cards) => cards.map((card) => [Number((card as HTMLElement).style.zIndex), card.textContent!.trim()] as const).sort((a, b) => b[0] - a[0]).map(([, name]) => name))
  expect(await order()).toEqual(['Misty chapel', 'Farm hills', 'Green ridges', 'Dry valley', 'Stormy fields'])
  const box = (await scene.locator('[data-card]').first().boundingBox())!
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  // A small nudge comes back.
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 20, y, { steps: 2 })
  await page.waitForTimeout(150)
  await page.mouse.move(x + 21, y)
  await page.mouse.up()
  await expect(scene.locator('[data-card][data-moving]')).toHaveCount(0)
  expect((await order())[0]).toBe('Misty chapel')
  // Throws work with the slackest and the stiffest spring.
  for (const [stiffness, damping, next] of [['40', '4', 'Farm hills'], ['500', '40', 'Green ridges']]) {
    await scene.getByRole('slider', { name: 'stiffness' }).fill(stiffness)
    await scene.getByRole('slider', { name: 'damping' }).fill(damping)
    await expect(scene.locator('[data-code]')).toHaveText(`{ stiffness: ${stiffness}, damping: ${damping} }`)
    await scene.getByRole('button', { name: 'Throw left' }).click()
    await expect.poll(async () => (await order())[0]).toBe(next)
  }
  expect((await order()).slice(-2)).toEqual(['Misty chapel', 'Farm hills'])
})

test('every panel of the story shows all its words when its turn comes', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The sizes are set here, so one project is enough.')
  await page.goto('/wasp/showcase')
  await reach(page, 'scroll')
  for (const [width, height] of [[320, 568], [390, 664], [768, 1024], [1440, 900], [2560, 1300]]) {
    await page.setViewportSize({ width, height })
    for (let panel = 0; panel < 4; panel++) {
      await page.locator('#scroll').evaluate((element, at) => scrollTo({ top: element.getBoundingClientRect().top + scrollY + (((element as HTMLElement).offsetHeight - innerHeight) * at) / 3, behavior: 'instant' }), panel)
      const shown = page.locator('#scroll article').nth(panel)
      // Safari scrolls by whole pixels, and one of them moves the row by more than one. So the panel is held to where the page really stopped.
      const astray = () =>
        shown.evaluate((element, at) => {
          const scene = document.querySelector<HTMLElement>('#scroll')!
          const progress = -scene.getBoundingClientRect().top / (scene.offsetHeight - innerHeight)
          const { left, width } = element.getBoundingClientRect()
          return Math.abs(Math.round(left - (at - Math.min(Math.max(progress, 0), 1) * 3) * width))
        }, panel)
      await expect.poll(astray, { message: `${width}x${height}` }).toBeLessThanOrEqual(1)
      const outside = await shown.evaluate((article) => {
        const frame = article.getBoundingClientRect()
        return [...article.querySelectorAll('h3, p, code')].filter((each) => {
          const { left, right, top, bottom } = each.getBoundingClientRect()
          return left < -1 || right > innerWidth + 1 || top < frame.top - 1 || bottom > frame.bottom + 1
        }).map((each) => each.textContent)
      })
      expect(outside, `${width}x${height}, panel ${panel + 1}`).toEqual([])
    }
  }
})

test('the preset wall moves a few tiles at a time, filters, and stops when it is left', async ({ page, isMobile }) => {
  await page.goto('/wasp/showcase')
  const scene = await reach(page, 'presets')
  const tiles = scene.locator('[data-tile]')
  await expect(tiles).toHaveCount(30)
  await tiles.first().scrollIntoViewIfNeeded()
  // Sampled over two rounds, there are never more at once than there should be.
  const most = await scene.evaluate(async (root) => {
    const stages = [...root.querySelectorAll('[data-tile]')].filter((tile) => !['Interactive', 'SVG'].includes((tile as HTMLElement).dataset.tile!)).map((tile) => tile.querySelector('[data-stage]')!)
    const written = new Set<Element>()
    const watcher = new MutationObserver((changes) => changes.forEach(({ target }) => { const stage = stages.find((each) => each.contains(target)); if (stage) written.add(stage) }))
    stages.forEach((stage) => watcher.observe(stage, { attributes: true, attributeFilter: ['style'], subtree: true, childList: true }))
    let peak = 0
    let any = 0
    let before = new Set<Element>()
    for (let i = 0; i < 60; i++) {
      await new Promise((done) => setTimeout(done, 100))
      // A tile that is only being set up changes once; one that moves changes in two samples running.
      const now = [...written].filter((stage) => before.has(stage)).length
      before = new Set(written)
      written.clear()
      peak = Math.max(peak, now)
      any += now
    }
    watcher.disconnect()
    return { peak, any }
  })
  expect(most.any).toBeGreaterThan(0)
  expect(most.peak).toBeLessThanOrEqual(isMobile ? 3 : 6)
  await scene.getByRole('button', { name: 'SVG', exact: true }).click()
  await expect(tiles.filter({ visible: true })).toHaveCount(3)
  await scene.getByRole('link', { name: 'Path Travel' }).click()
  await expect(page).toHaveURL('/wasp/presets/path-travel')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Path Travel')
})

test('Rewind plays the page back to its start, and any key ends it', async ({ page }) => {
  await page.goto('/wasp/showcase')
  const scene = await reach(page, 'ending')
  const top = () => page.evaluate(() => Math.round(scrollY))
  const from = await top()
  await scene.getByRole('button', { name: 'Rewind the page' }).click()
  await expect.poll(top).toBeLessThan(from - 200)
  await page.keyboard.press('Shift')
  await page.waitForTimeout(100)
  const held = await top()
  expect(held).toBeGreaterThan(0)
  await page.waitForTimeout(300)
  expect(await top()).toBe(held)
  await scene.getByRole('button', { name: 'Rewind the page' }).click()
  // Time is held back when frames are late, so a browser without a graphics chip needs far longer than the three seconds.
  test.slow()
  await expect.poll(top, { timeout: 40_000 }).toBe(0)
})

test('X-ray names what is moving, leaves the page alone, and goes away again', async ({ page, isMobile }) => {
  await page.goto('/wasp/showcase')
  await expect(letter(page)).toHaveCSS('cursor', 'grab')
  await settled(page)
  await expect(page.locator('.wasp-xray')).toHaveCount(0)
  await openBar(page, isMobile)
  await page.getByRole('button', { name: 'X-ray' }).click()
  await expect(page.locator('.wasp-xray')).toHaveCSS('pointer-events', 'none')
  await page.getByRole('button', { name: /throw them all/ }).click()
  await expect(page.locator('.wasp-xray-box:not([hidden])').first()).toBeVisible()
  await page.getByRole('button', { name: 'X-ray' }).click()
  await expect(page.locator('.wasp-xray')).toHaveCount(0)
})

test('the settings of a preset are in its address, and an address brings them back', async ({ page }) => {
  await page.goto('/wasp/presets/rise-up')
  // The preview is made in the browser, so once it is there the sliders are listening too.
  await expect(page.locator('iframe[title="Preview"]')).toBeAttached()
  await page.getByRole('slider', { name: 'Duration' }).fill('1.5')
  await expect(page).toHaveURL('/wasp/presets/rise-up?preset=rise-up&duration=1.5')
  await page.reload()
  await expect(page.getByRole('slider', { name: 'Duration' })).toHaveValue('1.5')
  await page.goto('/wasp/studio?preset=card-tilt&intensity=2')
  await expect(page.getByRole('heading', { name: 'Card Tilt' })).toBeVisible()
  await expect(page.getByRole('slider', { name: 'Strength' })).toHaveValue('2')
})

test('a preset can be held by its playhead', async ({ page }) => {
  await page.goto('/wasp/presets/image-mask')
  const picture = page.frameLocator('iframe[title="Preview"]').locator('[data-wasp]')
  const playhead = page.getByRole('slider', { name: 'Playhead' })
  await expect(picture).toHaveCSS('clip-path', /circle\(75%/)
  // All the way: on a slow machine the last thing said while playing can be well short of the end.
  await expect(playhead).toHaveValue('1')
  await playhead.fill('0')
  await expect(picture).toHaveCSS('clip-path', /circle\(0%/)
})

test('the playhead of a preset reaches the end on a slow device', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome can be slowed down.')
  await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 4 })
  for (const name of ['blur-reveal', 'rise-up', 'typewriter']) {
    await page.goto(`/wasp/presets/${name}`)
    await expect(page.getByRole('slider', { name: 'Playhead' }), name).toHaveValue('1', { timeout: 15_000 })
  }
})

test('a track of the Studio timeline can be dragged, and moved with the arrow keys', async ({ page }) => {
  await page.goto('/wasp/studio')
  await page.getByRole('button', { name: 'Timeline', exact: true }).click()
  const heading = page.getByRole('button', { name: /^Heading: starts at/ })
  await expect(heading).toHaveAccessibleName('Heading: starts at 0.35 seconds, lasts 0.8')
  await heading.scrollIntoViewIfNeeded()
  const box = (await heading.boundingBox())!
  await page.mouse.move(box.x + 10, box.y + 10)
  await page.mouse.down()
  // The bar is 0.8 seconds long, so half its width is 0.4.
  await page.mouse.move(box.x + 10 + box.width / 2, box.y + 10, { steps: 4 })
  await page.mouse.up()
  await expect(heading).toHaveAccessibleName('Heading: starts at 0.75 seconds, lasts 0.8')
  await heading.press('ArrowLeft')
  await expect(heading).toHaveAccessibleName('Heading: starts at 0.7 seconds, lasts 0.8')
  await expect(page.getByLabel('hero.ts', { exact: true })).toContainText('at: 0.7')
  await expect(page).toHaveURL(/timeline=.*h1%7Erise%7E0\.7%7E0\.8/)
})
