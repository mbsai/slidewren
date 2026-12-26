"""Brings what is too large for the repository, and checks it.
python app/fetch.py parser          the document reader for this computer, with its models, into parser/
python app/fetch.py parts <folder>  all that app/pack.py needs to make the installers"""
import sys,json,hashlib,pathlib,platform,shutil,subprocess,tarfile,urllib.request,zipfile
ROOT=pathlib.Path(__file__).resolve().parent.parent;READER='2.117.3';ELECTRON='45.8.2';D='docling-project/docling.rs'
SYS={'darwin-arm64':'aarch64-apple-darwin.tar.gz','linux-x64':'x86_64-unknown-linux-gnu.tar.gz','linux-arm64':'aarch64-unknown-linux-gnu.tar.gz','win32-x64':'x86_64-pc-windows-msvc.zip'}
MODELS=['layout_heron_int8.onnx','ocr_det.onnx','ocr_rec_v6.onnx','ocr_rec_v6_dict.txt',*('tableformer/'+x for x in('bbox.onnx','bbox.onnx.data','decoder_kv.onnx','decoder_kv.onnx.data','decoder_kv_layers.onnx','encoder.onnx'))]
def ask(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'slidewren-fetch'}))
def assets(repo,tag):return {a['name']:a for a in json.load(ask(f'https://api.github.com/repos/{repo}/releases/tags/{tag}'))['assets']}
def bring(a,to):
    want=(a.get('digest') or '').removeprefix('sha256:');to.parent.mkdir(parents=True,exist_ok=True)
    if not want:sys.exit(f"{a['name']} has no checksum")
    if to.exists() and hashlib.sha256(to.read_bytes()).hexdigest()==want:return to
    print(f"{a['name']}  {a['size']/1e6:.0f} MB",flush=True);p=to.with_name(to.name+'.part')
    with ask(a['browser_download_url']) as r,open(p,'wb') as f:shutil.copyfileobj(r,f)
    if hashlib.sha256(p.read_bytes()).hexdigest()!=want:p.unlink();sys.exit(f"{a['name']} is not what it should be")
    p.replace(to);return to
def reader(s,to,tmp):
    n=f'docling-rs-v{READER}-{SYS[s]}';f=bring(assets(D,'v'+READER)[n],tmp/n);(to/s).mkdir(parents=True,exist_ok=True)
    (zipfile.ZipFile(f) if n.endswith('.zip') else tarfile.open(f)).extractall(to/s,**({} if n.endswith('.zip') else {'filter':'data'}))
def models():
    A=assets(D,'models-v1')
    for m in MODELS:bring(A[m.split('/')[-1]],ROOT/'parser/.models'/m)
def licences(to):
    to.mkdir(parents=True,exist_ok=True);R=f'https://raw.githubusercontent.com/{D}/v{READER}/'
    for u,n in(('docs/MODELS_NOTICE.md','MODELS_NOTICE.md'),('LICENSE','LICENSE-docling-rs.txt'),*((f'docs/licenses/{x}.txt',x+'.txt') for x in('Apache-2.0','MIT','CDLA-Permissive-2.0','BSD-3-Clause'))):(to/n).write_bytes(ask(R+u).read())
if sys.argv[1:2]==['parser']:
    s={'Darwin':'darwin','Linux':'linux','Windows':'win32'}[platform.system()]+'-'+('arm64' if platform.machine().lower() in('arm64','aarch64') else 'x64')
    if s not in SYS:sys.exit('There is no ready reader for '+s)
    reader(s,ROOT/'parser',ROOT/'parts/fetched');models()
elif sys.argv[1:2]==['parts'] and len(sys.argv)==3:
    P=pathlib.Path(sys.argv[2]).expanduser();E=assets('electron/electron','v'+ELECTRON)
    for s in('darwin-arm64','win32-x64','linux-x64'):n=f'electron-v{ELECTRON}-{s}.zip';bring(E[n],P/n);reader(s,P/'readers',P/'fetched')
    models();licences(P/'licences');subprocess.run(['npm','install','--prefix',str(P),'resedit@3.1.1'],check=True,shell=platform.system()=='Windows')
    print("Still by hand: vcruntime140.dll, vcruntime140_1.dll, msvcp140.dll and msvcp140_1.dll (x64) from Microsoft's Visual C++ Redistributable, into",P/'windows')
else:sys.exit(__doc__)
