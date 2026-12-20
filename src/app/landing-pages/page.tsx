import type { Metadata } from 'next'
import { ComingSoon } from '@/components/docs/ComingSoon'

export const metadata: Metadata = { title: 'Landing Page' }

export default function LandingPagePage() {
  return <ComingSoon title="Landing Page">Ready-made landing pages that put the backgrounds, text effects and buttons together.</ComingSoon>
}
