// One open deck: its text, everything done to it, and the way back.
import { Source, walk, attr } from './source.mjs'
export class Deck {
  constructor(source, { first, past = [], future = [], files = new Map(), id } = {}) { Object.assign(this, { source, past, future, files, id: id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }); this.first = first || source.keep(); this.sent = []; this.saved = source.text }
  static open(input, name, files) { return new Deck(Source.open(input, name), { files }) }
  get dirty() { return this.source.text !== this.saved }
  /* do something to the text. The same key within a short while counts as one step, so dragging a slider is one undo */
  change(label, fn, { slide = 0, key = '', join = false } = {}) {
    const before = this.source.keep(); try { fn(this.source) } catch (e) { this.source.back(before); throw e }
    if (this.source.text === before.text) return false
    const top = this.past.at(-1), now = Date.now(); if (key && top?.key === key && (join || now - top.at < 1500)) { top.at = now; top.label = label } else this.past.push({ label, slide, key, at: now, keep: before })
    let room = 6e7; for (let i = this.past.length - 1; i >= 0; i--) { room -= this.past[i].keep.text.length; if (room < 0 || this.past.length - i > 200) { this.past.splice(0, i + (room < 0 && i < this.past.length - 1 ? 1 : 0)); break } } this.future = []; return true
  }
  step(from, to) { const s = from.pop(); if (!s) return null; to.push({ ...s, keep: this.source.keep() }); this.source.back(s.keep); return s }
  undo() { return this.step(this.past, this.future) }
  redo() { return this.step(this.future, this.past) }
  scripts() { const s = this.source; return [...walk(s.tree)].filter((e) => e.tagName === 'script' && attr(e, 'src') === undefined && !/json|template|text\/(?!javascript|babel|jsx)/.test(attr(e, 'type') || '') && s.inner(e)).map((e) => { const [start, end] = s.inner(e); return { start, end } }) }
  styles() { const s = this.source; return [...walk(s.tree)].filter((e) => e.tagName === 'style' && s.inner(e)).map((e) => { const [start, end] = s.inner(e); return { id: s.id(e), start, end } }) }
}
