from pathlib import Path
import re,base64,sys,zipfile
root=Path(__file__).resolve().parent
d=root/'dist'
out=Path(sys.argv[1]) if len(sys.argv)>1 else root
out.mkdir(exist_ok=True,parents=True)
html=(d/'index.html').read_text()
def css(m):
 data=(d/m[1]).read_text()
 def asset(t):
  p=d/t[1];mt={'.ttf':'font/ttf','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml'}.get(p.suffix,'image/webp')
  return "url('data:"+mt+';base64,'+base64.b64encode(p.read_bytes()).decode()+"')"
 return '<style>'+re.sub(r'url\("([^"]+)"\)',asset,data)+'</style>'
def script(m):
 data=(d/m[1]).read_text()
 assert '</script' not in data.lower()
 return '<script>'+data+'</script>'
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',css,html)
html=re.sub(r'<script src="([^"]+)"></script>',script,html)
html=html.replace('</head>','<!-- '+'\n'.join(f.read_text() for f in sorted((d/'assets').glob('*LICENSE*'))).replace('--','- -')+' -->\n</head>')
assert not any(k in html for k in ['assets/','<script src=','<link rel="stylesheet"','/workspace/','/mnt/data/','api_key='])
f=out/'Launch-City-Level-1-AI.html'
f.write_text(html)
print(f,f.stat().st_size)
if '--zip' in sys.argv:
 z=out/'Launch-City-Level-1-AI-Source.zip'
 paths=[d/'index.html',root/'README.md',root/'FUTURE-LEVELS.md',root/'office-art-direction.md',root/'build.py',*d.glob('*.css'),*d.glob('*.js'),*(d/'assets').glob('*'),*(root/'tests').glob('*.cjs')]
 with zipfile.ZipFile(z,'w',compression=zipfile.ZIP_DEFLATED) as archive:
  for p in sorted(paths):
   if p.is_file():archive.write(p,'Launch-City/'+str(p.relative_to(root)))
 with zipfile.ZipFile(z) as test:assert test.testzip() is None
 print(z,z.stat().st_size)

