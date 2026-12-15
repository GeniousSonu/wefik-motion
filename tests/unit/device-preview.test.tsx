import { act, render, screen, within } from '@testing-library/react'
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

beforeEach(() => mockMedia({}))

test('the settings live in their own panel beside the page, not inside the preview', () => {
  playground()
  const panel = within(screen.getByRole('complementary', { name: 'Customize' }))
  expect(panel.getByRole('form', { name: 'Controls' })).toBeInTheDocument()
  expect(panel.getByRole('group', { name: 'Preview background' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Echo' })).toBeInTheDocument()
  expect(screen.getByText('the rest')).toBeInTheDocument()
})

test.each([
  ['Phone', '390'],
  ['Tablet', '768'],
])('%s view shows the component in a frame %s pixels wide', async (device, width) => {
  playground()
  expect(screen.getByRole('button', { name: 'Desktop' })).toHaveAttribute('aria-pressed', 'true')
  expect(frame()).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: device }))
  expect(frame()).toHaveAttribute('src', '/preview/echo')
  expect(frame()).toHaveAttribute('width', width)
  expect(screen.queryByTestId('echo')).toBeNull()
})

test('the frame receives the settings when ready and when they change', async () => {
  playground()
  await userEvent.click(screen.getByRole('button', { name: 'Phone' }))
  const child = frame()!.contentWindow!
  const post = vi.spyOn(child, 'postMessage')
  act(() => {
    window.dispatchEvent(new MessageEvent('message', { data: { type: 'wefik:ready' }, origin: location.origin, source: child }))
  })
  expect(post).toHaveBeenLastCalledWith({ type: 'wefik:preview', values: { children: 'Hi', on: true }, background: 'grid', theme: null }, location.origin)
  await userEvent.click(screen.getByRole('checkbox', { name: 'On' }))
  expect(post).toHaveBeenLastCalledWith({ type: 'wefik:preview', values: { children: 'Hi', on: false }, background: 'grid', theme: null }, location.origin)
})

test('the preview opens in a new tab with the current settings, and in full screen', async () => {
  playground()
  await userEvent.click(screen.getByRole('checkbox', { name: 'On' }))
  const link = screen.getByRole('link', { name: 'Open preview in a new tab' })
  expect(link).toHaveAttribute('target', '_blank')
  const [path, hash] = link.getAttribute('href')!.split('#')
  expect(path).toBe('/preview/echo')
  expect(JSON.parse(decodeURIComponent(hash))).toEqual({ values: { children: 'Hi', on: false }, background: 'grid', theme: null })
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
      window.dispatchEvent(new MessageEvent('message', { data: { type: 'wefik:preview', values: { on: false }, background: 'light', theme: 'dark' }, origin, source: window.parent }))
    })
  send('https://elsewhere.test')
  expect(echo()).toEqual({ children: 'Hi', on: true })
  send(location.origin)
  expect(echo()).toEqual({ children: 'Hi', on: false })
  expect(screen.getByTestId('preview-screen')).toHaveAttribute('data-background', 'light')
  // Its theme is set apart from the background.
  expect(screen.getByTestId('theme-scope').className).toMatch(/(^|\s)dark(\s|$)/)
  expect(screen.getByTestId('preview-screen').className).not.toMatch(/(^|\s)dark(\s|$)/)
})

test('the preview theme travels to the frame and to a new tab', async () => {
  playground()
  await userEvent.click(screen.getByRole('button', { name: 'Phone' }))
  const child = frame()!.contentWindow!
  const post = vi.spyOn(child, 'postMessage')
  await userEvent.click(screen.getByRole('button', { name: 'Switch preview to dark theme' }))
  expect(post).toHaveBeenLastCalledWith(expect.objectContaining({ theme: 'dark' }), location.origin)
  const hash = screen.getByRole('link', { name: 'Open preview in a new tab' }).getAttribute('href')!.split('#')[1]
  expect(JSON.parse(decodeURIComponent(hash)).theme).toBe('dark')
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

