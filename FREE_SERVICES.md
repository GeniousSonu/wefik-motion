# Free services and dependencies

Rule: nothing paid is added without the owner's explicit approval. No billing details, trials or paid APIs.

## Services

| Service | Used for | Price | Account | Limits that matter | Status |
|---|---|---|---|---|---|
| npm registry | Downloading packages | Free | No | None for public installs | In use |
| Google Fonts via `next/font` | Fonts, downloaded at build time | Free (OFL fonts) | No | None | In use |
| GitHub + Actions | Code and CI | Free for public repos; private repos get a limited number of free minutes | Personal account | Check current limits before going private | Not connected |
| GitHub REST API | Star count in the header, asked by the server at most once an hour | Free | No | 60 requests an hour without a key; public repositories only | Off until `GITHUB_REPO` is set |
| Vercel Hobby | Hosting | Free, personal or non-commercial use only | Yes | 100 GB transfer a month. Upgrade to Pro **before** any sale, sponsor or ad | Connected (project wefik-motion, Hobby) |

## Dependencies

All are open-source npm packages, free, with no account or usage limit. Exact versions are in `pnpm-lock.yaml`.
`tests/unit/free-services.test.ts` fails if one is missing here.

### Runtime

| Package | Licence |
|---|---|
| clsx | MIT |
| motion | MIT |
| next | MIT |
| react | MIT |
| react-dom | MIT |
| shiki | MIT |
| tailwind-merge | MIT |

### Development

| Package | Licence |
|---|---|
| @axe-core/playwright | MPL-2.0 |
| @playwright/test | Apache-2.0 |
| @tailwindcss/postcss | MIT |
| @testing-library/dom | MIT |
| @testing-library/jest-dom | MIT |
| @testing-library/react | MIT |
| @testing-library/user-event | MIT |
| @types/node | MIT |
| @types/react | MIT |
| @types/react-dom | MIT |
| @vitejs/plugin-react | MIT |
| eslint | MIT |
| eslint-config-next | MIT |
| jsdom | MIT |
| shadcn | MIT |
| tailwindcss | MIT |
| tsx | MIT |
| typescript | Apache-2.0 |
| vite | MIT |
| vitest | MIT |

## Test browsers

Local browser tests drive the Microsoft Edge already on the machine; nothing is downloaded. CI downloads the free Playwright browsers.

## Occasional tools

Not project dependencies; installed into a temporary folder when a measurement is needed.

| Tool | Licence | Price | Account |
|---|---|---|---|
| lighthouse 13 (npm) | Apache-2.0 | Free | No |

## GitHub Actions used by CI

Free and open source. CI has not run yet because nothing is pushed.

| Action | Licence |
|---|---|
| actions/checkout | MIT |
| actions/setup-node | MIT |
| pnpm/action-setup | MIT |

Building the site needs network access to download the Google Fonts.
