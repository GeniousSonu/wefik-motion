import { render, screen } from '@testing-library/react'
import ImageDissolveDemo from '@/catalog/image-dissolve/demo'
import { toJsx } from '@/lib/to-jsx'
import { mockMedia } from '../helpers/match-media'

test('the image dissolve demo is a tall page with the picture partway down, so scrolling shows the effect', () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': false })
  const { container } = render(<ImageDissolveDemo scrub grain={40} />)
  expect(screen.getByAltText('Dark navy plates over ember shards')).toBeInTheDocument()
  // Nothing in it is a box or a label of its own: the stage does the scrolling.
  expect(screen.queryByRole('region')).toBeNull()
  expect(container.firstElementChild?.className).toContain('min-h-[')
})

test('with scrolling off, the progress control drives a single centred picture', () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': false })
  const { container } = render(<ImageDissolveDemo scrub={false} progress={0.25} grain={40} />)
  expect((screen.getByAltText('Dark navy plates over ember shards') as HTMLElement).style.opacity).toBe('0.25')
  expect(container.firstElementChild?.className).not.toContain('min-h-[')
})

test('controls that only shape the demo stay out of the copied code', () => {
  const controls = [
    { type: 'range', prop: 'grain', label: 'Grain', min: 4, max: 120, step: 2, default: 40 },
    { type: 'boolean', prop: 'scrub', label: 'Scroll', default: true, demoOnly: true },
  ] as const
  const props = [{ name: 'grain', type: 'number', default: '40', description: '' }]
  expect(toJsx('ImageDissolve', [...controls], { grain: 80, scrub: false }, props)).toBe('<ImageDissolve grain={80} />')
})
