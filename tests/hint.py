"""Rest the pointer on an icon and its name shows.  python tests/hint.py chromium|webkit"""
from lib import *
eng=sys.argv[1] if len(sys.argv)>1 else 'chromium';bad=0
def ok(c,w,m=''):
    global bad;bad+=not c;print(('  ok ' if c else 'WRONG ')+w,'' if c else str(m)[:400],flush=True)
with sync_playwright() as p:
    b=launch(p,eng);f=Forma(b);g=f.g;f.open(BENCH['Quarter review']);tab(g,'edit')
    said=lambda:f.js("(()=>{const h=document.querySelector('#hint');return h?[h.querySelector('span').textContent,h.querySelector('kbd').textContent]:null})()")
    def over(q,wait=520):
        r=g.locator(q).first.bounding_box();g.mouse.move(r['x']+r['width']/2-2,r['y']+r['height']/2);g.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);f.settle(wait);return said()
    away=lambda:(g.mouse.move(700,450),f.settle(700))
    s=over('#view .ib >> nth=0');ok(s and s[0]=='Guide lines','an icon says what it is',s);s=over('#view .ib >> nth=1',150);ok(s and s[0].startswith('Layers'),'the next one at once',s);s=over('#view .ib >> nth=2',150);ok(s and s[1] in('⌘F','Ctrl+F'),'with the key that does the same',s)
    r=f.js("(()=>{const h=document.querySelector('#hint').getBoundingClientRect(),e=document.querySelectorAll('#view .ib')[2],b=e.getBoundingClientRect();return [h.bottom<=b.top||h.top>=b.bottom,h.left>=0&&h.right<=innerWidth&&h.top>=0&&h.bottom<=innerHeight,e.title]})()");ok(r==[True,True,''],'beside the icon, inside the window, and not twice',r)
    away();ok(said() is None and f.js("document.querySelectorAll('#view .ib')[2].title")=='Find and replace','it goes when the pointer leaves',said())
    over('#view .ib >> nth=0',100);ok(said() is None,'not while passing by',said());away()
    s=over('#undo');ok(s and s[0]=='Undo','also on one that is off for the moment',s);away();s=over('#save');ok(s and s[1],'a word with a key shows the key',s);away();ok(over('#check') is None or said()[0]!='Check','a plain word is not repeated',said());away()
    tab(g,'design');s=over('#panel input[type=color] >> nth=1');ok(s and len(s[0])>8,'a colour says what it colours',s);away()
    over('#view .ib >> nth=3');g.mouse.down();f.settle(60);ok(said() is None,'a press takes it away',said());g.mouse.up();f.settle(400);ok(g.locator('dialog.keys').count()==1,'and the icon still works');g.keyboard.press('Escape');f.settle(300)
    # every icon there is has something to say
    over('#view .ib >> nth=2');f.js('Forma.home()');f.settle(400);ok(said() is None,'it does not stay behind on another page',said());g.click('#back');f.settle(300)
    M="""()=>[...document.querySelectorAll('button,[role=button],input[type=color],input[type=range],input[type=number]')].filter(e=>e.getClientRects().length&&!e.closest('#deck')&&!(e.innerText||'').trim()&&!e.title&&!e.getAttribute('aria-label')).map(e=>e.outerHTML.slice(0,140))"""
    L=[];
    for t in('edit','design','turns'):tab(g,t);f.settle(250);L+=f.js(M)
    f.js("Forma.goTo(1)");f.settle(500);tab(g,'edit')
    fr=f.frame();F=g.query_selector('#deck iframe.live:not(.behind)').bounding_box();k=F['width']/fr.evaluate('innerWidth')
    for q in('h1,h2','p','svg','img'):
        x=fr.evaluate("s=>{const e=[...document.querySelectorAll(s)].find(e=>{const r=e.getBoundingClientRect();return r.width>30&&r.height>10&&r.top>=0&&r.bottom<innerHeight&&getComputedStyle(e).visibility!=='hidden'});if(!e)return null;const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}",q)
        if x:g.mouse.click(F['x']+x[0]*k,F['y']+x[1]*k);f.settle(450);L+=f.js(M)
    f.js("Forma.asking(true)");f.settle(400);L+=f.js(M);ok(not L,'no icon without a name',L[:4])
    ok(not f.errs,'no errors',f.errs)
    if len(sys.argv)>2:f.js("Forma.asking(false)");tab(g,'edit');over('#panel .ib >> nth=3');g.screenshot(path=sys.argv[2]) 
    b.close()
print('all right' if not bad else f'{bad} wrong');sys.exit(bool(bad))
