// Goes in before a deck's own code when a video is made of it. The deck then runs on a clock that is moved on by one frame at a time, so every frame falls exactly where it belongs, however slow the computer is.
(() => {
  const K = window.__forma?.key; if (!K) return
  const real = { raf: requestAnimationFrame.bind(window), set: setTimeout.bind(window), now: performance.now.bind(performance), date: Date.now.bind(Date) }, app = parent
  let live = true, at = 0, from = real.now(), id = 1, asked = [], due = new Map(), born = real.date()
  const now = () => (live ? at + (real.now() - from) : at)
  /* ---------- the clock ---------- */
  performance.now = now; const D = Date; window.Date = new Proxy(D, { construct: (T, a, N) => Reflect.construct(T, a.length ? a : [born + now()], N === window.Date ? T : N), apply: () => new D(born + now()).toString(), get: (T, k) => (k === 'now' ? () => Math.floor(born + now()) : Reflect.get(T, k)) })
  window.requestAnimationFrame = (f) => { asked.push([++id, f]); return id }; window.cancelAnimationFrame = (n) => { asked = asked.filter((x) => x[0] !== n) }
  const put = (every) => (f, ms = 0, ...a) => { const w = Math.max(every ? 4 : 0, +ms || 0); due.set(++id, { t: now() + w, f: typeof f === 'function' ? () => f(...a) : () => (0, eval)(String(f)), w: every ? w : 0 }); return id }
  window.setTimeout = put(false); window.setInterval = put(true); window.clearTimeout = window.clearInterval = (n) => { due.delete(n) }
  try { Object.defineProperty(document, 'hidden', { get: () => false }); Object.defineProperty(document, 'visibilityState', { get: () => 'visible' }) } catch {}
  /* a video shows the movement, whatever this computer is set to */
  const mm = window.matchMedia.bind(window); window.matchMedia = (q) => { const m = mm(q); if (!/prefers-reduced-motion/.test(q)) return m; return new Proxy(m, { get: (t, k) => { if (k === 'matches') return /no-preference/.test(q); const v = Reflect.get(t, k, t); return typeof v === 'function' ? v.bind(t) : v } }) }
  const call = (f, ...a) => { try { f(...a) } catch (e) { real.set(() => { throw e }) } }, rest = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r() }; c.port2.postMessage(0) })
  const next = (to) => { let k = 0, best = null; for (const [n, x] of due) if (x.t <= to && (!best || x.t < best.t)) { best = x; k = n } return best && [k, best] }
  /* while the deck opens, its time is the real one */
  const pump = async () => { while (live) { const t = now(); for (let n = 0, x; n < 200 && (x = next(t)); n++) { if (x[1].w) x[1].t = t + x[1].w; else due.delete(x[0]); call(x[1].f) } const L = asked; asked = []; for (const [, f] of L) call(f, t); await new Promise((r) => { let done = 0; const go = () => done++ || r(); real.raf(go); real.set(go, 20) }) } }
  pump()
  /* ---------- everything that moves by the browser's own means ---------- */
  const seen = new Map(), long = (a) => a.effect?.getComputedTiming().endTime ?? 0
  const adopt = () => { for (const a of document.getAnimations()) if (!seen.has(a) && a.playState !== 'finished' && a.playState !== 'idle') { seen.set(a, at - (+a.currentTime || 0) / (a.playbackRate || 1)); try { a.pause() } catch {} } }
  async function wind() { adopt(); const over = []; for (const [a, t0] of seen) { if (a.playState === 'idle' || !a.effect) { seen.delete(a); continue } const t = (at - t0) * (a.playbackRate || 1), z = long(a); if (Number.isFinite(z) && t >= z) { seen.delete(a); try { a.finish(); over.push(a) } catch {} } else a.currentTime = t } if (over.length) await rest() ; return over.length }
  const finite = () => [...seen.keys()].some((a) => a.playState !== 'idle' && Number.isFinite(long(a)))
  /* ---------- films and sound: they stand still, films are set to the moment, and it is written down what is heard when ---------- */
  const P = HTMLMediaElement.prototype, of = (k) => Object.getOwnPropertyDescriptor(P, k), N = { play: P.play, pause: P.pause, paused: of('paused'), time: of('currentTime'), ended: of('ended') }
  const films = new Map(), heard = [], done = new WeakSet(), begun = new WeakSet(), known = new WeakSet(), times = new WeakMap(), wish = new WeakMap() /* where the deck's own code wants it to begin */; let zero = 0, synth = false
  const loud = (e) => (e.muted ? 0 : e.volume), spot = (e, x) => { let t = ((at - x.t0) / 1000) * x.rate; if (e.duration > 0) t = e.loop ? t % e.duration : Math.min(t, e.duration); return t }
  const begin = (e, off = done.has(e) ? 0 : N.time.get.call(e)) => { done.delete(e); begun.add(e); times.set(e, (times.get(e) || 0) + 1); const rate = e.playbackRate || 1, s = { e, u: '', from: at - zero, off, rate, loop: e.loop, gain: [[at - zero, loud(e)]], to: null }; films.set(e, { t0: at - (off * 1000) / rate, rate, s, told: at, on: e.isConnected }); heard.push(s) }
  const halt = (e) => { const x = films.get(e); if (!x) return; x.s.to = at - zero; const t = spot(e, x); films.delete(e); if (Number.isFinite(t)) N.time.set.call(e, t) }
  P.play = function () { if (!films.has(this)) { begin(this); if (!live) rest().then(() => { for (const k of ['play', 'playing']) this.dispatchEvent(new Event(k)) }) } return Promise.resolve() }
  P.pause = function () { const was = films.has(this); halt(this); N.pause.call(this); if (was && !live) rest().then(() => this.dispatchEvent(new Event('pause'))) }
  Object.defineProperty(P, 'paused', { ...N.paused, get() { return !films.has(this) } }); Object.defineProperty(P, 'ended', { ...N.ended, get() { return done.has(this) } })
  Object.defineProperty(P, 'currentTime', { ...N.time, get() { const x = films.get(this); return x && !live ? spot(this, x) : N.time.get.call(this) }, set(v) { if (films.has(this) && !live) { halt(this); N.time.set.call(this, v); begin(this, +v || 0) } else { if (live) wish.set(this, +v || 0); done.delete(this); N.time.set.call(this, v) } } })
  for (const k of ['AudioContext', 'webkitAudioContext']) if (window[k]) window[k] = class extends window[k] { constructor(...a) { super(...a); synth = true } }
  const shows = (e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.visibility !== 'hidden' && +c.opacity > 0.01 && r.width > 0 && r.height > 0 }
  /* music without buttons that goes round and round is meant for the whole deck, wherever it was put */
  const home = (e) => slides().find((s) => s.contains(e)), here = () => slides()[which()], wide = (e) => e.localName === 'audio' && e.loop && !e.controls, media = () => document.querySelectorAll('video, audio')
  /* what starts by itself starts when its slide comes, and is over when the slide goes */
  const cues = () => { const now = here(); for (const [e, x] of [...films]) { const h = home(e); if (x.on && !e.isConnected || (h && h !== now && !wide(e))) P.pause.call(e) } for (const e of media()) if (e.autoplay && !begun.has(e)) { const h = home(e); if (!h || h === now) P.play.call(e) } }
  const ready = async (e) => { if (known.has(e)) return; known.add(e); if (e.readyState < 1) { e.preload = 'auto'; await new Promise((r) => { for (const k of ['loadedmetadata', 'error']) e.addEventListener(k, r, { once: true }); real.set(r, 4000); if (!e.networkState || e.networkState === 1) try { e.load() } catch {} }) }
    /* a recording straight from a browser does not say how long it is, until one asks for its far end */
    if (e.duration === Infinity) { await new Promise((r) => { const go = () => { if (Number.isFinite(e.duration)) r() }; e.addEventListener('durationchange', go); e.addEventListener('timeupdate', go); real.set(r, 3000); N.time.set.call(e, 1e9) }); N.time.set.call(e, 0) } }
  async function roll() {
    for (const e of media()) if (!N.paused.get.call(e)) N.pause.call(e)
    cues()
    for (const [v, x] of [...films]) {
      await ready(v); x.s.u ||= v.currentSrc || v.src; if (v.error || !(v.duration > 0) || v.duration === Infinity) { x.s.to = at - zero; x.s.broken = true; films.delete(v); done.add(v); continue } /* what cannot be played holds nothing up */ const g = loud(v); if (x.s.gain.at(-1)[1] !== g) x.s.gain.push([at - zero, g]); const raw = ((at - x.t0) / 1000) * x.rate, over = !v.loop && v.duration > 0 && raw >= v.duration; x.s.loop = v.loop
      if (v.localName === 'video' && v.duration > 0) { const t = over ? Math.max(0, v.duration - 0.05) : spot(v, x); if (Math.abs(N.time.get.call(v) - t) > 0.004) await new Promise((r) => { const go = () => { v.removeEventListener('seeked', go); r() }; v.addEventListener('seeked', go); real.set(go, 1500); N.time.set.call(v, t) }) }
      if (over) { x.s.to = at - zero; films.delete(v); done.add(v); for (const k of ['timeupdate', 'pause', 'ended']) v.dispatchEvent(new Event(k)) } else if (at - x.told >= 240) { x.told = at; v.dispatchEvent(new Event('timeupdate')) }
    }
  }
  /* ---------- one frame, as a page without code ---------- */
  let cached = new Map(), glass = new Map(), changed = true, last = ''
  const data = (u) => { if (!cached.has(u)) cached.set(u, fetch(u).then((r) => r.blob()).then((b) => new Promise((yes) => { const f = new FileReader(); f.onload = () => yes(f.result); f.onerror = () => yes(''); f.readAsDataURL(b) })).catch(() => '')); return cached.get(u) }
  const slides = () => window.formaSlides()[0], dash = (k) => (k.startsWith('--') ? k : k === 'cssOffset' ? 'offset' : k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()))
  /* the mark the deck gives its slide changes at once. What fills the screen is still the old one while the new one is pushed in, and in the middle of a turn it may be none */
  let kept = 0; const MARK = '.active,.present,.current,.is-active,.swiper-slide-active,[aria-current=true],[aria-hidden=false]', which = () => { const [L, i] = window.formaSlides(), M = L.filter((e) => e.matches(MARK)); if (M.length === 1) return (kept = L.indexOf(M[0])); return L.length ? (i < 0 ? kept : (kept = i)) : -1 }
  /* canvases are read right after they were painted: a 3D one forgets its picture soon after */
  const glasses = () => { for (const c of document.querySelectorAll('canvas')) if (c.width && c.height && shows(c)) try { glass.set(c, c.toDataURL('image/webp', 0.95)) } catch {} }
  async function page(W, H) {
    const root = document.documentElement, c = root.cloneNode(true), a = [root, ...root.querySelectorAll('*')], b = [c, ...c.querySelectorAll('*')], to = new Map(a.map((e, i) => [e, b[i]])), css = []; let n = 0
    const moving = new Map(); for (const x of document.getAnimations()) { const e = x.effect?.target, p = x.effect?.pseudoElement || ''; if (!e || !to.has(e)) continue; const k = moving.get(e) || new Map(); moving.set(e, k); const P = k.get(p) || new Set(); k.set(p, P); for (const f of x.effect.getKeyframes()) for (const q of Object.keys(f)) if (!/^(offset|computedOffset|easing|composite)$/.test(q)) P.add(dash(q)) }
    for (const [e, k] of moving) { const m = to.get(e), tag = 'f' + ++n; m.setAttribute('data-filmed', tag); for (const [p, P] of k) { const v = getComputedStyle(e, p || null); css.push(`[data-filmed="${tag}"]${p}{${[...P].map((q) => `${q}:${v.getPropertyValue(q)}!important`).join(';')}}`); if (!p) for (const q of P) m.style.setProperty(q, v.getPropertyValue(q), 'important') } }
    /* what is hidden stays as an empty place, so that numbers and order hold */
    for (const s of slides()) { const m = to.get(s); if (m && !shows(s) && !moving.has(s)) m.replaceChildren() }
    for (const e of document.querySelectorAll('video, canvas')) { const m = to.get(e); if (!m?.isConnected && !c.contains(m)) continue; let u = glass.get(e) || ''; if (e.localName === 'video') { if (e.videoWidth && e.readyState > 1) try { const k = document.createElement('canvas'); k.width = e.videoWidth; k.height = e.videoHeight; k.getContext('2d').drawImage(e, 0, 0); u = k.toDataURL('image/jpeg', 0.92) } catch {} ; u ||= e.poster ? await data(e.poster) : '' }
      const v = getComputedStyle(e), i = document.createElement('img'); for (const x of m.attributes) if (/^(class|style|id|data-filmed)$/.test(x.name)) i.setAttribute(x.name, x.value); for (const q of ['width', 'height', 'object-fit', 'object-position', 'display', 'position', 'left', 'top', 'right', 'bottom', 'border-radius', 'margin', 'background-color', 'z-index']) i.style.setProperty(q, v.getPropertyValue(q), 'important'); if (u) i.src = u; m.replaceWith(i) }
    /* a player for sound keeps its place on the slide, but cannot be drawn */
    for (const e of document.querySelectorAll('audio[controls]')) { const m = to.get(e); if (!c.contains(m)) continue; const v = getComputedStyle(e), i = document.createElement('div'); for (const q of ['width', 'height', 'display', 'position', 'left', 'top', 'right', 'bottom', 'margin']) i.style.setProperty(q, v.getPropertyValue(q), 'important'); m.replaceWith(i) }
    for (const e of c.querySelectorAll('script, noscript, link, meta, template, base, iframe, picture > source, audio, title, [data-notes-only], aside.notes')) e.remove()
    for (const [e, m] of to) if (e.localName === 'img' && c.contains(m)) { const u = e.currentSrc || e.src; m.removeAttribute('srcset'); m.removeAttribute('loading'); if (u && !u.startsWith('data:')) m.setAttribute('src', await data(u)) } else if (/^(input|textarea)$/.test(e.localName) && c.contains(m)) { if (e.localName === 'textarea') m.textContent = e.value; else { m.setAttribute('value', e.value); if (e.checked) m.setAttribute('checked', '') } }
    const inside = async (t) => { for (const u of new Set([...t.matchAll(/url\(\s*["']?((?:blob|https?):[^"')]+)/g)].map((m) => m[1]))) t = t.split(u).join((await data(u)) || 'data:,'); return t }
    /* only the letters that are used, or every frame would carry all of them */
    const used = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '').toLowerCase())), slim = (t) => t.replace(/@font-face\s*\{[^}]*\}/g, (m) => { const f = /font-family\s*:\s*["']?([^"';}]+)/.exec(m)?.[1].trim().toLowerCase(); return !f || used.has(f) ? m : '' })
    for (const e of c.querySelectorAll('style')) { if (e.hasAttribute('data-forma-quiet')) { e.remove(); continue } e.textContent = (await inside(slim(e.textContent))).replace(/:root\b/g, 'html').replace(/@media\s+(?:only\s+)?print\b/gi, '@media not all') } for (const e of c.querySelectorAll('[style*="url("]')) e.setAttribute('style', await inside(e.getAttribute('style')))
    for (const f of document.fonts) if (f.formaFace) css.push(f.formaFace)
    const s = document.createElement('style'); s.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' + css.join('\n'); (c.querySelector('head') || c).append(s); c.style.cssText += `;width:${W}px;height:${H}px;overflow:hidden;display:block`; const y = c.querySelector('body'); if (y) { y.style.minHeight = H + 'px'; y.scrollTop = 0 }
    /* what would run does nothing in a picture, and a name with a quote in it, from a slip in the deck, would make all of it unreadable */
    for (const e of [c, ...c.querySelectorAll('*')]) for (const a of [...e.attributes]) if (/^on/i.test(a.name) || !/^[A-Za-z_][\w.-]*(:[A-Za-z_][\w.-]*)?$/.test(a.name)) e.removeAttributeNode(a)
    return new XMLSerializer().serializeToString(c).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
  }
  /* ---------- what is asked ---------- */
  let steps = 0; addEventListener('forma-step', () => steps++); new MutationObserver(() => { changed = true }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true })
  /* the clock stands still around a press, so whatever is different right after it came from the press */
  const sign = () => which() + ':' + steps + ':' + (slides()[which()] || document.body).outerHTML
  const DO = {
    /* from here on the time is ours. What came in while the deck opened begins anew */
    async film() { for (const i of document.images) i.loading = 'eager'; await Promise.race([Promise.all([document.fonts?.ready, ...[...document.images].map((i) => i.decode?.().catch(() => {}))]), new Promise((r) => real.set(r, 6000))]); const early = [...films.keys()]; at = now(); zero = at; live = false; await rest(); seen.clear(); films.clear(); heard.length = 0; for (const v of media()) { N.pause.call(v); if (!early.includes(v)) begun.delete(v); if (v.readyState && N.time.get.call(v) !== (wish.get(v) || 0)) N.time.set.call(v, wish.get(v) || 0) } /* some had begun while the deck opened */
      for (const e of early) { const h = home(e); if (!h || h === here() || wide(e)) begin(e, wish.get(e) || 0) }
      for (const a of document.getAnimations()) { if (a.playState === 'finished' && !Number.isFinite(long(a))) continue; try { a.pause(); a.currentTime = 0; seen.set(a, at) } catch {} } dispatchEvent(new Event('forma-open')); await rest(); await wind(); return { at: which(), of: slides().length } },
    /* all that was heard, and the files it came from. Bytes only: the app does the listening */
    async sounds() { for (const s of heard) s.to ??= at - zero; const dead = new Set(heard.filter((s) => s.broken && loud(s.e)).map((s) => s.e)).size, L = heard.filter((s) => !s.broken && s.to > s.from && s.gain.some((g) => g[1] > 0)), U = [...new Set(L.map((s) => s.u))], files = await Promise.all(U.map((u) => (u ? fetch(u).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null) : null))); return { synth, dead, files, list: L.map(({ e, u, ...s }) => ({ ...s, of: U.indexOf(u), film: e.localName === 'video' })) } },
    /* one frame on */
    async next({ ms, w, h }) {
      const to = at + ms; for (let n = 0, x; n < 2000 && (x = next(to)); n++) { at = Math.max(at, x[1].t); if (x[1].w) x[1].t = at + x[1].w; else due.delete(x[0]); await wind(); call(x[1].f); await rest(); adopt() } at = to
      for (let n = 0; n < 4 && (await wind()); n++); const L = asked; asked = []; for (const [, f] of L) call(f, at); if (L.length) glasses(); await rest(); adopt(); await roll()
      const R = window.Reveal, left = window.formaLeft ? window.formaLeft() : R?.availableFragments ? +R.availableFragments().next : null, busy = finite() || (window.formaBusy || 0) > at || [...films.keys()].some((v) => !v.loop && (v.localName === 'video' ? shows(v) : !v.isConnected || (here() || document).contains(v))), plays = [...films.keys()].some((v) => !v.loop && times.get(v) < 4), rolls = [...films.keys()].some((v) => v.localName === 'video' && v.isConnected); if (!changed && !seen.size && !rolls && !(L.length && glass.size)) return { busy, plays, left, same: true, at: which() }
      if (!glass.size) glasses(); changed = false; const x = await page(w, h), same = x === last; last = x; await rest(); changed = false; return { busy, plays, left, same, at: which(), x: same ? '' : x }
    },
    press({ key }) { const was = sign(); if (window.Reveal?.next && slides().length) { window.Reveal.next(); changed = true; return rest().then(() => ({ at: which(), did: sign() !== was })) } const t = document.body || document.documentElement; for (const k of ['keydown', 'keyup']) { const e = new KeyboardEvent(k, { key, code: key, bubbles: true, cancelable: true }); for (const p of ['keyCode', 'which']) Object.defineProperty(e, p, { get: () => 39 }); t.dispatchEvent(e) } changed = true; return rest().then(() => ({ at: which(), did: sign() !== was })) },
    /* films and sounds on this slide that wait for a press on their button: in a video nobody presses it. What can be heard comes one after the other */
    roll() { let n = 0, voice = false; for (const v of (here() || document).querySelectorAll('video, audio[controls]')) { if (begun.has(v) || films.has(v) || !shows(v)) continue; if (!v.loop && loud(v)) { if (voice) continue; voice = true } P.play.call(v); if (!v.loop) n++ } return n },
  }
  addEventListener('message', (e) => { const d = e.data; if (e.source !== app || d?.forma !== K || !/^film-/.test(d.do)) return; e.stopImmediatePropagation(); const f = DO[d.do.slice(5)]; Promise.resolve().then(() => f(d)).then((v) => app.postMessage({ forma: K, type: 're', n: d.n, value: v ?? null }, '*'), (x) => app.postMessage({ forma: K, type: 're', n: d.n, error: String(x?.message || x) }, '*')) }, true)
})()
