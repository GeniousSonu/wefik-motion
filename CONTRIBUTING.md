# Contributing

## Setup

Node 22.16 or newer and pnpm 10. Run `pnpm install`, then `pnpm dev`.

## Adding a component

1. Write `tests/unit/<name>.test.tsx` and watch it fail.
2. Put the component in `registry/ui/<name>.tsx`. Import shared code only from `@/hooks/wefik/*`, `@/lib/wefik/*` and `@/lib/utils`.
3. Add `catalog/<name>/meta.ts` and `demo.tsx`, then run `node scripts/register-component.mjs <name>`. The meta file needs `tags` (what people would search for) and `about` (when to use it, and how it works), written for that component alone: they are what search engines and readers tell pages apart by.
4. Run `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm e2e` and `pnpm test:install <name>`.

`pnpm e2e` includes screenshot tests (`tests/e2e/visual.spec.ts`) that run on the maintainer's Windows machine only. After an intended visual change, run `pnpm exec playwright test visual --update-snapshots` and check the new pictures.

## Every component needs

- A reduced-motion version that stays readable and usable.
- A defined touch behaviour.
- Keyboard support with visible focus, if it can be clicked.
- All listeners, timers and frames removed on unmount. `useWasp` does this for anything made with WASP.
- The caller's own event handlers still called, where the component listens to the same event.
- No `Math.random()`, dates or window sizes while rendering, so the server and the browser agree.

## Motion

Use CSS first. Reach for WASP (`registry/lib/wasp*.ts`, documented at `/wasp`) for timelines, staggering, scrolling, split text and page transitions. Use the `motion` package only where it clearly saves code.

## Cost and licences

Only free, open-source packages. A test refuses a dependency with any other licence. Do not add stock or third-party artwork.
