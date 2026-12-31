---
name: wasp-animation
description: Write, check and fix web animation with WASP (@wefik/wasp). Use for entrances, scroll effects, pinned sections, timelines, springs, dragging, split text, layout changes, SVG drawing and page transitions, and to move GSAP or Lenis code to WASP.
---

# Animating with WASP

1. **Look before writing.** With the `wasp` MCP server, use `wasp_search` and `wasp_get_example`. Without it, run `npx wasp list`. Do not write WASP code from memory of GSAP: the names differ.
2. **Start from a preset** when one fits: `npx wasp add <preset> --framework <name>`. Write your own only when none does.
3. **Know the differences.** Seconds, not milliseconds. Values and options are two objects. `[from, to]` in a list, `null` in a list means "where it is now". Steps of a timeline are placed with `at`.
4. **In a component use the hook** (`useWasp`), directive or action. Elsewhere wrap the work in `scope()` and call `revert()`. In Next.js the file starts with `'use client'`.
5. **Animate transform, opacity, filter and clip-path.** Not width, height, top or left.
6. **For a change of layout use `flow`** (`useFlow` in React): sorting, filtering, adding, removing, opening a card. Do not measure and animate by hand.
7. **Mark motion that is only for looks** `decorative: true`: drifting shapes, glows, endless loops. With `budget()` called once for the page, it rests while the page is too busy.
8. **To find out why something moves wrongly**, open the Time Machine in development (`timeMachine()` from `@wefik/wasp/time`), before the animations are made. Never import it in production.
9. **Check it.** Run `wasp_validate` and `wasp_optimize`, or `npx wasp validate`. Fix every error.
10. **Show the change before writing it**, and let the user's approval step do its work.

Keep it in proportion: one thing leads and the rest follow, most movement ends within 0.9 seconds, and nothing loops beside text people are reading. Reduced motion is followed without extra code, so never work around it. Everything must be readable before the script runs.
