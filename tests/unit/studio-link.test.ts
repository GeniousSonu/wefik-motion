import { fromQuery, toQuery, type Creation } from '@/wasp-tools/link'

test.each<Creation>([
  { mode: 'Presets', preset: 'rise-up', options: {} },
  { mode: 'Presets', preset: 'word-stagger', options: { duration: 1.2, delay: 0.1, stagger: 0.03, intensity: 1.5, direction: 'left', ease: 'spring(170, 18)', replay: true } },
  { mode: 'Timeline', steps: [{ target: 'h1', look: 'rise', at: 0.35, duration: 0.8 }, { target: 'img', look: 'unveil', at: 0, duration: 1.1 }, { target: 'p', look: 'fade', at: 0.7, duration: 0.7 }, { target: 'button', look: 'zoom', at: 0.95, duration: 0.6 }] },
])('a creation survives the trip through an address: %o', (creation) => {
  expect(fromQuery(`?${toQuery(creation)}`)).toEqual(creation)
})

test('an address from a stranger can only choose known names and numbers in range', () => {
  expect(fromQuery('')).toBeNull()
  expect(fromQuery('preset=constructor')).toBeNull()
  expect(fromQuery('timeline=img~unveil~0~1')).toBeNull()
  expect(fromQuery('timeline=img~unveil~0~1 h1~rise~x~1 p~fade~0~1 button~zoom~0~1')).toBeNull()
  expect(fromQuery('preset=rise-up&duration=999&delay=-4&stagger=soon&direction="><script>&ease=alert(1)&replay=1&onclick=x')).toEqual({ mode: 'Presets', preset: 'rise-up', options: { duration: 3, delay: 0 } })
})
