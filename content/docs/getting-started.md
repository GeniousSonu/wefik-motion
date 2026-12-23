---
updated: 2026-12-23
---
You will put one button on a page. It leans towards the pointer, and gives a little when it is pressed:

::example first-button as app/page.tsx

## 1. Check the setup

Your project needs a `components.json`. If it has none, run this and accept the defaults. [Installation](/docs/installation) explains it step by step.

```bash
npx shadcn@latest init -d
```

## 2. Add the button

```bash
npx shadcn@latest add %SITE%/r/magnetic-button.json
```

The installer lists the files it made. The button is in `components/ui/magnetic-button.tsx`.

## 3. Use it

Put the code from the top of this page in `app/page.tsx`, or in `src/App.tsx` with Vite. Start the project:

```bash
npm run dev
```

Move the pointer near the button.

## Next steps

- Change its look: [Customising](/docs/customization).
- See what arrived in your project: [Project structure](/docs/project-structure).
- Find the next one: [all components](/components).
