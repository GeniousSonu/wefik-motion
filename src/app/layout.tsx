import type { Metadata, Viewport } from 'next'
import { Big_Shoulders, Geist, Geist_Mono } from 'next/font/google'
import { Header } from '@/components/docs/Header'
import { instrumentSerif, jetbrainsMono, sora, spaceGrotesk } from '../fonts'
import { SiteHeader } from '@/components/docs/SiteHeader'
import { githubRepo } from '@/lib/github'
import { siteName, siteUrl } from '@/lib/seo'
import { themeScript } from '@/lib/theme'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const shoulders = Big_Shoulders({ subsets: ['latin'], variable: '--font-shoulders', adjustFontFallback: false })

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: siteName, template: `%s · ${siteName}` },
  description: 'Animated React components you can install one at a time.',
  applicationName: siteName,
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const github = await githubRepo()
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${shoulders.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${sora.variable} ${instrumentSerif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans antialiased">
        <SiteHeader>
          <Header github={github} />
        </SiteHeader>
        {children}
      </body>
    </html>
  )
}
