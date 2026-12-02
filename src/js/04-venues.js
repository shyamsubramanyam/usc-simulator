{
'use strict';
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,camera,renderer,clamp,lerp,textTex,WD}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL,money=G.money;
const L=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:c},o));
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;}
const planks=(base,rep)=>canvasTex(256,256,(g)=>{for(let i=0;i<8;i++){g.fillStyle=`hsl(${base[0]},${base[1]}%,${base[2]+((i*37)%9)-4}%)`;g.fillRect(0,i*32,256,32);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,i*32,256,2);g.fillRect(((i*97)%256),i*32,2,32);}},rep);
const tiles=(a,b,rep)=>canvasTex(128,128,(g)=>{g.fillStyle=a;g.fillRect(0,0,128,128);g.fillStyle=b;g.fillRect(0,0,64,64);g.fillRect(64,64,64,64);},rep);
const brickT=(c1,rep)=>canvasTex(256,256,(g)=>{g.fillStyle='#d8cfc0';g.fillRect(0,0,256,256);for(let y=0;y<16;y++)for(let x=-1;x<9;x++){g.fillStyle=`hsl(${8+((x*7+y*3)%6)},${45+((x+y)%3)*5}%,${30+((x*5+y*11)%8)}%)`;g.fillRect(x*32+(y%2?16:0)+1,y*16+1,30,14);}},rep);

/* ---------- speech bubbles ---------- */
function bubble(obj,text,sec=3.5,h=2.25){if(obj.bub){obj.g.remove(obj.bub);obj.bub.material.map.dispose();}
  const t=textTex([text.length>34?text.slice(0,32)+'…':text],{w:640,h:96,size:36,bg:'rgba(255,255,255,.95)',fg:'#1a0a0a',font:'Inter',weight:'700'});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,sizeAttenuation:false,depthTest:false,transparent:true}));s.scale.set(0.28,0.042,1);s.position.set(0,h,0);s.renderOrder=9;obj.g.add(s);obj.bub=s;obj.bubT=sec;}
function tickBubble(o,dt){if(o.bub&&(o.bubT-=dt)<=0){o.g.remove(o.bub);o.bub=null;}}
G.bubble=bubble;

/* ---------- rooms ---------- */
const rooms={};let RI=0;
function room(id,name,Wd,D,H,mats){const ox=7000+RI*90;RI++;const g=new THREE.Group();g.position.set(ox,0,0);scene.add(g);
  const r={id,name,ox,W:Wd,D,H,g,blocks:[],upd:[],npcs:[],out:null};
  const b=(w,h,d,m,x,y,z,solid)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;g.add(o);if(solid)r.blocks.push([ox+x-w/2,z-d/2,ox+x+w/2,z+d/2]);return o;};
  r.b=b;
  b(Wd,0.2,D,mats.floor,0,-0.1,0);b(Wd,0.2,D,mats.ceil||L(0x2a2a2a),0,H+0.1,0);
  b(Wd,H,0.3,mats.wall,0,H/2,-D/2-0.15);b(Wd,H,0.3,mats.wall,0,H/2,D/2+0.15);b(0.3,H,D,mats.wall,-Wd/2-0.15,H/2,0);b(0.3,H,D,mats.wall,Wd/2+0.15,H/2,0);
  if(mats.trim){b(Wd,0.9,0.05,mats.trim,0,0.45,-D/2+0.02);b(0.05,0.9,D,mats.trim,-Wd/2+0.02,0.45,0);b(0.05,0.9,D,mats.trim,Wd/2-0.02,0.45,0);}
  b(1.6,2.5,0.1,L(0x3a2418),0,1.25,D/2-0.04);const ex=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.3),new THREE.MeshBasicMaterial({map:textTex(['EXIT'],{w:256,h:86,size:60,bg:'#b00000',fg:'#fff'})}));ex.position.set(0,2.8,D/2-0.1);ex.rotation.y=Math.PI;g.add(ex);
  G.hotspots.push({room:id,x:ox,z:D/2-0.9,r:1.6,label:()=>'Exit to campus',fn:()=>exitRoom()});
  r.light=(c,i,x,y,z,dist=22)=>{const l=new THREE.PointLight(c,i,dist,1.6);l.position.set(x,y,z);g.add(l);return l;};
  r.hot=(x,z,rr,label,fn,pos)=>G.hotspots.push({room:id,x:ox+x,z,r:rr,label,fn,pos});
  r.plane=(w,h,tex,x,y,z,ry=0,basic=true)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),basic?new THREE.MeshBasicMaterial({map:tex,transparent:true}):L(0xffffff,{map:tex}));m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m;};
  r.npc=(o,x,z,yaw,pose)=>{const c=G.makeChar(o);c.g.position.set(x,0,z);c.g.rotation.y=yaw;g.add(c.g);const n={c,g:c.g,pose,ph:Math.random()*6,x,z,yaw};if(pose==='sit'){c.lLeg.rotation.x=c.rLeg.rotation.x=-1.45;c.g.position.y=-0.12;}r.npcs.push(n);return n;};
  r.label=(text,x,y,z)=>{const s=W.label(text,ox+x,y,z,{max:30,k:0.8});s.userData.room=id;W.labels[W.labels.length-1].room=id;return s;};
  rooms[id]=r;return r;}
G.rooms=rooms;G.room=room;
G.roomCollide=p=>{const r=rooms[P.inside];if(!r)return;const rr=0.35;p.x=clamp(p.x,r.ox-r.W/2+rr,r.ox+r.W/2-rr);p.z=clamp(p.z,-r.D/2+rr,r.D/2-rr);
  for(const b of r.blocks){if(p.x>b[0]-rr&&p.x<b[2]+rr&&p.z>b[1]-rr&&p.z<b[3]+rr){const dl=p.x-(b[0]-rr),dr=b[2]+rr-p.x,du=p.z-(b[1]-rr),dd=b[3]+rr-p.z;const m=Math.min(dl,dr,du,dd);if(m===dl)p.x=b[0]-rr;else if(m===dr)p.x=b[2]+rr;else if(m===du)p.z=b[1]-rr;else p.z=b[3]+rr;}}};
G.roomClampCam=w=>{const r=rooms[P.inside];if(!r)return;w.x=clamp(w.x,r.ox-r.W/2+0.3,r.ox+r.W/2-0.3);w.z=clamp(w.z,-r.D/2+0.3,r.D/2-0.3);w.y=clamp(w.y,0.5,r.H-0.3);};
G.roomName=()=>rooms[P.inside]?rooms[P.inside].name:'';
G.roomOut=()=>{const r=rooms[P.inside];return r&&r.out?r.out:{x:P.pos.x,z:P.pos.z};};
function enter(id){const r=rooms[id];const p=P;const outP={x:p.pos.x,z:p.pos.z};G.fade(()=>{if(p.bike)p.bike=false;p.swing=null;p.climbing=false;r.out=outP;p.inside=id;p.pos.set(r.ox,0,r.D/2-2.6);p.vel.set(0,0,0);p.yaw=Math.PI;G.cam.cy=0;r.onEnter&&r.onEnter();toast(r.name);});}
function exitRoom(silent){const r=rooms[P.inside];if(!r)return;const go=()=>{P.inside=null;P.queue=null;const o=r.out||{x:0,z:5};P.pos.set(o.x,0,o.z);P.pos.y=G.groundAt(o.x,o.z,1);P.vel.set(0,0,0);r.onExit&&r.onExit();};if(silent)go();else G.fade(go);}
G.enter=enter;G.exitRoom=exitRoom;
G.hooks.push((dt,t)=>{const r=rooms[P.inside];if(!r)return;for(const n of r.npcs){tickBubble(n,dt);if(n.pose==='dance'){n.ph+=dt*4;n.g.position.y=Math.abs(Math.sin(n.ph))*0.18;n.c.lArm.rotation.x=-2.2+Math.sin(n.ph)*0.5;n.c.rArm.rotation.x=-2.2-Math.sin(n.ph*1.1)*0.5;n.g.rotation.y=n.yaw+Math.sin(n.ph*0.5)*0.5;}
  else if(n.pose==='stand'){n.ph+=dt;n.c.head.rotation.y=Math.sin(n.ph*0.4)*0.3;}
  if(S.stinky&&Math.hypot(n.g.position.x+r.ox-P.pos.x,n.g.position.z-P.pos.z)<4&&n.pose!=='sit'){n.c.lArm.rotation.x=-1.6;n.c.rArm.rotation.x=-2.6;}}
  for(const f of r.upd)f(dt,t);});

/* ===================== ROCK & REILLY'S ===================== */
const rk=room('rocks',"Rock & Reilly's",18,14,4.4,{floor:L(0xffffff,{map:planks([22,40,18],[6,5])}),wall:L(0xffffff,{map:brickT(0,[6,2])}),trim:L(0x3a2216),ceil:L(0x1d1410)});
{const r=rk,dark=L(0x3a2216),wood=L(0x5a3420),gold=L(0xd4a640,{emissive:0x332200}),blk=L(0x111111);
  r.b(10,1.1,0.9,wood,-1,0.55,-4.2,true);r.b(10.3,0.08,1.1,dark,-1,1.14,-4.2);r.b(10,2.6,0.5,dark,-1,1.3,-6.7,true);
  for(let i=0;i<3;i++)r.b(9.6,0.05,0.4,wood,-1,1.0+i*0.65,-6.4);
  const bc=[0x2f6b3a,0x8a5a1e,0xd9d2b0,0x5e1f1f,0x3d5a7a,0xc49b2c];for(let s=0;s<3;s++)for(let i=0;i<22;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.06,0.3,6),L(bc[(i+s)%6],{emissive:bc[(i+s)%6],emissiveIntensity:0.18}));m.position.set(-5.5+i*0.42,1.2+s*0.65,-6.4);r.g.add(m);}
  for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,0.4,6),gold);m.position.set(-3.5+i*0.5,1.38,-4.45);r.g.add(m);}
  for(let i=0;i<8;i++){const st=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.18,0.75,10),dark);st.position.set(-5.5+i*1.2,0.38,-3.35);r.g.add(st);}
  const tvTex=canvasTex(512,288,(g)=>{g.fillStyle='#2f7a31';g.fillRect(0,0,512,288);g.strokeStyle='#fff';g.lineWidth=3;for(let i=1;i<10;i++){g.beginPath();g.moveTo(i*51,40);g.lineTo(i*51,288);g.stroke();}g.fillStyle='#000a';g.fillRect(0,0,512,40);g.fillStyle='#ffcc00';g.font='700 26px Oswald';g.fillText('USC 28   UCLA 21   4TH 2:41',14,29);g.fillStyle='#990000';g.fillRect(250,150,10,18);g.fillStyle='#2d68c4';g.fillRect(290,140,10,18);});
  [-5,-1,3].forEach(x=>{r.b(2.2,1.3,0.1,blk,x,3.3,-6.85);r.plane(2.05,1.15,tvTex,x,3.3,-6.79);});
  const db=canvasTex(256,256,(g)=>{const cx=128;g.fillStyle='#111';g.beginPath();g.arc(cx,cx,126,0,7);g.fill();for(let i=0;i<20;i++){g.fillStyle=i%2?'#e8dcc0':'#1a1a1a';g.beginPath();g.moveTo(cx,cx);g.arc(cx,cx,100,(i-0.5)/20*Math.PI*2-Math.PI/2,(i+0.5)/20*Math.PI*2-Math.PI/2);g.fill();}
    g.lineWidth=7;[[100,'#2a8a3a'],[62,'#b31b1b']].forEach(([rr,c])=>{for(let i=0;i<20;i++){g.strokeStyle=i%2?c:(c==='#2a8a3a'?'#b31b1b':'#2a8a3a');g.beginPath();g.arc(cx,cx,rr-3,(i-0.5)/20*Math.PI*2-Math.PI/2,(i+0.5)/20*Math.PI*2-Math.PI/2);g.stroke();}});g.fillStyle='#2a8a3a';g.beginPath();g.arc(cx,cx,10,0,7);g.fill();g.fillStyle='#b31b1b';g.beginPath();g.arc(cx,cx,5,0,7);g.fill();});
  r.plane(0.9,0.9,db,-8.85,1.73,1,Math.PI/2);
  [[2,2],[5,3.5],[-2,3.5],[5,-0.5]].forEach(([x,z])=>{r.b(0.12,0.75,0.12,dark,x,0.375,z);const tp=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.6,0.06,16),wood);tp.position.set(x,0.76,z);r.g.add(tp);r.blocks.push([r.ox+x-0.55,z-0.55,r.ox+x+0.55,z+0.55]);});
  const neon=textTex(['FIGHT ON'],{w:512,h:128,size:80,fg:'#ffcc00',stroke:'#ff3b3b',sw:6});r.plane(2.6,0.65,neon,8.85,3,-2,-Math.PI/2);
  const sign=textTex(["Rock & Reilly's"],{w:768,h:128,size:72,fg:'#f4e6c0',font:'Georgia,serif',weight:'700'});r.plane(4,0.66,sign,-1,3.95,-6.4);
  const shoe=textTex(['21+ · ID REQUIRED'],{w:512,h:96,size:44,fg:'#fff',bg:'#7a0000'});r.plane(1.6,0.3,shoe,0,2.2,6.84,Math.PI);
  r.light(0xffc27a,1.3,-3,3.6,-2);r.light(0xffb060,1.1,4,3.6,2);r.light(0xffd9a0,0.8,-4,3.6,4);
  const bt=r.npc({shirtC:'#1a1a1a',pantsC:'#202020',skin:2,hair:1,hs:0,hat:0,build:1},-1,-5.4,0,'stand');r.bartender=bt;
  const pat=[[-5.2,0],[-3.9,4],[2.1,2],[3.4,5]];pat.forEach(([x,s],i)=>r.npc({skin:(i*2)%5,hair:i%6,hs:i%4,shirt:(i+2)%6,pants:i%5,hat:i===2?1:0,build:i%3},x,-3.35,Math.PI,'sit'));
  r.npc({skin:3,hair:0,shirt:5,pants:0,hat:0},5.6,4.2,-2.4,'stand');r.npc({skin:0,hair:3,hs:1,shirt:1,pants:2,hat:0},4.4,4.3,2.2,'stand');
  // Auggie Rose
  const aug=r.npc({skin:0,hair:2,hs:0,shirt:1,pants:1,hat:3,build:2},0,-2,0,'auggie');aug.drunk=4.2;aug.wp=[[0,-2.5],[-2.2,-1.2],[1.8,0.4],[-4,1.6],[3.6,-1.4],[0.6,2.6]];aug.wi=0;aug.wait=0;aug.hicT=4;aug.lineT=9;
  const nm=W.label('Auggie Rose',0,2.6,0,{max:30,k:0.75,fg:'#ffcc00'});W.scene.remove(nm);aug.g.add(nm);nm.position.set(0,2.55,0);W.labels[W.labels.length-1].room='rocks';
  r.aug=aug;
  r.upd.push((dt,t)=>{const a=aug,c=a.c;if(a.gone){a.g.visible=false;return;}a.g.visible=true;const px=P.pos.x-r.ox,pz=P.pos.z;const dP=Math.hypot(px-a.g.position.x,pz-a.g.position.z);
    if(a.fallen>0){a.fallen-=dt;a.g.rotation.z=lerp(a.g.rotation.z,1.45,dt*6);a.g.position.y=0.25;if(a.fallen<=0){a.g.rotation.z=0;a.g.position.y=0;bubble(a,"I meant to do that.");}return;}
    if(dP<2.6){a.g.rotation.y=Math.atan2(px-a.g.position.x,pz-a.g.position.z);a.c.lLeg.rotation.x=a.c.rLeg.rotation.x=0;}
    else if(a.wait>0)a.wait-=dt;else{const w=a.wp[a.wi];const dx=w[0]-a.g.position.x,dz=w[1]-a.g.position.z,d=Math.hypot(dx,dz);if(d<0.3){a.wi=(a.wi+1+rnd(2))%a.wp.length;a.wait=1.5+Math.random()*3;}else{const sp=0.75;const ang=Math.atan2(dx,dz)+Math.sin(t*1.7)*0.6*(a.drunk/5);a.g.position.x+=Math.sin(ang)*sp*dt;a.g.position.z+=Math.cos(ang)*sp*dt;a.g.rotation.y=ang;a.ph+=dt*5;G.animChar(c,a.ph,0.6);}}
    a.g.rotation.z=Math.sin(t*1.3)*0.06*a.drunk/4;c.head.rotation.z=Math.sin(t*0.9)*0.15;c.rArm.rotation.x=-1.3+Math.sin(t*2)*0.1;
    a.hicT-=dt;if(a.hicT<=0){a.hicT=5+Math.random()*6;if(!a.bub){bubble(a,'*hic*',1.2);if(dP<8)G.sfx('hic');}}
    a.lineT-=dt;if(a.lineT<=0){a.lineT=10+Math.random()*8;if(dP<9&&!a.bub)bubble(a,pick(AUG_AMB),4);}});
  r.hot(-1,-3.2,1.6,()=>'Order at the bar',()=>rocksBar());
  G.hotspots.push({room:'rocks',r:2.1,pos:()=>aug.gone?[1e6,1e6]:[r.ox+aug.g.position.x,aug.g.position.z],label:()=>'Talk to Auggie Rose',fn:()=>G.augTalk?G.augTalk(auggie):auggie()});
  r.hot(-7.6,1,1.8,()=>'Play darts',()=>dartsMenu());
  r.onEnter=()=>{if(G.hour()>=21||G.hour()<2)toast("Rock's is packed tonight.");};
  r.upd.push(()=>{const h=G.hour();if(h>=2&&h<11&&P.inside==='rocks'){toast("Last call was a while ago. Rock's is closed.");exitRoom();}});}
const AUG_AMB=["BRO. I love this school.","Fight On, man. Fight. On.","Who moved the floor?","Is it Thursday? It feels Thursday.","Conquest! Somebody play Conquest!","I'm hydrating. This is beer-flavored water.","Where's my phone? It's in my hand. Cool.","Traveler would never leave me like this."];
const AUG=["Bro. BRO. I love this school so much. *hic*","I told my TA the Coliseum is basically my office.","Tommy Trojan's sword is real shiny. That's the whole fact. That's it.","I've been here since happy hour. Which happy hour? …Yes.","Don't tell anyone but I cried during Conquest. Twice. Today.","I'm not drunk, I'm cardinal-and-gold-ed.","I'm rushing again. Senior year. It's a statement.","You ever think about how Leavey is open 24 hours but I'm not?","I'm going to class tomorrow. Write that down. Somebody write that down.","Auggie Rose. Like the flower. But louder.","Hold on. The room's doing a thing.","If UCLA's so good why is their mascot a bear that's also… a smaller bear? *hic*","I tried to Venmo the bartender a hug. It didn't go through."];
function idCard(){const C=S.char;const now=new Date(S.gt*60000);const dob=new Date(Date.UTC(now.getUTCFullYear()-C.age,(now.getUTCMonth()+5)%12,12));
  return`<div class="idcard"><div class="ph">${esc((C.name||'T')[0].toUpperCase())}</div><div><b>STATE OF CALIFORNIA · DRIVER LICENSE</b><div style="font:700 18px Oswald">${esc(C.name.toUpperCase())}</div><div>DOB ${String(dob.getUTCMonth()+1).padStart(2,'0')}/12/${dob.getUTCFullYear()} · AGE ${C.age}</div><div style="font-size:12px">${C.age>=21?'':'UNDER 21 UNTIL '+(dob.getUTCFullYear()+21)}</div></div></div>`;}
G.idCard=idCard;
function rocksBar(){const r=rk;if(S.stinky){bubble(r.bartender,'Buddy. Shower. Then come back.');toast("The bartender won't serve you. You smell like a porta-potty.");return;}
  const of=S.char.age>=21;const cut=S.buzz>=5;
  const items=[['Draft lager',7,'beer',1],['Modelo',8,'beer',1],['Local IPA',9,'beer',1.2],['Guinness',10,'beer',1],['Shot of Irish whiskey',9,'beer',1.3],['Soda',4,'soft',0],['Water',0,'water',0],['Fries',8,'food',25],['Wings (10)',15,'food',45]];
  dlg("Rock & Reilly's",'The bar · tax & tip included',(S.carded?'':'<p>Bartender: "ID, please."</p>'+idCard())+(cut&&of?'<p><b>Bartender:</b> "Water only for you, my friend. You\'re done for tonight."</p>':''),items.map(it=>({t:it[0],pr:it[1]?money(it[1]):'Free',dis:it[2]==='beer'&&(!of||cut),fn:()=>{if(it[1]&&!G.pay(it[1],it[0]))return;S.carded=true;
    if(it[2]==='beer'){G.drink(it[3],it[0]);G.sfx('pour');G.complete('rocks');bubble(r.bartender,pick(['Sláinte.','Fight On.','There you go.','Enjoy, Trojan.']));}
    else if(it[2]==='food'){S.hunger=Math.min(100,S.hunger+it[3]);G.advance(15);toast('Good bar food.');}
    else{S.buzz=Math.max(0,S.buzz-(it[2]==='water'?0.4:0.1));G.complete('rocks');toast(it[2]==='water'?'Hydration. Responsible king.':'Soda. Classic.');}}})).concat([{t:'Leave the bar',alt:true}]));
  if(!of&&!S.carded){toast("You're under 21. Soda, water and food only.");}}
function auggie(){const a=rk.aug;G.complete('auggie');const line=pick(AUG);bubble(a,line.replace('*hic*','').slice(0,34),3);
  dlg('Auggie Rose','Very much at Rock\'s',`<div class="who"><div class="av">AR</div><q>${esc(line)}</q></div>`,[
    {t:'"Auggie. Buddy. You good?"',fn:()=>{dlg('Auggie Rose','',`<div class="who"><div class="av">AR</div><q>${esc(pick(AUG))}</q></div>`,[{t:'Back',fn:()=>{auggie();return'keep';}}]);return'keep';}},
    {t:'Buy Auggie a water',pr:'Free',fn:()=>{a.drunk=Math.max(1.5,a.drunk-1);S.pw=true;G.addSpirit(3);dlg('Auggie Rose','Slightly less drunk',`<div class="who"><div class="av">AR</div><q>Water? For ME? You're a real one. Okay, okay, come here. Sigma Chi password tonight is <b>"Old Gold."</b> You did NOT hear it from me. Chad will kill me.</q></div><p class="note">You learned the Sigma Chi password.</p>`,[{t:'Thanks, Auggie'}]);return'keep';}},
    {t:'Buy Auggie a beer',pr:'$8',fn:()=>{if(!G.pay(8,"Auggie's beer"))return;a.drunk+=1;G.addSpirit(1);if(a.drunk>6.5){if(G.augPuke){G.closeDlg();G.augPuke();return;}a.fallen=3;a.drunk=5;bubble(rk.bartender,'Auggie, you\'re cut off, buddy.');toast('Auggie misses his stool by a full foot.');}else if(a.drunk>5.6){bubble(a,'I could take you. I COULD take you.');toast('Auggie is getting a little… aggressive.');}else{bubble(a,'LEGEND. Fight On!');toast('Auggie is now singing at a TV.');}}},
    {t:'Darts with Auggie, $10 on it',fn:()=>{darts(10);return'keep';}},
    {t:'Leave him be',alt:true}]);}

/* ===================== DARTS ===================== */
function dartsMenu(){dlg('Darts','',`<p>Three darts each, highest total wins. Your aim wobbles more the more you've had. Auggie is… Auggie.</p>`,[{t:'Play Auggie for fun',fn:()=>{darts(0);return'keep';}},{t:'Play Auggie, $10 on it',fn:()=>{darts(10);return'keep';}},{t:'Leave',alt:true}]);}
const SECT=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
function dartScore(x,y,R){const d=Math.hypot(x,y)/R;if(d<0.037)return[50,'BULL'];if(d<0.094)return[25,'25'];if(d>1)return[0,'MISS'];let a=Math.atan2(x,-y);if(a<0)a+=Math.PI*2;const s=SECT[Math.floor((a/(Math.PI*2))*20+0.5)%20];
  if(d>0.582&&d<0.629)return[s*3,'T'+s];if(d>0.953)return[s*2,'D'+s];return[s,String(s)];}
function darts(bet){if(bet&&S.money<bet){toast('You need $'+bet+' to bet.');return;}
  dlg('Darts vs Auggie',bet?'$'+bet+' on the line':'Friendly','<canvas id="mg" width="640" height="480"></canvas><p id="mgt">Click or press Space to throw.</p>',[{t:'Quit',alt:true}]);
  const cv=$('mg'),g=cv.getContext('2d');const R=170,CX=320,CY=240;const st={me:[],au:[],turn:'me',t:0,x:0,y:0,wait:0,done:false};
  const draw=()=>{g.fillStyle='#22150f';g.fillRect(0,0,640,480);g.save();g.translate(CX,CY);g.fillStyle='#111';g.beginPath();g.arc(0,0,R*1.15,0,7);g.fill();
    for(let i=0;i<20;i++){const a0=(i-0.5)/20*Math.PI*2-Math.PI/2,a1=(i+0.5)/20*Math.PI*2-Math.PI/2;[[R,i%2?'#e8dcc0':'#1a1a1a'],[R*0.629,i%2?'#2a8a3a':'#b31b1b'],[R*0.582,i%2?'#e8dcc0':'#1a1a1a'],[R*0.953+0.001,null]].forEach(()=>{});
      const ring=(r1,c)=>{g.fillStyle=c;g.beginPath();g.arc(0,0,r1,a0,a1);g.lineTo(0,0);g.fill();};ring(R,i%2?'#b31b1b':'#2a8a3a');ring(R*0.953,i%2?'#e8dcc0':'#1a1a1a');ring(R*0.629,i%2?'#b31b1b':'#2a8a3a');ring(R*0.582,i%2?'#e8dcc0':'#1a1a1a');
      g.fillStyle='#fff';g.font='700 15px Inter';g.textAlign='center';const am=(a0+a1)/2;g.fillText(SECT[i],Math.cos(am)*R*1.08,Math.sin(am)*R*1.08+5);}
    g.fillStyle='#2a8a3a';g.beginPath();g.arc(0,0,R*0.094,0,7);g.fill();g.fillStyle='#b31b1b';g.beginPath();g.arc(0,0,R*0.037,0,7);g.fill();
    for(const d of st.me.concat(st.au)){g.fillStyle=d.who==='me'?'#ffcc00':'#4fa3ff';g.beginPath();g.arc(d.x,d.y,5,0,7);g.fill();g.strokeStyle='#000';g.stroke();}
    if(st.turn==='me'&&!st.done){g.strokeStyle='#ffcc00';g.lineWidth=2;g.beginPath();g.arc(st.x,st.y,12,0,7);g.moveTo(st.x-18,st.y);g.lineTo(st.x+18,st.y);g.moveTo(st.x,st.y-18);g.lineTo(st.x,st.y+18);g.stroke();}
    g.restore();const sm=st.me.reduce((s,d)=>s+d.s,0),sa=st.au.reduce((s,d)=>s+d.s,0);g.fillStyle='#fff';g.font='700 22px Oswald';g.textAlign='left';g.fillText('YOU '+sm,16,30);g.textAlign='right';g.fillText('AUGGIE '+sa,624,30);g.textAlign='left';g.font='600 13px Inter';g.fillText(st.me.map(d=>d.l).join('  '),16,50);g.textAlign='right';g.fillText(st.au.map(d=>d.l).join('  '),624,50);};
  const throwAt=(who,x,y)=>{const[s,l]=dartScore(x,y,R);(who==='me'?st.me:st.au).push({x,y,s,l,who});G.sfx('dart');};
  const finish=()=>{st.done=true;const sm=st.me.reduce((s,d)=>s+d.s,0),sa=st.au.reduce((s,d)=>s+d.s,0);const won=sm>sa,tie=sm===sa;$('mgt').textContent=tie?'Tie. Auggie demands a rematch and then forgets.':won?'You win '+sm+'–'+sa+'.':'Auggie wins '+sa+'–'+sm+'. He is unbearable about it.';
    if(bet&&!tie){if(won)G.earn(bet,'darts bet');else{S.money-=bet;toast('−$'+bet+' · darts bet','money');}}if(won){G.addSpirit(3);bubble(rk.aug,'Rigged. RIGGED.');}else if(!tie)bubble(rk.aug,'AUGGIE ROSE, BABY!');};
  const shoot=()=>{if(st.turn!=='me'||st.done)return;throwAt('me',st.x,st.y);if(st.me.length===3){st.turn='au';st.wait=0.8;}};
  cv.addEventListener('pointerdown',shoot);G.mgKey=k=>{if(k==='Space'||k==='Enter')shoot();};
  let last=performance.now();const loop=now=>{if(!$('mg')||!document.body.contains(cv)){G.mgKey=null;return;}const dt=Math.min(0.05,(now-last)/1000);last=now;st.t+=dt;
    const A=38+Math.min(S.buzz,7)*20;st.x=Math.sin(st.t*1.3)*A+Math.sin(st.t*3.7)*A*0.25;st.y=Math.sin(st.t*1.9+1)*A*0.8+Math.cos(st.t*2.9)*A*0.2;
    if(st.turn==='au'&&!st.done){st.wait-=dt;if(st.wait<=0){const lucky=Math.random()<0.18;const sp=lucky?8:105;const tx=lucky?0:0,ty=lucky?-R*0.605:-R*0.3;throwAt('au',tx+(Math.random()-0.5)*sp*2,ty+(Math.random()-0.5)*sp*2);st.wait=0.9;if(st.au.length===3)finish();}}
    draw();requestAnimationFrame(loop);};requestAnimationFrame(loop);}
G.actions.uiKey=k=>{if(G.mgKey)G.mgKey(k);};

/* ===================== SIGMA CHI ===================== */
const sc=room('sigchi','Sigma Chi',20,16,4,{floor:L(0xffffff,{map:planks([25,30,14],[7,6])}),wall:L(0x1c2e5c),trim:L(0xc9a227),ceil:L(0x111522)});
{const r=sc,blk=L(0x111111),red=L(0xcc1111),wht=L(0xf2f2f2);
  const letters=textTex(['ΣΧ'],{w:512,h:256,size:200,fg:'#e8c45a',stroke:'#5a4300',sw:8,font:'Georgia,serif'});r.plane(3.2,1.6,letters,0,2.9,-7.84);
  const ban=textTex(['FIGHT ON'],{w:1024,h:200,size:140,fg:'#ffcc00',bg:'#990000'});r.plane(4.6,0.9,ban,9.84,2.7,0,-Math.PI/2);
  r.b(3,1,1,blk,0,0.5,-6.4,true);r.b(0.8,0.06,0.5,L(0x333333,{emissive:0x00ffaa,emissiveIntensity:0.4}),-0.6,1.03,-6.4);r.b(0.8,0.06,0.5,L(0x333333,{emissive:0xff00aa,emissiveIntensity:0.4}),0.6,1.03,-6.4);
  [-2.7,2.7].forEach(x=>{r.b(1,2.2,0.9,blk,x,1.1,-6.8,true);[0.6,1.5].forEach(y=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,0.05,16),L(0x333333));s.rotation.x=Math.PI/2;s.position.set(x,y,-6.33);r.g.add(s);});});
  r.b(1.4,0.76,3,L(0x0f2a66),-6,0.38,1.2,true);r.b(1.5,0.04,3.1,wht,-6,0.78,1.2);
  r.cups=[];[[0,-1],[-1,-1],[1,-1],[-0.5,-0.7],[0.5,-0.7],[0,-0.4]].forEach(([a,b])=>{[1,-1].forEach(sd=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.05,0.13,10),red);c.position.set(-6+a*0.17,0.86,1.2+sd*(b*0.35+1.05)*-1);r.g.add(c);r.cups.push(c);});});
  r.b(2.6,0.5,1,L(0x4a3a2a),7,0.25,3,true);r.b(2.6,0.6,0.25,L(0x4a3a2a),7,0.7,3.5);
  r.b(0.6,0.9,0.6,L(0x8a8a8a),7.5,0.45,-5,true);r.b(1,0.5,0.6,L(0x2257b5),6.4,0.25,-5,true);
  const ball=new THREE.Mesh(new THREE.IcosahedronGeometry(0.35,1),new THREE.MeshBasicMaterial({color:0xdddddd}));ball.position.set(0,3.5,-1);r.g.add(ball);
  const lights=[r.light(0xff2266,1.6,-4,3.4,-2),r.light(0x22aaff,1.6,4,3.4,-2),r.light(0xffcc00,1.2,0,3.4,3)];
  r.upd.push((dt,t)=>{ball.rotation.y+=dt*1.5;lights.forEach((l,i)=>{l.color.setHSL((t*0.15+i/3)%1,1,0.55);l.intensity=1.2+Math.sin(t*8+i)*0.5;});
    const h=G.hour();if(P.inside==='sigchi'&&h>=2&&h<21){toast('DPS showed up. Party\'s over. Everyone out.','big');exitRoom();}});
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2,rr=1.6+(i%3)*0.9;r.npc({skin:i%5,hair:(i*2)%6,hs:i%4,shirt:(i*5)%6,pants:i%5,hat:i%5===0?3:0,build:i%3},Math.cos(a)*rr,-1.5+Math.sin(a)*rr*0.8,a+Math.PI,'dance');}
  r.npc({skin:2,hair:0,shirt:3,pants:2,hat:1},0,-7.1,0,'stand');
  r.npc({skin:1,hair:3,shirt:2,pants:0},-7.2,2.5,1.2,'stand');r.npc({skin:4,hair:1,hs:1,shirt:0,pants:2},-4.8,-0.4,-2.2,'stand');
  r.hot(-6,-0.5,1.8,()=>'Play pong',()=>pongMenu());r.hot(6.6,-4.2,1.6,()=>'Grab a drink',()=>keg());r.hot(0,-5.2,2,()=>'Dance-off by the DJ',()=>danceOff());r.hot(7,2.2,1.6,()=>'Sit on the couch',()=>{G.advance(20);S.energy=Math.min(100,S.energy+8);toast('You sink into the couch. Someone hands you a slice.');S.hunger=Math.min(100,S.hunger+12);});
  r.onEnter=()=>{G.complete('party');toast('The bass hits you in the chest.');};}
const TRIV=[["What year was USC founded?",["1880","1891","1901","1919"],0],["What is the name of USC's white horse mascot?",["Traveler","Trojan","Thunder","Spirit"],0],["What is the official name of the Tommy Trojan statue?",["The Trojan Shrine","The Spirit of Troy","The Victory Statue","Hector's Watch"],0],["Which trophy goes to the winner of USC vs. UCLA football?",["Victory Bell","Golden Boot","Old Oaken Bucket","Jeweled Shillelagh"],0],["What is USC's marching band called?",["The Spirit of Troy","The Trojan Legion","The Cardinal Corps","The Band of Troy"],0],["USC's colors are cardinal and…?",["Gold","Silver","White","Navy"],0],["The Coliseum hosted the Summer Olympics in…?",["1932 and 1984","1928 and 1976","1936 and 1980","1948 and 1996"],0],["USC's business school is named for…?",["Gordon S. Marshall","Leonard Davis","Andrew Viterbi","Wallis Annenberg"],0],["Which conference does USC football play in?",["Big Ten","Pac-12","Big 12","SEC"],0],["How many Heisman Trophies have USC players won?",["8","5","6","11"],0],["Sigma Chi's colors are blue and…?",["Old gold","Cardinal","White","Silver"],0]];
G.sigchiDoor=p=>{const h=G.hour();const night=Math.floor((S.gt-360)/1440);
  if(!(h>=21||h<2)){dlg('Sigma Chi','The Row',`<div class="who"><div class="av">ΣΧ</div><q>Party's not till 9, man. Come back tonight.</q></div>`,[{t:'Wait until 9pm',fn:()=>G.waitUntil(21)},{t:'Walk away',alt:true}]);return;}
  if(S.sigNight===night){enter('sigchi');return;}
  if(S.stinky){dlg('Sigma Chi','The door',`<div class="who"><div class="av">ΣΧ</div><q>Bro, absolutely not. What is that SMELL? Go home.</q></div>`,[{t:'Walk away in shame',alt:true}]);return;}
  dlg('Sigma Chi','The door',`<div class="who"><div class="av">ΣΧ</div><q>Hey. You on the list? What's the password?</q></div>`,[
    ...(S.pw?[{t:'"Old Gold."',fn:()=>{S.sigNight=night;G.addSpirit(3);toast('"…Auggie told you, didn\'t he. Go on in."');enter('sigchi');}}]:[]),
    {t:'"Fight On?"',fn:()=>{dlg('Sigma Chi','',`<div class="who"><div class="av">ΣΧ</div><q>Cute. Everyone says that. Try again.</q></div>`,[{t:'Back',fn:()=>{G.sigchiDoor(p);return'keep';}}]);return'keep';}},
    {t:'"Quiz me. I know USC."',fn:()=>{trivia(0,0,TRIV.slice().sort(()=>Math.random()-0.5).slice(0,3),night);return'keep';}},
    {t:'Walk away',alt:true}]);};
function trivia(i,score,qs,night){if(i===3){if(score>=2){S.sigNight=night;dlg('Sigma Chi','',`<div class="who"><div class="av">ΣΧ</div><q>${score}/3. Respect. Get in here.</q></div>`,[{t:'Go inside',fn:()=>enter('sigchi')}]);}else dlg('Sigma Chi','',`<div class="who"><div class="av">ΣΧ</div><q>${score}/3? Nah. Maybe ask around for the password.</q></div><p class="note">Tip: somebody at Rock's knows it.</p>`,[{t:'Walk away',alt:true}]);return;}
  const q=qs[i];const order=q[1].map((a,k)=>k).sort(()=>Math.random()-0.5);
  dlg('Sigma Chi trivia',`Question ${i+1} of 3`,`<p style="font-size:17px">${esc(q[0])}</p>`,order.map(k=>({t:q[1][k],fn:()=>{const ok=k===q[2];toast(ok?'Correct.':'Nope. It\'s '+q[1][q[2]]+'.');trivia(i+1,score+(ok?1:0),qs,night);return'keep';}})));}
function keg(){const of=S.char.age>=21;if(S.buzz>=5){toast('A brother hands you a water. "You\'re good, man."');S.buzz-=0.3;return;}
  dlg('The cooler','',`<p>Red cups, a keg and a cooler full of seltzers. ${of?'':'You\'re under 21: water and soda.'}</p>`,[{t:'Beer from the keg',dis:!of,fn:()=>{G.drink(1,'keg');G.sfx('pour');}},{t:'Hard seltzer',dis:!of,fn:()=>{G.drink(0.9,'seltzer');}},{t:'Water',fn:()=>{S.buzz=Math.max(0,S.buzz-0.4);toast('Water. Smart.');}},{t:'Leave',alt:true}]);}

/* ===================== PONG ===================== */
function pongMenu(){const of=S.char.age>=21;dlg(of?'Beer pong':'Water pong','Sigma Chi house rules',`<p>Six cups each. Click once to lock your aim, again to lock power. ${of?'Every cup the other side sinks, you drink.':'Water cups, same glory.'}</p>`,[{t:'Play for fun',fn:()=>{pong(0);return'keep';}},{t:'Play for $20',fn:()=>{pong(20);return'keep';}},{t:'Leave',alt:true}]);}
function pong(bet){if(bet&&S.money<bet){toast('You need $'+bet+' to bet.');return;}const of=S.char.age>=21;
  dlg(of?'Beer pong':'Water pong',bet?'$'+bet+' bet vs. two brothers':'vs. two brothers','<canvas id="mg" width="640" height="480"></canvas><p id="mgt">Lock your aim.</p>',[{t:'Quit',alt:true}]);
  const cv=$('mg'),g=cv.getContext('2d');const cups=[[320,92],[284,92],[356,92],[302,122],[338,122],[320,152]].map(c=>({x:c[0],y:c[1],on:true}));const st={ph:'aim',t:0,ax:320,pw:0,mine:6,anim:null,over:false,msg:''};
  const draw=()=>{g.fillStyle='#120a1e';g.fillRect(0,0,640,480);g.fillStyle='#0f2a66';g.beginPath();g.moveTo(200,50);g.lineTo(440,50);g.lineTo(560,470);g.lineTo(80,470);g.closePath();g.fill();g.strokeStyle='#e8c45a';g.lineWidth=4;g.stroke();
    g.fillStyle='#e8c45a';g.font='700 40px Georgia';g.textAlign='center';g.globalAlpha=0.25;g.fillText('ΣΧ',320,300);g.globalAlpha=1;
    for(const c of cups)if(c.on){g.fillStyle='#c21414';g.beginPath();g.ellipse(c.x,c.y,17,12,0,0,7);g.fill();g.fillStyle=of?'#e6b84a':'#8fd0ff';g.beginPath();g.ellipse(c.x,c.y,12,8,0,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.ellipse(c.x,c.y,17,12,0,0,7);g.stroke();}
    for(let i=0;i<6;i++){g.fillStyle=i<st.mine?'#c21414':'#333';g.beginPath();g.ellipse(250+i*28,455,12,7,0,0,7);g.fill();}
    if(st.ph==='aim'){g.strokeStyle='#ffcc00';g.lineWidth=3;g.setLineDash([8,6]);g.beginPath();g.moveTo(320,430);g.lineTo(st.ax,70);g.stroke();g.setLineDash([]);}
    if(st.ph==='pow'){g.fillStyle='#333';g.fillRect(600,80,20,340);g.fillStyle=st.pw>0.72&&st.pw<0.92?'#7fc65a':'#ffcc00';g.fillRect(600,420-st.pw*340,20,st.pw*340);g.strokeStyle='#7fc65a';g.strokeRect(598,420-0.92*340,24,0.2*340);}
    if(st.anim){const a=st.anim,k=a.k;const x=lerp(a.x0,a.x1,k),y=lerp(a.y0,a.y1,k)-Math.sin(k*Math.PI)*90;const s=lerp(10,5,k)+Math.sin(k*Math.PI)*4;g.fillStyle='#fff';g.beginPath();g.arc(x,y,s,0,7);g.fill();}
    g.fillStyle='#fff';g.font='700 18px Oswald';g.textAlign='left';g.fillText('THEIR CUPS '+cups.filter(c=>c.on).length,14,28);g.textAlign='right';g.fillText('YOUR CUPS '+st.mine,626,28);
    if(st.msg){g.textAlign='center';g.font='700 26px Oswald';g.fillStyle='#ffcc00';g.fillText(st.msg,320,260);}};
  const end=(won)=>{st.over=true;st.msg=won?'YOU WIN. THE HOUSE GOES NUTS.':'THEY WIN. RUN IT BACK?';$('mgt').textContent=won?'Champion of the Row, at least tonight.':'Brutal. The brothers celebrate loudly.';
    if(won){G.complete('pong');G.addSpirit(6);G.sfx('cheer');if(bet)G.earn(bet,'pong bet');}else if(bet){S.money-=bet;toast('−$'+bet+' · pong bet','money');}};
  const theirTurn=()=>{st.ph='wait';setTimeout(()=>{if(st.over||!document.body.contains(cv))return;if(Math.random()<0.38){st.mine--;G.sfx('cup');st.msg='They sink one.';if(of)G.drink(0.35,'cup');}else st.msg='They miss.';
    setTimeout(()=>{st.msg='';if(st.mine<=0)return end(false);st.ph='aim';$('mgt').textContent='Lock your aim.';},800);},900);};
  const click=()=>{if(st.over)return;if(st.ph==='aim'){st.ph='pow';$('mgt').textContent='Lock your power.';}else if(st.ph==='pow'){st.ph='fly';const ty=430-(st.pw*1.08)*360;st.anim={x0:320,y0:430,x1:st.ax,y1:ty,k:0};}};
  cv.addEventListener('pointerdown',click);G.mgKey=k=>{if(k==='Space'||k==='Enter')click();};
  let last=performance.now();const loop=now=>{if(!document.body.contains(cv)){G.mgKey=null;return;}const dt=Math.min(0.05,(now-last)/1000);last=now;st.t+=dt;const wob=1+Math.min(S.buzz,6)*0.18;
    if(st.ph==='aim')st.ax=320+Math.sin(st.t*2.2*wob)*120+Math.sin(st.t*5.3)*S.buzz*4;if(st.ph==='pow')st.pw=0.5+0.5*Math.sin(st.t*3.2*wob);
    if(st.anim){st.anim.k+=dt*1.6;if(st.anim.k>=1){const a=st.anim;st.anim=null;let hit=null;for(const c of cups)if(c.on&&Math.hypot(c.x-a.x1,(c.y-a.y1)*1.3)<16){hit=c;break;}
      if(hit){hit.on=false;G.sfx('cup');st.msg='SPLASH!';if(!cups.some(c=>c.on)){setTimeout(()=>end(true),500);}else setTimeout(()=>{st.msg='';theirTurn();},700);}else{st.msg='Miss.';setTimeout(()=>{st.msg='';theirTurn();},600);}}}
    draw();requestAnimationFrame(loop);};requestAnimationFrame(loop);}

/* ===================== DANCE-OFF ===================== */
function danceOff(){dlg('Dance-off','DJ booth',`<p>Hit the arrows as they reach the line (arrow keys, WASD, or tap the lanes). Win the crowd.</p>`,[{t:'Start',gold:true,fn:()=>{dance();return'keep';}},{t:'Not tonight',alt:true}]);}
function dance(){dlg('Dance-off','30 seconds','<canvas id="mg" width="640" height="480"></canvas><p id="mgt">Go!</p>',[{t:'Quit',alt:true}]);
  const cv=$('mg'),g=cv.getContext('2d');const lanes=['←','↓','↑','→'],LX=[200,280,360,440];const notes=[];let t=0,sc=0,combo=0,best=0,flash=['','','',''],ft=[0,0,0,0];const HY=400;
  for(let s=1.2;s<30;s+=0.42+Math.random()*0.35)notes.push({t:s,l:rnd(4),hit:false,miss:false});
  const hit=l=>{let bestN=null,bd=0.16;for(const n of notes){if(n.l!==l||n.hit||n.miss)continue;const d=Math.abs(n.t-t);if(d<bd){bd=d;bestN=n;}}
    if(bestN){bestN.hit=true;combo++;best=Math.max(best,combo);const q=bd<0.06?'PERFECT':'GOOD';sc+=bd<0.06?100:50;flash[l]=q;ft[l]=0.3;G.sfx('click');}else{combo=0;flash[l]='×';ft[l]=0.3;}};
  const map={ArrowLeft:0,KeyA:0,ArrowDown:1,KeyS:1,ArrowUp:2,KeyW:2,ArrowRight:3,KeyD:3};G.mgKey=k=>{if(k in map)hit(map[k]);};
  cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*640;let l=0,bd=1e9;LX.forEach((lx,i)=>{if(Math.abs(lx-x)<bd){bd=Math.abs(lx-x);l=i;}});hit(l);});
  let last=performance.now();const loop=now=>{if(!document.body.contains(cv)){G.mgKey=null;return;}const dt=Math.min(0.05,(now-last)/1000);last=now;t+=dt;
    g.fillStyle='#0b0716';g.fillRect(0,0,640,480);for(let i=0;i<4;i++){g.fillStyle=`hsla(${(t*60+i*90)%360},80%,50%,.12)`;g.fillRect(LX[i]-32,0,64,480);}
    g.strokeStyle='#ffcc00';g.lineWidth=3;g.beginPath();g.moveTo(150,HY);g.lineTo(490,HY);g.stroke();
    g.font='700 34px Inter';g.textAlign='center';for(let i=0;i<4;i++){g.fillStyle='#ffffff55';g.fillText(lanes[i],LX[i],HY+12);if(ft[i]>0){ft[i]-=dt;g.fillStyle='#ffcc00';g.font='700 16px Oswald';g.fillText(flash[i],LX[i],HY+44);g.font='700 34px Inter';}}
    for(const n of notes){if(n.hit)continue;const y=HY-(n.t-t)*320;if(y<-40)continue;if(t-n.t>0.18&&!n.miss){n.miss=true;combo=0;}if(n.miss)continue;g.fillStyle=['#ff4d6d','#4dd2ff','#7fc65a','#ffcc00'][n.l];g.fillText(lanes[n.l],LX[n.l],y+12);}
    g.fillStyle='#fff';g.font='700 22px Oswald';g.textAlign='left';g.fillText('SCORE '+sc,16,32);g.textAlign='right';g.fillText('COMBO '+combo,624,32);
    if(t>31){const max=notes.length*100;const pct=sc/max;const won=pct>0.6;g.textAlign='center';g.fillStyle='#ffcc00';g.font='700 30px Oswald';g.fillText(won?'THE CROWD CHANTS YOUR NAME':'Respectable. The crowd moves on.',320,240);
      $('mgt').textContent='Score '+sc+' · best combo '+best+'.';G.addSpirit(Math.round(pct*8));if(won){G.earn(20,'dance-off bet a brother lost');G.sfx('cheer');}G.mgKey=null;return;}
    requestAnimationFrame(loop);};requestAnimationFrame(loop);}

/* ===================== PALMS ===================== */
const pm=room('palms','Palms',14,12,3.4,{floor:L(0xffffff,{map:planks([30,45,40],[5,4])}),wall:L(0xe9dcc4),trim:L(0x6b4a2e),ceil:L(0xf2ece0)});
{const r=pm,cush=L(0x2f5d50),wood=L(0x6b4a2e),blk=L(0x111111);
  r.b(4,0.5,1.1,cush,-1,0.25,-4.6,true);r.b(4,0.6,0.3,cush,-1,0.7,-5.15);r.b(0.3,0.45,1.1,cush,-3.1,0.55,-4.6);r.b(0.3,0.45,1.1,cush,1.1,0.55,-4.6);
  r.b(1.6,0.42,0.8,wood,-1,0.21,-2.9,true);
  const tv=canvasTex(512,288,(g)=>{g.fillStyle='#2f7a31';g.fillRect(0,0,512,288);g.fillStyle='#000a';g.fillRect(0,250,512,38);g.fillStyle='#ffcc00';g.font='700 24px Oswald';g.fillText('USC HIGHLIGHTS · TRAVELER GALLOPS',12,276);g.fillStyle='#fff';g.beginPath();g.ellipse(250,140,40,22,0,0,7);g.fill();});
  r.b(2.6,1.5,0.12,blk,-1,1.7,5.85);r.plane(2.45,1.35,tv,-1,1.7,5.78,Math.PI);
  r.b(3.5,0.95,0.7,L(0xf0ede6),5,0.48,-5.4,true);r.b(0.9,2,0.8,L(0xcfd3d6),6.4,1,-1.6,true);
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.28,0.6,10),L(0xb5652e));pot.position.set(-6.2,0.3,-5.2);r.g.add(pot);for(let i=0;i<7;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(0.12,1.6,4),L(0x3f8a3a));f.position.set(-6.2,1.2,-5.2);f.rotation.set(Math.cos(i)*0.6,i,Math.sin(i)*0.6);r.g.add(f);}
  const neon=textTex(['PALMS'],{w:512,h:160,size:120,fg:'#7dffb0',stroke:'#0b5d33',sw:6});r.plane(2.4,0.75,neon,-1,2.6,-5.84);
  const flag=textTex(['FIGHT ON'],{w:512,h:256,size:96,fg:'#ffcc00',bg:'#990000'});r.plane(2,1,flag,-6.84,2.1,1,Math.PI/2);
  const pen=textTex(['1256 W ADAMS'],{w:512,h:96,size:50,fg:'#6b4a2e'});r.plane(1.8,0.34,pen,4.5,2.6,-5.84);
  r.light(0xffd9a0,1.2,-1,3,-2);r.light(0xffc890,0.9,4,3,2);
  const hm=[r.npc({skin:3,hair:0,shirt:3,pants:3,hat:1},-2,-4.6,Math.PI,'sit'),r.npc({skin:1,hair:3,hs:1,shirt:4,pants:0},0,-4.6,Math.PI,'sit'),r.npc({skin:0,hair:1,shirt:0,pants:2,hat:0},4.8,-4.4,0.4,'stand')];
  const HMLINES=["Rock's tonight? Auggie's already there. Obviously.","Who ate my Trader Joe's orange chicken.","Rent's due Friday. Venmo me.","We should throw a darty this weekend.","I have a midterm at 8am and I'm watching this. Fight On.","The landlord says the palm out front is 'historic.' It's a tree.","Someone go to Dulce. I'll pay you back. Probably."];
  r.hot(-1,-3.6,2,()=>'Hang on the couch',()=>dlg('Palms','The couch',`<p>The couch has a dip shaped exactly like you.</p>`,[{t:'Watch USC highlights (1h)',fn:()=>{G.advance(60);S.energy=Math.min(100,S.energy+12);G.addSpirit(3);toast('Traveler galloped 14 times. You cheered every time.');}},{t:'Play video games (1h)',fn:()=>{G.advance(60);G.addSpirit(1);toast(Math.random()<0.5?'You won. Trash talk ensues.':'You lost to someone who "doesn\'t play."');}},{t:'Crash here tonight',fn:()=>{let m=8*60-G.minOfDay();if(m<=180)m+=1440;G.advance(m);S.energy=95;S.buzz=0;toast('You wake up on the couch. Somebody put a blanket on you.');}},{t:'Get up',alt:true}]));
  r.hot(6.4,-0.8,1.6,()=>'Open the fridge',()=>dlg('The fridge','',`<p>Half a pizza, leftover orange chicken, a lot of seltzer, ${S.char.age>=21?'and a 12-pack.':'and somebody\'s Celsius.'}</p>`,[{t:'Eat leftovers',fn:()=>{S.hunger=Math.min(100,S.hunger+30);G.advance(15);toast('Cold pizza. Elite.');}},{t:'Grab a beer',dis:S.char.age<21,fn:()=>{G.drink(1,'fridge beer');}},{t:'Close the fridge',alt:true}]));
  hm.forEach((n,i)=>r.hot(n.x,n.z+(n.pose==='sit'?0.9:0.8),1.4,()=>'Talk to your housemate',()=>{const l=pick(HMLINES);bubble(n,l);toast('"'+l+'"');}));
  r.hot(-1,4.8,1.6,()=>'Watch TV',()=>{G.advance(30);S.energy=Math.min(100,S.energy+5);toast('Thirty minutes of highlights. No regrets.');});}

/* ===================== DULCE ===================== */
const du=room('dulce','Cafe Dulce',12,10,3.6,{floor:L(0xffffff,{map:tiles('#f3f0ea','#d9d4cb',[8,7])}),wall:L(0xf7f5f0),trim:L(0xc9a77a),ceil:L(0xffffff)});
{const r=du,wood=L(0xc9a77a);r.b(8,1.05,0.9,wood,0,0.53,-3.2,true);r.b(8.2,0.06,1,L(0xf2f2f2),0,1.08,-3.2);
  r.b(2.6,0.5,0.8,L(0xdff4ff,{transparent:true,opacity:0.55}),-2.4,1.35,-3.2);[0xd98b3a,0x7fc65a,0xf2d06b,0x8a4a2a,0x7fc65a,0xe8b0c0].forEach((c,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(0.09,0.05,6,12),L(c));m.rotation.x=Math.PI/2;m.position.set(-3.4+i*0.4,1.2,-3.2);r.g.add(m);});
  const menuT=canvasTex(768,384,(g)=>{g.fillStyle='#1d1d1d';g.fillRect(0,0,768,384);g.fillStyle='#fff';g.font='700 46px Oswald';g.fillText('dulce',30,62);g.font='600 26px Inter';
    [['Breakfast Burrito','11.95'],['Pesto Chicken Sandwich','13.50'],['Blueberry Matcha Latte','7.25'],['Hong Kong Milk Tea Latte','6.75'],['Green Tea Donut','4.50'],['Brick Toast','9.50']].forEach(([n,p],i)=>{g.fillText(n,30,120+i*42);g.fillText(p,640,120+i*42);});});
  r.plane(4.2,2.1,menuT,0,2.4,-4.82);
  const ba=r.npc({shirtC:'#2b2b2b',pantsC:'#202020',skin:1,hair:0,hs:3},0.8,-4.1,0,'stand');r.barista=ba;
  r.light(0xffffff,1.0,0,3.2,-1);r.light(0xfff2dd,0.8,0,3.2,3);
  r.qp=[];for(let i=0;i<8;i++)r.qp.push([2.6,-2.1+i*0.85]);
  r.line=[];for(let i=0;i<6;i++){const n=r.npc({skin:(i*3)%5,hair:i%6,hs:i%4,shirt:(i*2+1)%6,pants:i%5,hat:i===3?2:0},r.qp[i][0],r.qp[i][1],Math.PI,'stand');r.line.push(n);}
  r.qT=4;
  r.upd.push((dt)=>{r.qT-=dt;const inQ=P.queue!=null;if(r.qT<=0){r.qT=inQ?3.8:6;if(r.line.length){const f=r.line.shift();f.leaving=1;f.g.position.set(-3,0,4);f.g.visible=false;setTimeout(()=>{f.g.visible=true;r.line.push(f);},inQ?999999:4000);}if(inQ){P.queue=Math.max(0,P.queue-1);}}
    r.line.forEach((n,i)=>{const q=r.qp[i];n.g.position.x=lerp(n.g.position.x,q[0],dt*3);n.g.position.z=lerp(n.g.position.z,q[1],dt*3);n.g.rotation.y=Math.PI;});
    if(inQ){const q=r.qp[Math.min(P.queue,7)];const tx=r.ox+q[0]-(P.queue===0?2.2:0),tz=P.queue===0?-2.1:q[1];P.pos.x=lerp(P.pos.x,tx,dt*3);P.pos.z=lerp(P.pos.z,tz,dt*3);P.yaw=Math.PI;
      if(P.queue===0&&Math.hypot(P.pos.x-tx,P.pos.z-tz)<0.3){P.queue=null;dulceMenu();}}});
  r.hot(2.6,4.6,1.6,()=>P.queue!=null?'Leave the line ('+P.queue+' ahead)':'Get in line ('+r.line.length+' ahead)',()=>{if(P.queue!=null){P.queue=null;toast('You bail on the line. Respect lost.');return;}if(!G.openAt(7,20)){toast('Dulce is closed.');return;}P.queue=r.line.length;toast('You\'re in line. '+P.queue+' people ahead. It moves fast.');},()=>P.queue!=null?[P.pos.x,P.pos.z]:[r.ox+2.6,4.6]);
  r.hot(-1,-2.2,1.4,()=>'Mobile order pickup (+$2)',()=>{if(!G.openAt(7,20)){toast('Dulce is closed.');return;}dulceMenu(2);});}
function dulceMenu(fee=0){const r=du;bubble(r.barista,'Hi! What can I get you?');const items=[['Breakfast Burrito',11.95,55,0,'burrito'],['Pesto Chicken Sandwich',13.5,50,0],['Blueberry Matcha Latte',7.25,5,18,'coffee'],['Hong Kong Milk Tea Latte',6.75,5,15,'coffee'],['Green Tea Donut',4.5,15,3],['Brick Toast',9.5,30,4]];
  dlg('Cafe Dulce','Order'+(fee?' · mobile pickup fee $2':''),`<p class="note">In-game prices; approximate.</p>`,items.map(it=>({t:it[0],pr:money(it[1]+fee),fn:()=>{if(!G.pay(it[1]+fee,it[0]))return;S.hunger=Math.min(100,S.hunger+it[2]);S.energy=Math.min(100,S.energy+it[3]);G.advance(10);
    if(it[4]==='burrito'){G.complete('burrito');toast('The breakfast burrito. Worth the line. Every time.','big');}if(it[4]==='coffee')G.coffee(it[0]);}})).concat([{t:'Never mind',alt:true}]));}

/* ===================== MINISTRY OF COFFEE ===================== */
const mo=room('ministry','Ministry of Coffee',10,9,3.6,{floor:L(0xffffff,{map:planks([28,25,30],[5,4])}),wall:L(0xffffff,{map:brickT(0,[4,2])}),trim:L(0x222222),ceil:L(0x2a2a2a)});
{const r=mo;r.b(6,1.05,0.8,L(0x222222),0,0.53,-2.8,true);r.b(6.2,0.06,0.9,L(0x8a6a4a),0,1.08,-2.8);
  const esp=r.b(1,0.6,0.55,L(0xc8c8c8),-1.4,1.4,-2.9);r.b(0.2,0.25,0.2,L(0x111111),-1.4,1.25,-2.6);
  const sign=textTex(['MINISTRY OF COFFEE'],{w:1024,h:160,size:92,fg:'#f2efe8',font:'Oswald'});r.plane(4.4,0.7,sign,0,2.7,-4.34);
  const board=canvasTex(512,320,(g)=>{g.fillStyle='#1c1c1c';g.fillRect(0,0,512,320);g.fillStyle='#f2efe8';g.font='600 24px Inter';[['Espresso','3.75'],['Cortado','4.75'],['Latte','5.75'],['Cold Brew','5.50'],['Mocha','6.25'],['Croissant','4.50']].forEach(([n,p],i)=>{g.fillText(n,24,48+i*44);g.fillText(p,410,48+i*44);});});
  r.plane(2.6,1.6,board,3.2,2.2,-4.34);
  const ba=r.npc({shirtC:'#3a3a3a',pantsC:'#1a1a1a',skin:3,hair:1,hs:2,hat:2},0.5,-3.7,0,'stand');r.barista=ba;
  r.npc({skin:0,hair:3,hs:1,shirt:2,pants:0},-3,1.5,0.8,'stand');r.npc({skin:2,hair:0,shirt:4,pants:1},3,2,-0.6,'stand');
  r.light(0xffe0b0,1.1,0,3.2,0);
  r.hot(0,-1.8,1.6,()=>'Order coffee',()=>{if(S.stinky){bubble(ba,'…Respectfully, please leave.');toast('The barista visibly gags.');return;}
    const items=[['Espresso',3.75,25],['Cortado',4.75,25],['Latte',5.75,22],['Cold Brew',5.5,30],['Mocha',6.25,20],['Croissant',4.5,0]];
    dlg('Ministry of Coffee','Order',`<p>${S.coffees>=2?'<b>Your stomach makes a sound like a garbage disposal.</b> ':''}The espresso machine hisses.</p><p class="note">In-game prices; approximate. Coffees today: ${Math.floor(S.coffees||0)}</p>`,items.map(it=>({t:it[0],pr:money(it[1]),fn:()=>{if(!G.pay(it[1],it[0]))return;G.advance(8);if(it[2]){S.energy=Math.min(100,S.energy+it[2]);G.coffee(it[0]);}else{S.hunger=Math.min(100,S.hunger+18);toast('Flaky. Buttery. Crumbs everywhere.');}}})).concat([{t:'Leave',alt:true}]));});}

/* ---------- coffee consequences ---------- */
const stink=new THREE.Group();scene.add(stink);const sm=new THREE.MeshBasicMaterial({color:0x8a9a2a,transparent:true,opacity:0.35,depthWrite:false});
for(let i=0;i<10;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.22,6,5),sm);s.userData.o=Math.random()*6;stink.add(s);}stink.visible=false;
G.coffee=name=>{S.coffees=(S.coffees||0)+1;G.addSpirit(0.3);
  if(S.coffees>=3&&!S.stinky){S.stinky=true;S.spirit=Math.max(0,S.spirit-5);G.sfx('err');
    setTimeout(()=>{toast('Oh no.','big');setTimeout(()=>toast('Coffee number three hit different. You sharted. You smell. Everyone is running.','big'),900);},400);}
  else if(S.coffees===2)toast('Two coffees. Your stomach gurgles ominously.');else toast(name+'. Wired.');};
G.shower=where=>{S.stinky=false;S.coffees=0;G.advance(20);toast('Showered at '+where+'. You are a person again.');G.addSpirit(1);};
G.hooks.push((dt,t)=>{S.coffees=Math.max(0,(S.coffees||0)-dt*G.speedNow()/180);stink.visible=!!S.stinky;if(S.stinky){stink.position.copy(P.pos);stink.children.forEach((s,i)=>{const k=(t*0.6+s.userData.o)%2;s.position.set(Math.sin(i*2.3+t)*0.6,0.5+k*1.2,Math.cos(i*1.7+t)*0.6);s.scale.setScalar(0.6+k);s.material.opacity=0.35*(1-k/2);});}});

/* ===================== MARSHALL (Fertitta) ===================== */
const ms=room('marshall','Fertitta Hall · Marshall',22,16,4.6,{floor:L(0xffffff,{map:tiles('#cfcac2','#c6c0b7',[10,8])}),wall:L(0xe8e2d8),trim:L(0x8a5a3a),ceil:L(0xf4f1ea)});
{const r=ms,desk=L(0x3a3a3a),scr=L(0x111111);
  const tick=canvasTex(2048,64,(g)=>{g.fillStyle='#050505';g.fillRect(0,0,2048,64);});tick.wrapS=THREE.RepeatWrapping;r.tickTex=tick;r.plane(21,0.5,tick,0,3.9,-7.84);
  const scrT=canvasTex(256,160,(g)=>{g.fillStyle='#050505';g.fillRect(0,0,256,160);g.font='700 12px monospace';for(let i=0;i<11;i++){g.fillStyle=i%3?'#ffa028':'#30d0ff';g.fillText((['UST 2Y','UST 10Y','IG OAS','HY OAS','HFT 6.125 33','PCU 5 31','SOFR'][i%7])+'   '+(4+Math.random()).toFixed(3),8,16+i*13);}});
  for(let row=0;row<3;row++)for(let i=0;i<4;i++){const x=-7.5+i*3.4,z=-4.6+row*2.6;r.b(2.6,0.75,0.9,desk,x,0.375,z,true);[-0.55,0.55].forEach(dx=>{r.b(0.95,0.6,0.05,scr,x+dx,1.15,z-0.25);r.plane(0.9,0.55,scrT,x+dx,1.15,z-0.22);});
    if(!(row===1&&i===1)&&Math.random()<0.7)r.npc({skin:(row*4+i)%5,hair:(i*3)%6,hs:(row+i)%4,shirt:(row+i*2)%6,pants:i%5},x,z+0.75,Math.PI,'sit');}
  const lbl=textTex(['USC MARSHALL · TRADING LAB'],{w:1024,h:120,size:64,fg:'#990000',font:'Oswald'});r.plane(8,0.9,lbl,0,3.2,-7.84);
  const cls=textTex(['LECTURE HALL →'],{w:512,h:100,size:56,fg:'#fff',bg:'#990000'});r.plane(2.2,0.42,cls,10.84,2.4,-5,-Math.PI/2);
  r.light(0xffffff,1.0,-5,4.2,-2);r.light(0xffffff,1.0,5,4.2,-2);r.light(0xffffff,0.8,0,4.2,4);
  r.hot(-4.1,-1.3,1.9,()=>'Use the Bloomberg Terminal',()=>G.terminal());
  {const ring=new THREE.Mesh(new THREE.TorusGeometry(0.7,0.07,8,28),new THREE.MeshBasicMaterial({color:0xffcc00}));ring.rotation.x=Math.PI/2;ring.position.set(-4.1,0.05,-1.1);r.g.add(ring);
   const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,4.4,14,1,true),new THREE.MeshBasicMaterial({color:0xffcc00,transparent:true,opacity:0.14,depthWrite:false,side:THREE.DoubleSide}));beam.position.set(-4.1,2.2,-1.1);r.g.add(beam);
   r.label('BLOOMBERG TERMINAL',-4.1,2.3,-2.0);r.upd.push((dt,t)=>{ring.rotation.z=t;});}
  r.hot(10,-5,1.8,()=>'Attend a lecture',()=>G.lecture(PL.jff));
  r.hot(-9,4,1.8,()=>'Tutoring gig at the learning center (2h, +$40)',()=>{if(!G.openAt(9,21)){toast('The learning center is closed.');return;}if(S.energy<15){toast('Too tired to tutor.');return;}G.advance(120);S.energy-=10;S.know+=1;G.earn(40,'tutoring');});
  r.onEnter=()=>setTimeout(()=>toast('Trading lab: the Bloomberg Terminal is the desk with the gold ring.'),700);
  r.upd.push(dt=>{tick.offset.x=(tick.offset.x+dt*0.03)%1;});}

/* ---------- Ministry / other outdoor hooks ---------- */
const origAct=G.placeAct;
G.placeAct=p=>{if(p.id==='ministry'){if(G.openAt(6.5,18))enter('ministry');else dlg('Ministry of Coffee','Closed',`<p>Open 6:30am–6pm in-game.</p>`,[{t:'Wait until 6:30am',fn:()=>G.waitUntil(6.5)},{t:'Leave',alt:true}]);return;}
  if(p.id==='lyon'&&S.stinky){dlg('Lyon Center','Locker room',`<p>The locker room has showers. Please.</p>`,[{t:'Shower',fn:()=>G.shower('the Lyon Center')},{t:'Leave',alt:true}]);return;}
  if(p.id==='home'&&S.stinky){dlg('Your Room','Emergency',`<p>Your roommate is holding the door shut from the inside, yelling "SHOWER."</p>`,[{t:'Shower',fn:()=>G.shower('home')}]);return;}
  if(p.id==='village_sb'){if(S.stinky){toast('The Starbucks line parts like the Red Sea. Nobody makes eye contact.');}
    G.shop(p,'Starbucks',[['Cold brew',5.75,2,25],['Pumpkin cream cold brew',6.75,4,25],['Bacon gouda sandwich',6.25,25,5]]);const btns=$('dlgB').querySelectorAll('.opts .btn');[0,1].forEach(i=>{const f=btns[i].onclick;btns[i].onclick=()=>{const m=S.money;f();if(S.money<m)G.coffee('Cold brew');};});return;}
  origAct(p);};
G.placeVerb=(f=>p=>p.id==='ministry'?'Enter Ministry of Coffee':f(p))(G.placeVerb);

/* ===================== CARS (built once roads exist) ===================== */
G.readyQ.push(()=>{
const carRoads=W.roadPolys.filter(r=>r.t==='r'&&r.w>=8&&r.p.length>=2).map(r=>{let Ln=0;const cum=[0];for(let i=1;i<r.p.length;i++){Ln+=Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]);cum.push(Ln);}return{p:r.p,cum,L:Ln,w:r.w};}).filter(r=>r.L>40);
const CARN=Math.min(90,carRoads.length*2);
const cbG=new THREE.BoxGeometry(1.85,0.72,4.3);cbG.translate(0,0.62,0);const ccG=new THREE.BoxGeometry(1.6,0.6,2.2);ccG.translate(0,1.25,-0.2);const cwG=new THREE.BoxGeometry(1.95,0.6,3.4);cwG.translate(0,0.32,0);const hlG=new THREE.BoxGeometry(1.5,0.16,0.05);hlG.translate(0,0.75,2.16);
const mkC=(g,m)=>{const im=new THREE.InstancedMesh(g,m,CARN);im.castShadow=true;im.frustumCulled=false;scene.add(im);return im;};
const cBody=mkC(cbG,L(0xffffff)),cCab=mkC(ccG,L(0x2a3440)),cWh=mkC(cwG,L(0x151515)),cHl=mkC(hlG,new THREE.MeshBasicMaterial({color:0xfff6d0}));
const CC=[0xf2f2f2,0x1d1d1f,0x9ea3a8,0x2b4a7a,0x990000,0x5a5f66,0xd9d2c0,0x2f5d3a,0xffcc00];
const cars=[];for(let i=0;i<CARN;i++){const rd=carRoads[i%carRoads.length];cars.push({rd,s:Math.random()*rd.L,d:i%2?1:-1,v:0,vmax:9+Math.random()*6,x:0,z:0,yaw:0});cBody.setColorAt(i,new THREE.Color(CC[i%CC.length]));}
const cd=new THREE.Object3D();G.trafficCars=cars;
G.hooks.push((dt,t)=>{const inside=!!P.inside;const night=G.hour()<6.5||G.hour()>17.5;cHl.material.color.setHex(night?0xfff6d0:0xb8b8b0);
  for(let i=0;i<CARN;i++){const c=cars[i];const rd=c.rd;
    let blocked=false;const ahead=c.s+c.d*7;if(!inside){const pp=carPos(rd,clamp(ahead,0,rd.L),c.d);if(Math.hypot(pp[0]-P.pos.x,pp[1]-P.pos.z)<(P.car?5:3.4)&&P.pos.y<2)blocked=true;}
    for(let j=0;j<CARN&&!blocked;j++){if(j===i)continue;const o=cars[j];if(o.rd===rd&&o.d===c.d){const gap=(o.s-c.s)*c.d;if(gap>0&&gap<8)blocked=true;}}
    c.v=lerp(c.v,blocked?0:c.vmax,Math.min(1,dt*(blocked?4:0.8)));c.s+=c.d*c.v*dt;
    if(c.s>rd.L||c.s<0){const nr=carRoads[Math.floor(Math.random()*carRoads.length)];c.rd=nr;c.d=Math.random()<0.5?1:-1;c.s=c.d>0?0:nr.L;c.v=c.vmax*0.5;}
    const p=carPos(c.rd,c.s,c.d);c.x=p[0];c.z=p[1];c.yaw=p[2];
    if(!inside&&!P.car&&Math.hypot(c.x-P.pos.x,c.z-P.pos.z)<1.9&&P.pos.y<1.5&&c.v>3){const nx=P.pos.x-c.x,nz=P.pos.z-c.z,nl=Math.hypot(nx,nz)||1;P.vel.x=nx/nl*9;P.vel.z=nz/nl*9;P.vel.y=6;P.onG=false;c.v=0;if(!c.honk||t-c.honk>3){c.honk=t;toast(pick(['HONK. Look both ways, Trojan.','A driver yells something about "USC kids."','You bounce off a Prius. Somehow fine.']));G.sfx('err');}}
    cd.position.set(c.x,0,c.z);cd.rotation.set(0,c.yaw,0);cd.updateMatrix();cBody.setMatrixAt(i,cd.matrix);cCab.setMatrixAt(i,cd.matrix);cWh.setMatrixAt(i,cd.matrix);cHl.setMatrixAt(i,cd.matrix);}
  cBody.instanceMatrix.needsUpdate=cCab.instanceMatrix.needsUpdate=cWh.instanceMatrix.needsUpdate=cHl.instanceMatrix.needsUpdate=true;});
function carPos(rd,s,d){const c=rd.cum;let k=1;while(k<c.length-1&&c[k]<s)k++;const a=rd.p[k-1],b=rd.p[k];const f=(s-c[k-1])/((c[k]-c[k-1])||1);const dx=b[0]-a[0],dz=b[1]-a[1],Ln=Math.hypot(dx,dz)||1;const off=Math.min(rd.w/4,3.2)*d;
  return[a[0]+dx*f+(-dz/Ln)*off,a[1]+dz*f+(dx/Ln)*off,Math.atan2(dx*d,dz*d)];}
});
}
