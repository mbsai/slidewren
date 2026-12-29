// What Slidewren asks of the computer: read a document, and pass a request on to an AI. The launcher (server.mjs) and the app (app/main.mjs) both use it.
// Every answer is a row of lines, handed to `say` one at a time. code(name) brings one of the files beside this one.
const LARGE = 1.5e8, LONG = 2e7

/* a document to make slides from: read on this computer by the program in the folder "parser", and not kept */
export async function read(chunks, name, signal, say, code) {
  try {
    const P = await code('parser'); if (!(await P.here())) throw Error('none')
    const L = []; let n = 0; for await (const c of chunks) { n += c.length; if (n > LARGE) throw Error('The file is larger than 150 MB.'); L.push(c) }
    say({ doc: await P.parse(Buffer.concat(L), decodeURIComponent(String(name || '')), signal, (t) => say({ step: t })) })
  } catch (e) { say({ error: e.message }) }
}
/* the list of models, or an answer as it is written */
export async function ai(chunks, signal, say, code) {
  try {
    const dec = new TextDecoder(); let raw = ''; for await (const c of chunks) { raw += dec.decode(c, { stream: true }); if (raw.length > LONG) throw Error('The request is too long.') } raw += dec.decode()
    const { op, who, ask } = JSON.parse(raw), { services, models, write, seek } = await code('service'); if (op === 'bring') { say({ found: await (await code('onefile')).bring(String(ask?.url || ''), signal) }); return say({ end: true }) } if (!/^(models|write|seek)$/.test(op)) throw Error('Unknown request.')
    if (!Object.hasOwn(services, who?.service) || who.service === 'custom') throw Error('Choose a service from the list.')
    if (services[who.service][1] === 'program') { const g = await code('programs'); if (op === 'models') say(await g.models(who.service, signal)); else if (op === 'seek') say({ found: await g.seek(who.service, ask, signal, (step) => say({ step })) }); else await g.write(who.service, ask, signal, (t) => say({ t }), (all) => say({ anew: all })) }
    else if (op === 'models') say({ models: await models(who, signal) }); else if (op === 'seek') say({ found: await seek(who, ask, signal, (step) => say({ step })) }); else await write(who, ask, signal, (t) => say({ t }), () => say({ plain: true }))
    say({ end: true })
  } catch (e) { say({ error: e instanceof SyntaxError ? 'The request could not be read.' : e.message }) }
}
