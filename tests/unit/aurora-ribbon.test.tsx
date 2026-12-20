import { render, screen } from '@testing-library/react'
import { AuroraRibbon } from '@/components/ui/aurora-ribbon'
import AuroraRibbonDemo from '@/catalog/aurora-ribbon/demo'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockWebGL } from '../helpers/webgl'

beforeEach(() => {
  mockMedia({})
  mockObserver()
})
afterEach(() => vi.restoreAllMocks())

describe('AuroraRibbon', () => {
  test('shows its content, and a still fallback hidden from screen readers where WebGL is missing', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { container } = render(
      <AuroraRibbon>
        <h1>Hello</h1>
      </AuroraRibbon>,
    )
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeInTheDocument()
    await vi.waitFor(() => expect(container.querySelector('canvas')).toBeNull())
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  test('with WebGL it draws on a hidden canvas and passes its settings to the shader', async () => {
    const gl = mockWebGL()
    const { container } = render(<AuroraRibbon amplitude={0.3} softness={0.8} layers={9} />)
    await vi.waitFor(() => expect(gl.drawArrays).toHaveBeenCalled())
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true')
    expect(gl.uniform1f).toHaveBeenCalledWith('u_amplitude', 0.3)
    expect(gl.uniform1f).toHaveBeenCalledWith('u_softness', 0.8)
    // No more than three curtains.
    expect(gl.uniform1f).toHaveBeenCalledWith('u_layers', 3)
    // Until the pointer arrives it has no effect.
    expect(gl.uniform1f).toHaveBeenCalledWith('u_heat', 0)
  })

  test('the demo leaves out its own words when a sample page is laid over it', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { rerender } = render(<AuroraRibbonDemo />)
    expect(screen.getByText('Aurora Ribbon')).toBeInTheDocument()
    rerender(<AuroraRibbonDemo bare />)
    expect(screen.queryByText('Aurora Ribbon')).toBeNull()
  })
})
