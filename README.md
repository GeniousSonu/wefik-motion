# Wefik Motion

Animated React components you install one at a time with the shadcn CLI. The code is copied into your project, so you can edit it.

Live at https://wefik-motion.vercel.app.

## What is in it

- **Components** in 17 categories: buttons, text, cards, navigation, layout, micro-interactions, inputs, scroll, transitions, 3D, image effects, galleries, cursor, loaders, backgrounds, liquid glass and line animation. `catalog/index.ts` is the list.
- **Blocks and landing pages**: whole sections and finished pages, in `catalog-blocks/`.
- **WASP** (WEFIK Smooth Animation Programme): our own animation engine with no dependencies. Tweens, timelines, scroll triggers, gestures, springs, text, SVG, page transitions and thirty presets. See `/wasp`, and `/wasp/studio` to try them. `packages/wasp` builds it as `@wefik/wasp` with Vue and Svelte bindings and a command line, and `packages/wasp-mcp` is its server for coding agents. `benchmarks/` compares it with GSAP, Motion and Lenis.
- **Tools** at `/tools`: easing, gradients, shadows, fluid type, contrast, palettes and blobs.

## Run it locally

Needs Node 22.16 or newer and pnpm 10.

```bash
pnpm install
pnpm dev
```

## Commands

| Command | What it does |
|---|---|
| `pnpm test` | Unit, interaction and documentation tests |
| `pnpm typecheck` / `pnpm lint` | Static checks |
| `pnpm check:docs` | Compares every documented prop, default and example with the code |
| `pnpm wasp` | Builds the WASP package, checks its size and copies it to `public/wasp` for the Studio |
| `pnpm build` | Writes `public/r/*.json`, then builds the site |
| `pnpm e2e` | Browser and accessibility tests (run `pnpm build` first). Uses installed Edge, or Chrome with `PW_CHANNEL=chrome`; `PW_ALL=1` adds Firefox and WebKit after `pnpm exec playwright install` |
| `pnpm release:snapshot 1.0.0` | Freezes the built registry into `releases/1.0.0/`, served at `/r/v/1.0.0/` (run `pnpm registry` first; commit the folder) |
| `pnpm test:install` | Installs components into clean Next.js and Vite apps and builds both |

## Adding a component

1. Write the test in `tests/unit/<name>.test.tsx` and watch it fail.
2. Component in `registry/ui/<name>.tsx`. Import shared code only from `@/hooks/wefik/*`, `@/lib/wefik/*` and `@/lib/utils`.
3. Docs data and demo in `catalog/<name>/`, then `node scripts/register-component.mjs <name>`.
4. Run `pnpm test`, `pnpm build`, `pnpm e2e` and `pnpm test:install <name>`.

## Registry address

`REGISTRY_URL` sets the address written into registry files. Without it the build uses the Vercel production URL, then `http://localhost:3000`. The sitemap, canonical addresses, structured data and share pictures use the same address, so set it if the site moves to its own domain.

## Cost and licence

Only free services and open-source packages. Code is MIT ([LICENSE](LICENSE)); the Wefik name and logo are not.

## GitHub button

Set `GITHUB_REPO=owner/name` (locally in `.env.local`, on Vercel as an environment variable) and rebuild to show the GitHub button in the header. The star count appears once there are more than 10.
