import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { PushButton } from '@/components/ui/push-button'

const button = () => screen.getByRole('button', { name: 'Go' })
const pressed = () => button().getAttribute('data-pressed')

test.each([
  ['pointer', () => fireEvent.pointerDown(button()), () => fireEvent.pointerUp(button())],
  ['cancelled pointer', () => fireEvent.pointerDown(button()), () => fireEvent.pointerCancel(button())],
  ['pointer leaving', () => fireEvent.pointerDown(button()), () => fireEvent.pointerLeave(button())],
  ['Space', () => fireEvent.keyDown(button(), { key: ' ' }), () => fireEvent.keyUp(button(), { key: ' ' })],
  ['Enter', () => fireEvent.keyDown(button(), { key: 'Enter' }), () => fireEvent.keyUp(button(), { key: 'Enter' })],
  ['focus loss', () => fireEvent.keyDown(button(), { key: ' ' }), () => fireEvent.blur(button())],
])('%s presses and releases', (_, down, up) => {
  render(<PushButton>Go</PushButton>)
  down()
  expect(pressed()).toBe('true')
  up()
  expect(pressed()).toBe('false')
})

test('a disabled button never presses', () => {
  render(<PushButton disabled>Go</PushButton>)
  fireEvent.pointerDown(button())
  fireEvent.keyDown(button(), { key: ' ' })
  expect(pressed()).toBe('false')
})

test('keeps the handlers you pass', () => {
  const onPointerDown = vi.fn()
  render(<PushButton onPointerDown={onPointerDown}>Go</PushButton>)
  fireEvent.pointerDown(button())
  expect(onPointerDown).toHaveBeenCalled()
})

test('depth sets the edge height, and reduced motion drops the transition', () => {
  render(<PushButton depth={10}>Go</PushButton>)
  expect(button().style.boxShadow).toContain('0 10px 0')
  expect(button()).toHaveClass('motion-reduce:transition-none')
})

test('server renders a readable button', () => {
  expect(renderToString(<PushButton>Go</PushButton>)).toContain('>Go</button>')
})
