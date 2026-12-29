// Asking for what is too big to do by hand. Copy and paste with any chat, or a key: both make the same request and read the answer the same way.
import { marksOf, remark, unsaid, SAID } from './slides.mjs'
import { mapsOut, mapsIn, MAPSAID } from './atlas.mjs'
import { $, el, icon, plural } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, src, slide, stopTyping } from './app.js'
import { Source, walk, textOf, tidy, isEl, said } from './source.mjs'
import { own } from './blank.mjs'
import { allRules, library, addCss } from './style.mjs'
import { insert } from './slides.mjs'
import { find, tokens } from './code.mjs'
import * as talk from './talk.mjs'
import { slidesLike } from './bring.mjs'
import { drawing } from './insert.js'
import { compare } from './compare.js'
import { drafted, askKitSlide, askWithin, askWhole } from './kit.mjs'
import { sizeOf } from './size.mjs'
import { flying, working } from './logo.js'
import { lessons, DRAWING, MOTION, SCIENCE, ISOMETRIC } from './skills.mjs'
import { worldOf, madeHere, ours, simple, groundOf, signs, lay, dress, supply, drawn, fitted, resize, eased, simple as plainly } from './again.js'
import { ORDERS, askOrders, readOrders, carry, slim, kept } from './orders.mjs'
import { askArrange } from './arrange.mjs'
import { offered, cropped } from './figures.js'
import { askPanels } from './letters-of.mjs'
import { passages, askPaper, askFigures } from './doc.mjs'
import { drop, usable } from './drops.js'
import { small } from './paper.js'
import { REBUILD, SCHEMA } from './skills.mjs'
import { ask as choose } from './files.js'
import FONTS from 'fonts'
import { closed } from './shot.js'
import { services, through, relayed, PROGRAMS, KEYS, MANY, EFFORTS } from './service.mjs'

const box = $('#ask'), free = () => S.list?.how === 'file', slideIds = () => (free() ? S.list.slides.map((s) => s.id) : [])
let how = 'slide', about = true, key = null, busy = null, trouble = null, copied = false, last = '', files = [], told = '', along = true

/* ---------- what goes along with the request ---------- */
const group = (s, R) => { let out = '', open = ''; for (const r of R) { const m = r.media.join(' { '); if (m !== open) { if (open) out += '\n' + '}'.repeat(open.split(' { ').length); if (m) out += '\n' + m + ' {'; open = m } out += '\n' + s.text.slice(r.start, r.end).trim() } return (open ? out + '\n' + '}'.repeat(open.split(' { ').length) : out).trim() }
async function styles(i) {
  const s = src(), R = allRules(s), sel = R.filter((r) => r.selector), hits = await S.stage.ask('test', { within: i, selectors: sel.map((r) => r.selector) }), on = new Set(sel.filter((_, k) => hits[k])), text = [...on].map((r) => s.text.slice(r.open, r.close)).join('\n') + (free() ? s.html(s.node(slide().id)) : '')
  return R.filter((r) => on.has(r) || (r.at === 'keyframes' && new RegExp(`(?<![\\w-])${r.name}(?![\\w-])`).test(text)))
}
/* the parts of the deck's code that make what is on the screen */
async function parts() {
  const s = src(), texts = (await S.stage.ask('texts')).filter((t) => t.length > 3), code = S.deck.scripts().filter((x) => !library(s.text.slice(x.start, x.end))), spans = [], nest = new Map()
  const blocks = (x) => { if (!nest.has(x)) { const up = [], out = []; for (const t of tokens(s.text, x.start, x.end)) if (t.t === 'sign') { const c = s.text[t.start]; if ('{[('.includes(c)) up.push(t.start); else if ('}])'.includes(c)) { const a = up.pop(); if (a !== undefined) out.push([a, t.end]) } } nest.set(x, out) } return nest.get(x) }
  for (const t of texts) { const hits = find(s.text, code, t); if (hits.length > 3) continue; for (const h of hits) { const x = code.find((c) => h.start >= c.start && h.end <= c.end), around = blocks(x).filter(([a, b]) => a <= h.start && b >= h.end && b - a < 5000).sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0] || [h.start, h.end]; spans.push([Math.max(x.start, s.text.lastIndexOf('\n', around[0]) + 1, around[0] - 400), Math.min(x.end, (s.text.indexOf('\n', around[1]) + 1 || x.end), around[1] + 400)]) } }
  if (!spans.length) return null; const css = (await styles(0)).filter((r) => r.selector).map((r) => [r.start, r.end])
  const join = (L) => { L.sort((a, b) => a[0] - b[0]); const out = []; for (const x of L) { const l = out.at(-1); if (l && x[0] - l[1] < 120) l[1] = Math.max(l[1], x[1]); else out.push([...x]) } return out }
  let all = join([...spans, ...css]); if (all.reduce((n, [a, b]) => n + b - a, 0) > 70000) all = join(spans); return { spans: all, text: all.map(([a, b]) => s.text.slice(a, b).trim()).join('\n\n/* ---- another part of the file ---- */\n\n'), says: texts.join(' | ').slice(0, 1500) }
}
const remember = (rec) => { const d = S.deck, L = [rec, ...(d.sent || [])], asked = L.filter((x) => !x.answer).slice(0, 4), told = L.filter((x) => x.answer).slice(0, 2); d.sent = L.filter((x) => asked.includes(x) || told.includes(x)); fire('stale') }
let posed = null
/* what Slidewren knows about a picture of the deck: which figure of which paper it is */
const figOf = (tag) => /^forma:figure-/.test(tag) && S.deck.doc?.figs?.[+tag.slice(13) - 1], picOf = (tag) => figOf(tag) || S.deck.doc?.pics?.[tag]
/* panels and parts that an answer asks for become pictures of their own */
async function cut(text, s, no) {
  const put = (url, tag, panel) => { const n = s.add(url, 'picture'), was = picOf(tag); if (was) S.deck.doc = { ...S.deck.doc, pics: { ...S.deck.doc.pics, [n]: { name: was.name, text: was.text, letters: was.letters, ...(panel ? { panel } : {}) } } }; return n }
  const x = await cropped(text, (tag) => (figOf(tag) ? { url: figOf(tag).url, about: figOf(tag) } : s.assets.has(tag) && { url: s.assets.get(tag), about: picOf(tag) }), put); no?.push(...x.no)
  /* a whole figure of the document becomes a picture of the deck */
  return x.text.replace(/forma:figure-\d+/g, (tag) => { const f = figOf(tag); if (f) return put(f.url, tag); no?.push('The answer names a figure that the document does not have.'); return tag })
}
/* the figures with several panels, and what the paper says about what is asked */
async function known2(words, html, deck) {
  const s = src(), tags = [...new Set([...(html.match(/forma:picture-\d+/g) || []), ...files.map((f) => f.tag).filter(Boolean)])].slice(0, 24), many = [], are = []
  for (const tag of tags) { const p = picOf(tag), list = await offered(s.assets.get(tag), p || {}); if (list.length) many.push({ tag, name: p?.name || '', list }); if (p) are.push(`${tag} is ${p.name}${p.panel ? `, ${/^[a-l]$/i.test(p.panel) ? 'panel ' : ''}${p.panel}` : ''}`) }
  const figs = along ? (S.deck.doc?.figs || []).map((f, i) => ({ ...f, tag: `forma:figure-${i + 1}` })) : []; for (const f of figs) { const list = await offered(f.url, f); if (list.length && !many.some((m) => m.name === f.name)) many.push({ tag: f.tag, name: f.name, list }) }
  const doc = along && S.deck.doc?.body ? S.deck.doc : null, near = deck ? '' : tidy(said(s.node(slideIds()[S.cur]))) + ' ' + are.join(' '); return (are.length ? `\n\nPictures of the deck: ${are.join('. ')}.` : '') + (askFigures(figs) || (/forma:picture-\d/.test(s.text) ? '\n\nNever draw a copy of a plot that stands in a picture, and never make up points or values for one. If a picture, or a part of one, is missing for what I ask, say in a sentence which one I should add.' : '')) + askPanels(many) + (doc ? askPaper(doc, passages(doc, words, near)) : '')
}
async function request(words) {
  const s = src(), i = S.cur, n = S.list.slides.length, ids = slideIds(), size = S.list.size || [1920, 1080], p = about && S.picked[0]?.id && !S.picked[0].isSlide ? S.picked[0] : null, rec = { ...s.keep(), ids, at: i, slide: ids[i], how, when: Date.now() }
  const given = files.map((f) => ({ ...f, seen: !!key?.sees })), extra = (mine) => (free() ? '\n\n' + askOrders({ fonts: FONTS.map((f) => f.name), kit: mine, n }) : '') + talk.askFiles(given)
  const V = await views(words); let text = ''; if (how !== 'deck' && !free()) { const c = how === 'slide' && (await parts()); if (c) { rec.how = 'code'; rec.spans = c.spans; text = talk.askCode({ words, parts: c.text, says: c.says, n: i + 1 }) } else rec.how = 'deck' }
  const mine = free() && madeHere(s), craft = lessons(words), more = craft.length ? '\n\n' + [...new Set(craft.includes(MOTION) || craft.some((x) => x === SCIENCE || x === ISOMETRIC) ? [DRAWING, ...craft] : craft)].join('\n\n') : ''
  if (!text && rec.how === 'slide') text = talk.askSlide({ words, more: free() && ours(s) && !p ? askWithin({ hand: !simple(s, ids[i]), words, pictures: signs, world: worldOf(s), high: sizeOf(s.text) }) : more, titles: S.list.slides.map((x) => x.title || 'No heading'), html: s.html(s.node(ids[i])), css: group(s, await styles(i)), size, picked: p && s.html(s.node(p.id)), n: i + 1, of: n })
  if (!text && rec.how === 'new' && free() && ours(s)) text = askKitSlide({ words, titles: S.list.slides.map((x) => x.title || 'No heading'), n: i + 1, look: own(s), pictures: signs, ground: groundOf(s, ids[i]), inside: tidy(said(s.node(ids[i]))).slice(0, 1500), world: worldOf(s), high: sizeOf(s.text) })
  if (!text && rec.how === 'new') text = talk.askNew({ words, more, html: s.html(s.node(ids[i])), css: group(s, await styles(i)), size, n: i + 1, titles: S.list.slides.map((x) => x.title || 'No heading') })
  if (!text && mine) text = askWhole({ words, n, slides: slim(s, ids), fixed: ids.flatMap((id, k) => (plainly(s, id) ? [] : [k + 1])), pictures: signs, world: worldOf(s), high: sizeOf(s.text) })
  if (!text) text = talk.askDeck({ words, text: talk.light(s).text, n, more }); if (free() && (rec.how === 'slide' || /\b(re-?)?(arrange|align|line (it|them|these|everything) up|tidy)/i.test(words))) text += askArrange(await S.stage.ask('pieces', { i }), i + 1); if (free()) text += await known2(words, rec.how === 'deck' ? s.text : s.html(s.node(ids[i])), rec.how === 'deck'); text += extra(mine) + askViews(V, files.some((f) => f.tag)) + `\n\nOnce more, what I ask: ${words.trim()}\n`; rec.words = words; text = mapsOut(unsaid(text)); if (text.includes('"outline:')) text += MAPSAID; posed = { text, rec, views: V }; return posed
}
export async function copyText(t) { try { await navigator.clipboard.writeText(t); return true } catch { const a = el('textarea', { style: { position: 'fixed', opacity: '0' } }); a.value = t; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy') } catch {} a.remove(); return ok } }
/* for when a browser will not let a page fill the clipboard */
export const byHand = (t) => { const a = el('textarea', { rows: 14, readonly: true, 'aria-label': 'The request' }); a.value = t; const d = el('dialog.wideone', el('h2', 'Copy this yourself'), el('p', 'Your browser did not let Slidewren copy it for you. Select all, copy, and paste it into your chat.'), a, el('div.row', el('button.main', { type: 'button', onclick: () => { d.close(); d.remove() } }, 'Done'))); document.body.append(d); d.showModal(); a.select() }
async function copy() {
  await stopTyping()
  const w = field.value.trim(); if (!w) return ask(); trouble = null; try { const { text, rec } = await request(w); if (!(await copyText(text))) byHand(text); remember(rec); copied = true; draw(); paste.focus() } catch (e) { trouble = { text: e.message }; draw() }
}
const ask = () => { field.focus(); field.placeholder = 'Write here what should change, then press the button.' }

/* ---------- with a key ---------- */
async function send() {
  await stopTyping()
  const w = field.value.trim(); if (!w) return ask(); if (!key?.model) return setKey(true); trouble = null; const stop = new AbortController(); busy = { stop, n: 0, at: Date.now() }; draw()
  const tick = setInterval(() => { const t = $('.wait p', box); if (t) t.textContent = waiting() }, 500)
  try { const { text, rec } = await request(w); remember(rec); const all = await written(text, stop.signal, (_, all) => { if (busy) busy.n = all.length }, seen()); busy.read = true; draw(); await take(all) }
  catch (e) { busy = null; if (e.message !== 'Stopped.') trouble = { text: e.message } } finally { clearInterval(tick); busy = null; draw() }
}
/* one request to the model that is connected */
export const written = (text, signal, more, pics) => { const k = key, over = working('The AI is working'); return through('write', k, { model: k.model, text, most: k.most, effort: k.effort, pictures: pics }, signal, more, () => { k.effort = ''; const was = known.get(k.service); if (was?.model === k.model) was.effort = ''; say(`${k.name} does not take that effort, so it answers with its own.`, null, 6000); tellKey() }).finally(over) }
const waiting = () => { const t = Math.round((Date.now() - busy.at) / 1000); return busy.read ? 'The answer is here. Slidewren is trying it on the slides…' : busy.n ? `Writing the answer, ${busy.n.toLocaleString()} letters so far…` : `Waiting for ${key.name || 'the service'}, ${t} s…` }
/* every service connected in this window. Nothing of this is written down anywhere */
const known = new Map(), tellKey = () => { draw(); fire('key', key) }
export function setKey(then) {
  const pick = el('select', { 'aria-label': 'Service' }, (relayed ? [true, false] : [false, true]).map((own) => el('optgroup', { label: own ? 'Your own plan, no key' : 'With a key' }, Object.entries(services).filter(([k]) => PROGRAMS.has(k) === own).map(([k, [n]]) => el('option', { value: k }, n))))), code = el('input', { type: 'password', autocomplete: 'off', 'aria-label': 'Key', placeholder: 'Paste your key', spellcheck: 'false' }), url = el('input', { 'aria-label': 'Address', placeholder: 'https://…/v1', spellcheck: 'false' })
  const find = el('input', { type: 'search', 'aria-label': 'Find a model', placeholder: 'Find a model, or write its exact name', spellcheck: 'false' }), list = el('select', { 'aria-label': 'Model', size: 9 }), hard = el('select', { 'aria-label': 'Effort' }), hardly = el('label', 'Effort', hard), msg = el('p.note', { role: 'status' }), go = el('button.main', { type: 'button' }), off = el('button', { type: 'button' }, 'Disconnect'), where = el('p.where'), place = el('label', 'Address', url), part = el('div.stack', find, list, hardly); const no = el('button', { type: 'button', onclick: () => shut() }, 'Cancel'); let found = [], on = false, n = 0
  const who = () => ({ service: pick.value, key: code.value.trim(), base: url.value.trim() }), shut = () => { d.close(); d.remove() }
  const models = () => { const q = find.value.trim(), L = found.filter((m) => !q || (m.name + ' ' + m.id).toLowerCase().includes(q.toLowerCase())), was = list.value, opt = (m) => el('option', { value: m.id, title: m.id }, m.name), F = L.filter((m) => m.free), O = L.filter((m) => !m.free), own = q && !found.some((m) => m.id === q) ? [el('option', { value: q }, `Use the name “${q}”`)] : []
    list.replaceChildren(...(F.length && O.length ? [el('optgroup', { label: 'Listed as free' }, F.map(opt)), el('optgroup', { label: MANY.has(pick.value) ? 'Others, A to Z' : 'Others' }, O.map(opt))] : L.map(opt)), ...own); list.value = [...list.options].some((o) => o.value === was) ? was : list.options[0]?.value || ''; efforts() }
  /* the levels the list gives for this model. A service with models of its own that does not say gets the three nearly all of them know */
  const efforts = (now = hard.value) => { const m = found.find((x) => x.id === list.value), L = m?.effort ? m.effort.levels : m && !MANY.has(pick.value) ? ['low', 'medium', 'high'] : [], usual = m?.effort?.usual; hardly.hidden = !L.length; hard.replaceChildren(el('option', { value: '' }, EFFORTS[usual] ? `As the model does it: ${EFFORTS[usual].split(':')[0].toLowerCase()}` : 'As the model does it'), ...L.map((k) => el('option', { value: k }, EFFORTS[k]))); hard.value = L.includes(now) ? now : '' }
  const HOW = { claudecode: ['Claude Code', 'claude', 'https://claude.com/claude-code'], codex: ['Codex', 'codex login', 'https://developers.openai.com/codex'], antigravity: ['Antigravity', 'agy login', 'https://antigravity.google'] }
  const shape = () => { const own = HOW[pick.value]; coded.hidden = !!own; about.textContent = own ? `Slidewren asks ${own[0]} on this computer, which you have signed in to with your account. It counts towards that plan and its limits. Slidewren never sees your login, and ${own[0]} gets no access to your files. What you ask, with the slide or deck it is about, goes to the company behind the model.` : KEYED; place.hidden = pick.value !== 'custom'; part.hidden = !on; go.textContent = on ? 'Use this model' : 'Connect'; no.textContent = on ? 'Close' : 'Cancel'; off.hidden = !known.has(pick.value); const h = KEYS[pick.value]; where.replaceChildren(...(own ? (relayed ? ['Not set up yet? Install ', el('a', { href: own[2], target: '_blank', rel: 'noreferrer noopener' }, own[0]), ', then sign in once: open a Terminal and type ', el('code', own[1]), '.', pick.value === 'antigravity' ? ' Google does not allow Antigravity to be used as a plain model service for another app, and may see this use that way. You decide.' : ''] : ['This works when Slidewren is started with “Open Slidewren.command”. In a page opened by itself it cannot reach other programs.']) : h ? ['You make a key at ', el('a', { href: 'https://' + h, target: '_blank', rel: 'noreferrer noopener' }, h), '. A chat subscription is not a key: for that, choose one of the programs under “Your own plan”.'] : ['Any service that works like OpenAI’s. Leave the key empty if it needs none.'])) }
  const load = () => { n++; const k = known.get(pick.value); code.value = k?.key || ''; url.value = k?.base || ''; found = k?.found || []; hard.replaceChildren(); on = !!k; find.value = ''; msg.textContent = ''; go.disabled = false; if (on) { models(); if (k.model) { if (![...list.options].some((o) => o.value === k.model)) { find.value = k.model; models() } list.value = k.model; efforts(k.effort || '') } } shape() }
  const use = () => { const id = list.value, m = found.find((x) => x.id === id); if (!id) return (msg.textContent = 'Choose a model, or write its name.'); key = { ...who(), model: id, most: m?.out || 0, sees: m?.sees === true, name: m?.name || id, effort: hardly.hidden ? '' : hard.value }; known.set(pick.value, { ...key, found }); shut(); tellKey(); if (then) send(); else say(`Connected to ${services[key.service][0]}, ${key.name}${key.effort ? `, effort ${EFFORTS[key.effort].split(':')[0].toLowerCase()}` : ''}.`, null, 4000) }
  go.onclick = async () => { if (on) return use(); const me = ++n; go.disabled = true; msg.textContent = 'Connecting…'; try { const L = await through('models', who()); if (me !== n) return; const own = PROGRAMS.has(pick.value); found = L; on = true; known.set(pick.value, { ...who(), found }); const f = L.filter((m) => m.free).length; msg.textContent = own ? `Connected${L.plan ? ` with ${L.plan}` : ''}. ${L.paid ? 'Careful: this program is signed in with a key, so each request costs money. ' : ''}${plural(L.length, 'model')}. Choose one.` : `Connected. ${plural(L.length, 'model')}${MANY.has(pick.value) ? (f && f < L.length ? `: ${f} listed as free first, then the others from A to Z.` : ', from A to Z.') : ', newest first.'} Choose one.` } catch (e) { if (me !== n) return; found = []; msg.textContent = e.message; if (/no list of models/.test(e.message)) on = true } go.disabled = false; if (on) models(); shape(); if (on) find.focus() }
  off.onclick = () => { known.delete(pick.value); if (key?.service === pick.value) key = null; load(); msg.textContent = PROGRAMS.has(pick.value) ? 'Disconnected. You stay signed in to the program itself.' : 'Disconnected. Slidewren has forgotten the key.'; tellKey() }
  const again = () => { n++; found = []; hard.replaceChildren(); on = false; go.disabled = false; msg.textContent = ''; shape() }; pick.onchange = load; code.oninput = again; url.oninput = again; find.oninput = models; find.onkeydown = (e) => { if (e.key === 'Enter') use(); if (e.key === 'ArrowDown') { e.preventDefault(); list.focus() } }; list.ondblclick = use; list.onchange = () => efforts(); list.onkeydown = (e) => { if (e.key === 'Enter') use() }; code.onkeydown = (e) => { if (e.key === 'Enter') go.click() }
  const KEYED = 'Slidewren keeps the key in this window only, and forgets it when you close or reload the page. What you ask, with the slide or deck it is about, goes to the service you choose. That service may charge you.', about = el('p', KEYED), coded = el('label', 'Key', code)
  const d = el('dialog.key', el('h2', 'Connect an AI service'), about, el('div.stack', el('label', 'Service', pick), place, coded, where), part, msg, el('div.row', go, off, no))
  d.addEventListener('cancel', () => d.remove()); if (key) pick.value = key.service; load(); document.body.append(d); d.showModal(); (on ? find : coded.hidden ? go : code).focus()
}
/* the button that shows whether a service is connected */
export const plug = () => el('button.plug', { type: 'button', 'aria-pressed': String(!!key), title: key ? `${services[key.service][0]}, ${key.name}${key.effort ? `, effort ${EFFORTS[key.effort].split(':')[0].toLowerCase()}` : ''}. Click to change the model or disconnect` : 'Send requests to an AI straight from here, with your own plan or a key, instead of copying', onclick: () => setKey(false) }, icon(I.Key, 14), el('span', key ? key.name : 'Connect AI'))

/* ---------- which question an answer belongs to ---------- */
const open = (k) => { const s = new Source('', { assets: src().assets, enc: src().enc, name: src().name }); s.back(k); return s }
const bag = (t) => { const m = new Map(); for (const w of t.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []) m.set(w, (m.get(w) || 0) + 1); return m }, alike = (a, b) => { let n = 0, z = 0; for (const [w, k] of a) { n += Math.min(k, b.get(w) || 0); z += k } for (const k of b.values()) z += k; return z ? (2 * n) / z : 0 }
export function aim(ans, reply, to) {
  const ids = slideIds(), now = { ...src().keep(), ids, how: 'deck', now: true }, sent = (S.deck.sent || []).filter((x) => !x.off), first = { ...S.deck.first, how: 'deck', first: true }, latest = sent.find((x) => !x.answer), all = [...sent, now, first]
  const ready = (c, o = {}) => { const B = open(c), list = c.ids?.every((id) => B.node(id)) && c.ids.length ? c.ids : ids.length ? slidesLike(B, src(), ids) : []; return { B, ids: list, at: Math.min(c.at || 0, Math.max(0, list.length - 1)), how: c.how, spans: c.spans, linked: c.linked !== false && !!c.where?.length, sent: c, ...o } }
  if (to) return ready(now, to)
  if (ans.pieces) { let best = null, top = 0; for (const c of all) for (const spans of [c.spans, null]) { const n = talk.place(c.text, ans.pieces, spans).done; if (n > top) { top = n; best = [c, spans] } } if (!best) return ready(latest || now); return ready(best[0], { spans: best[1], how: 'deck' }) }
  let html = ans.parts?.[0]; if (ans.whole) { const c = talk.nearest(ans.whole, all), r = ready(c, { how: 'deck' }), n = r.ids.length, X = new Source(ans.whole), f = n ? slidesLike(X, r.B, r.ids).length : 0; if (n < 3 || f > 2 || f >= n * 0.4) return r; const b = [...walk(X.tree)].find((e) => e.tagName === 'body'); html = b ? tidy(textOf(b)) : '' }
  /* one slide: the one it looks most like, among those asked about first */
  const want = bag(tidy(textOf(new Source(html || '').tree))), score = (B, id) => { const n = B.node(id); return n ? alike(bag(tidy(textOf(n))), want) : 0 }; let best = null, top = 0
  for (const c of sent.filter((x) => x.how === 'slide' && !x.answer)) { const r = ready(c), v = score(r.B, r.ids[r.at]) + 0.15; if (v > top) { top = v; best = r } }
  { const r = ready(now); r.ids.forEach((id, i) => { const v = score(r.B, id); if (v > top) { top = v; best = { ...r, at: i, how: 'slide' } } }) }
  if (latest?.how === 'new' && top < 0.75) return ready(latest); if (latest?.how === 'slide' && top < 0.35) return ready(latest); if (best && top > 0.3) return { ...best, how: 'slide' }
  return ready(now, { at: S.cur, how: ans.parts?.length || !ans.css ? 'new' : 'slide' })
}
/* tags say little about which slide they are for: it is the one last asked about */
function asked() { const ids = slideIds(), x = (S.deck.sent || []).find((x) => !x.off && !x.answer && /^(slide|new)$/.test(x.how)), k = x ? ids.indexOf(x.slide) : -1; return aim({}, '', { at: k < 0 ? S.cur : k, how: x && k >= 0 ? x.how : 'new' }) }
/* an answer that has faults goes back once more, with what is wrong. The person decides that, each time */
async function mend(reply, faults, words) {
  const wrong = talk.askMend(faults), back = ['Look at the first answer again', () => take(reply)]
  if (!key?.model || !posed) { if (!(await copyText(wrong))) byHand(wrong); else say('Copied. Paste it into the same chat, then paste the new answer here.', null, 8000); return }
  const stop = new AbortController(); busy = { stop, n: 0, at: Date.now() }; const tick = setInterval(() => { const t = $('.wait p', box); if (t) t.textContent = waiting() }, 500); let all = ''; draw()
  try { all = await written(`${posed.text}\n\n----- You answered -----\n${reply}\n\n----- Look again -----\n${wrong}`, stop.signal, (_, a) => { if (busy) busy.n = a.length }, seen()) } catch (e) { trouble = { text: e.message === 'Stopped.' ? 'Stopped. Nothing has changed.' : e.message, act: back } } finally { clearInterval(tick); busy = null; draw() }
  if (all) { await take(all); if (trouble && !trouble.act) { trouble.act = back; draw() } } void words
}
const seen = () => (key?.sees ? [...files.filter((f) => f.small).map((f) => f.small), ...(posed?.views || []).map((v) => v.small)] : [])
/* the pictures a request is about: the one that is picked, those of this slide, and a figure of the document that is named. An AI that can see gets them large enough to read small print */
let look = true
const onSlide = () => { const s = src(), id = slideIds()[S.cur], n = id && s.node(id); return n ? [...new Set(s.html(n).match(/forma:picture-\d+/g) || [])].filter((t) => s.assets.has(t)) : [] }
async function views(words) {
  if (!key?.sees || !free()) return []; const s = src(), p = about && S.picked[0]?.id && !S.picked[0].isSlide ? s.html(s.node(S.picked[0].id)).match(/forma:picture-\d+/)?.[0] : '', given = new Set(files.map((f) => f.tag)), out = []
  if (look && how !== 'deck') for (const t of p ? [p] : onSlide().slice(0, 4)) if (!given.has(t)) out.push({ tag: t, url: s.assets.get(t), name: `${p ? 'the picture I picked' : 'on this slide'}${picOf(t) ? `, ${picOf(t).name}` : ''}` })
  if (along) { const F = (S.deck.doc?.figs || []).map((f, i) => ({ ...f, tag: `forma:figure-${i + 1}` })), no = [...words.matchAll(/\b(?:fig(?:ure|\.)?|scheme|abb(?:ildung|\.)?|figura|図|图)\s*([A-Z]?\d+)/gi)].map((m) => m[1].toLowerCase()), named = F.filter((f) => no.includes(/([A-Z]?\d+)\s*$/i.exec(f.name || '')?.[1]?.toLowerCase())); for (const f of (named.length ? named : SCHEMA.test(words) && !out.length ? F.filter((f) => SCHEMA.test(f.text || '')) : []).slice(0, 2)) if (f.url) out.push({ tag: f.tag, url: f.url, name: f.name }) }
  const L = []; for (const v of out) try { L.push({ ...v, small: small(await inked(v.url), 1568) }) } catch {} return L
}
const inked = async (url) => { const i = new Image(); i.src = url; await i.decode(); const c = document.createElement('canvas'), k = i.naturalWidth ? 1 : 0; c.width = k ? i.naturalWidth : 1400; c.height = k ? i.naturalHeight : 900; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); return c }
const askViews = (V, given) => (V.length ? `\n\nPictures of the deck that I send along${given ? ', after the ones above' : ''}, in this order, so that you can look at them: ${V.map((v) => `${v.tag} (${v.name})`).join('; ')}.\n${REBUILD}` : /forma:picture-\d/.test(src().text) && !key?.sees ? '\n\nYou may not be able to see the pictures of the deck. If what I ask needs what is in one and it does not come with this request, do not rebuild it from its caption: say in one sentence that you need the picture.' : '')
/* files that go along with the request */
async function attach(L) {
  if (!S.deck) return; const no = L.map((f) => (/\.pdf$/i.test(f.name) ? '' : closed(f.name))).find(Boolean); if (no) say(no, null, 9000); const good = L.filter(usable); if (!good.length) return no || say('Drop pictures, plots (also as PDF or TIFF), or a table or notes as CSV or text.'); for (const f of good.slice(0, 12 - files.length)) try { files.push(await drop(f)) } catch (e) { say(e.message) } if ((L.length > good.length && !no) || good.length > 12) say('Some files were left out: Ask AI takes up to 12 pictures, tables or notes at once.'); draw(); field.focus()
}
/* pictures given earlier can be named again, as a logo that moves */
const pics = async (s) => { const M = new Map(files.filter((f) => f.tag).map((f) => [f.tag, f])); for (const [tag, data] of s.assets) if (!M.has(tag) && /^forma:picture-/.test(tag) && s.text.includes(tag)) { const i = new Image(); i.src = data; await i.decode().catch(() => 0); if (i.naturalWidth) M.set(tag, { tag, w: i.naturalWidth, h: i.naturalHeight, dark: true, clear: false }) } return M }
/* jobs for many slides, done by Slidewren */
async function perform(reply, s) {
  const list = readOrders(reply); if (!list.length) throw Error('There is no job in this answer that Slidewren knows.'); const ids = slideIds(), B = open({ ...s.keep(), ids }), T = open({ ...s.keep(), ids }), mine = ours(s), W = { ...(await S.stage.ask('words')), size: S.list.size, reveal: S.list.reveal, cur: S.cur, pieces: {} }, more = []
  for (const o of list) if (o.kind === 'arrange') { const n = +(o.a.slide || S.cur + 1) - 1; if (ids[n]) W.pieces[n] = await S.stage.ask('pieces', { i: n }) }
  /* an answer that arranges a slide and also writes it anew, only to give it a heading: the heading goes with the arranging */
  const lent = new Set(); for (const o of list) if (o.kind === 'arrange') { const k = +(o.a.slide || o.a.slides) || S.cur + 1, x = mine && ids[k - 1] && !plainly(s, ids[k - 1]) && list.find((q) => q.kind === 'section' && !q.a.after && +(q.a.n || q.a.slide) === k); if (x) { o.a.heading ||= tidy(new DOMParser().parseFromString(x.inner, 'text/html').querySelector('h1, h2')?.textContent || ''); lent.add(x) } }
  const all = list.filter((o) => o.kind === 'section' && !lent.has(o)), secs = all.filter((o) => { const n = +(o.a.n || o.a.after || o.a.slide), id = ids[n - 1]; if (!mine) more.push('Slides in simple tags only fit a deck that Slidewren laid out.'); else if (!(n >= (o.a.after ? 0 : 1) && n <= ids.length)) more.push('A new version of a slide does not say which slide it is for.'); else if (!o.a.after && !plainly(s, id)) more.push(`Slide ${n} has pieces placed by hand, so it was not laid out anew. Ask about that slide alone.`); else return true; return false })
  const R = carry(T, ids, list, { W, FONTS, pics: await pics(s), forma: !!own(s) }); let at = R.ids
  if (secs.length) {
    const L = await lay(await cut(secs.map((o) => kept(o.whole, s, ids[+(o.a.n || o.a.after || 1) - 1])).join('\n'), s, more), s), last = new Map(); more.push(...L.no); const runs = L.runs || secs.map(() => 1); if (runs.length !== secs.length || L.parts.length !== runs.reduce((a, b) => a + b, 0)) throw Error('Slidewren could not read all the slides in this answer. Ask for fewer at once.')
    let from = 0; secs.forEach((o, k) => { const mineOf = L.parts.slice(from, (from += runs[k])), fresh = o.a.after !== undefined, n = +(o.a.n || o.a.after || o.a.slide) || 1, id = ids[n - 1]; if (!T.node(id)) return; const [h, ...rest] = dress({ ...L, parts: mineOf }, T, id, fresh ? 'new' : 'slide').parts, html = T.take(h)
      if (fresh) { const r = insert(T, at, at.indexOf(last.get(id) || id), html); at = r.ids; last.set(id, r.id); R.did.push(`A new slide after slide ${n}`) } else { const M = marksOf(T, [id]), [a, z] = T.range(T.node(id)); T.edit([{ start: a, end: z, text: html, ids: [[0, id]] }]); remark(T, M); R.resized.add(id); R.did.push(`Slide ${n} laid out anew`) } for (const more of rest) { const r = insert(T, at, at.indexOf(last.get(id) || id), T.take(more)); at = r.ids; last.set(id, r.id) } if (rest.length) R.did.push(`Its diagram takes ${rest.length + 1} slides, so that it can be read`) }); if (L.css) addCss(T, L.css); supply(T, L.kit)
  }
  if (/\bdata-(turns?|step)=/.test(T.text) && own(s)) supply(T, null); if (mine) { const E = await eased(T, R.resized); if (E.length) R.did.push(`On slide${E.length > 1 ? 's' : ''} ${E.join(', ')} the words take the largest size that fits`) }
  if (!R.did.length) throw Error([...R.no, ...more].join(' ') || 'Nothing in this answer could be done.')
  return { B, T, ids, at: 0, how: 'deck', missed: [], linked: true, one: false, colours: list.some((o) => o.kind === 'scheme'), did: R.did, no: [...R.no, ...new Set(more)] }
}
/* reads an answer and shows what it would change */
export async function take(reply, { anyway = false } = {}) {
  await stopTyping()
  trouble = null; told = ''; const s = src(), no = []; last = reply; reply = mapsIn(reply, s.text); if (!reply.trim()) return
  try {
    /* an answer in words, to a question */
    if (!/<\/?[a-z][\w-]*[\s/>]|<{5,9}/i.test(reply)) { told = reply.trim().slice(0, 4000); paste.value = ''; return draw() }
    const jobs = ORDERS.test(reply) && free() ? await perform(reply, s) : null
    /* simple tags: Slidewren lays the slide out itself. Else HTML, where ready-made drawings may stand by name */
    const kit = !jobs && drafted(reply) && free() && ours(s), to0 = kit && asked(), ans = jobs ? {} : kit ? await lay(await cut(kept(reply, s, to0.how === 'slide' && to0.ids[to0.at]), s, no), s) : talk.read(await drawn(await cut(reply, s, no)), [s.text, ...(S.deck.sent || []).map((x) => x.text)].join('\n'), anyway); if (ans.whole) ans.whole = talk.heavy(ans.whole, talk.light(open(S.deck.first)).code.concat())
    if (!jobs && drafted(reply) && !kit) throw Error('This answer is a slide in simple tags, which only fits a deck that Slidewren drafted. Ask the AI for the slide as HTML.')
    const fits = new Map(), key = (a) => a.how + a.ids[a.at], where = (a) => (a.how === 'new' ? a.at + 1 : a.at)
    const look = await S.stage.ask('look'), make = (to) => { const a = made(to); if (a?.T) S.dye?.(a.T); return a }, made = (to) => { if (jobs) return jobs; const a = kit && !to ? asked() : aim(ans, reply, to); if (ans.whole) a.B.take(''); const M = marksOf(a.B, a.how === 'slide' ? [a.ids[a.at]] : a.ids, a.how === 'slide' ? undefined : [SAID]); for (const [id, L] of M) if (L.some(([k]) => k === SAID)) a.B.setAttr(a.B.node(id), SAID, null)
      const { T, missed } = talk.theirs(kit ? dress(ans, a.B, a.ids[a.at], a.how) : { ...ans }, a.B, a.ids, a.at, a.how, a.spans); if (a.how === 'slide' || a.how === 'new') talk.paint(T, a.B, (d, size) => { try { return drawing(d, look, ...size) } catch { return '' } }); if (!ans.whole) supply(T, ans.kit); if (a.one !== false && fits.get(key(a))) resize(T, where(a), fits.get(key(a))); remark(T, M); return { ...a, T, missed, one: a.how === 'slide' || a.how === 'new' } }
    if (!jobs && ans.parts) { const f = make(); if (f.one && madeHere(f.T)) { const z = await fitted(f.T, where(f)); if (z) fits.set(key(f), z) } }
    if (kit) no.push(...ans.no); if (no.length) say(no.join(' '), null, 9000)
    /* the AI looked and found nothing to do */
    if (!jobs) { const f = make(); if (f.T.text === src().text && !f.missed.length) { told = 'The AI went through it and changed nothing.'; paste.value = ''; return draw() } }
    const did = await compare(make, { words: S.deck.sent?.[0]?.words, mend: key?.model && posed ? 'Send it back to fix' : 'Copy what is wrong' }); paste.value = ''; if (did.mend) return void setTimeout(() => mend(reply, did.mend)); if (did.used) remember({ ...did.T.keep(), ids: [], how: 'deck', answer: did.key, linked: !ans.whole, when: Date.now() }); if (did.used) { copied = false; field.value = ''; files = []; trouble = did.missed.length ? { text: `${plural(did.missed.length, 'change')} in the answer did not fit the deck.`, act: ['Copy a note for the chat', () => copyText(talk.askAgain(did.missed)).then((ok) => (ok ? say('Copied. Paste it into the same chat.') : byHand(talk.askAgain(did.missed))))] } : null }
  } catch (e) { if (window.formaTest) console.warn(e.stack); trouble = { text: e.message, act: e.anyway ? ['Look at it anyway', () => take(reply, { anyway: true })] : null }; if (!e.anyway && !/answer|chat/i.test(e.message)) console.warn(e) } draw()
}

/* ---------- the panel ---------- */
const shelf = () => el('div.shelf', files.map((f, i) => el('span.file', f.small ? el('img', { src: f.small, alt: '' }) : icon(I.Copy, 14), el('span', f.name), el('button.ib', { type: 'button', 'aria-label': `Leave out ${f.name}`, onclick: () => { files.splice(i, 1); draw() } }, icon(I.X, 12)))), el('button.quiet', { type: 'button', id: 'attach', onclick: async () => attach(await choose('image/*,.tif,.tiff,.pdf,.csv,.tsv,.txt,.md', { many: true })) }, icon(I.Image, 14), files.length ? 'Add another' : 'Add a picture, plot or table'), files.some((f) => f.tag) ? el('p.note', key?.sees ? `${key.name} can see pictures, so they go along with their names.` : key ? `${key.name} is not known to see pictures: only their names go along. Say what they show.` : 'Your chat gets only the names of the pictures. Say what they show, or drop them in the chat too.') : null)
on('attach', (L) => attach(L)); on('closed', () => { files = []; told = '' })
const field = el('textarea', { rows: 3, id: 'wish', 'aria-label': 'What should change', placeholder: 'What should change?' }), paste = el('textarea', { rows: 1, id: 'answer', 'aria-label': 'Paste the answer from the chat', placeholder: 'Paste the answer here', spellcheck: 'false' })
field.addEventListener('paste', (e) => { const L = [...(e.clipboardData?.files || [])]; if (L.length) { e.preventDefault(); attach(L) } }); field.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); key ? send() : copy() } }); paste.addEventListener('keydown', (e) => e.stopPropagation())
paste.addEventListener('paste', (e) => { const t = e.clipboardData?.getData('text/plain'); if (t) { e.preventDefault(); take(t) } }); paste.addEventListener('input', () => { if ((paste.value.length > 40 && /[<>]/.test(paste.value)) || /<\/do\s*>\s*$/i.test(paste.value)) { clearTimeout(paste.t); paste.t = setTimeout(() => take(paste.value), 900) } })
function draw() {
  if (!S.deck || !S.list) return; const seg = (v, name) => el('button', { type: 'button', 'aria-pressed': String(how === v), onclick: () => { how = v; draw() } }, name), p = S.picked.length === 1 && S.picked[0].id && !S.picked[0].isSlide ? S.picked[0] : null, had = document.activeElement
  if (!free() && how === 'new') how = 'deck'
  const row = busy ? [el('div.wait', flying(), el('p.note', { role: 'status' }, waiting())), busy.read ? null : el('button.wide', { type: 'button', onclick: () => busy.stop.abort() }, 'Stop')] : [
    p && how === 'slide' && free() ? el('div.chip', el('span', about ? `About ${p.name.toLowerCase()}${p.text ? ` “${p.text.slice(0, 26)}${p.text.length > 26 ? '…' : ''}”` : ''}` : 'About the whole slide'), el('button.quiet', { type: 'button', onclick: () => { about = !about; draw() } }, about ? 'Whole slide' : 'Only this')) : null,
    key ? el('button.wide.main', { type: 'button', id: 'send', onclick: send }, icon(I.Send, 14), `Send to ${key.name}`) : null, el('button.wide' + (key ? '' : '.main'), { type: 'button', id: 'copy', onclick: copy }, icon(I.Copy, 14), copied ? 'Copy it again' : 'Copy for my chat'),
    el('p.note', copied ? 'Copied. Paste it into your chat, then copy its whole answer and paste it here:' : 'Or paste an answer you already have. Slidewren shows what it changes first.'), paste ]
  box.replaceChildren(...[el('header', el('button.cross', { type: 'button', 'aria-label': 'Close', title: 'Close', onclick: () => pane(false) }, icon(I.X)), el('h3', 'Ask AI'), el('span.end', plug())), el('div.scope', { role: 'group', 'aria-label': 'What to ask about' }, seg('slide', 'This slide'), free() ? seg('new', 'New slide') : null, seg('deck', 'Whole deck')), field, free() ? shelf() : null, key?.sees && free() && how !== 'deck' && onSlide().length ? el('label.along', { title: 'So that the AI can read what stands in them' }, el('input', { type: 'checkbox', id: 'look', checked: look, disabled: !!busy, onchange: (e) => (look = e.target.checked) }), el('span', 'Send the pictures of this slide')) : null, free() && S.deck.doc?.body ? el('label.along', { title: 'Passages that fit your request, so that the AI can look up facts. Only the words, not the file' }, el('input', { type: 'checkbox', id: 'along', checked: along, disabled: !!busy, onchange: (e) => (along = e.target.checked) }), el('span', `Send passages from ${S.deck.doc.name}`)) : null, ...row.filter(Boolean), told ? el('div.told', { role: 'status' }, el('p', told), el('button.quiet', { type: 'button', onclick: () => { told = ''; draw() } }, 'Close')) : null,
    trouble ? el('div.trouble', { role: 'alert' }, el('p', trouble.text), trouble.act ? el('button.quiet', { type: 'button', onclick: trouble.act[1] }, trouble.act[0]) : null) : null].filter(Boolean))
  field.placeholder = how === 'new' ? 'What should the new slide say?' : how === 'deck' ? 'What should change in the whole deck?' : 'What should change?'; if (had === field || had === paste) had.focus()
}
on('open', () => { how = 'slide'; about = true; copied = false; trouble = null; told = ''; files = []; field.value = ''; draw() }); on('picked', () => { about = true; draw() }); on('slide', draw); on('shown', draw); on('steps', draw)
for (const [name, off] of [['undone', true], ['redone', false]]) on(name, (s) => { if (s.key?.startsWith('answer:')) S.deck.sent = (S.deck.sent || []).map((x) => (x.answer === s.key ? { ...x, off } : x)) })
/* the pane on the right is there only while it is wanted */
const pane = (on) => { document.body.classList.toggle('asking', on); $('#talk').setAttribute('aria-pressed', String(on)); if (on) fire('uncheck') }
$('#talk').addEventListener('click', () => { const on = !document.body.classList.contains('asking') || document.body.classList.contains('checking'); pane(on); if (on) { draw(); field.focus() } }); window.Forma.asking = pane; on('closed', () => pane(false))
on('ask', (text = '', scope) => { pane(true);  how = scope || (S.list?.how === 'file' ? 'slide' : 'slide'); if (text) field.value = text; copied = false; draw(); field.focus(); field.setSelectionRange(field.value.length, field.value.length); box.classList.remove('look'); requestAnimationFrame(() => box.classList.add('look')) })
window.Forma.take = take; window.Forma.request = request; window.Forma.useKey = (k) => { key = k; draw() }
export { relayed }
export const keyed = () => key
