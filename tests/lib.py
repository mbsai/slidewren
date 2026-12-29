"""Shared by the browser tests: opens Slidewren (once called Forma) the way a person would, from the file, with the network cut off unless asked."""
import sys,pathlib,json,time,re
HERE=pathlib.Path(__file__).parent;ROOT=HERE.parent.parent;FORMA=HERE.parent/'Slidewren.html'
from browser import launch
from playwright.sync_api import sync_playwright
BENCH={n:HERE.parent/f'examples/{n}.html' for n in ['Campaign pitch','Hot weather','Investor pitch','Leaky model','Quarter review','Seat belts','Slow query review','Why we have seasons']}
DECKS={**{p.stem:p for p in sorted((HERE/'decks').glob('*.html'))},**BENCH}
# A group of tools that has no room is folded into a button with its name. A person clicks that button first, and so do the tests: before they use a tool in a folded group, they open it.
from playwright.sync_api import Page,Locator
_IN="e=>{const s=e.closest&&e.closest('#panel>section.folded:not(.out)');return !!s&&!e.closest('.fold')}"
# Each tab has its own tools. A person goes to the tab first, and so do the tests: to the one that holds what they want to use.
def _tab(L):
    t=L.evaluate("e=>{const a=e.closest&&e.closest('#panel>.away');if(a)return a.dataset.at;const p=e.closest&&e.closest('#add');return p&&p.hidden?'insert':''}",timeout=2000)
    if t:L.page.locator(f'#tabs [data-t={t}]').click(timeout=3000);L.page.wait_for_timeout(60)
    if L.evaluate("e=>!!(e.closest&&e.closest('#add>section.folded'))&&!e.closest('.fold')",timeout=2000):L.evaluate("e=>e.closest('section').classList.remove('folded')")
_OWN=re.compile(r'#panel|data-opens|#(convert|step|starts|takes|waits|bytext|onebyone|alike|live|fly|turn|wait|morphcopy|brandbox)\b|\.(looks|schemes|convert)\b|aria-label=\\?"(Colours|Look|Colour|Arrangement)')
def _seek(L,any=False):
    g=L.page
    if not(any or _OWN.search(str(L))) or not g.evaluate("()=>!!window.Forma?.S.deck&&document.body.classList.contains('open')&&!document.querySelector('dialog[open]')&&!!document.querySelector('#tabs')"):return
    was=g.evaluate("document.querySelector('#tabs [aria-selected=true]')?.dataset.t");L_=['edit'] if g.evaluate("!!Forma.S.typing") else ['edit','design','turns']
    for t in L_:
        if t==was:continue
        g.evaluate("t=>document.querySelector(`#tabs [data-t=${t}]`)?.click()",t);g.wait_for_timeout(110)
        if L.count():return
    if was:g.evaluate("t=>document.querySelector(`#tabs [data-t=${t}]`)?.click()",was);g.wait_for_timeout(60)
def _open(L):
    # the row is drawn anew a moment after something is picked, so look twice
    try:
        if not L.count():_seek(L)
        if not L.count():return
        L=L.first
        _tab(L)
        shut=L.evaluate("e=>e.closest&&e.closest('.chartbox .page[hidden]')?.id||''",timeout=2000)
        if shut:L.page.locator('#ct-'+shut[3:]).click(timeout=3000);return
        if not L.evaluate("e=>!!(e.closest&&e.closest('#panel'))",timeout=2000):return
        for _ in range(4):
            if L.evaluate(_IN,timeout=2000):L.locator('xpath=ancestor::section[1]').locator('.fold').first.click(timeout=3000)
            L.page.wait_for_timeout(60)
            if not L.evaluate(_IN,timeout=2000):return
    except Exception:pass
def _do(L,act,k):
    # nothing was done when it ran out of time, so if the group has folded in the meantime it is opened again
    for _ in range(3):
        _open(L)
        # a gallery stands open as soon as its group does
        try:
            if 'data-opens' in str(L) and L.count() and L.first.evaluate("e=>!!e.closest('#panel .out')"):return
        except Exception:pass
        if 'timeout' in k:break
        try:return act(timeout=2500)
        except Exception as e:
            try:again='Timeout' in str(e) and L.count() and L.first.evaluate(_IN,timeout=1000)
            except Exception:again=False
            if not again:
                if 'Timeout' in str(e):
                    try:_seek(L,True)
                    except Exception:pass
                    break
                raise
    return act()
def _wrap():
    for n in ['click','fill','select_option','check','uncheck','press','dblclick','hover','focus','type','set_checked','scroll_into_view_if_needed']:
        if hasattr(Page,n):
            def page(s,sel,*a,_f=getattr(Page,n),**k):return _do(s.locator(sel),lambda **t:_f(s,sel,*a,**{**k,**t}),k)
            setattr(Page,n,page)
        if hasattr(Locator,n):
            def loc(s,*a,_f=getattr(Locator,n),**k):return _do(s,lambda **t:_f(s,*a,**{**k,**t}),k)
            setattr(Locator,n,loc)
    # what the tools offer counts as offered, folded or not
    ALL="(f)=>{const F=[...document.querySelectorAll('#panel>section.folded')],A=[...document.querySelectorAll('#panel>.away')];F.forEach(s=>s.classList.remove('folded'));A.forEach(s=>s.classList.remove('away'));try{return f()}finally{F.forEach(s=>s.classList.add('folded'));A.forEach(s=>s.classList.add('away'))}}"
    _text,_vis,_wait,_lvis=Page.inner_text,Page.is_visible,Page.wait_for_selector,Locator.is_visible
    def text(s,sel,**k):return s.evaluate("()=>("+ALL+")(()=>document.querySelector('#panel').innerText)") if sel=='#panel' else _text(s,sel,**k)
    def vis(s,sel,**k):
        _open(s.locator(sel));return _vis(s,sel,**k)
    def wait(s,sel,**k):
        if _OWN.search(sel) and k.get('state','visible')=='visible':
            for _ in range(8):
                if s.locator(sel).count():break
                s.wait_for_timeout(120)
            else:_seek(s.locator(sel))
            _wait(s,sel,**{**k,'state':'attached'});_open(s.locator(sel))
        return _wait(s,sel,**k)
    def lvis(s,**k):_open(s);return _lvis(s,**k)
    Page.inner_text,Page.is_visible,Page.wait_for_selector,Locator.is_visible=text,vis,wait,lvis
_wrap()
def more(g,name):
    "put something in from the Insert tab; the blocks of text are in a list of their own"
    name=name.replace('…','');q=g.locator(f'#add [data-more^="{name}"]')
    if q.count():return q.first.click()
    g.click('#add [data-more="Text blocks"]');g.locator(f'.menu button:has-text("{name}")').first.click()
def tab(g,name):
    """the row of tools above the slide: edit, design or turns"""
    if g.get_attribute(f'#tabs [data-t={name}]','aria-selected')!='true':g.click(f'#tabs [data-t={name}]')
class Forma:
    def __init__(s,b,offline=True,size=(1440,900)):
        s.c=b.new_context(viewport={'width':size[0],'height':size[1]},accept_downloads=True,offline=offline and b.browser_type.name=='chromium');s.g=s.c.new_page();s.g.set_default_timeout(12000);s.errs=[]
        s.g.add_init_script("if(window===top){window.formaTest=true}")
        s.g.on('pageerror',lambda e:s.errs.append((str(e)+' '+(getattr(e,'stack','') or ''))[:700]));s.g.on('console',lambda m:m.type=='error' and 'forma' in m.text.lower() and s.errs.append(m.text[:300]))
        s.net=[];s.g.on('request',lambda r:r.url.startswith('http') and s.net.append(r.url))
        if offline:s.c.route('http://**/*',lambda r:r.abort());s.c.route('https://**/*',lambda r:r.abort())
        s.g.goto(FORMA.as_uri())
    def open(s,path,wait=True):
        s.path=pathlib.Path(path);s.g.evaluate('window.__was=Forma.S.deck');s.g.set_input_files('#file',str(path))
        s.g.wait_for_function("Forma.S.deck!==window.__was && Forma.S.list && !document.body.classList.contains('busy')",timeout=40000)
        if wait:s.done()
        return s
    def done(s):s.g.wait_for_function("!document.body.classList.contains('looking')",timeout=60000)
    def js(s,x,*a):return s.g.evaluate(x,*a)
    def ask(s,what,data=None):return s.g.evaluate("([w,d])=>Forma.S.stage.ask(w,d||{})",[what,data])
    def frame(s):
        h=s.g.query_selector('#deck iframe.live:not(.behind)');return h.content_frame()
    def at(s,x,y):
        "a point on the deck, as a point on the screen"
        r=s.g.evaluate("()=>{const r=Forma.S.stage.el.getBoundingClientRect();return [r.left,r.top,Forma.S.scale]}");return r[0]+x*r[2],r[1]+y*r[2]
    def words(s,text,nth=0):
        "middle of a piece of text that shows on the current slide"
        return s.frame().evaluate("""([t,n])=>{const seen=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true});const L=[];const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const x=w.currentNode;if(x.data.replace(/\\s+/g,' ').includes(t)&&seen(x.parentElement)&&!x.parentElement.closest('script,style')){const r=document.createRange();const i=Math.max(0,x.data.indexOf(t));r.setStart(x,i);r.setEnd(x,Math.min(x.data.length,i+t.length));const q=[...r.getClientRects()].find(q=>q.width>2&&q.left>=0&&q.top>=0&&q.right<=innerWidth+1&&q.bottom<=innerHeight+1);if(q)L.push([q.left+q.width/2,q.top+q.height/2])}}return L[n]||null}""",[text,nth])
    def saved(s):
        with s.g.expect_download() as d:s.g.click('#save')
        return pathlib.Path(d.value.path()).read_bytes()
    def settle(s,ms=120):s.g.wait_for_timeout(ms);s.g.wait_for_function("!document.querySelector('#deck .behind')",timeout=20000)
def diff(a,b):
    i=0;n=min(len(a),len(b))
    while i<n and a[i]==b[i]:i+=1
    x,y=len(a),len(b)
    while x>i and y>i and a[x-1]==b[y-1]:x-=1;y-=1
    return a[i:x],b[i:y]
# The Safari engine writes to the real clipboard of the computer. A test gets one of its own instead, so what the person copied stays, and tests side by side do not mix.
CLIP="(()=>{const get=()=>window.__clipGet(),set=(t,h)=>window.__clipSet(t||'',h||'');const c={writeText:async t=>{await set(t)},readText:async()=>(await get())[0],write:async L=>{const i=L[0],r=async k=>i.types.includes(k)?(await i.getType(k)).text():'';await set(await r('text/plain'),await r('text/html'))},read:async()=>[]};try{Object.defineProperty(navigator,'clipboard',{get:()=>c,configurable:true})}catch{}const own=e=>{if(!e.isTrusted)return;const a=document.activeElement,inp=/^(input|textarea)$/i.test(a?.tagName||''),d=new DataTransfer(),x=new ClipboardEvent(e.type,{clipboardData:d,bubbles:true,cancelable:true});e.preventDefault();e.stopImmediatePropagation();const go=e.target.dispatchEvent(x);const t=go?(inp?a.value.slice(a.selectionStart,a.selectionEnd):String(getSelection())):d.getData('text/plain');if(t)set(t,d.getData('text/html'));if(go&&t&&e.type==='cut')document.execCommand('delete')};addEventListener('copy',own,true);addEventListener('cut',own,true);addEventListener('paste',e=>{if(!e.isTrusted)return;e.preventDefault();e.stopImmediatePropagation();const el=e.target;get().then(([t,h])=>{const d=new DataTransfer();d.setData('text/plain',t);if(h)d.setData('text/html',h);if(el.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))&&t)document.execCommand('insertText',false,t)})},true)})()"
def private(b):
    new=b.new_context
    def make(**k):
        c=new(**k);at=['',''];c.expose_function('__clipSet',lambda t,h:at.__setitem__(slice(None),[t,h]));c.expose_function('__clipGet',lambda:list(at));c.add_init_script(CLIP);return c
    b.new_context=make;return b
def run(f,name='chromium'):
    import faulthandler;faulthandler.dump_traceback_later(100,exit=True)  # a test that hangs says where
    with sync_playwright() as p:
        b=launch(p,name)
        if name=='webkit':private(b)
        try:return f(b)
        except Exception as e:
            import traceback;t=traceback.extract_tb(e.__traceback__);print('WRONG stopped:',str(e).split('Call log')[0].strip()[:300],'|',next((x.line or '')[:260] for x in reversed(t) if 'tests/' in x.filename and 'lib.py' not in x.filename),flush=True);sys.exit(1)
        finally:b.close()
