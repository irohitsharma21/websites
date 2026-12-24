import path from 'node:path'
import type { NextConfig } from 'next'

const config: NextConfig = {
  output: 'export', // plain static files in ./out — can be moved to any host
  trailingSlash: true,
  images: { unoptimized: true }, // images are pre-sized with scripts/img.mjs
  transpilePackages: ['@rohit/kit'],
  reactStrictMode: true,
  devIndicators: false,
  turbopack: { root: path.join(__dirname, '../..') },
}

export default config
