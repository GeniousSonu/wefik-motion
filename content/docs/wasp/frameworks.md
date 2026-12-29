---
updated: 2026-12-29
---
You will use the same list in Next.js, in Vite, in Vue and on a page with no framework at all:

::example menu as components/menu.tsx

## Next.js

Files that call `useWasp` start with `'use client'`. The page around them can stay a server component:

::code next-page as app/page.tsx

The words are in the HTML the server sends, so they can be read before any script runs.

To use `data-wasp` attributes, call `initWasp()` once in a small client component in the root layout, and return its `stop` from `useEffect`.

## Vite and React

The same component works as it is. `'use client'` does nothing there and can stay.

## Vue

There is no WASP package for Vue yet. The engine itself needs no framework, so copy `lib/wefik/wasp.ts` in from the Manual tab of any component that uses WASP. Wrap your work in `scope`, and revert it when the component goes:

::code Bread.vue as Bread.vue

Svelte, Astro and others work the same way: start in the function that runs after mounting, revert in the one that runs before leaving.

## No framework

Download one file and put it next to your page. It holds everything, and is %ALL% kB compressed:

```bash
curl -o wasp.min.js %SITE%/wasp/wasp.min.js
```

It gives you a global called `wasp`:

::html plain as index.html
