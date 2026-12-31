import { readdirSync, readFileSync } from 'node:fs'
import { mark } from '@/components/wasp/brand/paths'
import { toEase } from '@/lib/wefik/wasp'
import entry from '../../packages/wasp/technology.json'
import wasp from '../../packages/wasp/package.json'

const rule = entry['WEFIK WASP']
/** A detector's pattern, without the instructions after it. */
const pattern = (text: string) => new RegExp(text.split('\\;')[0], 'i')

test('a page that runs WASP says which version, and it is the version of the package', () => {
  expect((globalThis as { WEFIK_WASP?: string }).WEFIK_WASP).toBe(wasp.version)
  expect(pattern(rule.js.WEFIK_WASP).exec(wasp.version)?.[1]).toBe(wasp.version)
})

test('a detector knows the script from a CDN, with a version and without', () => {
  const address = pattern(rule.scriptSrc[0])
  expect(address.exec(`https://unpkg.com/@wefik/wasp@${wasp.version}/dist/wasp.min.js`)?.[1]).toBe(wasp.version)
  expect(address.test('https://unpkg.com/@wefik/wasp/dist/wasp.min.js')).toBe(true)
  expect(address.test('https://unpkg.com/wasp/dist/wasp.min.js')).toBe(false)
})

test('the bands of the logo are cut along the default curve, as the brand page says', () => {
  // The middle of each cut, on the outer edge of the body: the end of one band and the start of the next.
  const edges = mark.bands.slice(0, 5).map((d) => {
    const points = d.slice(1, -1).split('L').map((point) => point.split(' ').map(Number))
    return { from: points[1][1], to: points[points.length - 2][1] }
  })
  const cuts = [edges[0].from, ...edges.slice(1).map(({ from }, index) => (edges[index].to + from) / 2)]
  const sting = toEase('sting')
  const span = (cuts[4] - cuts[0]) / sting(0.16)
  cuts.forEach((cut, index) => expect(Math.abs(cut - (cuts[0] + span * sting(index * 0.04)))).toBeLessThan(0.3))
})

test('the logo files draw what the site draws, and ask for nothing from elsewhere', () => {
  for (const name of readdirSync('public/brand')) {
    const file = readFileSync(`public/brand/${name}`, 'utf8')
    expect(file).toContain('aria-label="WEFIK WASP"')
    expect(file.replace('http://www.w3.org/2000/svg', '')).not.toMatch(/https?:|<script|<image/)
    if (name !== 'wasp-icon.svg') for (const d of [...mark.blade, ...mark.peak, ...mark.bands]) expect(file, name).toContain(d)
  }
  expect(readFileSync('src/app/wasp/icon.svg', 'utf8')).toBe(readFileSync('public/brand/wasp-icon.svg', 'utf8'))
})
