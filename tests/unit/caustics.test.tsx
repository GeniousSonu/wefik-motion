import { render, screen } from '@testing-library/react'
import { Caustics } from '@/components/ui/caustics'
import CausticsDemo from '@/catalog/caustics/demo'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockWebGL } from '../helpers/webgl'

beforeEach(() => {
  mockMedia({})
  mockObserver()
})
afterEach(() => vi.restoreAllMocks())

describe('Caustics', () => {
  test('shows its content, and a still fallback hidden from screen readers where WebGL is missing', async () => {
    // jsdom has no WebGL, which is also the case the fallback is for.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { container } = render(
      <Caustics>
        <h1>Hello</h1>
      </Caustics>,
    )
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeInTheDocument()
    await vi.waitFor(() => expect(container.querySelector('canvas')).toBeNull())
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  test('with WebGL it draws a frame on a canvas hidden from screen readers', async () => {
    const gl = mockWebGL()
    const { container } = render(<Caustics depth={1.5} />)
    await vi.waitFor(() => expect(gl.drawArrays).toHaveBeenCalled())
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true')
    expect(gl.uniform1f).toHaveBeenCalledWith('u_depth', 1.5)
  })

  test('the demo leaves out its own words when a sample page is laid over it', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { rerender } = render(<CausticsDemo />)
    expect(screen.getByText('Caustics')).toBeInTheDocument()
    rerender(<CausticsDemo bare />)
    expect(screen.queryByText('Caustics')).toBeNull()
  })
})
