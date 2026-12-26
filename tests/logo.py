"""The logo, and what the app shows while it opens.  python tests/logo.py chromium|webkit"""
from lib import *
eng=sys.argv[1] if len(sys.argv)>1 else 'chromium';bad=0
def ok(c,w,m=''):
    global bad;bad+=not c;print(('  ok ' if c else 'WRONG ')+w,'' if c else str(m)[:400],flush=True)
with sync_playwright() as p:
    b=launch(p,eng);f=Forma(b);g=f.g;on=lambda:g.query_selector('#hello') is not None
    ok(g.get_attribute('#start h1','aria-label')=='Slidewren' and g.locator('#start h1 svg').count()==2,'the logo is the heading, with its name for screen readers');ok(g.inner_text('#home')=='Slidewren' or 'Slidewren' in g.text_content('#home'),'and stands in the bar')
    ok(g.get_attribute('link[rel=icon]','href').startswith('data:image/svg+xml,%3Csvg'),'the tab has an icon');n=g.evaluate("new Promise(r=>{const i=new Image();i.onload=()=>r(i.width||1);i.onerror=()=>r(0);i.src=document.querySelector('link[rel=icon]').href})");ok(n>0,'that is a picture');ok(not on(),'in a browser nothing stands in front of the page')
    t=time.time();f.js('Forma.opening()');ok(on(),'the app shows it while it opens');g.wait_for_selector('#hello',state='detached',timeout=6000);t=time.time()-t;ok(1.7<t<4,'and it goes by itself',t)
    f.js('Forma.opening()');g.click('#start .newdeck button >> nth=0');g.wait_for_timeout(500);ok(not on() and (f.js('!!document.querySelector("dialog[open]")') or f.js('!!Forma.S.deck') or g.locator('#start .newdeck input, #start .newdeck form').count()>0),'a click goes through it, and ends it')
    f.js('Forma.opening()');g.keyboard.press('Shift');g.wait_for_timeout(500);ok(not on(),'a key ends it too')
    g.emulate_media(reduced_motion='reduce');f.js('Forma.opening()');ok(not on(),'never for people who want less motion');ok(not f.errs,'no errors',f.errs);b.close()
print('all right' if not bad else f'{bad} wrong');sys.exit(bool(bad))
