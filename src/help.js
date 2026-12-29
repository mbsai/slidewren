// Help: tell what went wrong or could be better, and look for a newer version. Slidewren sends nothing by itself: a mail opens in the mail program, to be read before it goes.
import VERSION from 'version'
import { $, el, icon } from './dom.js'
import * as I from './icons.js'
import { on, say, sorry } from './app.js'
import { btn } from './panel.js'
import { flying } from './logo.js'
import { menu } from './sorter.js'
import { keysBox } from './keyboard.js'
import { inApp, PASS } from './service.mjs'
import { latest, newer, SITE, RELEASES } from './update.mjs'

const MAIL = 'mbsai.research@gmail.com', LONG = 1900, DAY = 864e5
const kept = (k, v) => { try { if (v === undefined) return localStorage.getItem('slidewren-' + k) || ''; localStorage.setItem('slidewren-' + k, v) } catch { return '' } }
export const out = (url) => { const a = el('a', { href: url, rel: 'noopener', ...(url.startsWith('mailto:') && !inApp ? {} : { target: '_blank' }) }); document.body.append(a); a.click(); a.remove() }
/* what went wrong lately. Only the program's own words, and shown before it is sent */
const wrong = []; const note = (m, at) => { wrong.push(`${String(m).slice(0, 200)}${at ? ` (${at})` : ''}`); if (wrong.length > 3) wrong.shift() }
addEventListener('error', (e) => e.message && note(e.message, e.lineno ? `${e.lineno}:${e.colno}` : '')); addEventListener('unhandledrejection', (e) => note(e.reason?.message || e.reason))
/* a row of lines from the app */
async function ask(op, tell, signal) {
  const r = await fetch('/update', { method: 'POST', headers: { 'Content-Type': 'application/json', ...PASS }, body: JSON.stringify({ op }), signal }), rd = r.body.pipeThrough(new TextDecoderStream()).getReader(); let rest = '', last = {}
  for (;;) { const { value, done } = await rd.read(); if (value) { rest += value; const L = rest.split('\n'); rest = L.pop(); for (const l of L) { const j = JSON.parse(l); if (j.error) throw Error(j.error); if ('part' in j) tell?.(j.part); else last = j } } if (done) return last }
}
const system = async () => (inApp ? (await ask('here').catch(() => ({}))).system || navigator.userAgent : 'In a browser: ' + navigator.userAgent)
const dialog = (cls, ...inside) => { $('dialog.ask.' + cls)?.remove(); const d = el(`dialog.ask.${cls}`, ...inside); d.addEventListener('close', () => d.remove()); d.addEventListener('cancel', () => d.remove()); document.body.append(d); d.showModal(); return d }

/* ---------- a problem, or an idea ---------- */
export async function report(kind = 'problem') {
  const words = el('textarea', { rows: 6, 'aria-label': 'Your words', oninput: () => { hint.textContent = '' } }), facts = el('pre'), bug = () => d.querySelector('[name=kind]:checked').value === 'problem'
  const pick = (v, t) => el('label.check', el('input', { type: 'radio', name: 'kind', value: v, checked: v === kind, onchange: () => draw() }), t)
  const text = () => `${words.value.trim()}\n\n--\n${facts.textContent}`, head = () => (bug() ? 'Slidewren problem' : 'Slidewren feedback')
  const copy = async () => { try { await navigator.clipboard.writeText(text()); return true } catch { return false } }
  const mail = async () => {
    if (!words.value.trim()) { words.focus(); return void (hint.textContent = 'Write a few words first.') } const url = (b) => `mailto:${MAIL}?subject=${encodeURIComponent(head())}&body=${encodeURIComponent(b)}`; let u = url(text())
    /* some mail programs cut long text off */
    if (u.length > LONG) { if (!(await copy())) return void (hint.textContent = `This is too long for a mail link. Copy it, and send it to ${MAIL}.`); u = url('(The text is copied. Paste it here.)'); say('The text is copied. Paste it into the mail.', null, 9000) } else say(`No mail program opened? Write to ${MAIL}.`, ['Copy the text', () => copy()], 9000); out(u); d.close()
  }
  const hint = el('p.note', { role: 'status' }), d = dialog('report', el('h2', 'Report a problem or send feedback'), el('div.row', pick('problem', 'Something is wrong'), pick('idea', 'An idea or feedback')), words, el('details', el('summary', 'Added to the mail'), facts),
    el('p.note', 'Your mail program opens with this text, and nothing is sent before you send it. Your deck is not in it: attach it yourself if it helps.'), hint,
    el('div.row', el('button.main', { type: 'button', onclick: mail }, 'Write the mail'), btn('Copy the text', async () => { hint.textContent = (await copy()) ? `Copied. Send it to ${MAIL}.` : 'The text could not be copied.' }), btn('Post it on GitHub', () => { out(`${SITE}/issues/new?title=${encodeURIComponent(words.value.trim().split('\n')[0].slice(0, 80))}&body=${encodeURIComponent(text().slice(0, 4000))}`); d.close() }, { title: 'Everyone can read it there' }), btn('Cancel', () => d.close())))
  const draw = () => { words.placeholder = bug() ? 'What did you do, what happened, and what did you expect?' : 'What would make Slidewren better for you?' }; draw(); words.focus()
  facts.textContent = `Slidewren ${VERSION}`; const s = await system(); facts.textContent = [`Slidewren ${VERSION}`, s, `Window ${innerWidth} × ${innerHeight}`, ...(wrong.length ? ['Lately: ' + wrong.join(' | ')] : [])].join('\n')
}

/* ---------- a newer version ---------- */
/* remembered, so that it is still told after a restart */
let found = newer(kept('found'), VERSION) ? { version: kept('found') } : null; const auto = () => kept('updates') !== 'off'
const look = async () => { found = inApp ? await ask('look') : await latest(VERSION); if (!newer(found.version, VERSION)) found = null; kept('found', found?.version || ''); kept('looked', String(Date.now())); draw(); return found }
export async function updates() {
  const box = el('div'), own = el('input', { type: 'checkbox', checked: auto(), onchange: () => kept('updates', own.checked ? 'on' : 'off') }), stop = new AbortController()
  const d = dialog('update', el('h2', 'Updates'), box, inApp ? el('label.check', own, 'Look once a day by itself') : null); d.addEventListener('close', () => stop.abort()); const show = (...x) => box.replaceChildren(...x.flat().filter(Boolean)), bye = (t = 'Close') => btn(t, () => d.close())
  show(el('p', { role: 'status' }, flying(), 'Looking…')); let f; try { f = await look() } catch (e) { return show(el('p', { role: 'status' }, e.message), el('div.row', btn('Open the download page', () => out(RELEASES)), bye())) }
  if (!f) return show(el('p', { role: 'status' }, `You have the newest version, ${VERSION}.`), el('div.row', bye()))
  const page = btn('Open the download page', () => out(f.page)), offer = (m) => show(el('p', { role: 'status' }, m || `Slidewren ${f.version} is there. You have ${VERSION}.`), f.news ? el('pre.news', f.news.replace(/[#*`]/g, '').trim()) : null, el('div.row', f.file && inApp ? el('button.main', { type: 'button', onclick: go }, `Download it (${Math.round(f.file.size / 1e6)} MB)`) : null, page, bye('Later')))
  const go = async () => {
    const bar = el('progress', { max: 1, value: 0 }), t = el('p', { role: 'status' }, 'Downloading. You can go on working after closing this, but then the download stops.'); show(el('div.wait', flying(), t), bar, el('div.row', bye('Stop')))
    let r; try { r = await ask('get', (n) => { bar.value = n }, stop.signal) } catch (e) { if (d.isConnected) offer(e.message); return }
    const how = { mac: 'Slidewren closes and a window opens. Drag Slidewren into Applications there, choose Replace, and open it again.', win: 'Slidewren closes and the setup opens. Your decks stay.', linux: `It is in your Downloads folder. Install it with: sudo apt install ./${f.file.name}`, tar: 'It is in your Downloads folder. Unpack it and follow READ ME FIRST.txt.' }[r.kind]
    show(el('p', { role: 'status' }, `Slidewren ${f.version} is downloaded. ${how}`), el('div.row', el('button.main', { type: 'button', onclick: async () => { d.close(); await ask('open').catch((e) => sorry(e.message)) } }, /linux|tar/.test(r.kind) ? 'Show the file' : 'Close and install'), bye('Later')))
  }
  offer()
}

/* ---------- where it stands ---------- */
const ITEMS = () => [['Keyboard shortcuts', keysBox], ['Report a problem', () => report()], ['Send feedback', () => report('idea')], ['Check for updates', updates], ['Slidewren on GitHub', () => out(SITE)]]
const help = btn(icon(I.Help, 15), () => menu(help, ITEMS().map(([name, go]) => ({ name, go }))), { class: 'ib', title: 'Help and feedback', 'aria-label': 'Help and feedback', 'aria-haspopup': 'menu' })
$('#view [aria-label="Keyboard shortcuts"]').after(help)
function draw() {
  const P = $('#start .page'); if (!P) return; $('#start .about')?.remove(); $('#start .newone')?.remove()
  if (found) (P.querySelector('.lead') || P.querySelector('.top')).after(el('section.newone', el('span', `Slidewren ${found.version} is there. You have ${VERSION}.`), el('button.main', { type: 'button', onclick: updates }, 'See what is new')))
  P.append(el('footer.about', el('span', `Slidewren ${VERSION}`), ...ITEMS().slice(1).map(([t, f]) => el('button', { type: 'button', onclick: f }, t))))
}
on('home', draw); draw()
/* once a day, only in the app, and never in the way: no answer is no matter */
if (inApp && auto() && Date.now() - +kept('looked') > DAY) setTimeout(() => look().catch(() => {}), 4000)
Object.assign(window.Forma, { report, updates })
