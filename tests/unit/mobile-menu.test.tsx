import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { navigation } from '@/catalog/navigation'
import { Header } from '@/components/docs/Header'
import { Sidebar } from '@/components/docs/Sidebar'

let path = '/components/glass-dock'
vi.mock('next/navigation', () => ({ usePathname: () => path, useRouter: () => ({ push: vi.fn() }) }))

beforeEach(() => {
  path = '/components/glass-dock'
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
})

const open = async (button: string, dialog: string) => {
  await userEvent.click(screen.getByRole('button', { name: button }))
  return within(screen.getByRole('dialog', { name: dialog }))
}

test('the header menu holds the navigation links and nothing else', async () => {
  render(<Header github={{ url: 'https://github.com/owner/name', stars: null }} />)
  const menu = await open('Open menu', 'Menu')
  expect(menu.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
    '/components',
    '/backgrounds',
    '/docs/installation',
    '/docs/changelog',
    'https://github.com/owner/name',
  ])
  expect(menu.getByRole('link', { name: 'Components' })).toHaveAttribute('aria-current', 'page')
})

test('the menu closes from its button and after choosing a page', async () => {
  render(<Header />)
  let menu = await open('Open menu', 'Menu')
  await userEvent.click(menu.getByRole('button', { name: 'Close menu' }))
  expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull()
  menu = await open('Open menu', 'Menu')
  await userEvent.click(menu.getByRole('link', { name: 'Backgrounds' }))
  expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull()
})

test.each(['/components', '/components/glass-dock', '/components/category/buttons'])('%s has a side panel button listing every component', async (where) => {
  path = where
  render(<Sidebar groups={navigation} />)
  const list = await open('Browse components', 'Component list')
  expect(list.queryByRole('link', { name: 'Installation' })).toBeNull()
  // One group is open at a time; the person opens the one they want.
  if (!list.queryByRole('link', { name: /GPU Pod Card/ })) await userEvent.click(list.getByRole('button', { name: /Cards/ }))
  expect(list.getByRole('link', { name: /GPU Pod Card/ })).toBeInTheDocument()
  await userEvent.click(list.getByRole('link', { name: /GPU Pod Card/ }))
  expect(screen.queryByRole('dialog', { name: 'Component list' })).toBeNull()
})

test('on a guide page the panel lists the guides too', async () => {
  path = '/docs/installation'
  render(<Sidebar groups={navigation} />)
  const list = await open('Browse docs', 'Documentation list')
  expect(list.getByRole('link', { name: 'Getting started' })).toBeInTheDocument()
  await userEvent.click(list.getByRole('button', { name: /Cards/ }))
  expect(list.getByRole('link', { name: /GPU Pod Card/ })).toBeInTheDocument()
})
