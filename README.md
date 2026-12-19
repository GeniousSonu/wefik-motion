# Wefik Motion

Animated React components you install one at a time with the shadcn CLI. The code is copied into your project, so you can edit it.

Status: version 0.1.0 is live at https://wefik-motion.vercel.app with 12 components.

## Components

| Category | Components |
|---|---|
| Buttons | `magnetic-button`, `liquid-metal-button`, `push-button` |
| Text | `text-scramble`, `character-reveal`, `animated-counter` |
| Cursor | `cursor-spotlight`, `image-trail` |
| Cards, navigation | `gpu-pod-card`, `glass-dock` |
| Backgrounds, scroll | `particle-rays`, `molten-flow`, `gradient-ascii`, `light-lines`, `topography`, `string-planet`, `shape-grid`, `audio-waves`, `flow-field`, `iron-filings`, `moire-rings`, `slime-mold`, `mesh-gradient`, `image-dissolve` |
| Inputs | `color-picker` |
| Line Animation | `line-rack`, `line-keys`, `line-platter`, `line-layers`, `line-dominoes`, `line-conveyor`, `line-pins`, `line-drawers`, `line-faders`, `line-dock`, `line-abacus`, `line-lift`, `line-cradle`, `line-blinds`, `line-book`, `line-gears`, `line-strings`, `line-balance` |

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
| `pnpm build` | Writes `public/r/*.json`, then builds the site |
| `pnpm e2e` | Browser and accessibility tests (run `pnpm build` first). Uses installed Edge; `PW_ALL=1` adds Firefox and WebKit after `pnpm exec playwright install` |
| `pnpm release:snapshot 1.0.0` | Freezes the built registry into `releases/1.0.0/`, served at `/r/v/1.0.0/` (run `pnpm registry` first; commit the folder) |
| `pnpm test:install` | Installs components into clean Next.js and Vite apps and builds both |

## Adding a component

1. Write the test in `tests/unit/<name>.test.tsx` and watch it fail.
2. Component in `registry/ui/<name>.tsx`. Import shared code only from `@/hooks/wefik/*`, `@/lib/wefik/*` and `@/lib/utils`.
3. Docs data and demo in `catalog/<name>/`, then `node scripts/register-component.mjs <name>`.
4. Run `pnpm test`, `pnpm build`, `pnpm e2e` and `pnpm test:install <name>`.

## Registry address

`REGISTRY_URL` sets the address written into registry files. Without it the build uses the Vercel production URL, then `http://localhost:3000`.

## Cost and licence

Only free services and open-source packages. Code is MIT ([LICENSE](LICENSE)); the Wefik name and logo are not.

## GitHub button

Set `GITHUB_REPO=owner/name` (locally in `.env.local`, on Vercel as an environment variable) and rebuild to show the GitHub button in the header. The star count appears once there are more than 10.
