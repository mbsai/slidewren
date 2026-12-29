// Every key the editor knows, in one table: the keys themselves, the list of shortcuts and the hints over the buttons all come from here.
/* [id, words, keys on Windows and Linux, keys on a Mac (the same if left out), where]. Mod is Ctrl, or Command on a Mac.
   where: t also while typing, p with something picked, a always. A row without an id is only told in the list */
export const CHORDS = [
  ['Edit', [
    ['', 'Copy, cut, paste', 'Mod+C|Mod+X|Mod+V'], ['twice', 'Duplicate', 'Mod+D', '', 'at'], ['', 'Duplicate by dragging', 'Ctrl and drag', 'Option and drag'],
    ['lookcopy', 'Copy the style', 'Mod+Shift+C|Mod+Alt+C', '', 'p'], ['lookgive', 'Give the style', 'Mod+Shift+V|Mod+Alt+V', '', 'p'], ['movecopy', 'Copy the animation', 'Alt+Shift+C', '', 'p'],
    ['', 'Undo, redo', 'Mod+Z|Mod+Y', 'Mod+Z|Mod+Shift+Z'], ['again', 'Do the last thing again', 'F4', 'F4|Mod+Y', 'a'], ['find', 'Find', 'Mod+F', '', 'at'], ['replace', 'Find and replace', 'Ctrl+H', 'Mod+Shift+H', 'at'], ['', 'Save, save as', 'Mod+S|Mod+Shift+S'], ['print', 'Print or PDF', 'Mod+P', '', 'at']]],
  ['Move and size', [
    ['', 'Move', 'Arrows'], ['', 'Move a little', 'Ctrl and arrows', 'Command and arrows'], ['', 'Wider, narrower, taller, lower', 'Shift and arrows'], ['', 'The same, a little', 'Ctrl, Shift and arrows', 'Command, Shift and arrows'],
    ['turnl', 'Turn left', 'Alt+Left', '', 'p'], ['turnr', 'Turn right', 'Alt+Right', '', 'p'],
    ['', 'Keep it level while dragging', 'Shift while dragging'], ['', 'Keep the middle in place', 'Ctrl while pulling a handle', 'Command while pulling a handle'], ['', 'Keep the proportions. Pictures always do', 'Shift while pulling a corner'], ['', 'Turn in steps of 15°', 'Shift while turning']]],
  ['Pick and arrange', [
    ['', 'Next thing, the one before', 'Tab|Shift+Tab'], ['all', 'Pick everything', 'Mod+A', '', 'a'], ['', 'Pick several', 'Shift and click, or draw a box'], ['', 'Let go', 'Escape'], ['things', 'List of everything on the slide', 'Alt+F10', '', 'at'],
    ['group', 'Group', 'Mod+G', 'Mod+G|Mod+Alt+G', 'p'], ['ungroup', 'Ungroup', 'Mod+Shift+G', 'Mod+Shift+G|Mod+Alt+Shift+G', 'p'], ['regroup', 'Group again', 'Mod+Shift+J', 'Mod+Alt+J|Mod+Shift+J', 'a'],
    ['up', 'Forward', 'Mod+]', 'Mod+]|Mod+Alt+Shift+F', 'p'], ['down', 'Backward', 'Mod+[', 'Mod+[|Mod+Alt+Shift+B', 'p'], ['front', 'To the front', 'Mod+Shift+]', 'Mod+Shift+]|Mod+Shift+F', 'p'], ['back', 'To the back', 'Mod+Shift+[', 'Mod+Shift+[|Mod+Shift+B', 'p']]],
  ['Text', [
    ['', 'Type into it', 'Any letter'], ['words', 'All its words, and out again', 'F2|Enter', '', 'p'], ['', 'Leave the text', 'Escape'], ['', 'New line in the same point', 'Shift+Enter'],
    ['', 'Bold, italic', 'Mod+B|Mod+I'], ['under', 'Underline', 'Mod+U', '', 'p'], ['bigger', 'Bigger', 'Mod+Shift+>', '', 'pt'], ['smaller', 'Smaller', 'Mod+Shift+<', '', 'pt'], ['font', 'Font', 'Mod+T|Mod+Shift+F', 'Mod+T', 'pt'], ['size', 'Text size', 'Mod+Shift+P', '', 'pt'],
    ['left', 'Align left', 'Mod+L', '', 'pt'], ['center', 'Align in the middle', 'Mod+E', '', 'pt'], ['right', 'Align right', 'Mod+R', '', 'pt'], ['justify', 'Align both sides', 'Mod+J', '', 'pt'],
    ['raise', 'Raised', 'Mod+Shift+=', 'Ctrl+Shift+Mod+=', 'pt'], ['lower', 'Lowered', 'Mod+=', 'Ctrl+Mod+=', 'pt'], ['plain', 'Clear the style', 'Ctrl+Space', '', 'pt'], ['case', 'Capitals, small letters', 'Shift+F3', '', 'pt'],
    ['in', 'More indent', 'Alt+Shift+Right', 'Ctrl+Shift+Right', 'pt'], ['out', 'Less indent', 'Alt+Shift+Left', 'Ctrl+Shift+Left', 'pt'], ['lineup', 'Move a point or paragraph up', 'Alt+Shift+Up', 'Ctrl+Shift+Up', 'pt'], ['linedown', 'Move it down', 'Alt+Shift+Down', 'Ctrl+Shift+Down', 'pt'], ['link', 'Link', 'Mod+K', '', 'pt']]],
  ['Slides', [
    ['new', 'New slide', 'Ctrl+M', 'Mod+Shift+N|Ctrl+M', 'at'], ['copyslide', 'Duplicate the slide', 'Mod+Shift+D', '', 'at'], ['', 'Pick several slides in the list', 'Shift or Ctrl and click', 'Shift or Command and click'], ['nextslide', 'Next slide', 'PageDown', '', 'a'], ['prevslide', 'Slide before', 'PageUp', '', 'a'], ['first', 'First slide', 'Mod+Home|Home', '', 'a'], ['last', 'Last slide', 'Mod+End|End', '', 'a'],
    ['', 'Move a slide, in the list', 'Mod+Up|Mod+Down'], ['', 'To the start or end, in the list', 'Mod+Shift+Up|Mod+Shift+Down'], ['', 'Delete a slide, in the list', 'Delete']]],
  ['View', [
    ['', 'Closer, further away', 'Ctrl and wheel', 'Command and wheel'], ['closer', 'Closer', 'Mod+Alt+=', '', 'at'], ['further', 'Further away', 'Mod+Alt+-', '', 'at'], ['whole', 'Whole slide', 'Mod+Alt+O', '', 'at'], ['guides', 'Guide lines', 'Alt+F9', '', 'at'], ['grid', 'Squares that things hold to', 'Shift+F9', '', 'at'],
    ['comment', 'New comment', 'Mod+Alt+M', '', 'at'], ['band', 'Hide or show the tools', 'Mod+F1', 'Mod+F1|Mod+Alt+R', 'at'], ['round', 'Next part of the window', 'F6', '', 'at'], ['roundback', 'Part before', 'Shift+F6', '', 'at'], ['menu', 'Menu of the thing', 'Shift+F10', '', 'a'], ['keys', 'This list', 'Mod+/|F1', '', 'at'], ['', 'This list, with nothing picked', '?']]],
  ['Presenting', [
    ['play', 'From the start', 'F5', 'F5|Mod+Shift+Enter', 'at'], ['playhere', 'From this slide', 'Shift+F5', 'Mod+Enter|Shift+F5', 'a'], ['playnotes', 'With notes in a second window', 'Alt+F5', 'Alt+Enter|Alt+F5', 'a'],
    ['', 'Next', 'Space|Right|Down|PageDown|N|Enter'], ['', 'Back', 'Backspace|Left|Up|PageUp'], ['', 'First, last slide', 'Home|End'], ['', 'Go to a slide', 'Its number, Enter'], ['', 'Black, white screen', 'B|W'], ['', 'Pen, pointer, wipe off', 'P|L|E'], ['', 'Pen', 'Ctrl+P', 'Mod+P'], ['', 'Arrow again', 'Ctrl+A', 'Mod+A'], ['', 'All slides at once', 'G|-'], ['', 'Stop', 'Escape']]],
]
const CODE = { '[': 'BracketLeft', ']': 'BracketRight', '=': 'Equal', '-': 'Minus', '/': 'Slash' }, ALSO = { '>': '.', '<': ',', '=': '+', '-': '_', '[': '{', ']': '}', '/': '?' }, LONG = { left: 'arrowleft', right: 'arrowright', up: 'arrowup', down: 'arrowdown', space: ' ' }
export function hits(spec, e, mac) {
  const P = spec.split('+'), k = P.pop().toLowerCase(), has = (n) => P.includes(n), now = (e.key || '').toLowerCase(), code = e.code || ''
  if (!!e.shiftKey !== has('Shift') || !!e.altKey !== has('Alt') || !!e.metaKey !== (mac && has('Mod')) || !!e.ctrlKey !== (has('Ctrl') || (!mac && has('Mod')))) return false
  if (/^[a-z]$/.test(k)) return now === k || (!/^[a-z]$/.test(now) && code === 'Key' + k.toUpperCase())
  return now === (LONG[k] || k) || (ALSO[k] && now === ALSO[k]) || (!!CODE[k] && code === CODE[k] && !/^[a-z]$/.test(now)) || (k === 'space' && code === 'Space')
}
const ALL = CHORDS.flatMap(([, L]) => L).filter((r) => r[0]), keysOf = (r, mac) => ((mac && r[3]) || r[2]).split('|')
/* which order these keys give, or ''. state: t while typing, p with something picked, n with nothing */
export function chord(e, mac, state) { for (const r of ALL) if ((r[4].includes('a') && state !== 't' || r[4].includes(state)) && keysOf(r, mac).some((k) => k !== 'Enter' && hits(k, e, mac))) return r[0]; return '' }
export const keyFor = (id, mac) => { const r = ALL.find((x) => x[0] === id); return r ? keysOf(r, mac)[0] : '' }
const SIGN = { Mod: ['Ctrl+', '⌘'], Ctrl: ['Ctrl+', '⌃'], Shift: ['Shift+', '⇧'], Alt: ['Alt+', '⌥'], Left: ['←', '←'], Right: ['→', '→'], Up: ['↑', '↑'], Down: ['↓', '↓'], Enter: ['Enter', '↩'], Delete: ['Del', '⌫'], Backspace: ['Backspace', '⌫'], Escape: ['Esc', 'Esc'], PageDown: ['Page Down', 'Page Down'], PageUp: ['Page Up', 'Page Up'] }
export const spell = (spec, mac) => spec.split('+').map((x) => SIGN[x]?.[mac ? 1 : 0] ?? x).join('')
/* the rows of the list, spelled for this computer */
export const told = (mac) => CHORDS.map(([name, L]) => [name, L.map((r) => [r[1], ((mac && r[3]) || r[2]).split('|').map((k) => (/ /.test(k) ? { say: k } : { key: spell(k, mac) }))])])
