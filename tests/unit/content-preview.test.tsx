import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { demos } from '@/catalog/demos'
import { ContentPreview } from '@/components/docs/ContentPreview'
import { Playground } from '@/components/docs/Playground'

demos.backdrop = (props) => <output data-testid="backdrop">{JSON.stringify(props)}</output>

describe('ContentPreview', () => {
  test('the desktop view puts the background behind a page in a browser window', () => {
    render(
      <ContentPreview device="desktop">
        <p>background</p>
      </ContentPreview>,
    )
    expect(screen.getByTestId('browser-frame')).toBeInTheDocument()
    expect(screen.getByText('background')).toBeInTheDocument()
    // The sample page is decoration: it stays out of the tab order and the accessibility tree.
    expect(screen.queryByRole('heading')).toBeNull()
  })

  test('the phone view puts it on a phone', () => {
    render(
      <ContentPreview device="phone">
        <p>background</p>
      </ContentPreview>,
    )
    expect(screen.getByTestId('phone-frame')).toBeInTheDocument()
    expect(screen.queryByTestId('browser-frame')).toBeNull()
  })
})

describe('Playground with a content preview', () => {
  const render_ = (contentPreview: boolean) =>
    render(<Playground name="backdrop" componentName="Backdrop" controls={[]} props={[]} contentPreview={contentPreview} />)

  test('a background can be shown on its own, in a browser window or on a phone', async () => {
    render_(true)
    expect(screen.getByRole('group', { name: 'Preview with content' })).toBeInTheDocument()
    expect(screen.getByTestId('backdrop').textContent).toBe('{}')
    await userEvent.click(screen.getByRole('button', { name: 'Desktop' }))
    expect(screen.getByTestId('browser-frame')).toBeInTheDocument()
    // The demo is told to leave out its own text, because the sample page brings its own.
    expect(JSON.parse(screen.getByTestId('backdrop').textContent!)).toEqual({ bare: true })
    await userEvent.click(screen.getByRole('button', { name: 'Phone' }))
    expect(screen.getByTestId('phone-frame')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Background' }))
    expect(screen.queryByTestId('phone-frame')).toBeNull()
    expect(screen.getByTestId('backdrop').textContent).toBe('{}')
  })

  test('other components have no such views', () => {
    render_(false)
    expect(screen.queryByRole('group', { name: 'Preview with content' })).toBeNull()
  })
})

describe('Playground presets', () => {
  const controls = [
    { type: 'range' as const, prop: 'spread', label: 'Spread', min: 0, max: 2, step: 0.1, default: 1 },
    { type: 'color' as const, prop: 'tint', label: 'Tint', default: '#ff0000' },
  ]
  const presets = [
    { name: 'Ember', values: {} },
    { name: 'Wide', values: { spread: 1.8, tint: '#00ff00' } },
  ]
  const show = () => render(<Playground name="backdrop" componentName="Backdrop" controls={controls} props={[]} presets={presets} />)

  test('a preset sets its values and the rest return to the defaults', async () => {
    show()
    expect(screen.getByRole('button', { name: /Preset/ })).toHaveTextContent('Ember')
    await userEvent.click(screen.getByRole('button', { name: /Preset/ }))
    await userEvent.click(screen.getByRole('option', { name: 'Wide' }))
    expect(JSON.parse(screen.getByTestId('backdrop').textContent!)).toEqual({ spread: 1.8, tint: '#00ff00' })
    expect(screen.getByRole('button', { name: /Preset/ })).toHaveTextContent('Wide')
    await userEvent.click(screen.getByRole('button', { name: /Preset/ }))
    await userEvent.click(screen.getByRole('option', { name: 'Ember' }))
    expect(JSON.parse(screen.getByTestId('backdrop').textContent!)).toEqual({ spread: 1, tint: '#ff0000' })
  })

  test('there is no list when a component has no presets', () => {
    render(<Playground name="backdrop" componentName="Backdrop" controls={controls} props={[]} />)
    expect(screen.queryByRole('button', { name: /Preset/ })).toBeNull()
  })
})
