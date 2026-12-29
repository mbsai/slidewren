"""Makes the finished app.  python app/pack.py <parts> <out> [mac win linux]
<parts> has what is fetched once: electron-v*-<system>.zip, readers/<system>/docling-rs(.exe), licences/, node_modules/resedit.
<out> gets a .dmg for Macs with Apple's own processor, a setup .exe for Windows and a .deb and .tar.gz for Linux (both x64).
Keep both outside a folder that a cloud service copies: they are large."""
import sys,json,io,os,re,shutil,subprocess,plistlib,tarfile,time,zipfile,pathlib
H=pathlib.Path(__file__).resolve().parent;ROOT=H.parent;PARTS,OUT=(pathlib.Path(x).expanduser().resolve() for x in sys.argv[1:3]);WHAT=sys.argv[3:] or ['mac','win','linux']
P=json.loads((H/'package.json').read_text());V=P['version'];N='Slidewren';ID='app.slidewren';ABOUT='Make and edit presentations'
SYS={'mac':('darwin-arm64','darwin-arm64'),'win':('win32-x64','win32-x64'),'linux':('linux-x64','linux-x64')}
def run(*a,**k):
    k.setdefault('env',{**os.environ,'LC_ALL':'en_US.UTF-8'}) # makensis falls over on a Mac without a language
    r=subprocess.run([str(x) for x in a],capture_output=True,text=True,**k)
    if r.returncode:sys.exit(f'{a[0]} failed:\n{(r.stdout+r.stderr)[-2500:]}')
    return r.stdout
def insides(to):
    "the page, the part behind it, the licences. Tests and sources of the page stay out"
    A=to/'app';(A/'app/icons').mkdir(parents=True);(A/'src').mkdir();shutil.copy(ROOT/'Slidewren.html',A);shutil.copy(H/'main.mjs',A/'app')
    for f in('slidewren.png','slidewren.ico'):shutil.copy(H/'icons'/f,A/'app/icons')
    todo=['host','parser','programs','service','onefile','update','fetched'];done=set()
    while todo:
        n=todo.pop()
        if n in done:continue
        done.add(n);t=(ROOT/f'src/{n}.mjs').read_text();shutil.copy(ROOT/f'src/{n}.mjs',A/'src');todo+=re.findall(r"from '\./([\w-]+)\.mjs'",t)
    (A/'package.json').write_text(json.dumps({**{k:P[k] for k in('name','productName','version','description')},'type':'module','main':'app/main.mjs'},indent=2));return A
def reader(to,s):
    R=to/'parser';b='docling-rs'+('.exe' if s.startswith('win') else '');src=ROOT/'parser'/s if (ROOT/'parser'/s/b).exists() else PARTS/'readers'/s
    if not (src/b).exists():sys.exit(f'The reader for {s} is missing: {src/b}')
    shutil.copytree(src,R/s,ignore=NOT);shutil.copytree(ROOT/'parser/.models',R/'.models',ignore=NOT);os.chmod(R/s/b,0o755)
    L=PARTS/'licences'
    if not L.exists():sys.exit('The licences of the models are missing: '+str(L))
    shutil.copytree(L,R/'licences',ignore=NOT)
def fuses(f):
    "what this app never needs is switched off inside Electron: running as plain Node, NODE_OPTIONS, --inspect"
    d=bytearray(f.read_bytes());k=b'dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX';i=d.find(k);n=0
    while i>=0:
        a=i+len(k);assert d[a]==1,'another kind of fuse';c=d[a+1]
        for j,v in{0:b'0',2:b'0',3:b'0'}.items():
            assert j<c
            if d[a+2+j]!=ord('r'):d[a+2+j]=v[0]
        n+=1;i=d.find(k,a)
    assert n,'no fuses found';f.write_bytes(d)
def electron(s,to):
    z=sorted(PARTS.glob(f'electron-v*-{s}.zip'))
    if not z:sys.exit(f'Electron for {s} is missing in {PARTS}')
    to.mkdir(parents=True);run('ditto','-xk',z[-1],to) if s.startswith('darwin') else run('unzip','-q',z[-1],'-d',to);return z[-1].name.split('-')[1]
NOT=shutil.ignore_patterns('._*','.DS_Store') # macOS leaves such files on a drive of another kind
def fresh(n):
    d=OUT/'work'/n
    if d.exists():shutil.rmtree(d)
    return d
def mac():
    D=fresh('mac');v=electron('darwin-arm64',D);A=D/f'{N}.app';(D/'Electron.app').rename(A);C=A/'Contents'
    for x in C.glob('Resources/*.lproj'):
        if x.name not in('en.lproj','en_GB.lproj'):shutil.rmtree(x)
    for x in C.glob('Frameworks/Electron Framework.framework/Versions/A/Resources/*.lproj'):
        if x.name not in('en.lproj','en_GB.lproj'):shutil.rmtree(x)
    (C/'Resources/default_app.asar').unlink();(C/'Resources/electron.icns').unlink();shutil.copy(H/'icons/slidewren.icns',C/'Resources')
    def info(f,**k):
        p=plistlib.loads(f.read_bytes());p.update(k);[p.pop(x,None) for x in list(p) if x=='ElectronAsarIntegrity' or re.match(r'NS(Audio|Bluetooth|Camera|Microphone).*Usage',x)];f.write_bytes(plistlib.dumps(p))
    (C/'MacOS/Electron').rename(C/'MacOS'/N)
    for h in sorted(C.glob('Frameworks/Electron Helper*.app')):
        n=h.name[:-4].replace('Electron',N);k=re.search(r'\((\w+)\)',n);(h/'Contents/MacOS'/h.name[:-4]).rename(h/'Contents/MacOS'/n);info(h/'Contents/Info.plist',CFBundleName=n,CFBundleDisplayName=n,CFBundleExecutable=n,CFBundleIdentifier=ID+'.helper'+(('.'+k[1]) if k else ''));h.rename(h.with_name(n+'.app'))
    info(C/'Info.plist',CFBundleName=N,CFBundleDisplayName=N,CFBundleExecutable=N,CFBundleIdentifier=ID,CFBundleIconFile='slidewren.icns',CFBundleShortVersionString=V,CFBundleVersion=V,LSApplicationCategoryType='public.app-category.productivity',NSHumanReadableCopyright='')
    insides(C/'Resources');reader(C/'Resources','darwin-arm64');fuses(C/'Frameworks/Electron Framework.framework/Versions/A/Electron Framework')
    for x in('LICENSE','LICENSES.chromium.html'):shutil.move(D/x,C/'Resources'/x)
    # without a paid Apple account the app can only be sealed, not signed: other Macs ask before the first start
    run('xattr','-cr',A);[run('codesign','-f','-s','-',x) for x in [C/'Resources/parser/darwin-arm64/docling-rs',*sorted(C.glob('Frameworks/*.framework')),*sorted(C.glob('Frameworks/*.app'))]] and run('codesign','-f','-s','-',A);run('codesign','--verify','--deep','--strict',A)
    S=D/'disk';S.mkdir();run('ditto',A,S/A.name);(S/'Applications').symlink_to('/Applications');F=OUT/f'{N}-{V}-mac-arm64.dmg';F.unlink(missing_ok=True);run('hdiutil','create','-volname',N,'-srcfolder',S,'-format','ULFO','-fs','APFS',F);shutil.rmtree(S) # the older HFS+ marks some files, and macOS then calls the app damaged
    M=D/'look';M.mkdir();run('hdiutil','attach','-nobrowse','-readonly','-mountpoint',M,F)
    try:run('codesign','--verify','--deep','--strict',M/A.name)
    finally:run('hdiutil','detach',M)
    return[F],v
NEEDS='vcruntime140.dll','vcruntime140_1.dll','msvcp140.dll','msvcp140_1.dll'
def win():
    D=fresh('win');A=D/N;v=electron('win32-x64',A);E=A/f'{N}.exe';(A/'electron.exe').rename(E)
    [x.unlink() for x in A.glob('locales/*') if x.name not in('en-US.pak','en-GB.pak')];(A/'resources/default_app.asar').unlink(missing_ok=True);fuses(E)
    run('node',H/'exe.mjs',PARTS,E,H/'icons/slidewren.ico',V);insides(A/'resources');reader(A/'resources','win32-x64')
    for x in NEEDS: # the reader needs these of Microsoft's; a new Windows may not have them, so they stand beside it
        if not (PARTS/'windows'/x).exists():sys.exit('Missing: '+str(PARTS/'windows'/x))
        shutil.copy(PARTS/'windows'/x,A/'resources/parser/win32-x64')
    F=OUT/f'{N}-{V}-windows-x64-setup.exe';F.unlink(missing_ok=True);kb=sum(f.stat().st_size for f in A.rglob('*') if f.is_file())//1024
    L=D/'files.nsh';L.write_text(''.join(f'  Delete "$INSTDIR\\{f.name}"\n' for f in sorted(A.iterdir()) if f.is_file()));assert {f.name for f in A.iterdir() if f.is_dir()}=={'resources','locales'}
    run('makensis','-V2',f'-DFILES={L}',f'-DART={H/"icons"}',f'-DVERSION={V}',f'-DFROM={A}',f'-DTO={F}',f'-DICON={H/"icons/slidewren.ico"}',f'-DKB={kb}',H/'setup.nsi');return[F],v
FIRST="""Slidewren for Linux (Ubuntu 24.04, Debian 13, Fedora 39 or newer, on an Intel or AMD processor)

On Ubuntu, Debian or Mint take the .deb file instead: it does all of this for you.

Slidewren keeps the decks you open in a closed-off part of the program. Many systems let it do so only
after these two lines, once, in a Terminal inside this folder:

  sudo chown root:root chrome-sandbox
  sudo chmod 4755 chrome-sandbox

Then start it with ./slidewren
"""
def linux():
    D=fresh('linux');A=D/N;v=electron('linux-x64',A);E=A/'slidewren';(A/'electron').rename(E)
    [x.unlink() for x in A.glob('locales/*') if x.name not in('en-US.pak','en-GB.pak')];(A/'resources/default_app.asar').unlink(missing_ok=True);fuses(E);insides(A/'resources');reader(A/'resources','linux-x64')
    desk=f'[Desktop Entry]\nType=Application\nName={N}\nComment={ABOUT}\nExec=/opt/{N}/slidewren %U\nIcon=slidewren\nCategories=Office;Presentation;\nTerminal=false\nStartupWMClass={N}\n'
    now=int(time.time())
    def who(t,suid):
        t.uid=t.gid=0;t.uname=t.gname='root';t.mtime=now;x=t.isdir() or t.mode&0o111;t.mode=0o755 if x else 0o644
        if suid and t.name.endswith('/chrome-sandbox'):t.mode=0o4755 # Chromium's own fence for web pages needs this on many systems
        return t
    def text(T,name,s,mode=0o644):t=tarfile.TarInfo(name);b=s.encode();t.size=len(b);t.mode=mode;t.mtime=now;t.uname=t.gname='root';T.addfile(t,io.BytesIO(b))
    G=OUT/f'{N}-{V}-linux-x64.tar.gz'
    with tarfile.open(G,'w:gz',compresslevel=6,format=tarfile.GNU_FORMAT) as T:T.add(A,f'{N}-{V}',filter=lambda t:who(t,False));text(T,f'{N}-{V}/READ ME FIRST.txt',FIRST)
    data=D/'data.tar.xz';w=lzma_open(data)
    with tarfile.open(fileobj=w,mode='w',format=tarfile.GNU_FORMAT) as T:
        for d in('opt','usr','usr/share','usr/share/applications','usr/share/icons','usr/share/icons/hicolor','usr/share/icons/hicolor/512x512','usr/share/icons/hicolor/512x512/apps','usr/bin'):t=tarfile.TarInfo('./'+d);t.type=tarfile.DIRTYPE;t.mode=0o755;t.mtime=now;T.addfile(t)
        T.add(A,f'./opt/{N}',filter=lambda t:who(t,True));text(T,'./usr/share/applications/slidewren.desktop',desk);T.add(H/'icons/slidewren.png','./usr/share/icons/hicolor/512x512/apps/slidewren.png',filter=lambda t:who(t,False))
        t=tarfile.TarInfo('./usr/bin/slidewren');t.type=tarfile.SYMTYPE;t.linkname=f'/opt/{N}/slidewren';T.addfile(t)
    w.close();kb=sum(f.stat().st_size for f in A.rglob('*') if f.is_file())//1024;c=io.BytesIO()
    with tarfile.open(fileobj=c,mode='w:gz',format=tarfile.GNU_FORMAT) as T:
        text(T,'./control',f'Package: slidewren\nVersion: {V}\nSection: editors\nPriority: optional\nArchitecture: amd64\nMaintainer: {N} <noreply@slidewren.invalid>\nInstalled-Size: {kb}\nDepends: libc6 (>= 2.38), libstdc++6 (>= 13), libgtk-3-0 | libgtk-3-0t64, libnotify4, libnss3, libxss1, libxtst6, xdg-utils, libatspi2.0-0 | libatspi2.0-0t64, libuuid1, libsecret-1-0, libgbm1, libasound2 | libasound2t64\nDescription: {ABOUT}\n Makes and changes HTML presentations by hand, with help from an AI if wanted.\n')
        text(T,'./postinst','#!/bin/sh\nset -e\nupdate-desktop-database -q /usr/share/applications 2>/dev/null || true\ngtk-update-icon-cache -q /usr/share/icons/hicolor 2>/dev/null || true\n',0o755)
    F=OUT/f'{N}-{V}-linux-x64.deb'
    with open(F,'wb') as f:
        f.write(b'!<arch>\n')
        for n,b in(('debian-binary',b'2.0\n'),('control.tar.gz',c.getvalue()),('data.tar.xz',data.read_bytes())):f.write(f'{n:<16}{now:<12}{0:<6}{0:<6}{"100644":<8}{len(b):<10}`\n'.encode()+b+(b'\n' if len(b)%2 else b''))
    data.unlink();return[F,G],v
def lzma_open(p):import lzma;return lzma.open(p,'wb',preset=1)
OUT.mkdir(parents=True,exist_ok=True)
for w in WHAT:
    t=time.time();F,v=globals()[w]();print(f'{w}: Electron {v[1:]}, {time.time()-t:.0f} s',*(f'{f.name} {f.stat().st_size/1e6:.0f} MB' for f in F),sep='\n  ',flush=True)
