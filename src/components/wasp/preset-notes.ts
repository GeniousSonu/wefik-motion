import type { Preset } from '@/lib/wefik/wasp-presets'

/** What each way of starting means on a touch screen, and for somebody who has asked for less motion. */
export const notes: Record<Preset['on'], { touch: string; less: string }> = {
  view: { touch: 'It starts when it comes into view, so it plays the same on a phone as on a desktop.', less: 'The element is simply there, in its finished state. Nothing is hidden and nothing waits.' },
  scroll: { touch: 'It follows the page under a finger as it does under a wheel, and never holds up the scrolling.', less: 'The finished picture is shown and the page scrolls past it as usual.' },
  pointer: { touch: 'It answers a mouse. A touch screen leaves it still, so do not let it carry anything people need to know.', less: 'It stays still.' },
  press: { touch: 'It answers a finger, a click, Enter and the space bar alike.', less: 'It stays still. The button works as before.' },
  focus: { touch: 'It answers keyboard focus, which phones rarely show. It takes nothing away there.', less: 'The ring appears at once, without closing in.' },
  state: { touch: 'It follows the state of its button, whatever changed it: a finger, a click or a key.', less: 'The second shape replaces the first at once.' },
}
