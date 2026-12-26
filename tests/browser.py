"""Finds an installed test browser. `gpu=True` uses the real graphics card."""
import glob,os
def launch(p,engine='chromium',headless=True):
    if engine=='webkit':
        w=sorted(glob.glob(os.path.expanduser('~/Library/Caches/ms-playwright/webkit-*/pw_run.sh')))
        return p.webkit.launch(headless=headless,**({'executable_path':w[-1]} if w else {}))
    if engine=='firefox':
        f=sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../browsers/firefox-*/firefox/*.app/Contents/MacOS/firefox')))
        return p.firefox.launch(headless=headless,**({'executable_path':f[-1]} if f else {}))
    c=sorted(glob.glob(os.path.expanduser('~/Library/Caches/ms-playwright/chromium-*/chrome-mac*/*.app/Contents/MacOS/*')))
    return p.chromium.launch(headless=headless,**({'executable_path':c[-1]} if c else {}),args=['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
