// AI services that can answer a request when you have a key. The same code runs in the page and in the small launcher.
import { SEEKERS, SEEKBRIEF, seekText, heard, pagesOf, wordsOf } from './seek.mjs'
export const services = {
  claudecode: ['Claude Code', 'program'], codex: ['Codex, with ChatGPT', 'program'], antigravity: ['Antigravity, with Gemini', 'program'],
  anthropic: ['Claude', 'https://api.anthropic.com/v1'], openai: ['OpenAI', 'https://api.openai.com/v1'], gemini: ['Google Gemini', 'https://generativelanguage.googleapis.com/v1beta/openai'], openrouter: ['OpenRouter', 'https://openrouter.ai/api/v1'],
  mistral: ['Mistral', 'https://api.mistral.ai/v1'], deepseek: ['DeepSeek', 'https://api.deepseek.com'], xai: ['xAI Grok', 'https://api.x.ai/v1'], groq: ['Groq', 'https://api.groq.com/openai/v1'],
  together: ['Together AI', 'https://api.together.xyz/v1'], fireworks: ['Fireworks AI', 'https://api.fireworks.ai/inference/v1'], huggingface: ['Hugging Face', 'https://router.huggingface.co/v1'], vercel: ['Vercel AI Gateway', 'https://ai-gateway.vercel.sh/v1'], custom: ['Another service', ''],
}
/* programs on this computer, used with the sign-in a person already has there. Only the launcher can start them */
export const PROGRAMS = new Set(['claudecode', 'codex', 'antigravity'])
/* where a person gets a key */
export const KEYS = { anthropic: 'platform.claude.com', openai: 'platform.openai.com', gemini: 'aistudio.google.com', openrouter: 'openrouter.ai', mistral: 'console.mistral.ai', deepseek: 'platform.deepseek.com', xai: 'console.x.ai', groq: 'console.groq.com', together: 'api.together.ai', fireworks: 'app.fireworks.ai', huggingface: 'huggingface.co', vercel: 'vercel.com' }
/* these pass requests on to models of many makers: their lists are long, so free ones come first and the rest from A to Z */
export const MANY = new Set(['openrouter', 'together', 'fireworks', 'huggingface', 'vercel', 'groq', 'custom'])
/* how hard a model may think, from least to most. The service's own words, and what they are called here */
export const EFFORTS = { none: 'None: answers at once', minimal: 'Least', low: 'Low: quicker and cheaper', medium: 'Medium', high: 'High: slower, more careful', xhigh: 'Very high', max: 'Highest: slowest, costs most' }
/* what the list says a model takes. undefined: the list does not say */
const effortsOf = (m) => {
  const c = m.capabilities?.effort, o = Array.isArray(m.reasoning_options) ? m.reasoning_options.find((x) => x?.type === 'effort') : null, L = c ? (c.supported === false ? [] : Object.keys(EFFORTS).filter((k) => c[k]?.supported)) : m.effort?.supported_levels || m.reasoning?.supported_efforts || o?.values
  return Array.isArray(L) ? { levels: Object.keys(EFFORTS).filter((k) => L.includes(k)), usual: String(m.effort?.default_level || m.reasoning?.default_effort || '') } : undefined
}
const page = typeof window !== 'undefined'
export function address(value) {
  let u; try { u = new URL(value) } catch { throw Error('Write the whole address of the service, starting with https:// and ending with its version, such as /v1.') }
  if (u.search || u.hash || u.username || u.password || (u.protocol !== 'https:' && !(u.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname)))) throw Error('The address must start with https:// and hold no key or question mark.')
  return u.href.replace(/\/+$/, '')
}
const WHY = { 400: 'The service did not accept the request. The deck may be too long for this model, or the model may not take text like this.', 401: 'The service did not accept the key. Check it and try again.', 402: 'This account has no credit left at the service.', 403: 'This key may not use that model.', 404: 'The service does not know that model or address.', 413: 'The request is too long for this service. Ask about one slide instead.', 429: 'The service says you have reached a limit. Wait a little, or choose another model.', 529: 'The service is busy. Try again in a minute.' }
async function call({ service, key, base }, path, body, signal) {
  if (!Object.hasOwn(services, service)) throw Error('Choose a service.'); if ((!key && service !== 'custom') || /[^\x21-\x7e]/.test(key || '')) throw Error('The key is missing, or has a space or a strange character in it.')
  const url = service === 'custom' ? address(base) : services[service][1], head = service === 'anthropic' ? { 'x-api-key': key, 'anthropic-version': '2026-10-21', ...(page ? { 'anthropic-dangerous-direct-browser-access': 'true' } : {}) } : key ? { Authorization: 'Bearer ' + key } : {}
  let r; try { r = await fetch(url + path, { method: body ? 'POST' : 'GET', redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal, headers: body ? { ...head, 'Content-Type': 'application/json' } : head, body: body ? JSON.stringify(body) : undefined }) }
  catch { if (signal?.aborted) throw Error('Stopped.'); throw Error('The service could not be reached.' + (page ? ' Check the internet. Some services refuse requests from a page; starting Slidewren with “Open Slidewren.command” gets round that.' : ' Check the internet.')) }
  if (!r.ok) { let more = ''; try { const j = await r.json(); more = String(j.error?.message || j.message || '').replaceAll(key || '\0', '…').slice(0, 200) } catch {} if (/^provider returned error$/i.test(more.trim()) && ![401, 402, 429].includes(r.status)) throw Object.assign(Error('The model you chose is not running at the moment. Try again later, or choose another model under Connect AI.'), { status: r.status, more }); throw Object.assign(Error((WHY[r.status] || (r.status >= 500 ? 'The service has a problem of its own. Try again in a minute.' : `The service answered with error ${r.status}.`)) + (more ? ` It said: “${more}”` : '')), { status: r.status, more }) } return r
}
const OTHER = /(?:^|\/)(?:text-embedding|whisper|dall-e|tts-|gpt-image|omni-moderation|sora-|embed-|imagen|veo)|(?:^|[-/])(?:embedding|rerank|transcribe|realtime|tts|image|audio)(?:-|$)/i
/* free only where the list says so: every price nought (some ask nothing for words and a sum for each request), or a name that ends in :free */
const free = (m, id) => { const p = m.pricing || {}, a = p.prompt ?? p.input, b = p.completion ?? p.output; return /:free$/i.test(id) || (a != null && b != null && a !== '' && b !== '' && +a === 0 && +b === 0 && Object.entries(p).every(([k, v]) => k === 'web_search' || v == null || typeof v === 'object' || !(+v > 0))) }
export async function models(who, signal) {
  const out = new Map(); let next = ''; for (let i = 0; i < 20; i++) { const j = await (await call(who, '/models' + next, null, signal)).json().catch(() => null), rows = j?.data ?? j?.models ?? j; if (!Array.isArray(rows)) throw Error('The service sent no list of models. Write the name of one instead.')
    for (const m of rows) { const id = String(m?.id ?? m?.name ?? '').replace(/^models\//, ''); if (!id || OTHER.test(id) || m.active === false || m.supports_chat === false || /^(embedding|image|video|audio|speech|transcri\w*|tts|moderation|rerank\w*|realtime|evaluation|extraction)s?$/i.test(m.type || '') || m.capabilities?.completion_chat === false || (Array.isArray(m.architecture?.output_modalities) && (!m.architecture.output_modalities.includes('text') || m.architecture.output_modalities.some((x) => /audio|video/.test(x)))) || (Array.isArray(m.endpoints) && m.endpoints.every((x) => typeof x === 'string') && !m.endpoints.some((x) => /chat\/completions/.test(x)))) continue; out.set(id, { id, name: String(m.display_name || m.name || id).replace(/^models\//, ''), out: +m.max_tokens || 0, sees: Array.isArray(m.architecture?.input_modalities) ? m.architecture.input_modalities.includes('image') : m.capabilities?.image_input?.supported ?? (/^(anthropic|openai|gemini)$/.test(who.service) || undefined), free: free(m, id) || (Array.isArray(m.providers) && m.providers.length > 0 && m.providers.every((p) => p?.is_free === true)), effort: effortsOf(m), made: Date.parse(m.created_at) || m.created * 1000 || 0 }) }
    if (who.service === 'anthropic' && j.has_more && j.last_id) next = '?after_id=' + encodeURIComponent(j.last_id); else break }
  const L = [...out.values()], az = (a, b) => a.name.localeCompare(b.name, 'en', { numeric: true, sensitivity: 'base' }) || a.id.localeCompare(b.id), same = new Set(); for (const m of L) { const k = m.name.toLowerCase(); if (same.has(k)) for (const x of L) if (x.name.toLowerCase() === k && x.id !== x.name) x.twin = true; same.add(k) } for (const m of L) if (m.twin) { m.name += ` (${m.id})`; delete m.twin }
  return L.sort(MANY.has(who.service) ? (a, b) => b.free - a.free || az(a, b) : (a, b) => b.made - a.made || az(a, b))
}
/* the answer, piece by piece as it is written. Returns the whole of it */
export async function write(who, { model, text, most, effort, pictures }, signal, more = () => {}, plain = () => {}) {
  if (!model?.trim()) throw Error('Choose a model.'); const claude = who.service === 'anthropic', seen = (pictures || []).filter((p) => /^data:image\/(jpeg|png);base64,/.test(p)).slice(0, 12), messages = [{ role: 'user', content: seen.length ? [...seen.map((p) => (claude ? { type: 'image', source: { type: 'base64', media_type: p.slice(5, p.indexOf(';')), data: p.slice(p.indexOf(',') + 1) } } : { type: 'image_url', image_url: { url: p } })), { type: 'text', text }] : text }]
  const think = !effort || !Object.hasOwn(EFFORTS, effort) ? null : claude ? { output_config: { effort } } : /^(openrouter|vercel)$/.test(who.service) ? { reasoning: { effort } } : { reasoning_effort: effort }, room = /^(xhigh|max)$/.test(effort) ? 128000 : 64000
  const send = (extra) => call(who, claude ? '/messages' : '/chat/completions', { model, messages, stream: true, ...(claude ? { max_tokens: Math.min(most || (extra && room > 64000 ? 64000 : 32000), room) } : {}), ...extra }, signal)
  /* a model that does not know this effort is asked again without it, and the page says so */
  const r = await send(think).catch((e) => { if (!think || !/^(400|422)$/.test(e.status) || !/effort|reasoning|thinking|output_config/i.test(e.more)) throw e; plain(); return send(null) }); let all = '', end = '', rest = ''
  const line = (l) => { if (!l.startsWith('data:')) return; const d = l.slice(5).trim(); if (!d || d === '[DONE]') return; let j; try { j = JSON.parse(d) } catch { return } if (j.type === 'error' || j.error) throw Error('The service stopped: ' + (j.error?.message || 'no reason given') + '.')
    const t = claude ? (j.type === 'content_block_delta' && j.delta?.type === 'text_delta' ? j.delta.text : '') : j.choices?.[0]?.delta?.content || ''; if (claude ? j.type === 'message_delta' : j.choices?.[0]?.finish_reason) end = claude ? j.delta?.stop_reason || end : j.choices[0].finish_reason; if (t) { all += t; more(t, all) } }
  if (/json/.test(r.headers.get('content-type') || '')) { const j = await r.json(); all = claude ? (j.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('') : j.choices?.[0]?.message?.content || ''; end = j.stop_reason || j.choices?.[0]?.finish_reason || '' ; more(all, all) }
  else { const read = r.body.getReader(), dec = new TextDecoder(); try { for (;;) { const { done, value } = await read.read(); if (done) break; rest += dec.decode(value, { stream: true }); const L = rest.split(/\r?\n/); rest = L.pop(); L.forEach(line) } if (rest) line(rest) } catch (e) { if (signal?.aborted) throw Error('Stopped.'); throw e.message.startsWith('The service') ? e : Error('The connection broke before the answer was finished.') } }
  if (/^(max_tokens|length|model_context_window_exceeded)$/.test(end)) throw Error('The answer was cut off because it is longer than this model may write. Ask about one slide, or choose another model.'); if (/refusal|content_filter/.test(end)) throw Error('The model would not answer this request.'); if (!end) throw Error('The connection broke before the answer was finished.'); if (!all.trim()) throw Error('The model sent an empty answer.'); return all
}
/* one question that is looked up on the web. The whole answer at once, with the pages the search brought */
export async function seek(who, { model, kind, q, topic, effort }, signal, step = () => {}) {
  if (!SEEKERS.has(who.service)) throw Error(`${services[who.service]?.[0] || 'This service'} cannot search the web from here.`); if (!model?.trim()) throw Error('Choose a model.'); const text = seekText(kind, q, topic)
  if (who.service !== 'anthropic') {
    const tool = { openrouter: { type: 'openrouter:web_search' } }[who.service] || { type: 'web_search' }, ask = { model, instructions: SEEKBRIEF, input: text, tools: [tool], ...(who.service === 'openai' ? { store: false, include: ['web_search_call.action.sources'] } : {}) }
    const j = await (await call(who, '/responses', ask, signal)).json(); if (j.error) throw Error('The service stopped: ' + (j.error.message || 'no reason given') + '.'); return heard(kind, wordsOf(j), pagesOf(j))
  }
  const messages = [{ role: 'user', content: text }], pages = []; let all = '', bad = ''
  for (let i = 0; i < 4; i++) {
    const j = await (await call(who, '/messages', { model, max_tokens: 16000, system: SEEKBRIEF, messages, tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 6 }], ...(effort && Object.hasOwn(EFFORTS, effort) ? { output_config: { effort } } : {}) }, signal)).json()
    for (const c of j.content || []) { if (c.type === 'text') { all += c.text; for (const x of c.citations || []) if (x.url) pages.push(x) } else if (c.type === 'server_tool_use' && c.input?.query) step(c.input.query); else if (c.type === 'web_search_tool_result') Array.isArray(c.content) ? pages.push(...c.content.filter((x) => x.url)) : (bad = c.content?.error_code || 'unavailable') }
    if (j.stop_reason === 'pause_turn') { messages.push({ role: 'assistant', content: j.content }); continue }
    if (/refusal/.test(j.stop_reason)) throw Error('The model would not answer this request.'); if (j.stop_reason === 'max_tokens') throw Error('The answer was cut off because it became too long. Ask for less at once.'); break
  }
  if (!pages.length && bad) throw Error(bad === 'too_many_requests' ? 'The service has searched too often just now. Wait a little and try again.' : 'The search of this service did not work just now. Try again in a minute.'); return heard(kind, all, pages)
}
/* asked by the page: straight to the service, or through the launcher when Slidewren was started with it */
export const inApp = page && location.protocol === 'slidewren:'
export const relayed = page && (inApp || /^http:\/\/127\.0\.0\.1:\d+$/.test(location.origin)) && document.querySelector?.('meta[name=forma-relay]')
/* what shows the app that Slidewren itself asks, and not a deck inside it */
export const PASS = relayed ? { 'X-Forma-Pass': relayed.content } : {}
export async function through(op, who, ask, signal, more, plain) {
  if (PROGRAMS.has(who.service) && !relayed) throw Error('Slidewren can start this program only when it was opened with “Open Slidewren.command”.')
  if (!relayed || who.service === 'custom') return op === 'models' ? models(who, signal) : op === 'seek' ? seek(who, ask, signal, more) : write(who, ask, signal, more, plain)
  let r; try { r = await fetch('/ai', { method: 'POST', headers: { 'Content-Type': 'application/json', ...PASS }, signal, body: JSON.stringify({ op, who, ask }) }) } catch { throw Error(signal?.aborted ? 'Stopped.' : inApp ? 'Slidewren could not pass the request on. Close Slidewren, open it again and try once more.' : 'The Slidewren launcher has stopped. Start “Open Slidewren.command” again.') }
  const read = r.body.getReader(), dec = new TextDecoder(); let rest = '', all = '', list = null, fine = false; const line = (l) => { if (!l) return; const j = JSON.parse(l); if (j.error) throw Error(j.error); if (j.found) list = j.found; if (j.step) more?.(j.step); if (j.models) list = Object.assign(j.models, { plan: j.plan, paid: j.paid }); if (j.anew !== undefined) all = j.anew; if (j.plain) plain?.(); if (j.t) { all += j.t; more?.(j.t, all) } if (j.end) fine = true }
  try { for (;;) { const { done, value } = await read.read(); if (done) break; rest += dec.decode(value, { stream: true }); const L = rest.split('\n'); rest = L.pop(); L.forEach(line) } line(rest) } catch (e) { throw signal?.aborted ? Error('Stopped.') : e } if (!fine) throw Error('The connection broke before the answer was finished.'); return list || all
}
