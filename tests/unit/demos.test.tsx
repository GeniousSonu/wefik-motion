import { fireEvent, render, screen } from '@testing-library/react'
import ImageDissolveDemo from '@/catalog/image-dissolve/demo'
import { toJsx } from '@/lib/to-jsx'
import { mockMedia } from '../helpers/match-media'

test('the image dissolve demo follows scrolling inside its own box', () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': false })
  render(<ImageDissolveDemo scrub progress={0} grain={40} />)
  const box = screen.getByRole('region', { name: /scroll/i })
  Object.defineProperty(box, 'scrollHeight', { value: 900 })
  Object.defineProperty(box, 'clientHeight', { value: 300 })
  expect(screen.getByTestId('dissolve-amount')).toHaveTextContent('0%')
  fireEvent.scroll(Object.assign(box, { scrollTop: 300 }))
  expect(screen.getByTestId('dissolve-amount')).toHaveTextContent('50%')
  fireEvent.scroll(Object.assign(box, { scrollTop: 600 }))
  expect(screen.getByTestId('dissolve-amount')).toHaveTextContent('100%')
})

test('with scrolling off, the progress control drives the picture', () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': false })
  render(<ImageDissolveDemo scrub={false} progress={0.25} grain={40} />)
  expect(screen.queryByRole('region')).toBeNull()
  expect(screen.getByTestId('dissolve-amount')).toHaveTextContent('25%')
})

test('controls that only shape the demo stay out of the copied code', () => {
  const controls = [
    { type: 'range', prop: 'grain', label: 'Grain', min: 4, max: 120, step: 2, default: 40 },
    { type: 'boolean', prop: 'scrub', label: 'Scroll', default: true, demoOnly: true },
  ] as const
  const props = [{ name: 'grain', type: 'number', default: '40', description: '' }]
  expect(toJsx('ImageDissolve', [...controls], { grain: 80, scrub: false }, props)).toBe('<ImageDissolve grain={80} />')
})
