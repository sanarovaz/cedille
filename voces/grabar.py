"""Graba todo lo que dice la app. Necesita: pip install piper-tts sherpa-onnx numpy; ffmpeg y node.
Uso: python3 grabar.py CARPETA [clave…]   (con las voces vits-piper-fr_FR-siwis-medium y -upmc-medium, y sherpa-onnx-whisper-small, de las descargas de k2-fsa/sherpa-onnx).
Graba sólo lo que falta, más las claves que se pidan, y descarta lo que ya no se usa. De cada texto se graban varias tomas y queda la que un transcriptor entiende mejor. Al final se controla que ninguna termine con ruido."""
import glob,hashlib,json,logging,os,re,subprocess,sys,unicodedata
import numpy as np, sherpa_onnx as so
from piper_tts import PiperVoice,SynthesisConfig
logging.disable(50); A=os.path.dirname(os.path.abspath(__file__)); WEB=os.path.join(A,'..','web'); M=sys.argv[1]; SR=22050
T=json.loads(subprocess.run(['node',os.path.join(A,'textos.js'),WEB],capture_output=True,text=True,check=True).stdout)
def busca(p): return glob.glob(os.path.join(M,'*'+p+'*'+os.sep))[0]
V={'siwis':PiperVoice.load(glob.glob(busca('siwis')+'*.onnx')[0]),'upmc':PiperVoice.load(glob.glob(busca('upmc')+'*.onnx')[0])}
W=busca('whisper-small')+'small-'; asr=so.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='fr',task='transcribe',num_threads=2)
def clave(t): return re.sub(r'[.!,;:…]+$','',t.lower().replace('\u00a0',' ').strip()).strip()   # igual que en puente.js
# Lo que el programa pronuncia mal. Entre [[ ]] van los sonidos.
SUELTAS={'fils':'fisse','buenos':'bouénoss','aires':'ère','brrr':'[[bʁʁʁ]]'}
CAMBIOS=[('Buenos Aires','Bouénoz ère'),('jeune','[[ʒœn]]'),('du lait au','du laie au'),('Brrr !','[[bʁʁʁ]].'),('« garçon »','garçon')]
def dicho(t):
    t=t.replace('\u00a0',' '); k=clave(t)
    if k in SUELTAS: return SUELTAS[k]
    for a,b in CAMBIOS: t=t.replace(a,b)
    return t if re.search(r'[.!?\]]$',t) else t+'.'
def pelado(t): return unicodedata.normalize('NFD',t.lower().replace('œ','oe')).encode('ascii','ignore').decode()
def suena(t):
    o=''
    for w in re.findall(r"[a-z']+",pelado(t)):
        w=w.replace("'",''); w=re.sub(r'eaux?|aux?','o',w); w=re.sub(r'ai|ei','e',w).replace('ph','f').replace('qu','k'); w=re.sub(r'^h','',w); w=re.sub(r'(.)\1',r'\1',w)
        if len(w)>2: w=re.sub(r'(ent|es|er|ez|e|s|t|d|x|z|p)$','',w)
        o+=w
    return o
def dist(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
def oye(x):
    x=np.concatenate([np.zeros(SR//3),x,np.zeros(SR//2)]).astype('float32'); s=asr.create_stream(); s.accept_waveform(SR,x); asr.decode_stream(s); return s.result.text.strip()
def toma(t,papel,largo=1.12):
    v,sid=('upmc',1) if papel in('Léo','Narrateur') else ('siwis',0)
    x=np.concatenate([np.concatenate([c.audio_float_array,np.zeros(int(SR*.18))]) for c in V[v].synthesize(dicho(t),SynthesisConfig(speaker_id=sid,length_scale=largo,noise_scale=.6,noise_w_scale=.7))])
    if papel=='Ç': n=int(len(x)/1.13); x=np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x)   # más aguda
    e=np.convolve(np.abs(x),np.ones(220)/220,'same'); on=np.where(e>.012*max(.3,e.max()/.3))[0]; a,b=max(0,on[0]-int(.03*SR)),min(len(x),on[-1]+int(.09*SR)); x=x[a:b].copy()
    r=np.sqrt(np.mean(x**2)); x*=min(.12/r,.89/np.abs(x).max()); n=int(.012*SR); x[:n]*=np.linspace(0,1,n); n=int(.06*SR); x[-n:]*=np.linspace(1,0,n)**2
    return np.concatenate([np.zeros(int(.02*SR)),x,np.zeros(int(.15*SR))])
def final_limpio(x):
    """Los últimos 200 ms no pueden tener un tono ni sonar más fuerte que el resto."""
    y=x[-int(.35*SR):]; X=np.abs(np.fft.rfft(y*np.hanning(len(y))))**2; f=np.fft.rfftfreq(len(y),1/SR); ag=X[f>1800]
    return np.abs(x[-int(.15*SR):]).max()<1e-3 and np.abs(y).max()<=np.abs(x).max()+1e-9 and not (ag.sum()>.5*X.sum() and ag.max()>.25*ag.sum())
def mp3(x):
    return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','40k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=x.astype('float32').tobytes(),capture_output=True,check=True).stdout
if __name__=='__main__':
    cola=[]; ya=set()
    for t in T['textos']:
        if clave(t) not in ya: ya.add(clave(t)); cola.append((clave(t),t,None))
    for p in T['papeles']:
        q,t=p.split('|',1)
        if q in('Ç','Léo','Narrateur'): cola.append((q+'|'+clave(t),t,q))
    caja=b''; I={}; mal=[]; sucias=[]; antes={}; rehacer=sys.argv[2:]
    if os.path.exists(os.path.join(WEB,'voces.js')):
        J=json.loads(re.search(r'VOCES = (.*);',open(os.path.join(WEB,'voces.js')).read()).group(1)); B=open(os.path.join(WEB,J['archivo']),'rb').read(); antes={k:B[a:a+n] for k,(a,n) in J['i'].items()}
    for i,(k,t,q) in enumerate(cola):
        if k in antes and k not in rehacer: I[k]=[len(caja),len(antes[k])]; caja+=antes[k]; continue
        ref=suena(t.replace('ç','c cédille') if re.search(r'\bç\b',t) else t); mejor=None
        for n in range(14 if k in rehacer else 5):
            x=toma(t,q,1.12 if n<5 else 1.3); o=oye(x); d=dist(ref,suena(o))/max(1,len(ref))+(0 if final_limpio(x) else 5)
            if mejor is None or d<mejor[0]: mejor=(d,x,o)
            if d<.02: break
        d,x,o=mejor
        if d>=5: sucias.append(k)
        if d>.34: mal.append((k,o))
        m=mp3(x); I[k]=[len(caja),len(m)]; caja+=m
    h=hashlib.md5(caja).hexdigest()[:8]
    for f in glob.glob(os.path.join(WEB,'voz-*.bin')): os.remove(f)
    open(os.path.join(WEB,f'voz-{h}.bin'),'wb').write(caja)
    open(os.path.join(WEB,'voces.js'),'w').write('// Lo escribe voces/grabar.py: dónde está cada grabación dentro del archivo de voces, [desde, largo].\nvar VOCES = '+json.dumps({'archivo':f'voz-{h}.bin','i':I},ensure_ascii=False,separators=(',',':'))+';\n')
    print(len(I),'grabaciones,',len(caja)//1024,'KB. Finales con ruido:',sucias,'\nDudosas para el transcriptor:',mal)
