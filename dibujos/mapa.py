"""Arma mapa.json: Francia (con Córcega) partida en 24 regiones, una por ciudad del recorrido. Contorno: Natural Earth, vía world-atlas."""
import json,math,subprocess,sys
from shapely.geometry import shape,Polygon,MultiPoint,Point,box
from shapely.ops import voronoi_diagram,unary_union
NM=sys.argv[1]
js="const t=require('topojson-client'),w=require('world-atlas/countries-10m.json');console.log(JSON.stringify(t.feature(w,w.objects.countries).features.find(f=>f.id==='250').geometry))"
g=shape(json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True,cwd=NM,check=True).stdout))
K=.87
pr=lambda lo,la:((lo-2.35)*math.cos(math.radians(46.6))*K,(la-46.55)*K)
ps=[Polygon([pr(*c) for c in p.exterior.coords]) for p in g.geoms if box(-6,41,10,52).contains(p) and p.area>.3]
ps.sort(key=lambda p:-p.area); fr,cor=ps[0],ps[1]
CI=[('Toulouse',1.44,43.60),('Marseille',5.37,43.40),('Lyon',4.84,45.76),('Annecy',6.13,45.9),('Dijon',5.04,47.32),('Strasbourg',7.75,48.58),('Nancy',6.18,48.69),('Reims',4.03,49.26),('Lille',3.06,50.63),('Amiens',2.0,49.89),('Rouen',1.0,49.35),('Caen',-.4,49.05),('Saint-Malo',-1.9,48.55),('Brest',-4.2,48.35),('Nantes',-1.55,47.22),('Tours',.69,47.39),('La Rochelle',-.9,46.1),('Bordeaux',-.58,44.84),('Bayonne',-1.0,43.5),('Limoges',1.26,45.83),('Clermont-Ferrand',3.08,45.78),('Bourges',2.4,47.08),('Orléans',1.9,47.9),('Paris',2.35,48.86)]
P=[pr(a,b) for _,a,b in CI]
def suave(p,r=.032): return p.buffer(r).buffer(-2*r).buffer(r).simplify(.012)
v=list(voronoi_diagram(MultiPoint(P),envelope=box(-7,-7,7,7)).geoms); R=[]
for q in P:
    c=next(x for x in v if x.contains(Point(q))).intersection(fr.buffer(.03)); c=c.buffer(-.03)
    c=max(c.geoms,key=lambda z:z.area) if c.geom_type=='MultiPolygon' else c
    c=suave(c); c=max(c.geoms,key=lambda z:z.area) if c.geom_type=='MultiPolygon' else c
    R.append([[[round(a,3),round(b,3)] for a,b in c.exterior.coords[:-1]]])
cs=suave(cor,.03); co=[[round(a,3),round(b,3)] for a,b in cs.exterior.coords[:-1]]
def borde(p): return [[round(a,3),round(b,3)] for a,b in suave(p.buffer(.1),.05).exterior.coords[:-1]]
json.dump({'R':R,'P':[list(p) for p in P],'C':[c[0] for c in CI],'U':borde(fr),'I':co,'IU':borde(cor)},open('mapa.json','w'),ensure_ascii=False)
print(fr.bounds,cor.bounds,len(R),[len(r[0]) for r in R])
