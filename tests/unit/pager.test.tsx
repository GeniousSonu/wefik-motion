import { render, screen, within } from '@testing-library/react'
import { catalog } from '@/catalog/index'
import { Pager } from '@/components/docs/Pager'

const buttons = catalog.filter((item) => item.category === 'buttons')

test('steps to the neighbours in the same category', () => {
  render(<Pager name={buttons[1].name} compact />)
  const nav = within(screen.getByRole('navigation', { name: 'Step through components' }))
  expect(nav.getByRole('link', { name: `Previous: ${buttons[0].title}` })).toHaveAttribute('href', `/components/${buttons[0].name}`)
  expect(nav.getByRole('link', { name: `Next: ${buttons[2].title}` })).toHaveAttribute('href', `/components/${buttons[2].name}`)
})

test('the ends of a category have one link only', () => {
  render(<Pager name={buttons[0].name} />)
  expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([`Next${buttons[1].title}`])
})

test('a category of one has no pager', () => {
  const only = catalog.find((item) => catalog.filter((other) => other.category === item.category).length === 1)!
  const { container } = render(<Pager name={only.name} />)
  expect(container).toBeEmptyDOMElement()
})
