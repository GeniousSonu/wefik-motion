import { render, screen } from '@testing-library/react'
import { LightFall } from '@/components/ui/light-fall'
import LightFallDemo from '@/catalog/light-fall/demo'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockWebGL } from '../helpers/webgl'

beforeEach(() => {
  mockMedia({})
  mockObserver()
})
afterEach(() => vi.restoreAllMocks())

describe('LightFall', () => {
  test('shows its content, and a still fallback hidden from screen readers where WebGL is missing', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { container } = render(
      <LightFall>
        <h1>Hello</h1>
      </LightFall>,
    )
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeInTheDocument()
    await vi.waitFor(() => expect(container.querySelector('canvas')).toBeNull())
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  test('with WebGL it draws a frame on a canvas hidden from screen readers', async () => {
    const gl = mockWebGL()
    const { container } = render(<LightFall intensity={1.5} flow={2} />)
    await vi.waitFor(() => expect(gl.drawArrays).toHaveBeenCalled())
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true')
    expect(gl.uniform1f).toHaveBeenCalledWith('u_intensity', 1.5)
    expect(gl.uniform1f).toHaveBeenCalledWith('u_flow', 2)
    // Until the pointer arrives it has no effect.
    expect(gl.uniform1f).toHaveBeenCalledWith('u_heat', 0)
  })

  test('the light pours in from the top, unless motion is reduced or the pour is off', async () => {
    let gl = mockWebGL()
    const { unmount } = render(<LightFall />)
    await vi.waitFor(() => expect(gl.drawArrays).toHaveBeenCalled())
    // The first frame is drawn before the light has started to fall.
    expect(gl.uniform1f).toHaveBeenCalledWith('u_pour', 0)
    unmount()

    gl = mockWebGL()
    render(<LightFall pourIn={false} />)
    await vi.waitFor(() => expect(gl.drawArrays).toHaveBeenCalled())
    expect(gl.uniform1f).toHaveBeenCalledWith('u_pour', 4)
    expect(gl.uniform1f).not.toHaveBeenCalledWith('u_pour', 0)
  })

  test('the demo leaves out its own words when a sample page is laid over it', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { rerender } = render(<LightFallDemo />)
    expect(screen.getByText('Light Fall')).toBeInTheDocument()
    rerender(<LightFallDemo bare />)
    expect(screen.queryByText('Light Fall')).toBeNull()
  })
})
