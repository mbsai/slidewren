// Free 3D models from polyhaven.com (CC0: free for any use, without a credit). Asked for only when this window is opened, and only the shape and its colours are loaded.
import { $, el, plural } from './dom.js'
import { on, say } from './app.js'
import { baked } from './toys.js'
const API = 'https://api.polyhaven.com', PIC = (k) => `https://cdn.polyhaven.com/asset_img/thumbs/${encodeURIComponent(k)}.png?width=200&height=200`
let list = null
const get = async (url, as = 'json') => { const c = new AbortController(), t = setTimeout(() => c.abort(), 40000); try { const r = await fetch(url, { signal: c.signal, referrerPolicy: 'no-referrer', credentials: 'omit' }); if (!r.ok) throw Error(); return as === 'json' ? await r.json() : new Uint8Array(await r.arrayBuffer()) } catch { throw Error('polyhaven.com could not be reached. Check the internet connection and try again.') } finally { clearTimeout(t) } }
const ours = (u) => /^https:\/\/dl\.polyhaven\.(org|com)\//.test(u)
/* one model: its .gltf, and beside it what the reader asks for */
export async function fetchModel(key, name) {
  const F = (await get(`${API}/files/${encodeURIComponent(key)}`)).gltf, r = F?.['1k'] || F?.[Object.keys(F || {}).sort((a, b) => parseInt(a) - parseInt(b))[0]], g = r?.gltf; if (!g?.url || !ours(g.url)) throw Error('This model cannot be opened.')
  const main = await get(g.url, 'bytes'), J = JSON.parse(new TextDecoder().decode(main)), used = new Set((J.buffers || []).map((b) => b.uri)); for (const m of J.materials || []) { const t = m.pbrMetallicRoughness?.baseColorTexture ?? m.extensions?.KHR_materials_pbrSpecularGlossiness?.diffuseTexture, im = t && J.images[J.textures[t.index]?.source]; if (im?.uri) used.add(im.uri) }
  const files = await Promise.all([...used].filter((u) => u && !/^data:/.test(u)).map(async (u) => { const x = g.include?.[decodeURIComponent(u)] || g.include?.[u]; if (!x || !ours(x.url)) throw Error('This model cannot be opened.'); return { name: decodeURIComponent(u), bytes: await get(x.url, 'bytes') } }))
  return baked([{ name: key + '.gltf', bytes: main }, ...files], name)
}
export function library({ take }) {
  const find = el('input', { type: 'search', 'aria-label': 'Find a model', placeholder: 'Chair, camera, tree, rock…', spellcheck: 'false' }), grid = el('div.modelgrid'), note = el('p.note', { role: 'status' }), more = el('button.wide', { type: 'button', hidden: true, onclick: () => { many += 48; show() } }, 'Show more'); let many = 48, busy = false
  const d = el('dialog.library', el('h2', 'Free 3D models'), el('p.note', 'From ', el('a', { href: 'https://polyhaven.com/models', target: '_blank', rel: 'noopener' }, 'Poly Haven'), '. Free for any use. A model you choose is stored in the deck, so it also shows without the internet.'), find, el('div.scroll', grid, more), el('div.row', note, el('button', { type: 'button', onclick: () => shut() }, 'Cancel'))), shut = () => { d.close(); d.remove() }
  const choose = async (x, b) => { if (busy) return; busy = true; b.setAttribute('aria-busy', 'true'); note.textContent = `Loading ${x.name}…`; try { const m = await fetchModel(x.key, x.name); if (!d.open) return; shut(); take(m) } catch (e) { note.textContent = e.message } finally { busy = false; b.removeAttribute('aria-busy') } }
  const show = () => { const W = find.value.toLowerCase().trim().split(/\s+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w)), L = list.filter((x) => W.every((w) => x.words.includes(w))); if (W.length) L.sort((a, b) => W.every((w) => b.name.toLowerCase().includes(w)) - W.every((w) => a.name.toLowerCase().includes(w)))
    note.textContent = L.length ? plural(L.length, 'model') : 'No model has that name. Try a simpler word.'; more.hidden = L.length <= many; grid.replaceChildren(...L.slice(0, many).map((x) => { const b = el('button', { type: 'button', title: x.name, onclick: () => choose(x, b) }, el('img', { src: PIC(x.key), alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }), x.name); return b })) }
  const start = async () => { note.textContent = 'Loading the list…'; try { if (!list) { const A = await get(`${API}/assets?type=models`); list = Object.entries(A).map(([key, a]) => ({ key, name: a.name || key, many: a.download_count || 0, words: [a.name, key, ...(a.tags || []), ...(a.categories || []), a.category].join(' ').toLowerCase() })).sort((a, b) => b.many - a.many) } if (d.open) { show(); find.focus() } } catch (e) { note.textContent = e.message; grid.replaceChildren(el('button.wide', { type: 'button', onclick: start }, 'Try again')) } }
  find.oninput = () => { many = 48; if (list) show() }; find.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); $('button', grid)?.click() } }; d.addEventListener('cancel', (e) => { if (e.target === d) d.remove() }); document.body.append(d); d.showModal(); start()
}
on('library', library)
