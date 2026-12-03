{
'use strict';
/* Scooter kids who send you flying, SEBI (only ever on grass, always grounding, biomechanics + handstands),
   and fake Goyard bags all over Trousdale. */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,clamp,lerp,pip}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL;const pick=a=>a[Math.floor(Math.random()*a.length)];
const L=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:c},o));

/* ---------- player tumble (shared) ---------- */
let tumble=0,tumbleAxis=1;
G.launchPlayer=(vx,vz,up,why)=>{if(P.car)return;if(P.bike){P.bike=false;G.bike.position.copy(P.pos);G.bike.rotation.z=1.3;}P.swing=null;P.zip=null;P.climbing=false;
  P.vel.set(vx,up,vz);P.onG=false;P.pos.y+=0.2;tumble=1.3;tumbleAxis=Math.random()<0.5?1:-1;S.energy=Math.max(0,S.energy-3);G.sfx('err');if(why)toast(why,'big');};
G.hooks.push(dt=>{if(tumble>0&&G.playerG){tumble-=dt;const k=1-tumble/1.3;G.playerG.rotation.x=tumble>0?tumbleAxis*k*Math.PI*2.2:0;if(tumble<=0)G.playerG.rotation.x=0;}});

/* ---------- SCOOTERS ---------- */
G.readyQ.push(()=>{const camp=G.campusPolys||[];
  const paths=W.roadPolys.filter(r=>r.t==='f'&&r.w>=2.5&&r.p.length>=2).map(r=>{let Ln=0;const cum=[0];for(let i=1;i<r.p.length;i++){Ln+=Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]);cum.push(Ln);}return{p:r.p,cum,L:Ln};})
    .filter(q=>q.L>40&&camp.some(c=>pip(q.p[0][0],q.p[0][1],c)));
  if(!paths.length)return;
  const posAt=(pa,s)=>{const c=pa.cum;let k=1;while(k<c.length-1&&c[k]<s)k++;const a=pa.p[k-1],b=pa.p[k];const f=(s-c[k-1])/((c[k]-c[k-1])||1);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[0]-a[0],b[1]-a[1])];};
  const R=[];const N=16;
  for(let i=0;i<N;i++){const c=G.makeChar({skin:i%5,hair:(i*3)%6,hs:i%4,shirt:(i*2)%6,pants:i%5,hat:i%4===0?3:i%4===2?1:0,build:i%3});
    const sc=new THREE.Group();const deck=new THREE.Mesh(new THREE.BoxGeometry(0.18,0.06,0.95),L(0x1d1d1f));deck.position.y=0.12;sc.add(deck);
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,1.05,6),L(0x2f2f2f));stem.position.set(0,0.62,0.42);stem.rotation.x=-0.12;sc.add(stem);
    const bar=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.04,0.04),L(0x2f2f2f));bar.position.set(0,1.13,0.36);sc.add(bar);
    const acc=[0x7fc65a,0xff7a1a,0x2bb3e0,0xff4fa0][i%4];[0.4,-0.4].forEach(z=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.06,12),L(0x111111));w.rotation.z=Math.PI/2;w.position.set(0,0.1,z);sc.add(w);});
    const lt=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.04,0.02),L(acc,{emissive:acc,emissiveIntensity:0.8}));lt.position.set(0,1.0,0.47);sc.add(lt);
    const g=new THREE.Group();g.add(sc);c.g.position.set(0,0.15,-0.05);g.add(c.g);c.lLeg.rotation.x=0.15;c.rLeg.rotation.x=-0.25;c.lArm.rotation.x=c.rArm.rotation.x=-1.1;scene.add(g);
    const pa=paths[(i*37)%paths.length];R.push({g,c,pa,s:Math.random()*pa.L,d:Math.random()<0.5?1:-1,v:6+Math.random()*2.5,stop:0,cool:0,swerve:Math.random()*6});}
  G.scooters=R;
  const LINES=['A scooter kid clips you at full speed. You fly.','SCOOTER. You are airborne. The rider yells "MY BAD" without slowing down.','You get absolutely sent by a Lime. Somewhere, a tour group gasps.','A scooter comes out of nowhere on Trousdale. You do a full rotation. 8/10 landing.','"ON YOUR LEFT—" too late. You\'re on the ground.'];
  G.hooks.push((dt,t)=>{const h=G.hour();const on=!P.inside&&h>=7&&h<23;
    for(const r of R){r.g.visible=on;if(!on)continue;if(r.cool>0)r.cool-=dt;
      if(r.stop>0){r.stop-=dt;}else{r.s+=r.d*r.v*dt;if(r.s>r.pa.L||r.s<0){r.pa=paths[Math.floor(Math.random()*paths.length)];r.d=Math.random()<0.5?1:-1;r.s=r.d>0?0:r.pa.L;}}
      const p=posAt(r.pa,clamp(r.s,0,r.pa.L));const sw=Math.sin(t*1.3+r.swerve)*0.8;const yaw=p[2]+(r.d<0?Math.PI:0);
      const ox=Math.cos(yaw)*sw,oz=-Math.sin(yaw)*sw;r.g.position.set(p[0]+ox,0,p[1]+oz);r.g.rotation.y=yaw;r.g.rotation.z=Math.sin(t*1.3+r.swerve)*0.06;
      // hit check
      if(r.stop<=0&&r.cool<=0&&!P.car&&P.pos.y<1.2&&tumble<=0){const dx=P.pos.x-r.g.position.x,dz=P.pos.z-r.g.position.z;const d=Math.hypot(dx,dz);
        if(d<1.05){const fx=Math.sin(yaw),fz=Math.cos(yaw);const ax=dx/(d||1),az=dz/(d||1);G.launchPlayer(fx*r.v*1.6+ax*4,fz*r.v*1.6+az*4,8.5+Math.random()*2,pick(LINES));r.cool=4;r.stop=0.9;G.bubble(r,pick(['MY BAD!!','SORRY BRO','ON YOUR LEFT','bro was in the bike lane']),2.5);G.addSpirit(-0.5);}
        else if(d<6&&Math.random()<dt*0.6)G.sfx('ding');}}});});

/* ---------- SEBI: only on grass, always grounding ---------- */
let sebi=null;
G.readyQ.push(()=>{const camp=G.campusPolys||[];const polys=W.WD.A.filter(a=>a[0]==='g'||a[0]==='f').map(a=>W.unflat(a[1])).filter(p=>{const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cz=p.reduce((s,q)=>s+q[1],0)/p.length;return camp.some(c=>pip(cx,cz,c));});
  const area=p=>{let a=0;for(let i=0;i<p.length;i++){const j=(i+1)%p.length;a+=p[i][0]*p[j][1]-p[j][0]*p[i][1];}return Math.abs(a)/2;};
  const grass=polys.filter(p=>area(p)>250).sort((a,b)=>Math.hypot(a[0][0]-PL.mccarthy.x,a[0][1]-PL.mccarthy.z)-Math.hypot(b[0][0]-PL.mccarthy.x,b[0][1]-PL.mccarthy.z));
  if(!grass.length)return;
  const spotIn=p=>{const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);for(let k=0;k<60;k++){const x=lerp(Math.min(...xs),Math.max(...xs),Math.random()),z=lerp(Math.min(...zs),Math.max(...zs),Math.random());if(pip(x,z,p)&&!W.nearBld(x,z).some(j=>pip(x,z,W.bld[j].p)))return[x,z];}const cx=xs.reduce((a,b)=>a+b)/xs.length,cz=zs.reduce((a,b)=>a+b)/zs.length;return[cx,cz];};
  const c=G.makeChar({skin:1,hair:3,hs:1,shirtC:'#e8e2d2',pantsC:'#6b7a5a',hat:0,build:1});[c.lLeg,c.rLeg].forEach(l=>{const sh=l.children[1];if(sh)sh.material=L(0xe0b18e);});
  scene.add(c.g);const nm=W.label('Sebi',0,2.6,0,{max:60,k:0.75,fg:'#8ee07a'});scene.remove(nm);c.g.add(nm);nm.position.set(0,2.5,0);
  sebi={c,g:c.g,grass,spotIn,poly:grass[0],mode:'ground',hand:0,lastDay:-1,ph:0};const sp=spotIn(grass[0]);c.g.position.set(sp[0],0,sp[1]);
  G.sebi=sebi;
  G.hotspots.push({r:2.8,pos:()=>sebi.g.visible?[sebi.g.position.x,sebi.g.position.z]:[1e6,1e6],label:()=>'Talk to Sebi (he\'s grounding)',fn:()=>sebiTalk()});
  G.hooks.push((dt,t)=>{const d=Math.floor(S.gt/1440);sebi.g.visible=!P.inside;if(!sebi.g.visible)return;
    // moves to a new patch of grass a few times a day (never leaves grass)
    const slot=d*4+Math.floor(G.hour()/6);if(slot!==sebi.lastDay){sebi.lastDay=slot;sebi.poly=slot%3===0?grass[0]:grass[slot%grass.length];const s2=spotIn(sebi.poly);sebi.g.position.set(s2[0],0,s2[1]);}
    sebi.ph+=dt;const c=sebi.c;
    if(sebi.hand>0){sebi.hand-=dt;const up=clamp(Math.min((9-sebi.hand)*1.6,sebi.hand*2),0,1);sebi.g.rotation.x=Math.PI*up;sebi.g.position.y=up*1.85;c.lArm.rotation.x=c.rArm.rotation.x=-3.1;c.lLeg.rotation.x=Math.sin(t*2)*0.15;c.rLeg.rotation.x=-Math.sin(t*2)*0.15;sebi.g.rotation.z=Math.sin(t*1.7)*0.07;
      if(sebi.hand<=0){sebi.g.rotation.x=0;sebi.g.rotation.z=0;sebi.g.position.y=0;}}
    else{const breathe=Math.sin(sebi.ph*0.8);c.lArm.rotation.z=0.9+breathe*0.08;c.rArm.rotation.z=-0.9-breathe*0.08;c.lArm.rotation.x=c.rArm.rotation.x=-0.2;c.head.rotation.x=-0.25;c.lLeg.rotation.x=c.rLeg.rotation.x=0;
      const dx=P.pos.x-sebi.g.position.x,dz=P.pos.z-sebi.g.position.z;if(Math.hypot(dx,dz)<5)sebi.g.rotation.y=Math.atan2(dx,dz);}});});
const BIO=["Your feet have 26 bones each, bro. Shoes are a cast. You're walking around in two casts.","Ground reaction force. Every step, the earth pushes back on you. Most people don't even say thank you.","Proprioception is your body knowing where it is in space. Mine knows exactly. It's right here. On the grass.","Fascia is one continuous web, head to toe. Tight calves? That's your scalp's fault. Probably.","Your center of mass sits just in front of your sacrum. Mine's a little lower. From all the grounding.","The posterior chain is the most underrated team on campus. Glutes, hamstrings, erectors. Fight On, posterior chain.","Barefoot gait means you land midfoot, not heel. Heel striking is basically a micro car crash, every step.","Handstands are just standing, but with better leverage. Gravity's the same. You're just disagreeing with it.","Hip flexors get short from sitting in Leavey for eight hours. Then you wonder why your back hurts. It's the chairs, bro.","The tibialis anterior is the shin muscle nobody trains. I train it. On grass. Barefoot. Obviously.","Wrist extension is the gateway to inversion. You gotta earn the handstand at the wrist first.","Concrete has zero give. Grass has give. Your joints can feel the difference. Mine send me thank-you notes."];
function sebiTalk(){const s=G.sebi;if(!s)return;s.hand=9;G.addSpirit(0.4);
  dlg('Sebi','On the grass · barefoot · grounding',`<div class="who"><div class="av" style="background:#5a8a3a">SB</div><q>${esc(pick(BIO))}</q></div><p class="note">He kicks up into a handstand mid-sentence and keeps talking upside down.</p>`,[
    {t:'"Tell me more about biomechanics."',fn:()=>{s.hand=9;dlg('Sebi','Upside down',`<div class="who"><div class="av" style="background:#5a8a3a">SB</div><q>${esc(pick(BIO))} …Hold on, I'm going to switch to one arm.</q></div>`,[{t:'"Keep going."',fn:()=>{sebiTalk();return'keep';}},{t:'Back away slowly',alt:true}]);return'keep';}},
    {t:'Ground with Sebi (20 min)',fn:()=>{if(P.bike){toast('Get off the bike. Feet on grass.');return;}G.advance(20);S.energy=Math.min(100,S.energy+12);S.buzz=Math.max(0,S.buzz-0.4);G.addSpirit(2);toast('Shoes off. Feet on grass. Sebi breathes with you. You feel weirdly great.','big');}},
    {t:'Try a handstand next to him',gold:true,fn:()=>{handstand();return'keep';}},
    {t:'Fight Sebi',fn:()=>{G.fightAnyone('Sebi',{shirt:'#e8e2d2',skin:'#e0b18e',pants:'#6b7a5a'},{hp:120,drunk:0,quips:['FEEL THE GROUND!','GROUND REACTION FORCE!','PROPRIOCEPTION!','FASCIA!'],onEnd:w=>toast(w?'Sebi lies back on the grass. "Good energy transfer, bro."':'Sebi pins you with perfect leverage. "Biomechanics, bro."')});return'keep';}},
    {t:'Leave',alt:true}]);}
function handstand(){const LIM=10;let tilt=0,vel=0,el=0,done=false,inp=0;
  dlg('Handstand','A / D (or the buttons) to stay balanced for 10 seconds',`<canvas id="mg" width="640" height="300"></canvas><div class="opts" style="flex-direction:row"><button class="btn" id="hsL" style="flex:1">◀ Lean</button><button class="btn" id="hsR" style="flex:1">Lean ▶</button></div><p id="mgt">Sebi: "Stack your joints. Wrists, elbows, shoulders, hips. Breathe."</p>`,[{t:'Come down',alt:true}]);
  const cv=$('mg'),g=cv.getContext('2d');const keys=G.keys;
  const hb=(id,v)=>{const b=$(id);b.onpointerdown=e=>{e.preventDefault();inp=v;};b.onpointerup=b.onpointerleave=()=>inp=0;};hb('hsL',-1);hb('hsR',1);
  let last=performance.now();const loop=now=>{if(!document.body.contains(cv))return;const dt=Math.min(0.05,(now-last)/1000);last=now;if(!done){el+=dt;
      const k=(G.S.buzz>2?1.6:1);const push=(keys.has('KeyA')||keys.has('ArrowLeft')?-1:0)+(keys.has('KeyD')||keys.has('ArrowRight')?1:0)+inp;
      vel+=(tilt*2.6*k+(Math.random()-0.5)*1.2*k+push*-3.2)*dt;vel*=0.985;tilt+=vel*dt;
      if(Math.abs(tilt)>0.9){done=true;P.squash=0.3;$('mgt').textContent='You topple into the grass. Sebi: "The grass caught you. That\'s the point of grass."';G.addSpirit(0.5);}
      else if(el>=LIM){done=true;$('mgt').textContent='TEN SECONDS. Sebi drops down and hugs you. "Your fascia is SO happy right now."';G.addSpirit(4);G.sfx('cheer');S.energy=Math.max(0,S.energy-4);}}
    g.fillStyle='#4d7a32';g.fillRect(0,0,640,300);g.fillStyle='#5f9a3e';for(let i=0;i<120;i++)g.fillRect((i*53)%640,220+((i*17)%80),2,8);
    g.save();g.translate(320,250);g.rotate(tilt);g.fillStyle='#f1d1b5';g.fillRect(-28,-6,14,40);g.fillRect(14,-6,14,40);g.fillStyle='#990000';g.fillRect(-26,-110,52,104);g.fillStyle='#2e4a72';g.fillRect(-24,-200,20,92);g.fillRect(4,-200,20,92);g.fillStyle='#f1d1b5';g.beginPath();g.arc(0,20,18,0,7);g.fill();g.restore();
    g.fillStyle='#fff';g.font='700 22px Oswald';g.textAlign='left';g.fillText(Math.min(LIM,el).toFixed(1)+' / '+LIM+'s',16,30);g.textAlign='right';g.fillText('Balance '+Math.max(0,Math.round((1-Math.abs(tilt)/0.9)*100))+'%',624,30);
    if(!done)requestAnimationFrame(loop);};requestAnimationFrame(loop);}

/* ---------- FAKE GOYARD BAGS on a lot of the crowd ---------- */
G.readyQ.push(()=>{const npcs=G.npcs||[];const N=npcs.length;if(!N)return;
  const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');const BG=['#1d1d1f','#2b4a7a','#8a2a2a','#2f5d3a','#f2f2f2','#d9a321'];
  g.fillStyle='#1d1d1f';g.fillRect(0,0,128,128);for(let y=0;y<128;y+=8)for(let x=0;x<128;x+=8){g.fillStyle=(x+y)%16?'#c8b27a':'#e8dcc0';g.beginPath();g.moveTo(x,y+6);g.lineTo(x+4,y+2);g.lineTo(x+8,y+6);g.lineTo(x+6,y+6);g.lineTo(x+4,y+4);g.lineTo(x+2,y+6);g.fill();}
  g.fillStyle='rgba(255,255,255,.85)';g.font='700 11px Inter';g.fillText('GOYARD-ish',22,70);
  const tex=new THREE.CanvasTexture(c);const bagG=new THREE.BoxGeometry(0.42,0.34,0.14);bagG.translate(0.34,0.98,0);
  const strapG=new THREE.BoxGeometry(0.03,0.42,0.03);strapG.translate(0.3,1.33,0);
  const holders=[];for(let i=0;i<N;i++)if(i%3===0||i%7===0)holders.push(i);
  const bag=new THREE.InstancedMesh(bagG,new THREE.MeshLambertMaterial({map:tex,color:0xffffff}),holders.length),strap=new THREE.InstancedMesh(strapG,new THREE.MeshLambertMaterial({color:0x6b4a2e}),holders.length);
  holders.forEach((h,k)=>{bag.setColorAt(k,new THREE.Color(BG[k%BG.length]).lerp(new THREE.Color(0xffffff),0.55));});bag.frustumCulled=strap.frustumCulled=false;bag.castShadow=true;scene.add(bag,strap);
  const d=new THREE.Object3D();G.bagHolders=new Set(holders);
  G.hooks.push(()=>{const vis=G.npcVisN||0;holders.forEach((i,k)=>{const n=npcs[i];if(i<vis&&!P.inside){d.position.set(n.x,0,n.z);d.rotation.set(0,n.yaw,0);}else d.position.set(0,-60,0);d.updateMatrix();bag.setMatrixAt(k,d.matrix);strap.setMatrixAt(k,d.matrix);});bag.instanceMatrix.needsUpdate=strap.instanceMatrix.needsUpdate=true;});});
}
