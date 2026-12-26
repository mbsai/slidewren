// Looking for a newer version, and fetching it. A stand-in for GitHub answers.  node tests/update.mjs
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { latest, newer, RELEASES } from '../src/update.mjs'
import { fetched } from '../src/fetched.mjs'
let bad = 0; const ok = (c, w, m = '') => { if (!c) bad++; console.log(c ? '  ok ' : 'WRONG ', w, c ? '' : m) }
ok(newer('v1.10.0', '1.9.9') && newer('1.0.1', '1.0.0') && !newer('1.0.0', '1.0.0') && !newer('0.9', '1.0.0') && !newer('v2-beta', '1.0.0') && !newer(undefined, '1.0.0'), 'knows which version is newer')
const body = Buffer.from('x'.repeat(300000)), sum = createHash('sha256').update(body).digest('hex'), N = ['mac-arm64.dmg', 'windows-x64-setup.exe', 'linux-x64.deb', 'linux-x64.tar.gz'].map((x) => 'Slidewren-1.2.0-' + x)
const asset = (name, o) => ({ name, size: body.length, digest: 'sha256:' + sum, browser_download_url: `${RELEASES}/download/v1.2.0/${name}`, ...o }), says = (j, status = 200) => async () => new Response(JSON.stringify(j), { status }), rel = { tag_name: 'v1.2.0', body: 'New', assets: N.map((n) => asset(n)) }
for (const [sys, i] of [['darwin-arm64', 0], ['win32-x64', 1], ['win32-arm64', 1], ['linux-x64-deb', 2], ['linux-x64', 3]]) ok((await latest('1.0.0', sys, says(rel))).file?.name === N[i], `${sys} gets ${N[i]}`)
ok((await latest('1.0.0', 'darwin-x64', says(rel))).file === null && (await latest('1.0.0', undefined, says(rel))).version === '1.2.0', 'where no file fits, the page is offered'); ok((await latest('1.2.0', 'win32-x64', says(rel))).version === '', 'the newest version is told nothing'); ok((await latest('1.0.0', 'win32-x64', says({}, 404))).version === '', 'nor when there is no release')
for (const [w, o] of [['without a checksum', { digest: null }], ['from another address', { browser_download_url: 'https://example.com/a.dmg' }], ['with a path in its name', { name: '../../Slidewren-1.2.0-mac-arm64.dmg' }]]) ok((await latest('1.0.0', 'darwin-arm64', says({ ...rel, assets: [asset(N[0], o)] }))).file === null, `takes no file ${w}`)
const err = async (f) => { try { await f(); return '' } catch (e) { return e.message } }; ok(/online/.test(await err(() => latest('1.0.0', '', async () => { throw Error('x') }))) && /an hour/.test(await err(() => latest('1.0.0', '', says({}, 403)))), 'says why it cannot look')
const D = await mkdtemp(path.join(tmpdir(), 'slidewren-up-')), F = { name: N[0], url: 'u', size: body.length, sum }, S = []; let asked = 0; const give = (b) => async () => { asked++; return new Response(b) }
try {
  const to = await fetched(F, D, give(body), (n) => S.push(n)); ok((await readFile(to)).equals(body) && S.at(-1) === 1, 'fetches it whole'); asked = 0; await fetched(F, D, give(body), () => {}); ok(!asked, 'and not twice'); await writeFile(to, 'broken'); await fetched(F, D, give(body), () => {}); ok(asked === 1 && (await readFile(to)).equals(body), 'a broken one is replaced')
  await rm(to); for (const [w, b] of [['another file', Buffer.from('y'.repeat(300000))], ['half a file', body.subarray(0, 9)], ['too much', Buffer.concat([body, body])]]) ok(/not whole/.test(await err(() => fetched(F, D, give(b), () => {}))) && !(await readdir(D)).length, `keeps nothing of ${w}`)
  const c = new AbortController(); c.abort(); ok((await err(() => fetched(F, D, async () => { throw Error() }, () => {}, c.signal))) === 'Stopped.', 'can be stopped')
} finally { await rm(D, { recursive: true }) }
console.log(bad ? bad + ' wrong' : 'all right'); process.exit(bad ? 1 : 0)
