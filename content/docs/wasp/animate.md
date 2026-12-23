---
updated: 2026-12-23
---
You will grow a row of bars from the middle outwards, changing colour on the way:

::example animate as components/bars.tsx

## Duration and delay

Both are in seconds. Start from these lengths:

| Kind of movement | Seconds |
| --- | --- |
| A button or a toggle | 0.1 to 0.2 |
| A menu or a card | 0.2 to 0.4 |
| Something arriving on the page | 0.5 to 0.9 |
| A whole scene | 1 to 1.6 |

## Easing

An ease decides how something speeds up and slows down. Without one, WASP uses `sting`: a sharp start and a long, soft landing.

- A name: `'out'`, `'inOut'`, `'outBack'`, `'outElastic'`, `'strike'`
- Four numbers, as in CSS: `[0.16, 1, 0.3, 1]`
- A [spring](/docs/wasp/springs): `'spring(180, 12)'`

## Stagger

`stagger` gives each target its turn. A number is the time between two of them. The function spreads it from the `start`, `end`, `center` or `edges`, and over a grid when you say how many columns it has.

## Repeat

`repeat: 2` plays it three times in all. `repeat: Infinity` never stops. With `yoyo: true` every other run goes backwards.

## Colours and shadows

Colours, gradients of filter values, shadows and clip paths can be animated too, as long as both ends have the same shape. Give both ends as a list when the element has no value of its own yet.
