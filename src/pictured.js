// The same words always carry the same picture. Buttons and lists of the ribbon and the windows get theirs here, so none is forgotten and none differs.
import { el, icon } from './dom.js'
import * as I from './icons.js'
const WORDS = {
  Row: I.RowsAll, Column: I.ColsAll, 'All cells': I.Cells, Up: I.SortUp, Down: I.SortDown, 'All the same': I.Equal, 'Row above': I.RowAbove, 'Row below': I.RowBelow, 'Column before': I.ColBefore, 'Column after': I.ColAfter, 'Remove row': I.RowOff, 'Remove column': I.ColOff,
  'Join into one cell': I.Join, 'Split into single cells': I.Split, 'Add a row of totals': I.Sigma, 'Make a chart from it': I.Chart, 'Select the whole table': I.Table, 'Same width': I.SameW, 'Same height': I.SameH, 'One after another': I.InTurn, 'Together with the one before': I.Together, 'On a click of its own': I.Click,
  Swap: I.Swap, 'Select around it': I.Around, 'As before': I.Before, 'As it was': I.Before, 'Put back where it was': I.Before, 'Replace picture': I.Pic, 'See-through background': I.Eraser, 'Light and colour': I.Sun, 'On all': I.Files, Picture: I.Image, 'Add its colours': I.Palette, 'Swap rows and columns': I.Flip, Clear: I.Eraser, 'Open a CSV file': I.Open, 'Open a file': I.Open,
  'Add a column': I.ColAfter, Convert: I.FileIn, 'Ask AI': I.Chat, 'Ask AI to fix this slide': I.Chat, 'What it opens': I.Link, 'Remove the link': I.Unlink, 'Let go of what it joins': I.Unlink, 'Put them in the file': I.Download, 'New set': I.Again, 'Look again': I.Again, 'Save as a file': I.Download, 'From a PowerPoint template or file': I.Open, 'Undo the crop': I.Undo,
  'Drag to crop': I.Crop, Crop: I.Crop, 'Its own proportions': I.Before, 'Drag to measure': I.Ruler, 'Turn it round': I.TurnR, 'Make it the first and largest': I.Largest, 'Put something in it': I.Shapes, 'All arrows here like this': I.Brush, 'Put the boxes in order': I.Grid, 'Copy the text': I.Copy,
}
const LISTS = { 'Style of the table': I.TableLook, 'Room between rows': I.RoomV, Font: I.Type, Letters: I.RoomH, Case: I.Case, 'Line spacing': I.RoomV, Columns: I.Columns, 'Room below': I.RoomBelow, Tone: I.Contrast, 'In its frame': I.Frame, 'Shape of the picture': I.Shapes, 'Shape of the box': I.Shapes, Edges: I.SoftEdge, Shadow: I.Stacked }
const bare = (t) => t.trim().replace(/…$/, '')
export function dress(root) {
  for (const b of root.querySelectorAll('button')) { const i = !b.querySelector('svg,img,i') && WORDS[bare(b.textContent)]; if (i) { b.prepend(icon(i)); b.classList.add('with') } }
}
/* lists in the ribbon that stand without a word in front of them */
export function dressLists(root) { for (const s of root.querySelectorAll('.row>select')) { const i = LISTS[s.getAttribute('aria-label')], p = s.previousElementSibling; if (i && !p?.matches('.lab,.picsign')) s.before(el('span.picsign', { title: s.getAttribute('aria-label') }, icon(i))) } }
