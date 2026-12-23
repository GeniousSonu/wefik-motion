import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ContrastChecker } from '@/components/tools/ContrastChecker'
import { EasingEditor } from '@/components/tools/EasingEditor'
import { GradientMaker } from '@/components/tools/GradientMaker'
import { contrast, hexToOklch, nearestPassing, oklchToHex, palette } from '@/lib/oklch'
import { blob, blobPath, blobShape, fluid, layeredShadow } from '@/lib/tool-maths'
import { mockMedia } from '../helpers/match-media'

beforeEach(() => mockMedia({ '(prefers-reduced-motion: reduce)': true }))

test.each(['#0891b2', '#ffffff', '#000000', '#ff0000', '#123456'])('%s survives the trip through OKLCH', (hex) => {
  expect(oklchToHex(hexToOklch(hex))).toBe(hex)
})

test('a colour no screen can show keeps its hue and loses strength', () => {
  const shown = hexToOklch(oklchToHex({ l: 0.7, c: 0.4, h: 150 }))
  expect(Math.abs(shown.h - 150)).toBeLessThan(3)
  expect(shown.c).toBeLessThan(0.4)
})

test('contrast matches WCAG, and the suggested shade passes', () => {
  expect(contrast('#000', '#fff')).toBeCloseTo(21)
  expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
  expect(contrast(nearestPassing('#7c8a9a', '#ffffff', 4.5)!, '#ffffff')).toBeGreaterThanOrEqual(4.5)
  expect(nearestPassing('#777777', '#777777', 7)).toBeNull()
})

test.each(['#0891b2', '#fde047', '#0a0a0a', '#fafafa'])('the palette of %s keeps it exactly and gets darker at every step', (hex) => {
  const scale = palette(hex)
  expect(scale).toHaveLength(11)
  expect(scale.filter((step) => step.own).map((step) => step.hex)).toEqual([hex])
  scale.slice(1).forEach((step, index) => expect(step.oklch.l).toBeLessThan(scale[index].oklch.l))
})

test('fluid sizes meet both ends', () => {
  const value = fluid(32, 72, 360, 1280)
  const [, rem, vw] = /, ([\d.-]+)rem \+ ([\d.]+)vw,/.exec(value)!.map(Number)
  expect(rem * 16 + vw * 3.6).toBeCloseTo(32, 1)
  expect(rem * 16 + vw * 12.8).toBeCloseTo(72, 1)
  expect(fluid(20, 20, 360, 1280)).toBe('1.25rem')
})

test('shadow layers reach further one after another', () => {
  const reach = layeredShadow({ layers: 3, height: 40, angle: 0, softness: 1, strength: 0.3, color: '#000' }).split('\n').map((line) => parseFloat(line.trim().split(' ')[1]))
  expect(reach).toEqual([10, 20, 40])
})

test('a blob is the same for the same seed, closes, and is nearly a circle when calm', () => {
  expect(blob(7, 6, 0.4)).toEqual(blob(7, 6, 0.4))
  expect(blob(7, 6, 0.4)).not.toEqual(blob(8, 6, 0.4))
  const calm = blob(1, 6, 0)
  expect(calm.curves.at(-1)!.to).toEqual(calm.start)
  const { a, b, to } = calm.curves[0]
  const middle = [0, 1].map((axis) => (calm.start[axis] + 3 * a[axis] + 3 * b[axis] + to[axis]) / 8)
  expect(Math.hypot(middle[0] - 50, middle[1] - 50)).toBeCloseTo(48, 0)
  expect(blobPath(calm)).toMatch(/^M.*Z$/)
  expect(blobShape(calm)).toMatch(/^shape\(from .*%, curve to .* with .* \/ .*, close\)$/)
})

test('the easing editor writes a curve, and a spring with its own duration', async () => {
  render(<EasingEditor />)
  expect(screen.getByText(/cubic-bezier\(0.16, 1, 0.3, 1\)/)).toBeInTheDocument()
  fireEvent.change(screen.getByRole('slider', { name: 'First handle, across' }), { target: { value: '0.5' } })
  expect(screen.getByText(/cubic-bezier\(0.5, 1, 0.3, 1\)/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Spring' }))
  expect(screen.getByText(/linear\(0, /)).toBeInTheDocument()
  expect(screen.getByText(/stiffness: 180, damping: 12/)).toBeInTheDocument()
})

test('a half-typed colour never reaches the copied code', async () => {
  render(<GradientMaker />)
  await userEvent.clear(screen.getByRole('textbox', { name: 'Colour 1' }))
  await userEvent.type(screen.getByRole('textbox', { name: 'Colour 1' }), '#12')
  expect(screen.getByRole('textbox', { name: 'Colour 1' })).toHaveAttribute('aria-invalid', 'true')
  expect(document.querySelector('pre')!.textContent).not.toContain('#12 ')
})

test('the contrast checker offers a fix and applies it', async () => {
  render(<ContrastChecker />)
  expect(screen.getAllByText('Fail').length).toBeGreaterThan(0)
  await userEvent.click(screen.getAllByRole('button', { name: 'Use it' }).at(-1)!)
  expect(screen.queryByText('Fail')).toBeNull()
})
