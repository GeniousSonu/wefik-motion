---
updated: 2026-12-23
---
You will roll a wheel by scrolling:

::example scroll as components/road.tsx

## Add the scroll file

```bash
npx shadcn@latest add %SITE%/r/wasp-scroll.json
```

## Start and end

Each line names an edge of the element, and then the place in the view that edge has to reach.

- `'top 80%'`: the element's top is 80% of the way down the view
- `'top top'`: its top reaches the top of the view
- `'bottom bottom'`: its bottom reaches the bottom
- `'+=600'`: for `end` only, 600 pixels after the start

## Play or scrub

Without `scrub`, the animation plays when the start is reached. With `scrub: true` the scrollbar is its playhead. With a number it trails behind by about that many seconds, which looks softer.

Scrubbed movement usually wants `ease: 'linear'`, because the hand already does the easing.

## Pin

`pin: true` holds the trigger still while the page scrolls from start to end. It is made with `position: sticky`, so no element around it may have `overflow: hidden`.

On a small screen a pinned scene can feel like a trap. Consider the steps one under another there.

## Only when it is seen

For something that simply starts when it comes into view, use `inView`. It needs no exact positions, and you can return a function that runs when it leaves.

## Smooth wheel scrolling

`smoothScroll()` eases the mouse wheel. It moves the real scroll position, so sticky elements, anchors and find-in-page keep working. It leaves touch alone and stays off with reduced motion. Most pages do not need it.
