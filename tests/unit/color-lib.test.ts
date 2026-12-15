import { gridColors, hslToRgb, parseColor, rgbToHsl, spectrumAt, spectrumPosition, toHex } from '@/lib/wefik/color'

test('colors are read from 3, 4, 6 or 8 digits, with or without the hash', () => {
  expect(parseColor('#f80')).toEqual({ r: 255, g: 136, b: 0, a: 1 })
  expect(parseColor('FF8800')).toEqual({ r: 255, g: 136, b: 0, a: 1 })
  expect(parseColor('#ff880080')?.a).toBeCloseTo(128 / 255, 5)
  expect(parseColor('#f808')?.a).toBeCloseTo(136 / 255, 5)
  expect(parseColor('#12')).toBeNull()
  expect(parseColor('red')).toBeNull()
  expect(parseColor('#ggg')).toBeNull()
})

test('a color writes back as 6 digits, or 8 once it is see-through', () => {
  expect(toHex({ r: 255, g: 136, b: 0, a: 1 })).toBe('#ff8800')
  expect(toHex({ r: 255, g: 136, b: 0, a: 0.5 })).toBe('#ff880080')
  expect(toHex({ r: 0, g: 0, b: 0, a: 0 })).toBe('#00000000')
  // Rounds to a whole byte, and a value that rounds to full strength is just opaque.
  expect(toHex({ r: 1, g: 2, b: 3, a: 0.9999 })).toBe('#010203')
  expect(toHex(parseColor('#12345678')!)).toBe('#12345678')
})

test.each(['#000000', '#ffffff', '#3b82f6', '#a3e635', '#808080', '#ff0000'])('%s survives a round trip through HSL', (hex) => {
  const { r, g, b } = parseColor(hex)!
  const { h, s, l } = rgbToHsl(r, g, b)
  expect(toHex({ ...hslToRgb(h, s, l), a: 1 })).toBe(hex)
})

test('the spectrum runs white, then the hue, then black across, and red to magenta and back down', () => {
  expect(toHex(spectrumAt(0, 0.3))).toBe('#ffffff')
  expect(toHex(spectrumAt(1, 0.7))).toBe('#000000')
  expect(toHex(spectrumAt(0.5, 0))).toBe('#ff0000')
  expect(toHex(spectrumAt(0.5, 0.5))).toBe('#00ffff')
  expect(toHex(spectrumAt(0.25, 0))).toBe('#ff8080')
  expect(toHex(spectrumAt(0.75, 0))).toBe('#800000')
})

test('a color finds its own place on the spectrum', () => {
  expect(spectrumPosition({ r: 255, g: 0, b: 0, a: 1 })).toEqual({ x: 0.5, y: 0 })
  expect(spectrumPosition({ r: 0, g: 255, b: 255, a: 1 })).toEqual({ x: 0.5, y: 0.5 })
  expect(spectrumPosition({ r: 255, g: 255, b: 255, a: 1 }).x).toBe(0)
  expect(spectrumPosition({ r: 0, g: 0, b: 0, a: 1 }).x).toBe(1)
})

test('the grid has a row of greys, then nine rows from dark to light, twelve across', () => {
  const grid = gridColors()
  expect(grid).toHaveLength(10)
  for (const row of grid) {
    expect(row).toHaveLength(12)
    for (const hex of row) expect(hex).toMatch(/^#[0-9a-f]{6}$/)
  }
  expect(grid[0][0]).toBe('#ffffff')
  expect(grid[0][11]).toBe('#000000')
  const lightness = (hex: string) => {
    const { r, g, b } = parseColor(hex)!
    return rgbToHsl(r, g, b).l
  }
  const greys = grid[0].map(lightness)
  expect([...greys].sort((a, b) => b - a)).toEqual(greys)
  const column = grid.slice(1).map((row) => lightness(row[3]))
  expect([...column].sort((a, b) => a - b)).toEqual(column)
})
