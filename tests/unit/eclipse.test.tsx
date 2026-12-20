import { render, screen } from '@testing-library/react'
import { Eclipse } from '@/components/ui/eclipse'
import EclipseDemo from '@/catalog/eclipse/demo'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockWebGL } from '../helpers/webgl'

beforeEach(() => {
  mockMedia({})
  mockObserver()
})
afterEach(() => vi.restoreAllMocks())

describe('Eclipse', () => {
  test('shows its content, and a still fallback hidden from screen readers where WebGL is missing', async () => {
    // jsdom has no WebGL, which is also the case the fallback is for.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { container } = render(
      <Eclipse>
        <h1>Hello</h1>
      </Eclipse>,
    )
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeInTheDocument()
    await vi.waitFor(() => expect(container.querySelector('canvas')).toBeNull())
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  test('with WebGL it draws a frame on a canvas hidden from screen readers', async () => {
    const gl = mockWebGL()
    const { container } = render(<Eclipse size={1.4} />)
    await vi.waitFor(() => expect(gl.drawArrays).toHaveBeenCalled())
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true')
    expect(gl.uniform1f).toHaveBeenCalledWith('u_size', 1.4)
  })

  test('the demo leaves out its own words when a sample page is laid over it', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { rerender } = render(<EclipseDemo />)
    expect(screen.getByText('Eclipse')).toBeInTheDocument()
    rerender(<EclipseDemo bare />)
    expect(screen.queryByText('Eclipse')).toBeNull()
  })
})
