import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { demos } from '@/catalog/demos'
import type { Control } from '@/catalog/types'
import { Playground } from '@/components/docs/Playground'
import { PreviewScreen } from '@/components/docs/PreviewScreen'
import { Sidebar } from '@/components/docs/Sidebar'
import { pickValues } from '@/lib/preview-config'
import { mockMedia } from '../helpers/match-media'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

const controls: Control[] = [
  { type: 'text', prop: 'children', label: 'Label', default: 'Hi' },
  { type: 'boolean', prop: 'on', label: 'On', default: true },
]
demos.echo = (props) => <output data-testid="echo">{JSON.stringify(props)}</output>
const echo = () => JSON.parse(screen.getByTestId('echo').textContent!)
const playground = () => render(<Playground name="echo" componentName="Echo" controls={controls} props={[]} header={<h1>Echo</h1>}><p>the rest</p></Playground>)
const frame = () => document.querySelector('iframe')
/** Narrows the live component a little with the keyboard, which turns it into a frame. */
const narrow = async () => {
  screen.getByRole('separator', { name: 'Drag to resize preview' }).focus()
  await userEvent.keyboard('{ArrowLeft}')
}

beforeEach(() => {
  mockMedia({})
  // jsdom has no layout: say the stage has room for 1000 pixels.
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000)
})

test('the settings live in their own panel beside the page, not inside the preview', () => {
  playground()
  const panel = within(screen.getByRole('complementary', { name: 'Customize' }))
  expect(panel.getByRole('form', { name: 'Controls' })).toBeInTheDocument()
  expect(panel.queryByRole('group', { name: 'Preview background' })).toBeNull()
  expect(screen.getByRole('heading', { name: 'Echo' })).toBeInTheDocument()
  expect(screen.getByText('the rest')).toBeInTheDocument()
})

test('the preview is the live component until its edge is dragged, and there are no device buttons', async () => {
  playground()
  expect(frame()).toBeNull()
  expect(screen.getByTestId('echo')).toBeInTheDocument()
  for (const name of ['Desktop', 'Tablet', 'Phone']) expect(screen.queryByRole('button', { name })).toBeNull()
  await narrow()
  expect(frame()).toHaveAttribute('src', '/preview/echo')
  expect(frame()).toHaveAttribute('title', 'Resized preview')
  expect(screen.getByTestId('stage')).toHaveStyle({ width: '984px' })
  expect(screen.queryByTestId('echo')).toBeNull()
})

test('the room for the preview keeps its size however narrow the card is dragged', async () => {
  playground()
  const size = () => screen.getByTestId('stage').parentElement!.className.match(/h-\[[^\]]+\]/)?.[0]
  const before = size()
  expect(before).toBeDefined()
  await narrow()
  expect(size()).toBe(before)
  await userEvent.keyboard('{Home}')
  expect(screen.getByTestId('stage')).toHaveStyle({ width: '320px' })
  expect(size()).toBe(before)
})

test('dragging back out to the full width returns to the live component', async () => {
  playground()
  await narrow()
  await userEvent.keyboard('{End}')
  expect(frame()).toBeNull()
  expect(screen.getByTestId('echo')).toBeInTheDocument()
})

test('the frame receives the settings when ready and when they change', async () => {
  playground()
  await narrow()
  const child = frame()!.contentWindow!
  const post = vi.spyOn(child, 'postMessage')
  act(() => {
    window.dispatchEvent(new MessageEvent('message', { data: { type: 'wefik:ready' }, origin: location.origin, source: child }))
  })
  expect(post).toHaveBeenLastCalledWith({ type: 'wefik:preview', values: { children: 'Hi', on: true } }, location.origin)
  await userEvent.click(screen.getByRole('checkbox', { name: 'On' }))
  expect(post).toHaveBeenLastCalledWith({ type: 'wefik:preview', values: { children: 'Hi', on: false } }, location.origin)
})

test('the preview opens in a new tab with the current settings, and in full screen', async () => {
  playground()
  await userEvent.click(screen.getByRole('checkbox', { name: 'On' }))
  const link = screen.getByRole('link', { name: 'Open preview in a new tab' })
  expect(link).toHaveAttribute('target', '_blank')
  const [path, hash] = link.getAttribute('href')!.split('#')
  expect(path).toBe('/preview/echo')
  expect(JSON.parse(decodeURIComponent(hash))).toEqual({ values: { children: 'Hi', on: false } })
  const full = vi.fn()
  screen.getByTestId('stage').requestFullscreen = full
  await userEvent.click(screen.getByRole('button', { name: 'Full screen' }))
  expect(full).toHaveBeenCalled()
})

test('only declared settings of the right type are accepted', () => {
  expect(pickValues(controls, { children: 5, on: false, onClick: 'x' })).toEqual({ children: 'Hi', on: false })
  expect(pickValues(controls, null)).toEqual({ children: 'Hi', on: true })
})

test('the standalone preview follows its parent and nobody else', () => {
  render(<PreviewScreen name="echo" controls={controls} />)
  expect(echo()).toEqual({ children: 'Hi', on: true })
  const send = (origin: string) =>
    act(() => {
      window.dispatchEvent(new MessageEvent('message', { data: { type: 'wefik:preview', values: { on: false } }, origin, source: window.parent }))
    })
  send('https://elsewhere.test')
  expect(echo()).toEqual({ children: 'Hi', on: true })
  send(location.origin)
  expect(echo()).toEqual({ children: 'Hi', on: false })
})

test('a resized preview follows the site theme as it changes', async () => {
  playground()
  await narrow()
  // jsdom never loads the frame's page, so give it a document to watch.
  const page = document.implementation.createHTMLDocument('')
  Object.defineProperty(frame()!, 'contentDocument', { value: page })
  const child = () => page.documentElement
  act(() => void document.documentElement.classList.add('dark'))
  await waitFor(() => expect(child().classList.contains('dark')).toBe(true))
  act(() => void document.documentElement.classList.remove('dark'))
  await waitFor(() => expect(child().classList.contains('dark')).toBe(false))
})

test('the standalone preview reads settings from its address', async () => {
  location.hash = encodeURIComponent(JSON.stringify({ values: { children: 'Yo' } }))
  render(<PreviewScreen name="echo" controls={controls} />)
  await act(async () => {})
  expect(echo()).toEqual({ children: 'Yo', on: true })
  location.hash = ''
})

test('the sidebar scrolls without showing a scrollbar', () => {
  render(<Sidebar groups={[]} />)
  expect(screen.getByRole('complementary')).toHaveClass('no-scrollbar', 'overflow-y-auto')
})

