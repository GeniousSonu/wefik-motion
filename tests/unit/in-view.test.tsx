import { readdirSync, readFileSync } from 'node:fs'
import { render, waitFor } from '@testing-library/react'
import { Later } from '@/components/wasp/scenes/Later'
import { mockMedia } from '../helpers/match-media'

// A busy page hears of several changes at once, oldest first. Only the last one says how things are now.
test('a scene wakes when "out of view" and "in view" are told together', async () => {
  mockMedia({})
  let tell: (entries: { isIntersecting: boolean }[]) => void = () => {}
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: typeof tell) {
        tell = callback
      }
      observe() {}
      disconnect() {}
    },
  )
  const { container } = render(
    <Later scene="ending">
      <button data-rewind>Rewind</button>
    </Later>,
  )
  tell([{ isIntersecting: false }, { isIntersecting: true }])
  await waitFor(() => expect(container.querySelector('section')).toHaveAttribute('data-ready'))
})

test('nothing judges by the first of several changes, or by any of them', () => {
  const files = ['registry', 'src'].flatMap((folder) => readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((file) => /\.tsx?$/.test(file)).map((file) => `${folder}/${file}`))
  const wrong = files.filter((file) => /new IntersectionObserver\(\s*\(\[|(?:visible|inView|seen) = \w+\.some\(/.test(readFileSync(file, 'utf8')))
  expect(wrong).toEqual([])
})
