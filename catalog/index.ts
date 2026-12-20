import { lineBalance } from './line-balance/meta'
import { lineStrings } from './line-strings/meta'
import { lineGears } from './line-gears/meta'
import { lineBook } from './line-book/meta'
import { lineBlinds } from './line-blinds/meta'
import { lineCradle } from './line-cradle/meta'
import { lineLift } from './line-lift/meta'
import { lineAbacus } from './line-abacus/meta'
import { lineDock } from './line-dock/meta'
import { morphMenu } from './morph-menu/meta'
import { orbitMenu } from './orbit-menu/meta'
import { lineIndex } from './line-index/meta'
import { lineFaders } from './line-faders/meta'
import { lineDrawers } from './line-drawers/meta'
import { linePins } from './line-pins/meta'
import { lineConveyor } from './line-conveyor/meta'
import { lineDominoes } from './line-dominoes/meta'
import { lineLayers } from './line-layers/meta'
import { linePlatter } from './line-platter/meta'
import { lineKeys } from './line-keys/meta'
import { lineRack } from './line-rack/meta'
import { stepSlider } from './step-slider/meta'
import { liquidSlider } from './liquid-slider/meta'
import { elasticSlider } from './elastic-slider/meta'
import { dialSlider } from './dial-slider/meta'
import { dualRange } from './dual-range/meta'
import { waveformSlider } from './waveform-slider/meta'
import { levelSlider } from './level-slider/meta'
import { glassSwitch } from './glass-switch/meta'
import { glassIcons } from './glass-icons/meta'
import { glassSearch } from './glass-search/meta'
import { glowButton } from './glow-button/meta'
import { orbitButton } from './orbit-button/meta'
import { sheenButton } from './sheen-button/meta'
import { rollButton } from './roll-button/meta'
import { spotlightButton } from './spotlight-button/meta'
import { chevronButton } from './chevron-button/meta'
import { chromeButton } from './chrome-button/meta'
import { glassButton } from './glass-button/meta'
import { glassSlider } from './glass-slider/meta'
import { glassCard } from './glass-card/meta'
import { colorPicker } from './color-picker/meta'
import { imageDissolve } from './image-dissolve/meta'
import { imageTrail } from './image-trail/meta'
import { glassDock } from './glass-dock/meta'
import { cursorSpotlight } from './cursor-spotlight/meta'
import { animatedCounter } from './animated-counter/meta'
import { characterReveal } from './character-reveal/meta'
import { typewriterText } from './typewriter-text/meta'
import { shimmerText } from './shimmer-text/meta'
import { wordRotate } from './word-rotate/meta'
import { waveText } from './wave-text/meta'
import { glitchText } from './glitch-text/meta'
import { gooeyLoader } from './gooey-loader/meta'
import { cubeLoader } from './cube-loader/meta'
import { helixLoader } from './helix-loader/meta'
import { ringLoader } from './ring-loader/meta'
import { radarLoader } from './radar-loader/meta'
import { liquidTextLoader } from './liquid-text-loader/meta'
import { veilLoader } from './veil-loader/meta'
import { morphGallery } from './morph-gallery/meta'
import { vortexCard } from './vortex-card/meta'
import { lightFall } from './light-fall/meta'
import { neonPanes } from './neon-panes/meta'
import { auroraRibbon } from './aurora-ribbon/meta'
import { slotTextLoader } from './slot-text-loader/meta'
import { focusPullLoader } from './focus-pull-loader/meta'
import { shimmerLoader } from './shimmer-loader/meta'
import { clickRipple } from './click-ripple/meta'
import { clickBurst } from './click-burst/meta'
import { clickConfetti } from './click-confetti/meta'
import { clickFloat } from './click-float/meta'
import { floatingIconsCard } from './floating-icons-card/meta'
import { fanCards } from './fan-cards/meta'
import { lanyardBadge } from './lanyard-badge/meta'
import { particleRays } from './particle-rays/meta'
import { moltenFlow } from './molten-flow/meta'
import { gradientAscii } from './gradient-ascii/meta'
import { lightLines } from './light-lines/meta'
import { emberSlats } from './ember-slats/meta'
import { flutedGlass } from './fluted-glass/meta'
import { caustics } from './caustics/meta'
import { ditherField } from './dither-field/meta'
import { eclipse } from './eclipse/meta'
import { topography } from './topography/meta'
import { stringPlanet } from './string-planet/meta'
import { shapeGrid } from './shape-grid/meta'
import { audioWaves } from './audio-waves/meta'
import { flowField } from './flow-field/meta'
import { ironFilings } from './iron-filings/meta'
import { moireRings } from './moire-rings/meta'
import { slimeMold } from './slime-mold/meta'
import { meshGradient } from './mesh-gradient/meta'
import { gpuPodCard } from './gpu-pod-card/meta'
import { halftoneCard } from './halftone-card/meta'
import { textScramble } from './text-scramble/meta'
import { pushButton } from './push-button/meta'
import { liquidMetalButton } from './liquid-metal-button/meta'
import { magneticButton } from './magnetic-button/meta'
import type { ComponentMeta, SharedItem } from './types'

export const catalog: ComponentMeta[] = [magneticButton, liquidMetalButton, chromeButton, chevronButton, glowButton, orbitButton, sheenButton, rollButton, spotlightButton, pushButton, textScramble, characterReveal, animatedCounter, typewriterText, shimmerText, wordRotate, waveText, glitchText, gooeyLoader, cubeLoader, helixLoader, ringLoader, radarLoader, liquidTextLoader, slotTextLoader, focusPullLoader, shimmerLoader, veilLoader, cursorSpotlight, clickRipple, clickBurst, clickConfetti, clickFloat, gpuPodCard, halftoneCard, floatingIconsCard, fanCards, lanyardBadge, vortexCard, glassDock, morphMenu, orbitMenu, lineIndex, morphGallery, particleRays, moltenFlow, gradientAscii, lightLines, emberSlats, flutedGlass, caustics, ditherField, eclipse, lightFall, neonPanes, auroraRibbon, topography, stringPlanet, shapeGrid, audioWaves, flowField, ironFilings, moireRings, slimeMold, meshGradient, imageTrail, imageDissolve, colorPicker, glassSlider, stepSlider, liquidSlider, elasticSlider, dialSlider, dualRange, waveformSlider, levelSlider, glassSearch, glassIcons, glassSwitch, glassButton, glassCard, lineRack, lineKeys, linePlatter, lineLayers, lineDominoes, lineConveyor, linePins, lineDrawers, lineFaders, lineDock, lineAbacus, lineLift, lineCradle, lineBlinds, lineBook, lineGears, lineStrings, lineBalance]

/** Hooks and utilities that components install alongside themselves. */
export const sharedItems: SharedItem[] = [
  {
    name: 'iso',
    title: 'Isometric line engine',
    description: 'Projection, rounded solids, springs and tweens for the line figures.',
    dependencies: [],
    registryDependencies: [],
    files: [{ path: 'registry/lib/iso.ts', type: 'registry:lib', target: '@lib/wefik/iso.ts' }],
  },
  {
    name: 'line-figure',
    title: 'Line figure',
    description: 'The frame the line figures are drawn in: theme, pointer, keys and autoplay.',
    dependencies: [],
    registryDependencies: ['utils', 'iso', 'use-motion-safe', 'use-on-screen'],
    files: [{ path: 'registry/ui/line-figure.tsx', type: 'registry:ui' }],
  },
  {
    name: 'use-media-query',
    title: 'useMediaQuery',
    description: 'Live result of a CSS media query.',
    dependencies: [],
    registryDependencies: [],
    files: [{ path: 'registry/hooks/use-media-query.ts', type: 'registry:hook', target: '@hooks/wefik/use-media-query.ts' }],
  },
  {
    name: 'use-motion-safe',
    title: 'useMotionSafe',
    description: 'False when the user asks for reduced motion.',
    dependencies: [],
    registryDependencies: ['use-media-query'],
    files: [{ path: 'registry/hooks/use-motion-safe.ts', type: 'registry:hook', target: '@hooks/wefik/use-motion-safe.ts' }],
  },
  {
    name: 'use-fine-pointer',
    title: 'useFinePointer',
    description: 'True for mouse and trackpad users.',
    dependencies: [],
    registryDependencies: ['use-media-query'],
    files: [{ path: 'registry/hooks/use-fine-pointer.ts', type: 'registry:hook', target: '@hooks/wefik/use-fine-pointer.ts' }],
  },
  {
    name: 'range',
    title: 'Range helpers',
    description: 'Clamping, snapping and positions along a slider track.',
    dependencies: [],
    registryDependencies: [],
    files: [{ path: 'registry/lib/range.ts', type: 'registry:lib', target: '@lib/wefik/range.ts' }],
  },
  {
    name: 'use-range',
    title: 'useRange',
    description: 'The shared behaviour of the sliders: a controlled or uncontrolled value, pointer dragging, keys and ARIA, and an eased position.',
    dependencies: ['motion'],
    registryDependencies: ['use-motion-safe', 'range', 'springs'],
    files: [{ path: 'registry/hooks/use-range.ts', type: 'registry:hook', target: '@hooks/wefik/use-range.ts' }],
  },
  {
    name: 'springs',
    title: 'Springs',
    description: 'Shared spring presets.',
    dependencies: [],
    registryDependencies: [],
    files: [{ path: 'registry/lib/springs.ts', type: 'registry:lib', target: '@lib/wefik/springs.ts' }],
  },
  {
    name: 'color',
    title: 'Color helpers',
    description: 'Parses, writes and lays out colours for the colour picker.',
    dependencies: [],
    registryDependencies: [],
    files: [{ path: 'registry/lib/color.ts', type: 'registry:lib', target: '@lib/wefik/color.ts' }],
  },
  {
    name: 'use-on-screen',
    title: 'useOnScreen',
    description: 'True while an element is in the viewport.',
    dependencies: [],
    registryDependencies: [],
    files: [{ path: 'registry/hooks/use-on-screen.ts', type: 'registry:hook', target: '@hooks/wefik/use-on-screen.ts' }],
  },
  {
    name: 'use-raf-loop',
    title: 'useRafLoop',
    description: 'A frame loop that pauses in hidden tabs.',
    dependencies: [],
    registryDependencies: [],
    files: [{ path: 'registry/hooks/use-raf-loop.ts', type: 'registry:hook', target: '@hooks/wefik/use-raf-loop.ts' }],
  },
  {
    name: 'use-shader-canvas',
    title: 'useShaderCanvas',
    description: 'Draws a fragment shader with a fallback flag.',
    dependencies: [],
    registryDependencies: ['use-raf-loop', 'shader'],
    files: [{ path: 'registry/hooks/use-shader-canvas.ts', type: 'registry:hook', target: '@hooks/wefik/use-shader-canvas.ts' }],
  },
  {
    name: 'shader',
    title: 'Shader helpers',
    description: 'Compiles a full-screen fragment shader.',
    dependencies: [],
    registryDependencies: [],
    files: [{ path: 'registry/lib/shader.ts', type: 'registry:lib', target: '@lib/wefik/shader.ts' }],
  },
  {
    name: 'glass',
    title: 'Glass optics',
    description: 'Displacement maps and limits for liquid glass.',
    dependencies: [],
    registryDependencies: [],
    files: [{ path: 'registry/lib/glass.ts', type: 'registry:lib', target: '@lib/wefik/glass.ts' }],
  },
  {
    name: 'use-refraction',
    title: 'useRefraction',
    description: 'Decides whether a small glass part refracts, and builds its map.',
    dependencies: [],
    registryDependencies: ['glass', 'use-on-screen', 'use-media-query'],
    files: [{ path: 'registry/hooks/use-refraction.ts', type: 'registry:hook', target: '@hooks/wefik/use-refraction.ts' }],
  },
  {
    name: 'glass-surface',
    title: 'Glass surface',
    description: 'The glass layers the Glass components are built on.',
    dependencies: [],
    registryDependencies: ['utils', 'use-refraction', 'use-media-query'],
    files: [{ path: 'registry/ui/glass-surface.tsx', type: 'registry:ui' }],
  },
]
