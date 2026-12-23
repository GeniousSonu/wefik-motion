import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  redirects: async () => [
    // Templates was announced and never filled; finished pages now live under Landing pages.
    { source: '/templates', destination: '/landing-pages', permanent: true },
    { source: '/docs', destination: '/docs/introduction', permanent: false },
    { source: '/docs/contributing', destination: '/docs/request-a-component', permanent: true },
  ],
  // Every guide is also there as plain Markdown, at its own address with .md after it.
  rewrites: async () => [{ source: '/docs/:slug(.*)\\.md', destination: '/markdown/:slug' }],
}

export default nextConfig
