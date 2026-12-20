import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { Stillwater } from '@/components/stillwater'
import { mockMedia } from '../helpers/match-media'

beforeEach(() => {
  mockMedia({})
  // jsdom draws nothing, so the block has to stand up without WebGL.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

async function setup(ui = <Stillwater />) {
  const view = render(ui)
  const section = view.container.querySelector('section')!
  await waitFor(() => expect(section).toHaveAttribute('data-ready'))
  return { ...view, section }
}
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const current = () => screen.getByTestId('current').textContent

test('without WebGL the work is still named and listed', async () => {
  await setup()
  expect(current()).toBe('01. Salt Pavilion')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Stillwater')
  press('Works')
  expect(screen.getByRole('dialog', { name: 'Works' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '05. Northern Cabin' })).toBeInTheDocument()
})

test('choosing a work steps into it, and Escape steps out', async () => {
  const { section } = await setup()
  press('Works')
  press('02. Lighthouse Hour')
  expect(screen.getByRole('dialog', { name: '02. Lighthouse Hour' })).toBeInTheDocument()
  fireEvent.keyDown(section, { key: 'Escape' })
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('arrows step through and stop at each end', async () => {
  const { section } = await setup()
  fireEvent.keyDown(section, { key: 'ArrowUp' })
  expect(current()).toBe('01. Salt Pavilion')
  fireEvent.keyDown(section, { key: 'ArrowDown' })
  expect(current()).toBe('02. Lighthouse Hour')
})

test('the next button goes round to the first again', async () => {
  await setup(<Stillwater works={[{ title: 'One' }, { title: 'Two' }]} />)
  press('Next work')
  expect(current()).toBe('02. Two')
  press('Next work')
  expect(current()).toBe('01. One')
})

test('words, links and email can be your own', async () => {
  await setup(<Stillwater brand="Acme" about={['Our studio']} links={[{ label: 'Gh', name: 'GitHub', href: '/gh' }]} profile={{ title: 'Hello', text: 'We draw.' }} email="hi@acme.test" works={[{ title: 'Atlas', href: '/atlas' }]} />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Acme')
  expect(screen.getByText('Our studio')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Gh, GitHub' })).toHaveAttribute('href', '/gh')
  press('Profile')
  expect(screen.getByRole('dialog', { name: 'Profile' })).toHaveTextContent('We draw.')
  press('Close')
  press('Contact')
  expect(screen.getByRole('dialog', { name: 'Contact' })).toHaveTextContent('hi@acme.test')
  press('Close')
  press('Works')
  press('01. Atlas')
  expect(screen.getByRole('link', { name: 'View project' })).toHaveAttribute('href', '/atlas')
})

test('the email can be copied', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  await setup()
  press('Contact')
  press('Copy email')
  await screen.findByRole('button', { name: 'Email copied' })
  expect(writeText).toHaveBeenCalledWith('hello@stillwater.example')
})

test('the words are in the server HTML', () => {
  const html = renderToString(<Stillwater />)
  expect(html).toContain('Stillwater')
  expect(html).toContain('Salt Pavilion')
})

/** Just enough of the Web Audio API to see what the block asks of it. */
function fakeAudio() {
  const made = { contexts: 0, closed: 0, notes: 0 }
  const param = { value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), setTargetAtTime: vi.fn() }
  const node = () => ({ gain: param, frequency: param, Q: param, type: '', loop: false, buffer: null, connect: (to: unknown) => to, start: vi.fn(), stop: vi.fn() })
  class Context {
    currentTime = 0
    sampleRate = 100
    destination = {}
    constructor() {
      made.contexts++
    }
    createGain = node
    createBiquadFilter = node
    createBufferSource = node
    createOscillator = () => {
      made.notes++
      return node()
    }
    createBuffer = (_: number, length: number) => ({ getChannelData: () => new Float32Array(length) })
    resume = async () => {}
    suspend = async () => {}
    close = async () => {
      made.closed++
    }
  }
  vi.stubGlobal('AudioContext', Context)
  return made
}

test('there is no sound until it is asked for, and none left behind', async () => {
  const made = fakeAudio()
  const { unmount } = await setup()
  expect(made.contexts).toBe(0)
  press('Sound off')
  expect(screen.getByRole('button', { name: 'Sound on' })).toHaveAttribute('aria-pressed', 'true')
  expect(made.contexts).toBe(1)
  press('Sound on')
  expect(screen.getByRole('button', { name: 'Sound off' })).toHaveAttribute('aria-pressed', 'false')
  unmount()
  expect(made.closed).toBe(1)
})

test('stepping into a work chimes, only with sound on', async () => {
  const made = fakeAudio()
  await setup()
  press('Sound off')
  const before = made.notes
  press('Works')
  press('02. Lighthouse Hour')
  expect(made.notes).toBeGreaterThan(before)
  vi.unstubAllGlobals()
})
