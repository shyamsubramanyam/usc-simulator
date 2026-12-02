{
'use strict';
const W=window.__W;const {$,WD,WX,setLoad,pip,clamp,lerp,renderer,scene,camera,hemi,amb,sun,bld,bgrid,gk,G,nearBld,treeCol,tgrid,roadPolys,labels,label,markers,textTex,box,clouds,cloudMat,rain,rp,RAIN_N,laNowMin,WCODE,weatherAt,sunTimes}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PL=Object.fromEntries(WD.P.map(p=>[p.id,p]));
const GAME=window.GAME={};

/* ---------- state ---------- */
const SKIN=['#f1d1b5','#e0b18e','#c68c5e','#8d5a3b','#5a3a26'],HAIR=['#1b1310','#4a2e1b','#8a5a2b','#d9b26a','#b04a24','#9a9a9a'],
SHIRT=[['Cardinal tee','#990000'],['Gold tee','#ffcc00'],['White tee','#f2f2f2'],['Black hoodie','#1d1d1f'],['Heather grey','#9b9b9b'],['Navy','#1f2d4d']],
PANTS=[['Jeans','#2e4a72'],['Khakis','#b59f7a'],['Black','#202020'],['Grey sweats','#7c7c7c'],['Cardinal sweats','#7a0000']],
HATS=['None','Cardinal cap','Gold beanie','Backwards cap'],HSTY=['Short','Long','Buzz','Bun'],BUILD=['Slim','Average','Broad'];
const DEF={money:60,spirit:0,hunger:75,energy:85,buzz:0,know:0,done:{},cur:0,pw:false,
  char:{name:'Trojan',age:21,build:1,skin:1,hair:0,hs:0,shirt:0,pants:0,hat:1},q:'high',snd:true,mus:false,hol:false,keys:true};
let S;try{S=Object.assign(JSON.parse(JSON.stringify(DEF)),JSON.parse(localStorage.getItem('uscsim1')||'{}'));}catch(e){S=JSON.parse(JSON.stringify(DEF));}
S.char=Object.assign({},DEF.char,S.char||{});
S.gt=laNowMin();
const save=()=>{try{localStorage.setItem('uscsim1',JSON.stringify(S));}catch(e){}};
GAME.S=S;GAME.save=save;

/* ---------- characters ---------- */
function makeChar(o){const g=new THREE.Group();const M=c=>new THREE.MeshLambertMaterial({color:c});
  const bw=[0.86,1,1.16][o.build??1];const skin=M(o.skinC||SKIN[o.skin??1]),sh=M(o.shirtC||SHIRT[o.shirt??0][1]),pa=M(o.pantsC||PANTS[o.pants??0][1]),hr=M(o.hairC||HAIR[o.hair??0]),shoe=M(0x262626);
  const mk=(w,h,d,m,x,y,z,p)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=true;(p||g).add(b);return b;};
  const pivot=(x,y,z)=>{const p=new THREE.Group();p.position.set(x,y,z);g.add(p);return p;};
  const lLeg=pivot(-0.12*bw,0.9,0),rLeg=pivot(0.12*bw,0.9,0);
  for(const L of[lLeg,rLeg]){mk(0.2*bw,0.84,0.22,pa,0,-0.42,0,L);mk(0.22*bw,0.1,0.32,shoe,0,-0.85,0.04,L);}
  const torso=mk(0.52*bw,0.64,0.3*bw,sh,0,1.22,0);
  const lArm=pivot(-(0.26*bw+0.09),1.5,0),rArm=pivot(0.26*bw+0.09,1.5,0);
  for(const A of[lArm,rArm]){mk(0.16,0.6,0.17,sh,0,-0.3,0,A);mk(0.13,0.16,0.14,skin,0,-0.66,0,A);}
  const head=pivot(0,1.56,0);mk(0.32,0.34,0.32,skin,0,0.18,0,head);
  mk(0.05,0.05,0.02,M(0x1a1a1a),-0.07,0.2,0.165,head);mk(0.05,0.05,0.02,M(0x1a1a1a),0.07,0.2,0.165,head);
  const hs=o.hs??0;if(hs!==2)mk(0.34,0.1,0.34,hr,0,0.37,0,head);else mk(0.33,0.04,0.33,hr,0,0.355,0,head);
  if(hs===1)mk(0.34,0.36,0.08,hr,0,0.12,-0.15,head);if(hs===3){mk(0.34,0.16,0.06,hr,0,0.26,-0.15,head);mk(0.14,0.14,0.14,hr,0,0.42,-0.14,head);}
  const hat=o.hat??0;if(hat===1||hat===3){const cap=M(0x990000);mk(0.35,0.12,0.35,cap,0,0.4,0,head);mk(0.3,0.03,0.18,cap,0,0.35,hat===1?0.24:-0.24,head);}
  if(hat===2)mk(0.36,0.18,0.36,M(0xffcc00),0,0.42,0,head);
  return{g,lLeg,rLeg,lArm,rArm,head,torso};}
function animChar(c,ph,amt,dt){const s=Math.sin(ph)*0.75*amt;c.lLeg.rotation.x=s;c.rLeg.rotation.x=-s;c.lArm.rotation.x=-s*0.8;c.rArm.rotation.x=s*0.8;}
GAME.makeChar=makeChar;GAME.animChar=animChar;

/* ---------- player ---------- */
const PLY={pos:new THREE.Vector3(3,0,8),vel:new THREE.Vector3(),yaw:Math.PI,onG:true,climb:0,climbing:false,swing:null,fp:false,inside:null,ph:0,emote:0,bike:false,bikeSpd:0,bikeHead:Math.PI,bikeDist:0};
GAME.P=PLY;
let pc=null;
function rebuildPlayer(){const old=pc&&pc.g;pc=makeChar(S.char);if(old){pc.g.position.copy(old.position);pc.g.rotation.copy(old.rotation);scene.remove(old);}scene.add(pc.g);}
rebuildPlayer();GAME.rebuildPlayer=rebuildPlayer;

/* ---------- bike ---------- */
const bike=new THREE.Group();{const fr=new THREE.MeshLambertMaterial({color:0x990000}),bl=new THREE.MeshLambertMaterial({color:0x151515}),au=new THREE.MeshLambertMaterial({color:0xffcc00});
  const wg=new THREE.TorusGeometry(0.34,0.05,8,20);[0.55,-0.55].forEach(z=>{const w=new THREE.Mesh(wg,bl);w.rotation.y=Math.PI/2;w.position.set(0,0.36,z);w.castShadow=true;bike.add(w);});
  box(0.06,0.06,1.05,fr,0,0.62,0,bike);const st=box(0.06,0.55,0.06,fr,0,0.7,-0.18,bike);st.rotation.x=0.25;box(0.2,0.06,0.28,bl,0,0.98,-0.24,bike);
  box(0.06,0.5,0.06,fr,0,0.8,0.45,bike);box(0.55,0.05,0.05,au,0,1.05,0.47,bike);}
bike.visible=false;scene.add(bike);

/* ---------- collision ---------- */
function groundAt(x,z,y){let g=0;for(const i of nearBld(x,z)){const b=bld[i];if(b.h<=y+0.6&&b.h>g&&x>=b.bb[0]&&x<=b.bb[2]&&z>=b.bb[1]&&z<=b.bb[3]&&pip(x,z,b.p))g=b.h;}return g;}
function collide(p,r){let hit=null;
  for(const i of nearBld(p.x,p.z)){const b=bld[i];if(p.y>=b.h-0.05)continue;if(b.h-p.y<=0.55&&!p.noStep)continue;const bb=b.bb;if(p.x<bb[0]-r||p.x>bb[2]+r||p.z<bb[1]-r||p.z>bb[3]+r)continue;
    const ins=pip(p.x,p.z,b.p);let best=1e9,bx=0,bz=0;const P=b.p;
    for(let k=0;k<P.length;k++){const a=P[k],c=P[(k+1)%P.length];const dx=c[0]-a[0],dz=c[1]-a[1],L2=dx*dx+dz*dz||1e-9;const t=clamp(((p.x-a[0])*dx+(p.z-a[1])*dz)/L2,0,1);const qx=a[0]+dx*t,qz=a[1]+dz*t;const d=(p.x-qx)**2+(p.z-qz)**2;if(d<best){best=d;bx=qx;bz=qz;}}
    const d=Math.sqrt(best);
    if(ins||d<r){let nx=(p.x-bx)/(d||1),nz=(p.z-bz)/(d||1);if(ins){nx=-nx;nz=-nz;}if(d<1e-4){nx=1;nz=0;}
      const push=ins?d+r:r-d;p.x+=nx*push;p.z+=nz*push;hit={nx,nz,h:b.h,n:b.n};}}
  const tc=tgrid.get(gk(Math.floor(p.x/G),Math.floor(p.z/G)));if(tc)for(const i of tc){const t=treeCol[i];const dx=p.x-t[0],dz=p.z-t[1],d=Math.hypot(dx,dz);if(d<r+0.35&&d>1e-4){p.x+=dx/d*(r+0.35-d);p.z+=dz/d*(r+0.35-d);}}
  return hit;}
GAME.collide=collide;GAME.groundAt=groundAt;

/* ---------- input ---------- */
const keys=new Set();let cy=Math.PI*0.0,cp=0.32,cd=7,uiOpen=false;
GAME.setUI=v=>{uiOpen=v;if(v)keys.clear();};
const joy={x:0,y:0,on:false};
const actions={};GAME.actions=actions;
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.code;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault();
  if(k==='Escape'){actions.escape&&actions.escape();return;}
  if(uiOpen){actions.uiKey&&actions.uiKey(k);return;}
  if(!keys.has(k)&&!e.repeat){const a=actions[k];if(a)a(true);}keys.add(k);});
addEventListener('keyup',e=>{keys.delete(e.code);const a=actions['up_'+e.code];if(a)a();});
addEventListener('blur',()=>keys.clear());
let drag=null;
canvas_on('pointerdown',e=>{if(uiOpen)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};});
addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;cy-=dx*0.006;cp=clamp(cp+dy*0.004,-0.35,1.3);});
addEventListener('pointerup',e=>{if(drag&&drag.id===e.pointerId)drag=null;});
canvas_on('wheel',e=>{cd=clamp(cd+e.deltaY*0.01,2.5,40);},{passive:true});
function canvas_on(ev,f,o){$('gl').addEventListener(ev,f,o);}
// touch
if('ontouchstart' in window||navigator.maxTouchPoints>0){document.body.classList.add('touch');
  const J=$('joy'),K=J.firstElementChild;let jid=null;
  J.addEventListener('pointerdown',e=>{jid=e.pointerId;J.setPointerCapture(jid);upd(e);e.stopPropagation();});
  J.addEventListener('pointermove',e=>{if(e.pointerId===jid)upd(e);});
  const end=()=>{jid=null;joy.x=joy.y=0;joy.on=false;K.style.left='40px';K.style.top='40px';};J.addEventListener('pointerup',end);J.addEventListener('pointercancel',end);
  function upd(e){const r=J.getBoundingClientRect();let x=(e.clientX-r.left-65)/50,y=(e.clientY-r.top-65)/50;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}joy.x=x;joy.y=y;joy.on=true;K.style.left=(40+x*40)+'px';K.style.top=(40+y*40)+'px';}
  document.querySelectorAll('#tbtns button').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();if(uiOpen)return;const a=actions[k];if(a)a(true);keys.add(k);});const up=()=>{keys.delete(k);const a=actions['up_'+k];if(a)a();};b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);});}
GAME.keys=keys;GAME.cam={get cy(){return cy;},set cy(v){cy=v;}};

/* ---------- toasts ---------- */
function toast(t,cls=''){const d=document.createElement('div');d.className='toast '+cls;d.textContent=t;$('toasts').appendChild(d);setTimeout(()=>d.remove(),cls==='big'?3200:2400);while($('toasts').children.length>4)$('toasts').firstChild.remove();}
GAME.toast=toast;

/* ---------- player actions ---------- */
const balls=[];const ballG=new THREE.SphereGeometry(0.15,10,8);ballG.scale(1,1,1.7);const ballM=new THREE.MeshLambertMaterial({color:0x7a3e1a});
const rope=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xffffff}));rope.visible=false;rope.frustumCulled=false;scene.add(rope);
const camFwd=()=>new THREE.Vector3(-Math.sin(cy),0,-Math.cos(cy));
actions.Space=()=>{if(PLY.bike)return;PLY.jumpBuf=0.14;};
function tryJump(){if(PLY.jumpBuf>0&&(PLY.onG||PLY.coyote>0||PLY.climbing)){PLY.vel.y=7.6;PLY.onG=false;PLY.climbing=false;PLY.coyote=0;PLY.jumpBuf=0;GAME.sfx&&GAME.sfx('jump');}}
actions.KeyB=()=>{if(PLY.inside){toast('No bikes indoors.');return;}if(PLY.bike)return;const f=camFwd();bike.position.set(PLY.pos.x+f.z*1.4,groundAt(PLY.pos.x,PLY.pos.z,PLY.pos.y),PLY.pos.z-f.x*1.4);bike.rotation.y=PLY.yaw;PLY.bikeHead=PLY.yaw;bike.visible=true;toast('Bike delivered. Press E to ride.');};
actions.KeyR=()=>{if(PLY.inside||PLY.bike)return;const f=camFwd();const a=PLY.pos.clone().addScaledVector(f,13);a.y=PLY.pos.y+17;PLY.swing={a,L:PLY.pos.distanceTo(a)};PLY.onG=false;rope.visible=true;GAME.sfx&&GAME.sfx('swing');};
actions.up_KeyR=()=>{if(PLY.swing){PLY.swing=null;rope.visible=false;PLY.vel.y+=2;}};
actions.KeyT=()=>{const f=camFwd();const m=new THREE.Mesh(ballG,ballM);m.castShadow=true;m.position.copy(PLY.pos).add(new THREE.Vector3(0,1.6,0)).addScaledVector(f,0.6);scene.add(m);
  balls.push({m,v:f.multiplyScalar(17).add(new THREE.Vector3(0,6.5,0)).add(PLY.vel.clone().multiplyScalar(0.5)),life:8});if(balls.length>8){const b=balls.shift();scene.remove(b.m);}GAME.sfx&&GAME.sfx('throw');};
actions.KeyG=()=>{PLY.emote=2.2;GAME.onEmote&&GAME.onEmote();GAME.sfx&&GAME.sfx('fight');};
actions.KeyV=()=>{PLY.fp=!PLY.fp;};
actions.KeyH=()=>{S.keys=!S.keys;$('keys').style.display=S.keys?'':'none';};
function useBike(){if(PLY.bike){PLY.bike=false;PLY.pos.x+=Math.cos(PLY.bikeHead)*0.9;PLY.pos.z-=Math.sin(PLY.bikeHead)*0.9;return true;}
  if(bike.visible&&bike.position.distanceTo(PLY.pos)<2.4&&!PLY.inside){PLY.bike=true;PLY.bikeSpd=0;PLY.bikeHead=bike.rotation.y;return true;}return false;}
GAME.useBike=useBike;GAME.bike=bike;

/* ---------- update ---------- */
const tmp=new THREE.Vector3();
function updatePlayer(dt,t){
  let f=0,s=0;if(!uiOpen){if(keys.has('KeyW')||keys.has('ArrowUp'))f+=1;if(keys.has('KeyS')||keys.has('ArrowDown'))f-=1;if(keys.has('KeyD')||keys.has('ArrowRight'))s+=1;if(keys.has('KeyA')||keys.has('ArrowLeft'))s-=1;if(joy.on){f-=joy.y;s+=joy.x;}}
  const mag=Math.min(1,Math.hypot(f,s));let run=keys.has('ShiftLeft')||keys.has('ShiftRight');PLY.stam=PLY.stam??1;if(run&&mag>0.1&&!PLY.bike){PLY.stam=Math.max(0,PLY.stam-dt*0.11);if(PLY.stam<=0.01){run=false;PLY.winded=1.5;}}else PLY.stam=Math.min(1,PLY.stam+dt*0.18);if(PLY.winded>0){PLY.winded-=dt;run=false;}
  const buzz=S.buzz;const tired=S.energy<5||S.hunger<3;
  const P=PLY;
  if(P.bike){P.bikeSpd=clamp(P.bikeSpd+(f>0?6*f:f<0?9*f:-1.5*Math.sign(P.bikeSpd))*dt,-2,run?13:10);if(Math.abs(P.bikeSpd)<0.05&&f===0)P.bikeSpd=0;
    P.bikeHead-=s*dt*1.9*clamp(Math.abs(P.bikeSpd)/4,0.25,1)+(buzz>2?Math.sin(t*1.3)*0.004*buzz:0);
    P.vel.x=-Math.sin(P.bikeHead)*-P.bikeSpd*-1;P.vel.x=Math.sin(P.bikeHead)*P.bikeSpd;P.vel.z=Math.cos(P.bikeHead)*P.bikeSpd;P.yaw=P.bikeHead;P.bikeDist+=Math.abs(P.bikeSpd)*dt;}
  else if(P.swing){P.vel.y-=22*dt;const fw=camFwd();P.vel.addScaledVector(fw,6*dt*mag*(f>=0?1:-1));}
  else{const fw=camFwd(),rt=new THREE.Vector3(Math.cos(cy),0,-Math.sin(cy));
    tmp.set(0,0,0).addScaledVector(fw,f).addScaledVector(rt,s);if(tmp.lengthSq()>0)tmp.normalize();
    if(buzz>1.5&&mag>0){const wob=Math.sin(t*1.6)*0.12*Math.min(buzz,6);tmp.applyAxisAngle(new THREE.Vector3(0,1,0),wob);}
    const sp=(run&&!tired?8.2:4.3)*(tired?0.65:1)*mag*(P.inside?0.75:1);
    const k=P.onG?Math.min(1,14*dt):Math.min(1,2.5*dt);P.vel.x=lerp(P.vel.x,tmp.x*sp,k);P.vel.z=lerp(P.vel.z,tmp.z*sp,k);
    if(mag>0.05)P.yaw=Math.atan2(tmp.x,tmp.z);}
  P.jumpBuf=Math.max(0,(P.jumpBuf||0)-dt);P.coyote=P.onG?0.12:Math.max(0,(P.coyote||0)-dt);tryJump();
  if(P.climbing){P.vel.y=4.6;}else if(!P.swing)P.vel.y-=22*dt;
  P.pos.addScaledVector(P.vel,dt);
  if(P.swing){const d=P.pos.clone().sub(P.swing.a);const L=d.length();if(L>P.swing.L){d.multiplyScalar(1/L);P.pos.copy(P.swing.a).addScaledVector(d,P.swing.L);const vr=P.vel.dot(d);if(vr>0)P.vel.addScaledVector(d,-vr);}
    const ra=rope.geometry.attributes.position;ra.setXYZ(0,P.swing.a.x,P.swing.a.y,P.swing.a.z);ra.setXYZ(1,P.pos.x,P.pos.y+1.5,P.pos.z);ra.needsUpdate=true;}
  if(P.inside&&GAME.roomCollide)GAME.roomCollide(P.pos);
  else{const hit=collide(P.pos,P.bike?0.5:0.35);
    if(hit&&!P.bike&&mag>0.3){const into=-(tmp.x*hit.nx+tmp.z*hit.nz);if(into>0.4){P.climb+=dt;if(P.climb>0.22)P.climbing=true;}else P.climb=0;
      if(P.climbing&&P.pos.y>=hit.h-0.05){P.pos.y=hit.h+0.02;P.pos.x-=hit.nx*0.7;P.pos.z-=hit.nz*0.7;P.climbing=false;P.vel.y=0;}}
    else{if(P.climbing&&!hit){P.climbing=false;}P.climb=0;}
    if(hit&&P.bike&&Math.abs(P.bikeSpd)>6){P.bikeSpd*=-0.3;toast('Ouch.');}}
  if(P.climbing&&mag<0.3)P.climbing=false;
  const g=P.inside?0:groundAt(P.pos.x,P.pos.z,P.pos.y);
  if(P.pos.y<=g){P.pos.y=g;if(P.vel.y<-6)P.squash=Math.min(0.25,-P.vel.y*0.012);if(P.vel.y<-14&&!P.inside)GAME.toast&&toast('Oof. Hard landing.');P.vel.y=0;P.onG=true;if(P.swing){P.swing=null;rope.visible=false;}}else if(P.pos.y>g+0.05)P.onG=false;
  // character pose
  const hs=Math.hypot(P.vel.x,P.vel.z);P.ph+=dt*(P.bike?Math.abs(P.bikeSpd)*1.4:hs*2.4);
  pc.g.position.copy(P.pos);pc.g.rotation.y=lerp_ang(pc.g.rotation.y,P.yaw,Math.min(1,12*dt));pc.g.rotation.z=buzz>2?Math.sin(t*1.4)*0.03*Math.min(buzz,6):0;
  if(P.bike){bike.position.copy(P.pos);bike.rotation.y=P.bikeHead;pc.g.position.y+=0.15;pc.lLeg.rotation.x=-1.1+Math.sin(P.ph)*0.5;pc.rLeg.rotation.x=-1.1-Math.sin(P.ph)*0.5;pc.lArm.rotation.x=pc.rArm.rotation.x=-1.1;}
  else if(P.climbing){const c=Math.sin(t*9)*0.6;pc.lArm.rotation.x=-2.6+c;pc.rArm.rotation.x=-2.6-c;pc.lLeg.rotation.x=c*0.6;pc.rLeg.rotation.x=-c*0.6;}
  else if(!P.onG){pc.lArm.rotation.x=pc.rArm.rotation.x=P.swing?-2.9:-0.6;pc.lLeg.rotation.x=0.4;pc.rLeg.rotation.x=-0.3;}
  else animChar(pc,P.ph,Math.min(1,hs/4),dt);
  if(P.emote>0){P.emote-=dt;pc.rArm.rotation.x=-2.9;pc.rArm.rotation.z=0.15;}else pc.rArm.rotation.z=0;
  pc.g.visible=!P.fp;P.squash=Math.max(0,(P.squash||0)-dt*1.2);pc.g.scale.set(1+P.squash*0.5,1-P.squash,1+P.squash*0.5);if(P.bike)bike.rotation.z=clamp(-s*P.bikeSpd*0.025,-0.35,0.35);else bike.rotation.z=0;
  // energy cost
  return{hs,run,mag};}
function lerp_ang(a,b,t){let d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+d*t;}
function updateBalls(dt){for(let i=balls.length-1;i>=0;i--){const b=balls[i];b.life-=dt;b.v.y-=22*dt;b.m.position.addScaledVector(b.v,dt);b.m.lookAt(b.m.position.clone().add(b.v));
  const g=PLY.inside?0:groundAt(b.m.position.x,b.m.position.z,b.m.position.y);if(b.m.position.y<g+0.15){b.m.position.y=g+0.15;b.v.y*=-0.45;b.v.x*=0.7;b.v.z*=0.7;}
  if(!PLY.inside){const h=collide(b.m.position,0.15);if(h){b.v.x*=-0.4;b.v.z*=-0.4;}}if(b.life<=0){scene.remove(b.m);balls.splice(i,1);}}}

/* ---------- camera ---------- */
const camPos=new THREE.Vector3();let camInit=false;
function updateCamera(dt,t){const P=PLY;const tgt=P.pos.clone().add(new THREE.Vector3(0,P.bike?1.7:1.55,0));
  const b=S.buzz;const sway=b>1?Math.min(b,7):0;
  if(P.fp){camera.position.copy(P.pos).add(new THREE.Vector3(0,1.72,0));const look=new THREE.Vector3(-Math.sin(cy)*Math.cos(cp-0.32),Math.sin(-(cp-0.32)),-Math.cos(cy)*Math.cos(cp-0.32));camera.lookAt(camera.position.clone().add(look));}
  else{let d=P.inside?Math.min(cd,3.4):cd;const pc_=P.inside?Math.min(cp,0.22):cp;if(P.inside){tgt.x+=-Math.sin(cy)*1.2;tgt.z+=-Math.cos(cy)*1.2;tgt.y=1.45;}const want=new THREE.Vector3(Math.sin(cy)*Math.cos(pc_)*d,Math.sin(pc_)*d,Math.cos(cy)*Math.cos(pc_)*d).add(tgt);
    if(P.inside&&GAME.roomClampCam)GAME.roomClampCam(want);else{const dir=want.clone().sub(tgt);const len=dir.length();dir.multiplyScalar(1/len);let ok=len;const q=new THREE.Vector3();for(let s=0.6;s<len;s+=0.4){q.copy(tgt).addScaledVector(dir,s);let blocked=false;for(const i of nearBld(q.x,q.z)){const b=bld[i];if(q.y<b.h&&q.x>=b.bb[0]&&q.x<=b.bb[2]&&q.z>=b.bb[1]&&q.z<=b.bb[3]&&pip(q.x,q.z,b.p)){blocked=true;break;}}if(blocked){ok=Math.max(0.8,s-0.4);break;}}if(ok<len)want.copy(tgt).addScaledVector(dir,ok);}if(want.y<0.4)want.y=0.4;
    if(!camInit){camPos.copy(want);camInit=true;}const closer=camPos.distanceTo(tgt)>want.distanceTo(tgt)+0.3;camPos.lerp(want,closer?1:Math.min(1,10*dt));camera.position.copy(camPos);camera.lookAt(tgt);}
  if(sway){camera.rotation.z+=Math.sin(t*0.9)*0.012*sway;camera.position.y+=Math.sin(t*1.3)*0.04*sway;}}

/* ---------- time & weather ---------- */
let speed=1,wxT=0,curWx=null,flash=0;
GAME.speedNow=()=>speed;GAME.setSpeed=v=>{speed=v;$('bSpeed').textContent=v+'×';};
actions.KeyF=()=>{GAME.setSpeed(speed===1?10:1);toast(speed===1?'Normal speed':'Fast-forward 10×');};
actions.KeyN=()=>{advance(60);toast('+1 hour');};
function advance(m){S.gt+=m;S.hunger=clamp(S.hunger-m*0.06,0,100);S.energy=clamp(S.energy-m*0.04,0,100);S.buzz=Math.max(0,S.buzz-m*0.012);}
GAME.advance=advance;
const DAYS=['SUN','MON','TUE','WED','THU','FRI','SAT'];
const minOfDay=()=>((S.gt%1440)+1440)%1440;GAME.minOfDay=minOfDay;GAME.hour=()=>minOfDay()/60;
function fmtTime(m){m=((m%1440)+1440)%1440;let h=Math.floor(m/60),mi=Math.floor(m%60);const ap=h<12?'AM':'PM';h=h%12||12;return h+':'+String(mi).padStart(2,'0')+' '+ap;}
GAME.fmtTime=fmtTime;
const skyDay=new THREE.Color(0x8fc6ee),skyOver=new THREE.Color(0xaeb8c2),skyDusk=new THREE.Color(0xf0a070),skyNight=new THREE.Color(0x0a1428),skyC=new THREE.Color();
function applyWeather(dt){const m=minOfDay();const [rise,set]=sunTimes(S.gt);const w=weatherAt(S.gt);curWx=w;GAME.wx=w;
  const th=(m-rise)/(set-rise);const day=th>=0&&th<=1?Math.sin(th*Math.PI):0;const tw=clamp(1-Math.min(Math.abs(m-rise),Math.abs(m-set))/50,0,1);
  const night=clamp(1-day*3-(th>-0.08&&th<1.08?0.4:0),0,1);
  const cl=w.cloud/100,wet=w.rain>0.05,fog=w.code===45||w.code===48;
  skyC.copy(skyDay).lerp(skyOver,cl*0.85).lerp(skyDusk,tw*0.55*(1-cl*0.6)).lerp(skyNight,night);
  if(PLY.inside){renderer.setClearColor(0x000000);}else renderer.setClearColor(skyC);
  scene.fog.color.copy(skyC);scene.fog.far=PLY.inside?400:(fog?260:wet?650:lerp(1600,900,cl));scene.fog.near=fog?20:wet?60:240;
  const a=clamp(th,0,1)*Math.PI;const dir=new THREE.Vector3(Math.cos(a),Math.max(0.08,Math.sin(a)*0.62),0.55).normalize();
  sun.position.copy(PLY.pos).addScaledVector(dir,220);sun.target.position.copy(PLY.pos);
  sun.intensity=PLY.inside?0:clamp(day*1.7,0,1)*(1-cl*0.7)*(wet?0.6:1)*0.95;sun.color.setHSL(0.09,0.6,0.55+0.4*Math.min(1,day*2));
  hemi.intensity=PLY.inside?0.55:0.14+0.52*Math.min(1,day*2.2)*(1-cl*0.25);amb.intensity=PLY.inside?0.25:0.1+0.06*night;
  if(W.bMat)W.bMat.emissiveIntensity=night*0.95;
  cloudMat.opacity=clamp(cl*0.95,0,0.95);clouds.visible=cl>0.04&&!PLY.inside;cloudMat.color.setScalar(wet?0.62:(night>0.5?0.3:0.97));
  rain.visible=wet&&!PLY.inside;rain.material.size=w.rain>1?0.12:0.08;
  if(w.code>=95&&Math.random()<dt*0.08)flash=0.25;
  const temp=Math.round(w.T);$('wxl').textContent=temp+'°F · '+(WCODE[w.code]||'—')+' · wind '+w.wind+' mph · '+(w.live?'Live LA forecast':'Typical December weather');
  return{day,night,wet};}
function updateRain(dt){if(!rain.visible)return;const c=camera.position;const r=curWx&&curWx.rain>1?32:24;
  for(let i=0;i<RAIN_N;i++){let y=rp[i*3+1]-r*dt;if(y<0)y+=40;rp[i*3+1]=y;}rain.position.set(c.x,c.y-20,c.z);rain.geometry.attributes.position.needsUpdate=true;}

/* ---------- HUD ---------- */
let locT=0;
function nearestRoad(x,z){let best=1e9,n='';for(const r of roadPolys){if(!r.n)continue;const p=r.p;for(let i=0;i<p.length-1;i++){const a=p[i],c=p[i+1];const dx=c[0]-a[0],dz=c[1]-a[1],L2=dx*dx+dz*dz||1e-9;const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/L2,0,1);const d=(x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2;if(d<best){best=d;n=r.n;}}}return best<2500?n:'';}
function areaName(x,z){const C=WD.campus.map(c=>c);if(GAME.campusPolys[2]&&pip(x,z,GAME.campusPolys[2]))return'USC VILLAGE';if(GAME.campusPolys.slice(0,2).some(p=>pip(x,z,p)))return'UNIVERSITY PARK CAMPUS';if(z>235)return'EXPOSITION PARK';if(z<-1250)return'WEST ADAMS';return'UNIVERSITY PARK · LA';}
GAME.campusPolys=WD.campus.map(c=>W.unflat(c));
function updateHUD(dt){$('clock').textContent=fmtTime(S.gt);$('day').textContent=DAYS[new Date(S.gt*60000).getUTCDay()];
  $('money').textContent='$'+Math.floor(S.money);$('bh').style.width=S.hunger+'%';$('be').style.width=S.energy+'%';$('bz').style.width=Math.min(100,S.buzz/7*100)+'%';$('spirit').textContent=Math.floor(S.spirit);
  locT-=dt;if(locT<=0){locT=0.5;if(PLY.inside&&GAME.roomName){$('locname').textContent=GAME.roomName();$('area').textContent='INSIDE';}
    else{let best=70,n='';for(const p of WD.P){const d=Math.hypot(p.x-PLY.pos.x,p.z-PLY.pos.z);if(d<best){best=d;n=p.n;}}$('locname').textContent=n||nearestRoad(PLY.pos.x,PLY.pos.z)||'University Park';$('area').textContent=areaName(PLY.pos.x,PLY.pos.z);}}}

/* ---------- interaction prompt ---------- */
const hotspots=[];GAME.hotspots=hotspots;
function addPlaceHotspots(){for(const mk of markers){hotspots.push({out:true,x:mk.p.x,z:mk.p.z,r:3.2,label:()=>GAME.placeVerb?GAME.placeVerb(mk.p):mk.p.n,fn:()=>GAME.placeAct?GAME.placeAct(mk.p):toast(mk.p.n+' — '+mk.p.d)});}}
let curHot=null;
function findHot(){let best=null,bd=1e9;for(const h of hotspots){if(!!h.room!==!!PLY.inside||(h.room&&h.room!==PLY.inside))continue;const p=h.pos?h.pos():[h.x,h.z];const d=Math.hypot(p[0]-PLY.pos.x,p[1]-PLY.pos.z);if(d<(h.r||2)&&d<bd&&Math.abs(PLY.pos.y-(h.y||0))<3){bd=d;best=h;}}
  if(!best&&!PLY.inside&&bike.visible&&bike.position.distanceTo(PLY.pos)<2.4)best={label:()=>PLY.bike?'Get off bike':'Ride bike',fn:useBike};
  if(PLY.bike&&!best)best={label:()=>'Get off bike',fn:useBike};
  if(!best&&GAME.npcNear){const n=GAME.npcNear();if(n)best=n;}
  return best;}
actions.KeyE=()=>{if(curHot)curHot.fn();};
$('prompt').addEventListener('click',()=>{if(curHot&&!uiOpen)curHot.fn();});
function updatePrompt(){curHot=uiOpen?null:findHot();const el=$('prompt');if(curHot){const t='<kbd>E</kbd>'+esc(curHot.label());if(el.innerHTML!==t)el.innerHTML=t;el.style.display='block';}else el.style.display='none';}

/* ---------- markers / labels animation ---------- */
function updateMarkers(t){for(const m of markers){m.r.rotation.y=t*0.8;m.r.position.y=Math.sin(t*2+m.p.x)*0.08;const d=Math.hypot(m.p.x-camera.position.x,m.p.z-camera.position.z);m.b.visible=d<600;}
  for(const l of labels){const d=l.s.position.distanceTo(camera.position);l.s.visible=d<l.max&&!PLY.inside==!l.room;}
  if(W.lm)W.lm.cauldronFire.scale.y=1+Math.sin(t*9)*0.12;}

/* ---------- main loop ---------- */
let started=false,last=performance.now(),saveT=0;
const hooks=[];GAME.hooks=hooks;GAME.readyQ=[];
GAME.render=()=>renderer.render(scene,camera);
function frame(now){requestAnimationFrame(frame);const dt=Math.min(0.05,(now-last)/1000);last=now;const t=now/1000;
  if(!started){return;}
  if(!uiOpen||GAME.timeRunsInUI){const dm=dt*speed;advance(dm);}
  const mv=updatePlayer(uiOpen?0:dt,t);if(mv.run&&mv.mag>0)S.energy=Math.max(0,S.energy-dt*0.15);
  updateBalls(dt);updateCamera(dt,t);wxT-=dt;if(wxT<=0){wxT=0.25;applyWeather(0.25);}updateRain(dt);
  if(flash>0){flash-=dt;renderer.setClearColor(0xffffff);hemi.intensity=1.4;}
  updateMarkers(t);updateHUD(dt);updatePrompt();for(const h of hooks)h(dt,t);
  saveT-=dt;if(saveT<=0){saveT=8;S.pos=[PLY.pos.x,PLY.pos.y,PLY.pos.z];save();}
  if(GAME.post)GAME.post(dt,t);else renderer.render(scene,camera);}
requestAnimationFrame(frame);
GAME.start=()=>{started=true;$('title').style.display='none';if(S.pos&&!S.inside){PLY.pos.set(S.pos[0],0,S.pos[2]);PLY.pos.y=groundAt(PLY.pos.x,PLY.pos.z,S.pos[1]+0.1);}applyWeather(0);};
GAME.isStarted=()=>started;

/* ---------- boot ---------- */
(function boot(){const steps=W.build();let i=0;const n=steps.length;
  const next=()=>{if(i>=n){addPlaceHotspots();for(const f of GAME.readyQ){try{f();}catch(e){console.error(e);}}setLoad(1,'Campus ready. Fight On.');GAME.ready=true;$('play').disabled=false;$('tcust').disabled=false;GAME.onReady&&GAME.onReady();return;}
    setLoad(i/n,steps[i][0]);setTimeout(()=>{try{steps[i][1]();}catch(e){console.error(e);}i++;next();},30);};next();})();
$('play').addEventListener('click',()=>{GAME.audioInit&&GAME.audioInit();GAME.start();});
$('bSpeed').addEventListener('click',()=>actions.KeyF());
$('keys').style.display=S.keys?'':'none';
}
