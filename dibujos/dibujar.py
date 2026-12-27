"""Vuelve a dibujar todas las imágenes de la app. Necesita three 0.188 y esbuild (npm), playwright y Chromium.
Uso: NODE_DIR=carpeta_con_node_modules python3 dibujar.py [qué…]   (qué: mapa, sueltos, tramos, ciudades, o c1, c2, c3; sin nada, todo)."""
import base64,json,os,subprocess,sys,tempfile
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__)); WEB=os.path.join(AQUI,'..','web'); OUT=os.path.join(WEB,'mundo'); os.makedirs(OUT,exist_ok=True)
que=sys.argv[1:] or ['mapa','sueltos','tramos','ciudades']; N=3
tmp=tempfile.mkdtemp(); ND=os.environ.get('NODE_DIR',AQUI)
subprocess.run(['npx','esbuild',os.path.join(AQUI,'mundo.js'),'--bundle','--format=iife','--log-level=error','--outfile='+tmp+'/mundo.js'],check=True,cwd=ND,env={**os.environ,'NODE_PATH':ND+'/node_modules'})
open(tmp+'/v.html','w').write('<body><script src="mundo.js"></script>')
DJ=os.path.join(AQUI,'posiciones.json'); D=json.load(open(DJ)) if os.path.exists(DJ) else {}
def sale(n,u,d=OUT): open(os.path.join(d,n),'wb').write(base64.b64decode(u.split(',')[1]))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']); pg=b.new_page(); pg.on('pageerror',lambda e:print('ERROR',e)); pg.on('console',lambda m:m.type=='error' and print('CONSOLA',m.text[:400])); pg.goto('file://'+tmp+'/v.html'); pg.evaluate("()=>{window.w=(c,q)=>c.toDataURL('image/webp',q||.9)}")
    if 'mapa' in que:
        r=pg.evaluate("()=>{const a=mapa([],3,1.5);return{u:w(a.c),est:a.est,mon:a.mon,tramos:a.tramos}}"); sale('mapa.webp',r['u']); D['est'],D['mon'],D['tramos']=r['est'],r['mon'],r['tramos']; D['parches']=[]
        for i in range(1,N+1):
            q=pg.evaluate("([i,n])=>{const t=[];for(let k=i+1;k<=n;k++)t.push(k);const p=parche(mapa(t,3,1.5).c,mapa([i,...t],3,1.5).c);return[w(p.c,.95),p.x,p.y,p.w]}",[i,N]); sale('m%d.webp'%i,q[0]); D['parches'].append(q[1:])
    if 'sueltos' in que:
        r=pg.evaluate("()=>{const o=sprTren();return[w(o.c,1),o.frente,o.vagon,o.via]}"); sale('tren.webp',r[0]); D['tren']=r[1:]
        for n in range(0,N+1):
            for m in (0,1): sale('u%d%s.webp'%(n,'x' if m else ''),pg.evaluate("([n,m])=>w(sprUe(n,m).c,1)",[n,m]))
        sale('icono.png',pg.evaluate("()=>icono().c.toDataURL('image/png')"),AQUI)
    if 'tramos' in que:
        for n in range(1,N+1):
            for v in (0,1): sale('t%d%s.webp'%(n,'b' if v else ''),pg.evaluate("([n,v])=>w(tramo(n,v,3,1.5).c)",[n,v]))
    D['ciudades']=D.get('ciudades') or [None]*N
    for n in range(1,N+1):
        if 'ciudades' in que or 'c%d'%n in que:
            r=pg.evaluate("n=>{const a=ciudad(n,false,3,1.5),b=ciudad(n,true,3,1.5);return{a:w(a.c),b:w(b.c),l:a.lab,ojo:a.ojo,cielo:a.cielo,txt:a.txt}}",n); sale('c%d.webp'%n,r.pop('a')); sale('c%db.webp'%n,r.pop('b')); D['ciudades'][n-1]=r
    b.close()
json.dump(D,open(DJ,'w'),ensure_ascii=False); open(os.path.join(WEB,'posiciones.js'),'w').write('// Lo escribe dibujos/dibujar.py: dónde queda cada cosa en las imágenes, en porcentaje.\nvar POS = '+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
