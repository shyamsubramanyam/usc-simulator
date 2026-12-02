import pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
RAW=ROOT/"raw"
import json, math, random
w=json.load(open(RAW/'world_full.json'))
d=json.load(open(RAW/'merged.json')); N=d['nodes']; Wy=d['ways']; R=d['rels']
LAT0,LON0=34.0205678,-118.2854346
KX=111320*math.cos(math.radians(LAT0)); KY=110950
def ll(la,lo): return ((lo-LON0)*KX, -(la-LAT0)*KY)
def pip(x,z,poly):
    c=False; n=len(poly); j=n-1
    for i in range(n):
        xi,zi=poly[i]; xj,zj=poly[j]
        if (zi>z)!=(zj>z) and x<(xj-xi)*(z-zi)/(zj-zi+1e-12)+xi: c=not c
        j=i
    return c
B=w['b']
# grid
G=40; grid={}
for i,b in enumerate(B):
    xs=[p[0] for p in b['p']]; zs=[p[1] for p in b['p']]; b['bb']=(min(xs),min(zs),max(xs),max(zs))
    for gx in range(int(min(xs)//G),int(max(xs)//G)+1):
        for gz in range(int(min(zs)//G),int(max(zs)//G)+1): grid.setdefault((gx,gz),[]).append(i)
def inside(x,z,m=0):
    for i in grid.get((int(x//G),int(z//G)),[]):
        b=B[i]; bb=b['bb']
        if bb[0]-m<=x<=bb[2]+m and bb[1]-m<=z<=bb[3]+m:
            if pip(x,z,b['p']) : return i
            if m>0:
                # distance to edges
                p=b['p']
                for k in range(len(p)):
                    a=p[k]; c=p[(k+1)%len(p)]
                    if segd(x,z,a,c)<m: return i
    return None
def segd(x,z,a,c):
    dx,dz=c[0]-a[0],c[1]-a[1]; L2=dx*dx+dz*dz or 1e-9
    t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/L2)); px,pz=a[0]+dx*t,a[1]+dz*t
    return math.hypot(x-px,z-pz)
def nearest_out(x,z,bi,toward=None):
    p=B[bi]['p']; best=None
    for k in range(len(p)):
        a=p[k]; c=p[(k+1)%len(p)]
        dx,dz=c[0]-a[0],c[1]-a[1]; L2=dx*dx+dz*dz or 1e-9
        tx,tz=(toward if toward else (x,z))
        t=max(0.1,min(0.9,((tx-a[0])*dx+(tz-a[1])*dz)/L2)); px,pz=a[0]+dx*t,a[1]+dz*t
        L=math.sqrt(L2); nx,nz=dz/L,-dx/L  # ccw ring in (x,z) with z south... test outward
        ox,oz=px+nx*2.2,pz+nz*2.2
        if pip(ox,oz,p): ox,oz=px-nx*2.2,pz-nz*2.2
        dd=math.hypot(tx-px,tz-pz)
        if best is None or dd<best[0]: best=(dd,ox,oz)
    return best[1],best[2]
def clear_out(x,z,p,toward):
    tx,tz=(toward if toward else (x,z)); cands=[]
    for k in range(len(p)):
        a=p[k]; c=p[(k+1)%len(p)]
        dx,dz=c[0]-a[0],c[1]-a[1]; L2=dx*dx+dz*dz or 1e-9; L=math.sqrt(L2)
        if L<2: continue
        for t in (max(0.05,min(0.95,((tx-a[0])*dx+(tz-a[1])*dz)/L2)),0.5,0.25,0.75):
            px,pz=a[0]+dx*t,a[1]+dz*t; nx,nz=dz/L,-dx/L
            for off in (2.5,4,6):
                for sg in (1,-1):
                    ox,oz=px+nx*off*sg,pz+nz*off*sg
                    if pip(ox,oz,p): continue
                    if inside(ox,oz,1.8) is not None: continue
                    cands.append((math.hypot(tx-px,tz-pz)+off*0.3,ox,oz))
    cands.sort(); return cands[0][1],cands[0][2]
def wcen(wid):
    nd=Wy[wid][0]; pts=[ll(N[n][0],N[n][1]) for n in nd if n in N][:-1]
    return (sum(p[0] for p in pts)/len(pts), sum(p[1] for p in pts)/len(pts))
def rcen(rid):
    pts=[]
    for t,r,role in R[rid][0]:
        if t=='way' and r in Wy and role=='outer': pts+= [ll(N[n][0],N[n][1]) for n in Wy[r][0] if n in N]
    return (sum(p[0] for p in pts)/len(pts), sum(p[1] for p in pts)/len(pts))
def roadpt(name,x,z):
    best=None
    for r in w['r']:
        if r['n']==name:
            for i in range(len(r['p'])-1):
                a,c=r['p'][i],r['p'][i+1]; dd=segd(x,z,a,c)
                if best is None or dd<best[0]:
                    dx,dz=c[0]-a[0],c[1]-a[1]; L2=dx*dx+dz*dz; t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/L2)); best=(dd,(a[0]+dx*t,a[1]+dz*t))
    return best[1] if best else None
print(sorted({r['n'] for r in w['r'] if r['t']=='r' and r['n']}))
PL=[ # id, name, kind, pos-source, short description
('tommy','Tommy Trojan','sight',ll(34.0205678,-118.2854346),'The Spirit of Troy, est. 1930. Hahn Plaza.'),
('dulce','Cafe Dulce','dulce',ll(34.0253528,-118.2854176),'USC Village. Home of the breakfast burrito line.'),
('rocks',"Rock & Reilly's",'rocks',ll(34.0242828,-118.2841064),'Irish pub at USC Village. 21+ after dark.'),
('sigchi','Sigma Chi','sigchi',wcen('426628714'),'The Row, W 28th St. Parties after 9pm.'),
('doheny','Doheny Library','study',rcen('6095470'),'Quiet stacks, Italian Romanesque.'),
('leavey','Leavey Library','study',wcen('406923908'),'24-hour library. Cram central.'),
('bovard','Bovard Auditorium','sight',wcen('406923885'),'The tower that anchors Trousdale.'),
('jff','Fertitta Hall (Marshall)','class',wcen('430431424'),'Marshall School of Business.'),
('popovich','Popovich Hall (Marshall)','class',wcen('406923922'),'Marshall MBA home.'),
('coliseum','LA Memorial Coliseum','coliseum',ll(34.01428,-118.28655),'Home of Trojan football since 1923.'),
('galen','Galen Center','sight',wcen('406923895'),'Basketball & volleyball arena.'),
('tj',"Trader Joe's",'tj',ll(34.0257159,-118.2848075),'Groceries in the Village.'),
('lyon','Lyon Center','gym',wcen('406923909'),'Rec center. Lift, run, swim.'),
('parkside','Parkside Dining Hall','dining',ll(34.018882,-118.2910885),'Dining hall. One swipe.'),
('evk',"Everybody's Kitchen",'dining',ll(34.021383,-118.2821139),'EVK dining hall. One swipe.'),
('traveler','Traveler Statue','sight',ll(34.0211573,-118.2868678),'Tribute to the Trojan horse mascot.'),
('hecuba','Hecuba, Queen of Troy','sight',ll(34.025089,-118.2847258),'The Village statue.'),
('expo','Expo Park/USC Station','metro',ll(34.0182377,-118.2856994),'Metro E Line.'),
('shrine','Shrine Auditorium','sight',wcen('407613039'),'Historic 1926 venue.'),
('tcc','Tutor Campus Center','food',wcen('154906751'),'TCC. Food court & student life.'),
('village_sb','Starbucks (Village)','coffee',ll(34.024547,-118.2843329),'Coffee.'),
('heritage','Heritage Hall','sight',wcen('43332246'),'The Heisman room.'),
('trousdale','Trousdale Chalk Spot','chalk',None,'Chalk the walkway.'),
('mccarthy','McCarthy Quad','quad',wcen('154906727'),'Lawn, frisbee, naps.'),
('row','The Row (28th St)','sight',None,'Greek Row.'),
('ministry','Ministry of Coffee','ministry',ll(34.0250188,-118.2830811),'Espresso bar by the Village. Three coffees is a bad idea.'),
('palms','Palms','palms',wcen('427128822'),'1256 W Adams Blvd. The house. Always someone on the couch.'),
('home','Your Room (McCarthy Honors)','home',wcen('541643585'),'Your dorm in USC Village. Sleep here.'),
('vermont','Expo/Vermont Station','metro',ll(34.0182851,-118.2929371),'Metro E Line, west stop.'),
]
out=[]
for pid,name,kind,pos,desc in PL:
    if pid=='trousdale': pos=(-12.0,92.0)
    if pid=='row':
        pos=roadpt('West 28th Street',ll(34.0263,-118.2800)[0],ll(34.0263,-118.2800)[1]) or ll(34.0263,-118.28)
    x,z=pos
    bi=inside(x,z)
    toward=None
    if pid=='sigchi':
        toward=roadpt('West 28th Street',x,z); print('28th',toward)
    if pid=='palms':
        toward=roadpt('West Adams Boulevard',x,z); print('adams',toward)
    if pid=='coliseum':
        bi=None; x,z=clear_out(x,z,w['col'],None)
    if bi is not None:
        x,z=clear_out(x,z,B[bi]['p'],toward)
    out.append({'id':pid,'n':name,'k':kind,'x':round(x,1),'z':round(z,1),'d':desc,'b':B[bi]['n'] if bi is not None else ''})
    print(pid,round(x,1),round(z,1),B[bi]['n'] if bi is not None else '-', inside(x,z,1.5))
# trees: OSM + procedural along footways on campus, avoiding buildings/roads
random.seed(7)
trees=[tuple(t) for t in w['t']]
camp=w['campus']
def oncampus(x,z): return any(pip(x,z,c) for c in camp)
roadsegs=[r for r in w['r']]
for r in w['r']:
    if r['t']=='f':
        p=r['p']
        for i in range(len(p)-1):
            a,c=p[i],p[i+1]; L=math.hypot(c[0]-a[0],c[1]-a[1]); n=int(L//14)
            for j in range(n):
                f=(j+0.5)/n; x=a[0]+(c[0]-a[0])*f; z=a[1]+(c[1]-a[1])*f
                nx,nz=-(c[1]-a[1])/L,(c[0]-a[0])/L; s=random.choice([-1,1])
                tx,tz=x+nx*s*(r['w']/2+2.5),z+nz*s*(r['w']/2+2.5)
                if random.random()<0.55 and inside(tx,tz,2.0) is None and oncampus(tx,tz): trees.append((tx,tz))
    elif r['w']>=13:
        p=r['p']
        for i in range(len(p)-1):
            a,c=p[i],p[i+1]; L=math.hypot(c[0]-a[0],c[1]-a[1]); n=int(L//22)
            for j in range(n):
                f=(j+0.5)/n; x=a[0]+(c[0]-a[0])*f; z=a[1]+(c[1]-a[1])*f
                nx,nz=-(c[1]-a[1])/L,(c[0]-a[0])/L
                for s in(-1,1):
                    tx,tz=x+nx*s*(r['w']/2+1.5),z+nz*s*(r['w']/2+1.5)
                    if inside(tx,tz,1.5) is None: trees.append((tx,tz,1))  # palm
for a in w['a']:
    if a['k']=='g':
        bb=(min(p[0] for p in a['p']),min(p[1] for p in a['p']),max(p[0] for p in a['p']),max(p[1] for p in a['p']))
        ar=(bb[2]-bb[0])*(bb[3]-bb[1]); n=min(int(ar/500),25)
        for _ in range(n):
            x=random.uniform(bb[0],bb[2]); z=random.uniform(bb[1],bb[3])
            if pip(x,z,a['p']) and inside(x,z,2) is None and random.random()<0.6: trees.append((x,z))
# dedupe close trees
keep=[]; tg={}
for t in trees:
    k=(int(t[0]//4),int(t[1]//4))
    if any((k[0]+i,k[1]+j) in tg for i in(-1,0,1) for j in(-1,0,1)): continue
    tg[k]=1; keep.append(t)
print('trees',len(keep))
Q=lambda v: int(round(v*10))
def flat(pts): return [Q(c) for p in pts for c in p]
outd={
 'B':[[Q(b['h']),b['s'],b['n'],flat(b['p'])] for b in B],
 'A':[[a['k'],flat(a['p'])] for a in w['a']],
 'R':[[r['t'],Q(r['w']),r['n'],flat(r['p'])] for r in w['r']],
 'T':[[Q(t[0]),Q(t[1]),1 if len(t)>2 else 0] for t in keep],
 'C':flat(w['col']),
 'P':out,
 'bounds':[round(v) for v in w['bounds']],'campus':[flat(c) for c in w['campus']],
}
s=json.dumps(outd,separators=(',',':'))
open(ROOT/'data'/'world.json','w').write(s); print('size',len(s))
