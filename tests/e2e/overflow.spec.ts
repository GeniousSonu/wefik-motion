import { expect, test } from '@playwright/test'
import { categoryHref, componentHref } from '../../catalog/href'
import { catalog } from '../../catalog/index'
import { guides } from '../../catalog/navigation'
import type { Category } from '../../catalog/types'
import { blockHref, blocks } from '../../catalog-blocks/index'
import { tools } from '../../src/components/tools/list'
import { presetPages } from '../../src/lib/preset-pages'

// The page itself may never scroll sideways: not on a small phone, a tablet, or a very wide screen.
// 640 is also what a 1280 px window shows at 200% browser zoom, and 320 what it shows at 400%.
const widths = [320, 390, 640, 768, 1024, 1194, 1440, 2560]
const paths = [
  ...['/', '/components', '/backgrounds', '/blocks', '/landing-pages', '/wasp', '/wasp/showcase', '/wasp/compare', '/wasp/brand', '/wasp/studio', '/tools'],
  ...presetPages.map(({ href }) => href),
  ...guides.map(([slug]) => `/docs/${slug}`),
  ...tools.map(({ name }) => `/tools/${name}`),
  ...[...new Set(catalog.map(({ category }) => category as Category))].map(categoryHref),
  ...blocks.map(blockHref),
  ...blocks.map(({ name }) => `/preview/${name}`),
  ...catalog.map(componentHref),
]

/**
 * Text of the site's own that is cut off by a box around it, or that sticks out of its own box over its neighbours.
 * Left alone: previews, which may hide what they like, decoration, and boxes that can be scrolled to the rest.
 */
function cutText() {
  const skip = '[inert], [aria-hidden="true"], .sr-only, [data-preview], .marquee, dialog, select, textarea, script, style'
  const found = new Set<string>()
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node = texts.nextNode(); node; node = texts.nextNode()) {
    const own = node.parentElement!
    if (!node.textContent!.trim() || own.closest(skip) || !own.checkVisibility({ visibilityProperty: true })) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const text = range.getBoundingClientRect()
    if (!text.width) continue
    const name = node.textContent!.trim().slice(0, 40)
    let block: Element | null = own
    while (block && getComputedStyle(block).display.startsWith('inline')) block = block.parentElement
    for (let box: Element | null = block; box && box !== document.body; box = box.parentElement) {
      const { overflowX, overflowY, position } = getComputedStyle(box)
      const edge = box.getBoundingClientRect()
      // One pixel large: the copy of split text that is only there to be read aloud.
      if (edge.width < 2 && edge.height < 2) break
      if (/auto|scroll/.test(overflowX) || /auto|scroll/.test(overflowY)) break
      if (box === block && (text.right > edge.right + 1.5 || text.left < edge.left - 1.5)) found.add(`"${name}" sticks out of its box`)
      if (/hidden|clip/.test(overflowX) && (text.right > edge.right + 1.5 || text.left < edge.left - 1.5)) found.add(`"${name}" is cut off at the side`)
      if (/hidden|clip/.test(overflowY) && (text.bottom > edge.bottom + 3 || text.top < edge.top - 3)) found.add(`"${name}" is cut off at the top or bottom`)
      if (position === 'fixed') break
    }
  }
  // The name in the footer is a drawing, so it is measured as one.
  const word = document.querySelector('footer svg text')
  if (word) {
    const [text, frame, page] = [word, word.closest('svg')!, word.closest('footer')!].map((each) => each.getBoundingClientRect())
    if (text.left < frame.left - 1.5 || text.right > frame.right + 1.5 || frame.right > page.right + 1.5) found.add('the name in the footer is cut off')
  }
  return [...found]
}

// The backgrounds category and its own page are the same address.
for (const path of new Set(paths)) {
  test(`${path} never scrolls sideways, and cuts no text off`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'The widths are set here, so one project is enough.')
    test.setTimeout(60_000)
    await page.setViewportSize({ width: widths[0], height: 900 })
    await page.goto(path, { waitUntil: 'domcontentloaded' })
    await expect(page.locator('body')).toBeVisible()
    const wrong: string[] = []
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 })
      await page.waitForTimeout(120)
      const found = await page.evaluate(() => {
        const { scrollWidth, clientWidth } = document.documentElement
        // Clipping the page would hide the fault and cut content off, so that is not a way to pass.
        const clipped = [document.documentElement, document.body].some((element) => /hidden|clip/.test(getComputedStyle(element).overflowX))
        return clipped ? 'the page is clipped' : scrollWidth > clientWidth ? `${scrollWidth}px wide` : ''
      })
      if (found) wrong.push(`at ${width}: ${found}`)
      if (!path.startsWith('/preview/')) wrong.push(...(await page.evaluate(cutText)).map((each) => `at ${width}: ${each}`))
    }
    expect(wrong).toEqual([])
  })
}
