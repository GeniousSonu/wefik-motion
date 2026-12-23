---
updated: 2026-12-23
---
You will learn which files arrive, and make a button of your own on top of one of them:

::example brand-button as components/brand-button.tsx

## What an install adds

Files go where `components.json` says. With the usual setup, Magnetic Button adds these:

::files

| Folder | What is in it | Edit it? |
| --- | --- | --- |
| `components/ui` | The components themselves | Yes, they are yours |
| `components` | Blocks and landing pages | Yes, start with the words |
| `hooks/wefik` | Small React hooks that components share | Rarely |
| `lib/wefik` | Shared code, such as the WASP engine | Rarely |
| `lib/utils.ts` | The class name helper shadcn sets up | No need |

A Next.js or Vite project with a `src` folder has the same folders inside it.

## Shared files

Two components that need the same hook share one copy of it. When you install the second, the installer skips files that have not changed.

If you edited a shared file, the installer asks before it replaces yours. Answer no to keep your version.

## Your own layer

Keep your brand in a small component around ours, like the button above. Your pages import yours. When you want a newer version of ours, you can take it without losing your colours.

## Updating

There is no package to update. To get the current version of a component, add it again and replace the file:

```bash
npx shadcn@latest add %SITE%/r/magnetic-button.json --overwrite
```

> This replaces your copy, so commit your work first and read the difference afterwards. The [changelog](/docs/changelog) says what has changed.
