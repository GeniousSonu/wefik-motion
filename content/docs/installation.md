---
updated: 2026-12-23
---
You will set up a project once, and then add any component with one command. This is what the first one looks like:

::example first-button as app/page.tsx

## Next.js

Start with a project that uses TypeScript and Tailwind CSS. A new one has both:

```bash
npx create-next-app@latest my-app --yes
```

In the project folder, set up shadcn. It writes `components.json`, which tells the installer where files go:

```bash
npx shadcn@latest init -d
```

Add a component:

```bash
npx shadcn@latest add %SITE%/r/magnetic-button.json
```

Import it in a page. Components that move are client components, so a page that gives one a function needs `'use client'` at the top.

## Vite

Start with a React and TypeScript project:

```bash
npm create vite@latest my-app -- --template react-ts
```

In the project folder, install the packages:

```bash
npm install
```

Add Tailwind CSS:

```bash
npm install tailwindcss @tailwindcss/vite
```

Replace the contents of `src/index.css` with one line:

```css title="src/index.css"
@import "tailwindcss";
```

Turn Tailwind on, and let `@` stand for the `src` folder:

::code vite.config.ts.txt as vite.config.ts

TypeScript has to know the same short path. Add it to `compilerOptions` in both `tsconfig.json` and `tsconfig.app.json`:

```json title="tsconfig.json"
{
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] }
  }
}
```

Then set up shadcn and add a component, as above:

```bash
npx shadcn@latest init -d
```

```bash
npx shadcn@latest add %SITE%/r/magnetic-button.json
```

## Short names

Add one entry to `components.json`, and the address is no longer needed:

```json title="components.json"
{
  "registries": {
    "@wefik-motion": "%SITE%/r/{name}.json"
  }
}
```

```bash
npx shadcn@latest add @wefik-motion/magnetic-button
```

## By hand

Every component page has a **Manual** tab beside the command. It lists the packages to install and each file to copy, with its place in the project. Nothing else is needed.
