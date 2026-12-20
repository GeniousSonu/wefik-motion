import { render, screen } from '@testing-library/react'
import { DitherField } from '@/components/ui/dither-field'
import DitherFieldDemo from '@/catalog/dither-field/demo'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockWebGL } from '../helpers/webgl'

beforeEach(() => {
  mockMedia({})
  mockObserver()
})
afterEach(() => vi.restoreAllMocks())

describe('DitherField', () => {
  test('shows its content, and a still fallback hidden from screen readers where WebGL is missing', async () => {
    // jsdom has no WebGL, which is also the case the fallback is for.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { container } = render(
      <DitherField>
        <h1>Hello</h1>
      </DitherField>,
    )
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeInTheDocument()
    await vi.waitFor(() => expect(container.querySelector('canvas')).toBeNull())
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  test('with WebGL it draws a frame on a canvas hidden from screen readers', async () => {
    const gl = mockWebGL()
    const { container } = render(<DitherField pixelSize={4} />)
    await vi.waitFor(() => expect(gl.drawArrays).toHaveBeenCalled())
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true')
    // One cell is the pixel size in device pixels, a whole number.
    expect(gl.uniform1f).toHaveBeenCalledWith('u_cell', Math.round(4 * Math.min(window.devicePixelRatio || 1, 2)))
  })

  test('the demo leaves out its own words when a sample page is laid over it', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { rerender } = render(<DitherFieldDemo />)
    expect(screen.getByText('Dither field')).toBeInTheDocument()
    rerender(<DitherFieldDemo bare />)
    expect(screen.queryByText('Dither field')).toBeNull()
  })
})
