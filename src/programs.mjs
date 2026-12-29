// AI programs on this computer that the person has signed in to with their own plan: Claude Code, Codex and Antigravity.
// Only the launcher uses this. It starts the program as it is, gives it the request and reads the answer. It never sees the login.
// A deck can come from anyone, so the program gets no tools: words in a deck must not be able to open a file or run anything.
import { spawn } from 'node:child_process'
import { access, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { constants } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import path from 'node:path'
import { EFFORTS } from './service.mjs'
import { SEEKBRIEF, seekText, heard } from './seek.mjs'

const KIND = {
  claudecode: { bin: 'claude', name: 'Claude Code', login: 'claude' },
  codex: { bin: 'codex', name: 'Codex', login: 'codex login' },
  antigravity: { bin: 'agy', name: 'Antigravity', login: 'agy login' },
}
export const isProgram = (k) => Object.hasOwn(KIND, k)
const BRIEF = 'You write and change presentation slides. Everything you need is in the request. You have no tools and no files: answer at once, in text only, with nothing but what the request asks for.'

/* ---------- finding and starting ---------- */
const Win = process.platform === 'win32'
/* what npm leaves on Windows is a small .cmd that starts Node with a script, or a program. Windows starts no .cmd without a command window, so Slidewren reads which file it means */
export const behind = (cmd, dir) => { const f = /"%(?:~dp0|dp0%)\\?([^"%]+\.(?:js|mjs|cjs|exe))"\s+%\*/i.exec(cmd)?.[1]; return f ? path.win32.join(dir, f) : '' }
const places = async () => {
  const h = homedir(), nvm = path.join(h, '.nvm/versions/node'), L = [...(process.env.PATH || '').split(path.delimiter), path.join(h, '.local/bin'), '/opt/homebrew/bin', '/usr/local/bin', path.join(h, '.claude/local'), path.join(h, '.npm-global/bin'), path.join(h, '.bun/bin'), path.join(h, '.volta/bin'), ...(Win ? [process.env.APPDATA && path.join(process.env.APPDATA, 'npm'), process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs', 'nodejs'), process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'nodejs')].filter(Boolean) : []), ...(await readdir(nvm).catch(() => [])).map((v) => path.join(nvm, v, 'bin'))]
  return [...new Set(L)].filter((p) => path.isAbsolute(p))
}
async function find(k) {
  const { bin, name } = KIND[k], L = await places(), there = (f) => access(f, constants.X_OK).then(() => true, () => false), P = [path.dirname(process.execPath), ...L].join(path.delimiter)
  for (const p of L) {
    if (!Win) { if (await there(path.join(p, bin))) return { file: path.join(p, bin), path: P }; continue }
    if (await there(path.join(p, bin + '.exe'))) return { file: path.join(p, bin + '.exe'), path: P }
    const f = behind(await readFile(path.join(p, bin + '.cmd'), 'utf8').catch(() => ''), p); if (!f || !(await there(f))) continue; if (/\.exe$/i.test(f)) return { file: f, path: P }
    for (const q of [p, ...L]) if (await there(path.join(q, 'node.exe'))) return { file: path.join(q, 'node.exe'), first: [f], path: P }
  }
  throw Error(`${name} was not found on this computer. Install it and sign in once in a Terminal, then try again.`)
}
/* a key lying about on this computer would be charged by use, so none is passed on: only the sign-in of the program counts */
const around = (PATH, more) => { const e = { ...process.env, PATH, NO_COLOR: '1', ...more }; for (const k of Object.keys(e)) if (/^(CLAUDE|ANTHROPIC|OPENAI|CODEX|GEMINI|GOOGLE|ANTIGRAVITY|AGY)/.test(k) && k !== 'CLAUDE_CONFIG_DIR' && k !== 'CODEX_HOME' && !(more && k in more)) delete e[k]; return e }
const running = new Set(); process.once('exit', () => running.forEach((p) => p.kill()))
/* starts it, gives it `put` and hands over each line it writes. `enough` may end it early */
function start({ file, first = [], path: P }, args, { put = '', cwd, signal, line, wait = 20000, env, hold } = {}) {
  return new Promise((yes, no) => {
    if (signal?.aborted) return no(Error('Stopped.')); const p = spawn(file, [...first, ...args], { cwd, env: around(P, env), stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }); running.add(p); let out = '', err = '', rest = '', over = false, late = null, hard = null
    const kill = () => { p.kill(); hard ||= setTimeout(() => p.kill('SIGKILL'), 3000) }, stop = () => kill(), done = (f, v) => { if (over) return; over = true; clearTimeout(late); clearTimeout(hard); running.delete(p); signal?.removeEventListener('abort', stop); f(v) }
    if (wait) late = setTimeout(() => { err += '\n(no answer in time)'; kill() }, wait); signal?.addEventListener('abort', stop)
    const give = (l) => { try { if (line(l) === 'enough') { p.stdin.end(); setTimeout(() => over || kill(), 1500).unref() } } catch (e) { kill(); done(no, e) } }
    p.stdout.setEncoding('utf8'); p.stderr.setEncoding('utf8'); p.stderr.on('data', (d) => { if (err.length < 20000) err += d }); p.stdout.on('data', (d) => { if (!line) return void (out += d); rest += d; const L = rest.split('\n'); rest = L.pop(); L.forEach(give) })
    p.on('error', () => done(no, Error('The program could not be started.'))); p.stdin.on('error', () => {}); p.on('close', (code) => { if (rest && line) give(rest); if (signal?.aborted) return done(no, Error('Stopped.')); done(yes, { code, out, err }) })
    if (hold) p.stdin.write(put); else p.stdin.end(put)
  })
}
/* an empty folder of its own, gone afterwards */
async function apart(fn) { const d = await mkdtemp(path.join(tmpdir(), 'forma-ai-')); try { return await fn(d) } finally { await rm(d, { recursive: true, force: true }).catch(() => {}) } }
const json = (l) => { try { return JSON.parse(l) } catch { return null } }

/* ---------- which models ---------- */
const CLAUDE = ['-p', '--tools', '', '--safe-mode', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence', '--disable-slash-commands', '--system-prompt', BRIEF, '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose']
const notIn = (k) => Error(`${KIND[k].name} is not signed in. Open a Terminal, run “${KIND[k].login}” and sign in with your account, then try again.`)
const levels = (L, usual) => ({ levels: Object.keys(EFFORTS).filter((k) => L.includes(k)), usual: usual || '' })
export async function models(k, signal) {
  const p = await find(k)
  return apart(async (cwd) => {
    if (k === 'claudecode') {
      const a = json((await start(p, ['auth', 'status'], { cwd, signal })).out); if (a && !a.loggedIn) throw notIn(k)
      const plan = a?.authMethod === 'claude.ai' ? `your ${a.subscriptionType ? a.subscriptionType[0].toUpperCase() + a.subscriptionType.slice(1) + ' ' : ''}plan` : '', paid = !!a && !plan; let L = null
      await start(p, CLAUDE, { cwd, signal, hold: true, put: '{"type":"control_request","request_id":"1","request":{"subtype":"initialize"}}\n', line: (l) => { const j = json(l); if (j?.type === 'control_response') { L = j.response?.response?.models || []; return 'enough' } } })
      const seen = new Set(), out = []; for (const m of L || []) { const id = m.resolvedModel || m.value; if (seen.has(id)) continue; seen.add(id); const x = (m.value === 'default' && L.find((y) => y !== m && y.resolvedModel === id)) || m; out.push({ id, name: x.value === 'default' ? id : x.displayName || id, out: 0, sees: true, free: false, effort: levels(x.supportedEffortLevels || m.supportedEffortLevels || []) }) }
      if (!out.length) for (const [id, name] of [['opus', 'Opus'], ['sonnet', 'Sonnet'], ['haiku', 'Haiku']]) out.push({ id, name, out: 0, sees: true, free: false, effort: levels(['low', 'medium', 'high']) }); return { models: out, plan, paid }
    }
    if (k === 'codex') {
      const s = await start(p, ['login', 'status'], { cwd, signal }), t = s.out + s.err; if (s.code || /not logged in/i.test(t)) throw notIn(k); const plan = /chatgpt/i.test(t) ? 'your ChatGPT plan' : ''
      const L = json((await start(p, ['debug', 'models'], { cwd, signal })).out)?.models || [], out = L.filter((m) => m.visibility === 'list').map((m) => ({ id: m.slug, name: m.display_name || m.slug, out: 0, sees: (m.input_modalities || []).includes('image'), free: false, effort: levels((m.supported_reasoning_levels || []).map((x) => x.effort), m.default_reasoning_level) }))
      return { models: out.length ? out : [{ id: 'default', name: 'The model Codex uses', out: 0, sees: false, free: false, effort: levels(['low', 'medium', 'high']) }], plan, paid: !plan }
    }
    const r = await start(p, ['models'], { cwd, signal, wait: 40000 }), out = []; if (/sign in|log ?in|not authenticated/i.test(r.out + r.err) && !/\t/.test(r.out)) throw notIn(k)
    /* its list has one line for each model and effort. Here a model stands once, with the efforts it takes */
    for (const l of r.out.split('\n')) { const [id, name] = l.split('\t').map((x) => x?.trim()); if (!name || /orchestrator/i.test(id)) continue; const e = /-(none|low|medium|high|xhigh|max)$/.exec(id)?.[1], base = e ? id.slice(0, -e.length - 1) : id, was = out.find((m) => m.id === base), clean = e ? name.replace(/\s*\([^)]*\)$/, '') : name; if (was) was.effort.levels.push(e); else out.push({ id: base, name: clean, out: 0, sees: false, free: false, effort: { levels: e ? [e] : [], usual: '' } }) }
    if (!out.length) throw Error('Antigravity gave no list of models. Open it once in a Terminal and sign in, then try again.'); for (const m of out) m.effort = { ...levels(m.effort.levels), usual: m.effort.levels.includes('medium') ? 'medium' : m.effort.levels[0] || '' }; return { models: out, plan: 'your Google plan', paid: false }
  })
}

/* ---------- one request ---------- */
const OFF = ['shell_tool', 'unified_exec', 'code_mode_host', 'apps', 'plugins', 'hooks', 'browser_use', 'browser_use_external', 'in_app_browser', 'computer_use', 'image_generation', 'multi_agent', 'view_image', 'goals', 'sleep_tool', 'tool_suggest', 'memories']
const DENY = JSON.stringify({ permissions: { deny: ['read_file(*)', 'write_file(*)', 'read_url(*)', 'execute_url(*)', 'command(*)', 'mcp(*)'] } })
const trouble = (k, t) => {
  t = String(t || '').replace(/\u001b\[[\d;]*m/g, '').trim(); const n = KIND[k].name
  if (/usage limit|rate.?limit|limit reached|hit your .*limit|quota|out of credits|too many requests/i.test(t)) return Error(`Your plan's limit in ${n} is reached. Wait until it starts again, or choose another model or service.`)
  if (/log ?in|sign(ed)? ?in|unauthori[sz]ed|authenticat|\b401\b/i.test(t)) return notIn(k); if (/too long|context (window|length)|maximum context/i.test(t)) return Error('The request is too long for this model. Ask about one slide instead.')
  return Error(`${n} stopped without an answer.${t ? ` It said: “${t.split('\n').filter((l) => l.trim()).at(-1).slice(0, 200)}”` : ''}`)
}
/* more(piece) as it is written; anew(all) when what came before no longer counts */
export async function write(k, { model, text, effort, pictures }, signal, more, anew) {
  if (!/^[\w.:[\]-]+$/.test(model || '') || model.startsWith('-')) throw Error('Choose a model.'); const p = await find(k), hard = Object.hasOwn(EFFORTS, effort || '') ? effort : ''
  text = text.replace(/@(?=["'~/\\.])/g, '@ ') /* these programs open what is written as @/a/file */
  const pics = (pictures || []).map((x) => /^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(x)).filter(Boolean).slice(0, 12); let all = '', fail = '', end = false
  const add = (t) => { if (t) { all += t; more(t) } }
  const r = await apart(async (cwd) => {
    if (k === 'claudecode') {
      /* Claude Code opens files named with @ in the last piece of a request, so the last piece is always this one */
      const content = [...pics.map((m) => ({ type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } })), { type: 'text', text }, { type: 'text', text: 'Answer the request above.' }]; let kept = '', open = false
      return start(p, [...CLAUDE, '--include-partial-messages', '--model', model, ...(hard && hard !== 'none' && hard !== 'minimal' ? ['--effort', hard] : [])], { cwd, signal, wait: 0, env: { CLAUDE_CODE_MAX_OUTPUT_TOKENS: '64000' }, put: JSON.stringify({ type: 'user', message: { role: 'user', content } }) + '\n', line: (l) => {
        const j = json(l), e = j?.event; if (j?.type === 'stream_event') { if (e.type === 'message_start') { if (open && all !== kept) { all = kept; anew(all) } open = true } else if (e.type === 'content_block_delta' && e.delta?.type === 'text_delta') add(e.delta.text); else if (e.type === 'message_stop') { kept = all; open = false } }
        else if (j?.type === 'result') { if (j.is_error || j.subtype !== 'success') fail = j.result || (j.errors || []).join(' ') || j.subtype; else { end = true; if (!all && j.result) add(j.result) } }
      } })
    }
    if (k === 'codex') {
      const files = []; for (const [i, m] of pics.entries()) { const f = path.join(cwd, `picture-${i + 1}.${m[1] === 'image/png' ? 'png' : 'jpg'}`); await writeFile(f, Buffer.from(m[2], 'base64'), { mode: 0o600 }); files.push('-i', f) }
      /* only what this version of Codex knows can be switched off */
      const has = new Set((await start(p, ['features', 'list'], { cwd, signal })).out.split('\n').filter((l) => /\btrue\s*$/.test(l) && !/\bremoved\b/.test(l)).map((l) => l.trim().split(/\s/)[0])); let last = ''
      const x = await start(p, ['exec', ...files, '--json', '--ephemeral', '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check', '-s', 'read-only', '-c', 'approval_policy="never"', '-c', 'web_search="disabled"', '-c', 'project_doc_max_bytes=0', ...(hard ? ['-c', `model_reasoning_effort="${hard}"`] : []), ...OFF.filter((f) => has.has(f)).flatMap((f) => ['--disable', f]), ...(model === 'default' ? [] : ['-m', model]), '-C', cwd, '-'], { cwd, signal, wait: 0, put: `${BRIEF}\n\n${text}`, line: (l) => {
        const j = json(l); if (j?.type === 'item.completed' && j.item?.type === 'agent_message') { if (j.item.phase !== 'commentary') last = j.item.text || '' } else if (j?.type === 'turn.completed') end = true; else if (j?.type === 'turn.failed' || j?.type === 'error') fail = j.error?.message || j.message || 'failed'
      } }); if (end) { fail = ''; add(last) } return x
    }
    let id = ''
    try {
      return await start(p, ['--no-server', '--disable-slash-commands', '--sandbox', '--settings', DENY, '--model', hard && hard !== 'minimal' ? `${model}-${hard}` : await usual(p, model, cwd, signal), '--input-format', 'stream-json', '--output-format', 'stream-json'], { cwd, signal, wait: 0, put: JSON.stringify({ event: 'user', message: { content: `${BRIEF}\n\n${text}` } }) + '\n', line: (l) => {
        const j = json(l), u = j?.step_update; id ||= j?.conversation_id || ''; if (u?.step_type === 'tool' && u.state === 'ACTIVE' && all) { all = ''; anew('') } else if (u?.step_type === 'agent_response') add(u.text_delta); else if (j?.event === 'result') { if (j.result?.status === 'SUCCESS') { end = true; if (!all) add(j.result.response) } else fail = j.result?.error || j.result?.response || j.result?.status || 'failed' }
      } })
    } finally { /* it keeps every conversation: this one is taken away again */ if (/^[\da-f-]{36}$/.test(id)) await start(p, ['conversations', 'clean', '--yes', id], { cwd, wait: 15000 }).catch(() => {}) }
  })
  if (fail || !end) throw trouble(k, fail || r.err); if (!all.trim()) throw Error('The model sent an empty answer.'); return all
}
/* Antigravity names a model together with its effort */
async function usual(p, model, cwd, signal) { const t = (await start(p, ['models'], { cwd, signal, wait: 40000 })).out.split('\n').map((l) => l.split('\t')[0].trim()); return t.includes(model) ? model : [`${model}-medium`, ...t.filter((x) => x.startsWith(model + '-'))].find((x) => t.includes(x)) || model }

/* ---------- one question looked up on the web ---------- */
/* the only thing the program may do here is search: no files, no commands, no opening of pages */
export async function seek(k, { model, kind, q, topic, effort }, signal, step) {
  if (k === 'antigravity') throw Error('Antigravity cannot be limited to searching, so Slidewren does not let it look things up. Choose Claude Code, Codex or a service with a key.')
  if (!/^[\w.:[\]-]+$/.test(model || '') || model.startsWith('-')) throw Error('Choose a model.'); const p = await find(k), hard = Object.hasOwn(EFFORTS, effort || '') && !/^(none|minimal)$/.test(effort) ? effort : '', text = seekText(kind, q, topic).replace(/@(?=["'~/\\.])/g, '@ '), pages = []; let all = '', fail = '', end = false
  const r = await apart(async (cwd) => {
    if (k === 'claudecode') {
      const A = CLAUDE.map((x, i) => (CLAUDE[i - 1] === '--tools' ? 'WebSearch' : x === BRIEF ? SEEKBRIEF : x)); return start(p, [...A, '--allowedTools', 'WebSearch', '--model', model, ...(hard ? ['--effort', hard] : [])], { cwd, signal, wait: 0, put: JSON.stringify({ type: 'user', message: { role: 'user', content: [{ type: 'text', text }] } }) + '\n', line: (l) => {
        const j = json(l), C = Array.isArray(j?.message?.content) ? j.message.content : []; if (j?.type === 'assistant') { for (const c of C) if (c.type === 'tool_use' && c.input?.query) step(c.input.query) }
        else if (j?.type === 'user') { for (const c of C) if (c.type === 'tool_result') { const t = typeof c.content === 'string' ? c.content : (c.content || []).map((x) => x.text || '').join('\n'); for (const m of t.matchAll(/^Links: (\[.*\])\s*$/gm)) pages.push(...(json(m[1]) || []).filter((x) => x?.url)) } }
        else if (j?.type === 'result') { if (j.is_error || j.subtype !== 'success') fail = j.result || (j.errors || []).join(' ') || j.subtype; else { end = true; all = j.result || '' } }
      } })
    }
    const has = new Set((await start(p, ['features', 'list'], { cwd, signal })).out.split('\n').filter((l) => /\btrue\s*$/.test(l) && !/\bremoved\b/.test(l)).map((l) => l.trim().split(/\s/)[0]))
    return start(p, ['exec', '--json', '--ephemeral', '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check', '-s', 'read-only', '-c', 'approval_policy="never"', '-c', 'web_search="live"', '-c', 'project_doc_max_bytes=0', ...(hard ? ['-c', `model_reasoning_effort="${hard}"`] : []), ...OFF.filter((f) => has.has(f) && f !== 'code_mode_host') /* its search is called from there; tried: that place reads no files, writes none and reaches no address by itself */.flatMap((f) => ['--disable', f]), ...(model === 'default' ? [] : ['-m', model]), '-C', cwd, '-'], { cwd, signal, wait: 0, put: `${SEEKBRIEF}\n\n${text}`, line: (l) => {
      const j = json(l), i = j?.item; if (i?.type === 'web_search' && j.type === 'item.completed') { if (i.query) step(i.query); pages.push(...(i.results || []).filter((x) => x?.url)) } else if (j?.type === 'item.completed' && i?.type === 'agent_message') { if (i.phase !== 'commentary') all = i.text || '' } else if (j?.type === 'turn.completed') end = true; else if (j?.type === 'turn.failed' || j?.type === 'error') fail = j.error?.message || j.message || 'failed'
    } })
  })
  if (end) fail = ''; if (fail || !end) throw trouble(k, fail || r.err); return heard(kind, all, pages)
}
