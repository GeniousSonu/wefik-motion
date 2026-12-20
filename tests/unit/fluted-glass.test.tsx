import { render, screen } from '@testing-library/react'
import { FlutedGlass } from '@/components/ui/fluted-glass'
import FlutedGlassDemo from '@/catalog/fluted-glass/demo'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

beforeEach(() => {
  mockMedia({})
  mockObserver()
  // jsdom has no WebGL, which is also the case the fallback is for.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})
afterEach(() => vi.restoreAllMocks())

describe('FlutedGlass', () => {
  test('shows its content, and still reeds hidden from screen readers where WebGL is missing', async () => {
    const { container } = render(
      <FlutedGlass>
        <h1>Hello</h1>
      </FlutedGlass>,
    )
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeInTheDocument()
    await vi.waitFor(() => expect(container.querySelector('canvas')).toBeNull())
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  test('the demo leaves out its own words when a sample page is laid over it', () => {
    const { rerender } = render(<FlutedGlassDemo />)
    expect(screen.getByText('Fluted glass')).toBeInTheDocument()
    rerender(<FlutedGlassDemo bare />)
    expect(screen.queryByText('Fluted glass')).toBeNull()
  })
})
