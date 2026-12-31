# Changelog

## Unreleased

### WEFIK WASP has a home of its own

- WASP has a logo: two folded wings that make a W, the frames of a wingbeat, and a body cut along the engine's default curve. It comes as SVG files on a brand page, with a cut for small sizes and one in a single colour.
- A new homepage for WASP, where the logo is a timeline you can drag and six live demos show the code that moves them. The Time Machine can be opened on it.
- The scenes moved to a showcase page, and the measurements to a page that compares WASP with GSAP, Motion and Lenis. WASP's pages share a row of links.
- A page that runs WASP says so: `window.WEFIK_WASP` holds the version, for people and for technology detectors. Nothing is sent anywhere.

### WASP Time Machine

- `timeMachine()` opens a bar for development. It holds the page, turns back the last 6 seconds of movement, slows WASP down, and outlines what moves, also while the page is held.
- Pick an element to read which animation moves it, and copy its code.
- It is a file of its own, wasp-time, and is not in a production build unless you import it without a check. A guide shows how to start it in Next.js and Vite.

### WASP Budget

- `budget()` watches for late frames. While they last, animations marked `decorative` make way: loops are drawn half as often, then rest, and come back smoothly. One with an end goes straight to it. Everything else plays on.
- It is a file of its own, wasp-budget, 0.36 kB on top of the core. `onFrame` takes the mark too.
- A guide, an entry in the reference and the MCP server, and a scene on the WASP page with a button that stresses the page.

### Speed and search

- The homepage headline is there, faint, from the first frame. Chrome counted it as painted about 2.6 seconds after the page opened, because it started from nothing.
- Particle Rays, Molten Flow and Morph Gallery give their WebGL context back when they are removed. On a page of cards, shaders are let go sooner after they scroll past.
- Scrolling fast on a busy page could leave a scene of the WASP page asleep, and Lanyard Badge still. Thirteen backgrounds and visuals could go on drawing after they had left the view.
- Starting many elements in one animation no longer makes the browser work out the page's styles once for each of them.
- What `inView` or `onFrame` started ends with the scope or component it was made in. The 500 dots on the WASP page went on drawing after you had left the page.
- The playhead of a preset goes all the way to the end when the preset has finished. It could stop a little short, more so on a slow device.
- Going back to a homepage card before the next one had come left a hidden card behind.
- Choosing a homepage card just as the one before it was being cleared away could leave the stage empty.
- String Planet is listed with the shaders, where it belongs, and no longer as a light background.
- Listing pages are headed by what they hold, such as "Animated React buttons". The Studio describes itself to search engines.

### WASP Flow

- `flow(() => changeTheDOM())` lets everything glide from its old place and size to the new one: moved, resized, added, removed or put in another parent. Another change halfway goes on from where things are.
- Text is not stretched, round corners stay round, and photos in a frame are cropped and not squeezed.
- `useFlow` for React; in Vue and Svelte, return the promise that tells when the page is drawn. It is a file of its own, wasp-flow, and the core has not grown.
- A guide, an entry in the reference and the MCP server, and a scene on the WASP page.

### The WASP page

- The page is one timeline that scrolling plays. A bar at the foot moves through it, slows its clock to a half or a tenth, holds everything still, and has an X-ray that draws what the engine is doing.
- Letters to grab and throw, 500 dots on one frame loop, ten signature movements to race, a product card you put together with its playhead, a story that goes sideways, a pile of cards to flick, all thirty presets, honest weights, and a button that plays the page backwards.
- Each scene fetches its script shortly before it is reached. Everything can be read without JavaScript, and with reduced motion the scenes are still pictures with buttons.
- Every preset has a page of its own, with controls, a playhead and code.
- The settings of the Studio are in its address, so a creation can be shared. Tracks of its timeline can be dragged.

### Fixed in WASP

- Clip Reveal, Image Mask and Image Clip Reveal never opened in current versions of Chrome, which do not call an element seen while its own clip hides it.
- A timeline first used inside responsive() stopped working when that media query ended.
- An element that was already scaled could not be animated to its full size.
- Smooth and scrubbed scrolling keep their normal speed when configure({ speed }) slows everything else.
- play() also returns the animations it runs, as motions.
- Something dragged, held still and then let go stays where it was put. Before, it was thrown at the speed it had earlier. The same is fixed in Carousel Ring, Cube Gallery, Dot Globe, Gravity Text and String Planet.

### Documentation

- New documentation in five parts: Start, Use, WASP, AI and Help. Guides open with what you will build and show it running.
- An API reference for WASP, made from the engine's own types each time the site is built.
- Every page can be copied as Markdown, or read as Markdown at its own address with .md after it. Search finds the sections inside a guide.
- Commands can be switched between npm, pnpm, yarn and bun, and the choice is remembered.
- Troubleshooting quotes error messages word for word.
- The WASP MCP server can be downloaded as one file, and needs nothing from npm.

### Finding things

- Search runs what it finds. The chosen component, section or page plays beside the list, and Ctrl C or ⌘ C copies its install command.
- With nothing typed, search opens as a menu with a few of each kind.
- Every component card has a button that copies its install command.
- Pressing a card lets its preview grow into the stage of its page.

### Homepage

- Unfold this page: a button takes the page apart into three live layers, surfaces, words and motion, which you can turn, throw and fold into our mark. It runs on WASP, on a copy in a dialog, so the page itself is never changed.
- The four cards are now one stage with four tabs. Nothing in it is cut off, tabs work with the arrow keys, and changing one no longer lays the page out on every frame.
- The header keeps to the same edges as the page and has a solid background once it floats.
- A footer with four short groups, and larger links on phones.
- The logo puts itself together on the first visit. Nothing is hidden or delayed by it.
- A thin line shows when the next page takes its time, and previews hold their place until they are ready.

### Fixed in this round

- Safari no longer moves the homepage by 32 px after a jump to one of its sections.
- Pages of blocks could be wider than a tablet screen in Safari while the window was being narrowed.
- Unfold this page closed itself when it was opened again right after closing.
- Draw Button and Grid Beams were drawn wrongly in Safari, which refuses sums in SVG attributes.
- With some fonts the header was a few pixels wider than a tablet screen.
- The editor on the homepage did not say what was wrong in Safari.
- Long file names in code blocks were cut off on small phones.
- Names from the code are shown as code on component pages, without stray backticks, and long colour values fit their row.

### WASP

- WASP, the WEFIK Smooth Animation Programme: our own animation engine, with no dependencies. Tweens, timelines with labels and overlaps, staggering in lines and grids, springs, scroll triggers with scrubbing, pinning and snapping, smooth wheel scrolling, split text, SVG drawing and morphing, gestures, eight page transitions, and a React hook that cleans up after itself. Reduced motion is respected without any extra code.
- Ten signature movements and thirty finished presets, from script or named in the markup with `data-wasp`.
- WASP Studio at /wasp/studio: adjust a preset, line up a timeline or write your own, and copy the code for seven frameworks.
- The same engine as a package, `@wefik/wasp`, with bindings for React, Vue and Svelte, a command line and a development inspector. It is built from the files the registry hands out, and its build fails if it outgrows its size limits. Not on npm yet.
- An MCP server for coding agents, `@wefik/wasp-mcp`. It reads one folder, writes nothing and answers with diffs.
- A benchmark against GSAP, Motion and Lenis, with the results on /wasp as measured, where WASP leads and where it does not.
- The homepage moves with WASP: a scroll story, the ten movements side by side and an animation you can edit on the spot.

### Library

- More than a hundred new components, and five new sections: Layout, Micro-interactions, Transitions, 3D and Image Effects. Scroll grows from one component to a full set, built on WASP.
- Three finished landing pages: a tide app, an architecture studio and a print fair.
- New blocks for the usual parts of a page: first screens, features, prices, questions, quotes, figures, contact and footer.
- Sixteen light backgrounds in CSS, SVG or a small canvas, safe to use several on a page.

### Site

- The components page is a searchable list. Filter by category and by what a part is made with; the filters live in the address, so a filtered list can be shared. Search forgives typing slips and knows other names for things, such as "marquee" or "odometer".
- Seven tools at /tools: easing editor, gradient maker, shadow maker, fluid type calculator, contrast checker, palette maker and blob maker.
- Every component page says when to use it, how it works, what it is made with and how large it is.
- Search engines and link previews get a title, description, address, picture and structured data for every page, with a sitemap and an llms.txt for coding assistants.
- Templates, which was announced and never filled, now leads to Landing pages.

### Fixed

- The JavaScript version of some files was broken: a function type inside a type argument took real code with it when types were removed.
- Component and docs pages sent the whole TypeScript compiler (3.4 MB) to every visitor. They no longer do, and the source files are loaded only when the Manual tab is opened.
- The homepage no longer downloads the data of every component, and a preview page no longer downloads every block.
- The Blocks page was wider than a phone screen.
- Chrome Button, Glass Search, Morph Menu, Orbit Menu, Waveform and the line figures ignored event handlers passed to them.
- Line Conveyor kept drawing after it was scrolled away.
- Helix Loader lost its strands with reduced motion.

### Earlier in this version

- A fifth block: Stillwater, a portfolio you drift through, with your work in glass orbs over a canal between white dunes.
- A fourth block: Dust Works, a hold-to-enter portfolio scene where your work stands as sculptures of grains in a rainy stone hall.
- A third block: Showreel, a hero whose headline opens to a reel that grows to full screen as you scroll, with services and a sign-off below.
- A second block: Spindle, a hero where loose threads of light run through a loom and leave it as one beam.
- The first block: Mosaic, a first screen of drifting photos that stream together into a word or number.

- The sidebar's New badge now lasts 7 days from the day a component is added.
- Icons above the sidebar filter switch between Components, Backgrounds, Templates, Blocks and Landing Page.
- Each background now has its page at /backgrounds/name. The old /components/name addresses redirect there, and the sidebar beside them lists only the guides and backgrounds.
- The Background, Desktop and Phone preview switch shows icons.
- Component pages have previous and next buttons to step through a category, at the top and the bottom.
- Press [ to hide or show the sidebar.
- Every copy button, the share link included, answers the same way: a tick and a "Copied" bubble.
- The sidebar is now an open list: every component is one click away under its section heading, which stays in view as you scroll and opens that category's own page. The filter still narrows it, and a button beside it hides the sidebar on wide screens; the choice is remembered.
- The header has two dropdowns that open on hover, with an icon on each item: Library (Components, Backgrounds, and Blocks, and Templates and Landing Page, which are coming soon) and Explore (Get started, Changelog, Docs). The phone menu lists the same links under those headings.
- New background, Aurora Ribbon: a curtain of aurora whose sharp, bright lower edge rolls like a slow wave, the light rising above it in fine vertical rays. The pointer draws the edge towards it. Settings for wave height, number of waves, curtain height, rays, edge softness, up to three layered curtains, brightness, speed and grain.
- New background, Neon Panes: a long row of thick glass panes, one behind another, with neon-lit edges. A slow wave runs down the row, the far panes fall out of focus, and the row turns towards the pointer. Pure CSS 3D, with settings for the number, size, shape, spacing, thickness, angle, tilt, wave, glow and depth blur of the panes.
- New background, Light Fall: a broad fall of fine light strands pours in from the top onto a dark floor, white-hot in the middle and flaring out into mist at its foot, and glowing veins spread out from there and keep flowing like molten rock. Moving the pointer through the light parts the strands; moving it over the floor warms the lava and sends out ripples. One WebGL shader, with Violet, Magma and Glacier presets.
- New card, Vortex Card: a dark card with a hot glow rising from below and a funnel of fine lines. Glossy orbs carrying icons drift in from the edges and fall into it, and the panel with the words leans towards the pointer. All CSS; it pauses off screen and holds still with reduced motion.
- New Image Gallery section in the sidebar, starting with Morph Gallery: a full-bleed gallery where each picture melts into the next. Its bright parts arrive first, the old picture is pulled away in the direction of travel, and a thin line of light runs along the seam. Arrows, thumbnails and the arrow keys move it; with reduced motion or without WebGL the pictures simply change.
- New loader, Veil Loader: a card that waits for an image. Soft bands of light wash across it with film grain and a honeycomb of dots that split into colour, and when the image arrives a bright front sweeps across, follows the shapes in the picture and leaves the image behind. One WebGL shader; with reduced motion the image simply appears.
- The sidebar no longer lists backgrounds: they have their own page in the header.
- Liquid Glass feels like liquid now. Lenses split light into colour at the rim, a glint runs round the edge after the pointer, and the rim is thicker, with light gathered along its foot. Glass Button and Glass Card are lenses too (with some frost, so text stays readable; `refract={false}` keeps them frosted), and any part up to 420 pixels can now bend what is behind it. The button squashes like a drop when pressed and wobbles back, the switch knob stretches out as it crosses and lands with a spring, and a thrown Glass Icons lens draws out along its path. Every demo now sits on a bright gradient with a slowly drifting bloom of light, so you can see the glass bend it.
- Three new backgrounds, each one WebGL shader. Caustics: light through moving water, drawn in thin bright lines on the floor of a pool that split into colour where they are sharpest; the pointer stirs the water. Dither Field: billowing light printed in two colours with an ordered dither, with a lamp on the pointer. Eclipse: a dark disc with a corona of fine streamers and a hot rim whose brightest point turns to face the pointer.
- Fluted Glass, a new background: a slow wash of blue light seen through reeded glass. Each reed bends the light behind it and splits its colours at the edges, and a glow follows the pointer. One WebGL shader.
- Three new navigation components: Morph Menu (one panel that slides between headings), Orbit Menu (destinations on an arc) and Line Index (a line drawing of tabbed dividers).
- Glass Dock is redesigned: real glass, coloured tiles, icons that make room for each other as they grow, a hop on click, and `color`, `active`, `badge` and `theme` options. The default size is now 48 pixels.
- Ember Slats, a new background: slanted slats with colour drifting along them, their ends breaking into grain and a cool fringe. It follows the pointer. One WebGL shader.
- The homepage is redesigned: a centred headline with changing icons, four expanding panels built around line drawings, a live component to tune, featured components and guides. The header floats as a pill once you scroll.
- Line Animation, a new group of eighteen isometric line drawings that answer the pointer, touch and arrow keys and play by themselves until used: Rack, Keys, Platter, Layers, Dominoes, Conveyor, Pins, Drawers, Faders, Dock, Abacus, Lift, Cradle, Blinds, Book, Gears, Strings and Balance. They need no extra packages; all but Rack share a small engine adapted from Hairline (MIT, Lucas Marques).
- Inputs gets a Range family, seven sliders that each feel different: Stepped Glass (a glass fill and bead, with the step name rolling above the thumb), Liquid Fill (a blob on a loose spring), Elastic (a rubber-band line), Dial (a rotary knob), Dual Range (two thumbs and a glowing span), Waveform (scrub a wave like an audio player) and Vertical Level (a light meter). Each has 20 or so options you can try in the playground: colours (accent, track, handle), sizes, roundness, glow, tick marks, value bubbles with a prefix, unit and decimals, spring feel and more. All are real sliders: arrow keys, Home, End and Page keys, ARIA, touch, a hidden input for forms, and reduced motion. They share a new `useRange` hook and range helpers. Glass Slider moves here from Liquid Glass. The sidebar can now show sections inside a group, with Range and Color under Inputs.
- Liquid Glass, a new group: Glass Search (a bubble that stretches into a search bar), Glass Slider, Glass Button and Glass Card. Small glass parts bend the page behind them in Chromium and fall back to frosted glass elsewhere; wide or large parts are always frosted, so a screen full of controls stays smooth.
- Color Picker: `theme` (auto, light or dark) and `surface` (paint the panel any colour; text and controls adjust to stay readable).
- Image Dissolve now follows whichever box it sits in, not only the page. Its preview scrolls like a real page, with a switch to hand control to the Progress slider. It now finishes dissolving as the picture reaches the top of the view, instead of only after it has left, and a fast scroll past no longer leaves it half-dissolved.
- More options on every component: button size, style and shape; tilt card perspective and glare strength; spotlight falloff; dock icon size; image trail size and tilt; character reveal speed and direction; aurora blur. The preview panels also gained controls for colours, fonts, prefixes and more.
- Color Picker: a panel with Grid, Spectrum and Slider views, opacity, an eyedropper where the browser has one, and saved colours. No extra packages.
- Code blocks can be read as TypeScript or JavaScript. The choice is remembered and applies to every block.
- A new Wefik Motion logo (three stacked diamonds) in the header, the favicon and the home page art.
- A Replay button above the preview runs one-time animations again (text scramble, character reveal and the like).
- The settings panel has its own dropdown list in place of the browser menu.
- Smoother previews: component cards mount a little before they scroll into view and then stay mounted, pausing their own animation off screen, instead of being rebuilt every time they scroll past. `useOnScreen` takes optional `margin` and `pauseWhenHidden`; the new `useNearOnce` mounts once and stays true.
- The shader hook is cheaper per frame: uniform locations are looked up once, the viewport is set only on resize, and the context drops antialiasing, depth and stencil. New `maxPixelRatio` option (default 2) caps how many device pixels it draws.
- Drag the grip beside the preview card to see a component at any width, from 320 pixels up. The plain card narrows from the left with a live width label, a dashed grid fills the room it leaves, and the page does not move. The grip works with the arrow keys too (Shift for bigger steps, Home and End for the ends). A narrowed component is a real window of that width, so breakpoints fire as on a screen that size; dragging back to the full width returns the live component. The Desktop, Tablet and Phone buttons, the Background row and the per-preview light and dark button are gone: every preview follows the site's theme.

## 0.1.0 (2026-12-15)

- 12 components: magnetic, liquid metal and 3D push buttons; text scramble, character reveal and animated counter; cursor spotlight, image trail, tilt card, glass dock, aurora background and image dissolve.
- Each has reduced-motion, touch and keyboard behaviour.
- shadcn-compatible registry, verified by installing into clean Next.js and Vite apps.
- Documentation site with live playground, install command, source, props, search and guides.
- Dark and light themes: monochrome surfaces, a shared sidebar, framed previews, a preview settings panel and phone, tablet and desktop previews.
- A new home page: a centred two-tone hero, a strip of component names, live component cards, a playground with real controls, facts and a footer.
- Versioned release files under /r/v/.
