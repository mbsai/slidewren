// Keeps every open deck in this browser as you work, so closing the window loses nothing.
import { S, on, fire, say, save, state, thumbs } from './app.js'
import { Deck } from './deck.js'
import { Source } from './source.mjs'
import { later } from './dom.js'
import { picture } from './see.js'

let db; const ask = (r) => new Promise((yes, no) => { r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error) })
const open = () => (db ??= new Promise((yes, no) => { const r = indexedDB.open('forma-9', 1); r.onupgradeneeded = () => { r.result.createObjectStore('decks', { keyPath: 'id' }); r.result.createObjectStore('assets') }; r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error) }))
const store = async (name, mode = 'readonly') => (await open()).transaction(name, mode).objectStore(name)
let sizes = new Map()
export async function keep() {
  const d = S.deck; if (!d || S.gone === d.id) return true; const s = d.source, had = { handle: S.handle || null, stamp: S.stamp || 0, slide: S.cur, list: S.list?.slides } /* all taken now: another deck may be open before this is written */
  try {
    if (sizes.get(d.id) !== s.assets.size) { await ask((await store('assets', 'readwrite')).put([...s.assets], d.id)); sizes.set(d.id, s.assets.size) }
    if (sizes.get(d.id + ':files') !== d.files.size) { await ask((await store('assets', 'readwrite')).put([...d.files], d.id + ':files')); sizes.set(d.id + ':files', d.files.size) }
    for (const k of ['first', 'sent', 'doc']) if (sizes.get(d.id + ':' + k) !== d[k]) { const v = d[k]; await ask((await store('assets', 'readwrite')).put(v, d.id + ':' + k)); sizes.set(d.id + ':' + k, v) }
    const past = []; let room = 6e6; for (const p of [...d.past].reverse()) { room -= p.keep.text.length; if (room < 0 || past.length > 60) break; past.unshift({ label: p.label, key: p.key, slide: p.slide, at: p.at, text: p.keep.text, where: Int32Array.from(p.keep.where.flat()), next: p.keep.next }) }
    await ask((await store('decks', 'readwrite')).put({ id: d.id, name: s.name, enc: s.enc, text: s.text, where: s.keep().where, next: s.next, mark: s.mark, saved: d.saved, at: Date.now(), slide: had.slide, slides: had.list?.length || 0, sel: d.sel || '', title: had.list?.[0]?.title || '', past, handle: had.handle, stamp: had.stamp })); fire('kept', true); return true
  } catch (e) { if (e.name === 'DataCloneError' && S.handle) { S.handleKept = false } fire('kept', false); return false }
}
S.keep = keep; on('kept', (yes) => { S.kept = yes; state(); if (!yes && S.deck?.dirty && !S.deck.warned) { S.deck.warned = true; say('This browser does not let Slidewren keep a copy of your work. Save the file now and then, and before you close this window.', ['Save', () => save()], 0) } })
const soon = later(keep, 700); on('changed', soon); on('saved', soon); on('open', soon); on('stale', soon)
addEventListener('visibilitychange', () => { if (document.hidden) { soon.stop(); keep() } })
/* a small picture of the first slide, for the first page */
const shoot = later(async () => { const d = S.deck; if (!d || S.gone === d.id) return; try { const u = await picture(0, 640); if (u && S.deck === d) await ask((await store('assets', 'readwrite')).put(u, d.id + ':shot')) } catch {} }, 900)
on('pictured', (k) => { if (S.deck && k === thumbs.key(0)) shoot() })
export async function shot(id) { try { return (await ask((await store('assets')).get(id + ':shot'))) || '' } catch { return '' } }
export async function recent() { try { return (await ask((await store('decks')).getAll())).sort((a, b) => b.at - a.at) } catch { return [] } }
export async function again(rec) {
  const assets = new Map((await ask((await store('assets')).get(rec.id))) || []), s = new Source(rec.text, { assets, enc: rec.enc, name: rec.name }); if (rec.where) { s.back({ text: rec.text, where: rec.where, next: rec.next }); s.mark = rec.mark || s.mark } const more = async (k) => ask((await store('assets')).get(rec.id + ':' + k)), first = (await more('first')) || { text: rec.base ?? rec.saved, where: [], next: 1 }, d = new Deck(s, { first, id: rec.id }); d.saved = rec.saved; d.sel = rec.sel || ''; d.sent = (await more('sent')) || []; const paper = await more('doc'); if (paper) { d.doc = paper; sizes.set(d.id + ':doc', paper) } sizes.set(d.id + ':first', d.first); sizes.set(d.id + ':sent', d.sent); d.stamp = rec.stamp || 0; for (const [k, v] of (await ask((await store('assets')).get(rec.id + ':files'))) || []) d.files.set(k, v); sizes.set(d.id, assets.size)
  d.past = (rec.past || []).map((p) => ({ label: p.label, key: p.key, slide: p.slide, at: p.at, keep: { text: p.text, where: Array.from({ length: (p.where?.length || 0) / 2 }, (_, i) => [p.where[2 * i], p.where[2 * i + 1]]), next: p.next || 1 } })); return d
}
/* a file that was worked on before comes back with everything that can be undone, if nothing else has changed it since */
S.known = async (handle, file) => {
  for (const r of await recent()) { if (!r.handle?.isSameEntry || !(await r.handle.isSameEntry(handle).catch(() => false))) continue; if (r.stamp === file.lastModified) return { deck: await again(r), at: r.slide }; if (r.text === r.saved) await forget(r.id) } return null
}
/* the changes that are in no file go, the deck and its file stay in the list */
export async function asSaved(d) { const r = await ask((await store('decks')).get(d.id)); if (r) await ask((await store('decks', 'readwrite')).put({ ...r, text: d.saved, saved: d.saved, where: null, past: [], sel: '' })) }
export async function forget(id) { await ask((await store('decks', 'readwrite')).delete(id)); for (const k of ['', ':files', ':first', ':sent', ':doc', ':shot']) { await ask((await store('assets', 'readwrite')).delete(id + k)); sizes.delete(id + k) } }
