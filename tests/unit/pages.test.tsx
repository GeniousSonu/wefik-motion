import { render, screen, waitFor } from '@testing-library/react'
import { ComponentCard } from '@/components/docs/ComponentCard'
import { parseChangelog } from '@/lib/changelog'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

test('a thumbnail mounts its preview only once on screen, and cannot be interacted with', async () => {
  mockMedia({})
  const screenState = mockObserver()
  render(<ComponentCard name="push-button" href="/components/push-button" title="3D Push Button" description="d" defaults={{ children: 'Go' }} />)
  expect(screen.getByRole('link', { name: /3D Push Button/ })).toHaveAttribute('href', '/components/push-button')
  const stage = document.querySelector('[inert]')!
  expect(stage).toBeEmptyDOMElement()
  screenState.show()
  await waitFor(() => expect(stage).not.toBeEmptyDOMElement(), { timeout: 5000 })
})

test('the changelog page reads releases and their entries', () => {
  expect(parseChangelog('# Changelog\n\n## 0.1.0\n\n- One\n\n### Fixed\n\n- Two\n')).toEqual([
    {
      title: '0.1.0',
      groups: [
        { title: '', entries: ['One'] },
        { title: 'Fixed', entries: ['Two'] },
      ],
    },
  ])
})
