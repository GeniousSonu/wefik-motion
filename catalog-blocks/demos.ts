'use client'

import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'

// Loaded on demand, so one block's preview does not download the others.
export const blockDemos: Record<string, ComponentType> = {
  mosaic: dynamic(() => import('./mosaic/demo')),
  spindle: dynamic(() => import('./spindle/demo')),
  showreel: dynamic(() => import('./showreel/demo')),
  'dust-works': dynamic(() => import('./dust-works/demo')),
  stillwater: dynamic(() => import('./stillwater/demo')),
  'hero-split': dynamic(() => import('./hero-split/demo')),
  'hero-centered': dynamic(() => import('./hero-centered/demo')),
  'feature-bento': dynamic(() => import('./feature-bento/demo')),
  'pricing-table': dynamic(() => import('./pricing-table/demo')),
  'faq-section': dynamic(() => import('./faq-section/demo')),
  'quotes-section': dynamic(() => import('./quotes-section/demo')),
  'stats-band': dynamic(() => import('./stats-band/demo')),
  'cta-banner': dynamic(() => import('./cta-banner/demo')),
  'contact-section': dynamic(() => import('./contact-section/demo')),
  'site-footer': dynamic(() => import('./site-footer/demo')),
  'launch-page': dynamic(() => import('./launch-page/demo')),
  'studio-page': dynamic(() => import('./studio-page/demo')),
  'event-page': dynamic(() => import('./event-page/demo')),
}
