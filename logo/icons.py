"""Makes the icons of the app from logo/bird.svg: python logo/icons.py.  Mac (.icns), Windows (.ico), Linux (.png)"""
import sys,pathlib,re,shutil,subprocess,tempfile;H=pathlib.Path(__file__).resolve().parent;sys.path.insert(0,str(H.parent/'tests'))
from lib import *
from PIL import Image
B=(H/'bird.svg').read_text();small=re.sub(r'<path fill="#fff".*?/>','',B) # the "<" is only a smudge below 40 dots
O=H.parent/'app/icons'
def tile(n,mac):
    m=n*100/1024 if mac else 0;w=n-2*m;r=w*(.225 if mac else .2);k=.76 if n>40 else .86;art=(B if n>40 else small).replace('<svg',f'<svg style="width:{w*k}px;position:relative;left:{-w*.005}px"',1)
    return f'<body style="margin:0;background:transparent"><div style="box-sizing:border-box;width:{n}px;height:{n}px;padding:{m}px"><div style="width:{w}px;height:{w}px;border-radius:{r}px;background:linear-gradient(#ffffff,#eceff4);display:grid;place-items:center;box-shadow:{f"0 {n*.01}px {n*.022}px #0004," if mac else ""}inset 0 0 0 {max(.5,n/700)}px #1f2a3f1f">{art}</div></div>'
with sync_playwright() as p, tempfile.TemporaryDirectory() as T:
    T=pathlib.Path(T);b=launch(p,'chromium');g=b.new_page()
    def shot(n,mac,f):g.set_viewport_size({'width':n,'height':n});g.set_content(tile(n,mac));g.screenshot(path=f,omit_background=True);return f
    S=T/'a.iconset';S.mkdir()
    for n in(16,32,128,256,512):shot(n,True,S/f'icon_{n}x{n}.png');shot(n*2,True,S/f'icon_{n}x{n}@2x.png')
    subprocess.run(['iconutil','-c','icns',str(S),'-o',str(O/'slidewren.icns')],check=True)
    N=[16,20,24,32,40,48,64,128,256];I=[Image.open(shot(n,False,T/f'w{n}.png')).convert('RGBA') for n in N];I[-1].save(O/'slidewren.ico',sizes=[(n,n) for n in N],append_images=I[:-1])
    shot(512,False,O/'slidewren.png');shot(1024,True,O/'slidewren-mac.png')
    # pictures of the Windows installer, at twice their size for sharp screens
    W=(H/'word.svg').read_text();put=lambda s,w:s.replace('<svg',f'<svg style="width:{w}px;display:block"',1)
    for f,w,h,x in(('side',328,628,f'<div style="display:grid;gap:26px;justify-items:center">{put(B,220)}{put(W,220)}</div>'),('top',300,114,put(B,120))):
        g.set_viewport_size({'width':w,'height':h});g.set_content(f'<body style="margin:0;height:100vh;display:grid;place-items:center;background:{"#f3f5f9" if f=="side" else "#fff"}">{x}');g.screenshot(path=T/'x.png');Image.open(T/'x.png').convert('RGB').save(O/f'{f}.bmp')
    b.close()
print(*(f'{f.name} {f.stat().st_size//1024} KB' for f in sorted(O.iterdir())))
