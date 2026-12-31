# WASP

The WEFIK Smooth Animation Programme: one small animation engine for the web, with no dependencies.

Tweens, timelines, scroll triggers, pinning, smooth scrolling, springs, gestures, split text, SVG drawing and morphing, page transitions, and thirty finished presets. It works on its own and with React, Next.js, Vue, Nuxt, Svelte and Astro.

```bash
npm install @wefik/wasp
```

## Start

Name an effect in your markup and start them all with one line:

```html
<h1 data-wasp="rise-up" data-wasp-duration="0.8">Hello</h1>

<script type="module">
  import { initWasp } from '@wefik/wasp'
  initWasp()
</script>
```

Or write your own:

```js
import { animate, onScroll, timeline } from '@wefik/wasp'

animate('.card', { opacity: [0, 1], y: [40, 0] }, { duration: 0.8, stagger: 0.08 })

onScroll({
  trigger: '.scene',
  pin: true,
  scrub: 0.3,
  start: 'top top',
  end: '+=150%',
  animation: timeline({ autoplay: false })
    .to('.car', { x: [0, 600] })
    .to('.sun', { y: [80, 0], opacity: [0, 1] }, { at: '<0.2' }),
})
```

In React, put the ref on the outer element. Selectors look only inside it, and everything is put back when the component leaves:

```jsx
import { enter } from '@wefik/wasp'
import { useWasp } from '@wefik/wasp/react'

export function List() {
  const root = useWasp(() => {
    enter('li', 'rise', { stagger: 0.08 })
  })
  return <ul ref={root}>…</ul>
}
```

Vue has `useWasp` and `v-wasp` in `@wefik/wasp/vue`, Svelte has an action in `@wefik/wasp/svelte`.

## What is in it

| Import from | For |
| --- | --- |
| `@wefik/wasp` | Everything most pages need. Unused parts are left out of your bundle |
| `/motion` | Ten signature movements: fluid, glide, snap, spring, elastic, cinematic, pop, reveal, flow, precision |
| `/scroll` | Triggers, scrubbing, pinning, snapping, smooth wheel scrolling |
| `/gesture` | Magnetic, tilt, press, pointer following, drag, swipe |
| `/physics` | Springs that chase a moving goal |
| `/native` | Animations handed to the browser, with scroll timelines where there are any |
| `/text`, `/svg`, `/page` | Splitting and typing, drawing and morphing, page transitions |
| `/flow` | One call that lets everything glide when the layout changes |
| `/budget` | Rests decorative motion while frames come late, and brings it back |
| `/presets` | Thirty finished effects |
| `/time` | Time Machine, for development: hold, turn back, slow down, and see what moves an element. Never in your bundle unless you import it |
| `/inspector` | A panel for development. Never in your bundle unless you import it |
| `/react`, `/vue`, `/svelte` | Framework bindings |

Sizes are measured on every build and written to `sizes.json`. The build fails if the core goes over 6 kB, or the core with all scrolling over 10 kB, compressed.

## Good manners

- **Reduced motion** is followed without extra code: animations show their end, loops rest, smooth scrolling stays off, and nothing is left hidden.
- **Native scrolling** is the default. `smoothScroll()` is a line you choose to add, and it never runs on touch.
- **One frame loop** for everything, which sleeps when nothing moves.
- **Cleaning up** puts styles back as they were.
- **On a server** importing it is safe, and the content is in the HTML.

## Command line

```bash
npx wasp init                # install it and write a small setup file
npx wasp doctor              # check the project
npx wasp list                # presets and functions
npx wasp add rise-up         # code for your framework
npx wasp validate            # mistakes in code that uses WASP
npx wasp audit               # how the whole project moves things
npx wasp migrate src/hero.js # GSAP or Lenis code carried over, shown first; --write to change the file
```

A page that runs WASP says so: `window.WEFIK_WASP` holds the version. Nothing is sent anywhere.

For coding agents there is `@wefik/wasp-mcp`, and a skill in `skill/SKILL.md`.

## License

MIT
