import { expect, test, type Page } from '@playwright/test'

// The packaged build, in a real browser: what jsdom cannot tell us about layout, the Web Animations API and memory.
/* eslint-disable @typescript-eslint/no-explicit-any */
declare const wasp: any

async function blank(page: Page, body: string) {
  await page.goto('/robots.txt')
  await page.setContent(`<!DOCTYPE html><style>body{margin:0}</style>${body}`)
  await page.addScriptTag({ url: '/wasp/wasp.dev.js' })
}

test('a tween ends exactly where it was sent, and revert leaves no trace', async ({ page }) => {
  await blank(page, '<div id="a" style="width:50px;height:50px;color:red"></div>')
  const seen = await page.evaluate(async () => {
    const box = document.getElementById('a')!
    const before = box.style.cssText
    const move = wasp.animate(box, { x: 120, rotate: [0, 90], opacity: [0, 0.5] }, { duration: 0.15 })
    await move.finished
    const { left } = box.getBoundingClientRect()
    const { opacity } = getComputedStyle(box)
    move.revert()
    return { left: Math.round(left), opacity, same: box.style.cssText === before }
  })
  expect(seen).toEqual({ left: 120, opacity: '0.5', same: true })
})

test('a pinned section holds still for as long as it says, then moves on', async ({ page }) => {
  await blank(page, '<div style="height:500px"></div><section id="s" style="height:300px"><b id="b">x</b></section><div style="height:2000px"></div>')
  await page.evaluate(() => {
    wasp.onScroll({ trigger: '#s', pin: true, scrub: true, start: 'top top', end: '+=400', animation: wasp.animate('#b', { opacity: [0, 1] }, { ease: 'linear', autoplay: false }) })
  })
  const at = async (y: number) => {
    await page.evaluate((to) => scrollTo(0, to), y)
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
    return page.evaluate(() => [Math.round(document.getElementById('s')!.getBoundingClientRect().top), Number(Number(getComputedStyle(document.getElementById('b')!).opacity).toFixed(2))])
  }
  expect(await at(300)).toEqual([200, 0])
  expect(await at(500)).toEqual([0, 0])
  expect(await at(700)).toEqual([0, 0.5])
  expect(await at(900)).toEqual([0, 1])
  expect(await at(1000)).toEqual([-100, 1])
})

test('native animations are run by the browser and end in the right place', async ({ page }) => {
  await page.goto('/wasp/studio')
  const seen = await page.evaluate(async () => {
    const box = document.createElement('div')
    document.body.append(box)
    const run = box.animate({ transform: ['translateX(0px)', 'translateX(80px)'] }, { duration: 50, fill: 'both', easing: 'linear(0, 0.5, 1)' })
    await run.finished
    return getComputedStyle(box).transform
  })
  expect(seen).toBe('matrix(1, 0, 0, 1, 80, 0)')
})

test('every preset starts, and stopping puts the page back as it was', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  await blank(page, '<main></main>')
  const left = await page.evaluate(async () => {
    const main = document.querySelector('main')!
    const wrong: string[] = []
    for (const name of Object.keys(wasp.presets)) {
      main.innerHTML = `<button aria-pressed="false"><div data-wasp="${name}"><img alt="" width="40" height="40"><p>Some words</p><svg><path d="M0 0L9 9" data-wasp-to="M9 0L0 9"/><g data-wasp-traveller></g></svg></div></button>`
      const before = main.innerHTML
      const { stop } = wasp.initWasp({ root: main })
      await new Promise((done) => setTimeout(done, 60))
      stop()
      if (main.innerHTML.replaceAll(' style=""', '') !== before) wrong.push(`${name}: ${main.innerHTML.slice(0, 300)}`)
    }
    return wrong
  })
  expect(left).toEqual([])
  expect(problems).toEqual([])
})

test('every entrance has finished in full view a little after it is seen', async ({ page }) => {
  await blank(page, '<main></main>')
  const hidden = await page.evaluate(async () => {
    const main = document.querySelector('main')!
    const wrong: string[] = []
    const names = Object.keys(wasp.presets).filter((name) => wasp.presets[name].on === 'view' && name !== 'path-travel')
    // All at once: each waits for itself to be seen, and none depends on another.
    main.innerHTML = names.map((name) => `<div id="${name}" data-wasp="${name}" data-wasp-duration="0.1" style="width:90px;height:40px;float:left"><img alt="" width="40" height="20"><b>Some words</b></div>`).join('')
    const { stop } = wasp.initWasp({ root: main })
    await new Promise((done) => setTimeout(done, 1500))
    for (const name of names) {
      const element = document.getElementById(name)!
      const { opacity, clipPath } = getComputedStyle(element)
      if (opacity !== '1' || /100%|circle\(0/.test(clipPath)) wrong.push(`${name}: opacity ${opacity}, clip ${clipPath}`)
    }
    stop()
    return wrong
  })
  expect(hidden).toEqual([])
})

test('nothing keeps running or stays in memory after a thousand animations', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium tells how much memory is in use.')
  await blank(page, '<main></main>')
  const devtools = await page.context().newCDPSession(page)
  const nodes = async () => {
    await devtools.send('HeapProfiler.collectGarbage')
    return (await devtools.send('Memory.getDOMCounters')).nodes
  }
  const round = () =>
    page.evaluate(async () => {
      const main = document.querySelector('main')!
      const made = wasp.scope(() => {
        for (let i = 0; i < 500; i++) {
          const box = main.appendChild(document.createElement('i'))
          wasp.animate(box, { x: [0, 50] }, { duration: 5 })
          wasp.onScroll({ trigger: box })
        }
      })
      await new Promise((done) => setTimeout(done, 50))
      made.revert()
      main.replaceChildren()
      return wasp.activity()
    })
  expect(await round()).toBe(0)
  const before = await nodes()
  expect(await round()).toBe(0)
  expect(await nodes()).toBeLessThan(before + 50)
})

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('the homepage shows everything and pins nothing', async ({ page }) => {
    await page.goto('/')
    const story = page.getByRole('region', { name: 'Scroll story' })
    await expect(story.getByText('Bring it home')).toBeVisible()
    await expect(page.locator('[data-wasp-pin]')).toHaveCount(0)
  })
})

test('the scroll story holds the page and plays both ways', async ({ page }) => {
  await page.goto('/')
  const story = page.getByRole('region', { name: 'Scroll story' })
  await expect(page.locator('[data-wasp-pin]')).toHaveCount(1)
  const last = () => story.locator('[data-step="3"]').evaluate((bar) => bar.getBoundingClientRect().height / bar.parentElement!.clientHeight)
  const to = (part: number) => story.evaluate((element, share) => scrollTo({ top: element.getBoundingClientRect().top + scrollY + (element.clientHeight - innerHeight) * share, behavior: 'instant' }), part)
  await to(1)
  await expect.poll(last).toBeGreaterThan(0.95)
  await to(0.3)
  await expect.poll(last).toBeLessThan(0.05)
})

test('the homepage editor runs what is typed and says what is wrong', async ({ page }) => {
  await page.goto('/')
  const box = page.getByRole('textbox', { name: 'Animation code' })
  await box.scrollIntoViewIfNeeded()
  const tile = page.frameLocator('iframe[title="Preview"]').locator('.tile').first()
  await box.fill("set('.tile', { x: 33 })")
  await expect(tile).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 33, 0)')
  await box.fill("set('.tile', {")
  await expect(page.getByText(/SyntaxError|missing|Unexpected|expected/i)).toBeVisible()
})

test('the Studio writes the code it shows', async ({ page }) => {
  await page.goto('/wasp/studio')
  const preview = page.frameLocator('iframe[title="Preview"]')
  await expect(preview.locator('[data-wasp="rise-up"]')).toHaveCSS('opacity', '1')
  await page.getByRole('slider', { name: 'Duration' }).fill('1.5')
  await page.getByRole('button', { name: 'HTML' }).click()
  await expect(page.getByRole('region', { name: 'index.html' }).or(page.getByLabel('index.html', { exact: true }))).toContainText('data-wasp-duration="1.5"')
  await expect(preview.locator('[data-wasp-duration="1.5"]')).toHaveCount(1)
})
