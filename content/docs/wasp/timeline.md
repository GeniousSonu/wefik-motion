---
updated: 2026-12-23
---
You will print a ticket in four steps, and drag through it with a slider:

::example timeline as components/ticket.tsx

## Steps

`.to` adds a step after the one before it. Each takes the same target, values and options as `animate`. `defaults` holds the options most steps share.

## Placing a step

`at` moves a step away from its place in the queue:

| `at` | The step starts |
| --- | --- |
| nothing | When everything so far has ended |
| `'<'` | Together with the step before |
| `'<0.25'` | A quarter of a second after the step before starts |
| `'>'` | When the step before ends |
| `'-=0.2'` | 0.2 seconds before the end so far |
| `'+=0.1'` | 0.1 seconds after the end so far |
| `1.5` | At 1.5 seconds |
| `'stamp'` | At the label called stamp |

Add a label with `.label('stamp')`, and run a function on the way with `.call(work)`.

## Control

A timeline is one thing with one playhead. `progress(0.5)` puts it halfway, and `reverse()` plays it back from where it is. That is all the slider above does.

## Rules worth knowing

- Write every step before you play it. Adding one later is an error.
- It starts by itself, unless you say `autoplay: false`.
- Do not put a scroll trigger on a single step. Give the whole timeline to [one trigger](/docs/wasp/scroll).
