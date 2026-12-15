# Contributing

## Setup

Node 22.16 or newer and pnpm 10. Run `pnpm install`, then `pnpm dev`.

## Adding a component

1. Write `tests/unit/<name>.test.tsx` and watch it fail.
2. Put the component in `registry/ui/<name>.tsx`. Import shared code only from `@/hooks/wefik/*`, `@/lib/wefik/*` and `@/lib/utils`.
3. Add `catalog/<name>/meta.ts` and `demo.tsx`, then run `node scripts/register-component.mjs <name>`.
4. Run `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm e2e` and `pnpm test:install <name>`.

`pnpm e2e` includes screenshot tests (`tests/e2e/visual.spec.ts`) that run on the maintainer's Windows machine only. After an intended visual change, run `pnpm exec playwright test visual --update-snapshots` and check the new pictures.

## Every component needs

- A reduced-motion version that stays readable and usable.
- A defined touch behaviour.
- Keyboard support with visible focus, if it can be clicked.
- All listeners, timers and frames removed on unmount.

## Cost and licences

Only free, open-source packages. Add each to `FREE_SERVICES.md`. Do not add stock or third-party artwork.
