import { fireEvent, render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import userEvent from '@testing-library/user-event'
import { demos } from '@/catalog/demos'
import type { Control, PropDoc } from '@/catalog/types'
import { Playground } from '@/components/docs/Playground'
import { toJsx } from '@/lib/to-jsx'

const controls: Control[] = [
  { type: 'text', prop: 'children', label: 'Label', default: 'Hi' },
  { type: 'range', prop: 'strength', label: 'Strength', min: 0, max: 1, step: 0.05, default: 0.35 },
  { type: 'boolean', prop: 'glare', label: 'Glare', default: true },
  { type: 'color', prop: 'tint', label: 'Tint', default: '#ffffff' },
  { type: 'select', prop: 'variant', label: 'Variant', options: ['a', 'b'], default: 'a' },
]
const defaults = { children: 'Hi', strength: 0.35, glare: true, tint: '#ffffff', variant: 'a' }

const doc = (name: string, value?: string): PropDoc => ({ name, type: '', default: value, description: '' })
// `children` has no component default: the playground's 'Hi' is only demo content.
const props = [doc('children'), doc('strength', '0.35'), doc('glare', 'true'), doc('tint', "'#ffffff'"), doc('variant', "'a'")]
const jsx = (name: string, values: Record<string, unknown>) => toJsx(name, controls, values, props)

describe('toJsx', () => {
  test('omits component defaults but keeps demo content the component needs', () => {
    expect(jsx('MagneticButton', defaults)).toBe('<MagneticButton>Hi</MagneticButton>')
  })
  test('writes changed numbers, false booleans and strings', () => {
    expect(jsx('X', { ...defaults, strength: 0.6 })).toBe('<X strength={0.6}>Hi</X>')
    expect(jsx('X', { ...defaults, glare: false })).toBe('<X glare={false}>Hi</X>')
    expect(jsx('X', { ...defaults, variant: 'b' })).toBe('<X variant="b">Hi</X>')
    expect(jsx('X', { ...defaults, children: 'Go' })).toBe('<X>Go</X>')
  })
  test('escapes text that would break JSX', () => {
    expect(jsx('X', { ...defaults, tint: 'a"b' })).toBe('<X tint={"a\\"b"}>Hi</X>')
    expect(jsx('X', { ...defaults, children: '<b>{x}' })).toBe('<X>{"<b>{x}"}</X>')
  })
})

demos.probe = (props) => <output data-testid="probe">{JSON.stringify(props)}</output>
demos.boom = (props) => {
  if (Number(props.strength) > 0.5) throw new Error('boom')
  return <p>fine</p>
}

const probe = () => JSON.parse(screen.getByTestId('probe').textContent!)
const slide = (value: string) => fireEvent.change(screen.getByRole('slider', { name: /strength/i }), { target: { value } })

test('controls drive the preview and Reset restores defaults', async () => {
  render(<Playground name="probe" componentName="Probe" controls={controls} props={props} />)
  expect(probe()).toEqual(defaults)
  slide('0.8')
  await userEvent.click(screen.getByRole('checkbox', { name: 'Glare' }))
  await userEvent.click(screen.getByRole('button', { name: /^variant/i }))
  await userEvent.click(screen.getByRole('option', { name: 'b' }))
  expect(probe()).toMatchObject({ strength: 0.8, glare: false, variant: 'b' })
  await userEvent.click(screen.getByRole('button', { name: 'Reset' }))
  expect(probe()).toEqual(defaults)
})

test('copies the current configuration', async () => {
  const user = userEvent.setup()
  render(<Playground name="probe" componentName="Probe" controls={controls} props={props} />)
  slide('0.8')
  await user.click(screen.getByRole('button', { name: 'Copy configuration' }))
  expect(await navigator.clipboard.readText()).toBe('<Probe strength={0.8}>Hi</Probe>')
})

test('the share link copies this preview with its current settings', async () => {
  const user = userEvent.setup()
  render(<Playground name="probe" componentName="Probe" controls={controls} props={props} />)
  await user.click(screen.getByRole('button', { name: 'Copy share link' }))
  const link = await navigator.clipboard.readText()
  expect(link).toMatch(new RegExp(`^${location.origin}/preview/probe#`))
  expect(JSON.parse(decodeURIComponent(link.split('#')[1]))).toHaveProperty('values')
})

test('there is no background or theme choice for the preview: it follows the site', () => {
  render(<Playground name="probe" componentName="Probe" controls={controls} props={props} />)
  expect(screen.queryByText('Background')).toBeNull()
  expect(screen.queryByRole('group', { name: 'Preview background' })).toBeNull()
  expect(screen.queryByRole('button', { name: /Switch preview to/ })).toBeNull()
  expect(screen.queryByTestId('theme-scope')).toBeNull()
})

test('a crashing preview shows a message and recovers', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  render(<Playground name="boom" componentName="Boom" controls={controls} props={props} />)
  slide('0.9')
  expect(screen.getByRole('alert')).toHaveTextContent('preview')
  slide('0.2')
  expect(screen.getByText('fine')).toBeInTheDocument()
})

test('required props without a control still appear in the snippet', () => {
  expect(toJsx('X', [], {}, [], { attributes: 'items={items}' })).toBe('<X items={items} />')
  expect(toJsx('X', [], {}, [], { children: '<h3>Title</h3>' })).toBe('<X><h3>Title</h3></X>')
})

let mounts = 0
demos.counter = function Counter(props) {
  useEffect(() => {
    mounts++
  }, [])
  return <output data-testid="counter">{String(props.children)}</output>
}

test('Replay starts the preview over, keeping the settings', async () => {
  mounts = 0
  render(<Playground name="counter" componentName="Counter" controls={controls} props={props} />)
  expect(mounts).toBe(1)
  await userEvent.clear(screen.getByRole('textbox', { name: 'Label' }))
  await userEvent.type(screen.getByRole('textbox', { name: 'Label' }), 'Go')
  const before = screen.getByTestId('counter')
  await userEvent.click(screen.getByRole('button', { name: 'Replay animation' }))
  expect(mounts).toBe(2)
  expect(screen.getByTestId('counter')).not.toBe(before)
  expect(screen.getByTestId('counter')).toHaveTextContent('Go')
})

test('Replay reloads a resized frame too', async () => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000)
  render(<Playground name="counter" componentName="Counter" controls={controls} props={props} />)
  screen.getByRole('separator', { name: 'Drag to resize preview' }).focus()
  await userEvent.keyboard('{ArrowLeft}')
  const before = screen.getByTitle('Resized preview')
  await userEvent.click(screen.getByRole('button', { name: 'Replay animation' }))
  expect(screen.getByTitle('Resized preview')).not.toBe(before)
})

test('Replay also recovers a preview that crashed', async () => {
  render(<Playground name="boom" componentName="Boom" controls={controls} props={props} />)
  slide('0.8')
  expect(await screen.findByText(/could not draw|went wrong|crashed|error/i)).toBeInTheDocument()
  slide('0.2')
  await userEvent.click(screen.getByRole('button', { name: 'Replay animation' }))
  expect(await screen.findByText('fine')).toBeInTheDocument()
})

test('a scroll-driven component gets a stage that scrolls like a page', () => {
  const { rerender } = render(<Playground name="probe" componentName="Probe" controls={controls} props={props} />)
  expect(screen.getByTestId('stage').className).not.toContain('overflow-y-auto')
  rerender(<Playground name="probe" componentName="Probe" controls={controls} props={props} scrolls />)
  expect(screen.getByTestId('stage').className).toContain('overflow-y-auto')
})

