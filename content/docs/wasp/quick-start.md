---
updated: 2026-12-23
---
You will bring a list in, one line after another:

::example menu as components/menu.tsx

## 1. Copy the engine in

```bash
npx shadcn@latest add %SITE%/r/use-wasp.json
```

You now have the hook in `hooks/wefik/use-wasp.ts` and the engine in `lib/wefik/wasp.ts`. The core adds %CORE% kB to what a visitor downloads, compressed.

## 2. Mark the outer element

`useWasp` returns a ref. Put it on the element around everything you want to move. Inside the hook, selectors such as `'li'` only look inside that element.

## 3. Say what should happen

`enter` takes a target, the name of an entrance, and options. Try `'drop'`, `'zoom'` or `'wipe'` in place of `'rise'`, and other values for `stagger`.

## What you did not have to write

- Clean-up. When the component leaves, everything is stopped and put back.
- Reduced motion. People who ask for less movement see the finished list at once.

## Next

- [Concepts](/docs/wasp/concepts) explains the four ideas behind all of it.
- [WASP Studio](/wasp/studio) lets you try presets and timelines, and copy the code.
