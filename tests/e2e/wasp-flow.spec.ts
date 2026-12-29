import { expect, test, type Page } from '@playwright/test'

// WASP Flow, from the packaged build. Everything it does depends on real layout, so it is tested where there is some.
/* eslint-disable @typescript-eslint/no-explicit-any */
declare const wasp: any

const css = `*{box-sizing:border-box}body{margin:0;font:16px/20px sans-serif}ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:10px;width:320px}li{width:100px;height:60px;background:#ccc}#b{width:200px;min-height:200px;margin-top:20px}`
const four = '<ul id="a"><li id="1"></li><li id="2"></li><li id="3"></li><li id="4"></li></ul><ul id="b"></ul><p id="after" style="margin:0;width:300px">After</p>'

async function blank(page: Page, body = four, more = '') {
  await page.goto('/robots.txt')
  await page.setContent(`<!DOCTYPE html><style>${css}${more}</style>${body}`)
  await page.addScriptTag({ url: '/wasp/wasp.dev.js' })
  await page.evaluate(() => {
    Object.assign(window, {
      $: (id: string) => document.getElementById(id),
      box: (id: string) => {
        const { x, y, width, height } = document.getElementById(id)!.getBoundingClientRect()
        return [x, y, width, height].map((each) => Math.round(each) + 0)
      },
      frames: (count = 2) => new Promise<void>((done) => {
        const next = () => (count-- ? requestAnimationFrame(next) : done())
        next()
      }),
      wait: (ms: number) => new Promise((done) => setTimeout(done, ms)),
      ghosts: () => document.querySelectorAll('[data-flow-ghost]').length,
    })
  })
}
declare const $: (id: string) => HTMLElement
declare const box: (id: string) => number[]
declare const frames: (count?: number) => Promise<void>
declare const wait: (ms: number) => Promise<void>
declare const ghosts: () => number

test('elements that change places start where they were, end where they belong, and are left clean', async ({ page }) => {
  await blank(page)
  const seen = await page.evaluate(async () => {
    const before = ['1', '2', '3', '4'].map(box)
    const html = document.body.innerHTML
    wasp.configure({ speed: 0 })
    const move = wasp.flow(() => $('a').append($('1')))
    const first = ['1', '2', '3', '4'].map(box)
    wasp.configure({ speed: 1 })
    await wait(150)
    const halfway = box('1')
    await move.finished
    const after = ['1', '2', '3', '4'].map(box)
    $('a').prepend($('1'))
    return { before, first, halfway, after, clean: document.body.innerHTML.replaceAll(' style=""', '') === html }
  })
  expect(seen.first).toEqual(seen.before)
  expect(seen.halfway).not.toEqual(seen.before[0])
  expect(seen.halfway).not.toEqual(seen.after[0])
  expect(seen.after).toEqual([[0, 70, 100, 60], [0, 0, 100, 60], [110, 0, 100, 60], [220, 0, 100, 60]])
  expect(seen.clean).toBe(true)
})

test('a second change halfway goes on from where things are, without a jump', async ({ page }) => {
  await blank(page)
  const seen = await page.evaluate(async () => {
    const all = ['1', '2', '3', '4', 'after']
    wasp.flow(() => $('a').append($('1')), { duration: 0.8 })
    await wait(200)
    wasp.configure({ speed: 0 })
    await frames()
    const held = all.map(box)
    const move = wasp.flow(() => {
      $('b').append($('1'))
      $('a').style.width = '100px'
    })
    const next = all.map(box)
    wasp.configure({ speed: 1 })
    await move.finished
    return { held, next, end: box('1'), home: box('b') }
  })
  expect(seen.next).toEqual(seen.held)
  expect(seen.end.slice(0, 2)).toEqual(seen.home.slice(0, 2))
})

test('an element moved to another parent glides across, even when the parents glide too', async ({ page }) => {
  await blank(page)
  const seen = await page.evaluate(async () => {
    const before = box('2')
    wasp.configure({ speed: 0 })
    const move = wasp.flow(() => {
      $('b').style.marginLeft = '100px'
      $('b').append($('2'))
    })
    const first = box('2')
    wasp.configure({ speed: 1 })
    await move.finished
    return { before, first, end: box('2'), home: box('b') }
  })
  expect(seen.first).toEqual(seen.before)
  expect(seen.end.slice(0, 2)).toEqual(seen.home.slice(0, 2))
})

test('a box that grows takes its old size first, and what is inside keeps its own shape all the way', async ({ page }) => {
  await blank(page, '<div id="card" style="width:200px;height:100px;padding:10px;background:#ddd;border-radius:20px"><p id="text" style="margin:0;width:80px">Words</p><div><i id="dot" style="display:block;width:20px;height:20px;background:red"></i></div></div>')
  const seen = await page.evaluate(async () => {
    const before = [box('card'), box('text'), box('dot')]
    const move = wasp.flow(() => Object.assign($('card').style, { width: '400px', height: '300px', padding: '40px' }), { duration: 0.6, ease: 'linear' })
    const first = [box('card'), box('text'), box('dot')]
    const sizes: number[][] = []
    const corners: number[] = []
    for (let i = 0; i < 12; i++) {
      await frames(1)
      const card = $('card').getBoundingClientRect()
      sizes.push([...box('text').slice(2), ...box('dot').slice(2)])
      // What the corner measures on the screen: the radius after the box has been scaled.
      corners.push(Math.round((parseFloat(getComputedStyle($('card')).borderTopLeftRadius) * card.width) / $('card').offsetWidth))
    }
    await move.finished
    return { before, first, sizes, corners, end: [box('card'), box('text'), box('dot')], style: $('card').style.cssText }
  })
  expect(seen.first).toEqual(seen.before)
  for (const size of seen.sizes) expect(size).toEqual([80, 20, 20, 20])
  for (const corner of seen.corners) expect(corner).toBe(20)
  expect(seen.end).toEqual([[0, 0, 400, 300], [40, 40, 80, 20], [40, 60, 20, 20]])
  expect(seen.style).not.toMatch(/scale|translate|transition|will/)
})

test('a photo in a frame that changes shape is cropped, not squeezed', async ({ page }) => {
  await blank(page, '<div id="f" style="width:100px;height:100px;overflow:hidden"><img id="i" alt="" style="width:100%;height:100%;object-fit:cover;display:block" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22200%22/%3E"></div>')
  const seen = await page.evaluate(async () => {
    const move = wasp.flow(() => ($('f').style.width = '400px'), { ease: 'linear' })
    const rows: { shape: number; covers: boolean; frame: number }[] = []
    for (let i = 0; i < 10; i++) {
      const [frame, photo] = [$('f').getBoundingClientRect(), $('i').getBoundingClientRect()]
      rows.push({ shape: Math.round((photo.width / photo.height) * 10) / 10, covers: photo.left <= frame.left + 0.5 && photo.right >= frame.right - 0.5 && photo.top <= frame.top + 0.5 && photo.bottom >= frame.bottom - 0.5, frame: frame.width })
      await frames(1)
    }
    await move.finished
    return rows
  })
  expect(Math.round(seen[0].frame)).toBe(100)
  for (const { shape, covers } of seen) expect({ shape, covers }).toEqual({ shape: 4, covers: true })
})

test('something that holds text itself is never stretched', async ({ page }) => {
  await blank(page, '<div id="t" style="width:100px;background:#eee">Some words here</div>')
  const seen = await page.evaluate(async () => {
    wasp.flow(() => Object.assign($('t').style, { width: '300px', marginLeft: '50px' }))
    await frames()
    return { scale: $('t').style.scale, left: box('t')[0], width: box('t')[2] }
  })
  expect(['', '1', '1 1']).toContain(seen.scale)
  expect(seen.width).toBe(300)
  expect(seen.left).toBeLessThan(50)
})

test('removed elements fade out where they were, out of the way of the layout and of screen readers', async ({ page }) => {
  await blank(page)
  const seen = await page.evaluate(async () => {
    const before = box('2')
    wasp.configure({ speed: 0 })
    const move = wasp.flow(() => $('2').remove())
    const ghost = document.querySelector<HTMLElement>('[data-flow-ghost]')!
    const { x, y, width, height } = ghost.getBoundingClientRect()
    const read = { hidden: ghost.getAttribute('aria-hidden'), inert: ghost.inert, id: ghost.id }
    const third = box('3')
    wasp.configure({ speed: 1 })
    await move.finished
    return { before, place: [x, y, width, height].map(Math.round), read, third, end: box('3'), left: ghosts() }
  })
  expect(seen.place).toEqual(seen.before)
  expect(seen.read).toEqual({ hidden: 'true', inert: true, id: '' })
  expect(seen.third).toEqual([220, 0, 100, 60])
  expect(seen.end).toEqual([110, 0, 100, 60])
  expect(seen.left).toBe(0)
})

test('an element put back while it is fading returns from where it had got to', async ({ page }) => {
  await blank(page)
  const seen = await page.evaluate(async () => {
    const two = $('2')
    wasp.flow(() => two.remove(), { duration: 1 })
    await wait(150)
    wasp.configure({ speed: 0 })
    await frames()
    const faded = Number(getComputedStyle(document.querySelector('[data-flow-ghost]')!).opacity)
    let count = 0
    const move = wasp.flow(() => {
      count = $('a').children.length
      $('a').append(two)
    })
    const back = Number(getComputedStyle(two).opacity)
    const copies = ghosts()
    wasp.configure({ speed: 1 })
    await move.finished
    return { count, faded, back, copies, opacity: getComputedStyle(two).opacity, end: box('2') }
  })
  // Whoever changes the page must never come across our copies.
  expect(seen.count).toBe(3)
  expect(seen.faded).toBeLessThan(1)
  expect(seen.back).toBeCloseTo(seen.faded, 1)
  expect(seen.copies).toBe(0)
  expect(seen.opacity).toBe('1')
  expect(seen.end).toEqual([0, 70, 100, 60])
})

test('added elements come in, and one can be given an entrance by name', async ({ page }) => {
  await blank(page)
  const seen = await page.evaluate(async () => {
    const add = (id: string) => () => $('a').insertAdjacentHTML('afterbegin', `<li id="${id}"></li>`)
    const first = wasp.flow(add('n'))
    const opacity = getComputedStyle($('n')).opacity
    await first.finished
    const second = wasp.flow(add('m'), { enter: 'rise' })
    const { transform } = $('m').style
    await second.finished
    return { opacity, transform, end: [getComputedStyle($('n')).opacity, getComputedStyle($('m')).opacity], style: [$('n').style.cssText, $('m').style.cssText] }
  })
  expect(seen).toEqual({ opacity: '0', transform: 'translate3d(0px, 32px, 0px)', end: ['1', '1'], style: ['', ''] })
})

test('a list that is emptied or filled stays itself: only what is in it comes and goes', async ({ page }) => {
  await blank(page, '<ul id="a"><li id="1"></li></ul><p id="after" style="margin:0">After</p>')
  const seen = await page.evaluate(async () => {
    const empty = wasp.flow(() => $('1').remove())
    const copies = [...document.querySelectorAll('[data-flow-ghost]')].map(({ tagName, parentElement }) => tagName + parentElement!.id)
    await empty.finished
    const fill = wasp.flow(() => ($('a').innerHTML = '<li id="2"></li>'))
    const opacity = [getComputedStyle($('a')).opacity, getComputedStyle($('2')).opacity]
    await fill.finished
    return { copies, opacity }
  })
  expect(seen).toEqual({ copies: ['LIa'], opacity: ['1', '0'] })
})

test('an element taken away while it was still coming in is whole again when it is put back later', async ({ page }) => {
  await blank(page)
  const seen = await page.evaluate(async () => {
    const extra = document.createElement('li')
    wasp.flow(() => $('a').append(extra))
    await wait(80)
    const out = wasp.flow(() => extra.remove())
    const start = Number(getComputedStyle(document.querySelector('[data-flow-ghost]')!).opacity)
    await out.finished
    const style = extra.style.cssText
    await wasp.flow(() => $('a').append(extra)).finished
    return { partly: start > 0 && start < 1, style, opacity: getComputedStyle(extra).opacity }
  })
  expect(seen).toEqual({ partly: true, style: '', opacity: '1' })
})

for (const [rule, css, kept] of [
  ['first-child', '#a>li{border-top:4px solid red}#a>li:first-child{border-top:0}', 1],
  ['last-child', '#a>li:not(:last-child){margin-bottom:9px}', 1],
  ['only-child', '#a>li:only-child{width:200px}', 0],
  ['nth-child', '#a>li:nth-child(even){height:90px}', 1],
] as const)
  test(`a fading copy never changes how the ones that stay are styled: ${rule}`, async ({ page }) => {
    await blank(page, '<ul id="a"><li id="1"></li><li id="2"></li></ul>', css + 'li{transition:all 1s}')
    const seen = await page.evaluate(async () => {
      const look = () => {
        const { borderTopWidth, marginBottom, width, height } = getComputedStyle($('2'))
        return [borderTopWidth, marginBottom, width, height].join()
      }
      wasp.configure({ speed: 0 })
      const move = wasp.flow(() => $('1').remove(), { duration: 0.2 })
      const copies = ghosts()
      const during = look()
      wasp.configure({ speed: 1 })
      await move.finished
      return { copies, same: during === look(), left: $('2').style.cssText }
    })
    expect(seen).toEqual({ copies: kept, same: true, left: '' })
  })

test('a fading copy is cut off by the box it was in, and that box is left as it was', async ({ page }) => {
  await blank(page, '<div style="position:relative"><div id="pill" style="overflow:hidden;border-radius:40px;width:200px;height:120px"><p id="x" style="margin:0;height:60px;background:blue"></p><p style="margin:0;height:60px"></p></div></div>')
  const seen = await page.evaluate(async () => {
    const before = $('pill').style.cssText
    const move = wasp.flow(() => $('x').remove())
    const inside = document.querySelector<HTMLElement>('[data-flow-ghost]')!.offsetParent === $('pill')
    await move.finished
    return { inside, same: $('pill').style.cssText === before }
  })
  expect(seen).toEqual({ inside: true, same: true })
})

test('a change that goes wrong is reported, and what was fading goes on fading', async ({ page }) => {
  await blank(page)
  const seen = await page.evaluate(async () => {
    const first = wasp.flow(() => $('1').remove(), { duration: 0.6 })
    await frames()
    const told: string[] = []
    try {
      wasp.flow(() => {
        throw new Error('at once')
      })
    } catch (error) {
      told.push((error as Error).message)
    }
    const afterThrow = ghosts()
    await wasp.flow(() => Promise.reject(new Error('later'))).finished.catch((error: Error) => told.push(error.message))
    const afterReject = ghosts()
    await first.finished
    return { told, afterThrow, afterReject, left: ghosts(), running: wasp.activity() }
  })
  expect(seen).toEqual({ told: ['at once', 'later'], afterThrow: 1, afterReject: 1, left: 0, running: 0 })
})

test('hiding and showing count as leaving and arriving', async ({ page }) => {
  await blank(page)
  const seen = await page.evaluate(async () => {
    const out = wasp.flow(() => ($('2').hidden = true))
    const copies = ghosts()
    await out.finished
    const back = wasp.flow(() => ($('2').hidden = false))
    const opacity = getComputedStyle($('2')).opacity
    await back.finished
    return { copies, opacity, left: ghosts() }
  })
  expect(seen).toEqual({ copies: 1, opacity: '0', left: 0 })
})

test('a new element with the same data-flow name takes over from the old one', async ({ page }) => {
  await blank(page, '<div id="list"><div data-flow="photo" id="small" style="width:50px;height:50px;background:red"></div></div><div id="stage" style="margin-top:100px"></div>')
  const seen = await page.evaluate(async () => {
    wasp.configure({ speed: 0 })
    const open = wasp.flow(() => {
      $('small').remove()
      $('stage').innerHTML = '<div data-flow="photo" id="big" style="width:300px;height:200px;background:red"></div>'
    })
    const first = box('big')
    const copies = ghosts()
    wasp.configure({ speed: 1 })
    await open.finished
    return { first, copies, end: box('big') }
  })
  expect(seen).toEqual({ first: [0, 0, 50, 50], copies: 0, end: [0, 100, 300, 200] })
})

test('it works beside a transform and beside CSS transitions on the same element', async ({ page }) => {
  await blank(page, four, '.slow li{transition:all 1s}#3{translate:10px 5px}#4{transform:rotate(30deg)}')
  const seen = await page.evaluate(async () => {
    const ids = ['1', '2', '3', '4']
    const before = ids.map(box)
    wasp.set($('2'), { y: 12 })
    before[1] = box('2')
    document.body.className = 'slow'
    await frames()
    wasp.configure({ speed: 0 })
    const move = wasp.flow(() => $('a').append($('1')))
    await frames()
    const first = ids.map(box)
    wasp.configure({ speed: 1 })
    await wait(250)
    wasp.configure({ speed: 0 })
    await frames()
    const held = ids.map(box)
    // A transition that had crept in would go on moving while the clock stands still.
    await wait(120)
    const still = ids.map(box)
    const again = wasp.flow(() => $('a').prepend($('1')))
    const next = ids.map(box)
    wasp.configure({ speed: 1 })
    await again.finished
    void move
    return { before, first, held, still, next, end: ids.map(box), transform: $('2').style.transform }
  })
  expect(seen.first).toEqual(seen.before)
  expect(seen.still).toEqual(seen.held)
  expect(seen.next).toEqual(seen.held)
  expect(seen.end).toEqual(seen.before)
  expect(seen.transform).toContain('12px')
})

test('things fixed to the window stay there while what holds them moves', async ({ page }) => {
  await blank(page, '<div id="top"></div><main id="m" style="background:#eee;width:300px;height:200px"><b id="x">x</b><div id="f" style="position:fixed;left:40px;top:150px;width:20px;height:20px"></div></main>')
  const seen = await page.evaluate(async () => {
    wasp.flow(() => ($('top').style.height = '90px'))
    const places = [box('f')]
    await wait(120)
    places.push(box('f'))
    return places
  })
  expect(seen).toEqual([[40, 150, 20, 20], [40, 150, 20, 20]])
})

test('it is right inside a part of the page that is shown smaller', async ({ page }) => {
  await blank(page, `<div style="transform:scale(.5);transform-origin:0 0;width:640px">${four}</div>`)
  const seen = await page.evaluate(() => {
    const before = ['1', '2', '3', '4'].map(box)
    wasp.configure({ speed: 0 })
    wasp.flow(() => $('a').append($('1')))
    return { before, first: ['1', '2', '3', '4'].map(box) }
  })
  expect(seen.first).toEqual(seen.before)
})

test('something added above the view does not make the view jump', async ({ page }) => {
  await blank(page, '<div id="top"></div><div id="long" style="height:3000px;background:linear-gradient(red,blue)"><div id="s" style="position:absolute;top:900px;width:50px;height:50px;background:#000"></div></div><div style="height:2000px"></div>')
  const seen = await page.evaluate(async () => {
    $('long').style.position = 'relative'
    scrollTo(0, 800)
    await frames(3)
    const before = box('s')[1]
    const move = wasp.flow(() => ($('top').style.height = '100px'))
    const places: number[] = []
    for (let i = 0; i < 20; i++) {
      await frames(1)
      places.push(box('s')[1])
    }
    await move.finished
    return { before, places, end: box('s')[1], scroll: scrollY }
  })
  // Browsers with scroll anchoring keep it in place; the others let it slide down by what was added. Neither may go past that.
  const [low, high] = [Math.min(seen.before, seen.end), Math.max(seen.before, seen.end)]
  for (const place of seen.places) {
    expect(place).toBeGreaterThanOrEqual(low - 2)
    expect(place).toBeLessThanOrEqual(high + 2)
  }
})

test('two parts of the page can flow at the same time without disturbing each other', async ({ page }) => {
  await blank(page, `${four}<ul id="c"><li id="8"></li><li id="9"></li></ul>`)
  const seen = await page.evaluate(async () => {
    wasp.configure({ speed: 0 })
    const one = wasp.flow(() => $('a').append($('1')), { root: '#a' })
    const held = box('1')
    const two = wasp.flow(() => $('c').append($('8')), { root: '#c' })
    const same = box('1')
    wasp.configure({ speed: 1 })
    await Promise.all([one.finished, two.finished])
    return { held, same, end: [box('1'), box('8')[0]] }
  })
  expect(seen.same).toEqual(seen.held)
  expect(seen.end).toEqual([[0, 70, 100, 60], 110])
})

test('with reduced motion the change simply happens, and finish() goes straight to the end', async ({ page }) => {
  await blank(page)
  const quick = await page.evaluate(() => {
    const move = wasp.flow(() => {
      $('a').append($('1'))
      $('2').remove()
      $('a').insertAdjacentHTML('beforeend', '<li id="n"></li>')
    })
    move.finish()
    return { copies: ghosts(), styles: [...document.querySelectorAll<HTMLElement>('li')].map(({ style }) => style.cssText).join(''), end: box('1') }
  })
  expect(quick).toEqual({ copies: 0, styles: '', end: [220, 0, 100, 60] })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const calm = await page.evaluate(async () => {
    let done = false
    await wasp.flow(() => $('a').prepend($('1')), { onComplete: () => (done = true) }).finished
    return { done, copies: ghosts(), end: box('1'), style: $('1').style.cssText }
  })
  expect(calm).toEqual({ done: true, copies: 0, end: [0, 0, 100, 60], style: '' })
})

test('a change that takes a moment, such as Vue drawing, is waited for', async ({ page }) => {
  await blank(page)
  const seen = await page.evaluate(async () => {
    const before = box('1')
    const move = wasp.flow(() => Promise.resolve().then(() => $('a').append($('1'))))
    await Promise.resolve().then(() => {}).then(() => {})
    const first = box('1')
    await move.finished
    return { before, first, end: box('1') }
  })
  expect(seen.first).toEqual(seen.before)
  expect(seen.end).toEqual([0, 70, 100, 60])
})

test('it works with Vue, which draws a moment after the change', async ({ page }) => {
  await blank(page, '<div id="app"></div>')
  await page.addScriptTag({ path: 'packages/wasp/node_modules/vue/dist/vue.global.prod.js' })
  const seen = await page.evaluate(async () => {
    const { createApp, ref, nextTick, h } = (window as any).Vue
    const items = ref([1, 2, 3])
    createApp({ render: () => h('ul', { id: 'a' }, items.value.map((each: number) => h('li', { key: each, id: String(each) }))) }).mount('#app')
    const before = ['1', '2', '3'].map(box)
    wasp.configure({ speed: 0 })
    const move = wasp.flow(() => {
      items.value = [3, 1]
      return nextTick()
    })
    await frames()
    const first = ['1', '3'].map(box)
    const copies = ghosts()
    wasp.configure({ speed: 1 })
    await move.finished
    items.value = [2, 1, 3]
    await nextTick()
    return { before, first, copies, end: ['2', '1', '3'].map(box), left: ghosts() }
  })
  expect(seen.first).toEqual([seen.before[0], seen.before[2]])
  expect(seen.copies).toBe(1)
  expect(seen.end).toEqual(seen.before)
  expect(seen.left).toBe(0)
})

test('it works with React, in the example of the guide', async ({ page }) => {
  await page.goto('/docs/wasp/flow')
  const rows = page.locator('ul.min-h-60 > li:not([data-flow-ghost])')
  await expect(rows).toHaveText(['Rye€4', 'Sourdough€6', 'Focaccia€5', 'Baguette€2'])
  const last = rows.filter({ hasText: 'Baguette' })
  const [top, bottom] = [(await rows.first().boundingBox())!.y, (await last.boundingBox())!.y]
  await expect(async () => {
    await page.getByRole('button', { name: 'By price' }).click()
    await expect(rows).toHaveText(['Baguette€2', 'Rye€4', 'Focaccia€5', 'Sourdough€6'], { timeout: 1000 })
  }).toPass()
  const places: number[] = []
  await expect(async () => {
    places.push((await last.boundingBox())!.y)
    expect(Math.abs(places.at(-1)! - top)).toBeLessThan(1)
  }).toPass({ intervals: [16], timeout: 5000 })
  expect(places[0]).toBeLessThanOrEqual(bottom + 1)
  await page.getByRole('button', { name: 'Sell one' }).click()
  await expect(rows).toHaveCount(3)
  await expect(page.locator('[data-flow-ghost]')).toHaveCount(0)
})

test('hundreds of changes on top of each other leave nothing behind', async ({ page }) => {
  await blank(page)
  const seen = await page.evaluate(async () => {
    const list = $('a')
    let made = 0
    let last: any
    for (let i = 0; i < 201; i++) {
      last = wasp.flow(() => {
        if (i % 3 === 0) list.append(list.firstElementChild!)
        if (i % 3 === 1) list.lastElementChild!.remove()
        if (i % 3 === 2) list.insertAdjacentHTML('afterbegin', `<li class="made">${made++}</li>`)
      }, { duration: 0.2 })
      if (i % 5 === 0) await frames(1)
    }
    await last.finished
    await wait(300)
    return { copies: ghosts(), count: list.children.length, styles: [...document.querySelectorAll<HTMLElement>('body *')].map(({ style }) => style.cssText).filter((text) => /translate|scale|opacity|transition/.test(text)), running: wasp.activity() }
  })
  expect(seen).toEqual({ copies: 0, count: 4, styles: [], running: 0 })
})
