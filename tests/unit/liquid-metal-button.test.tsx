import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button'
import { mockMedia } from '../helpers/match-media'
import { mockRaf } from '../helpers/raf'
import { mockWebGL } from '../helpers/webgl'

const tick = () => act(async () => {})
const REDUCE = '(prefers-reduced-motion: reduce)'
const canvas = () => document.querySelector('canvas')!

test('without WebGL it keeps a gradient and stays clickable', async () => {
  mockMedia({})
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  const onClick = vi.fn()
  render(<LiquidMetalButton onClick={onClick}>Go</LiquidMetalButton>)
  await tick()
  await userEvent.click(screen.getByRole('button', { name: 'Go' }))
  expect(onClick).toHaveBeenCalled()
  expect(screen.getByRole('button').style.backgroundImage).toContain('linear-gradient')
  expect(canvas()).toHaveClass('hidden')
})

test('the canvas is decorative and the label has its own backing', async () => {
  mockMedia({})
  mockWebGL()
  render(<LiquidMetalButton>Go</LiquidMetalButton>)
  await tick()
  expect(canvas()).toHaveAttribute('aria-hidden', 'true')
  expect(screen.getByText('Go')).toHaveClass('bg-black/55')
})

test('reduced motion draws a still frame and runs no loop', async () => {
  mockMedia({ [REDUCE]: true })
  const raf = mockRaf()
  const gl = mockWebGL()
  render(<LiquidMetalButton>Go</LiquidMetalButton>)
  await tick()
  expect(gl.drawArrays).toHaveBeenCalled()
  expect(raf.pending()).toBe(0)
})

test('unmount leaves no frame running', async () => {
  mockMedia({})
  const raf = mockRaf()
  mockWebGL()
  const { unmount } = render(<LiquidMetalButton>Go</LiquidMetalButton>)
  await tick()
  unmount()
  await tick()
  expect(raf.pending()).toBe(0)
})

test('server renders a readable button', () => {
  expect(renderToString(<LiquidMetalButton>Go</LiquidMetalButton>)).toContain('>Go<')
})
