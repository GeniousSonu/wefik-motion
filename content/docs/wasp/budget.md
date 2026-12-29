---
updated: 2026-12-29
---
You will keep a page too busy, and watch its decorations make way:

::example budget as components/oven.tsx

## Add it

```bash
npx shadcn@latest add %SITE%/r/wasp-budget.json
```

## Two steps

Call `budget` once for the whole page, and mark what is only there for looks:

::code specks.ts as motion.ts

Inside `useWasp` or `scope`, it ends together with the rest. `onFrame` takes the mark too, as its second argument: `onFrame(draw, true)`.

## What happens when frames come late

- **First, decorative loops are drawn every other frame.** They keep their speed.
- **If that is not enough, they slow down and rest** where they are.
- **When there is time again, they come back** the same way. If that makes frames late once more, the next try waits twice as long, up to 8 seconds.
- **A decorative animation with an end goes straight to it.** An entrance is never left half visible.
- **Everything without the mark plays on.** So does anything marked `essential`, which also plays under reduced motion.

One long frame changes nothing. It takes about a third of a second of them.

## Choose what counts as late

`fps` is the number of frames a second to protect: 50 unless you say otherwise. A phone that saves power often shows only 30. There, decorative motion rests, unless you ask for less with `budget({ fps: 24 })`.

## Bring other things along

`onChange` tells you the new level, `full`, `half` or `rest`. Use it for what WASP does not run, such as a video or a CSS animation:

::code calm.ts as motion.ts

## What it cannot do

It sees that frames are late, not why. Resting your decorations gives back the time they took, and no more. If the page's own script is the heavy part, frames stay late until you make that lighter.

Animations made with `animateNative` or CSS are run by the browser and take no part.
