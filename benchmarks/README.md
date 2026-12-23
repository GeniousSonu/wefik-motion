# Benchmarks

WASP against GSAP, Motion and Lenis, in a real Chrome slowed down four times. `results.json` holds the last run, with the machine and versions it was made on, and the website shows those figures.

```bash
pnpm install --ignore-workspace
node ../packages/wasp/build.mjs
node run.mjs          # about four minutes; --quick for a short look that saves nothing
```

Close other programs first, and compare only figures from the same run. This folder has its own packages, so GSAP and the others are never installed with the project itself.

What is measured, for each frame: time in script, time in styling and layout, all work on the main thread, and how many frames came more than 25 ms after the one before. Each figure is the middle of three runs. A headless browser draws without a graphics card, so work the browser does by itself (WASP native, Motion) costs more here than on most real devices.
