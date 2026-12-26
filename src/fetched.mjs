// Fetches the new version into a folder, and keeps it only when it is whole and what GitHub says it is.
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { open, rename, rm, stat } from 'node:fs/promises'
import path from 'node:path'
const sumOf = async (f) => { const h = createHash('sha256'); for await (const c of createReadStream(f)) h.update(c); return h.digest('hex') }
export async function fetched(file, dir, get, tell, signal) {
  const to = path.join(dir, file.name), part = to + '.part'; if ((await stat(to).catch(() => null))?.size === file.size && (await sumOf(to)) === file.sum) return to
  const r = await get(file.url, { signal }).catch(() => { throw Error(signal?.aborted ? 'Stopped.' : 'The download could not start. Is this computer online?') }); if (!r.ok) throw Error(`GitHub answered with error ${r.status}.`)
  const h = createHash('sha256'), out = await open(part, 'w'); let n = 0, told = 0
  try {
    try { for await (const c of r.body) { n += c.length; if (n > file.size) break; h.update(c); await out.writeFile(c); if (Date.now() - told > 200) { told = Date.now(); tell(n / file.size) } } } catch (e) { throw Error(signal?.aborted ? 'Stopped.' : /ENOSPC/.test(e.code || '') ? 'The disk is full.' : 'The download broke off. Try again.') }
    finally { await out.close() }
    if (n !== file.size || h.digest('hex') !== file.sum) throw Error('The download is not whole. Try again.')
    await rm(to, { force: true }); await rename(part, to); tell(1); return to
  } catch (e) { await rm(part, { force: true }).catch(() => {}); throw e }
}
