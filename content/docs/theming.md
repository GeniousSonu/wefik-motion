---
updated: 2026-12-23
---
You will show the same card on a light and a dark surface, without a second version of it:

::example both-themes as components/both-themes.tsx

## How components find their colours

Most components take their text colour from the element around them, and mix lighter shades from that. Put them on your background, in your text colour, and they fit.

Colour props take any CSS colour, unless the component's page says hex. That includes your own variables, such as `var(--primary)`.

## Dark mode

Components follow a `dark` class on any parent. That is what shadcn sets up, and what next-themes switches. The nearest `dark` or `light` above a component decides:

::example theme-button as components/theme-button.tsx

If your Tailwind classes ignore the class, tell Tailwind about it once in your stylesheet:

```css title="app/globals.css"
@custom-variant dark (&:where(.dark, .dark *):not(:where(.light, .light *)));
```

## Without a flash

Set the class before the page is drawn, in a small script in the head. next-themes does this for you. A theme that is only set in `useEffect` shows the wrong colours for a moment.
