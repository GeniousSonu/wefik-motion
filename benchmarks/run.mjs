// Compares WASP with GSAP, Motion and Lenis in a real Chrome. From this folder:
//   pnpm install --ignore-workspace && node ../packages/wasp/build.mjs && node run.mjs [--quick]
// The results go to results.json with the machine and the versions they were measured on. Nothing here is estimated.
import { createRequire } from 'node:module'
import { cpus, totalmem } from 'node:os'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'

const here = import.meta.dirname
const { chromium } = createRequire(join(here, '../package.json'))('@playwright/test')
const quick = process.argv.includes('--quick')
const COUNTS = quick ? [10, 100] : [10, 50, 100, 250, 500]
const RUNS = quick ? 1 : 3
const WINDOW = 1200
const SLOWER = 4

const wasp = JSON.stringify(join(here, '../packages/wasp/dist'))
const from = (file) => `${wasp.slice(0, -1)}/${file}"`

/** Every library does the same work: move, turn and fade N boxes, back and forth, for as long as we look. */
const tweens = {
  WASP: `import { animate } from ${from('wasp.js')}; globalThis.start = (boxes) => animate(boxes, { x: [0, 300], rotate: [0, 180], opacity: [0.3, 1] }, { duration: 1, ease: 'inOut', repeat: Infinity, yoyo: true, stagger: 0.002 })`,
  'WASP native': `import { animateNative } from ${from('wasp-native.js')}; globalThis.start = (boxes) => animateNative(boxes, { x: [0, 300], rotate: [0, 180], opacity: [0.3, 1] }, { duration: 1, ease: 'inOut', repeat: Infinity, yoyo: true, stagger: 0.002 })`,
  GSAP: `import gsap from 'gsap'; globalThis.start = (boxes) => gsap.fromTo(boxes, { x: 0, rotation: 0, opacity: 0.3 }, { x: 300, rotation: 180, opacity: 1, duration: 1, ease: 'power2.inOut', repeat: -1, yoyo: true, stagger: 0.002 })`,
  Motion: `import { animate, stagger } from 'motion'; globalThis.start = (boxes) => animate(boxes, { x: [0, 300], rotate: [0, 180], opacity: [0.3, 1] }, { duration: 1, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse', delay: stagger(0.002) })`,
}
/** N sections, each scrubbed by its own place in the view. */
const triggers = {
  WASP: `import { animate } from ${from('wasp.js')}; import { onScroll } from ${from('wasp-scroll.js')}; globalThis.start = (boxes) => boxes.forEach((box) => onScroll({ trigger: box, scrub: true, animation: animate(box, { x: [0, 300], opacity: [0.3, 1] }, { ease: 'linear', autoplay: false }) }))`,
  GSAP: `import gsap from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; gsap.registerPlugin(ScrollTrigger); globalThis.start = (boxes) => boxes.forEach((box) => gsap.fromTo(box, { x: 0, opacity: 0.3 }, { x: 300, opacity: 1, ease: 'none', scrollTrigger: { trigger: box, scrub: true } }))`,
  Motion: `import { animate, scroll } from 'motion'; globalThis.start = (boxes) => boxes.forEach((box) => scroll(animate(box, { x: [0, 300], opacity: [0.3, 1] }, { ease: 'linear' }), { target: box, offset: ['start end', 'end start'] }))`,
}
/** What a page has to download for each job, minified and compressed. */
const sizes = {
  'Tween': { WASP: `export { animate } from ${from('wasp.js')}`, GSAP: `export { gsap } from 'gsap'`, Motion: `export { animate } from 'motion'`, 'Motion mini': `export { animate } from 'motion/mini'` },
  'Tween and timeline': { WASP: `export { animate, timeline, stagger } from ${from('wasp.js')}`, GSAP: `export { gsap } from 'gsap'`, Motion: `export { animate, stagger } from 'motion'` },
  'Tween, timeline and scroll triggers': { WASP: `export { animate, timeline, stagger } from ${from('wasp.js')}; export { onScroll } from ${from('wasp-scroll.js')}`, GSAP: `export { gsap } from 'gsap'; export { ScrollTrigger } from 'gsap/ScrollTrigger'`, Motion: `export { animate, stagger, scroll } from 'motion'` },
  'Smooth scrolling': { WASP: `export { smoothScroll } from ${from('wasp-scroll.js')}`, Lenis: `export { default } from 'lenis'` },
}

const bundle = async (contents, format = 'iife') => (await build({ stdin: { contents, resolveDir: here }, bundle: true, minify: true, write: false, format, target: 'es2022' })).outputFiles[0].text
const median = (list) => list.toSorted((a, b) => a - b)[Math.floor(list.length / 2)]
const round = (value, places = 2) => Number(value.toFixed(places))
const version = (name) => JSON.parse(readFileSync(join(here, `node_modules/${name}/package.json`), 'utf8')).version

const browser = await chromium.launch({ channel: 'chrome' })
const page = async (count, tall) => {
  const tab = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  await tab.setContent(`<style>body{margin:0}i{display:block;width:12px;height:12px;background:#4d7c0f;${tall ? 'margin:0 0 60px' : 'float:left'}}</style>${'<i></i>'.repeat(count)}${tall ? '<div style="height:1200px"></div>' : ''}`)
  const devtools = await tab.context().newCDPSession(tab)
  await devtools.send('Performance.enable')
  await devtools.send('Emulation.setCPUThrottlingRate', { rate: SLOWER })
  const read = async () => Object.fromEntries((await devtools.send('Performance.getMetrics')).metrics.map(({ name, value }) => [name, value]))
  return { tab, read, devtools }
}
/** Watches the page for a while and returns milliseconds of work for each frame. */
async function watch({ tab, read, devtools }, during) {
  await devtools.send('HeapProfiler.collectGarbage')
  const before = await read()
  const gaps = await tab.evaluate(during, WINDOW)
  const after = await read()
  const each = (name) => ((after[name] - before[name]) * 1000) / gaps.length
  return { script: each('ScriptDuration'), style: each('RecalcStyleDuration') + each('LayoutDuration'), all: each('TaskDuration'), slow: gaps.filter((gap) => gap > 25).length / gaps.length }
}
const look = (time) => new Promise((done) => {
  const gaps = []
  let last = performance.now()
  const end = last + time
  requestAnimationFrame(function next(now) {
    gaps.push(now - last)
    last = now
    if (now < end) requestAnimationFrame(next)
    else done(gaps)
  })
})
const scrollBy = (time) => new Promise((done) => {
  const gaps = []
  const from = performance.now()
  let last = from
  const far = document.documentElement.scrollHeight - innerHeight
  requestAnimationFrame(function next(now) {
    gaps.push(now - last)
    last = now
    const part = (now - from) / time
    scrollTo(0, far * (0.5 - Math.cos(Math.min(part, 1) * Math.PI * 2) / 2))
    if (part < 1) requestAnimationFrame(next)
    else done(gaps)
  })
})

async function compare(cases, counts, tall, during) {
  const rows = []
  for (const count of counts)
    for (const [name, source] of Object.entries(cases)) {
      const code = await bundle(source)
      const seen = []
      const setups = []
      for (let run = 0; run < RUNS; run++) {
        const it = await page(count, tall)
        await it.tab.addScriptTag({ content: code })
        setups.push(await it.tab.evaluate(() => {
          const boxes = [...document.querySelectorAll('i')]
          const began = performance.now()
          globalThis.start(boxes)
          return performance.now() - began
        }))
        await it.tab.waitForTimeout(250)
        seen.push(await watch(it, during))
        await it.tab.close()
      }
      const pick = (key) => median(seen.map((each) => each[key]))
      const row = { count, name, setupMs: round(median(setups)), scriptMs: round(pick('script')), styleMs: round(pick('style')), allMs: round(pick('all')), slowFrames: round(pick('slow')) }
      rows.push(row)
      console.log(Object.values(row).join('\t'))
    }
  return rows
}

try {
  const bytes = {}
  for (const [job, cases] of Object.entries(sizes)) bytes[job] = Object.fromEntries(await Promise.all(Object.entries(cases).map(async ([name, source]) => [name, round(gzipSync(await bundle(source, 'esm'), { level: 9 }).length / 1024)])))
  console.table(bytes)
  // `--sizes` keeps the speeds as they are and only weighs again, after a change that is about size.
  if (process.argv.includes('--sizes')) {
    const file = join(here, 'results.json')
    writeFileSync(file, `${JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), gzipKb: bytes }, null, 2)}\n`)
    process.exit()
  }
  console.log('count\tname\tsetup\tscript\tstyle\tall\tslow')
  const results = {
    measured: new Date().toISOString().slice(0, 10),
    machine: { processor: cpus()[0].model.trim(), memoryGb: Math.round(totalmem() / 2 ** 30), browser: `Chrome ${browser.version()}`, slowedDown: SLOWER, runs: RUNS },
    versions: { WASP: JSON.parse(readFileSync(join(here, '../packages/wasp/package.json'), 'utf8')).version, GSAP: version('gsap'), Motion: version('motion'), Lenis: version('lenis') },
    gzipKb: bytes,
    tweens: await compare(tweens, COUNTS, false, look),
    scroll: await compare(triggers, quick ? [50] : [10, 50, 100, 250], true, scrollBy),
  }
  if (!quick) writeFileSync(join(here, 'results.json'), `${JSON.stringify(results, null, 2)}\n`)
} finally {
  await browser.close()
}
