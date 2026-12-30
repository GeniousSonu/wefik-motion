'use client'

import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'

/** The examples that run on a guide's page. Each is loaded with its page only, and shown there as it stands in its file. */
export const examples: Record<string, ComponentType> = {
  'agent-card': dynamic(() => import('./agent-card')),
  animate: dynamic(() => import('./animate')),
  'both-themes': dynamic(() => import('./both-themes')),
  'brand-button': dynamic(() => import('./brand-button')),
  budget: dynamic(() => import('./budget')),
  'card-ease': dynamic(() => import('./card-ease')),
  concepts: dynamic(() => import('./concepts')),
  'customised-buttons': dynamic(() => import('./customised-buttons')),
  flow: dynamic(() => import('./flow')),
  'first-button': dynamic(() => import('./first-button')),
  'many-dots': dynamic(() => import('./many-dots')),
  'motion-switch': dynamic(() => import('./motion-switch')),
  preset: dynamic(() => import('./preset')),
  'pricing-section': dynamic(() => import('./pricing-section')),
  menu: dynamic(() => import('./menu')),
  scroll: dynamic(() => import('./scroll')),
  springs: dynamic(() => import('./springs')),
  'theme-button': dynamic(() => import('./theme-button')),
  'time-machine': dynamic(() => import('./time-machine')),
  timeline: dynamic(() => import('./timeline')),
  welcome: dynamic(() => import('./welcome')),
}
