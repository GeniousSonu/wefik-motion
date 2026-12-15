import { act, renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { mockMedia } from '../helpers/match-media'

const REDUCE = '(prefers-reduced-motion: reduce)'
const FINE = '(hover: hover) and (pointer: fine)'

test('motion is safe when the user has no reduced-motion preference', () => {
  mockMedia({ [REDUCE]: false })
  expect(renderHook(useMotionSafe).result.current).toBe(true)
})

test('motion is unsafe when the user prefers reduced motion', () => {
  mockMedia({ [REDUCE]: true })
  expect(renderHook(useMotionSafe).result.current).toBe(false)
})

test('reacts to a preference change without remount and cleans up', () => {
  const media = mockMedia({ [REDUCE]: false })
  const { result, unmount } = renderHook(useMotionSafe)
  act(() => media.set(REDUCE, true))
  expect(result.current).toBe(false)
  unmount()
  expect(media.listenerCount(REDUCE)).toBe(0)
})

test('server snapshot is false for both hooks', () => {
  const Probe = () => (
    <>
      {String(useMotionSafe())},{String(useFinePointer())}
    </>
  )
  expect(renderToString(<Probe />).replaceAll('<!-- -->', '')).toBe('false,false')
})

test('fine pointer follows the hover and pointer query', () => {
  mockMedia({ [FINE]: true })
  expect(renderHook(useFinePointer).result.current).toBe(true)
})
