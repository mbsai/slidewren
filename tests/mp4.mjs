// The colours written into the header of a video whose encoder left them out.  node tests/mp4.mjs
import { coloured, mp4 } from '../src/mp4.mjs'
let bad = 0; const ok = (c, w, m = '') => { if (!c) bad++; console.log(c ? '  ok ' : 'WRONG ', w, c ? '' : m) }, bytes = (h) => Uint8Array.from(h.match(/../g).map((x) => parseInt(x, 16))), hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
/* what Safari gives for 640 × 360 */
const safari = bytes('0164001effe100152764001eac1314240a02ff966a0404040f0804226001000428ee3cb0fdf8f800'), a = coloured(safari), b = coloured(a.config)
ok(a.colour?.matrix === 'bt709' && !a.colour.fullRange && hex(a.config) !== hex(safari), 'the colours are written in', a); ok(hex(a.config) === hex(b.config) && b.colour?.primaries === 'bt709', 'and found there the next time', [hex(a.config), hex(b.config)]); ok(hex(a.config).endsWith('000428ee3cb0fdf8f800'), 'what follows stays as it was')
ok(hex(coloured(bytes('0164')).config) === '0164' && coloured(new Uint8Array(60)).config.length === 60, 'what cannot be read is left alone')
const f = mp4({ width: 640, height: 360, fps: 30, codec: 'avc1.64001e', config: safari, chunks: [0, 1, 2].map((i) => ({ data: new Uint8Array(10 + i), t: Math.round((i * 1e6) / 30), key: !i })) }), all = Buffer.concat(f), at = all.readBigUInt64BE(all.indexOf('co64') + 12)
ok(Number(at) === all.indexOf('mdat') + 4 && all.indexOf('moov') < all.indexOf('mdat'), 'the table of contents comes first and points at the pictures', at); console.log(bad ? `${bad} wrong` : 'all right'); process.exit(bad ? 1 : 0)
