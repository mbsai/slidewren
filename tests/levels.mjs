// Powers, small fractions, one-line formulas and accents, told from their places on the page.  node tests/levels.mjs
import { raised, lift, spelled, accents } from '../src/levels.mjs'
let bad = 0; const same = (a, b, t) => { const k = JSON.stringify(a) === JSON.stringify(b); console.log(k ? '  ok' : 'WRONG', t, k ? '' : JSON.stringify(a)); if (!k) bad++ }
/* a line of print: text, or [text, how far up, size] */
const line = (P, y = 100, x = 50) => P.map((p) => { const [s, up = 0, size = 10, dx] = Array.isArray(p) ? p : [p]; const w = s.length * size * 0.5, i = { s, x: dx ?? x, y: y - up, size, w }; x = Math.max(x, i.x + w); return i })
const page = (...L) => L.flat(), said = (t, ...L) => lift(t, raised(page(...L)))
same(said('savings of up to 108 flops', line(['savings of up to 10', ['8', 4, 7], ' flops'])), 'savings of up to 10⁸ flops', '10⁸ is not 108')
same(said('about 10-17 along', line(['about 10', ['−', 4, 7], ['17', 4, 7], ' along'])), 'about 10⁻¹⁷ along', 'a minus from another font')
same(said('at 50 cm-1 and 5 cm-1 .', line(['at 50 cm', ['−1', 4, 7], ' and 5 cm', ['−1', 4, 7], ' .'])), 'at 50 cm⁻¹ and 5 cm⁻¹ .', 'two of a kind in one line')
{ const a = line(['larger than ']), x = a[0].x + a[0].w, f = [{ s: '3', x, y: 96, size: 7, w: 3.5 }, { s: '2', x, y: 105, size: 7, w: 3.5 }], z = line(['n for all'], 100, x + 5); same(said('larger than 3 2 n for all', a, f, z), 'larger than 3/2 n for all', 'a small fraction'); same(said('the rows 3 2 1 and more', a, f, z), 'the rows 3 2 1 and more', 'the same digits elsewhere stay') }
same(said('as shown before12 in mice', line(['as shown before', ['12', 4, 7], ' in mice'])), 'as shown before12 in mice', 'a reference is no power'); same(said('in 108 patients', line(['in 108 patients'])), 'in 108 patients', '108 patients stay 108')
same(said('compound 3a-1 was', line(['compound 3a-1 was'])), 'compound 3a-1 was', 'a minus on the line stays')
const box = { x: 45, y: 85, w: 400, h: 20 }
same(spelled(line(['a', ['t', -2, 7], ' = 9.4 × 10', ['−5', 4, 7], ' ps', ['−2', 4, 7]]), box), 'a_t = 9.4 × 10^(−5) ps^(−2)', 'a formula on one line'); same(spelled([...line(['x = ']), { s: 'a + b', x: 72, y: 93, size: 10, w: 25 }, { s: 'c', x: 82, y: 107, size: 10, w: 5 }], box), '', 'a large fraction is left to its picture')
same(['Gr¨obner', 'Pad´e', 'Franc¸ois', 'Kol´aˇr', '5´ATG and 3´UTR', 'the vector ˆx'].map(accents), ['Gröbner', 'Padé', 'François', 'Kolář', '5´ATG and 3´UTR', 'the vector ˆx'], 'accents, and what is none')
console.log(bad ? `${bad} WRONG` : 'all right'); process.exit(bad ? 1 : 0)
