---
updated: 2026-12-23
---
You will move a box, and hold its controls in your hand:

::example concepts as components/controls.tsx

## Targets

The first thing you give is what to move: a selector, an element, a list of elements, or a plain object with numbers in it. Inside `useWasp`, a selector only finds elements in your component.

## Values

The second is where to go.

| You write | It means |
| --- | --- |
| `{ x: 100 }` | From wherever it is now, to 100 pixels right |
| `{ x: [0, 100] }` | From 0 to 100 |
| `{ x: [0, 100, 40] }` | Through all three |
| `{ x: [40, null] }` | From 40 back to where it is now |
| `{ x: (index) => index * 20 }` | A different value for each target |

Lengths without a unit are pixels, and turns are degrees. `x`, `y`, `scale` and `rotate` can be animated apart from each other.

## Playback

Whatever you start hands back its controls: `play`, `pause`, `reverse`, `restart`, `seek`, `progress`, `speed`, `stop` and `revert`. A timeline has the same ones.

Durations are in seconds, not milliseconds.

## Clean-up

`stop` leaves things where they are. `revert` also puts back the styles that were there before.

`useWasp` reverts everything made inside it when the component leaves. Outside React, `scope` does the same: it collects what you make, and one `revert` undoes it all. Without either, call `revert` yourself.

## One clock

Everything runs on one frame loop, which sleeps when nothing moves. `configure({ speed: 0.25 })` slows the whole page down, which is handy when you look for a fault.
