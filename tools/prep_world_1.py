import pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
RAW=ROOT/"raw"
import json, math, re, hashlib
d=json.load(open(RAW/'merged.json')); N=d['nodes']; W=d['ways']; R=d['rels']
LAT0,LON0=34.0205678,-118.2854346
KX=111320*math.cos(math.radians(LAT0)); KY=110950
def P(nid):
    la,lo,_=N[nid]; return ((lo-LON0)*KX, -(la-LAT0)*KY)   # x east, z south
def ll(la,lo): return ((lo-LON0)*KX, -(la-LAT0)*KY)
XMIN,XMAX=ll(0,-118.2935)[0],ll(0,-118.2775)[0]; ZMIN,ZMAX=ll(34.0350,0)[1],ll(34.0140,0)[1]
print('bounds',XMIN,XMAX,ZMIN,ZMAX)
def inb(p,m=0): return XMIN-m<=p[0]<=XMAX+m and ZMIN-m<=p[1]<=ZMAX+m
def dp(pts,eps):
    if len(pts)<3: return pts
    a,b=pts[0],pts[-1]; dx,dz=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dz) or 1e-9
    i_max,dmax=0,0
    for i in range(1,len(pts)-1):
        p=pts[i]; dd=abs(dx*(a[1]-p[1])-dz*(a[0]-p[0]))/L if L>1e-6 else math.hypot(p[0]-a[0],p[1]-a[1])
        if dd>dmax: i_max,dmax=i,dd
    if dmax>eps: return dp(pts[:i_max+1],eps)[:-1]+dp(pts[i_max:],eps)
    return [a,b]
def ring(nids):
    pts=[P(n) for n in nids if n in N]
    if len(pts)<4: return None
    if pts[0]!=pts[-1]: return None
    pts=dp(pts,0.35)
    if len(pts)<4: return None
    pts=pts[:-1]
    # ccw normalize (signed area)
    a=sum(pts[i][0]*pts[(i+1)%len(pts)][1]-pts[(i+1)%len(pts)][0]*pts[i][1] for i in range(len(pts)))
    if a<0: pts=pts[::-1]
    return pts
def join_outer(members):
    segs=[W[r][0][:] for (t,r,role) in members if t=='way' and role in ('outer','') and r in W]
    rings=[]
    while segs:
        cur=segs.pop(0)
        changed=True
        while cur[0]!=cur[-1] and changed:
            changed=False
            for i,s in enumerate(segs):
                if s[0]==cur[-1]: cur+=s[1:]; segs.pop(i); changed=True; break
                if s[-1]==cur[-1]: cur+=s[::-1][1:]; segs.pop(i); changed=True; break
        if cur[0]==cur[-1]: rings.append(cur)
    return rings
def pip(x,z,poly):
    c=False; n=len(poly); j=n-1
    for i in range(n):
        xi,zi=poly[i]; xj,zj=poly[j]
        if (zi>z)!=(zj>z) and x<(xj-xi)*(z-zi)/(zj-zi+1e-12)+xi: c=not c
        j=i
    return c
def cen(poly): return (sum(p[0] for p in poly)/len(poly), sum(p[1] for p in poly)/len(poly))
def area(poly): return abs(sum(poly[i][0]*poly[(i+1)%len(poly)][1]-poly[(i+1)%len(poly)][0]*poly[i][1] for i in range(len(poly))))/2
campus=[]
for r in join_outer(R['18383936'][0]): rr=ring(r); campus.append(rr) if rr else None
vil=ring(W['541642577'][0]); campus.append(vil)
print('campus rings',len(campus))
def oncampus(x,z): return any(pip(x,z,c) for c in campus)
def num(s):
    try: return float(re.findall(r'[\d.]+',s)[0])
    except: return None
blds=[]; named=[]
def addb(nids_list,t,key):
    for nids in nids_list:
        poly=ring(nids)
        if not poly or not any(inb(p) for p in poly): continue
        if t.get('building')=='roof' : continue
        h=num(t.get('height','')) if t.get('height') else None
        lv=num(t.get('building:levels','')) if t.get('building:levels') else None
        cx,cz=cen(poly); a=area(poly)
        on=oncampus(cx,cz)
        bt=t.get('building','yes'); nm=t.get('name','')
        if not h:
            if lv: h=lv*3.6+1
            elif on: h=12+ (int(hashlib.md5(key.encode()).hexdigest(),16)%8)
            elif bt in ('house','detached','residential') or 'Fraternity' in nm or 'Sorority' in nm: h=8+ (int(hashlib.md5(key.encode()).hexdigest(),16)%4)
            elif bt in ('apartments','dormitory'): h=12
            elif bt in ('garage','shed','roof','carport'): h=3.5
            else: h=5+min(a/400,6)
        h=max(3,min(h,80))
        style=1 if on else (2 if ('Fraternity' in nm or 'Sorority' in nm or bt in('house','detached')) else 0)
        blds.append({'p':poly,'h':round(h,1),'s':style,'n':nm,'id':key})
for k,(nd,t) in W.items():
    if 'building' in t: addb([nd],t,'w'+k)
for k,(m,t) in R.items():
    if 'building' in t: addb(join_outer(m),t,'r'+k)
print('buildings',len(blds))
# areas
AREAS={'grass':('landuse',['grass','recreation_ground','village_green']),}
areas=[]
def akind(t):
    if t.get('leisure') in ('park','pitch','garden','schoolyard','playground','stadium') and t.get('name')!='Los Angeles Memorial Coliseum': return 'g' if t.get('leisure')!='pitch' else 'f'
    if t.get('landuse') in ('grass','recreation_ground','village_green') or t.get('natural') in ('grass','scrub','wood'): return 'g'
    if t.get('leisure')=='track': return 't'
    if t.get('amenity')=='parking' and t.get('parking')!='multi-storey' and 'building' not in t: return 'p'
    if t.get('amenity')=='fountain' or t.get('natural')=='water' or t.get('leisure')=='swimming_pool': return 'w'
    if t.get('highway')=='pedestrian' and t.get('area')=='yes': return 'z'
    if t.get('place')=='square' or t.get('leisure')=='outdoor_seating': return 'z'
    return None
for k,(nd,t) in W.items():
    if 'building' in t: continue
    kk=akind(t)
    if kk:
        poly=ring(nd)
        if poly and any(inb(p) for p in poly): areas.append({'k':kk,'p':poly})
for k,(m,t) in R.items():
    if 'building' in t: continue
    kk=akind(t)
    if kk:
        for r in join_outer(m):
            poly=ring(r)
            if poly and any(inb(p) for p in poly): areas.append({'k':kk,'p':poly})
print('areas',len(areas))
# roads
WID={'motorway':16,'motorway_link':7,'primary':16,'primary_link':7,'secondary':13,'tertiary':11,'tertiary_link':6,'residential':9,'unclassified':8,'service':5,'busway':7,'pedestrian':7,'footway':3,'cycleway':2.6,'path':2.4,'steps':3,'living_street':6}
roads=[]
for k,(nd,t) in W.items():
    hk=t.get('highway')
    if hk not in WID or t.get('area')=='yes': continue
    if t.get('bridge')=='yes' and hk.startswith('motorway'): continue
    pts=[P(n) for n in nd if n in N]
    if len(pts)<2 or not any(inb(p,30) for p in pts): continue
    if hk.startswith('motorway') and (t.get('layer','0') not in ('0','-1')): pass
    pts=dp(pts,0.3)
    w=WID[hk]
    if t.get('lanes') and hk in('primary','secondary','tertiary'):
        try: w=max(w,int(t['lanes'])*3.5+2)
        except: pass
    typ='f' if hk in ('footway','cycleway','path','steps','pedestrian') else 'r'
    roads.append({'t':typ,'w':w,'p':pts,'n':t.get('name','')})
print('roads',len(roads))
trees=[]
for k,(la,lo,t) in N.items():
    if t.get('natural')=='tree':
        p=ll(la,lo)
        if inb(p): trees.append(p)
for k,(nd,t) in W.items():
    if t.get('natural')=='tree_row':
        pts=[P(n) for n in nd if n in N]
        for i in range(len(pts)-1):
            a,b=pts[i],pts[i+1]; L=math.hypot(b[0]-a[0],b[1]-a[1]); n=int(L//9)
            for j in range(n): f=j/max(n,1); trees.append((a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f))
print('trees',len(trees))
col=None
for k,(nd,t) in W.items():
    if t.get('name')=='Los Angeles Memorial Coliseum': col=ring(nd)
json.dump({'b':blds,'a':areas,'r':roads,'t':trees,'col':col,'campus':campus,'bounds':[XMIN,XMAX,ZMIN,ZMAX]},open(RAW/'world_full.json','w'))
