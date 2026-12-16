import { act } from '@testing-library/react'
import type { ReactElement } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'

/** Server-renders the element, hydrates it, and returns the console errors React reported (none means a clean match). */
export async function hydrationErrors(element: ReactElement): Promise<string[]> {
  const container = document.createElement('div')
  document.body.append(container)
  container.innerHTML = renderToString(element)
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
  let root: ReturnType<typeof hydrateRoot> | undefined
  await act(async () => {
    root = hydrateRoot(container, element)
  })
  const errors = spy.mock.calls.map((call) => String(call[0]))
  act(() => root?.unmount())
  container.remove()
  return errors
}
