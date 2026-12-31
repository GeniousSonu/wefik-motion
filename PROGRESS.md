# Progress

Read this first in every session, and update it before stopping. Work happens on `main` of the fork; the owner opens the pull request to the original.

Last updated: 2026-12-29

## Done and verified

**Phase 1, repair**
- No page scrolls sideways at 320, 390, 768, 1280 or 2560 px. `tests/e2e/overflow.spec.ts` checks all 299 pages and fails on clipping too. The cause on block pages was the preview: the server guessed a desktop width until JavaScript measured it.
- Pointer effects follow a finger as well as a mouse, and the hints in previews are worded for the device. Swiping up and down still scrolls.
- Controls on the site are at least 24 px high, most 32 or more.
- Wide screens: content grows from 2200 px. The breakpoint is written in rem, because Tailwind cannot sort px against its own rem ones.
- Main menu: Components, Backgrounds, Blocks, WASP, Docs, Search.
- README and CONTRIBUTING match the repo.

**Phase 2, get found**
- Titles, descriptions, canonical links, Open Graph pictures, structured data, sitemap, robots and llms.txt, all made from the catalog.
- Every item has its own text on when to use it and how it works. `pnpm check:docs` compares every documented prop, default and example with the code, and runs in CI.
- Search forgives typing slips and knows synonyms.

**Phase 3, WASP core** (see what is missing below)
- Engine in `registry/lib/wasp*.ts`, no dependencies. One frame loop that sleeps when idle. Sizes are measured on every `pnpm wasp` and written to `packages/wasp/sizes.json`; the build fails over 6 kB for the core or 10 kB with all scrolling.
- Package `packages/wasp` with React, Vue and Svelte bindings, a command line and an inspector. Tested by installing the packed file in an empty folder.
- `tests/e2e/wasp.spec.ts` measures pinning, clean-up, memory, reduced motion and all 30 presets in a real browser.

**Phase 4, use WASP here** (partly)
- 30 presets, `/wasp` with docs and a reference, `/wasp/studio` with a timeline and an editor, and homepage sections that run on the engine.

**Phase 5, pass 200 items**
- 227 components, 15 blocks and 3 landing pages.

**Release after the first merge (homepage, footer, docs)**
- Homepage cards: one stage, four tabs, drawings on a canvas (`src/components/home/figures/onCanvas.ts`), because changing an SVG in the page costs a layout.
- Ten card changes with the processor slowed 4 times: 524 layouts before, about 80 now, none of them on every frame; longest task about 34 ms.
- Docs: words in `content/docs/*.md`, order in `catalog/navigation.ts`, examples in `src/docs/examples`. Lines that start with `::` are made from code (`src/lib/docs.ts`). `tests/unit/docs.test.tsx` runs every example and checks links, commands and quoted messages.
- Our repository is not named on the site; `tests/e2e/built-site.spec.ts` looks through the built files.
- `tests/e2e/overflow.spec.ts` also fails on text cut off inside its own box, at eight widths.

**The signature piece: Unfold this page** (made after the release above, on its own)
- `src/components/home/Unfold.tsx` (button and dialog) and `unfold.ts` (loaded on use, about 8 kB before compression). It copies what is on screen into three sheets and mirrors changes from the page beneath; the page is only read. Elements marked `data-stand` stand up in the scene.
- Do not set CSS variables on a sheet or the stage while it moves: every copied element inherits them, and frames took three times as long.
- 60 frames a second at 1440 px on a built-in Intel graphics chip. Not tried on a real phone or in Safari.

**Finding things** (after pull request 15)
- `SearchPreview.tsx` runs the chosen result. It, the demos and `/previews.json` are only fetched when search is opened on a wide screen.
- Cards and stages share a React `ViewTransition` named `stage-<name>`. A name may be on a page once: cards on a component's own page pass `grows={false}`.
- CI on the merged pull request failed on 12 Safari checks. Eleven were block previews at 768 px, fixed. One was a 32 px shift during "Unfold this page": Safari's scroll anchoring made up for headings that slide in (`.reveal`). Fixed with `overflow-anchor: none`.
- Playwright's WebKit is installed on this machine: `PW_ALL=1 npx playwright test e2e/home.spec --project=webkit`. Write `e2e/home.spec`, not `home`, which also matches the path of the folder and runs everything.
- WebKitGTK on this machine can check Safari's layout and script, but draws no 3D.

**Phase 6, AI and tools**
- `packages/wasp-mcp`: eight read-only tools over stdio and HTTP, with a test that drives it as a client would.

**Step 1, the /wasp experience**
- Scenes are in `src/components/wasp/scenes`. The HTML comes whole from the server; `Later.tsx` fetches a scene's behaviour one screen before it is reached. A behaviour is a function that gets the section and returns a cleanup.
- Yellow means "moving right now" and nothing else. `moving.ts` looks at the elements themselves, so it cannot disagree with what is seen.
- `tests/e2e/wasp-page.spec.ts` covers every scene, the bar, X-ray, no JavaScript and reduced motion.
- On screens lower than 40 rem the timeline scene is not pinned: it plays when seen, and its playhead moves the card and not the page.
- Script only for this page on first load: 28 kB compressed, against a limit of 60. Measured on this computer in Chrome, not on a phone: largest paint 0.14 s, no layout shift.
- The Studio is the playground. Its address holds a preset or a timeline (`packages/wasp/src/tools/link.ts`), but not what is typed in the editor, because an address from a stranger should not bring code with it.
- Text presets split only when they are seen, so their playhead can be held only after they have started.

**WASP as a product: logo, homepage, showcase, comparison**
- The mark is in `src/components/wasp/brand/paths.ts` (one side, mirrored) and as files in `public/brand`. A test holds its bands to the `sting` curve. The name is always WEFIK WASP in titles: Wasp at wasp.sh is a different, established framework.
- `/wasp` is the homepage. The demo code it prints is read from `src/components/wasp/home/calls.ts`, the file that runs. The scenes are at `/wasp/showcase`, the measurements at `/wasp/compare`, the logo files and the detection note at `/wasp/brand`.
- `window.WEFIK_WASP` holds the version. The core has 8 bytes left of 6,144, so the next addition has to save first. A longer version number costs bytes too. A unit test keeps it equal to the package's version.
- `packages/wasp/technology.json` is a ready entry for the open fingerprint list (enthec/webappanalyzer). Wappalyzer itself asks for 1,000 users and two or three public sites, so that has to wait. Nothing has been submitted.
- `node benchmarks/run.mjs --sizes` weighs again and leaves the speeds alone.

**Step 2, WASP Flow** (Budget and Time Machine are below)
- `registry/lib/wasp-flow.ts`, `registry/hooks/use-flow.ts`, guide `wasp/flow`, scene `src/components/wasp/scenes/flow.ts`. 4.4 kB on top of the core, which is still 5.82 kB.
- It writes `translate` and `scale`, not `transform`, so both can be used on one element. Each frame is worked out from boxes on the screen, parents first, and what a parent stretches its children take back.
- Removed elements are shown as copies (`data-flow-ghost`). They are taken out of the page while the change is made, and stand before the last child, where they do not upset `:last-child`.
- Measured in Chrome on this computer, sorting a list at random: with the processor slowed down four times, 100 items had 1% late frames and 500 had 4%; 2,000 cannot keep up. Not measured on a phone, nor against other libraries.
- Copies are left out where their presence would change the styling of what stays (`putIn`), such as `:only-child` rules.
- Known limits: a box that holds text itself takes its new size at once; removed table rows go at once; an element with something fixed inside does not move itself; a class that hides an element makes it go without fading.

**Step 2, WASP Budget**
- `registry/lib/wasp-budget.ts`, guide `wasp/budget`, scene `src/components/wasp/scenes/budget.ts`. The core has only the mark and a hook in the frame loop (`govern`): 5.82 to 5.96 kB. With the fixes below it was full; see Time Machine.
- It judges by when frames arrive, so it cannot tell a busy page from a phone that saves power at 30 frames a second. Both rest decorative motion, and the guide says so. CSS animations and `animateNative` take no part.
- Three kinds: `decorative` makes way, unmarked plays on, `essential` also plays under reduced motion and wins over `decorative`.
- Tried in Chrome on this computer with 14 ms of extra work a frame and 600 specks: about 57 frames a second with Budget and 40 without. It gives back what the decorations cost and no more.
- No library component is marked `decorative` yet. That belongs to step 4.
- The speed tables on /wasp are from 23 December. A new run on 29 December was too noisy to publish, because other programs were busy. Old and new engine side by side: 5.6 ms each for 250 boxes in one call. The download sizes are new.

**Step 2, WASP Time Machine**
- `registry/lib/wasp-time.ts`, guide `wasp/time-machine`. 4.6 kB, and nothing in a production build of this site when started as the guide shows (tried with the line in place).
- It works from outside the engine: it notes `style` attributes, holds back `requestAnimationFrame`, and pauses CSS and browser animations. The core only tells it about each animation (`hooks.tween`) and the speed in use.
- Its clock stands still while nothing moves. Not turned back: canvas, timers, state, scroll position. Timeline steps are shown as `animate` calls, and functions cannot be read back.
- It must start before the animations are made. In Next.js that is `instrumentation-client.ts` with `require()`; tried in development here, without hydration errors.
- The core was 2 bytes over its limit in the release of 30 December: the build compared rounded numbers. It now compares bytes, and the core is 6,117 of 6,144.
- Next in step 2: the MCP server turns a description into a checked timeline and a Studio link.

**Found while reviewing Budget**
- `onFrame` did not belong to its scope, and `inView` did not clean up when it was stopped, so the 500 dots on /wasp went on drawing on the next page. Both are fixed in the engine. The engine's own files use `everyFrame`, because some of their loops are shared between scopes. All 301 item, list and WASP pages were left one by one, and none keeps asking for frames.
- Starting an animation read and wrote each element in turn, so the browser worked out the page's styles once for each. The 600 specks froze the page for 1.2 s in WebKit and 0.5 s in Chrome on this computer. Now all are read first, and there is no freeze over 0.2 s. Two WebKit tests that failed twice in a row showed it; more waiting would have hidden it.
- An IntersectionObserver may tell of several changes at once, oldest first. Only the last one counts. Reading the first left scenes of /wasp asleep about once in 24 visits of a busy test; since the fix, 72 of 72 woke. `tests/unit/in-view.test.tsx` looks through all files for it.
- Do not run three browsers at once here: the machine is overloaded and tests fail for no other reason.
- Going back to a homepage tab before the other card had come left a hidden card behind. This was the last reason for the unsteady homepage test.
- Firefox runs on this computer with build 1589, which another Playwright put there. Ours expects 1586, so it needs its own config and a small shim, kept out of the repository.

**After the audit of 29 December** (an outside review of the live site, checked page by page)
- Not true of the live site: missing H1s and missing structured data. All 333 pages had one H1; only the Studio had no structured data. `tests/e2e/built-site.spec.ts` now checks every page in the sitemap.
- True, and fixed: the headline counted as painted at about 3 s (now 0.1 to 0.3 s on a desktop and 1.1 s on a slowed-down Chrome that stands in for a phone, both on this computer); three components kept their WebGL context; `factsOf` missed double quotes, so String Planet was called light.
- Text that starts at `opacity: 0` is not counted by Chrome until it is next redrawn. Start a page's largest text above nothing (`--enter-from`).
- Tests that failed now and then were hiding two faults. A homepage card chosen about 0.4 s after another could leave the stage empty (a timer crossed with a React transition), and a preset's playhead stopped short of the end on a slow device. A test that is only sometimes red gets looked into, not more time.
- Seen, not explained: three requests to the live site in about 1,300 hung for 20 to 30 s. 800 more, spread over both addresses, had none.

## Missing

- Phase 3: timelines inside timelines; `from` and `fromTo` as names of their own (a list of values does the same today); pausing in hidden tabs relies on the browser's own frame pause.
- Phase 4: `useRafLoop` and the components that call `requestAnimationFrame` themselves are not on the shared scheduler yet, and the `motion` components have not been moved.
- Phase 2: LCP, CLS and INP were measured on a slowed-down Chrome that stands in for a phone, not on a real one.
- Real Safari and a real phone have not been tried.
- Section 3: "Mixer" and "Find by feeling" have not been started.

## Waiting for the owner

- `@wefik/wasp` and `@wefik/wasp-mcp` are not on npm. After publishing, set `onNpm` to true in `src/lib/wasp-package.ts` and the site changes its wording.
- Screenshot tests are made on the maintainer's Windows machine. New components have no pictures there yet, and some old ones will differ on purpose.

## Next, in this order

One release at a time: finish a step, give the owner "Ready for PR", and wait for "merged".

1. **The /wasp experience.** Done, see above.
2. **WASP and AI.** Flow, Budget and Time Machine are done. Let the MCP server turn a description into a checked timeline and a Studio link. The core has 27 bytes left.
3. **The well-known effects, our way.** Compare the owner's list with the catalog in a table here: have it, weak, or missing. Improve the weak ones first.
4. **Raise the whole library.** Look at and score every item from 1 to 5; below 4 is improved, merged or removed with a redirect. Then search filters, the Mixer, and measured speed on a phone.

## Rules worth remembering

- Never write "smallest", "first" or "only" about WASP without equal features, named imports or linked evidence. Motion's mini `animate` is smaller than ours.
- Work by helper agents is checked in the browser before it is committed.
- Every real bug gets a test that would have caught it, and a search for the same mistake elsewhere.

## Choices made

- GSAP, Motion and Lenis are only in `benchmarks/`, which has its own packages. The site says where WASP is behind: GSAP spends less time in script at every count measured.
- Tools and landing pages are not in the menu. They are reached from the footer, search, the sidebar and the Blocks page.
