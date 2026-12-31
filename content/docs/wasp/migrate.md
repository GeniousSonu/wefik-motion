---
updated: 2026-12-23
---
You will carry GSAP and Lenis code over, a file at a time. This is where you end up:

::example timeline as components/ticket.tsx

## A GSAP timeline

This is what our converter makes of a short timeline:

::migrate hero

- Targets and options are two separate things: values first, then `duration`, `ease` and `stagger`.
- `from` becomes a list: `[40, null]` starts at 40 and ends where the element is.
- The position at the end of a call becomes `at`.

## Names

| GSAP or Lenis | WASP |
| --- | --- |
| `gsap.to` | `animate` |
| `gsap.set` | `set` |
| `gsap.timeline` | `timeline` |
| `ScrollTrigger` | `onScroll` |
| `SplitText` | `splitText` |
| `gsap.context`, `useGSAP` | `scope`, `useWasp` |
| `gsap.matchMedia` | `responsive` |
| `new Lenis()` | `smoothScroll()` |

## Lenis

::migrate smooth

You do not need a frame loop of your own. WASP has one, and it sleeps when nothing moves.

## Convert a file

The [MCP server](/docs/ai/mcp) has a tool, `wasp_migrate`, that proposes a change like the ones above as a diff. It also lists what it could not carry over.

## What has no equal

Flip, Observer, MorphSVG for shapes with different points, and timelines inside timelines have no equal in WASP today. Leave that code in GSAP. Both can run on one page, as long as they do not move the same element.

## Should you move?

Move if you want smaller downloads and code you can read. Stay if you rely on a plugin above, or if your animations work and nobody has complained. The [measurements](/wasp/compare#measured) show where each is ahead.
