import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Templates was announced and never filled; finished pages now live under Landing pages.
  redirects: async () => [{ source: '/templates', destination: '/landing-pages', permanent: true }],
}

export default nextConfig
