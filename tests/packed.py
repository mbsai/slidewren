"""The finished app, as people get it.  python tests/packed.py <Slidewren program> [paper.pdf] [more switches]
python tests/packed.py at=<port> [paper.pdf]   one that is already running, for example in a container"""
import urllib.request,subprocess,time,json,os,sys,pathlib,tempfile,base64,socket
from playwright.sync_api import sync_playwright
AT=sys.argv[1][3:] if sys.argv[1].startswith('at=') else '';X=pathlib.Path(sys.argv[1]);PDF=next((a for a in sys.argv[2:] if a.endswith('.pdf')),'');more=[a for a in sys.argv[2:] if a.startswith('--')];P=pathlib.Path(__file__).resolve().parent.parent;bad=0
def ok(c,w,m=''):
    global bad;bad+=not c;print(('  ok ' if c else 'WRONG ')+w,'' if c else str(m)[:500],flush=True)
def until(f,s=20):
    t=time.time()
    while time.time()-t<s:
        try:
            r=f()
            if r:return r
        except Exception:pass
        time.sleep(.2)
with socket.socket() as s:s.bind(('127.0.0.1',0));port=s.getsockname()[1]
if AT:port=int(AT)
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as T, sync_playwright() as pw:
    env={k:v for k,v in os.environ.items() if not k.startswith(('ELECTRON','FORMA_','NODE_'))};err=open(T+'/err','w+')
    if os.name!='nt':env['PATH']='/usr/bin:/bin:/usr/sbin:/sbin' # as when started by a click, not from a Terminal
    p=None if AT else subprocess.Popen([str(X),f'--remote-debugging-port={port}',f'--user-data-dir={T}/profile',*more],stdout=err,stderr=err,env=env);t=time.time()
    try:
        until(lambda:'slidewren://' in urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list',timeout=5).read().decode(),90) # joining before there is a window finds none, ever
        b=until(lambda:pw.chromium.connect_over_cdp(f'http://127.0.0.1:{port}'),60);g=b and until(lambda:[g for c in b.contexts for g in c.pages if g.url.startswith('slidewren:')][0],60)
        if not g:err.seek(0);sys.exit('WRONG it did not start: '+err.read()[-1500:])
        g.set_default_timeout(60000);g.wait_for_selector('#start .newdeck');ok(True,f'starts ({time.time()-t:.1f} s)');E=[];g.on('pageerror',lambda e:E.append(str(e)));print('    ',g.evaluate('navigator.userAgent').split(') ',1)[1])
        ok(g.title()=='Slidewren' and g.get_attribute('#start h1','aria-label')=='Slidewren','with its name and logo');ok(until(lambda:not g.query_selector('#hello'),8),'the opening goes by')
        g.evaluate('window.formaTest=true');g.set_input_files('#file',str(P/'examples/Seat belts.html'));g.wait_for_function("Forma.S.list&&!document.body.classList.contains('busy')");n=g.evaluate('Forma.S.list.slides.length');ok(n==13,'opens a deck',n)
        if PDF:
            B=base64.b64encode(open(PDF,'rb').read()).decode();t=time.time()
            r=g.evaluate("""async b=>{const M=document.querySelector('meta[name=forma-relay]').content,B=Uint8Array.from(atob(b),c=>c.charCodeAt(0)),r=await fetch('/read',{method:'POST',headers:{'Content-Type':'application/octet-stream','X-Forma-Pass':M,'X-Forma-Name':'paper.pdf'},body:B});return (await r.text()).trim().split('\\n').at(-1)}""",B)
            j=json.loads(r);ok('error' not in j and len(r)>5000,f'the reader inside it reads a paper ({time.time()-t:.0f} s, {len(r)//1000} KB)',r[:400])
        R=g.evaluate('''()=>Promise.all(['claudecode','codex','antigravity'].map(async k=>{const r=await fetch('/ai',{method:'POST',headers:{'Content-Type':'application/json','X-Forma-Pass':document.querySelector('meta[name=forma-relay]').content},body:JSON.stringify({op:'models',who:{service:k}})});return [k,await r.text()]}))''')
        for k,r in R:
            J=[json.loads(l) for l in r.strip().split('\n')];n=max((len(j.get('models') or []) for j in J),default=0)
            ok(n or 'was not found on this computer' in r or 'not signed in' in r,f'{k}: '+(f'{n} models' if n else 'says it is not there'),r[:300])
        # what is looked up by its address goes through the app, never to a place inside the network
        look="""async u=>{const r=await fetch('/ai',{method:'POST',headers:{'Content-Type':'application/json','X-Forma-Pass':document.querySelector('meta[name=forma-relay]').content},body:JSON.stringify({op:'bring',ask:{url:u}})});return r.text()}"""
        r=g.evaluate(look,'https://mbsai.github.io/slidewren/');ok('"found"' in r and '"error"' not in r,'fetches a page from the web',r[:400])
        for u in('https://127.0.0.1/','http://mbsai.github.io/slidewren/'):r=g.evaluate(look,u);ok('"found":{' not in r and 'rror' in r,'but not '+u,r[:300])
        # every system brings its own way of writing videos, so one is made on each
        t=time.time();r=g.evaluate("""async()=>{try{const r=await Forma.film({short:720,fps:30,stay:.5,click:.3,from:0,to:1}),b=new Uint8Array(await new Blob(r.parts).arrayBuffer()),v=document.createElement('video');v.muted=true;v.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));await new Promise((y,n)=>{v.onloadeddata=y;v.onerror=()=>n(Error('it does not play'))});return {codec:r.codec,n:r.n,wide:v.videoWidth,s:v.duration}}catch(e){return {error:String(e)}}}""")
        ok(str(r.get('codec')).startswith('avc1') and r.get('wide')==1280 and abs(r['s']-r['n']/30)<.05,f"writes a video that plays ({time.time()-t:.1f} s, {r.get('codec')})",r)
        g.set_input_files('#file',str(P/'tests/files/sound.html'));g.wait_for_function("Forma.S.list&&Forma.S.list.slides.length===2&&!document.body.classList.contains('busy')")
        r=g.evaluate("""async()=>{try{const r=await Forma.film({short:720,fps:30,stay:.5,click:.3}),b=await new Blob(r.parts).arrayBuffer(),v=document.createElement('video');v.muted=true;v.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));await new Promise((y,n)=>{v.oncanplay=y;v.onerror=()=>n(Error('it does not play'))});await v.play();for(let k=0;k<100&&v.currentTime<=.2;k++)await new Promise(r=>setTimeout(r,100));const a=await new OfflineAudioContext(1,1,48000).decodeAudioData(b),d=a.getChannelData(0);let first=-1,last=0;d.forEach((x,i)=>{if(Math.abs(x)>.1){if(first<0)first=i;last=i}});return {sound:r.sound,mute:r.mute,lost:r.lost,at:v.currentTime,s:v.duration,heard:(last-first)/48000}}catch(e){return {error:String(e)}}}""");ok(r.get('sound') in ('aac','opus') and r['at']>.2 and not r['lost'] and abs(r['heard']-1)<.05,f"and one with sound ({r.get('sound')})",r)
        g.set_input_files('#file',str(P/'examples/Seat belts.html'));g.wait_for_function("Forma.S.list&&Forma.S.list.slides.length===13&&!document.body.classList.contains('busy')")
        O=os.environ.get('SHOTS')
        if O:os.makedirs(O,exist_ok=True);g.wait_for_timeout(1500);g.screenshot(path=O+'/deck.png')
        g.evaluate("Forma.begin({outline:'talk',look:'clean',title:'Kept'})");g.wait_for_timeout(2500);ok(g.title().startswith('Kept'),'makes a new one');ok(not E,'no errors',E)
    finally:
        if p:p.terminate()
        try:p and p.wait(8)
        except subprocess.TimeoutExpired:p.kill()
print('all right' if not bad else f'{bad} wrong');sys.exit(bool(bad))
