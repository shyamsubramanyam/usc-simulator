{
'use strict';
/* GOBEKLI TEPE: the blue and yellow house at 1236 W 30th St.
   Fraser (get baked, mushrooms, stoop party), Auggie Rose's room (pranks → government-OpSec paranoia and
   one-minute calls), and Connor (Dean Martin or his DJ set, a full minute, or he dedicates his life to pranking you). */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,clamp,lerp,textTex,WD}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL;const pick=a=>a[Math.floor(Math.random()*a.length)];
const L=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:c},o));
const day=()=>Math.floor(S.gt/1440);const of21=()=>S.char.age>=21;
const GB=S.gob=Object.assign({pranks:{},pranked:false,connorTilt:false,connorDone:0,stoopDay:-99,baked:0,trips:0,lastGovText:0,visited:false},S.gob||{});
const BLUE=0x2b63c6,YEL=0xf2c230;

/* ---------- the place (1236 W 30th St: south side of 30th, just west of Orchard Ave) ---------- */
let H=null;{let best=null,bd=6;for(const b of WD.B){const c=b[3];let sx=0,sz=0;const n=c.length/2;for(let i=0;i<c.length;i+=2){sx+=c[i]/10;sz+=c[i+1]/10;}const cx=sx/n,cz=sz/n;const d=Math.hypot(cx+217,cz+734);if(d<bd){bd=d;best=b;}}
  if(best){const c=best[3];const xs=[],zs=[];for(let i=0;i<c.length;i+=2){xs.push(c[i]/10);zs.push(c[i+1]/10);}H={x0:Math.min(...xs)-0.3,x1:Math.max(...xs)+0.3,z0:Math.min(...zs)-0.3,z1:Math.max(...zs)+0.3};}
  else H={x0:-222.3,x1:-211.7,z0:-744.8,z1:-723.2};}
H.cx=(H.x0+H.x1)/2;H.cz=(H.z0+H.z1)/2;H.h=11;
const place={id:'gobekli',n:'Gobekli Tepe',k:'house',x:Math.round(H.cx*10)/10,z:Math.round((H.z0-3.6)*10)/10,d:'1236 W 30th St. The blue and yellow house. Fraser, Connor, and Auggie Rose\'s room.'};
WD.P.push(place);PL.gobekli=place;
G.missions.push(['gobekli','Gobekli Tepe','Find the blue and yellow house at 1236 W 30th St and go inside.','gobekli',5,10]);
G.connorLook={skin:0,hair:1,hs:0,shirtC:'#2b3a55',pantsC:'#c9b48a',hat:0,build:1};

/* ---------- exterior ---------- */
const porch=[];let porchPos=null;
G.readyQ.push(()=>{const g=new THREE.Group();scene.add(g);const w=H.x1-H.x0,d=H.z1-H.z0,h=H.h;
  const bx=(W_,H_,D_,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(W_,H_,D_),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
  const sc=document.createElement('canvas');sc.width=64;sc.height=64;{const q=sc.getContext('2d');q.fillStyle='#2b63c6';q.fillRect(0,0,64,64);q.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<8;i++)q.fillRect(0,i*8+7,64,1);}
  const siding=new THREE.CanvasTexture(sc);siding.wrapS=siding.wrapT=THREE.RepeatWrapping;siding.repeat.set(w/2,h/2);
  const blue=L(0xffffff,{map:siding}),yel=L(YEL),white=L(0xf4f1e6),glass=L(0x223344,{emissive:0x332a10,emissiveIntensity:0.6});
  bx(w,h,d,blue,H.cx,h/2,H.cz);
  [0.15,h/2,h-0.15].forEach(y=>bx(w+0.24,0.3,d+0.24,yel,H.cx,y,H.cz));
  const roof=new THREE.Mesh(new THREE.ConeGeometry(1,1,4),yel);roof.geometry.rotateY(Math.PI/4);roof.scale.set((w+1)/1.414,2.6,(d+1)/1.414);roof.position.set(H.cx,h+1.3,H.cz);roof.castShadow=true;g.add(roof);
  // front (north, facing 30th St)
  const fz=H.z0;bx(1.3,2.5,0.12,yel,H.cx,1.25,fz-0.06);bx(0.12,0.12,0.06,L(0x222222),H.cx+0.45,1.2,fz-0.14);
  for(let fl=0;fl<3;fl++)for(const ox of[-w*0.32,w*0.32]){if(fl===0&&Math.abs(ox)<1)continue;bx(1.5,1.4,0.1,yel,H.cx+ox,1.8+fl*3.3,fz-0.05);bx(1.2,1.1,0.12,glass,H.cx+ox,1.8+fl*3.3,fz-0.07);}
  for(let fl=1;fl<3;fl++){bx(1.5,1.4,0.1,yel,H.cx,1.8+fl*3.3,fz-0.05);bx(1.2,1.1,0.12,glass,H.cx,1.8+fl*3.3,fz-0.07);}
  // porch / stoop
  bx(w*0.7,0.45,2.6,L(0x8a6a4a),H.cx,0.22,fz-1.3);bx(2.2,0.22,0.7,L(0x8a6a4a),H.cx,0.11,fz-2.95);[-1,1].forEach(s=>bx(0.25,3.1,0.25,yel,H.cx+s*w*0.33,1.55,fz-2.45));bx(w*0.74,0.2,2.9,yel,H.cx,3.15,fz-1.35);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(4.2,0.8),new THREE.MeshBasicMaterial({map:textTex(['GOBEKLI TEPE'],{w:1024,h:192,size:120,fg:'#f2c230',bg:'#1c3f86',font:'Georgia, serif',border:'#f2c230'})}));sign.position.set(H.cx,3.9,fz-0.08);sign.rotation.y=Math.PI;g.add(sign);
  const num=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.3),new THREE.MeshBasicMaterial({map:textTex(['1236'],{w:256,h:86,size:64,fg:'#1c3f86',bg:'#f2c230'})}));num.position.set(H.cx-1.1,2.2,fz-0.08);num.rotation.y=Math.PI;g.add(num);
  W.addCol([[H.x0,H.z0],[H.x1,H.z0],[H.x1,H.z1],[H.x0,H.z1]],h,'Gobekli Tepe');
  porchPos={x:H.cx,z:fz-1.6};
  // stoop-party regulars (only out when the party is on)
  const LOOK=[{skin:0,hair:3,hs:1,shirtC:'#d9c9a3',pantsC:'#3b3b3b'},{skin:2,hair:0,hs:3,shirtC:'#1d1d1f',pantsC:'#6b5a3a'},{skin:1,hair:1,hs:2,shirtC:'#7a3b2e',pantsC:'#2e4a72'},{skin:3,hair:0,hs:1,shirtC:'#efe6d2',pantsC:'#202020'},{skin:0,hair:4,hs:0,shirtC:'#556b2f',pantsC:'#b59f7a'}];
  const SP=[[-w*0.28,-1.2,0.2],[-w*0.12,-2.0,-0.1],[w*0.06,-1.0,0.4],[w*0.26,-1.7,-0.3],[w*0.16,-2.6,0]];
  SP.forEach((s,i)=>{const c=G.makeChar(LOOK[i]);c.g.position.set(H.cx+s[0],0.45,fz+s[1]);c.g.rotation.y=Math.PI+s[2];scene.add(c.g);c.g.visible=false;
    if(i===2){const b=new THREE.Group();const pot=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,0.06,18),L(0xf2ead6));pot.rotation.x=Math.PI/2;b.add(pot);const neck=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.04,0.7),L(0x5a3416));neck.position.z=0.42;b.add(neck);b.position.set(0,1.15,0.25);b.rotation.y=0.9;c.g.add(b);c.banjo=true;}
    else{const cig=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.12,6),L(0xf2f2f2));const em=new THREE.Mesh(new THREE.SphereGeometry(0.025,6,4),new THREE.MeshBasicMaterial({color:0xff5a1a}));em.position.y=0.06;cig.add(em);cig.position.set(0,-0.68,0.08);c.rArm.add(cig);}
    porch.push({c,g:c.g,ph:Math.random()*6,bub:null,bubT:0});});
  G.hotspots.push({r:4.2,pos:()=>stoopOn()&&!P.inside?[porchPos.x,porchPos.z-1.5]:[1e6,1e6],label:()=>'Join the stoop party',fn:()=>stoopParty()});
  G.hooks.push((dt,t)=>{const on=stoopOn()&&!P.inside;porch.forEach((p,i)=>{p.g.visible=on;if(!on)return;p.ph+=dt;const c=p.c;
      if(c.banjo){c.rArm.rotation.x=-1.0+Math.sin(t*16)*0.18;c.lArm.rotation.x=-1.3;}else{c.rArm.rotation.x=-0.4-Math.max(0,Math.sin(p.ph*0.7))*1.6;c.head.rotation.y=Math.sin(p.ph*0.4)*0.4;}
      if(p.bub&&(p.bubT-=dt)<=0){p.g.remove(p.bub);p.bub=null;}});
    if(on&&Math.hypot(P.pos.x-porchPos.x,P.pos.z-porchPos.z)<14&&Math.random()<dt*0.35){const p=pick(porch.filter(q=>!q.c.banjo));if(!p.bub)G.bubble(p,pick(STOOP).slice(0,34),4);}});});

/* ---------- interior ---------- */
const wood=(rep)=>{const c=document.createElement('canvas');c.width=256;c.height=256;const q=c.getContext('2d');for(let i=0;i<8;i++){q.fillStyle=`hsl(30,35%,${38+((i*37)%9)-4}%)`;q.fillRect(0,i*32,256,32);q.fillStyle='rgba(0,0,0,.3)';q.fillRect(0,i*32,256,2);}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);return t;};
const gr=G.room('gobekli','Gobekli Tepe',18,14,3.6,{floor:L(0xffffff,{map:wood([6,5])}),wall:L(BLUE),trim:L(YEL),ceil:L(0xf2ead6)});
let fraser=null,connor=null;
{const r=gr;
  // Fraser's corner: couch, rug, lava lamp, plants, tapestry
  r.b(4.2,0.5,1.1,L(0x7a5a3a),-5.5,0.25,-5.6,true);r.b(4.2,0.6,0.3,L(0x7a5a3a),-5.5,0.7,-6.15);r.b(1.8,0.4,0.9,L(0x4a3324),-5.5,0.2,-3.9,true);
  r.b(5,0.02,3.4,L(0xb5652e),-5.5,0.01,-3.6);
  const lamp=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.14,0.5,10),L(0xff3fa0,{emissive:0xff3fa0,emissiveIntensity:0.8}));lamp.position.set(-5.2,0.65,-3.9);r.g.add(lamp);
  const tap=document.createElement('canvas');tap.width=256;tap.height=256;{const q=tap.getContext('2d');q.fillStyle='#4a1d5c';q.fillRect(0,0,256,256);for(let i=0;i<12;i++){q.strokeStyle=`hsl(${i*30},80%,60%)`;q.lineWidth=5;q.beginPath();q.arc(128,128,10+i*10,0,7);q.stroke();}q.fillStyle='#f2c230';q.beginPath();q.arc(128,128,22,0,7);q.fill();}
  r.plane(3,3,new THREE.CanvasTexture(tap),-8.84,1.9,-3.6,Math.PI/2);
  [[-8.2,-6.3],[-2.9,-6.4],[8.2,6.2]].forEach(([x,z])=>{const pot=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.24,0.5,10),L(0xb5652e));pot.position.set(x,0.25,z);r.g.add(pot);for(let i=0;i<7;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(0.1,1.3,4),L(0x3f8a3a));f.position.set(x,1,z);f.rotation.set(Math.cos(i)*0.6,i,Math.sin(i)*0.6);r.g.add(f);}});
  const bj=new THREE.Group();const pot=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.22,0.06,18),L(0xf2ead6));pot.rotation.x=Math.PI/2;bj.add(pot);const nk=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.8,0.04),L(0x5a3416));nk.position.y=0.5;bj.add(nk);bj.position.set(-1.5,1.9,-6.85);bj.rotation.z=0.3;r.g.add(bj);
  const sign=textTex(['GOBEKLI TEPE'],{w:1024,h:160,size:100,fg:'#f2c230',font:'Georgia, serif'});r.plane(5,0.8,sign,0,3.0,-6.84);
  const ws=textTex(['"everything is a circle, man"'],{w:1024,h:96,size:48,fg:'#f2ead6',font:'Georgia, serif',weight:'400'});r.plane(4,0.38,ws,8.84,2.6,1,-Math.PI/2);
  r.light(0xffd9a0,1.1,-5,3.2,-3);r.light(0xffc0e0,0.9,5,3.2,-3);r.light(0xfff2dd,0.8,0,3.2,3);
  // Fraser + his entourage
  fraser=r.npc({skin:0,hair:3,hs:1,shirtC:'#e9e0c9',pantsC:'#6b5a3a',hat:0,build:1},-5.2,-2.4,0.15,'stand');fraser.g.scale.set(1,1.14,1);
  const fl=W.label('Fraser',0,2.6,0,{max:30,k:0.75,fg:'#f2c230'});scene.remove(fl);fraser.g.add(fl);fl.position.set(0,2.45,0);W.labels[W.labels.length-1].room='gobekli';
  const j=new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.02,0.14,6),L(0xf6f2e6));const je=new THREE.Mesh(new THREE.SphereGeometry(0.025,6,4),new THREE.MeshBasicMaterial({color:0xff6a2a}));je.position.y=0.07;j.add(je);j.position.set(0,-0.68,0.08);fraser.c.rArm.add(j);
  const girls=[r.npc({skin:1,hair:0,hs:1,shirtC:'#ff8fb8',pantsC:'#2e4a72',build:0},-6.6,-5.5,0.3,'sit'),r.npc({skin:3,hair:3,hs:1,shirtC:'#f2f2f2',pantsC:'#202020',build:0},-4.5,-5.5,-0.3,'sit'),r.npc({skin:0,hair:4,hs:1,shirtC:'#7dc9b0',pantsC:'#b59f7a',build:0},-3.7,-2.0,-1.3,'stand'),r.npc({skin:2,hair:1,hs:3,shirtC:'#f2c230',pantsC:'#2e4a72',build:0},-6.6,-1.8,1.4,'stand')];
  r.upd.push((dt,t)=>{fraser.c.rArm.rotation.x=-0.5-Math.max(0,Math.sin(t*0.6))*1.3;fraser.c.head.rotation.y=Math.sin(t*0.3)*0.35;girls[2].c.head.rotation.y=Math.sin(t*0.5+1)*0.2-0.6;});
  r.hot(-5.2,-1.2,1.9,()=>'Get baked with Fraser',()=>fraserTalk());
  // Connor's DJ corner
  r.b(2.6,0.95,0.9,L(0x1d1d1f),5.5,0.48,-5.3,true);[-0.6,0.6].forEach(dx=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(0.26,0.26,0.04,20),L(0x111111));p.position.set(5.5+dx,0.98,-5.3);r.g.add(p);});
  [[3.6,-6.2],[7.4,-6.2]].forEach(([x,z])=>{r.b(0.9,1.8,0.8,L(0x151515),x,0.9,z,true);const c=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.28,0.04,16),L(0x333333));c.rotation.x=Math.PI/2;c.position.set(x,1.2,z+0.42);r.g.add(c);});
  connor=r.npc(G.connorLook,5.5,-6.15,0,'stand');const cl=W.label('Connor',0,2.6,0,{max:30,k:0.75,fg:'#7dc9ff'});scene.remove(cl);connor.g.add(cl);cl.position.set(0,2.45,0);W.labels[W.labels.length-1].room='gobekli';
  const disco=[r.light(0x4fa3ff,1.2,5.5,3.2,-3),r.light(0xff4fd0,1.0,3,3.2,-1)];
  r.upd.push((dt,t)=>{connor.c.lArm.rotation.x=-1.2+Math.sin(t*6)*0.15;connor.c.rArm.rotation.x=-1.2-Math.sin(t*6)*0.15;connor.c.head.rotation.x=Math.abs(Math.sin(t*3.2))*0.25;disco.forEach((l,i)=>{l.color.setHSL((t*0.12+i/2)%1,1,0.55);});});
  r.hot(5.5,-3.9,1.9,()=>GB.connorTilt?'Talk to Connor (he\'s tilted)':'Hang with Connor',()=>connorTalk());
  // Auggie's door (back wall, centre)
  r.b(1.2,2.3,0.1,L(0x6b4a2e),0,1.15,-6.94);const ad=textTex(["AUGGIE'S ROOM","KNOCK (OPSEC)"],{w:512,h:200,size:52,fg:'#1a0a0a',bg:'#f2ead6'});r.plane(1,0.4,ad,0,2.0,-6.87);
  r.hot(0,-6.0,1.4,()=>"Auggie's room",()=>augDoor());
  r.onEnter=()=>{GB.visited=true;G.complete('gobekli');setTimeout(()=>toast(pick(['Incense, banjo, and someone explaining the moon.','Somebody is barefoot. Everyone is barefoot.','The house smells like sage and Trader Joe\'s orange chicken.'])),700);};}

/* ---------- Fraser ---------- */
const FRASER=["You have the whole universe in your hands, and you can just give it to people. Like, right now. Here. Hit this.","Time isn't real, man. Except at Dulce. The Dulce line is very real.","I'm not tall. The ceiling is just humble.","Every person you pass on Trousdale is a whole galaxy, bro. Even the guy on the electric unicycle.","I don't own anything. The couch owns me. It's a reciprocal thing.","You ever look at Tommy Trojan and think, like, he's just holding space for all of us?","Money is just energy that forgot it was energy.","I dropped my midterm into the ocean. Metaphorically. And also literally, I was at Venice.","Gobekli Tepe is eleven thousand years old, man. This house is like a hundred. But spiritually? Same age.","Breathe in through your nose. Out through your heart. Not your mouth. Your heart."];
const STOOP=["I don't listen to music. I listen to the silence between the notes.","I'm getting into film photography. Digital feels dishonest.","I've been reading Bukowski out here. Publicly. On purpose.","This banjo is the only authentic thing in Los Angeles.","I deleted Instagram. I'm only on Substack now. And Instagram.","I only smoke on stoops. Inside it's a habit. On a stoop, it's a ritual.","I'm writing a novel. It's just the word 'Jefferson' ten thousand times.","Honestly I'm not even a student. I just feel like one.","Do you ever feel like 30th Street is watching you? Like, lovingly?","My aura has been beige since September.","I'm in a band. We've never played. That's the concept.","Nobody really KNOWS Auggie Rose. You just experience him."];
function fraserTalk(){const line=pick(FRASER);G.bubble(fraser,line.slice(0,34),4);
  dlg('Fraser','Tall. Blonde. Barefoot. Never alone.',`<div class="who"><div class="av" style="background:#f2c230;color:#1c3f86">FR</div><q>${esc(line)}</q></div><p class="note">The girls on the couch nod like he just said something profound. He might have.</p>`,[
    {t:'Hit the joint',dis:!of21(),pr:of21()?'':'21+',fn:()=>{smoke();return'keep';}},
    {t:'"Got anything stronger?" (mushrooms)',dis:!of21(),pr:of21()?'':'21+',fn:()=>{dlg('Fraser','',`<div class="who"><div class="av" style="background:#f2c230;color:#1c3f86">FR</div><q>Two caps, man. Don't fight it. Whatever shows up, say hi to it.</q></div><p class="note">This is about a minute you can't skip.</p>`,[{t:'Eat them',gold:true,fn:()=>trip()},{t:'"Actually, I\'m good."',alt:true}]);return'keep';}},
    ...(of21()?[]:[{t:'"I\'m not 21. Breathwork?"',fn:()=>{G.advance(20);S.energy=Math.min(100,S.energy+10);G.addSpirit(2);dlg('Fraser','Breathwork',`<div class="who"><div class="av" style="background:#f2c230;color:#1c3f86">FR</div><q>Respect, man. In through the nose… out through the heart… You just got higher than me and you didn't even touch anything. Come to the stoop tonight.</q></div>`,[{t:'"Namaste?"',fn:invite}]);return'keep';}}]),
    {t:'Fight Fraser',fn:()=>{G.fightAnyone('Fraser',{shirt:'#e9e0c9',skin:'#f1d1b5',pants:'#6b5a3a'},{hp:110,drunk:5,quips:['WHOA, MAN!','EVERYTHING IS A CIRCLE!','PEACE! (PUNCH)'],onEnd:w=>toast(w?'Fraser, from the floor: "That was beautiful, man."':'Fraser wins without seeming to try. The girls on the couch clap.')});return'keep';}},
    {t:'"Tell me about the universe."',fn:()=>{G.advance(10);G.addSpirit(0.5);dlg('Fraser','',`<div class="who"><div class="av" style="background:#f2c230;color:#1c3f86">FR</div><q>${esc(pick(FRASER.filter(l=>l!==line)))}</q></div>`,[{t:'"Whoa."',fn:()=>{fraserTalk();return'keep';}},{t:'Back away slowly',alt:true}]);return'keep';}},
    {t:'Leave',alt:true}]);}
function smoke(){G.advance(25);GB.baked=S.gt+150;S.hunger=Math.max(0,S.hunger-18);S.energy=Math.max(0,S.energy-4);G.addSpirit(2);G.sfx('pour');
  dlg('Fraser','Baked',`<div class="who"><div class="av" style="background:#f2c230;color:#1c3f86">FR</div><q>There it is. You feel that? That's the universe noticing you. Also you're going to want a burrito. Come to the stoop tonight, man. The banjo guy is going to change your life. Or not. Both are fine.</q></div><p class="note">Baked for a couple of in-game hours. You're hungrier.</p>`,[{t:'"…Whoa."',gold:true,fn:invite}]);}
function invite(){const h=G.hour();const was=GB.stoopDay;GB.stoopDay=h<1?day()-1:day();G.save();if(was!==GB.stoopDay)setTimeout(()=>G.text('Fraser','stoop party tonight on the gobekli porch. 8pm til the banjo breaks. bring your truest self (and a lighter)'),2500);}
function stoopOn(){const h=G.hour(),d=day();return(d===GB.stoopDay&&h>=20)||(d===GB.stoopDay+1&&h<1);}
G.stoopOn=stoopOn;
// baked: soft, warm vision
const oldPost=G.post;G.post=(dt,t)=>{if(S.gt<GB.baked&&S.buzz<1.9){const s=S.buzz;S.buzz=2.1+Math.sin(t*0.5)*0.2;oldPost(dt,t);S.buzz=s;}else oldPost(dt,t);};

/* ---------- stoop party ---------- */
let stoopDlg=false;
function stoopParty(){if(!stoopOn()){toast('The stoop is empty. Just a single, symbolic cigarette butt.');return;}stoopDlg=true;G.onDlgClose=()=>{stoopDlg=false;};
  const a=pick(STOOP),b=pick(STOOP.filter(x=>x!==a));
  dlg('Stoop party','Gobekli Tepe porch · banjo playing',`<div class="who"><div class="av">☁</div><q>${esc(a)}</q></div><div class="who"><div class="av">☁</div><q>${esc(b)}</q></div><p class="note">Someone's playing banjo. Everyone's smoking. Everyone's saying something.</p>`,[
    {t:'"That\'s so real."',fn:()=>{G.advance(15);G.addSpirit(1.5);toast('Everyone nods. You are now part of the scene.');stoopParty();return'keep';}},
    {t:'"Have you considered being less performative?"',fn:()=>{G.advance(10);toast('Gasps. Then: "That\'s the most performative thing anyone\'s said tonight." Applause.');G.addSpirit(2);stoopParty();return'keep';}},
    {t:'Bum a cigarette',dis:!of21(),pr:of21()?'':'21+',fn:()=>{G.advance(8);if(S.smoke){S.smoke.cigs++;}toast('Someone hands you a hand-rolled cigarette and says "it\'s organic." Press K to smoke.');stoopParty();return'keep';}},
    {t:'Request "Wagon Wheel"',fn:()=>{toast('Banjo guy: "We don\'t do covers. We do interpretations." He plays Wagon Wheel.');G.addSpirit(1);stoopParty();return'keep';}},
    {t:'Head out',alt:true}]);}
// banjo (bluegrass roll in G) when you're near the porch during the party, or sitting in on it
{const CH=[[196,247,294],[196,262,330],[220,294,370],[196,247,294]];const D=392;let acc=0,i=0;
  G.hooks.push((dt)=>{if(!porchPos||!stoopOn()||P.inside==='gobekli'||(P.inside&&!stoopDlg))return;const d=stoopDlg?0:Math.hypot(P.pos.x-porchPos.x,P.pos.z-porchPos.z);if(d>32)return;
    acc+=dt;if(acc<0.2)return;acc=0;const bar=Math.floor(i/16)%4,s=i%8;const ch=CH[bar];const f=[ch[0],ch[1],D,ch[2],ch[1],D,ch[0],D][s];const v=0.07*(1-d/34);G.xtone(f,0.4,'triangle',v);G.xtone(f*2,0.08,'sawtooth',v*0.25);i++;});}

/* ---------- mushrooms: one unskippable psychedelic minute ---------- */
const AUG_SKIN='#f1d1b5';
function trip(){GB.trips++;G.closeDlg();G.setUI(true);G.timeRunsInUI=true;const keepEsc=G.actions.escape;G.actions.escape=()=>{};const tO=G.termOpen,tS=G.termScr;G.termOpen=true;G.termScr='NEWS';G.tripping=true;
  const cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:61;cursor:none';document.body.appendChild(cv);
  const g=cv.getContext('2d');const fit=()=>{cv.width=Math.min(innerWidth,1400);cv.height=Math.round(cv.width*innerHeight/innerWidth);};fit();addEventListener('resize',fit);
  const start=performance.now();let ybN=0,ybT=0,lastSay=0;const bubbles=new Array(100).fill(0);
  const PHR=['you have the whole universe in your hands','and you can just give it to people','the Dulce line is a circle','Traveler knows','fight on… fight on… fight on…','the bricks are breathing','Leavey is open 24 hours because time is fake','everything is a circle, man'];
  const say=t=>{try{if(S.snd===false||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.pitch=0.6+Math.random()*1.3;u.rate=0.8+Math.random()*0.8;u.volume=0.8;speechSynthesis.speak(u);}catch(e){}};
  const augFig=(x,y,s,talk,k)=>{g.save();g.translate(x,y);g.scale(s,s);g.rotate(Math.sin(k)*0.15);g.fillStyle='#ffcc00';g.fillRect(-14,-6,28,30);g.fillStyle=AUG_SKIN;g.fillRect(-11,-30,22,22);g.fillStyle='#990000';g.fillRect(-13,-34,26,7);g.fillRect(-20,-31,9,4);
    g.fillStyle='#1a1a1a';g.fillRect(-7,-23,4,4);g.fillRect(3,-23,4,4);g.fillRect(-5,-14,10,talk?6:2);g.restore();};
  const loop=now=>{const el=(now-start)/1000;const W_=cv.width,H_=cv.height,cx=W_/2,cy=H_/2,t=el;
    if(el<20||el>=40){// kaleidoscope / tunnel
      g.fillStyle=`hsl(${(t*30)%360},70%,${el>=40?12:18}%)`;g.fillRect(0,0,W_,H_);
      for(let w=0;w<12;w++){g.save();g.translate(cx,cy);g.rotate(w/12*Math.PI*2+t*0.3);if(w%2)g.scale(1,-1);
        for(let k=0;k<7;k++){const r=60+k*55+Math.sin(t*2+k)*25;g.fillStyle=`hsla(${(t*60+k*40+w*15)%360},90%,60%,.55)`;g.beginPath();g.arc(r,Math.sin(t+k)*30,14+k*5+Math.sin(t*3+k)*6,0,7);g.fill();}
        g.restore();}
      if(el>=40){for(let k=0;k<14;k++){const rr=((t*120+k*70)%(Math.max(W_,H_)));g.strokeStyle=`hsla(${(k*25+t*50)%360},90%,60%,.6)`;g.lineWidth=6;g.beginPath();g.arc(cx,cy,rr,0,7);g.stroke();}
        for(let e=0;e<9;e++){const ex=cx+Math.cos(e*0.7+t*0.4)*W_*0.35,ey=cy+Math.sin(e*1.3+t*0.3)*H_*0.33;const open=Math.abs(Math.sin(t*1.5+e));g.fillStyle='#fff';g.beginPath();g.ellipse(ex,ey,34,22*open+1,0,0,7);g.fill();g.fillStyle=`hsl(${(e*40+t*90)%360},90%,45%)`;g.beginPath();g.arc(ex,ey,12*open+1,0,7);g.fill();}}
      const ph=PHR[Math.floor(t/3.2)%PHR.length];g.globalAlpha=0.5+0.5*Math.sin(t*2);g.fillStyle='#fff';g.font=`700 ${Math.round(W_/26)}px Georgia`;g.textAlign='center';g.fillText(ph,cx+Math.sin(t)*20,cy+Math.cos(t*0.8)*12);g.globalAlpha=1;}
    else{// 100 Auggie Roses: "yo boss"
      g.fillStyle=`hsl(${280+Math.sin(t)*30},60%,${10+Math.abs(Math.sin(t*4))*6}%)`;g.fillRect(0,0,W_,H_);
      const cols=10,rows=10,cw=W_/cols,rh=(H_-60)/rows;
      for(let i=0;i<100;i++){const c=i%cols,r=Math.floor(i/cols);const x=cw*(c+0.5)+Math.sin(t*3+i)*6,y=60+rh*(r+0.75)+Math.cos(t*4+i*0.7)*5;
        if(bubbles[i]>0)bubbles[i]-=1/60;const talk=bubbles[i]>0;augFig(x,y,Math.min(cw,rh)/48,talk,t*4+i);
        if(talk){g.fillStyle='#fff';g.font=`700 ${Math.max(9,Math.round(rh/6))}px Inter`;g.textAlign='center';g.fillText('yo boss',x,y-rh*0.62);}}
      if(t-ybT>0.06){ybT=t;for(let k=0;k<3;k++){const j=Math.floor(Math.random()*100);if(bubbles[j]<=0){bubbles[j]=0.7;ybN++;}}}
      if(t-lastSay>0.75){lastSay=t;say(pick(['yo boss','yo boss','yo, boss','YO BOSS','yo boss yo boss']));}
      g.fillStyle='#ffcc00';g.font=`700 ${Math.round(W_/16)}px Oswald`;g.textAlign='center';g.globalAlpha=0.35+0.35*Math.abs(Math.sin(t*5));g.fillText('YO BOSS',cx,cy);g.globalAlpha=1;
      g.font='700 18px Inter';g.fillStyle='#fff';g.fillText('yo boss × '+ybN,cx,34);}
    if(el>57){g.fillStyle=`rgba(255,255,255,${(el-57)/3})`;g.fillRect(0,0,W_,H_);}
    g.fillStyle='rgba(255,255,255,.6)';g.font='600 13px Inter';g.textAlign='right';g.fillText(Math.max(0,Math.ceil(60-el))+'s · you can\'t skip this',W_-14,H_-14);
    if(el>=60){cv.remove();removeEventListener('resize',fit);try{window.speechSynthesis&&speechSynthesis.cancel();}catch(e){}G.actions.escape=keepEsc;G.termOpen=tO;G.termScr=tS;G.tripping=false;G.timeRunsInUI=false;G.setUI(false);
      GB.baked=S.gt+200;S.energy=Math.max(0,S.energy-10);G.addSpirit(4);toast('You\'re back on the Gobekli Tepe floor. Fraser is holding your hand. "Welcome home, man."','big');
      setTimeout(()=>{dlg('Fraser','After',`<div class="who"><div class="av" style="background:#f2c230;color:#1c3f86">FR</div><q>A hundred of them? A hundred Auggies? …Yeah. That happens to everybody, man. Stoop party tonight. You need to be around people who get it.</q></div><p class="note">He counted ${ybN} "yo boss"es. You didn't.</p>`,[{t:'"Yo… boss."',gold:true,fn:invite}]);},900);return;}
    requestAnimationFrame(loop);};requestAnimationFrame(loop);}
G.trip=trip;

/* ---------- Auggie's room & pranks ---------- */
const ar=G.room('augroom',"Auggie Rose's room",8,7,3.2,{floor:L(0x8a7a66),wall:L(0xd8d0c0),trim:L(0x6b4a2e),ceil:L(0xf2ead6)});
const FURN=[],CRICKETS=[],ORANGES=[];
{const r=ar;
  const mk=(w,h,d,c,x,y,z)=>{const o=new THREE.Group();const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(c));m.position.y=h/2;o.add(m);o.position.set(x,y,z);r.g.add(o);FURN.push({o,home:[x,z,0]});return o;};
  const bed=mk(1.6,0.5,2.2,0x3d5a7a,-2.6,0,-1.9);const pil=new THREE.Mesh(new THREE.BoxGeometry(1,0.18,0.4),L(0xf2f2f2));pil.position.set(0,0.6,-0.85);bed.add(pil);
  const desk=mk(1.6,0.78,0.7,0x6b4a2e,2.4,0,-2.9);const lap=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.03,0.36),L(0x222222));lap.position.set(0,0.8,0);desk.add(lap);
  const papers=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.35),new THREE.MeshBasicMaterial({map:textTex(['OPSEC','(DRAFT 9)'],{w:256,h:180,size:52,fg:'#1a0a0a',bg:'#fff'})}));papers.rotation.x=-Math.PI/2;papers.position.set(-0.45,0.79,0);desk.add(papers);
  mk(0.5,0.9,0.5,0x2a2a2a,2.3,0,-2.1);mk(1.2,1.1,0.55,0x8a5a3a,-3.3,0,1.6);mk(0.9,0.5,0.9,0x990000,1.9,0,1.6);mk(0.4,1.4,0.4,0xf2c230,3.4,0,1.9);
  r.plane(1.2,1.6,textTex(['OPSEC','IS A','LIFESTYLE'],{w:256,h:340,size:52,fg:'#ffcc00',bg:'#1a1a1a'}),-1,1.8,-3.34);
  r.plane(1.3,0.7,textTex(["ROCK & REILLY'S"],{w:512,h:260,size:60,fg:'#f4e6c0',bg:'#2a1a10',font:'Georgia,serif'}),3.84,1.9,0.4,-Math.PI/2);
  r.plane(0.8,0.6,textTex(['TRAVELER','♥'],{w:256,h:190,size:56,fg:'#990000',bg:'#f2ead6'}),-3.84,1.8,-0.4,Math.PI/2);
  r.light(0xfff0d0,1.0,0,2.9,0);
  for(let i=0;i<14;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.03,0.12),L(0x3a2a10));c.visible=false;r.g.add(c);CRICKETS.push({m:c,x:(Math.random()-0.5)*7,z:(Math.random()-0.5)*6,ph:Math.random()*6,y:0});}
  const OS=[[-2.6,0.62,-1.4],[2.3,0.95,-2.1],[-3.3,1.15,1.6],[0,3.05,0],[1.9,0.55,1.6],[2.9,0.82,-2.9],[-3.7,0.05,-3.2],[0.4,0.05,2.9],[3.4,1.45,1.9]];
  OS.forEach(p=>{const o=new THREE.Mesh(new THREE.SphereGeometry(0.09,10,8),L(0xff8a1a));o.position.set(p[0],p[1],p[2]);o.visible=false;r.g.add(o);ORANGES.push(o);});
  r.upd.push((dt,t)=>{const cr=prankOn('crickets');CRICKETS.forEach(c=>{c.m.visible=cr;if(!cr)return;c.ph+=dt*(2+Math.random());const hop=Math.max(0,Math.sin(c.ph*3))*0.25;c.x=clamp(c.x+Math.cos(c.ph)*dt*0.4,-3.8,3.8);c.z=clamp(c.z+Math.sin(c.ph*0.7)*dt*0.4,-3.3,3.3);c.m.position.set(c.x,0.03+hop,c.z);c.m.rotation.y=c.ph;});
    if(cr&&P.inside==='augroom'&&Math.random()<dt*1.6)G.chirp(0.04);
    const or=prankOn('oranges');ORANGES.forEach(o=>o.visible=or);});
  r.hot(0,0.4,2.6,()=>'Prank Auggie',()=>prankMenu());
  r.onEnter=()=>applyFurniture();}
// the room's built-in exit goes back into the house, not out to campus
G.readyQ.push(()=>{const h=G.hotspots.find(h=>h.room==='augroom'&&h.x===ar.ox&&Math.abs(h.z-(ar.D/2-0.9))<0.01);if(h){h.label=()=>'Back to the house';h.fn=()=>backToHouse();}});
function intoAugRoom(){G.fade(()=>{ar.out=gr.out;P.inside='augroom';P.pos.set(ar.ox,0,ar.D/2-2.2);P.vel.set(0,0,0);P.yaw=Math.PI;G.cam.cy=0;applyFurniture();toast("Auggie Rose's room. It smells like Axe and paranoia.");});}
function backToHouse(){G.fade(()=>{P.inside='gobekli';P.pos.set(gr.ox,0,-5.3);P.vel.set(0,0,0);P.yaw=0;G.cam.cy=Math.PI;});}
const augHome=()=>{const h=G.hour();return h>=2.5&&h<11;};
function augDoor(){if(augHome()){dlg("Auggie's door",'Locked',`<p>You hear snoring. Then, very clearly, in his sleep: "…yo boss… opsec… the oranges…"</p><p class="note">Auggie's home from about 2:30am to 11am. The rest of the time he's at Rock's (or scheming).</p>`,[{t:'Wait until 11am',fn:()=>G.waitUntil(11)},{t:'Leave him be',alt:true}]);return;}
  intoAugRoom();}
const prankOn=k=>{const d=GB.pranks[k];return d!=null&&day()-d<=1;};
function applyFurniture(){const moved=prankOn('furniture');FURN.forEach((f,i)=>{if(moved){const j=(i+2)%FURN.length;const h=FURN[j].home;f.o.position.set(h[0]*0.8+0.4,0,h[1]*0.8-0.3);f.o.rotation.y=(i%2?Math.PI/2:Math.PI)+(i*0.3);if(i===2)f.o.rotation.z=Math.PI;}else{f.o.position.set(f.home[0],0,f.home[1]);f.o.rotation.set(0,0,0);}});}
const PRANKS={crickets:['Release a box of 200 crickets','$9 at the pet store on Vermont',9,'You open the box. They are everywhere instantly. Chirp.','there are CRICKETS in my room. dozens. they chirp in morse code. i checked. it spells "yo boss". this is a psy-op'],
  furniture:['Move all of his furniture','Free. Takes a while.',0,'Bed by the door. Desk on the wrong wall. Chair upside down. Subtle.','all my furniture moved. every piece. 2 feet. classic government. they want me to think im crazy. im not crazy. yo boss'],
  oranges:['Hide oranges all over the room','$7 bag from Trader Joe\'s',7,'One in the pillowcase. One on the ceiling fan. One in a shoe. Several in places he will never find.','found an orange in my pillowcase. and my shoe. and on the FAN. citrus is a known surveillance vector boss look it up. dont look it up they will know']};
function prankMenu(){dlg("Auggie's room","He's at Rock's. Probably.",`<p>A mattress on a frame, a desk covered in printouts titled "OPSEC (DRAFT 9)", a coaster collection, and a framed photo of Traveler.</p><p class="note">Pranks last until Auggie "secures the perimeter" (about a day).</p>`,
  Object.keys(PRANKS).map(k=>({t:prankOn(k)?PRANKS[k][0]+' ✓':PRANKS[k][0],pr:PRANKS[k][1],dis:prankOn(k),fn:()=>{doPrank(k);return'keep';}})).concat([{t:'Leave it',alt:true}]));}
function doPrank(k){const p=PRANKS[k];if(p[2]&&G.debit)G.debit(p[2],'Prank supplies');G.advance(15);GB.pranks[k]=day();if(k==='furniture')applyFurniture();if(k==='crickets')G.chirp(0.07);G.addSpirit(2);
  const first=!GB.pranked;GB.pranked=true;GB.lastGovText=S.gt;G.save();toast(p[3],'big');
  setTimeout(()=>G.text('Auggie Rose',p[4]),first?9000:6000);if(first){setTimeout(()=>G.text('Auggie Rose','im being serious. the government has been testing my opsec. consistently. i will be calling you more. for security reasons'),20000);nextCall=performance.now()+75000;}
  prankMenu();}
// ongoing paranoia texts
const GOV=['update: the government is still testing my opsec. consistently. like every day. its honestly impressive','i put tape on my door. if the tape moves i know. the tape moved. i moved it. testing the tape','do u think the CIA has a fruit division','fraser says "nobody moves anything man the desk moves itself". thats not a no','connor says he heard nothing. connor was DJing. connor is a suspect','sleeping in the bathtub tonight. bathtubs are a faraday cage. probably','they got to the crickets. the crickets work for them now','new opsec rule: i only eat fruit i peel myself. trust nothing with a rind'];
G.hooks.push(()=>{if(!GB.pranked)return;if(S.gt-GB.lastGovText>240+((GB.lastGovText*7)%120)){GB.lastGovText=S.gt;G.text('Auggie Rose',pick(GOV));}});
// one-minute prank calls (more often than his usual calls)
const PCALL=["Yo boss. Somebody's been in my room. I'm not saying it's the government. I'm saying it's not NOT the government.","The crickets, boss. They chirp in Morse code. It spells 'yo boss.' Who taught them that? Not me. Probably me.","All my furniture moved. Two feet. Every piece. That's a message. That's a FEDERAL message.","I found an orange in my shoe. Citrus is a known surveillance vector. Don't look it up. They'll know you looked.","They're testing my OpSec. Consistently. It's like a midterm that never ends, boss.","Do you think the CIA has a Department of Oranges? Be honest. You'd tell me. Right?","I asked Fraser if he moved my desk. He said time isn't real. That is NOT an alibi.","If you hear chirping on this call, that's not me. That's them. Or the crickets. Same thing now.","I'm sleeping in the bathtub tonight. Faraday cage. Probably. I'm bringing an orange. For leverage.","Okay. I have to go secure the perimeter. The perimeter is my room. It's a small perimeter. Yo boss.","Wait, one more thing. Are YOU the government? …Haha. …Are you though. Yo boss.","Okay, bye. Love you. OpSec. Yo boss."];
let nextCall=Infinity,callOn=false;
function prankCall(){if(callOn||!G.isStarted()||G.tripping||$('dlg').classList.contains('on')||G.termOpen||P.inside==='rocks')return false;callOn=true;
  const ring=setInterval(()=>{G.sfx('ding');setTimeout(()=>G.sfx('ding'),180);},1300);
  dlg('Incoming call','Auggie Rose · about your room… his room',`<div style="text-align:center;padding:10px 0"><div class="av" style="width:96px;height:96px;margin:0 auto 10px;border-radius:50%;background:#990000;border:3px solid #ffcc00;display:grid;place-items:center;font:700 38px Oswald">AR</div><b style="font:700 24px Oswald">Auggie Rose</b><div class="note">mobile · this is about the pranks. he doesn't know it was you.</div></div>`,[
    {t:'Answer',gold:true,fn:()=>{clearInterval(ring);G.onDlgClose=null;callScreen();return'keep';}},
    {t:'Decline',alt:true,fn:()=>{clearInterval(ring);callOn=false;setTimeout(()=>G.text('Auggie Rose',pick(['declined. smart. phones are compromised. call me back from a different phone','ok text only. they cant read texts. (they can read texts)','u declined. are YOU the government boss'])),5000);}}]);
  G.onDlgClose=()=>{clearInterval(ring);callOn=false;};return true;}
function callScreen(){const total=60;let i=0;const start=performance.now();const keepEsc=G.actions.escape;G.actions.escape=()=>toast('Auggie: "Don\'t hang up. They can hear you hang up."');G.timeRunsInUI=true;
  dlg('On call · Auggie Rose','One minute. Unskippable. He sounds out of breath.',`<div style="text-align:center"><div class="av" style="width:84px;height:84px;margin:4px auto 8px;border-radius:50%;background:#990000;border:3px solid #ffcc00;display:grid;place-items:center;font:700 32px Oswald">AR</div><div style="font:700 28px Oswald" id="pcT">0:00 / 1:00</div><p id="pcL" style="font-size:17px;min-height:78px;font-style:italic"></p><div class="note">*chirp* (in the background)</div></div>`);
  const say=()=>{const el=$('pcL');if(el)el.textContent='"'+PCALL[Math.min(i,PCALL.length-1)]+'"';i++;for(let k=0;k<4;k++)setTimeout(()=>G.sfx('hic'),k*140);if(Math.random()<0.5)G.chirp(0.03);};say();
  const tick=()=>{if(!$('pcT')){finish();return;}const el=(performance.now()-start)/1000;$('pcT').textContent='0:'+String(Math.floor(el)).padStart(2,'0')+' / 1:00';if(el>=i*(total/PCALL.length))say();
    if(el>=total){finish();dlg('Call ended','1:00 with Auggie Rose',`<p>He hung up to "go eat all the oranges so they can't use them." You did this. You know you did this.</p>`,[{t:'Feel nothing',gold:true,fn:()=>G.addSpirit(1)}]);return;}requestAnimationFrame(tick);};
  const finish=()=>{G.actions.escape=keepEsc;G.timeRunsInUI=false;callOn=false;};requestAnimationFrame(tick);}
G.hooks.push(()=>{if(!GB.pranked||!G.isStarted())return;const now=performance.now();if(nextCall===Infinity)nextCall=now+120000;if(now<nextCall)return;nextCall=prankCall()?now+150000+Math.random()*90000:now+12000;});

/* ---------- Connor ---------- */
const SONGS=["That's Amore","Ain't That a Kick in the Head","Everybody Loves Somebody","Volare","Memories Are Made of This","Sway","Return to Me"];
function connorTalk(){const tilted=GB.connorTilt;
  dlg('Connor','DJ booth · Gobekli Tepe',`<div class="who"><div class="av" style="background:#2b3a55">CO</div><q>${tilted?'Oh, NOW you want to hang out. Cool. Cool cool cool. Watch your step out there. *chirp*':GB.connorDone?'Back for more? Dean Martin or the set. One minute minimum. You know the rules.':'Yo. Two options. We sing some Dean Martin, or you dance to my set. One minute minimum. I will know if you bail. And you do NOT want me to know.'}</q></div>`,[
    {t:'Sing Dean Martin with him',gold:true,fn:()=>{sing();return'keep';}},
    {t:'Dance to his set',fn:()=>{djDance();return'keep';}},
    {t:'Fight Connor',fn:()=>{G.fightAnyone('Connor',{shirt:'#2b3a55',skin:'#f1d1b5',pants:'#c9b48a'},{hp:110,quips:['THAT\'S AMORE!','DROP THE BEAT!','LICENSED TO DJ!'],onEnd:w=>{if(w)tilt('You beat up Connor.');else toast('Connor wins and puts on a victory song. It is Dean Martin.');}});return'keep';}},
    {t:'"Not right now, man."',alt:true,fn:()=>{if(!tilted)tilt('You said no to Connor.');}}]);}
function tilt(why){if(GB.connorTilt)return;GB.connorTilt=true;GB.tiltAt=S.gt;G.save();G.sfx('err');toast(why+' Connor is tilted. He has dedicated his life to pranking you.','big');
  setTimeout(()=>G.text('Connor','ok. noted. you have no idea what you just started. listen closely. *chirp*'),5000);nextSlip=performance.now()+45000;}
function done(kind,score){GB.connorDone++;G.addSpirit(4);G.save();G.sfx('fanfare');
  dlg('Connor','',`<div class="who"><div class="av" style="background:#2b3a55">CO</div><q>${GB.connorTilt?'Respect. Still pranking you though. That\'s a lifetime commitment.':kind==='sing'?(score>0.6?'Dino would be PROUD. That harmony? Chills. We\'re doing a residency.':'You were flat the whole time and I loved every second.'):(score>0.6?'You FELT that drop. I saw you feel it.':'You danced like nobody was watching. Everybody was watching.')}</q></div>`,[{t:'"Again sometime."',gold:true}]);}
function sing(){let el=0,inBand=0,hold=false,fin=false;const song=pick(SONGS);const start=performance.now();
  dlg('Dean Martin with Connor','"'+song+'" · hold Space (or press and hold) to raise your pitch',`<canvas id="mg" width="640" height="320"></canvas><div class="opts" style="flex-direction:row"><button class="btn" id="hold" style="flex:1">Hold to sing higher</button><button class="btn gold" id="fin" disabled>Finish (after 1:00)</button></div><p id="mgt">Stay in Connor's gold band. Bailing before a minute will tilt him.</p>`,[{t:'Stop singing',alt:true}]);
  const cv=$('mg'),g=cv.getContext('2d');let y=160,vy=0;const tr=[];
  const kd=e=>{if(e.code==='Space'){hold=true;e.preventDefault();}},ku=e=>{if(e.code==='Space')hold=false;};addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
  const hb=$('hold');hb.onpointerdown=e=>{e.preventDefault();hold=true;};hb.onpointerup=hb.onpointerleave=()=>hold=false;
  const cleanup=()=>{removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);};
  G.onDlgClose=()=>{cleanup();if(!fin){if(el<60)tilt('You stopped singing before a minute.');}};
  $('fin').onclick=()=>{fin=true;cleanup();G.onDlgClose=null;done('sing',el>0?inBand/el:0);};
  let last=performance.now(),noteT=0,chordT=0,ci=0;
  const loop=now=>{if(!document.body.contains(cv))return;const dt=Math.min(0.05,(now-last)/1000);last=now;el=(now-start)/1000;
    const target=160+Math.sin(el*0.9)*70+Math.sin(el*2.3)*25;vy+=(hold?-520:420)*dt;vy*=0.9;y=clamp(y+vy*dt,30,290);const ok=Math.abs(y-target)<26;if(ok)inBand+=dt;
    tr.push([el,y,ok]);while(tr.length&&el-tr[0][0]>4)tr.shift();
    noteT-=dt;if(hold&&noteT<=0){noteT=0.22;G.xtone(220+(290-y)*2.2,0.25,'sine',0.05);}chordT-=dt;if(chordT<=0){chordT=0.5;const C=[[262,330,392],[220,277,330],[294,349,440],[196,247,294]][Math.floor(ci/4)%4];ci++;C.forEach(f=>G.xtone(f/2,0.35,'triangle',0.03));}
    g.fillStyle='#1c1426';g.fillRect(0,0,640,320);g.fillStyle='rgba(242,194,48,.25)';g.beginPath();for(let x=0;x<=640;x+=8){const te=el+(x-160)/160;const ty=160+Math.sin(te*0.9)*70+Math.sin(te*2.3)*25;x?g.lineTo(x,ty-26):g.moveTo(x,ty-26);}for(let x=640;x>=0;x-=8){const te=el+(x-160)/160;const ty=160+Math.sin(te*0.9)*70+Math.sin(te*2.3)*25;g.lineTo(x,ty+26);}g.closePath();g.fill();
    g.fillStyle='#7dc9ff';for(const p of tr){g.globalAlpha=p[2]?0.9:0.35;g.fillRect(160-(el-p[0])*160,p[1]-3,4,6);}g.globalAlpha=1;g.beginPath();g.arc(160,y,9,0,7);g.fillStyle=ok?'#7fc65a':'#ff6b6b';g.fill();
    g.fillStyle='#fff';g.font='700 22px Oswald';g.textAlign='left';g.fillText(Math.floor(el/60)+':'+String(Math.floor(el%60)).padStart(2,'0')+(el<60?' / 1:00 minimum':' ✓'),14,30);g.textAlign='right';g.fillText('In tune '+Math.round(el?inBand/el*100:0)+'%',626,30);
    g.textAlign='center';g.font='italic 600 15px Georgia';g.fillStyle='#f2c230';g.fillText('♪ you and Connor croon "'+song+'" ♪',320,308);
    if(el>=60&&$('fin').disabled){$('fin').disabled=false;toast('A full minute. Connor is beaming. Finish whenever.');}
    requestAnimationFrame(loop);};requestAnimationFrame(loop);}
function djDance(){const lanes=['←','↓','↑','→'],LX=[200,280,360,440],HY=270;const notes=[];let t=0,hits=0,tot=0,fin=false,combo=0;let nextN=1;
  dlg("Connor's set",'Arrow keys / WASD or tap the lanes',`<canvas id="mg" width="640" height="320"></canvas><div class="opts"><button class="btn gold" id="fin" disabled>Finish (after 1:00)</button></div><p id="mgt">Keep dancing for at least a minute. Leaving early will tilt him.</p>`,[{t:'Stop dancing',alt:true}]);
  const cv=$('mg'),g=cv.getContext('2d');
  const hit=l=>{let b=null,bd=0.17;for(const n of notes){if(n.l!==l||n.h||n.m)continue;const d=Math.abs(n.t-t);if(d<bd){bd=d;b=n;}}if(b){b.h=true;hits++;combo++;G.sfx('click');}else combo=0;};
  const map={ArrowLeft:0,KeyA:0,ArrowDown:1,KeyS:1,ArrowUp:2,KeyW:2,ArrowRight:3,KeyD:3};G.mgKey=k=>{if(k in map)hit(map[k]);};
  cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*640;let l=0,bd=1e9;LX.forEach((lx,i)=>{if(Math.abs(lx-x)<bd){bd=Math.abs(lx-x);l=i;}});hit(l);});
  G.onDlgClose=()=>{G.mgKey=null;if(!fin&&t<60)tilt('You walked off the dance floor before a minute.');};
  $('fin').onclick=()=>{fin=true;G.mgKey=null;G.onDlgClose=null;done('dance',tot?hits/tot:0);};
  let last=performance.now(),beat=0;const loop=now=>{if(!document.body.contains(cv))return;const dt=Math.min(0.05,(now-last)/1000);last=now;t+=dt;
    while(nextN<t+2){notes.push({t:nextN,l:Math.floor(Math.random()*4)});tot++;nextN+=0.45+Math.random()*0.3;}
    beat-=dt;if(beat<=0){beat=0.48;G.xtone(55,0.22,'sine',0.25);G.xtone(110,0.05,'square',0.02);}
    g.fillStyle='#0b0716';g.fillRect(0,0,640,320);for(let i=0;i<4;i++){g.fillStyle=`hsla(${(t*60+i*90)%360},80%,50%,.14)`;g.fillRect(LX[i]-32,0,64,320);}
    g.strokeStyle='#ffcc00';g.lineWidth=3;g.beginPath();g.moveTo(150,HY);g.lineTo(490,HY);g.stroke();g.font='700 32px Inter';g.textAlign='center';
    for(let i=0;i<4;i++){g.fillStyle='#ffffff44';g.fillText(lanes[i],LX[i],HY+12);}
    for(const n of notes){if(n.h)continue;if(t-n.t>0.18)n.m=true;if(n.m)continue;const y=HY-(n.t-t)*260;if(y<-30)continue;g.fillStyle=['#ff4d6d','#4dd2ff','#7fc65a','#ffcc00'][n.l];g.fillText(lanes[n.l],LX[n.l],y+12);}
    while(notes.length>60&&(notes[0].h||notes[0].m))notes.shift();
    g.fillStyle='#fff';g.font='700 20px Oswald';g.textAlign='left';g.fillText(Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+(t<60?' / 1:00 minimum':' ✓'),14,28);g.textAlign='right';g.fillText('COMBO '+combo,626,28);
    if(t>=60&&$('fin').disabled){$('fin').disabled=false;toast('A full minute. Connor points at you from the booth.');}
    requestAnimationFrame(loop);};requestAnimationFrame(loop);}
G.connorTalk=connorTalk;

/* ---------- Connor's revenge: crickets everywhere, banana peels ---------- */
let nextChirp=0,nextSlip=Infinity,fall=0;const peels=[];
const peelG=new THREE.TorusGeometry(0.13,0.045,6,10,Math.PI*1.2),peelM=L(0xf2d43a);
G.hooks.push((dt)=>{const now=performance.now();if(GB.connorTilt&&G.isStarted()){
    if(now>nextChirp){nextChirp=now+7000+Math.random()*11000;if(!G.tripping)G.chirp(0.035);}
    if(nextSlip===Infinity)nextSlip=now+60000;
    const ui=$('dlg').classList.contains('on');const moving=Math.hypot(P.vel.x,P.vel.z)>1.5;
    if(now>nextSlip&&!ui&&!P.car&&!P.bike&&!P.climbing&&!P.swing&&moving&&!G.tripping){nextSlip=now+55000+Math.random()*75000;
      const m=new THREE.Mesh(peelG,peelM);m.rotation.x=-Math.PI/2;m.position.set(P.pos.x,P.pos.y+0.03,P.pos.z);scene.add(m);peels.push({m,t:9});
      P.vel.set(Math.sin(P.yaw)*5,4.2,Math.cos(P.yaw)*5);P.onG=false;P.squash=0.5;P.winded=1.6;fall=1.4;S.energy=Math.max(0,S.energy-2);G.sfx('err');
      toast(pick(['You slip on a banana peel. Somewhere, Connor laughs.','BANANA PEEL. You go fully horizontal. A crowd applauds.','Another banana. Where are they COMING from. (Connor.)','You slip. A cricket chirps. Connor sends a single "🍌".']),'big');
      if(Math.random()<0.4)setTimeout(()=>G.text('Connor','🍌'),3000);}}
  if(fall>0&&G.playerG){fall-=dt;G.playerG.rotation.x=fall>0.5?-1.35*Math.min(1,(1.4-fall)*5):-1.35*fall/0.5;if(fall<=0)G.playerG.rotation.x=0;}
  for(let i=peels.length-1;i>=0;i--){peels[i].t-=dt;if(peels[i].t<=0){scene.remove(peels[i].m);peels.splice(i,1);}}});

/* ---------- place hooks ---------- */
const prevAct=G.placeAct;G.placeAct=p=>{if(p.id==='gobekli'){if(P.bike){toast('Hop off the bike first (E).');return;}
    if(stoopOn())dlg('Gobekli Tepe','1236 W 30th St',`<p>The porch is full. Banjo. Smoke. Somebody is saying "authentically" for the third time.</p>`,[{t:'Join the stoop party',gold:true,fn:()=>{stoopParty();return'keep';}},{t:'Go inside',fn:()=>G.enter('gobekli')},{t:'Leave',alt:true}]);
    else G.enter('gobekli');return;}
  prevAct(p);};
G.placeVerb=(f=>p=>p.id==='gobekli'?(stoopOn()?'Gobekli Tepe · stoop party':'Enter Gobekli Tepe'):f(p))(G.placeVerb);
}
