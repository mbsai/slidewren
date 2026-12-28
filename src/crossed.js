// The title row of a pop-up that is no window: the same cross at the top left, doing what the Escape key does.
import { el, icon } from './dom.js'
import * as I from './icons.js'
export const crossed = (box, title, leave) => { box.append(el('div.wintop.pop', el('button.cross', { type: 'button', title: 'Close', 'aria-label': 'Close', onclick: leave || (() => box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))) }, icon(I.X)), el('b', title))); return box }
