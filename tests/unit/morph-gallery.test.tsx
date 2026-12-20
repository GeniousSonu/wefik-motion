import { fireEvent, render, screen } from '@testing-library/react'
import { MorphGallery } from '@/components/ui/morph-gallery'
import { navigation } from '@/catalog/navigation'
import { mockMedia } from '../helpers/match-media'
import { mockWebGL } from '../helpers/webgl'

const REDUCE = '(prefers-reduced-motion: reduce)'
const items = [
  { src: '/one.webp', alt: 'A red door' },
  { src: '/two.webp', alt: 'A blue sea' },
  { src: '/three.webp', alt: 'A green hill' },
]
const decode = vi.fn(() => Promise.resolve())

beforeEach(() => {
  mockMedia({ [REDUCE]: false })
  decode.mockImplementation(() => Promise.resolve())
  HTMLImageElement.prototype.decode = decode
})
afterEach(() => vi.restoreAllMocks())

const picture = () => screen.getAllByRole('img').find((node) => node.getAttribute('alt'))!

describe('MorphGallery', () => {
  test('is a labelled carousel showing the current picture, and says which one it is', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    render(<MorphGallery items={items} label="Holiday" />)
    expect(screen.getByRole('region', { name: 'Holiday' })).toHaveAttribute('aria-roledescription', 'carousel')
    expect(picture()).toHaveAttribute('alt', 'A red door')
    expect(screen.getByText('Image 1 of 3: A red door')).toBeInTheDocument()
  })

  test('the arrows, the thumbnails and the arrow keys move it, and it loops round', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const onChange = vi.fn()
    render(<MorphGallery items={items} onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'Next image' }))
    expect(picture()).toHaveAttribute('alt', 'A blue sea')
    fireEvent.click(screen.getByRole('button', { name: 'Show image 3: A green hill' }))
    expect(screen.getByRole('button', { name: 'Show image 3: A green hill' })).toHaveAttribute('aria-current', 'true')
    fireEvent.keyDown(screen.getByRole('region'), { key: 'ArrowRight' })
    expect(picture()).toHaveAttribute('alt', 'A red door')
    fireEvent.keyDown(screen.getByRole('region'), { key: 'ArrowLeft' })
    expect(picture()).toHaveAttribute('alt', 'A green hill')
    expect(onChange.mock.calls.map(([index]) => index)).toEqual([1, 2, 0, 2])
  })

  test('without loop the arrows stop at either end', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    render(<MorphGallery items={items} loop={false} />)
    expect(screen.getByRole('button', { name: 'Previous image' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Show image 3: A green hill' }))
    expect(screen.getByRole('button', { name: 'Next image' })).toBeDisabled()
  })

  test('with WebGL it loads every picture into the GPU, draws them on a hidden canvas, and only animates while changing', async () => {
    const gl = mockWebGL()
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1)
    const { container } = render(<MorphGallery items={items} />)
    await vi.waitFor(() => expect(container.querySelector('section')).toHaveAttribute('data-ready'))
    expect(gl.texImage2D).toHaveBeenCalledTimes(3)
    expect(gl.drawArrays).toHaveBeenCalled()
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true')
    expect(raf).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Next image' }))
    expect(raf).toHaveBeenCalledOnce()
  })

  test('with reduced motion the picture changes at once, with no animation', async () => {
    mockMedia({ [REDUCE]: true })
    const gl = mockWebGL()
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1)
    const { container } = render(<MorphGallery items={items} />)
    await vi.waitFor(() => expect(container.querySelector('section')).toHaveAttribute('data-ready'))
    gl.uniform1f.mockClear()
    fireEvent.click(screen.getByRole('button', { name: 'Next image' }))
    expect(raf).not.toHaveBeenCalled()
    expect(gl.uniform1f).toHaveBeenCalledWith('u_progress', 1)
  })

  test('sits in its own Image Gallery group in the sidebar', () => {
    const group = navigation.find((entry) => entry.id === 'galleries')
    expect(group?.label).toBe('Image Gallery')
    expect(group?.items.map((item) => item.href)).toContain('/components/morph-gallery')
  })
})
