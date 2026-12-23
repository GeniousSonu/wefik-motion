---
updated: 2026-12-23
---
Search this page for the message you see. Each is quoted word for word.

## Installing

### We could not detect a supported framework

The command was run in a folder without a React project in it, often one level too high. Go to the folder that holds `next.config.ts` or `vite.config.ts` and run it again.

### Unknown registry "@wefik-motion"

The full message goes on: *Make sure it is defined under "registries" in your components.json or package.json file.* The short name needs one entry in `components.json`. [Installation](/docs/installation#short-names) shows it. The full address always works without.

### The item at … was not found. It may not exist at the registry.

The name in the address is wrong. Copy the command from the component's page. Names are in small letters with hyphens, such as `magnetic-button`.

### You need to create a components.json file to add components. Proceed?

Your project has not been set up for shadcn yet. Answer yes, or run this first:

```bash
npx shadcn@latest init -d
```

## Building

### Cannot find module '@/components/ui/…' or its corresponding type declarations.

TypeScript does not know what `@` stands for, or the file is somewhere else. Check `paths` in `tsconfig.json`. With Vite it has to be in `tsconfig.app.json` as well. See [Installation](/docs/installation#vite).

### Module not found: Can't resolve '@/components/ui/…'

The same cause in Next.js. If the path is right, the component has not been installed yet.

### Failed to resolve import "@/components/ui/…" from "src/App.tsx". Does the file exist?

The same cause in Vite. The `@` also has to be in `resolve.alias` in `vite.config.ts`.

### You're importing a module that depends on `useState` into a React Server Component module.

The file uses a React hook and is treated as a server component. Put `'use client'` on its first line. Our components have it already, so look at the file the message names.

### Event handlers cannot be passed to Client Component props.

A server component hands a function, such as `onClick`, to a component that runs in the browser. Move that part into a file of its own that starts with `'use client'`.

## Looks wrong

### The component has no styling

Tailwind CSS 4 has to be running. Your stylesheet needs `@import "tailwindcss"`, and the page has to import the stylesheet. Files outside your project's folder are not scanned for classes.

### Dark mode is ignored

Your page has to set a `dark` class on a parent, and Tailwind has to follow it. See [Theming](/docs/theming#dark-mode).

### Nothing moves

Check your system first. With reduced motion switched on, components show their finished state on purpose. On Windows it is under Accessibility, Visual effects. On a Mac it is under Accessibility, Display or Motion.

## WASP

### WASP: there is no preset called "…"

The name is misspelt. All thirty are listed under [Presets](/docs/wasp/presets#all-thirty).

### WASP timeline: there is no label called "…"

A step's `at` names a label that has not been added yet. Call `.label('name')` before the step that uses it.

### WASP timeline: write every step before playing it

A step was added after the timeline began. Create it with all its steps in one go. To add something later, make a second timeline.

### WASP morph: the two paths need the same commands in the same order

Two SVG paths can only be blended when they are built alike. Draw one, then move its points to make the other.

### A pinned section does not stay in place

An element around it has `overflow: hidden`, `auto` or `scroll`. Pinning uses `position: sticky`, and that stops it. Use `overflow: clip` in its place, or remove it.

### An animation starts from the wrong place

Something else sets the same property, usually a CSS `transition` on `transform` or a second animation. Leave the element to one of them.

## Still stuck?

[Tell Wefik](%CONTACT%) what you did, what you expected and what happened. Add the exact message, your browser, and whether you use Next.js or Vite.
