---
updated: 2026-12-23
---
You will move 98 dots with one call:

::example many-dots as components/many-dots.tsx

## Move the right things

Animate `transform` (`x`, `y`, `scale`, `rotate`), `opacity`, `filter` and `clip-path`. The browser can draw those without laying the page out again.

Animating `width`, `height`, `top` or `margin` makes it measure the page on every frame. Use `scale` or `clip-path` for the same look.

## One call for many elements

Give `animate` a selector that matches all of them, and a `stagger`. Ninety-eight separate calls do the same work ninety-eight times over.

## Load heavy parts late

Components on WebGL or canvas can wait until they are needed. In Next.js:

::code lazy-background as components/hero.tsx

Give the box a fixed size, so nothing jumps when the background arrives. Browsers keep about 16 WebGL canvases alive on a page and drop the oldest, so use a few, not one for every card.

## Leave work out while nobody is looking

Loops in our components rest when they scroll out of view. For your own, start the movement in `inView` and stop it in the function you return. See the [reference](/docs/wasp/reference#inview).

## Measure

1. Build the project and start it as visitors get it. Development mode is much slower.
2. In Chrome's Performance panel, set the processor to 4x slowdown.
3. Record while you scroll and click. Look for tasks longer than 50 ms, and for Layout in every frame.

What we measured for WASP, with the method, is on the [comparison page](/wasp/compare#measured).
