#!/usr/bin/env node
// Create the bare skeleton of an app (no design, no visual components).
//   node scripts/new-app.mjs <slug> | --all
import fs from 'node:fs'
import path from 'node:path'
import { ROOT, readSites } from './lib.mjs'

const data = readSites()
const all = [data.hub, ...data.samples]
const want = process.argv[2] === '--all' ? all : all.filter((s) => s.slug === process.argv[2])
if (want.length === 0) {
  console.error('usage: node scripts/new-app.mjs <slug> | --all')
  process.exit(2)
}
const write = (file, text) => {
  if (fs.existsSync(file)) return
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text)
}
for (const s of want) {
  const dir = path.join(ROOT, 'apps', s.slug)
  write(path.join(dir, 'package.json'), JSON.stringify({
    name: `@rohit/${s.slug}`, version: '0.0.0', private: true,
    scripts: { dev: `next dev -p ${s.devPort}`, build: 'next build', typecheck: 'tsc --noEmit' },
    dependencies: { '@rohit/kit': '*', next: '16.5.3', react: '19.3.1', 'react-dom': '19.3.1' },
  }, null, 2) + '\n')
  write(path.join(dir, 'next.config.ts'), `import path from 'node:path'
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
`)
  write(path.join(dir, 'tsconfig.json'), JSON.stringify({
    extends: '../../tsconfig.base.json',
    compilerOptions: { plugins: [{ name: 'next' }], paths: { '@/*': ['./*'] } },
    include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts', '.next/dev/types/**/*.ts'],
    exclude: ['node_modules', 'out', 'assets-src', '.shots'],
  }, null, 2) + '\n')
  write(path.join(dir, 'site.ts'), `import { siteUrl } from '@rohit/kit/sites'

export const SLUG = '${s.slug}'
export const SITE_URL = siteUrl(SLUG)
`)
  write(path.join(dir, 'app/layout.tsx'), `import type { ReactNode } from 'react'
import './globals.css'

export const metadata = { title: '${s.slug}' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  )
}
`)
  write(path.join(dir, 'app/page.tsx'), `export default function Home() {
  return <main>${s.slug}: not built yet</main>
}
`)
  write(path.join(dir, 'app/not-found.tsx'), `export default function NotFound() {
  return <main>Page not found</main>
}
`)
  write(path.join(dir, 'app/globals.css'), `*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
body { margin: 0; }
img, picture, video, canvas, svg { display: block; max-width: 100%; }
`)
  write(path.join(dir, 'ASSETS.md'), `# Assets — ${s.slug}\n\n| File | What | Source | Author | Licence |\n|---|---|---|---|---|\n`)
  console.log('skeleton:', s.slug)
}
