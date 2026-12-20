import { render, screen } from '@testing-library/react'
import { VeilLoader } from '@/components/ui/veil-loader'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockWebGL } from '../helpers/webgl'

const REDUCE = '(prefers-reduced-motion: reduce)'
const decode = vi.fn(() => Promise.resolve())

beforeEach(() => {
  mockMedia({ [REDUCE]: false })
  mockObserver()
  decode.mockImplementation(() => Promise.resolve())
  HTMLImageElement.prototype.decode = decode
})
afterEach(() => vi.restoreAllMocks())

describe('VeilLoader', () => {
  test('while it waits it is busy and says so to screen readers, behind a still fallback where WebGL is missing', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { container } = render(<VeilLoader label="Making your picture" />)
    expect(screen.getByRole('status')).toHaveTextContent('Making your picture')
    expect(container.firstElementChild).toHaveAttribute('aria-busy', 'true')
    expect(container.firstElementChild).toHaveAttribute('data-phase', 'loading')
    await vi.waitFor(() => expect(container.querySelector('canvas')).toBeNull())
    expect(screen.queryByRole('img')).toBeNull()
  })

  test('with WebGL it draws the veil on a canvas hidden from screen readers', async () => {
    const gl = mockWebGL()
    const { container } = render(<VeilLoader grain={0.3} />)
    await vi.waitFor(() => expect(gl.drawArrays).toHaveBeenCalled())
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true')
    expect(gl.uniform1f).toHaveBeenCalledWith('u_grain', 0.3)
    expect(gl.uniform1f).toHaveBeenCalledWith('u_reveal', 0)
  })

  test('with reduced motion the image simply appears once it has loaded, with its description', async () => {
    mockMedia({ [REDUCE]: true })
    mockWebGL()
    const onRevealed = vi.fn()
    const { container } = render(<VeilLoader src="/picture.webp" alt="A red door" onRevealed={onRevealed} />)
    expect(await screen.findByRole('img', { name: 'A red door' })).toHaveAttribute('src', expect.stringContaining('/picture.webp'))
    expect(container.firstElementChild).toHaveAttribute('aria-busy', 'false')
    expect(container.firstElementChild).toHaveAttribute('data-phase', 'complete')
    expect(screen.queryByRole('status')).toBeNull()
    // The callback runs in an effect, which can land just after the picture is in the page.
    await vi.waitFor(() => expect(onRevealed).toHaveBeenCalledOnce())
  })

  test('with motion the image is handed to the shader to sweep in, rather than shown straight away', async () => {
    const gl = mockWebGL()
    const { container } = render(<VeilLoader src="/picture.webp" alt="A red door" />)
    await vi.waitFor(() => expect(container.firstElementChild).toHaveAttribute('data-phase', 'revealing'))
    await vi.waitFor(() => expect(gl.texImage2D).toHaveBeenCalled())
    expect(screen.queryByRole('img')).toBeNull()
  })

  test('an image that will not load leaves it waiting', async () => {
    mockMedia({ [REDUCE]: true })
    decode.mockImplementation(() => Promise.reject(new Error('broken')))
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { container } = render(<VeilLoader src="/missing.webp" />)
    await vi.waitFor(() => expect(decode).toHaveBeenCalled())
    await Promise.resolve()
    expect(container.firstElementChild).toHaveAttribute('data-phase', 'loading')
    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})
