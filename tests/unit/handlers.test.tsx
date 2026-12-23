import { fireEvent, render } from '@testing-library/react'
import { ChromeButton } from '@/components/ui/chrome-button'
import { GlassSearch } from '@/components/ui/glass-search'
import { LineGears } from '@/components/ui/line-gears'
import { LineRack } from '@/components/ui/line-rack'
import { MorphMenu } from '@/components/ui/morph-menu'
import { OrbitMenu } from '@/components/ui/orbit-menu'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

// These listen to the same events themselves, and used to drop the handlers they were given.
test.each([
  ['ChromeButton', (props: object) => <ChromeButton {...props} />, 'button'],
  ['LineGears', (props: object) => <LineGears {...props} />, '[role="group"]'],
  ['LineRack', (props: object) => <LineRack {...props} />, '[tabindex="0"]'],
  ['MorphMenu', (props: object) => <MorphMenu items={[{ label: 'A', links: [{ label: 'B', href: '#b' }] }]} {...props} />, 'nav'],
  ['OrbitMenu', (props: object) => <OrbitMenu items={[{ label: 'A', icon: 'A' }]} {...props} />, 'body > div > *'],
  ['GlassSearch', (props: object) => <GlassSearch {...props} />, 'form'],
])('%s still calls the handlers it is given', (_, make, selector) => {
  mockMedia({})
  mockObserver()
  const [onBlur, onKeyDown] = [vi.fn(), vi.fn()]
  render(make({ onBlur, onKeyDown }))
  const element = document.querySelector(selector)!
  fireEvent.keyDown(element, { key: 'a' })
  fireEvent.blur(element)
  expect(onKeyDown).toHaveBeenCalled()
  expect(onBlur).toHaveBeenCalled()
})
