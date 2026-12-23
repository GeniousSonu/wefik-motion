---
updated: 2026-12-23
---
You will make a dot that chases the pointer and overshoots a little:

::example springs as components/follower.tsx

## Two kinds of spring

**As an ease.** The movement has a known start and end, and the spring gives it a natural finish. Write `ease: 'spring(180, 12)'`, or call `spring({ stiffness, damping })`. It works out its own length, so leave `duration` out.

**As a chase.** The goal keeps moving, as a pointer does. `chase` keeps the speed it has when the goal changes, so there is never a jump.

## Add the physics file

```bash
npx shadcn@latest add %SITE%/r/wasp-physics.json
```

## Stiffness and damping

| Feel | Stiffness | Damping |
| --- | --- | --- |
| Quick, with no overshoot | 300 | 34 |
| Natural | 210 | 24 |
| Playful | 180 | 12 |
| Heavy | 90 | 18 |

More stiffness is faster. More damping stops sooner.

## Dragging

`drag` in the gesture file uses the same springs. It works with a mouse, a finger, a pen and the arrow keys, and it can snap to places. See [Gestures](/docs/wasp/reference#gestures).
