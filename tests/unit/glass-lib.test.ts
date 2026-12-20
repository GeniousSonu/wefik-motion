import { acquireRefractor, glassField, glassMap, MAP_CACHE_LIMIT, MAX_MAP_SIZE, REFRACTOR_LIMIT, supportsRefraction } from '@/lib/wefik/glass'

const shape = { width: 100, height: 40, radius: 20 }

function fakeCanvas(available = true) {
  const toDataURL = vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AAAA')
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() =>
    available
      ? {
          createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
          putImageData: () => {},
        }
      : null) as never)
  return toDataURL
}

describe('glassField', () => {
  test('is mirror-symmetric, neutral at the centre and fully opaque', () => {
    const { width, height, pixels } = glassField(shape)
    const row = Math.floor(height / 2)
    const red = (x: number) => pixels[4 * (row * width + x)]
    for (let x = 0; x < width; x++) expect(Math.abs(red(x) - 128 + (red(width - 1 - x) - 128))).toBeLessThanOrEqual(1)
    const centre = 4 * (row * width + Math.floor(width / 2))
    expect(Math.abs(pixels[centre] - 128)).toBeLessThanOrEqual(1)
    expect(Math.abs(pixels[centre + 1] - 128)).toBeLessThanOrEqual(1)
    for (let i = 3; i < pixels.length; i += 4) expect(pixels[i]).toBe(255)
  })

  test('zero refraction leaves every offset at 128', () => {
    const { pixels } = glassField({ ...shape, refraction: 0 })
    for (let i = 0; i < pixels.length; i += 4) {
      expect(pixels[i]).toBe(128)
      expect(pixels[i + 1]).toBe(128)
    }
  })

  test('large shapes are sampled down to the map cap', () => {
    const { width, height } = glassField({ width: 400, height: 300, radius: 24 })
    expect(Math.max(width, height)).toBeLessThanOrEqual(MAX_MAP_SIZE)
  })
})

describe('glassMap', () => {
  test('caches by shape', () => {
    const toDataURL = fakeCanvas()
    const a = glassMap(shape)
    expect(a).toMatchObject({ width: 100, height: 40 })
    expect(glassMap({ ...shape })).toBe(a)
    expect(toDataURL).toHaveBeenCalledTimes(1)
    expect(glassMap({ ...shape, radius: 10 })).not.toBe(a)
  })

  test('returns null for unusable sizes', () => {
    fakeCanvas()
    expect(glassMap({ ...shape, width: 421 })).toBeNull()
    expect(glassMap({ ...shape, width: 0 })).toBeNull()
    expect(glassMap({ ...shape, height: NaN })).toBeNull()
  })

  test('returns null without canvas support', () => {
    fakeCanvas(false)
    expect(glassMap({ width: 90, height: 30, radius: 15 })).toBeNull()
  })
})

test.each([
  ['Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36', true],
  ['Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0', true],
  ['Mozilla/5.0 (Windows NT 10.0; rv:127.0) Gecko/20100101 Firefox/127.0', false],
  ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15', false],
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.0.0 Mobile/15E148 Safari/604.1', false],
])('supportsRefraction(%s)', (agent, expected) => {
  expect(supportsRefraction(agent)).toBe(expected)
})

describe('acquireRefractor', () => {
  test('hands out the limit, then null, and a release frees exactly one slot', () => {
    const releases = Array.from({ length: REFRACTOR_LIMIT }, () => acquireRefractor())
    expect(releases.every(Boolean)).toBe(true)
    expect(acquireRefractor()).toBeNull()
    releases[0]!()
    const again = acquireRefractor()
    expect(again).not.toBeNull()
    releases[1]!()
    releases[1]!()
    expect(acquireRefractor()).not.toBeNull()
    expect(acquireRefractor()).toBeNull()
    again!()
    releases.slice(2).forEach((release) => release!())
  })
})

test('the map cache is bounded, so many sizes cannot grow memory without limit', () => {
  const toDataURL = fakeCanvas()
  glassMap({ width: 31, height: 31, radius: 8 })
  for (let size = 32; size < 32 + MAP_CACHE_LIMIT; size++) glassMap({ width: size, height: 31, radius: 8 })
  const before = toDataURL.mock.calls.length
  glassMap({ width: 31, height: 31, radius: 8 })
  expect(toDataURL.mock.calls.length).toBe(before + 1)
})
