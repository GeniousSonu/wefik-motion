import { render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { AuroraBackground } from '@/components/ui/aurora-background'
import { mockMedia } from '../helpers/match-media'

const motion = (reduced = false) => mockMedia({ '(prefers-reduced-motion: reduce)': reduced })
const layer = () => document.querySelector('[aria-hidden="true"]') as HTMLElement

test('children sit above a decorative layer', () => {
  motion()
  render(<AuroraBackground><h1>Title</h1></AuroraBackground>)
  expect(screen.getByRole('heading')).toBeInTheDocument()
  expect(layer()).toHaveClass('-z-10', 'pointer-events-none')
  expect(layer().style.animationPlayState).toBe('running')
})

test('speed scales the duration', () => {
  motion()
  render(<AuroraBackground speed={2} />)
  expect(layer().style.animationDuration).toBe('9s')
})

test.each([
  ['speed 0', 0, false],
  ['reduced motion', 1, true],
])('%s pauses the animation', (_, speed, reduced) => {
  motion(reduced)
  render(<AuroraBackground speed={speed} />)
  expect(layer().style.animationPlayState).toBe('paused')
})

test('an empty colour list falls back to the defaults, on the server too', () => {
  motion()
  render(<AuroraBackground colors={[]} />)
  expect(layer().style.backgroundImage).toContain('rgb(163, 230, 53)')
  expect(renderToString(<AuroraBackground>Hi</AuroraBackground>)).toContain('Hi')
})
