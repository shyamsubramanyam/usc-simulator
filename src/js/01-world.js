{
'use strict';
const $=id=>document.getElementById(id);
const WD=JSON.parse($('worlddata').textContent);
const WX=JSON.parse($('wxdata').textContent);
const loadbarI=$('loadbar').firstElementChild, loadtx=$('loadtx');
const setLoad=(p,t)=>{loadbarI.style.width=(p*100).toFixed(0)+'%';if(t)loadtx.textContent=t;};
const LAT0=34.0205678,LON0=-118.2854346,KX=111320*Math.cos(LAT0*Math.PI/180),KY=110950;
const ll=(la,lo)=>[(lo-LON0)*KX,-(la-LAT0)*KY];
function pip(x,z,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const xi=p[i][0],zi=p[i][1],xj=p[j][0],zj=p[j][1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}return c;}
const unflat=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i]/10,a[i+1]/10]);return o;};
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(12345);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;

/* ---------- renderer ---------- */
const canvas=$('gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(62,1,0.1,2800);
scene.fog=new THREE.Fog(0xcfe3f2,220,1500);
const hemi=new THREE.HemisphereLight(0xd6ebff,0x8f7d62,0.62);scene.add(hemi);
const amb=new THREE.AmbientLight(0xffffff,0.12);scene.add(amb);
const sun=new THREE.DirectionalLight(0xfff0d0,1);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:1,far:500});sun.shadow.bias=-0.0006;
scene.add(sun,sun.target);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

/* ---------- textures ---------- */
function winTex(lit){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
  g.fillStyle=lit?'#000':'#fff';g.fillRect(0,0,512,512);
  for(let fy=0;fy<4;fy++)for(let fx=0;fx<4;fx++){const x=fx*128,y=fy*128;
    if(lit){if(rnd()<0.42){g.fillStyle=rnd()<0.8?'#ffd890':'#cfe6ff';g.fillRect(x+34,y+30,60,60);}}
    else{g.fillStyle='#4d5866';g.fillRect(x+34,y+30,60,60);g.fillStyle='#7f8b99';g.fillRect(x+34,y+30,60,8);g.fillStyle='#e8e2d6';g.fillRect(x+30,y+90,68,6);g.fillStyle='#d9d3c6';g.fillRect(x+62,y+30,4,60);}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
const texWall=winTex(false),texLit=winTex(true);
function textTex(lines,o={}){const c=document.createElement('canvas');c.width=o.w||512;c.height=o.h||128;const g=c.getContext('2d');
  g.fillStyle=o.bg||'rgba(0,0,0,0)';g.fillRect(0,0,c.width,c.height);
  if(o.border){g.strokeStyle=o.border;g.lineWidth=8;g.strokeRect(4,4,c.width-8,c.height-8);}
  const n=lines.length;lines.forEach((l,i)=>{g.font=(o.weight||'700')+' '+(o.size||54)+'px '+(o.font||'Oswald, Impact, sans-serif');g.fillStyle=o.fg||'#fff';g.textAlign='center';g.textBaseline='middle';
    if(o.stroke){g.lineWidth=o.sw||8;g.strokeStyle=o.stroke;g.strokeText(l,c.width/2,c.height*(i+0.5)/n);}g.fillText(l,c.width/2,c.height*(i+0.5)/n);});
  return new THREE.CanvasTexture(c);}

/* ---------- world data ---------- */
const bld=[];const G=32;const bgrid=new Map();
const gk=(gx,gz)=>(gx+200)*1000+(gz+200);
function addCol(p,h,n){const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);const b={p,h,n,bb:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]};const i=bld.push(b)-1;
  for(let gx=Math.floor(b.bb[0]/G);gx<=Math.floor(b.bb[2]/G);gx++)for(let gz=Math.floor(b.bb[1]/G);gz<=Math.floor(b.bb[3]/G);gz++){const k=gk(gx,gz);let a=bgrid.get(k);if(!a)bgrid.set(k,a=[]);a.push(i);}return b;}
const PAL=[[[.86,.82,.74],[.79,.75,.67],[.9,.87,.8],[.74,.72,.69],[.84,.77,.63],[.93,.9,.84]],[[.62,.27,.19],[.68,.31,.22],[.57,.25,.18],[.71,.36,.25],[.65,.33,.24]],[[.95,.94,.9],[.9,.88,.82],[.84,.87,.9],[.93,.88,.76]]];
const ROOF=[[.52,.52,.53],[.70,.35,.22],[.33,.31,.31]];
function buildBuildings(){
  const pos=[],nor=[],col=[],uv=[];
  const quad=(a0,b0,b1,a1,n,c,u0,u1,v1)=>{pos.push(...a0,...b0,...b1,...a0,...b1,...a1);for(let i=0;i<6;i++){nor.push(...n);col.push(...c);}uv.push(u0,0,u1,0,u1,v1,u0,0,u1,v1,u0,v1);};
  WD.B.forEach((r,i)=>{const h=r[0]/10,s=r[1],n=r[2],p=unflat(r[3]);if(p.length<3)return;addCol(p,h,n);
    const pal=PAL[s],c=pal[i%pal.length],v=1+((i*37)%9-4)*0.012;const cc=[c[0]*v,c[1]*v,c[2]*v];let per=0;
    for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length];const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<0.01)continue;
      let nx=-dz/L,nz=dx/L,fl=false;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(pip(mx+nx*0.05,mz+nz*0.05,p)){nx=-nx;nz=-nz;fl=true;}
      const A0=[a[0],0,a[1]],B0=[b[0],0,b[1]],B1=[b[0],h,b[1]],A1=[a[0],h,a[1]];const u0=per/20,u1=(per+L)/20;per+=L;
      if(!fl)quad(A0,B0,B1,A1,[nx,0,nz],cc,u0,u1,h/16);else quad(B0,A0,A1,B1,[nx,0,nz],cc,u1,u0,h/16);}
    let tris;try{tris=THREE.ShapeUtils.triangulateShape(p.map(q=>new THREE.Vector2(q[0],q[1])),[]);}catch(e){tris=[];}
    const rc=ROOF[s];for(const t of tris){let a=p[t[0]],b=p[t[1]],c2=p[t[2]];const cy=(b[1]-a[1])*(c2[0]-a[0])-(b[0]-a[0])*(c2[1]-a[1]);if(cy<0){const tt=b;b=c2;c2=tt;}
      pos.push(a[0],h,a[1],b[0],h,b[1],c2[0],h,c2[1]);for(let q=0;q<3;q++){nor.push(0,1,0);col.push(...rc);uv.push(0.004,0.004);}}
  });
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const m=new THREE.MeshLambertMaterial({vertexColors:true,map:texWall,emissiveMap:texLit,emissive:0xffffff,emissiveIntensity:0});
  const mesh=new THREE.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return m;}

function flatMesh(polys,y,color,shadow=true){const pos=[];
  for(const p of polys){let tris;try{tris=THREE.ShapeUtils.triangulateShape(p.map(q=>new THREE.Vector2(q[0],q[1])),[]);}catch(e){continue;}
    for(const t of tris){let a=p[t[0]],b=p[t[1]],c=p[t[2]];if((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0){const tt=b;b=c;c=tt;}pos.push(a[0],y,a[1],b[0],y,b[1],c[0],y,c[1]);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.receiveShadow=shadow;scene.add(m);return m;}
function buildGround(){const[x0,x1,z0,z1]=WD.bounds;const g=new THREE.PlaneGeometry(x1-x0+1400,z1-z0+1400);g.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xb7ad9b}));m.position.set((x0+x1)/2,0,(z0+z1)/2);m.receiveShadow=true;scene.add(m);
  const AC={g:0x6f9c4b,f:0x4f913b,t:0xb0503a,p:0x6e6e70,w:0x3d8fc6,z:0xcdb89c};const AY={z:0.025,p:0.03,g:0.035,f:0.045,t:0.05,w:0.055};
  for(const k in AC)flatMesh(WD.A.filter(a=>a[0]===k).map(a=>unflat(a[1])),AY[k],AC[k]);
  flatMesh(WD.campus.map(unflat),0.012,0xc4b8a4);}
const roadPolys=[];
function buildRoads(){const P={r:[],f:[],m:[]};
  const seg=(arr,a,b,w,y)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<0.01)return;const nx=-dz/L*w/2,nz=dx/L*w/2;
    arr.push(a[0]+nx,y,a[1]+nz, b[0]+nx,y,b[1]+nz, b[0]-nx,y,b[1]-nz, a[0]+nx,y,a[1]+nz, b[0]-nx,y,b[1]-nz, a[0]-nx,y,a[1]-nz);};
  const disc=(arr,c,w,y)=>{const r=w/2;for(let i=0;i<8;i++){const a1=i/8*Math.PI*2,a2=(i+1)/8*Math.PI*2;arr.push(c[0],y,c[1],c[0]+Math.cos(a2)*r,y,c[1]+Math.sin(a2)*r,c[0]+Math.cos(a1)*r,y,c[1]+Math.sin(a1)*r);}};
  for(const r of WD.R){const t=r[0],w=r[1]/10,n=r[2],p=unflat(r[3]);roadPolys.push({t,w,n,p});const y=t==='r'?0.07:0.09;const arr=P[t];
    for(let i=0;i<p.length-1;i++)seg(arr,p[i],p[i+1],w,y);for(let i=1;i<p.length-1;i++)disc(arr,p[i],w,y);
    if(t==='r'&&w>=9){for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=1;s+3<L;s+=7){const f0=s/L,f1=(s+3)/L;seg(P.m,[a[0]+(b[0]-a[0])*f0,a[1]+(b[1]-a[1])*f0],[a[0]+(b[0]-a[0])*f1,a[1]+(b[1]-a[1])*f1],0.25,0.08);}}}}
  const C={r:0x404247,f:0xc49a74,m:0xf2d25a};
  for(const k in P){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P[k],3));g.computeVertexNormals();
    // ensure up-facing normals
    const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,0,1,0);
    const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:C[k],side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;scene.add(m);}}

const treeCol=[];const tgrid=new Map();
function buildTrees(){const T=WD.T;const n=T.length;const dum=new THREE.Object3D();
  const trunkG=new THREE.CylinderGeometry(0.22,0.34,3.2,6);trunkG.translate(0,1.6,0);
  const crownG=new THREE.IcosahedronGeometry(2.5,0);crownG.translate(0,4.8,0);
  const palmG=new THREE.CylinderGeometry(0.2,0.3,11,6);palmG.translate(0,5.5,0);
  const frondG=new THREE.ConeGeometry(3.3,1.7,9);frondG.translate(0,11.4,0);
  const decid=T.filter(t=>!t[2]),palm=T.filter(t=>t[2]);
  const mk=(geo,mat,list,sc)=>{const im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((t,i)=>{const s=sc?sc(i):1;dum.position.set(t[0]/10,0,t[1]/10);dum.rotation.y=i*1.7;dum.scale.set(s,s,s);dum.updateMatrix();im.setMatrixAt(i,dum.matrix);
      if(mat.userData.vary){const c=new THREE.Color(mat.userData.vary);c.offsetHSL(((i*13)%10-5)*0.006,0,((i*7)%10-5)*0.015);im.setColorAt(i,c);}});
    im.castShadow=true;im.receiveShadow=true;scene.add(im);return im;};
  const crownM=new THREE.MeshLambertMaterial({color:0xffffff});crownM.userData.vary=0x4f7f34;
  const frondM=new THREE.MeshLambertMaterial({color:0xffffff});frondM.userData.vary=0x5d8a2e;
  const sd=i=>0.8+((i*31)%10)/22;
  mk(trunkG,new THREE.MeshLambertMaterial({color:0x6b4c33}),decid,sd);mk(crownG,crownM,decid,sd);
  const sp=i=>0.85+((i*17)%10)/30;mk(palmG,new THREE.MeshLambertMaterial({color:0x8a7357}),palm,sp);mk(frondG,frondM,palm,sp);
  for(const t of T){const x=t[0]/10,z=t[1]/10;treeCol.push([x,z]);const k=gk(Math.floor(x/G),Math.floor(z/G));let a=tgrid.get(k);if(!a)tgrid.set(k,a=[]);a.push(treeCol.length-1);}}

/* ---------- landmarks ---------- */
const bronze=new THREE.MeshLambertMaterial({color:0x8a6a3e}),granite=new THREE.MeshLambertMaterial({color:0x9a9590}),gold=new THREE.MeshLambertMaterial({color:0xffcc00,emissive:0x332200}),cardM=new THREE.MeshLambertMaterial({color:0x990000});
const box=(w,h,d,m,x,y,z,parent)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(parent||scene).add(o);return o;};
function square(x,z,r,h,n){addCol([[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]],h,n);}
function buildLandmarks(){
  const P=Object.fromEntries(WD.P.map(p=>[p.id,p]));
  // Tommy Trojan (Trojan Shrine) — Hahn Plaza
  const tg=new THREE.Group();tg.position.set(0,0,0);scene.add(tg);
  box(3.2,0.5,3.2,granite,0,0.25,0,tg);box(2.4,2.6,2.4,granite,0,1.8,0,tg);box(2.8,0.3,2.8,granite,0,3.25,0,tg);
  box(0.36,1.1,0.36,bronze,-0.22,3.95,0,tg);box(0.36,1.1,0.36,bronze,0.22,3.95,0,tg);box(0.9,1.1,0.5,bronze,0,5.0,0,tg);
  box(0.36,0.4,0.4,bronze,0,5.75,0,tg);box(0.44,0.22,0.5,bronze,0,6.05,0,tg);box(0.12,0.55,0.62,bronze,0,6.35,0,tg);
  const sw=box(0.08,1.4,0.08,new THREE.MeshLambertMaterial({color:0xc9c2a8}),0.62,5.6,0.1,tg);sw.rotation.z=-0.25;box(0.14,0.7,0.18,bronze,0.56,5.0,0,tg);
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,0.08,16),bronze);sh.rotation.z=Math.PI/2;sh.position.set(-0.55,5.0,0.05);tg.add(sh);
  square(0,0,1.7,3.4,'Tommy Trojan');
  // Traveler statue
  const tr=P.traveler;const hg=new THREE.Group();hg.position.set(tr.x,0,tr.z);hg.rotation.y=0.6;scene.add(hg);
  box(4.6,1.6,2.2,granite,0,0.8,0,hg);box(2.6,1.0,0.9,bronze,0,2.9,0,hg);
  [[-0.95,-0.3],[-0.95,0.3],[0.95,-0.3],[0.95,0.3]].forEach(([a,b])=>box(0.22,1.3,0.22,bronze,a,2.25,b,hg));
  const nk=box(0.5,1.2,0.5,bronze,1.4,3.6,0,hg);nk.rotation.z=-0.5;box(0.9,0.38,0.38,bronze,1.85,4.2,0,hg);box(0.7,1.0,0.5,bronze,-0.1,3.9,0,hg);box(0.32,0.32,0.32,bronze,-0.1,4.6,0,hg);
  addCol([[tr.x-2.5,tr.z-2.5],[tr.x+2.5,tr.z-2.5],[tr.x+2.5,tr.z+2.5],[tr.x-2.5,tr.z+2.5]],1.6,'Traveler');
  // Hecuba
  const he=P.hecuba;box(2.2,1.4,2.2,granite,he.x,0.7,he.z);const robe=new THREE.Mesh(new THREE.ConeGeometry(0.75,2.6,10),bronze);robe.position.set(he.x,2.7,he.z);robe.castShadow=true;scene.add(robe);
  box(0.4,0.4,0.4,bronze,he.x,4.2,he.z);const arm=box(0.16,1.3,0.16,bronze,he.x+0.4,4.2,he.z);arm.rotation.z=-0.7;square(he.x,he.z,1.2,1.4,'Hecuba');
  // Coliseum bowl
  const C=unflat(WD.C);const cx=C.reduce((s,p)=>s+p[0],0)/C.length,cz=C.reduce((s,p)=>s+p[1],0)/C.length;
  const ring=(s)=>C.map(p=>[cx+(p[0]-cx)*s,cz+(p[1]-cz)*s]);const H=26;
  const pos=[],colr=[];const o1=ring(1),o2=ring(0.96),i1=ring(0.64);
  const tri=(a,b,c,cl)=>{pos.push(...a,...b,...c);for(let i=0;i<3;i++)colr.push(...cl);};
  for(let k=0;k<C.length;k++){const j=(k+1)%C.length;const a=o1[k],b=o1[j];
    const wall=[0.8,0.74,0.62];tri([a[0],0,a[1]],[b[0],0,b[1]],[b[0],H,b[1]],wall);tri([a[0],0,a[1]],[b[0],H,b[1]],[a[0],H,a[1]],wall);
    tri([a[0],H,a[1]],[b[0],H,b[1]],[o2[j][0],H,o2[j][1]],[.86,.82,.72]);tri([a[0],H,a[1]],[o2[j][0],H,o2[j][1]],[o2[k][0],H,o2[k][1]],[.86,.82,.72]);
    const rows=12;for(let r=0;r<rows;r++){const f0=r/rows,f1=(r+1)/rows;const P0=[lerp(o2[k][0],i1[k][0],f0),lerp(H,2,f0),lerp(o2[k][1],i1[k][1],f0)],P1=[lerp(o2[j][0],i1[j][0],f0),lerp(H,2,f0),lerp(o2[j][1],i1[j][1],f0)],P2=[lerp(o2[j][0],i1[j][0],f1),lerp(H,2,f1),lerp(o2[j][1],i1[j][1],f1)],P3=[lerp(o2[k][0],i1[k][0],f1),lerp(H,2,f1),lerp(o2[k][1],i1[k][1],f1)];
      const cl=r%2?[.6,.0,.0]:[.72,.08,.06];tri(P0,P1,P2,cl);tri(P0,P2,P3,cl);}
    const iw=[.55,.52,.48];tri([i1[k][0],0,i1[k][1]],[i1[k][0],2,i1[k][1]],[i1[j][0],2,i1[j][1]],iw);tri([i1[k][0],0,i1[k][1]],[i1[j][0],2,i1[j][1]],[i1[j][0],0,i1[j][1]],iw);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colr,3));g.computeVertexNormals();
  const cm=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));cm.castShadow=true;cm.receiveShadow=true;scene.add(cm);
  flatMesh([i1],0.15,0x3f8d33);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(48,110),new THREE.MeshLambertMaterial({map:textTex(['USC'],{w:256,h:512,size:150,fg:'rgba(153,0,0,.9)',bg:'#3f8d33',font:'Oswald'})}));fl.rotation.x=-Math.PI/2;fl.position.set(cx,0.2,cz);scene.add(fl);
  addCol(o1,H,'Coliseum');
  const [tx,tz]=ll(34.0140445,-118.2863209);box(6,6,6,new THREE.MeshLambertMaterial({color:0xd8cdb5}),tx,H+3,tz);
  const fire=new THREE.Mesh(new THREE.ConeGeometry(1.6,4,8),new THREE.MeshBasicMaterial({color:0xff7a1a}));fire.position.set(tx,H+8,tz);scene.add(fire);
  const cauldronFire=fire;
  // Bovard tower crown (gold finial)
  return {cauldronFire,colCenter:[cx,cz]};}

/* ---------- labels & markers ---------- */
const labels=[];
function label(text,x,y,z,o={}){const t=textTex([text],{w:512,h:96,size:46,fg:o.fg||'#fff',stroke:'#2a0000',sw:9,font:'Oswald'});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,sizeAttenuation:false,depthTest:o.depth!==false,transparent:true,fog:false}));s.scale.set(0.2,0.0375,1).multiplyScalar(o.k||1);s.position.set(x,y,z);s.renderOrder=5;scene.add(s);labels.push({s,max:o.max||260});return s;}
const markers=[];
function buildMarkers(){const ringG=new THREE.TorusGeometry(1.3,0.12,8,32);ringG.rotateX(Math.PI/2);const beamG=new THREE.CylinderGeometry(0.9,0.9,14,16,1,true);beamG.translate(0,7,0);
  for(const p of WD.P){const act=p.k!=='sight';const g=new THREE.Group();g.position.set(p.x,0.15,p.z);
    const r=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:act?0xffcc00:0xffffff}));g.add(r);
    const b=new THREE.Mesh(beamG,new THREE.MeshBasicMaterial({color:act?0xffcc00:0xff6b6b,transparent:true,opacity:0.16,depthWrite:false,side:THREE.DoubleSide}));g.add(b);scene.add(g);
    let hy=8;for(const i of nearBld(p.x,p.z))if(Math.hypot(bld[i].bb[0]+bld[i].bb[2]-2*p.x,bld[i].bb[1]+bld[i].bb[3]-2*p.z)<120)hy=Math.max(hy,Math.min(bld[i].h+4,40));
    const lb=label(p.n,p.x,hy,p.z,{fg:act?'#ffcc00':'#fff'});markers.push({p,g,r,b,lb});}}
function nearBld(x,z){const a=bgrid.get(gk(Math.floor(x/G),Math.floor(z/G)));return a||[];}

/* ---------- sky / clouds / rain ---------- */
const clouds=new THREE.Group();scene.add(clouds);
const cloudMat=new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:0.8,depthWrite:false,fog:false});
for(let i=0;i<46;i++){const c=new THREE.Group();const n=3+Math.floor(rnd()*4);for(let k=0;k<n;k++){const s=new THREE.Mesh(new THREE.IcosahedronGeometry(14+rnd()*16,1),cloudMat);s.position.set(k*18-n*9,rnd()*6,rnd()*14-7);s.scale.y=0.45;c.add(s);}
  c.position.set((rnd()-0.5)*2600,170+rnd()*80,(rnd()-0.5)*2800);c.userData.th=rnd();clouds.add(c);}
const RAIN_N=3500;const rainG=new THREE.BufferGeometry();const rp=new Float32Array(RAIN_N*3);for(let i=0;i<RAIN_N;i++){rp[i*3]=(rnd()-0.5)*80;rp[i*3+1]=rnd()*40;rp[i*3+2]=(rnd()-0.5)*80;}
rainG.setAttribute('position',new THREE.BufferAttribute(rp,3));
const rain=new THREE.Points(rainG,new THREE.PointsMaterial({color:0xbcd4ea,size:0.09,transparent:true,opacity:0.7}));rain.visible=false;rain.frustumCulled=false;scene.add(rain);

/* ---------- time & weather ---------- */
const wxStart=()=>Date.parse(WX.start+':00Z')/60000;
function laNowMin(){const f=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());const o={};f.forEach(p=>o[p.type]=p.value);
  return Date.UTC(+o.year,+o.month-1,+o.day,(+o.hour)%24,+o.minute)/60000;}
const WCODE={0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Fog',51:'Light drizzle',53:'Drizzle',55:'Heavy drizzle',56:'Freezing drizzle',57:'Freezing drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',80:'Showers',81:'Showers',82:'Heavy showers',95:'Thunderstorm',96:'Thunderstorm',99:'Thunderstorm'};
function weatherAt(gt){const hf=(gt-wxStart())/60;const i=Math.floor(hf);
  if(i>=0&&i<WX.T.length-1){const f=hf-i;return{live:true,T:lerp(WX.T[i],WX.T[i+1],f),code:WX.C[i],cloud:lerp(WX.K[i],WX.K[i+1],f),rain:WX.P[i],wind:WX.W[i]};}
  const h=((gt%1440)+1440)%1440/60;return{live:false,T:57+9*Math.sin((h-8)/24*Math.PI*2),code:1,cloud:20,rain:0,wind:5};}
function sunTimes(gt){const d=new Date(gt*60000).toISOString().slice(0,10);const s=WX.sun.find(x=>x[0]===d);
  if(s){const m=t=>+t.slice(11,13)*60+ +t.slice(14,16);return[m(s[1]),m(s[2])];}return[405,1005];}

/* ---------- export to part 2 ---------- */
window.__W={$,WD,WX,setLoad,ll,pip,unflat,rnd,clamp,lerp,renderer,scene,camera,hemi,amb,sun,bld,bgrid,gk,G,addCol,nearBld,treeCol,tgrid,roadPolys,labels,label,markers,textTex,box,bronze,granite,gold,cardM,clouds,cloudMat,rain,rp,RAIN_N,wxStart,laNowMin,WCODE,weatherAt,sunTimes,
  build(){const steps=[['Laying brick…',()=>{this.bMat=buildBuildings();}],['Paving Trousdale…',()=>{buildGround();buildRoads();}],['Planting palms…',buildTrees],['Raising the Coliseum…',()=>{this.lm=buildLandmarks();}],['Placing landmarks…',buildMarkers]];return steps;}};
}
