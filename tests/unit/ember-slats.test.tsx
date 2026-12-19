import { render, screen } from '@testing-library/react'
import { EmberSlats } from '@/components/ui/ember-slats'
import EmberSlatsDemo from '@/catalog/ember-slats/demo'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

beforeEach(() => {
  mockMedia({})
  mockObserver()
  // jsdom has no WebGL, which is also the case the fallback is for.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})
afterEach(() => vi.restoreAllMocks())

describe('EmberSlats', () => {
  test('shows its content, and still slats hidden from screen readers where WebGL is missing', async () => {
    const { container } = render(
      <EmberSlats>
        <h1>Hello</h1>
      </EmberSlats>,
    )
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeInTheDocument()
    await vi.waitFor(() => expect(container.querySelector('canvas')).toBeNull())
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  test('the demo leaves out its own words when a sample page is laid over it', () => {
    const { rerender } = render(<EmberSlatsDemo />)
    expect(screen.getByText('Ember slats')).toBeInTheDocument()
    rerender(<EmberSlatsDemo bare />)
    expect(screen.queryByText('Ember slats')).toBeNull()
  })
})
