---
updated: 2026-12-23
---
You will change one button in three ways, from the lightest touch to a new character:

::example customised-buttons as components/buttons.tsx

## Classes

Every component takes `className`. Your Tailwind classes come last, so they win over the ones inside.

## Props

Each component page has a playground. Change the controls until it is right, then press **Copy configuration**. The props table on the same page lists every option with its default.

## Speed and easing

Components that move with WASP take a `duration` in seconds and an `ease`. An ease can be a name, four numbers, or a spring:

::example card-ease as components/card.tsx

Shape a curve in the [easing editor](/tools/easing-editor) and paste its four numbers in.

## The code itself

Open the file. It is ordinary React with no build step of its own. Values worth changing are near the top, with a comment that says what each does.

Change the file directly when you want something no prop offers. Wrap it in a component of your own when you want the same change everywhere: see [Project structure](/docs/project-structure).
