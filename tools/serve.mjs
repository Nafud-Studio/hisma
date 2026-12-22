/** Serves this folder for the test pages:  node tools/serve.mjs  then open http://localhost:4188/tests/ */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const port = Number(process.env.PORT ?? 4188)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost')
  let path = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '')
  if (path.endsWith('/')) path += 'index.html'
  const headers = { 'cache-control': 'no-store', 'content-type': types[extname(path)] ?? 'application/octet-stream' }
  try {
    let body = await readFile(join(root, path))
    if (path.startsWith('/extension/') && path.endsWith('.html')) {
      // Same rules a real extension page runs under, plus a stand-in for the browser's extension features.
      const manifest = JSON.parse(await readFile(join(root, 'extension/manifest.json')))
      headers['content-security-policy'] = manifest.content_security_policy.extension_pages
      body = String(body).replace('<head>', '<head><script src="/tests/browser-stand-in.js"></script>')
    }
    if (path.startsWith('/extension/core/')) headers['access-control-allow-origin'] = '*'
    response.writeHead(200, headers).end(body)
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain' }).end('Not found')
  }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/tests/`))
