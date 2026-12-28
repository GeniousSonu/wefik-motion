---
updated: 2026-12-28
---
You will sort a list and watch every row find its new place:

::example flow as components/loaves.tsx

## Add it

For React, which brings the engine along:

```bash
npx shadcn@latest add %SITE%/r/use-flow.json
```

For anything else:

```bash
npx shadcn@latest add %SITE%/r/wasp-flow.json
```

## One call around the change

`flow` measures the page, makes your change, measures again, and lets everything glide from the old place and size to the new one. It does not matter what the change is: another order, another class, something added, something removed, or something put in another parent.

```js
import { flow } from '@/lib/wefik/wasp-flow'

flow(() => list.prepend(list.lastElementChild), { root: '.page' })
```

Call it again whenever you like. Things that are still moving go on from where they are.

## React, Vue and Svelte

In React, set state inside the function that `useFlow` gives you. Give every item in a list a `key` of its own, not its index.

Vue and Svelte draw a moment later, so return the promise that tells when:

```js
flow(() => {
  items.value.reverse()
  return nextTick()
})
```

In Svelte that is `tick()`.

## Choose what may move

`root` is the part of the page that is looked at. In React it is the element with the ref. Take one that holds everything the change pushes around: what is outside jumps. Without a root, the whole page is measured, which takes longer on a long page.

## Coming and going

Added elements fade in, and removed ones fade out where they were. `enter` and `exit` take the name of an entrance, your own values, or `false`:

```js
flow(change, { enter: 'rise', exit: 'zoom', stagger: 0.03 })
```

A removed element is shown as a copy while it fades. The copy has the attribute `data-flow-ghost`, takes no clicks, and is hidden from screen readers.

Hiding with the `hidden` attribute or `display: none` in the `style` attribute works the same way. An element hidden by a class goes at once.

## One element that becomes another

Give both the same `data-flow` name, and the new one grows out of the old one. Use it for a small picture that opens into a large one, or in React for an item that moves to another component.

```html
<img data-flow="photo-3" src="small.jpg" alt="A chapel in the mist" />
```

## Keep shapes right

- **Text** is never stretched. An element that holds text itself takes its new size at once and only glides. Put the text in an element of its own, and the box around it can grow.
- **Photos** with `object-fit: cover` stay in proportion inside a frame with `overflow: hidden` that they fill.
- **Round corners** given in pixels stay round.
- **Table rows** glide when they are sorted, but a removed row goes at once.
- **Elements with something fixed to the window inside them** do not move themselves; what is in them does.

With reduced motion the change simply happens.
