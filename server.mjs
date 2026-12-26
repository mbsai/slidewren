// Opens Slidewren in your browser and passes requests on to AI services that refuse to talk to a page. Nothing is written down.
import http from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
/* a launcher that has been open for days still answers with the newest code */
const code = async (f) => import(`./src/${f}.mjs?` + (await stat(new URL(`src/${f}.mjs`, import.meta.url))).mtimeMs)
const host = '127.0.0.1', port = +process.env.PORT || 47849, home = `http://${host}:${port}`, file = fileURLToPath(new URL('Slidewren.html', import.meta.url))
/* the answer goes out line by line. When the page stops listening, the work stops too */
const lines = (res) => { const stop = new AbortController(); res.on('close', () => stop.abort()); res.writeHead(200, { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store' }); return { stop: stop.signal, say: (x) => res.write(JSON.stringify(x) + '\n') } }
const server = http.createServer(async (req, res) => {
  const no = (code, text) => { res.writeHead(code, { 'Content-Type': 'text/plain' }); res.end(text) }
  if (req.headers.host !== `${host}:${port}` || (req.headers.origin && req.headers.origin !== home)) return no(403, 'Only for Slidewren on this computer.')
  if (req.method === 'GET' && req.url === '/') { try { const page = (await readFile(file, 'utf8')).replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta name="forma-relay" content="1">'); res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY' }); return res.end(page) } catch { return no(500, 'Slidewren.html is missing. Run: node build.mjs') } }
  if (req.method === 'POST' && req.url === '/read' && req.headers.origin === home && req.headers['content-type'] === 'application/octet-stream') {
    const { stop, say } = lines(res); await (await code('host')).read(req, req.headers['x-forma-name'], stop, say, code); return res.end()
  }
  if (req.method !== 'POST' || req.url !== '/ai' || req.headers.origin !== home || req.headers['content-type'] !== 'application/json') return no(404, 'Nothing here.')
  const { stop, say } = lines(res); await (await code('host')).ai(req, stop, say, code); res.end()
})
server.on('error', (e) => { if (e.code === 'EADDRINUSE') { console.log('Slidewren is already running.'); if (process.argv.includes('--open')) spawn('open', [home]) } else console.error(e.message) })
server.listen(port, host, () => { console.log(`Slidewren is at ${home}. Leave this window open while you use it. Control-C stops it.`); if (process.argv.includes('--open')) spawn('open', [home]) })
