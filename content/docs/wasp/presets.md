---
updated: 2026-12-23
---
You will bring a headline in word by word, with one name:

::example preset as components/headline.tsx

## Add the presets

```bash
npx shadcn@latest add %SITE%/r/wasp-presets.json
```

## From script

`play` takes a target, a name and options. It returns something with `revert`, which stops it and puts the text or element back.

## From the markup

Name a preset in an attribute, and call `initWasp()` once. It also notices elements that are added later.

::html presets as index.html

Every option has an attribute: `data-wasp-duration`, `data-wasp-delay`, `data-wasp-stagger`, `data-wasp-ease`, `data-wasp-intensity`, `data-wasp-direction` and `data-wasp-replay`.

## All thirty

Try them with live controls in [WASP Studio](/wasp/studio).

::presets
