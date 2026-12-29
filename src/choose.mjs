// What Slidewren decides by itself, so that a draft looks designed whichever AI wrote it: the look, the backgrounds, and a better kind of slide than a list.
import { LOOKS } from './blank.mjs'
import { BEATS } from './frames.mjs'

/* ---------- the look, from what the deck is about ---------- */
const FIT = {
  clean: /\b(clinic\w*|hospital|patient\w*|medic\w*|trial|audit|compliance|safety|report|method\w*|protocol)\b/g,
  journal: /\b(paper|study|studies|thesis|literature|review|evidence|cohort|journal|theory|essay|dissertation)\b/g,
  dark: /\b(microscop\w*|fluorescen\w*|imaging|gel|astronom\w*|telescope|space|planets?|stars?|galax\w*|moon|night sky|code|software|server|database|cyber\w*|api)\b/g,
  bold: /\b(charity|volunteer\w*|health campaign|public health|staff|recruit\w*|union|council)\b/g,
  slate: /\b(engineer\w*|infrastructure|railway|bridge|water|energy|grid|logistics|transport|manufactur\w*|pipeline|sequencing|genom\w*)\b/g,
  lesson: /\b(lesson|pupils?|teach\w*|homework|classroom|exam|maths|grammar|curriculum|students?)\b/g,
  studio: /\b(design|portfolio|product design|architect\w*|interior|craft|furniture|typograph\w*)\b/g,
  poster: /\b(campaign|vaccin\w*|road safety|helmet|warning|emergency|advice|awareness)\b/g,
  blocks: /\b(startup|start-up|app|launch|hackathon|demo|creator|marketing|social media|brand|agency|growth|users)\b/g,
  graph: /\b(research|analysis|trends?|survey|data|statistic\w*|policy|model|forecast|science|physics|chemistry|mathemat\w*|measure\w*)\b/g,
  headline: /\b(manifesto|keynote|vision|future|revolution|music|sport\w*|football|festival|film|movie|fight|bold|concert)\b/g,
  evening: /\b(wine|whisky|perfume|luxury|gala|opera|theatre|jewel\w*|hotel|award\w*|wedding|poetry|philosophy|fashion)\b/g,
  leaf: /\b(climate|forest\w*|garden\w*|nature|wildlife|sustainab\w*|farm\w*|plants?|trees?|ecolog\w*|bees?|soil|wellness|birds?)\b/g,
  front: /\b(news|history|politic\w*|econom\w*|investors?|board|quarter\w*|strategy|budget|finance|revenue|leadership|market|government|governors)\b/g,
  sticker: /\b(kids?|children|toddlers?|nursery|play|games?|birthday|party|parents?|family|families|pets?|cartoon|fun|primary school)\b/g,
  panels: /\b(food|coffee|restaurant|cafe|bakery|recipe\w*|travel|museum|city|cities|tourism|building\w*|housing|sailing|shop|shops|retail|bike\w*|minibus)\b/g,
  pinned: /\b(workshop|interview\w*|lessons learned|community|library|libraries|reflection|retrospective|handmade|brainstorm\w*|ideas|stories|neighbour\w*|village|club)\b/g,
  blueprint: /\b(blueprint|prototype\w*|robot\w*|machine\w*|mechanic\w*|aerospace|aircraft|satellite\w*|electronics?|circuit\w*|hardware|drone\w*|construction|specification\w*|patent\w*|cad)\b/g,
  route: /\b(roadmap|milestones?|journey|metro|underground|trains?|tram|bus|buses|timetable|commut\w*|onboarding|process|workflow|mobility|traffic)\b/g,
  folders: /\b(archive\w*|records?|case stud(?:y|ies)|legal|law|court|contract\w*|investigation|genealogy|dossier|onboarding|handbook|human resources|documentation)\b/g,
  print: /\b(zine|print\w*|poster|comic\w*|illustrat\w*|art|artists?|gallery|exhibition|graphic|colou?r|youth|student union|magazine)\b/g,
  ticket: /\b(events?|conference|trip|tour|circus|fair|fundrais\w*|raffle|season|cinema|theme park|tickets?|programme|launch party|holiday)\b/g,
  contour: /\b(map|maps|geograph\w*|geolog\w*|terrain|mountain\w*|hiking|expedition|river\w*|landscape|glacier\w*|earthquake\w*|volcan\w*|national park|survey\w*|archaeolog\w*)\b/g,
  margin: /\b(lecture\w*|seminar\w*|syllabus|course|module|semester|supervis\w*|proposal|chapter|hypothes\w*|objectives?|references)\b/g,
  folio: /\b(humanit\w*|philolog\w*|book\w*|novel\w*|manuscript\w*|translat\w*|language\w*|linguistic\w*|religio\w*|ethic\w*|literary)\b/g,
  axis: /\b(experiment\w*|calibrat\w*|regression|variables?|instrument\w*|sensor\w*|signal\w*|spectr\w*|kinetic\w*|dose|assay\w*|simulation\w*)\b/g,
  mint: /\b(anatom\w*|physiolog\w*|nurs\w*|disease\w*|therap\w*|symptom\w*|diagnos\w*|pharmac\w*|surg\w*|dental|vaccines?|immun\w*|nutrition)\b/g,
  cursor: /\b(programming|python|javascript|rust|algorithm\w*|compiler\w*|function\w*|terminal|git|debug\w*|recursion|neural|machine learning|open.source|developer\w*)\b/g,
  column: /\b(typograph\w*|modernis\w*|bauhaus|identity|branding|guideline\w*|swiss|graphic design|architecture)\b/g,
  linen: /\b(yoga|skincare|ceramic\w*|textile\w*|interiors?|linen|wool|slow living|spa|candle\w*|tea|weaving|pottery)\b/g,
  ink: /\b(photograph\w*|essay|exhibition|minimal\w*|calligraph\w*|black and white|sculpture|curat\w*|biograph\w*)\b/g,
  haze: /\b(wellbeing|mental health|sleep|meditation|podcast\w*|sound|dream\w*|mood|product|platform|service)\b/g,
  nightfall: /\b(astronom\w*|space|cosmos|night|stars?|planets?|moon|orbit\w*|dreams?|aurora|sleep|telescope\w*)\b/g,
  confetti: /\b(celebrat\w*|anniversary|party|birthday|festival|graduation|holiday\w*|welcome|new year|awards?|thank)\b/g,
  capsule: /\b(harvest|kitchen|cooking|pasta|bread|garden|farm\w*|market|seasonal|cafe|menu|grocer\w*|vitamin\w*)\b/g,
  deco: /\b(theatre|cinema history|jazz|twenties|cocktail\w*|hotel|gala|ballroom|casino|heritage|vintage)\b/g,
  terrazzo: /\b(kitchen|tiles?|renovat\w*|home|apartment\w*|holiday|italy|italian|lifestyle|boutique|fashion|interior design)\b/g,
  cinema: /\b(films?|movies?|cinema|documentar\w*|director\w*|screenplay|scenes?|trailer|storytelling|series|actors?)\b/g,
}
const MOOD = { calm: ['clean', 'mint', 'linen', 'graph', 'leaf', 'contour'], serious: ['front', 'margin', 'clean', 'slate', 'axis'], scholarly: ['margin', 'graph', 'folio', 'journal', 'axis'], warm: ['pinned', 'capsule', 'panels', 'terrazzo', 'leaf', 'folders'], playful: ['sticker', 'confetti', 'blocks', 'pinned', 'print', 'ticket'], bold: ['headline', 'column', 'blocks', 'poster'], elegant: ['evening', 'deco', 'linen', 'ink', 'leaf'], technical: ['cursor', 'slate', 'axis', 'dark', 'blueprint', 'route'], quiet: ['ink', 'margin', 'linen', 'mint', 'folio'], dramatic: ['cinema', 'nightfall', 'headline', 'dark'], modern: ['haze', 'column', 'capsule', 'axis'] }
export const MOODS = Object.keys(MOOD)
const hash = (t) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
/* topic counts more than the slides, for the slides mention many things in passing */
export function chooseLook({ topic = '', text = '', mood = '' } = {}) {
  const T = topic.toLowerCase(), X = text.toLowerCase(), moods = mood.toLowerCase().split(/[^a-z]+/).filter((m) => MOOD[m]), mine = moods.length > 2 ? [] : moods, S = Object.keys(LOOKS).map((k) => { const n = (t) => (FIT[k] ? new Set(t.match(FIT[k]) || []).size : 0); return [k, 3 * n(T) + Math.min(3, n(X)) + mine.reduce((a, m) => a + (MOOD[m].includes(k) ? 4 - MOOD[m].indexOf(k) * 0.5 : 0), 0)] }).sort((a, b) => b[1] - a[1])
  if (S[0][1] > 0) return S[0][0]
  const any = ['graph', 'front', 'panels', 'leaf', 'blocks']; return any[hash(T + X.slice(0, 200)) % any.length]
}

/* ---------- the background of each slide ---------- */
/* kinds that stand out by themselves take a strong background, long ones stay on paper */
const LOUD = /^(number|say|quote|section)$/, OPEN = /^(cover|close)$/
export function grounds(kinds, asked, L, beat = 'a') { const Z = BEATS[beat] || BEATS.a
  const inner = asked.filter((_, i) => !OPEN.test(kinds[i])), dull = inner.length > 3 && new Set(inner.map((x) => x || 'plain')).size === 1, use = L.use || {}; let strong = 0, soft = 0
  const out = kinds.map((k, i) => {
    if (k === 'cover') return asked[i] && asked[i] !== 'plain' ? asked[i] : use.open || 'deep'; if (k === 'close') return asked[i] || use.close || 'deep'
    if (asked[i] && !dull) return asked[i]
    if (LOUD.test(k)) return Z.loud[strong++ % 2]; if (/^(points|lines|cards|steps|agenda|timeline|table|chart|pyramid|cycle|numbers|compare|takeaway|board|summary|evidence|week|programme)$/.test(k)) return Z.soft[soft++ % Z.soft.length]; return 'plain'
  })
  /* a deck with nothing loud in it gets one dark slide in the middle */
  if (kinds.length > 5 && !out.some((x, i) => !OPEN.test(kinds[i]) && /bright|deep/.test(x))) { const mid = kinds.length >> 1, at = [mid, mid + 1, mid - 1].find((i) => /^(cards|numbers|steps|points|lines|timeline)$/.test(kinds[i]) && !asked[i]) ?? (dull ? mid : -1); if (at > 0 && !OPEN.test(kinds[at])) out[at] = 'deep' }
  /* never three alike in a row, unless the AI asked for it */
  for (let i = 2; i < out.length; i++) if (out[i] === out[i - 1] && out[i] === out[i - 2] && !(asked[i] && !dull)) out[i] = out[i] === 'plain' ? 'tint' : 'plain'
  return out
}

/* ---------- a list that is really something else ---------- */
const plain = (t) => t.replace(/<[^>]+>/g, '').trim(), count = (t) => plain(t).split(/\s+/).filter(Boolean).length
/* "Name: what it is", "Name – what it is", or a bold beginning */
export function parted(li) {
  const m = /^<(b|strong)>([\s\S]{2,60}?)<\/\1>\s*[:.–—-]?\s*([\s\S]+)$/.exec(li) || /^()([^:.!?<>]{2,46}?)(?::\s+|\s+[–—]\s+|\s+-\s+)([\s\S]+)$/.exec(li); if (m && /\[[^\]]*$/.test(m[2])) return null; return m && count(m[3]) >= 1 && count(m[2]) <= 6 ? { h: m[2].replace(/:$/, '').trim(), p: m[3].trim().replace(/^./, (c) => c.toUpperCase()) } : null
}
const WHEN = /^((?:(?:in|by|since|from|until|before|after)\s+)?(?:(?:early|late|mid)[ -]?)?(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+)?(?:1[5-9]|20)\d\d(?:s|[–-]\d{2,4})?|q[1-4](?:\s+20\d\d)?|(?:week|day|month|year|phase|stage)\s+\d+|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\b[\s:,–—-]*(.+)$/i
const MUCH = /^((?:about|over|nearly|under|up to)?\s*[£$€¥₹+−-]?\s?\d[\d.,]*(?:\s?(?:%|x|k|m|bn|million|billion|°c|kg|km|per cent|percent))?)\s+(?!(?:in|of|out|to|or|and|by|times)\b)(.{4,})$/i
const FLOW = /\b(steps?|process|how (?:it|to|we|you)|stages?|workflow|procedure|recipe|cycle|path|route)\b/i
/* what the items of a list could be, and the kind of slide that shows them */
export function better({ li, ordered, head, before }) {
  const n = li.length; if (n < 2 || n > 7) return null; const T = li.map(plain), dates = T.map((t) => WHEN.exec(t)), much = T.map((t) => MUCH.exec(t)), parts = li.map(parted)
  if (n >= 3 && n <= 6 && dates.every(Boolean)) return { kind: 'timeline', items: dates.map((m) => ({ big: '', h: m[1].replace(/^./, (c) => c.toUpperCase()), P: [m[2].replace(/^./, (c) => c.toUpperCase())] })) }
  if (n <= 4 && much.every((m) => m && m[1].trim().length < 14)) return { kind: 'numbers', items: much.map((m) => ({ big: m[1].trim(), h: '', P: [m[2].replace(/^./, (c) => c.toUpperCase())] })) }
  if (n >= 2 && n <= 6 && parts.every(Boolean)) return { kind: ordered || FLOW.test(head) ? 'steps' : n === 2 ? 'compare' : 'cards', items: parts.map((p) => ({ big: '', h: p.h, P: [p.p] })) }
  if (n >= 3 && n <= 6 && (ordered || FLOW.test(head)) && T.every((t) => count(t) <= 14)) return { kind: 'steps', items: li.map((t) => ({ big: '', h: '', P: [t] })) }
  /* plain lists take turns: lines across, tiles, a heading beside the list */
  const say = ['lines', 'tiles', 'beside'], k = say[before % 3]; return k === 'tiles' && (n < 3 || n > 6 || T.some((t) => count(t) > 16)) ? { kind: 'beside' } : { kind: k }
}

/* ---------- a sign for a card that has none ---------- */
const LIKE = { money: 'coins', cost: 'coins', price: 'coins', budget: 'coins', saving: 'piggy-bank', time: 'clock', hours: 'clock', deadline: 'calendar', date: 'calendar', people: 'users', team: 'users', staff: 'users', member: 'users', customer: 'users', community: 'users', safety: 'shield-check', security: 'shield-check', risk: 'triangle-alert', danger: 'triangle-alert', problem: 'triangle-alert', idea: 'lightbulb', learn: 'graduation-cap', training: 'graduation-cap', student: 'graduation-cap', food: 'utensils', meal: 'utensils', energy: 'zap', power: 'zap', electricity: 'zap', heat: 'thermometer', temperature: 'thermometer', water: 'droplets', rain: 'cloud-rain', growth: 'trending-up', increase: 'trending-up', fall: 'trending-down', loss: 'trending-down', goal: 'target', aim: 'target', data: 'chart-column', result: 'chart-line', world: 'globe', travel: 'plane', road: 'route', place: 'map-pin', city: 'building-2', office: 'building-2', home: 'house', health: 'heart-pulse', care: 'hand-heart', doctor: 'stethoscope', sample: 'test-tube', test: 'clipboard-list', plan: 'clipboard-list', check: 'list-checks', gene: 'dna', nature: 'leaf', plant: 'sprout', animal: 'bird', waste: 'trash-2', reuse: 'recycle', delivery: 'truck', transport: 'bus', phone: 'smartphone', computer: 'laptop', software: 'laptop', message: 'message-circle', email: 'mail', news: 'newspaper', repair: 'wrench', tool: 'hammer', partner: 'handshake', agreement: 'handshake', law: 'scale', fair: 'scale', winner: 'trophy', quality: 'badge-check', reading: 'book-open', book: 'book-open', music: 'music', fun: 'smile', sleep: 'bed', light: 'sun', speed: 'gauge', fast: 'gauge', start: 'rocket', launch: 'rocket', secret: 'lock', privacy: 'lock', search: 'search', vote: 'vote', shop: 'store', product: 'package', noise: 'ear', weight: 'scale' }
export function signFor(text, names, used) { for (const w of plain(text).toLowerCase().match(/[a-z]{3,}/g) || []) for (const x of [w, w.replace(/ies$/, 'y'), w.replace(/s$/, ''), w.replace(/(ing|es|ed)$/, '')]) { const k = LIKE[x] || names.find((n) => n === x); if (k && names.includes(k) && !used.has(k)) return k } return '' }
