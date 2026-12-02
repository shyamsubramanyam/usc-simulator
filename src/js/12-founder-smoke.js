{
'use strict';
/* Cigarettes (21+, USC is a smoke-free campus) and THE FOUNDER (tall, broad, briefcase, sunglasses, swim trunks). */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,clamp,pip}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL;const pick=a=>a[Math.floor(Math.random()*a.length)];
const SM=S.smoke=Object.assign({packs:0,cigs:0,nic:0,last:0,smell:0,total:0,warned:0},S.smoke||{});

/* ---------- corner store (cigarettes, snacks, energy drinks) ---------- */
function freeSpot(x,z){for(let k=0;k<40;k++){const a=k*2.4,d=2+k*0.4;const px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(!W.nearBld(px,pz).some(j=>pip(px,pz,W.bld[j].p)))return[px,pz];}return[x+2,z+2];}
G.readyQ.push(()=>{const sp=freeSpot(PL.row.x-30,PL.row.z+12);const k=new THREE.Group();k.position.set(sp[0],0,sp[1]);
  const L=c=>new THREE.MeshLambertMaterial({color:c});const bx=new THREE.Mesh(new THREE.BoxGeometry(3,2.6,2.2),L(0xe8e2d6));bx.position.y=1.3;bx.castShadow=true;k.add(bx);
  const aw=new THREE.Mesh(new THREE.BoxGeometry(3.4,0.12,1),L(0x2b4a7a));aw.position.set(0,2.5,1.5);aw.rotation.x=0.25;k.add(aw);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.6,0.5),new THREE.MeshBasicMaterial({map:W.textTex(['CORNER STORE'],{w:512,h:96,size:56,fg:'#fff',bg:'#b00000',font:'Oswald'})}));sg.position.set(0,2.85,1.12);k.add(sg);scene.add(k);
  W.addCol([[sp[0]-1.5,sp[1]-1.1],[sp[0]+1.5,sp[1]-1.1],[sp[0]+1.5,sp[1]+1.1],[sp[0]-1.5,sp[1]+1.1]],2.6,'Corner store');
  G.hotspots.push({r:3.2,x:sp[0],z:sp[1]+2,label:()=>'Shop at the corner store',fn:store});});
function store(){const of=S.char.age>=21;dlg('Corner store','28th & Hoover-ish · in-game prices',`<p>Lotto tickets, warm energy drinks, a cat asleep on the chips.</p>${of?'':'<p class="note">You\'re under 21. In California that means no tobacco.</p>'}`,[
  {t:'Pack of cigarettes (20)',pr:'$12',dis:!of,fn:()=>{if(G.pay(12,'Cigarettes')){SM.packs++;SM.cigs+=20;toast('20 cigarettes. Press K to smoke. Your lungs file a complaint.');}}},
  {t:'Energy drink',pr:'$4',fn:()=>{if(G.pay(4,'Energy drink')){S.energy=Math.min(100,S.energy+20);toast('Tastes like a battery that went to the gym.');G.coffee&&G.coffee('Energy drink');}}},
  {t:'Bag of chips',pr:'$3',fn:()=>{if(G.pay(3,'Chips')){S.hunger=Math.min(100,S.hunger+12);toast('The cat watches you. Judging.');}}},
  {t:'Nicotine gum (to quit)',pr:'$18',fn:()=>{if(G.pay(18,'Nicotine gum')){SM.gum=(SM.gum||0)+10;toast('10 pieces. Chew one when cravings hit (it happens automatically).');}}},
  {t:'Leave',alt:true}]);}

/* ---------- smoking ---------- */
const ember=new THREE.Mesh(new THREE.SphereGeometry(0.03,6,4),new THREE.MeshBasicMaterial({color:0xff5a1a}));const cig=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.12,6),new THREE.MeshLambertMaterial({color:0xf2f2f2}));cig.rotation.z=Math.PI/2;cig.add(ember);ember.position.y=0.06;cig.visible=false;scene.add(cig);
const puffs=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.09,6,5),new THREE.MeshBasicMaterial({color:0xdddddd,transparent:true,opacity:0,depthWrite:false}));scene.add(m);puffs.push({m,life:0});}
let smoking=0;
function onCampus(){return G.campusPolys.some(p=>pip(P.pos.x,P.pos.z,p));}
G.actions.KeyK=()=>{if(P.car||P.bike){toast('Not while driving or biking.');return;}if(P.inside){toast(P.inside==='sigchi'?'A brother points at the door. "Outside, man."':'Not in here.');return;}
  if(SM.cigs<=0){toast(S.char.age>=21?'You\'re out of cigarettes. The corner store is by The Row.':'You don\'t have any. (And you\'re under 21.)');return;}
  if(smoking>0)return;SM.cigs--;SM.total++;smoking=6;SM.nic=Math.min(100,SM.nic+6);SM.last=S.gt;SM.smell=S.gt+60;S.energy=Math.min(100,S.energy+4);G.advance(6);
  if(onCampus()){SM.warned++;if(SM.warned>=3&&Math.random()<0.5){S.money-=50;G.logTx&&G.logTx(-50,'DPS citation (smoking on campus)');toast('DPS: "USC is a smoke-free campus." That\'s a $50 citation.','big');}else toast('Someone points at a "Smoke-free campus" sign. DPS has been mentioned.');}
  else toast(pick(['You light up. A pigeon looks disappointed.','Ash on your hoodie. Classic.','You cough. Nobody saw. Somebody saw.']));
  if(SM.total===1)G.text&&G.text('Housemate (Palms)','did u start smoking?? the whole house smells like an airport bar');};
G.hooks.push((dt,t)=>{if(smoking>0){smoking-=dt;const pc=P.pos;const hx=pc.x+Math.sin(P.yaw)*0.25,hz=pc.z+Math.cos(P.yaw)*0.25;cig.visible=!P.fp;cig.position.set(hx,1.62+Math.sin(t*0.8)*0.12,hz);cig.rotation.y=P.yaw;ember.material.color.setHSL(0.04,1,0.45+Math.sin(t*6)*0.1);
    if(Math.random()<dt*2.5){const p=puffs.find(q=>q.life<=0);if(p){p.life=2.4;p.m.position.set(hx,1.75,hz);}}}else cig.visible=false;
  for(const p of puffs){if(p.life>0){p.life-=dt;p.m.position.y+=dt*0.35;p.m.position.x+=dt*0.12;p.m.scale.setScalar(1+(2.4-p.life)*1.3);p.m.material.opacity=Math.max(0,p.life/2.4*0.35);}else p.m.material.opacity=0;}
  // addiction: cravings
  if(SM.nic>15){const since=S.gt-SM.last;if(since>240&&(!SM.crave||S.gt-SM.crave>120)){SM.crave=S.gt;if(SM.gum>0){SM.gum--;SM.nic=Math.max(0,SM.nic-4);toast('Craving hits. You chew nicotine gum instead. Proud of you.');}else{S.energy=Math.max(0,S.energy-6);toast(SM.cigs>0?'Craving. Your hand keeps drifting to your pocket. (K to smoke)':'Craving. You\'re irritable and out of cigarettes.');}}
    if(since>1440*2)SM.nic=Math.max(0,SM.nic-0.002*dt*60);}
  if(SM.nic>30&&P.stam>0.75)P.stam=Math.min(P.stam,0.75);});
// smell affects looks & dates a little
if(G.looks){const L0=G.looks;G.looks=()=>L0()-(S.gt<SM.smell?4:0)-(SM.nic>30?3:0);}
G.hooks.push(()=>{const el=$('looks');if(el&&G.looks)el.textContent=Math.max(0,G.looks());});

/* ---------- THE FOUNDER ---------- */
let F=null;
G.readyQ.push(()=>{const c=G.makeChar({skin:1,hair:1,hs:0,shirtC:'#f4efe3',pantsC:'#2aa59a',hat:0,build:2});c.g.scale.set(1.08,1.17,1.08);
  const glasses=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.07,0.04),new THREE.MeshLambertMaterial({color:0x0a0a0a}));glasses.position.set(0,0.2,0.17);c.head.add(glasses);
  const bc=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.34,0.46),new THREE.MeshLambertMaterial({color:0x5a3416}));bc.position.set(0,-0.78,0.05);c.rArm.add(bc);
  const hand=new THREE.Mesh(new THREE.BoxGeometry(0.04,0.04,0.16),new THREE.MeshLambertMaterial({color:0xc9a227}));hand.position.set(0,-0.6,0.05);c.rArm.add(hand);
  // patterned trim on the swim shorts
  [c.lLeg,c.rLeg].forEach(l=>{const band=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.06,0.26),new THREE.MeshLambertMaterial({color:0xf2e6c9}));band.position.set(0,-0.38,0);l.add(band);l.children[0].scale.y=0.5;l.children[0].position.y=-0.2;});
  scene.add(c.g);const nm=W.label('The Founder',0,2.9,0,{max:70,k:0.75,fg:'#2aa59a'});scene.remove(nm);c.g.add(nm);nm.position.set(0,2.6,0);
  const route=['tommy','leavey','mccarthy','village_sb','hecuba','tcc','bovard'].map(k=>[PL[k].x+3,PL[k].z+3]);F={c,wi:0,route,met:0};c.g.position.set(route[0][0],0,route[0][1]);
  G.hotspots.push({r:2.8,pos:()=>c.g.visible?[c.g.position.x,c.g.position.z]:[1e6,1e6],label:()=>'Talk to the guy in swim trunks with a briefcase',fn:()=>founderTalk()});
  G.hooks.push((dt,t)=>{const h=G.hour();c.g.visible=!P.inside&&h>=9&&h<21;if(!c.g.visible)return;const g=c.g;const d=Math.hypot(P.pos.x-g.position.x,P.pos.z-g.position.z);
    if(d<3){g.rotation.y=Math.atan2(P.pos.x-g.position.x,P.pos.z-g.position.z);c.lArm.rotation.x=-0.3;return;}
    const w=F.route[F.wi];const dx=w[0]-g.position.x,dz=w[1]-g.position.z,L=Math.hypot(dx,dz);if(L<1.2){F.wi=(F.wi+1)%F.route.length;return;}if(L>500){g.position.set(w[0],0,w[1]);return;}
    const sp=1.9;g.position.x+=dx/L*sp*dt;g.position.z+=dz/L*sp*dt;g.rotation.y=Math.atan2(dx,dz);F.c.lLeg.rotation.x=Math.sin(t*5)*0.5;F.c.rLeg.rotation.x=-Math.sin(t*5)*0.5;F.c.lArm.rotation.x=-Math.sin(t*5)*0.4;F.c.rArm.rotation.x=0.05;});});
const SCRIPT=[
 ['F',"Hey. Hey. You look like a builder. Are you building?"],['Y','…I have a midterm Thursday.'],
 ['F',"That's a no. That's fine. I was a no once. Then I dropped out of a fellowship that didn't exist yet."],
 ['F',"I'm pre-seed. Pre-pre-seed, honestly. I'm at the soil stage."],['Y','What does your company do?'],
 ['F',"Great question. Next question."],
 ['F',"Okay, fine. We're building agentic infrastructure for… vibes. Vertical SaaS for frat houses. Party ops."],
 ['F',"The TAM is every Thursday night in America. Do the math. I haven't. But you could."],
 ['Y','Why are you wearing swim trunks?'],['F',"Because the pool is a meeting room if you believe in yourself. And a briefcase, because the pool is a meeting room."],
 ['F',"These trunks? Tailored. Tailored swim trunks. You can't spell 'founder' without… well, you can. But you shouldn't."],
 ['F',"Every SF founder I know is doing ketamine therapy now. That's what they tell me. I'm not. I'm doing Dulce breakfast burritos. Same effect on my calendar."],
 ['Y','That sounds like a lot.'],['F',"Everything is a lot. That's the thesis. A lot, at scale."],
 ['F',"You know who gets it? Clavicular. I've been watching his looksmaxxing streams. For research. Market research."],
 ['F',"My take, not his: looksmaxxing is just founder-market fit for your face. Jawline as a moat. I'm writing a deck about it."],
 ['Y','Please don\'t write a deck about it.'],['F',"Too late. Slide one is just a photo of my jaw. Slide two is the market."],
 ['F',"Here's the thing about building. You don't build the product. You build the… building. Then you build in it."],
 ['F',"I raised a friends-and-family round. My friends said no. My family said 'what.' So technically I'm bootstrapped."],
 ['F',"I've done 400 coffee chats this semester. 397 at Ministry of Coffee. I'm on a first-name basis with the espresso machine."],
 ['Y','How do you have time for class?'],['F',"Class? I'm auditing life. Pass/fail. Currently passing. Probably."],
 ['F',"Valuation? We're pre-revenue, pre-product, pre-team. Post-vibes. So, call it a billion. Soft-circled."],
 ['F',"My cofounder is a golden retriever. Not metaphorically. His name is Equity."],
 ['F',"Okay I have to go. I have a call with a guy who knows a guy who once stood near a VC at a wedding."],
 ['F',"Here's my card. It's blank. That's intentional. It's a whitespace opportunity."],
 ['F',"One more thing. Build. Always be building. Even now. I'm building right now. This conversation? Seed round."],
 ['Y','…Okay.'],['F',"Ship it. Fight On. Stay hydrated. Don't do ketamine. Do burritos."]];
function founderTalk(){if(S.stinky){dlg('The Founder','',`<div class="who"><div class="av">F</div><q>Love the energy. Hate the smell. Let's take this offline. Very offline.</q></div>`,[{t:'Fair',alt:true}]);return;}
  F.met++;const total=SCRIPT.length*6.5;let i=0;const start=performance.now();
  dlg('The Founder','Unskippable. He has the floor.',`<div style="text-align:center"><div class="av" style="width:84px;height:84px;margin:4px auto 6px;border-radius:50%;background:#2aa59a;border:3px solid #ffcc00;display:grid;place-items:center;font:700 32px Oswald">F</div>
    <div class="note">Tall. Broad. Sunglasses. Briefcase. Swim trunks. On Trousdale. In December.</div><div style="font:700 22px Oswald;margin:6px 0" id="fT">0:00</div>
    <div id="fL" style="text-align:left;min-height:150px;font-size:16px"></div><div class="note" id="fB">Buzzwords: 0</div></div>`);
  const keepEsc=G.actions.escape;G.actions.escape=()=>toast('The Founder: "Let me finish. This is the important part. It\'s all the important part."');G.timeRunsInUI=true;
  let bw=0;const BUZZ=/(build|pre-seed|seed|agentic|TAM|SaaS|scale|thesis|moat|deck|bootstrapped|valuation|pre-revenue|ship|founder|round|whitespace|VC)/gi;
  const show=()=>{const s=SCRIPT[i];const el=$('fL');if(!el)return;bw+=(s[1].match(BUZZ)||[]).length;$('fB').textContent='Buzzwords: '+bw;
    el.innerHTML=SCRIPT.slice(Math.max(0,i-3),i+1).map(x=>`<div style="margin:6px 0;${x[0]==='Y'?'text-align:right;color:#ffcc00':''}"><b>${x[0]==='F'?'The Founder':'You'}:</b> ${esc(x[1])}</div>`).join('');if(x0())G.sfx('hic');};
  const x0=()=>S.snd!==false&&SCRIPT[i][0]==='F';
  show();const tick=()=>{if(!$('fT'))return;const el=(performance.now()-start)/1000;$('fT').textContent=Math.floor(el/60)+':'+String(Math.floor(el%60)).padStart(2,'0')+' / '+Math.floor(total/60)+':'+String(Math.round(total%60)).padStart(2,'0');
    const want=Math.min(SCRIPT.length-1,Math.floor(el/6.5));if(want!==i){i=want;show();}
    if(el>=total){G.actions.escape=keepEsc;G.timeRunsInUI=false;G.advance(5);
      dlg('The Founder','He hands you a blank business card',`<p>"So. You in? Chief Vibes Officer. 0.01% equity, vesting over ten years, one-year cliff, unpaid."</p><p class="note">He said ${bw} buzzwords.</p>`,[
        {t:'"I\'m in."',fn:()=>{S.founderCVO=true;G.addSpirit(2);toast('You are now Chief Vibes Officer of a company with no name.');setTimeout(()=>G.text&&G.text('The Founder','welcome to the team. standup is at the pool. bring a briefcase'),15000);}},
        {t:'"I\'m going to pass."',alt:true,fn:()=>{toast('"Respect. That\'s what a founder would say." He walks off toward Leavey.');}}]);return;}
    requestAnimationFrame(tick);};requestAnimationFrame(tick);}
}
