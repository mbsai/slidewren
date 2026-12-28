// The menu that comes with the right mouse button, and the keys for the same things.
import { $, $$, el } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, words, page, src, goTo, undo } from './app.js'
import { SIZE } from './frame.js'
import { menu, copySlide, blankSlide, dropSlide } from './sorter.js'
import { openTab } from './panel.js'
import { newSlide } from './new.js'
import * as c from './clip.js'
import * as p from './place.js'
import * as l from './letters.js'
import { find, keysBox, hideSlide, isHidden, savePicture, numbersBox } from './extras.js'
import { ask, replace } from './files.js'

const Mac = /Mac|iP/.test(navigator.platform || ''), k = (t) => (Mac ? t.replace(/Ctrl\+/g, '⌘').replace(/Shift\+/g, '⇧').replace(/Alt\+/g, '⌥') : t)
const spot = (x, y) => ({ getBoundingClientRect: () => ({ left: x, top: y, bottom: y, right: x }), focus() { $('#stage').focus() } }), file = () => S.list?.how === 'file'
const item = (name, go, o = {}) => ({ name, go, ...o })
export function arrangeItems() { const P = S.picked.length; return [item('Bring to front', () => p.layer('front'), { icon: I.Front }), item('Bring forward', () => p.layer('up'), { icon: I.Up }), item('Send backward', () => p.layer('down'), { icon: I.Down }), item('Send to back', () => p.layer('back'), { icon: I.Back }), '-', item('Left edges', () => p.align('left'), { icon: I.EdgeL }), item('Middle, across', () => p.align('center'), { icon: I.MidX }), item('Right edges', () => p.align('right'), { icon: I.EdgeR }), item('Top edges', () => p.align('top'), { icon: I.EdgeT }), item('Middle, up and down', () => p.align('middle'), { icon: I.MidY }), item('Bottom edges', () => p.align('bottom'), { icon: I.EdgeB }), ...(P > 2 ? ['-', item('Same room between, across', () => p.spread('h'), { icon: I.SpreadH }), item('Same room between, down', () => p.spread('v'), { icon: I.SpreadV })] : []), '-', item('Turn left', () => p.turn(-90), { icon: I.TurnL }), item('Turn right', () => p.turn(90), { icon: I.TurnR }), item('Flip left and right', () => p.flip('h'), { icon: I.FlipH }), item('Flip up and down', () => p.flip('v'), { icon: I.FlipV })] }
export async function open(x, y) {
  if (S.mode === 'use' || !S.stage) return; const r = S.stage.el.getBoundingClientRect(), at = { x: (x - r.left) / S.scale, y: (y - r.top) / S.scale }; await S.stage.ask('pick', { ...at, keep: true }); const lock = await S.stage.ask('lockedAt', at), P = S.picked, o = P[0], here = spot(x, y), pasteName = c.has() ? item(`Paste ${c.clipText()}`, () => c.paste({ at }), { icon: I.Paste, key: k('Ctrl+V') }) : null
  if (!P.length || o.isSlide) return menu(here, [pasteName, lock ? item('Unlock this', () => p.lock(lock, false), { icon: I.Unlock }) : null, item('Pick everything', () => S.stage.ask('everything'), { icon: I.Around, key: k('Ctrl+A') }), '-', item('Slide background…', () => { S.stage.tell('select', { ids: [] }); openTab('design'); $('#panel').scrollLeft = 0 }, { icon: I.Palette }), item('Slide number and footer…', numbersBox, { icon: I.Hash, off: !file() }), '-', item('New slide', () => newSlide(here), { icon: I.Plus, key: 'Ctrl+M' }), item('Copy this slide', () => c.copySlides(), { icon: I.Copy, off: !file() }), item('Duplicate this slide', () => copySlide(), { icon: I.Twice, off: !file() }), item(isHidden() ? 'Show this slide again' : 'Hide this slide', () => hideSlide(), { icon: isHidden() ? I.Eye : I.EyeOff, off: !file() }), item('Delete this slide', () => dropSlide(), { icon: I.Trash, off: !file() }), '-', item('Find and replace…', find, { icon: I.Search, key: k('Ctrl+F') }), item('Keyboard shortcuts…', keysBox, { icon: I.Keys })])
  const own = P.every((x) => x.id), one = P.length === 1, near = o.free || o.twins < 2
  menu(here, [...(own ? [item('Cut', () => c.cut(), { icon: I.Cut, key: k('Ctrl+X') }), item('Copy', () => c.copy(), { icon: I.Copy, key: k('Ctrl+C') })] : []), pasteName, own ? item('Duplicate', () => c.twice(), { icon: I.Twice, key: k('Ctrl+D'), off: !file() }) : null, own ? item('Delete', () => c.del(), { icon: I.Trash, key: Mac ? '⌫' : 'Del' }) : null, '-',
    one && (o.words || o.empty) ? item('Change the words', () => words(at.x, at.y, true), { icon: I.Type }) : null, one && o.tag === 'img' ? item('Another picture…', async () => { const [f] = await ask('image/*'); if (f) replace(o.id, f) }, { icon: I.Image }) : null, one && o.chart ? item('Change the chart…', () => fire('chart', o.chart), { icon: I.Chart }) : null, one && (o.tag === 'img' || o.tag === 'svg' || o.chart) ? item('Save as picture…', () => savePicture(o), { icon: I.Download }) : null, own && one ? item('Link…', l.link, { icon: I.Link, key: k('Ctrl+K') }) : null,
    own ? item('Copy the style', () => c.copyLook(), { icon: I.Brush, key: k('Ctrl+Alt+C') }) : null, '-', own ? item('Bring to front', () => p.layer('front'), { icon: I.Front }) : null, own ? item('Send to back', () => p.layer('back'), { icon: I.Back }) : null, own ? item('Line up, turn, order…', () => menu(here, arrangeItems()), { icon: I.Grid }) : null, own && p.canGroup() ? item('Group', p.group, { icon: I.Group, key: k('Ctrl+G') }) : null, own && p.grouped() ? item('Ungroup', p.ungroup, { icon: I.Ungroup, key: k('Ctrl+Shift+G') }) : null, own ? item('Lock', () => p.lock(), { icon: I.Lock }) : null, own ? item('Animation…', () => openTab('turns'), { icon: I.Motion }) : null, void near].filter((x, i, a) => x && !(x === '-' && (!a.slice(0, i).some((y) => y && y !== '-')))))
}
const glass = $('#glass'); glass.addEventListener('contextmenu', (e) => { e.preventDefault(); if (S.deck && !S.typing) open(e.clientX, e.clientY) })
$('#marks').parentElement.addEventListener('contextmenu', (e) => { if (e.target.dataset?.h) { e.preventDefault(); open(e.clientX, e.clientY) } })

on('press', (e, go, key) => {
  const P = S.picked, stop = () => e.preventDefault(), any = P.length > 0 && !P[0].isSlide, inList = !!document.activeElement?.closest?.('#list'), alt = e.altKey, shift = e.shiftKey, code = e.code || ''
  if (key === 'escape' && c.dropLook()) return true
  if (key === 'contextmenu' || (shift && key === 'f10')) { stop(); const r = S.stage.el.getBoundingClientRect(), b = P[0]?.box; open(r.left + (b ? b[0] + b[2] / 2 : 720) * S.scale, r.top + (b ? b[1] + b[3] / 2 : SIZE[1] / 2) * S.scale); return true }
  if (key === 'f5') { stop(); window.Forma.present({ at: shift ? S.cur : 0 }); return true }
  if (e.ctrlKey && key === 'm') { stop(); newSlide($('#new')); return true }
  if (!go) { if ((key === 'delete' || key === 'backspace') && any) { stop(); c.del(); return true } if (key === '?') { keysBox(); return true } return false }
  if (alt && (key === 'c' || code === 'KeyC') && any) { stop(); c.copyLook({ arm: false }); return true } if (alt && (key === 'v' || code === 'KeyV') && any) { stop(); c.giveLook(); return true }
  if (alt) return false
  if (key === 'c') { if (inList || !any) { if (inList) { c.copySlides(); return true } return false } c.copy(); return true }
  if (key === 'x') { if (inList) { stop(); c.copySlides(); dropSlide(); return true } if (any) { stop(); c.cut(); return true } return false }
  if (key === 'v' && c.has()) { c.pasteSoon(e.isTrusted); return true }
  if (key === 'd') { stop(); if (inList || !any) copySlide(); else c.twice(); return true }
  if (key === 'a') { stop(); if (file() || S.list) S.stage.ask('everything'); return true }
  if (key === 'g') { stop(); shift ? p.ungroup() : p.group(); return true }
  if (key === 'f' || key === 'h') { if (key === 'h' && Mac) return false; stop(); find(); return true }
  if (key === 'k' && any) { stop(); l.link(); return true }
  if (key === 'u' && any && P[0].words) { stop(); l.line('underline'); return true }
  if (key === 'p' && !shift) { stop(); window.Forma.paper(); return true }
  if ((code === 'BracketRight' || code === 'BracketLeft') && any) { stop(); const f = code === 'BracketRight'; p.layer(shift ? (f ? 'front' : 'back') : f ? 'up' : 'down'); return true }
  if (shift && (key === '>' || key === '.' || key === '<' || key === ',') && any) { stop(); fire('grow', key === '>' || key === '.' ? 1.1 : 1 / 1.1); return true }
  return false
})
void [$$, el, say, page, src, goTo, undo, blankSlide]
