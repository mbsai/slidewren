// The deck as a video: played on a clock of its own, painted frame by frame, and encoded by the browser. Nothing is sent anywhere.
import { S, src, page, single, stopTyping, say, sorry, hush } from './app.js'
import { el } from './dom.js'
import { btn } from './panel.js'
import { clean, load, stamp, SAFARI } from './export.js'
import { inApp, PASS } from './service.mjs'
import { attr, walk } from './source.mjs'
import { Frame, SIZE } from './frame.js'
import { showing } from './extras.js'
import { mp4 } from './mp4.mjs'
import { mix, voice } from './mix.mjs'
import FILMING from 'filming'
import CODE from 'motion'

/* what this browser can write. H.264 opens everywhere; the others only where there is nothing better */
const DEAD = new Set(), KINDS = ['avc1.640028', 'avc1.64002a', 'avc1.640033', 'avc1.640034', 'avc1.4d0028', 'avc1.42e028', 'avc1.42e033', 'vp09.00.51.08', 'av01.0.13M.08'], rate = (w, h, fps) => Math.round(Math.min(60e6, Math.max(3e6, w * h * fps * 0.14)))
export async function encoderFor(w, h, fps) {
  if (!window.VideoEncoder) return null
  const soon = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('stuck')), ms))])
  for (const how of ['no-preference', 'prefer-software']) for (const codec of KINDS) for (const latencyMode of ['quality', 'realtime']) { if (DEAD.has(latencyMode)) continue; let e = null; const o = { codec, width: w, height: h, framerate: fps, bitrate: rate(w, h, fps), hardwareAcceleration: how, latencyMode, ...(codec.startsWith('avc') ? { avc: { format: 'avc' } } : {}) }
    try { if (!(await VideoEncoder.isConfigSupported(o)).supported) continue
      /* what a browser says it can do and what it does are not always the same, so a few pictures are tried first */
      let got = 0, bad = null, told = /^vp09/.test(codec); e = new VideoEncoder({ output: (_, m) => { got++; if (m?.decoderConfig?.description) told = true }, error: (x) => (bad = x) }), c = new OffscreenCanvas(w, h); c.getContext('2d').fillRect(0, 0, w, h); e.configure(o); for (let i = 0; i < 10; i++) { const f = new VideoFrame(c, { timestamp: Math.round((i * 1e6) / fps), duration: Math.round(1e6 / fps) }); e.encode(f, { keyFrame: !i }); f.close() } await soon(e.flush(), 2500); if (got === 10 && !bad && told) return o } catch (x) { /* Safari takes one of the two ways and then never gives anything back */ if (x.message === 'stuck') DEAD.add(latencyMode) } finally { try { e?.close() } catch {} } }
  return null
}
export const sizeAt = (short) => { const [W, H] = SIZE, k = short / Math.min(W, H), even = (v) => Math.max(2, Math.round((v * k) / 2) * 2); return [even(W), even(H)] }

/* the deck as it is filmed: with the newest player, and without times of its own, which are kept to go by */
function reel() {
  const s = src(), waits = S.list.slides.map((x) => { const n = x.id && s.node(x.id), v = n && attr(n, 'data-wait'); return v === undefined || v === null || v === '' ? null : +v }), root = [...walk(s.tree)].find((e) => e.tagName === 'html'), all = root && +attr(root, 'data-wait')
  const html = page().replace(/(<script data-forma-motion[^>]*>)[\s\S]*?(<\/script>)/, (m, a, b) => `${a}\n${CODE}\n${b}`).replace(/(<(?:html|section|div|article|li)\b[^>]*?)\sdata-(?:wait|loop)(?:="[^"]*")?(?=[^>]*>)/g, '$1').replace(/(<html\b[^>]*?)\sdata-(?:wait|loop)(?:="[^"]*")?(?=[^>]*>)/, '$1')
  return { html, waits: waits.map((w) => w ?? (all > 0 ? all : null)) }
}
/* one page of text becomes a picture. The picture has the size of the slide and is made larger or smaller as it is drawn: Safari does not scale what has a place of its own inside it */
async function paint(x, g, w, h, first) {
  const [W, H] = SIZE, early = first || SAFARI ? [...new Set(x.match(/data:image\/(?!svg)[\w.+-]+;base64,[A-Za-z0-9+/=]+/g) || [])].map((u) => `<image href="${u}" width="1" height="1"/>`).join('') : '', im = new Image()
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${early}<foreignObject width="${W}" height="${H}">${x}</foreignObject></svg>`); await im.decode()
  await stamp(im, g, w, h); if (!first && !SAFARI) return
  /* letters and photos may come a moment after the page: looked at until it stays the same */
  const s = new OffscreenCanvas(96, 54), q = s.getContext('2d', { willReadFrequently: true }), t0 = performance.now(); let was = '', same = 0
  for (;;) { q.drawImage(g.canvas, 0, 0, 96, 54); const now = q.getImageData(0, 0, 96, 54).data.join(), t = performance.now() - t0; same = now === was ? same + 1 : 0; was = now; if ((same && t > (first ? (early ? 400 : 120) : 0)) || t > 4000) return; await new Promise((r) => setTimeout(r, first ? 60 : 4)); await stamp(im, g, w, h) }
}
/* from, to: numbers of slides as they are shown. stay: seconds on a slide once all has come, click: seconds between clicks. told(part, seconds made). Gives pieces of a file */
export async function film({ short = 1080, fps = 30, stay = 5, click = 2, from = 0, to = Infinity, sound = true, live = () => true, told = () => {}, gate = null }) {
  if (S.list.flows) throw Error('Its slides lie on one long page. A video can be made of decks that show one slide at a time.')
  await stopTyping(); const [w, h] = sizeAt(short), o = await encoderFor(w, h, fps); if (!o) throw Error('This browser cannot write videos of this size. Choose a smaller one, or use the Slidewren app.')
  const { html, waits } = reel(), box = document.createElement('div'); box.className = 'filming'; box.setAttribute('aria-hidden', 'true'); document.body.append(box); const f = new Frame(box, { scout: false }), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { alpha: false }); g.imageSmoothingQuality = 'high'
  const chunks = [], meta = {}; let bad = null, n = 0, first = true, secs = 0; const enc = new VideoEncoder({ output: (k, m) => { const data = new Uint8Array(k.byteLength); k.copyTo(data); chunks.push({ data, t: k.timestamp, key: k.type === 'key' }); if (m?.decoderConfig?.description && !meta.config) { const d = m.decoderConfig.description; meta.config = new Uint8Array(d.buffer ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : d.slice(0)) } if (m?.decoderConfig?.colorSpace) meta.colour ||= m.decoderConfig.colorSpace }, error: (e) => (bad = e) })
  try {
    enc.configure(o); const V = S.list.how === 'file' ? showing() : S.list.slides.map((_, i) => i); await f.load(html, src().mark, { cut: S.cut, steps: S.steps, one: single(), shows: true, film: FILMING }, 40000); if (from) await f.ask('go', { i: from }, 30000)
    const a = await f.ask('film-film', {}, 30000), drawn = !a.of /* a deck whose own code draws one slide after another: each press is a slide */, last = Math.min(to, (drawn ? V.length : a.of) - 1), first0 = drawn ? from : a.at; let at = first0, here = 0
    const frame = async () => { if (!live()) throw new DOMException('stopped', 'AbortError'); if (bad) throw bad; const r = await f.ask('film-next', { ms: n ? 1000 / fps : 0, w: SIZE[0], h: SIZE[1] }, 60000); if (r.x) { const t = performance.now(); await paint(r.x, g, w, h, first); first = false; secs += performance.now() - t; } await gate?.(n, c, r); const v = new VideoFrame(c, { timestamp: Math.round((n * 1e6) / fps), duration: Math.round(1e6 / fps) }); enc.encode(v, { keyFrame: n % (fps * 2) === 0 }); v.close(); n++; for (const t = performance.now(); enc.encodeQueueSize > 4; ) { if (bad) throw bad; if (performance.now() - t > 20000) throw Error('This browser stopped writing the video.'); await new Promise((r) => { enc.addEventListener('dequeue', r, { once: true }); setTimeout(r, 1000) }) } return r }
    const settle = async () => { let k = 0, quiet = 0; while (k < fps * 300) { const r = await frame(); if (!r.plays) k++ /* a film or a recording may be as long as it likes */; const left = r.left ?? (drawn ? 0 : (S.counts?.[V[at]] || 0) - here), hold = left > 0 ? click : waits[V[at]] || stay; quiet = r.busy ? 0 : quiet + 1; if (quiet === 3 && (await f.ask('film-roll'))) quiet = 0; if (quiet >= Math.max(4, Math.round(hold * fps))) break } }
    const lost = () => { throw Error(`It could not get past slide ${V[at] + 1}.`) }
    for (let guard = 0, idle = 0; guard < 3000; guard++) {
      told(Math.min(0.99, (at - first0 + 0.5) / (last - first0 + 1)), n / fps)
      await settle(); if (drawn && at >= last) break; const p = await f.ask('film-press', { key: 'ArrowRight' })
      if (drawn) { at++; continue } if (p.at !== at) { idle = here = 0; if (p.at < at) { if (at < last) lost(); break } if (p.at > last) break; at = p.at; continue }
      here++; const more = (S.counts?.[V[at]] || 0) >= here; if ((p.did || more) && here < 60) { idle = 0; continue }
      if (at >= last) break; if (++idle > 2) lost()
    }
    await enc.flush(); if (bad) throw bad; if (chunks.length !== n) throw Error('This browser left out pictures of the video.'); if (!chunks.length || (/^avc|^av01/.test(o.codec) && !meta.config)) throw Error('The video came out empty.')
    const got = sound ? await f.ask('film-sounds', {}, 120000) : { files: [], list: [] }, m = await mix(got, n / fps, { live })
    return { parts: mp4({ sound: m.sound, width: w, height: h, fps, chunks, codec: o.codec, config: meta.config || Uint8Array.from([0, 51, 0x82, 1, 1, 1, 0, 0]), colour: meta.colour }), n, seconds: n / fps, size: [w, h], codec: o.codec, sound: m.sound?.codec || '', lost: m.lost + (got.dead || 0), synth: sound && !!got.synth, mute: !!m.none, heard: got.list, paint: secs }
  } finally { try { enc.close() } catch {} f.close(); box.remove(); c.width = c.height = 0 }
}

/* ---------- where it goes. Asked first, while the press of the button still counts ---------- */
async function place(name) {
  const ask = async (path, body) => { const r = await (await fetch(path, { method: 'POST', headers: PASS, body })).json(); if (r.error) throw Error(r.error); return r }
  if (inApp) { const r = await ask('/video', JSON.stringify({ name })); return r.to ? async (b) => { await ask('/video-file', b); return `Saved as ${r.to}.` } : null }
  if (!window.formaTest && window.showSaveFilePicker) { const f = await showSaveFilePicker({ suggestedName: name + '.mp4', types: [{ description: 'MP4 video', accept: { 'video/mp4': ['.mp4'] } }] }); return Object.assign(async (b) => { const w = await f.createWritable(); await w.write(b); await w.close(); return `Saved as ${f.name}.` }, { drop: async () => { try { if (!(await f.getFile()).size) await f.remove?.() } catch {} } /* Chrome puts an empty file there at once */ }) }
  return (b) => { load(b, name + '.mp4', 'video/mp4'); return `${name}.mp4 is in your downloads.` }
}
const clock = (s) => (s < 59.5 ? `${Math.max(1, Math.round(s))} seconds` : `${Math.floor(Math.round(s) / 60)} min ${Math.round(s) % 60} s`)
let was = { which: 'all', aloud: true, short: 1080, fps: 30, stay: 5, click: 2 }
export function video() {
  if (!S.deck || !S.list) return; const V = S.list.how === 'file' ? showing() : S.list.slides.map((_, i) => i), here = V.indexOf(S.cur), text = src().text, sound = /<audio[\s>]/i.test(text) || (text.match(/<video\b[^>]*>/gi) || []).some((t) => !/\smuted\b/i.test(t)), waits = reel().waits
  let { which, aloud, short, fps, stay, click } = was, live = true, busy = false, kind, say1; if (V.length < 2 || here < 0) which = 'all'
  const form = el('div.picform'), note = el('p.note', { role: 'status' }), go = el('button.main', { type: 'submit' }, 'Export'), bar = el('progress', { max: 1, value: 0, hidden: true, 'aria-label': 'How far it is' })
  const num = (id, v, set, label) => el('input', { id, type: 'number', min: 0.5, max: 120, step: 0.5, value: v, 'aria-label': label, oninput: (e) => { set(+e.target.value); tell() } }), right = () => [stay, click].every((v) => v >= 0.5 && v <= 120)
  const row = (label, now, list, set) => el('div.row', { role: 'group', 'aria-label': label }, ...list.map(([k, name]) => btn(name, () => { set(k); fill() }, { 'aria-pressed': String(k === now), 'data-k': String(k) })))
  const tell = () => { const [w, h] = sizeAt(short), T = which === 'one' ? [here] : V.map((_, i) => i), least = T.reduce((n, i) => n + (waits[V[i]] || stay), 0); go.disabled = busy || S.list.flows || kind === null || !right()
    note.textContent = S.list.flows ? 'The slides of this deck lie on one long page. A video can be made of decks that show one slide at a time.' : kind === null ? (window.VideoEncoder ? 'This browser cannot write a video of this size. Choose a smaller one, or use the Slidewren app.' : 'This browser cannot write videos. Chrome, Edge, Safari and the Slidewren app can.') : !right() ? 'Choose times between half a second and 120 seconds.' : `${w.toLocaleString('en')} × ${h.toLocaleString('en')} dots, at least ${clock(least)} long. Movements and clicks add to that.${kind && !/^avc/.test(kind.codec) ? ' This browser cannot write the usual kind of MP4. Some players may not open this one.' : ''}${sound && aloud && say1 === null ? ' This browser cannot write sound, so the video is silent.' : sound && aloud && say1?.name === 'opus' ? ' Some players may stay silent.' : ''}` }
  /* asked again for every size: a large one may be too much where a small one works */
  let asked = 0; const look = async () => { const me = ++asked, [w, h] = sizeAt(short); kind = undefined; const k = await encoderFor(w, h, fps); if (me === asked && live) { kind = k; tell() } }
  const fill = () => { const f = document.activeElement?.dataset?.k; form.replaceChildren(...(V.length > 1 && here >= 0 ? [el('h3', 'Slides'), row('Slides', which, [['one', `This slide (${S.cur + 1})`], ['all', `All slides (${V.length})`]], (k) => (which = k))] : []), el('h3', 'Size'), el('div.dpis.three', { role: 'group', 'aria-label': 'Size' }, ...[[720, '720p', 'Email, chat'], [1080, '1080p', 'Most screens'], [2160, '4K', 'Large screens']].map(([k, name, use]) => btn([el('b', name), el('small', use)], () => { if (short !== k) { short = k; look() } fill() }, { 'aria-pressed': String(k === short), 'data-k': String(k) }))), ...(sound ? [el('h3', 'Sound'), row('Sound', aloud ? 'on' : 'off', [['on', 'With sound'], ['off', 'Silent']], (k) => (aloud = k === 'on')), el('p.note', 'Films and recordings start by themselves, one after the other. The slide waits until they are over.')] : []), el('h3', 'Pictures per second'), row('Pictures per second', fps, [[30, '30'], [60, '60, smoother and larger']], (k) => { if (fps !== k) { fps = k; look() } }), el('h3', 'Time'), el('label.own', 'Each slide stays', num('vid-stay', stay, (v) => (stay = v), 'Seconds each slide stays'), 'seconds'), el('label.own', 'Between clicks', num('vid-click', click, (v) => (click = v), 'Seconds between clicks'), 'seconds'), el('p.note', waits.some(Boolean) ? 'Counted once everything has moved into place. Slides that go on by themselves keep their own time.' : 'Counted once everything has moved into place.')); if (f) form.querySelector(`[data-k="${f}"]`)?.focus(); tell() }
  const shut = () => { live = false; box.close(); box.remove() }
  const box = el('dialog.picbox', { 'aria-label': 'Slides as a video' }, el('form', { method: 'dialog', onsubmit: async (e) => {
    e.preventDefault(); if (busy || !right() || kind === null) return; was = { which, aloud, short, fps, stay, click }; busy = true; go.disabled = true; form.inert = true; let put, done = false
    try {
      const name = clean(document.getElementById('name').value) + (which === 'one' ? ` slide ${S.cur + 1}` : ''); put = await place(name); if (!put || !live) return
      bar.hidden = false; note.textContent = 'Getting the slides ready…'; const r = await film({ sound: aloud, short, fps, stay, click, from: which === 'one' ? here : 0, to: which === 'one' ? here : Infinity, live: () => live, told: (k, s) => { bar.value = k; note.textContent = s ? `${clock(s)} of video made…` : 'Getting the slides ready…' } }); if (!live) return
      note.textContent = 'Saving…'; const said = await put(new Blob(r.parts, { type: 'video/mp4' })); done = true; if (live) shut(); hush(); const but = r.lost ? ` ${r.lost === 1 ? 'One sound' : r.lost + ' sounds'} could not be read and ${r.lost === 1 ? 'is' : 'are'} missing.` : r.synth ? ' Sound that the deck makes by its own code is not in it.' : ''; say(`${said} It is ${clock(r.seconds)} long.${but}`, null, but ? 0 : 8000)
    } catch (x) { if (x.name !== 'AbortError') { if (live) shut(); return sorry('The video could not be made. ' + x.message) } } finally { if (!done) put?.drop?.(); busy = false; form.inert = false; bar.hidden = true; if (live) tell() }
  } }, el('h2', 'Slides as a video'), form, note, bar, el('div.row.end', btn('Cancel', () => shut()), go)))
  box.addEventListener('cancel', () => { live = false; setTimeout(() => box.remove()) }); document.body.append(box); fill(); box.showModal(); look(); if (sound) voice().then((v) => { say1 = v; if (live && !busy) tell() })
}
Object.assign(window.Forma, { film, encoderFor, sizeAt, askVideo: video })
