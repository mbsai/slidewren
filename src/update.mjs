// Is there a newer Slidewren? GitHub is asked, where its releases are. The question says nothing about you or your decks.
export const REPO = 'mbsai/slidewren', SITE = `https://github.com/${REPO}`, RELEASES = `${SITE}/releases`
const API = `https://api.github.com/repos/${REPO}/releases/latest`, LARGEST = 2e9
const parts = (v) => { const m = /^v?(\d+)\.(\d+)(?:\.(\d+))?$/.exec(String(v).trim()); return m && [+m[1], +m[2], +(m[3] || 0)] }
export const newer = (a, b) => { const x = parts(a), y = parts(b); if (!x || !y) return false; for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false }
const FITS = { 'darwin-arm64': /-mac-arm64\.dmg$/, 'win32-x64': /-windows-x64-setup\.exe$/, 'win32-arm64': /-windows-x64-setup\.exe$/, 'linux-x64-deb': /-linux-x64\.deb$/, 'linux-x64': /-linux-x64\.tar\.gz$/ }
/* have: the version that runs. sys: which file fits, or nothing in a browser → {version: ''} when there is nothing newer */
export async function latest(have, sys, get = fetch) {
  let r; try { r = await get(API, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(20000) }) } catch { throw Error('GitHub could not be reached. Is this computer online?') }
  if (r.status === 404) return { version: '' }; if (!r.ok) throw Error(r.status === 403 || r.status === 429 ? 'GitHub answers no more questions for now. Try again in an hour.' : `GitHub answered with error ${r.status}.`)
  const j = await r.json(); if (!newer(j.tag_name, have)) return { version: '' }
  const a = (j.assets || []).find((x) => FITS[sys]?.test(x.name)), sum = /^sha256:([0-9a-f]{64})$/.exec(a?.digest || '')?.[1]
  /* without its checksum a file is not fetched: then the page of the release has to do */
  const file = a && sum && String(a.browser_download_url).startsWith(`${RELEASES}/download/`) && /^[\w.-]+$/.test(a.name) && a.size < LARGEST ? { name: a.name, url: a.browser_download_url, size: a.size, sum } : null
  return { version: parts(j.tag_name).join('.'), news: String(j.body || '').slice(0, 4000), page: `${RELEASES}/latest`, file }
}
