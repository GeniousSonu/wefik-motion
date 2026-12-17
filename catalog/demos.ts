'use client'

import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'

type Demo = ComponentType<Record<string, unknown>>

// Loaded on demand, so one component page does not download every effect.
const load = (loader: () => Promise<{ default: ComponentType<never> }>) => dynamic(loader as () => Promise<{ default: Demo }>)

// Each demo receives the playground's current control values as props.
export const demos: Record<string, Demo> = {
  'magnetic-button': load(() => import('./magnetic-button/demo')),
  'liquid-metal-button': load(() => import('./liquid-metal-button/demo')),
  'push-button': load(() => import('./push-button/demo')),
  'text-scramble': load(() => import('./text-scramble/demo')),
  'character-reveal': load(() => import('./character-reveal/demo')),
  'animated-counter': load(() => import('./animated-counter/demo')),
  'cursor-spotlight': load(() => import('./cursor-spotlight/demo')),
  'tilt-card': load(() => import('./tilt-card/demo')),
  'glass-dock': load(() => import('./glass-dock/demo')),
  'aurora-background': load(() => import('./aurora-background/demo')),
  'image-trail': load(() => import('./image-trail/demo')),
  'image-dissolve': load(() => import('./image-dissolve/demo')),
  'color-picker': load(() => import('./color-picker/demo')),
  'glass-card': load(() => import('./glass-card/demo')),
  'glass-slider': load(() => import('./glass-slider/demo')),
  'glass-button': load(() => import('./glass-button/demo')),
  'glass-search': load(() => import('./glass-search/demo')),
  'glass-icons': load(() => import('./glass-icons/demo')),
  'glass-switch': load(() => import('./glass-switch/demo')),
  'step-slider': load(() => import('./step-slider/demo')),
  'liquid-slider': load(() => import('./liquid-slider/demo')),
  'elastic-slider': load(() => import('./elastic-slider/demo')),
  'dial-slider': load(() => import('./dial-slider/demo')),
  'dual-range': load(() => import('./dual-range/demo')),
  'waveform-slider': load(() => import('./waveform-slider/demo')),
  'level-slider': load(() => import('./level-slider/demo')),
}
