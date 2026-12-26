"""Reporting a problem, feedback, and looking for updates.  python tests/help.py chromium|webkit"""
from lib import *
import json,os,re,urllib.parse
eng=sys.argv[1] if len(sys.argv)>1 else 'chromium';bad=0
def ok(c,w,m=''):
    global bad;bad+=not c;print(('  ok ' if c else 'WRONG ')+w,'' if c else str(m)[:400],flush=True)
with sync_playwright() as p:
    b=launch(p,eng);f=Forma(b);g=f.g;asked=[];rel={'tag_name':'v9.1.0','body':'## New\n- better charts','assets':[]}
    g.route('https://api.github.com/**',lambda r:(asked.append(r.request.url),r.fulfill(status=200,headers={'access-control-allow-origin':'*'},content_type='application/json',body=json.dumps(rel))))
    # nothing leaves this test: links are only written down
    f.js("()=>{window.went=[];HTMLAnchorElement.prototype.click=function(){went.push(this.href)}}")
    ok(re.search(r'Slidewren \d+\.\d+\.\d+',g.inner_text('#start .about')),'the start page says which version it is');ok(not asked,'a browser is not made to look by itself')
    g.click('#start .about >> text=Report a problem');ok(g.locator('dialog.report[open]').count()==1,'the report opens');g.click('dialog.report >> text=Write the mail');ok(not f.js('went') and 'few words' in g.inner_text('dialog.report [role=status]'),'an empty one is not sent')
    g.fill('dialog.report textarea','The chart & table\nvanished: 100%');g.click('dialog.report summary');ok('Slidewren' in g.inner_text('dialog.report pre') and 'Window' in g.inner_text('dialog.report pre'),'it shows what is added')
    g.screenshot(path=os.environ.get('SHOTS','/tmp')+f'/help-{eng}.png') if os.environ.get('SHOTS') else None
    g.click('dialog.report >> text=Write the mail');u=f.js('went')[0];q=urllib.parse.parse_qs(u.split('?',1)[1]);ok(u.startswith('mailto:mbsai.research@gmail.com?') and q['subject']==['Slidewren problem'] and q['body'][0].startswith('The chart & table\nvanished: 100%'),'the mail has the words as they were written',u);g.wait_for_selector('dialog.report',state='detached');ok(True,'and the dialog closes')
    f.js("()=>{went.length=0;Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.copied=t}},configurable:true})}");f.js("()=>void Forma.report('idea')");g.fill('dialog.report textarea','long words '*400);g.click('dialog.report >> text=Write the mail');g.wait_for_timeout(200);ok(len(f.js('went[0]'))<1900 and len(f.js('copied'))>4000 and 'feedback' in f.js('went[0]'),'a long one is copied, so that no mail program cuts it')
    f.js("()=>{went.length=0;void Forma.report()}");g.fill('dialog.report textarea','Crash on open');g.click('dialog.report >> text=Post it on GitHub');ok(f.js('went[0]').startswith('https://github.com/mbsai/slidewren/issues/new?title=Crash%20on%20open'),'or goes to GitHub')
    g.click('#start .about >> text=Check for updates');g.wait_for_selector('dialog.update >> text=9.1.0 is there');ok(len(asked)==1 and 'better charts' in g.inner_text('dialog.update'),'finds a newer version and says what is new');ok(g.locator('dialog.update >> text=Download it').count()==0,'a browser is sent to the page');f.js('went.length=0');g.click('dialog.update >> text=Open the download page');ok(f.js('went[0]')=='https://github.com/mbsai/slidewren/releases/latest','the right one',f.js('went'))
    g.click('dialog.update >> text=Later');ok(g.locator('#start .newone').count()==1,'the start page tells it as well');rel['tag_name']='v0.1.0';g.click('#start .about >> text=Check for updates');g.wait_for_selector('dialog.update >> text=newest version');g.click('dialog.update >> text=Close');ok(g.locator('#start .newone').count()==0,'and no more when there is none')
    g.unroute('https://api.github.com/**');g.route('https://api.github.com/**',lambda r:r.abort());g.click('#start .about >> text=Check for updates');g.wait_for_selector('dialog.update >> text=online');ok(True,'without internet it says so');g.click('dialog.update >> text=Close')
    f.open(BENCH['Seat belts']);g.click('#view [aria-label="Help and feedback"]');ok(g.locator('.menu button').count()==5,'help is under the slide too');g.click('.menu >> text=Send feedback');ok(g.locator('dialog.report [value=idea]').is_checked(),'as feedback');g.keyboard.press('Escape');g.wait_for_selector('dialog.report',state='detached');ok(True,'Escape closes it');ok(not f.errs,'no errors',f.errs);b.close()
print('all right' if not bad else f'{bad} wrong');sys.exit(bool(bad))
