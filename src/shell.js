// What any program does without being asked: it saves by itself, asks before it closes on work that is in no file, and has a File menu.
import { S, on, state, stopTyping, autosave, save, choose, say } from './app.js'
import { keep, forget, asSaved } from './keep.js'
import { later } from './dom.js'
import { paper, present } from './present.js'
import { keysBox } from './keyboard.js'

/* a moment after the last change. Work that has no file yet is kept in Slidewren itself (keep.js) until it gets one */
const soon = later(autosave, 1500); on('changed', soon); on('typing', (yes) => { if (!yes) soon() }); on('saved', () => { if (S.deck?.dirty) soon() }); addEventListener('visibilitychange', () => { if (document.hidden) { soon.stop(); autosave() } })
for (const k of ['open', 'home', 'saved', 'changed']) on(k, () => { document.title = document.body.classList.contains('open') && S.deck ? `${S.deck.source.name.replace(/\.html?$/i, '')} – Slidewren` : 'Slidewren' })

const lost = async (h) => { try { await h.getFile?.(); return false } catch { return true } }
/* the window is about to close. null: nothing to ask. Otherwise what the question is about */
export async function leaving() {
  document.querySelector('dialog.ask[open]')?.dispatchEvent(new Event('cancel')) /* a question still open counts as not answered */; await stopTyping(); soon.stop(); await autosave(); await keep(); const d = S.deck, h = S.handle; if (!d?.dirty) return null
  const gone = h ? await lost(h) : false; return { name: d.source.name.replace(/\.html?$/i, ''), file: h && !gone ? h.name : '', gone: gone ? h.name : '' }
}
/* the answer: true when the window may close */
export async function leave(what) {
  const d = S.deck; if (what === 'save') { await save(); if (d.dirty) return false; await keep() }
  if (what === 'drop') { S.gone = d.id; await (S.handle && !(await lost(S.handle)) ? asSaved(d) : forget(d.id)) } S.leaving = true; return true
}
const open = () => document.body.classList.contains('open') && S.deck
const DO = { new: () => window.Forma.home().then(() => document.querySelector('#start .newdeck')?.scrollIntoView()), recent: () => window.Forma.home(), open: choose, save: () => open() && save(), saveas: () => open() && save(true), pdf: () => open() && paper('pdf'), print: () => open() && paper(), present: () => open() && present({ at: 0 }), keys: keysBox, report: () => window.Forma.report(), idea: () => window.Forma.report('idea'), updates: () => window.Forma.updates() }
/* chosen in the menu of the app */
export const menu = (what) => { if (document.querySelector('dialog[open]')) return; if (/^(save|saveas|pdf|print|present)$/.test(what) && !open()) return say('Open a deck first.'); return void DO[what]?.() }
Object.assign(window.Forma, { leaving, leave, menu }); void state
