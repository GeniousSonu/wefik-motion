---
updated: 2026-12-30
---
You will open a bar that holds this page, turns back its last seconds, and shows the code behind a movement:

::example time-machine as components/kettle.tsx

Press Hold, then drag the slider to the left. Press Pick, then press the kettle.

## Add it

```bash
npx shadcn@latest add %SITE%/r/wasp-time.json
```

It is for you, not for your visitors. Start it before your animations are made, or it cannot tell you about them.

In Next.js, that is a file of its own next to `app`:

::code instrumentation-client.ts as instrumentation-client.ts

With Vite, it goes before the first render:

::code main.tsx.txt as src/main.tsx

Both checks are worked out when you build, so the file is left out of what visitors download.

## What the bar does

- **Hold** stops everything that asks for animation frames, and CSS and browser animations. **Play** goes on from there without a jump.
- **The slider** goes back through the last 6 seconds of movement. Time in which nothing moved is not counted, so there is no hurry to press Hold.
- **¼× and ⅒×** slow WASP down. Other movement keeps its speed.
- **X-ray** outlines what is moving, with its live values. It works while the page is held too.
- **Pick** lets you press an element on the page. The list beside it offers what moved, for the keyboard, and for things too quick or too small to press.

## Copy the code

For an element that WASP moves, you get the call with its values and options, ready to copy. A step of a timeline is shown as an `animate` call of its own.

What you wrote as a function, such as `stagger()` or your own curve, cannot be read back. The code says what to take from your own.

An element moved by CSS or by another library shows only that it moves.

## What it does not turn back

Styles go back; the rest of the page does not. Canvas drawings, timers, state and the scroll position stay as they are.

It asks the browser what changed on every frame, so the page is a little slower while the bar is open. Do not measure speed with it.
