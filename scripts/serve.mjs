#!/usr/bin/env node
// Serve a site's static export the way the host will: brotli/gzip, clean URLs, 404.html, long cache for hashed files.
//   node scripts/serve.mjs <slug> [port]
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { appDir, siteInfo } from './lib.mjs'

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.webmanifest': 'application/manifest+json', '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
  '.hdr': 'application/octet-stream', '.exr': 'application/octet-stream', '.ktx2': 'image/ktx2', '.wasm': 'application/wasm', '.map': 'application/json',
}
const COMPRESSIBLE = /\.(html|js|mjs|css|json|svg|txt|xml|webmanifest|glb|gltf|bin|map|wasm)$/

export function startServer(root, port) {
  const cache = new Map()
  const server = http.createServer((req, res) => {
    let pathname
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    } catch {
      res.writeHead(400).end()
      return
    }
    let file = path.join(root, pathname)
    if (!file.startsWith(root)) {
      res.writeHead(403).end()
      return
    }
    let status = 200
    const isDir = fs.existsSync(file) && fs.statSync(file).isDirectory()
    if (isDir && !pathname.endsWith('/')) {
      res.writeHead(308, { location: pathname + '/' + (new URL(req.url, 'http://x').search || '') }).end()
      return
    }
    if (isDir) file = path.join(file, 'index.html')
    if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file += '.html'
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      file = path.join(root, '404.html')
      status = 404
      if (!fs.existsSync(file)) {
        res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found')
        return
      }
    }
    const ext = path.extname(file).toLowerCase()
    const stat = fs.statSync(file)
    const headers = {
      'content-type': TYPES[ext] ?? 'application/octet-stream',
      'cache-control': pathname.startsWith('/_next/static/') ? 'public, max-age=31536000, immutable' : ext === '.html' ? 'public, max-age=0, must-revalidate' : 'public, max-age=86400',
      'x-content-type-options': 'nosniff',
    }
    const accept = String(req.headers['accept-encoding'] ?? '')
    if (COMPRESSIBLE.test(ext) && stat.size > 600) {
      const enc = accept.includes('br') ? 'br' : accept.includes('gzip') ? 'gzip' : null
      if (enc) {
        const key = `${file}:${stat.mtimeMs}:${enc}`
        let body = cache.get(key)
        if (!body) {
          const raw = fs.readFileSync(file)
          body = enc === 'br' ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 } }) : zlib.gzipSync(raw, { level: 6 })
          cache.set(key, body)
        }
        res.writeHead(status, { ...headers, 'content-encoding': enc, 'content-length': body.length, vary: 'Accept-Encoding' })
        res.end(req.method === 'HEAD' ? undefined : body)
        return
      }
    }
    // byte ranges (video)
    const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range ?? ''))
    if (range && status === 200) {
      const start = range[1] ? Number(range[1]) : 0
      const end = range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1
      res.writeHead(206, { ...headers, 'content-range': `bytes ${start}-${end}/${stat.size}`, 'accept-ranges': 'bytes', 'content-length': end - start + 1 })
      fs.createReadStream(file, { start, end }).pipe(res)
      return
    }
    res.writeHead(status, { ...headers, 'content-length': stat.size, 'accept-ranges': 'bytes' })
    if (req.method === 'HEAD') res.end()
    else fs.createReadStream(file).pipe(res)
  })
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => resolve(server))
  })
}

/** Start a server for a slug on its fixed port, or reuse one that is already running there. Returns { url, close }. */
export async function serveSlug(slug, portOverride) {
  const info = siteInfo(slug)
  const port = Number(portOverride ?? info.servePort)
  const root = path.join(appDir(slug), 'out')
  if (!fs.existsSync(path.join(root, 'index.html'))) {
    console.error(`No static export at apps/${slug}/out — run: npm run build -w apps/${slug}`)
    process.exit(1)
  }
  try {
    const server = await startServer(root, port)
    return { url: `http://127.0.0.1:${port}`, close: () => new Promise((r) => server.close(r)) }
  } catch (e) {
    if (e.code === 'EADDRINUSE') return { url: `http://127.0.0.1:${port}`, close: async () => {} }
    throw e
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const slug = process.argv[2]
  if (!slug) {
    console.error('usage: node scripts/serve.mjs <slug> [port]')
    process.exit(2)
  }
  const { url } = await serveSlug(slug, process.argv[3])
  console.log(`Serving apps/${slug}/out at ${url}  (Ctrl+C to stop)`)
}
