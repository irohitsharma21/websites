// Local test server: the same function behind plain node:http.  npm run dev  ->  POST http://localhost:8788/api/voice-token
import http from 'node:http'
import handler from './handler.mjs'

const port = Number(process.env.PORT || 8788)
const server = http.createServer((req, res) => {
  req.resume() // the body is never read
  const path = (req.url || '/').split('?')[0]
  if (path !== '/api/voice-token') {
    res.writeHead(404, { 'Content-Type': 'application/json' })
    return res.end('{"error":"not_found"}')
  }
  handler(req, res)
})
server.requestTimeout = 10_000
server.headersTimeout = 8_000
server.listen(port, () => console.log(JSON.stringify({ ev: 'start', port })))
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => server.close(() => process.exit(0)))
