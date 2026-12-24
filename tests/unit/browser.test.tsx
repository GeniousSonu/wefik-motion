import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Browser } from '@/components/docs/Browser'
import type { CardItem } from '@/components/docs/ComponentCard'
import { mockObserver } from '../helpers/observer'

const card = (name: string, category: CardItem['category'], tech: CardItem['tech'], tags: string[] = []): CardItem => ({ name, href: `/components/${name}`, title: name, description: '', category, tags, tech, defaults: {} })
const items = [...Array.from({ length: 8 }, (_, index) => card(`button-${index}`, 'buttons', ['CSS'])), card('ticker', 'text', ['WASP'], ['marquee'])]
const show = () => render(<Browser items={items} categories={['buttons', 'text']} />)
const shown = () => screen.getAllByRole('article').map((article) => within(article).getByRole('link').textContent)

beforeEach(() => {
  mockObserver()
  history.replaceState(null, '', '/components')
})

test('starts with the first six of each category and a way to the rest', () => {
  show()
  expect(shown()).toHaveLength(7)
  expect(screen.getByRole('link', { name: 'See all 8 in Buttons' })).toHaveAttribute('href', '/components/category/buttons')
})

test('search and filters work together, and live in the address', async () => {
  show()
  await userEvent.type(screen.getByRole('searchbox'), 'marquee')
  expect(shown()).toEqual(['ticker'])
  expect(screen.getByText('1 component of 9')).toHaveAttribute('role', 'status')
  await userEvent.click(screen.getByRole('button', { name: 'CSS' }))
  expect(location.search).toBe('?q=marquee&tech=CSS')
  expect(screen.getByText('Nothing matches that.')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(location.search).toBe('')
  expect(shown()).toHaveLength(7)
})

test('a shared address opens filtered, and the back button is followed', async () => {
  history.replaceState(null, '', '/components?category=text')
  show()
  expect(shown()).toEqual(['ticker'])
  expect(screen.getByRole('button', { name: 'Text' })).toHaveAttribute('aria-pressed', 'true')
  history.replaceState(null, '', '/components')
  act(() => void window.dispatchEvent(new PopStateEvent('popstate')))
  expect(shown()).toHaveLength(7)
})
