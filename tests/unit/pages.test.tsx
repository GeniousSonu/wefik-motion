import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ComponentCard } from '@/components/docs/ComponentCard'
import { HeroFold } from '@/components/docs/HeroFold'
import { parseChangelog } from '@/lib/changelog'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

test('a thumbnail mounts its preview only once on screen, and cannot be interacted with', async () => {
  mockMedia({})
  const screenState = mockObserver()
  render(<ComponentCard name="push-button" title="3D Push Button" description="d" defaults={{ children: 'Go' }} />)
  expect(screen.getByRole('link', { name: /3D Push Button/ })).toHaveAttribute('href', '/components/push-button')
  const stage = document.querySelector('[inert]')!
  expect(stage).toBeEmptyDOMElement()
  screenState.show()
  await waitFor(() => expect(stage).not.toBeEmptyDOMElement(), { timeout: 5000 })
})

const hero = () => document.querySelector('svg') as SVGElement

test('the hero is decorative, follows the mouse and holds still with reduced motion', () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': false, '(hover: hover) and (pointer: fine)': true })
  const first = render(<HeroFold />)
  expect(hero()).toHaveAttribute('aria-hidden', 'true')
  fireEvent.pointerMove(window, { clientX: 500, clientY: 200 })
  expect(hero().style.getPropertyValue('--fold')).not.toBe('')
  first.unmount()

  mockMedia({ '(prefers-reduced-motion: reduce)': true })
  render(<HeroFold />)
  fireEvent.pointerMove(window, { clientX: 500, clientY: 200 })
  expect(hero().style.getPropertyValue('--fold')).toBe('')
})

test('the changelog page reads releases and their entries', () => {
  expect(parseChangelog('# Changelog\n\n## 0.1.0\n\n- One\n- Two\n')).toEqual([{ title: '0.1.0', entries: ['One', 'Two'] }])
})
