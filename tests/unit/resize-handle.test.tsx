import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { demos } from '@/catalog/demos'
import { Playground } from '@/components/docs/Playground'
import { ResizeHandle } from '@/components/docs/ResizeHandle'
import { mockMedia } from '../helpers/match-media'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

demos.echo = () => <output data-testid="echo" />
const handle = () => screen.getByRole('separator', { name: 'Drag to resize preview' })
const drag = (from: number, to: number) => {
  fireEvent.pointerDown(handle(), { clientX: from, button: 0 })
  act(() => void window.dispatchEvent(new MouseEvent('pointermove', { clientX: to })))
}
const release = () => act(() => void window.dispatchEvent(new MouseEvent('pointerup')))

describe('ResizeHandle', () => {
  const setup = (bounds = { width: 600, max: 1000 }) => {
    const onResize = vi.fn()
    render(
      <div style={{ position: 'relative' }}>
        <ResizeHandle bounds={() => bounds} onResize={onResize} />
      </div>,
    )
    return onResize
  }

  test('dragging the edge changes the width pixel for pixel', () => {
    const onResize = setup()
    drag(500, 450)
    expect(onResize).toHaveBeenLastCalledWith(550, 1000)
    drag(500, 540)
    expect(onResize).toHaveBeenLastCalledWith(640, 1000)
    release()
  })

  test('the width stays between the narrowest preview and all the room there is', () => {
    const onResize = setup()
    drag(500, 0)
    expect(onResize).toHaveBeenLastCalledWith(320, 1000)
    drag(500, 5000)
    expect(onResize).toHaveBeenLastCalledWith(1000, 1000)
    release()
  })

  test('the pointer going up ends the drag', () => {
    const onResize = setup()
    drag(500, 450)
    release()
    onResize.mockClear()
    act(() => void window.dispatchEvent(new MouseEvent('pointermove', { clientX: 300 })))
    expect(onResize).not.toHaveBeenCalled()
    expect(document.documentElement).not.toHaveClass('resizing')
  })

  test('frames let the pointer through while dragging', () => {
    setup()
    fireEvent.pointerDown(handle(), { clientX: 500, button: 0 })
    expect(document.documentElement).toHaveClass('resizing')
    release()
    expect(document.documentElement).not.toHaveClass('resizing')
  })

  test('the arrow keys, Home and End work without a mouse, and Shift takes a bigger step', async () => {
    const onResize = setup()
    handle().focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(onResize).toHaveBeenLastCalledWith(584, 1000)
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}')
    expect(onResize).toHaveBeenLastCalledWith(664, 1000)
    await userEvent.keyboard('{Home}')
    expect(onResize).toHaveBeenLastCalledWith(320, 1000)
    await userEvent.keyboard('{End}')
    expect(onResize).toHaveBeenLastCalledWith(1000, 1000)
    expect(handle()).toHaveAttribute('aria-valuenow', '1000')
  })

  test('a room narrower than the narrowest preview is used whole', () => {
    const onResize = setup({ width: 280, max: 280 })
    drag(100, 40)
    expect(onResize).toHaveBeenLastCalledWith(280, 280)
    release()
  })
})

describe('in the playground', () => {
  beforeEach(() => {
    mockMedia({})
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000)
  })

  const playground = () => render(<Playground name="echo" componentName="Echo" controls={[]} props={[]} />)

  test('the live component can be dragged narrower, and becomes a frame in a card of that width', () => {
    playground()
    expect(document.querySelector('iframe')).toBeNull()
    drag(500, 400)
    release()
    const frame = document.querySelector('iframe')!
    expect(frame).toHaveAttribute('title', 'Resized preview')
    expect(screen.getByTestId('stage')).toHaveStyle({ width: '900px' })
    expect(screen.getByText('900px')).toBeInTheDocument()
    expect(screen.queryByTestId('echo')).toBeNull()
  })

  test('the room stays the same size, and dragging back to the full width restores the live component', async () => {
    playground()
    const room = () => screen.getByTestId('stage').parentElement!.className.match(/h-\[[^\]]+\]/)?.[0]
    const before = room()
    expect(before).toBeDefined()
    handle().focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByTestId('stage')).toHaveStyle({ width: '984px' })
    expect(room()).toBe(before)
    await userEvent.keyboard('{End}')
    expect(document.querySelector('iframe')).toBeNull()
    expect(screen.getByTestId('echo')).toBeInTheDocument()
  })

  test('the room behind a narrower card shows a dashed grid, and a width label sits beside the card', async () => {
    playground()
    expect(screen.queryByTestId('full-size')).toBeNull()
    handle().focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByTestId('full-size')).toBeInTheDocument()
    expect(screen.getByText('984px')).toBeInTheDocument()
  })

  test('the grip takes no room: the card fills the whole slot until it is narrowed', () => {
    playground()
    expect(screen.getByTestId('stage')).toHaveStyle({ width: '100%', maxWidth: '100%' })
    expect(handle().style.left).toBe('100%')
  })

  test('the card itself is plain, with no grid of its own', () => {
    playground()
    expect(screen.getByTestId('stage').className).toContain('bg-code')
    expect(screen.getByTestId('stage').className).not.toContain('linear-gradient')
  })
})
