import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { componentHref } from '../../catalog/href'
import { catalog } from '../../catalog/index'
import { guides } from '../../catalog/navigation'
import { blockHref, blocks } from '../../catalog-blocks/index'
import { tools } from '../../src/components/tools/list'

function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}

async function seriousViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  return violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
}

// The homepage lines and parts of some blocks fade in, the blocks inside a preview frame.
// Scan the colours they settle on, not a frame on the way. Looping animations never finish, so they are left running.
async function fadesFinished(page: Page) {
  for (const frame of page.frames()) {
    await frame.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((animation) => animation.playState === 'running' && Number.isFinite(Number(animation.effect?.getComputedTiming().endTime)))
          .map((animation) => animation.finished.catch(() => null)),
      ),
    )
  }
}

const paths = [
  '/',
  '/components',
  '/components/category/buttons',
  '/backgrounds',
  '/blocks',
  '/landing-pages',
  '/wasp',
  '/wasp/showcase',
  '/wasp/compare',
  '/wasp/brand',
  '/wasp/studio',
  '/wasp/presets/rise-up',
  '/wasp/presets/scroll-sequence',
  '/tools',
  ...tools.map((tool) => `/tools/${tool.name}`),
  ...blocks.map(blockHref),
  '/preview/magnetic-button',
  ...guides.map(([slug]) => `/docs/${slug}`),
  ...catalog.map(componentHref),
]

for (const path of paths) {
  test.describe(path, () => {
    for (const colorScheme of ['dark', 'light'] as const) {
      test(`is clean and accessible in ${colorScheme}`, async ({ page }) => {
        // CI has no GPU, so the shader backgrounds render in software while the scan runs and the page is slow to answer.
        test.setTimeout(120_000)
        await page.emulateMedia({ colorScheme })
        const errors = collectErrors(page)
        await page.goto(path)
        await expect(page.locator('h1')).toBeVisible()
        // A preview frame can still be loading its page, which ends whatever was being asked of it.
        await expect(() => fadesFinished(page)).toPass({ timeout: 60_000 })
        // WASP writes opacity itself, so the browser cannot say when such a fade is over. A fault that is gone a moment later was only a fade.
        await expect(async () => expect(await seriousViolations(page)).toEqual([])).toPass({ timeout: 60_000 })
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
        expect(errors).toEqual([])
      })
    }
  })
}

for (const item of catalog) {
  test.describe(item.name, () => {
    test('preview is reachable with the keyboard and renders with reduced motion', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const errors = collectErrors(page)
      await page.goto(componentHref(item))
      const stage = page.getByTestId('stage')
      await expect(stage).toBeVisible()
      // Text and background effects have nothing to focus; interactive ones must be reachable.
      if (await stage.locator('button, a[href], [tabindex="0"]').count()) {
        // The sidebar lists every component, so take the skip link past it, as a keyboard user would.
        // Wait first: the sidebar scrolls to the current page as it loads, which would move where Tab starts from.
        await page.waitForLoadState('networkidle')
        await page.getByRole('link', { name: 'Skip to content' }).press('Enter')
        for (let presses = 0; presses < 60; presses++) {
          await page.keyboard.press('Tab')
          if (await stage.evaluate((node) => node.contains(document.activeElement))) break
        }
        expect(await stage.evaluate((node) => node.contains(document.activeElement))).toBe(true)
      }
      expect(errors).toEqual([])
    })
  })
}

test.describe('magnetic-button', () => {
  const offset = (page: Page) =>
    page
      .getByTestId('stage')
      .getByRole('button')
      .evaluate((button) => new DOMMatrix(getComputedStyle(button).transform).m41)

  async function hoverBeside(page: Page) {
    const box = (await page.getByTestId('stage').getByRole('button').boundingBox())!
    await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2)
  }

  test('really moves towards the mouse and comes back', async ({ page, isMobile }) => {
    test.skip(isMobile, 'no mouse on touch devices')
    await page.goto('/components/magnetic-button')
    await expect(page.getByTestId('stage').getByRole('button')).toHaveAttribute('data-magnetic', 'on')
    await hoverBeside(page)
    // 0.35 strength x 60px. Settling here shows the movement does not feed back into itself.
    await expect.poll(() => offset(page)).toBeCloseTo(21, 0)
    await page.mouse.move(0, 0)
    await expect.poll(async () => Math.abs(await offset(page))).toBeLessThan(1)
  })

  test('stays put with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/components/magnetic-button')
    await expect(page.getByTestId('stage').getByRole('button')).toHaveAttribute('data-magnetic', 'off')
  })

  test('the mobile drawer opens and closes', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'drawer is for small screens')
    await page.goto('/components/magnetic-button')
    const drawer = page.getByRole('dialog', { name: 'Component list' })
    // React ignores a tap made while it is still attaching to the page, so try again as a person would.
    await expect(async () => {
      await page.getByRole('button', { name: 'Browse components' }).click({ timeout: 1000 })
      await expect(drawer).toBeVisible({ timeout: 1000 })
    }).toPass()
    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
  })
})

test('search opens from the keyboard and goes to a component', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: /search/i })).toBeVisible()
  const box = page.getByRole('combobox', { name: 'Search components' })
  await expect(async () => {
    await page.keyboard.press('Control+k')
    await expect(box).toBeVisible({ timeout: 1000 })
  }).toPass()
  await box.fill('gpu pod')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/components\/gpu-pod-card/)
})

test('a small phone gets a one-row header with a menu icon', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/components/magnetic-button')
  expect((await page.locator('body > header').boundingBox())!.height).toBeLessThanOrEqual(65)
  const menu = (await page.getByRole('button', { name: 'Open menu' }).boundingBox())!
  const logo = (await page.getByRole('link', { name: 'Wefik Motion' }).boundingBox())!
  expect(Math.abs(menu.y + menu.height / 2 - (logo.y + logo.height / 2))).toBeLessThan(3)
  expect(menu.x + menu.width).toBeGreaterThan(330)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
})

test('the desktop search field keeps its label on one line', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the long label is for wide screens')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const label = page.getByRole('button', { name: /search/i }).locator('span').first()
  expect((await label.boundingBox())!.height).toBeLessThan(24)
})

test.describe('component page layout', () => {
  test.beforeEach(({ isMobile }) => test.skip(isMobile, 'wide screens only'))
  test.use({ viewport: { width: 1440, height: 900 } })

  test('settings sit to the right of the preview, with no page rail or sidebar scrollbar', async ({ page }) => {
    await page.goto('/components/magnetic-button')
    const stage = (await page.getByTestId('stage').boundingBox())!
    const panel = (await page.getByRole('complementary', { name: 'Customize' }).boundingBox())!
    expect(panel.x).toBeGreaterThan(stage.x + stage.width)
    await expect(page.getByRole('navigation', { name: 'On this page' })).toHaveCount(0)
    const sidebar = page.getByRole('complementary').first()
    expect(await sidebar.evaluate((node: HTMLElement) => node.offsetWidth - node.clientWidth)).toBe(0)
  })

  test('a dragged-narrow preview really is that wide and follows the settings', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the resize grip is for wide screens')
    const errors = collectErrors(page)
    await page.goto('/components/magnetic-button')
    const handle = page.getByRole('separator', { name: 'Drag to resize preview' })
    // Keys pressed before React has hydrated do nothing, so try until a frame appears.
    await expect(async () => {
      await handle.focus()
      await handle.press('Home')
      await expect(page.locator('iframe[title="Resized preview"]')).toBeVisible({ timeout: 500 })
    }).toPass()
    const inside = page.frameLocator('iframe[title="Resized preview"]')
    await expect(inside.getByRole('button', { name: 'Book a table' })).toBeVisible()
    // The card is 320 wide, less its 1px border on each side.
    // The card eases to that width, so wait for it rather than reading it mid-way.
    await expect.poll(() => inside.locator('body').evaluate(() => window.innerWidth)).toBe(318)
    // The card is narrower but as tall as before, and the room it sits in does not change size.
    const stage = (await page.getByTestId('stage').boundingBox())!
    expect(stage.width).toBeLessThan(400)
    await page.getByRole('separator', { name: 'Drag to resize preview' }).press('End')
    await expect(page.locator('iframe')).toHaveCount(0)
    expect(Math.round((await page.getByTestId('stage').boundingBox())!.height)).toBe(Math.round(stage.height))
    await expect(page.getByTestId('stage').getByRole('button', { name: 'Book a table' })).toBeVisible()
    await page.getByRole('textbox', { name: 'Label' }).fill('Pocket')
    await expect(page.getByTestId('stage').getByRole('button', { name: 'Pocket' })).toBeVisible()
    expect(errors).toEqual([])
  })
})

test('pressing along a slider row sets that value', async ({ page }) => {
  await page.goto('/components/magnetic-button')
  const slider = page.getByRole('slider', { name: /strength/i })
  const row = page.locator('[data-control]').filter({ has: slider })
  await row.scrollIntoViewIfNeeded()
  await expect(async () => {
    const box = (await row.boundingBox())!
    await page.mouse.click(box.x + box.width * 0.75, box.y + box.height / 2)
    const [value, min, max] = await slider.evaluate((node: HTMLInputElement) => [+node.value, +node.min, +node.max])
    expect((value - min) / (max - min)).toBeCloseTo(0.75, 1)
  }).toPass()
})

for (const scheme of ['dark', 'light'] as const) {
  test(`the open search and color picker are accessible in ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/components/liquid-metal-button')
    const picker = page.getByRole('group', { name: 'Tint picker' })
    await expect(async () => {
      await page.getByRole('button', { name: /^tint\s*#/i }).click()
      await expect(picker).toBeVisible({ timeout: 500 })
    }).toPass()
    expect(await seriousViolations(page)).toEqual([])
    await page.keyboard.press('Control+k')
    await expect(page.getByRole('option', { name: 'Installation' })).toBeVisible()
    expect(await seriousViolations(page)).toEqual([])
  })
}

test('the search box and row fields draw no outline of their own', async ({ page }) => {
  await page.goto('/components/magnetic-button')
  const outline = (name: string, role: 'combobox' | 'textbox') => page.getByRole(role, { name }).evaluate((node) => getComputedStyle(node).outlineStyle)
  await page.getByRole('textbox', { name: 'Label' }).focus()
  expect(await outline('Label', 'textbox')).toBe('none')
  await expect(async () => {
    await page.keyboard.press('Control+k')
    await expect(page.getByRole('combobox', { name: 'Search components' })).toBeFocused({ timeout: 500 })
  }).toPass()
  expect(await outline('Search components', 'combobox')).toBe('none')
})

test('the wide header is one row, and its tools explain themselves on hover', async ({ page, isMobile }) => {
  test.skip(isMobile, 'wide screens only')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/components/magnetic-button')
  const nav = page.getByRole('navigation', { name: 'Main' })
  const middle = async (box: Promise<{ y: number; height: number } | null>) => Math.round((await box)!.y + (await box)!.height / 2)
  const logo = await middle(page.getByRole('link', { name: 'Wefik Motion' }).boundingBox())
  for (const name of ['Components', 'Docs']) expect(Math.abs((await middle(nav.getByRole('link', { name }).boundingBox())) - logo)).toBeLessThan(3)
  const tools = (await page.locator('[data-tools]').boundingBox())!
  expect(tools.x + tools.width).toBeGreaterThan(1380)

  const tip = page.getByRole('tooltip', { includeHidden: true }).filter({ hasText: 'Replay animation' })
  await expect(tip).toHaveCSS('opacity', '0')
  await page.getByRole('button', { name: 'Replay animation', exact: true }).hover()
  await expect(tip).toHaveCSS('opacity', '1')
})

test('no hidden tooltip widens the page on a small screen', async ({ page }) => {
  for (const width of [360, 412]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/backgrounds/particle-rays')
    await expect(page.getByTestId('stage')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  }
})

test('on a phone the menu leads to the components, and the side panel picks one', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'small screens only')
  await page.goto('/')
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await expect(async () => {
    // Once open it covers its own button, so a slow opening must not be pressed again.
    if (!(await menu.isVisible())) await page.getByRole('button', { name: 'Open menu' }).click({ timeout: 1000 })
    await expect(menu).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(menu.getByRole('link')).toHaveText(['Components', 'Backgrounds', 'Blocks', 'WASP', 'Docs'])
  await menu.getByRole('link', { name: 'Components' }).click()
  await expect(page).toHaveURL('/components')

  const list = page.getByRole('dialog', { name: 'Component list' })
  await expect(async () => {
    if (!(await list.isVisible())) await page.getByRole('button', { name: 'Browse components' }).click({ timeout: 1000 })
    await expect(list).toBeVisible({ timeout: 1000 })
  }).toPass()
  expect((await new AxeBuilder({ page }).include('dialog[open]').analyze()).violations).toEqual([])
  // One group is open at a time, and none holds the index page, so open the one with Glass Dock.
  await list.getByRole('link', { name: 'Glass Dock' }).click()
  await expect(page).toHaveURL('/components/glass-dock')
  await expect(list).toBeHidden()
  await expect(page.getByRole('button', { name: 'Browse components' })).toBeVisible()
})

for (const scheme of ['dark', 'light'] as const) {
  test(`the styled dropdown is accessible and picks a value in ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/components/push-button')
    expect(await page.locator('select').count()).toBe(0)
    const list = page.getByRole('listbox', { name: 'Variant' })
    await expect(async () => {
      await page.getByRole('button', { name: /^variant/i }).click()
      await expect(list).toBeVisible({ timeout: 500 })
    }).toPass()
    expect(await list.evaluate((node) => getComputedStyle(node).outlineStyle)).toBe('none')
    expect(await seriousViolations(page)).toEqual([])
    await list.getByRole('option', { name: 'dark' }).click()
    await expect(list).toBeHidden()
    await expect(page.getByRole('button', { name: /^variant/i })).toContainText('dark')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })
}

test('code can be read as TypeScript or JavaScript, and the choice is kept', async ({ page }) => {
  await page.goto('/components/magnetic-button')
  const view = page.getByRole('group', { name: 'View' })
  await expect(async () => {
    await view.getByRole('button', { name: 'Code' }).click()
    await expect(view.getByRole('button', { name: 'Code' })).toHaveAttribute('aria-pressed', 'true', { timeout: 500 })
  }).toPass()
  // Found by position: its title changes with the language.
  const block = page.locator('figure').first()
  await expect(block).toContainText('Example.tsx')
  await expect(async () => {
    await block.getByRole('button', { name: 'JS' }).click()
    await expect(block).toContainText('Example.jsx', { timeout: 500 })
  }).toPass()
  await expect(block).not.toContainText('Example.tsx')
  expect(await seriousViolations(page)).toEqual([])
  await page.reload()
  await expect(async () => {
    await page.getByRole('button', { name: 'Code' }).click()
    await expect(page.locator('figure').filter({ hasText: 'Example.jsx' }).first()).toBeVisible({ timeout: 500 })
  }).toPass()
  // The manual-install files follow the same choice, and a terminal command has no switch.
  await expect(page.getByRole('group', { name: 'Language' }).first()).toBeVisible()
  const terminal = page.locator('figure').filter({ hasText: 'Terminal' }).first()
  if (await terminal.count()) await expect(terminal.getByRole('group', { name: 'Language' })).toHaveCount(0)
})

test('Replay runs a one-time animation again', async ({ page }) => {
  await page.goto('/components/text-scramble')
  const stage = page.getByTestId('stage')
  const words = 'Motion that unfolds'
  // Settled, the stage holds the animated text and the copy that screen readers get.
  const settled = words + words
  await expect(stage).toHaveText(settled, { timeout: 5000 })
  await expect(async () => {
    await page.getByRole('button', { name: 'Replay animation' }).click()
    // The words dissolve into random characters again, then settle.
    await expect.poll(() => stage.innerText(), { timeout: 700, intervals: [30] }).not.toBe(settled)
  }).toPass()
  await expect(stage).toHaveText(settled, { timeout: 5000 })
})

test('Image Dissolve dissolves as the preview itself is scrolled, and its options change what you see', async ({ page }) => {
  await page.goto('/components/image-dissolve')
  const stage = page.getByTestId('stage')
  const picture = stage.getByAltText('Dark navy plates over ember shards')
  const opacity = async () => Number(await picture.evaluate((image) => (image as HTMLElement).style.opacity))
  // Until the page has started up, the pictures show their final state.
  await expect.poll(opacity).toBe(0)
  // Part-way through, the picture is mid-dissolve; past it, it has fully changed.
  await stage.evaluate((element) => element.scrollTo({ top: 420 }))
  await expect.poll(opacity).toBeGreaterThan(0.2)
  expect(await opacity()).toBeLessThan(1)
  await stage.evaluate((element) => element.scrollTo({ top: element.scrollHeight }))
  await expect.poll(opacity).toBe(1)
  // Turning scrolling off hands the picture to the Progress slider.
  await page.getByRole('checkbox', { name: 'Scroll to dissolve' }).click()
  await expect.poll(opacity).toBe(0.5)
})

test('the preview follows the site theme, and has no theme or background choice of its own', async ({ page }) => {
  for (const [site, expected] of [
    ['light', 'rgb(255, 255, 255)'],
    ['dark', 'rgb(38, 38, 38)'],
  ] as const) {
    await page.emulateMedia({ colorScheme: site })
    await page.goto('/components/color-picker')
    await expect(page.locator('html')).toHaveClass(site === 'dark' ? /dark/ : /^((?!dark).)*$/)
    await expect(page.getByTestId('stage').getByRole('group', { name: 'Colors', exact: true })).toHaveCSS('background-color', expected)
    await expect(page.getByRole('button', { name: /Switch preview to/ })).toHaveCount(0)
    await expect(page.getByRole('group', { name: 'Preview background' })).toHaveCount(0)
  }
})

test('the colour picker panel can be painted any colour', async ({ page }) => {
  await page.goto('/components/color-picker')
  const panel = page.getByTestId('stage').getByRole('group', { name: 'Colors', exact: true })
  await expect(async () => {
    const row = page.getByRole('button', { name: /^Panel colour/ })
    if ((await row.getAttribute('aria-expanded')) !== 'true') await row.click()
    await page.getByRole('textbox', { name: /hex/i }).first().fill('#1e3a8a', { timeout: 1000 })
  }).toPass()
  await page.keyboard.press('Enter')
  await expect(panel).toHaveCSS('background-color', 'rgb(30, 58, 138)')
  await expect(panel).toHaveAttribute('data-theme', 'dark')
})

// Some machines have no WebGL, and the words then sit on the block's own flat colour.
test('Stillwater stays readable without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : get.call(this, type as '2d', ...(rest as []))
    } as typeof get
  })
  await page.goto('/preview/stillwater')
  await expect(page.locator('section[data-ready]')).toBeVisible()
  await expect(page.locator('.sw-hud')).toHaveCSS('opacity', '1')
  expect(await seriousViolations(page)).toEqual([])
})

for (const name of ['carousel-ring', 'cube-gallery']) {
  test(`${name} stays put when it is held still before it is let go`, async ({ page }) => {
    await page.goto(`/preview/${name}`)
    const solid = page.locator('.transform-3d').first()
    const angle = () => solid.evaluate((element) => Number(/rotateY\((-?[\d.]+)deg\)/.exec((element as HTMLElement).style.transform)![1]))
    // The page arrives with a round angle. Two decimals mean its script is running, and will feel the press.
    await expect(solid).toHaveAttribute('style', /rotateY\(-?\d+\.\d\ddeg\)/)
    const box = (await solid.boundingBox())!
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
    await page.mouse.move(x, y)
    await page.mouse.down()
    const before = await angle()
    await page.mouse.move(x - 60, y, { steps: 6 })
    await expect.poll(angle).toBeLessThan(before - 3)
    await page.waitForTimeout(250)
    const held = await angle()
    await page.mouse.up()
    await page.waitForTimeout(400)
    expect(Math.abs((await angle()) - held)).toBeLessThan(3)
  })
}
