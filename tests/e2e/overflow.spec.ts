import { expect, test } from '@playwright/test'
import { categoryHref, componentHref } from '../../catalog/href'
import { catalog } from '../../catalog/index'
import type { Category } from '../../catalog/types'
import { blockHref, blocks } from '../../catalog-blocks/index'
import { tools } from '../../src/components/tools/list'

// The page itself may never scroll sideways: not on a small phone, a tablet, or a very wide screen.
const widths = [320, 390, 768, 1280, 2560]
const paths = [
  ...['/', '/components', '/backgrounds', '/blocks', '/landing-pages', '/wasp', '/wasp/studio', '/tools'],
  ...['getting-started', 'installation', 'customization', 'changelog', 'contributing'].map((page) => `/docs/${page}`),
  ...tools.map(({ name }) => `/tools/${name}`),
  ...[...new Set(catalog.map(({ category }) => category as Category))].map(categoryHref),
  ...blocks.map(blockHref),
  ...blocks.map(({ name }) => `/preview/${name}`),
  ...catalog.map(componentHref),
]

// The backgrounds category and its own page are the same address.
for (const path of new Set(paths)) {
  test(`${path} never scrolls sideways`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'The widths are set here, so one project is enough.')
    test.setTimeout(60_000)
    await page.setViewportSize({ width: widths[0], height: 900 })
    await page.goto(path, { waitUntil: 'domcontentloaded' })
    await expect(page.locator('body')).toBeVisible()
    const wide: string[] = []
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 })
      await page.waitForTimeout(120)
      const found = await page.evaluate(() => {
        const { scrollWidth, clientWidth } = document.documentElement
        // Clipping the page would hide the fault and cut content off, so that is not a way to pass.
        const clipped = [document.documentElement, document.body].some((element) => /hidden|clip/.test(getComputedStyle(element).overflowX))
        return clipped ? 'the page is clipped' : scrollWidth > clientWidth ? `${scrollWidth}px wide` : ''
      })
      if (found) wide.push(`at ${width}: ${found}`)
    }
    expect(wide).toEqual([])
  })
}
