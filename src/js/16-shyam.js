{
'use strict';
/* SHYAM: super drippy suit, only ever at Palms, Fertitta (Marshall) or Ministry of Coffee. Talks watches and AI.
   Name a watch brand (Rolex doesn't count) and he gives you fashion sense; fail and the LARP is off the table.
   LARP: run into Connor and Shyam together, pay $500, unlock Uber Black, then a surprise $1,000 omakase. */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,clamp,pip,textTex,WD}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL;const pick=a=>a[Math.floor(Math.random()*a.length)];
const L=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:c},o));
const of21=()=>S.char.age>=21;
const SH=S.shyam=Object.assign({met:0,quizzed:false,drip:false,failed:false,brand:''},S.shyam||{});
const LP=S.larp=Object.assign({done:false,uber:false,paid:true,declined:0},S.larp||{});
G.missions.push(['shyam','Find Shyam','Shyam only shows up at Palms, Fertitta Hall or Ministry of Coffee. Talk watches. (Rolex doesn\'t count.)',null,0,10]);
G.missions.push(['larp','LARP','Run into Connor and Shyam together and say yes.',null,0,15]);
const LOOK={skin:2,hair:0,hs:0,shirtC:'#151a2b',pantsC:'#151a2b',hat:0,build:1};
G.shyamLook=LOOK;
function drip(c){const add=(w,h,d,col,x,y,z,parent)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(col));m.position.set(x,y,z);(parent||c.g).add(m);return m;};
  add(0.16,0.3,0.02,0xf6f6f6,0,1.42,0.155);add(0.05,0.26,0.025,0xb8860b,0,1.38,0.17);add(0.08,0.05,0.02,0xd4af37,0.15,1.42,0.16);
  [[-0.11,0.22],[0.11,-0.22]].forEach(([x,r])=>{const l=add(0.06,0.3,0.02,0x0b0e18,x,1.42,0.162);l.rotation.z=r;});
  add(0.34,0.07,0.04,0x050505,0,0.2,0.17,c.head);add(0.15,0.06,0.17,0xd4af37,0,-0.55,0,c.lArm);
  [c.lLeg,c.rLeg].forEach(l=>add(0.23,0.1,0.34,0x3a1a0a,0,-0.86,0.04,l));return c;}
function nameTag(g,text,col,room){const nm=W.label(text,0,2.6,0,{max:room?30:60,k:0.75,fg:col});scene.remove(nm);g.add(nm);nm.position.set(0,2.5,0);if(room)W.labels[W.labels.length-1].room=room;}

/* ---------- Shyam's schedule: Ministry mornings, Marshall afternoons, Palms nights ---------- */
const SPOT={ministry:[1.9,0.6,Math.PI*0.85],marshall:[7.2,4.6,-2.3],palms:[-3.6,1.6,0.9]};
function whereShyam(){const h=G.hour();if(h>=8&&h<13)return'ministry';if(h>=13&&h<19)return'marshall';if(h>=19||h<2)return'palms';return null;}
const inst={};
G.readyQ.push(()=>{for(const id in SPOT){const r=G.rooms[id];if(!r)continue;const s=SPOT[id];const n=r.npc(LOOK,s[0],s[1],s[2],'stand');drip(n.c);nameTag(n.g,'Shyam','#d4af37',id);inst[id]=n;
    G.hotspots.push({room:id,r:2,pos:()=>n.g.visible?[r.ox+n.g.position.x,n.g.position.z]:[1e6,1e6],label:()=>'Talk to Shyam',fn:()=>shyamTalk()});}
  G.hooks.push((dt,t)=>{const w=whereShyam();for(const id in inst){const n=inst[id];n.g.visible=w===id;if(n.g.visible){n.c.lArm.rotation.x=-1.0+Math.sin(t*0.7)*0.15;n.c.lArm.rotation.z=0.5;}}});});

const WATCH=["A Patek is never yours. You just look after it for the next generation. I'm looking after mine at Ministry of Coffee.","The Royal Oak is a stainless steel watch that costs more than a car. That's the point. That's the whole point.","Everyone wants a Daytona. I want a Lange 1. Off-center dial. Asymmetry is confidence.","Grand Seiko Snowflake. The dial looks like fresh snow. In LA. That's the closest we get.","F.P. Journe makes about nine hundred watches a year. Rolex makes about a million. Do the math on taste.","If your watch has a battery, that's fine. If your watch has a SOUL, that's better.","A tourbillon is useless on your wrist. It was invented for pocket watches. I want two.","The strap is half the watch. Alligator for dinner, rubber for the Lyon Center, canvas for nothing."];
const AI=["Scaling laws are just compound interest for intelligence. I'm long.","Everyone at Marshall is building an AI startup. Half of them are wrappers. The other half are wrappers with better decks.","Agents are the new interns. Except they don't get coffee. Yet.","Honestly, the models write better cover letters than I do. Mine still have more drip.","The real moat isn't the model. It's taste. You can't fine-tune taste.","My prediction: by graduation, half our homework is graded by AI that was trained on our homework.","I asked a model to rate my fit. It said 'immaculate.' I didn't need to ask. I wanted it in writing.","Compute is the new real estate. And I'm a landlord. Spiritually."];
const SUIT=["Midnight navy, not black. Black is for waiters and funerals.","Half-canvassed. Working buttonholes. You only notice if you know. And I know.","The pocket square doesn't match the tie. It complements it. Big difference.","Tailored on Melrose. The tailor cried when I walked out. Happy tears."];
const BRANDS=('patek philippe|patek|audemars piguet|audemars|ap|vacheron constantin|vacheron|a lange sohne|a lange und sohne|lange sohne|lange|richard mille|rm|omega|cartier|jaeger lecoultre|jaeger|jlc|iwc|breitling|tudor|tag heuer|tag|heuer|grand seiko|seiko|hublot|panerai|breguet|zenith|fp journe|f p journe|journe|casio|g shock|gshock|timex|swatch|longines|tissot|hamilton|citizen|chopard|piaget|blancpain|ulysse nardin|bulgari|bvlgari|h moser|moser|mb f|mbf|nomos|oris|bell ross|glashutte original|glashutte|girard perregaux|jacob co|rado|movado|fossil|apple watch|apple|garmin|shinola|sinn|doxa|baltic|christopher ward|frederique constant|raymond weil|corum|maurice lacroix|roger dubuis|greubel forsey|de bethune|laurent ferrier|czapek|kurono|credor|orient|bulova|mido|certina|ball|montblanc|hermes|chanel|swiss army|victorinox|invicta|daniel wellington|mvmt|tank|santos|nautilus|royal oak|speedmaster|seamaster').split('|');
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/&/g,' ').replace(/[^a-z0-9]+/g,' ').trim();
function brandOf(s){const t=norm(s);if(!t)return null;if(/\brolex\b/.test(t))return'rolex';for(const b of BRANDS){if(t===b||t.startsWith(b+' ')||t.endsWith(' '+b)||(' '+t+' ').includes(' '+b+' '))return b;}return null;}
function shyamTalk(){SH.met++;G.complete('shyam');
  if(!SH.quizzed){quiz();return;}
  const opener=SH.drip?pick(['My guy. The fit is fitting.','Look at you. I did that. You\'re welcome.','You\'re dressing like you know what a Lange is. I respect it.']):pick(['Oh. You again. Rolex energy.','We tried. It\'s fine. Not everyone is a watch person.','I can\'t talk long, my Uber Black is idling.']);
  dlg('Shyam','In a suit. Always in a suit.',`<div class="who"><div class="av" style="background:#151a2b;border-color:#d4af37;color:#d4af37">SH</div><q>${esc(opener)}</q></div>`,[
    {t:'"Talk to me about watches."',fn:()=>{line(pick(WATCH));return'keep';}},
    {t:'"What\'s the state of AI?"',fn:()=>{line(pick(AI));return'keep';}},
    {t:'"Where\'s the suit from?"',fn:()=>{line(pick(SUIT));return'keep';}},
    {t:'"Later, Shyam."',alt:true}]);}
function line(t){G.advance(5);G.addSpirit(0.3);dlg('Shyam','',`<div class="who"><div class="av" style="background:#151a2b;border-color:#d4af37;color:#d4af37">SH</div><q>${esc(t)}</q></div>`,[{t:'"Go on."',fn:()=>{shyamTalk();return'keep';}},{t:'"Later."',alt:true}]);}
function quiz(){const LIM=20;
  dlg('Shyam','Midnight-navy suit · gold watch · sunglasses indoors',`<div class="who"><div class="av" style="background:#151a2b;border-color:#d4af37;color:#d4af37">SH</div><q>Shyam. Pleasure. Before we go any further, I need to know who I'm talking to. Name a watch brand. Any brand. <b>Rolex doesn't count.</b> Everyone says Rolex.</q></div>
    <input id="wb" type="text" maxlength="40" autocomplete="off" placeholder="A watch brand…" style="width:100%;padding:10px;font:600 15px Inter;border-radius:6px;border:2px solid #d4af37;background:#0b0e18;color:#fff"><div class="note" id="wbT">${LIM}s. He's looking at his watch. Obviously.</div>`,[
    {t:'Say it',gold:true,fn:()=>{answer($('wb').value);return'keep';}},{t:'"Uh… I don\'t really…"',alt:true,fn:()=>{answer('');return'keep';}}]);
  const inp=$('wb');setTimeout(()=>inp&&inp.focus(),60);inp.addEventListener('keydown',e=>{if(e.key==='Enter')answer(inp.value);});
  const start=performance.now();let doneQ=false;const answer=v=>{if(doneQ)return;doneQ=true;judge(v);};
  const tick=()=>{const el=$('wbT');if(!el||doneQ)return;const left=LIM-(performance.now()-start)/1000;if(left<=0){answer('');return;}el.textContent=Math.ceil(left)+'s. He\'s looking at his watch. Obviously.';requestAnimationFrame(tick);};requestAnimationFrame(tick);}
function judge(v){SH.quizzed=true;const b=brandOf(v||'');G.save();
  if(b&&b!=='rolex'){SH.drip=true;SH.brand=v.trim();G.addSpirit(3);G.sfx('fanfare');G.save();
    const snark=/apple|casio|g shock|gshock|timex|swatch|fossil|garmin|invicta|daniel wellington|mvmt/.test(b)?'…Okay. Technically, yes. I\'ll allow it. ':'';
    dlg('Shyam','Fashion sense acquired',`<div class="who"><div class="av" style="background:#151a2b;border-color:#d4af37;color:#d4af37">SH</div><q>${snark}${esc(v.trim())}. Okay. OKAY. You know things. Here's the secret: fit first, fabric second, watch third, confidence always. Stand up straight. There. Already better.</q></div><p class="note">Fashion boost: Looks +10, and people around campus will compliment your fits. Connor and Shyam might ask you to LARP.</p>`,[{t:'"Thanks, Shyam."',gold:true}]);
    toast('Fashion sense acquired. You look… expensive.','big');return;}
  SH.failed=true;G.sfx('err');G.save();
  dlg('Shyam','',`<div class="who"><div class="av" style="background:#151a2b;border-color:#d4af37;color:#d4af37">SH</div><q>${b==='rolex'?'I SAID not Rolex. That\'s like naming a car and saying "car."':v&&v.trim()?'"'+esc(v.trim())+'"? That is not a watch brand. That might be a cereal.':'Nothing? Not even a guess?'} …It's fine. We just live in different worlds. I don't think you're ready to LARP.</q></div><p class="note">No fashion boost, and the LARP is off the table.</p>`,[{t:'Walk away, watchless',alt:true}]);}
G.shyamTalk=shyamTalk;

/* ---------- drip: looks + compliments ---------- */
if(G.looks){const L0=G.looks;G.looks=()=>L0()+(SH.drip?10:0);}
const FITS=['"Yo, where\'s that fit from??"','"Okay, the fit is CRAZY today."','"Are you going to a gala or is this just Tuesday?"','"Drip check: passed."','"Bro dresses like he has a Bloomberg Terminal at home."','"I\'d let you pick my outfits. Respectfully."','"You look like you own a vineyard."','"The fit is fitting."','"Is that tailored? It\'s tailored. I can tell."','"Who\'s your stylist? Is it Shyam? It\'s Shyam, isn\'t it."'];
let fitT=8;G.hooks.push((dt)=>{if(!SH.drip||S.undies||S.stinky||P.inside||P.car)return;fitT-=dt;if(fitT>0)return;const npcs=G.npcs||[],vis=G.npcVisN||0;
  for(let i=0;i<vis;i++){const n=npcs[i];if(Math.hypot(n.x-P.pos.x,n.z-P.pos.z)<6){toast(pick(FITS));G.addSpirit(0.3);fitT=14+Math.random()*16;return;}}fitT=1;});

/* ---------- Connor & Shyam, together, at random ---------- */
let duo=null,duoNext=performance.now()+180000,duoUntil=0;
function freeSpot(x,z){for(let k=0;k<40;k++){const a=k*2.4,d=k*0.5;const px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(!W.nearBld(px,pz).some(j=>pip(px,pz,W.bld[j].p)))return[px,pz];}return[x,z];}
G.readyQ.push(()=>{const c=drip(G.makeChar(LOOK)),k=G.makeChar(G.connorLook||{skin:0,hair:1,shirtC:'#2b3a55',pantsC:'#c9b48a'});scene.add(c.g);scene.add(k.g);nameTag(c.g,'Shyam','#d4af37');nameTag(k.g,'Connor','#7dc9ff');c.g.visible=k.g.visible=false;
  duo={s:c,c:k,on:false,x:0,z:0};
  G.hotspots.push({r:3,pos:()=>duo.on&&!P.inside?[duo.x,duo.z]:[1e6,1e6],label:()=>'Talk to Connor & Shyam',fn:()=>larpAsk()});
  G.hooks.push((dt,t)=>{const now=performance.now();const can=G.isStarted()&&!SH.failed&&!LP.done&&!P.inside&&!P.car&&!G.tripping;
    if(duo.on&&(now>duoUntil||!can||Math.hypot(P.pos.x-duo.x,P.pos.z-duo.z)>80)){duo.on=false;duoNext=now+300000+Math.random()*240000;}
    if(!duo.on&&can&&now>duoNext&&!$('dlg').classList.contains('on')){const cy=G.cam.cy;const fx=-Math.sin(cy),fz=-Math.cos(cy);const sp=freeSpot(P.pos.x+fx*13,P.pos.z+fz*13);duo.x=sp[0];duo.z=sp[1];duo.on=true;duoUntil=now+150000;
      toast('You spot Connor and Shyam together up ahead. They look like they\'re plotting something.','big');}
    duo.s.g.visible=duo.c.g.visible=duo.on&&!P.inside;if(!duo.on)return;
    const a=Math.atan2(P.pos.x-duo.x,P.pos.z-duo.z);duo.s.g.position.set(duo.x-0.6,0,duo.z);duo.c.g.position.set(duo.x+0.6,0,duo.z);duo.s.g.rotation.y=duo.c.g.rotation.y=a;
    duo.c.rArm.rotation.x=-0.5+Math.sin(t*3)*0.4;duo.s.lArm.rotation.x=-1.0;duo.s.lArm.rotation.z=0.5;});});
function larpAsk(){if(LP.done){toast('"Great LARP last time." Shyam checks his watch.');return;}
  dlg('Connor & Shyam','Together. Plotting.',`<div class="who"><div class="av" style="background:#2b3a55">CO</div><q>Perfect timing. We're LARPing tonight.</q></div><div class="who"><div class="av" style="background:#151a2b;border-color:#d4af37;color:#d4af37">SH</div><q>Live-action role play. Tonight we are three partners at a multi-strategy fund, closing a deal over dinner. Buy-in is five hundred. It's for the vibe. You in?</q></div><p class="note">Saying yes costs $500, even if you don't have it. It also unlocks Uber Black fast travel for the rest of the game.</p>`,[
    {t:'"I\'m in. Let\'s LARP."',gold:true,fn:()=>{startLarp();}},
    {t:'"Not tonight."',alt:true,fn:()=>{LP.declined++;duo.on=false;duoNext=performance.now()+360000;toast('"Your loss. The fund closes without you." They walk off in perfect sync.');}}]);}
function startLarp(){LP.done=true;LP.uber=true;LP.paid=false;duo.on=false;S.money-=500;G.logTx&&G.logTx(-500,'LARP buy-in');G.sfx('coin');toast('−$500 · LARP buy-in','money');G.complete('larp');G.save();
  setTimeout(()=>toast('Uber Black unlocked. Open your phone to fast travel in style.','big'),600);G.enter('omakase');}

/* ---------- the restaurant ---------- */
const om=G.room('omakase','Omakase 1880',16,12,3.6,{floor:L(0x2a1d14),wall:L(0x1a1410),trim:L(0xb08a4a),ceil:L(0x0f0b08)});
let seatC=null,seatS=null,chef=null;
{const r=om;const hin=L(0xe8d6b0);r.b(10,1.05,1,hin,0,0.53,-2.6,true);r.b(10.3,0.06,1.2,L(0xf2e6c9),0,1.08,-2.6);r.b(10,0.9,0.6,L(0x3a2a1a),0,1.5,-3.6);
  for(let i=0;i<7;i++){const st=new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.2,0.72,12),L(0x3a2a1a));st.position.set(-3.6+i*1.2,0.36,-1.7);r.g.add(st);}
  for(let i=0;i<6;i++){const ln=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.28,0.55,12),L(0xffe2b0,{emissive:0xff9a3a,emissiveIntensity:0.6}));ln.position.set(-4+i*1.6,3.0,-1.2);r.g.add(ln);}
  const sign=textTex(['OMAKASE 1880'],{w:1024,h:160,size:96,fg:'#d4af37',font:'Georgia, serif'});r.plane(5,0.8,sign,0,2.7,-5.84);
  const plate=(x)=>{const p=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.04,0.25),L(0x1d1d1d));p.position.set(x,1.12,-2.3);r.g.add(p);[-0.12,0.05].forEach(o=>{const n=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.06,0.07),L(0xff7a6a));n.position.set(x+o,1.17,-2.3);r.g.add(n);});};[-1.2,0,1.2].forEach(plate);
  r.light(0xffc890,1.2,0,3.2,-1);r.light(0xffb070,0.8,-5,3.2,3);r.light(0xffb070,0.8,5,3.2,3);
  chef=r.npc({shirtC:'#f2f2f2',pantsC:'#1d1d1f',skin:1,hair:0,hs:2,hat:0},0,-3.3,0,'stand');const hat=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.12,0.36),L(0xf2f2f2));hat.position.set(0,0.4,0);chef.c.head.add(hat);
  seatS=r.npc(LOOK,-1.2,-1.7,Math.PI,'sit');drip(seatS.c);seatC=r.npc(G.connorLook||{skin:0,hair:1,shirtC:'#2b3a55',pantsC:'#c9b48a'},1.2,-1.7,Math.PI,'sit');
  r.hot(0,-0.6,1.8,()=>LP.paid?'Thank the chef':'Take your seat',()=>LP.paid?toast('The chef bows. "Arigatou gozaimasu."'):dinner(0));
  r.onEnter=()=>{seatS.g.visible=seatC.g.visible=!LP.paid;if(!LP.paid)setTimeout(()=>dinner(0),900);};}
G.readyQ.push(()=>{const h=G.hotspots.find(h=>h.room==='omakase'&&h.x===om.ox&&Math.abs(h.z-(om.D/2-0.9))<0.01);if(h){const f=h.fn;h.label=()=>LP.paid?'Go home':'Leave';h.fn=()=>{if(!LP.paid){toast('The host steps in front of the door. "Your party\'s check, sir."');bill();return;}goHome();};}});
const COURSES=[['Bluefin otoro','The chef places it on your plate with tweezers. It melts. Shyam closes his eyes. "This is a ten-figure fish."','Connor: "So, gentlemen. The deal. Are we long or are we LONG?"'],
  ['Hokkaido uni','Ocean butter. Connor orders "a round of sake for the partners."','Shyam: "Our LPs will be thrilled. Who are our LPs? Doesn\'t matter. They\'re thrilled."'],
  ['A5 wagyu nigiri, torched','A flame, a sizzle, gold flakes. Connor films it. "For the fund\'s Instagram."','Connor: "Put it on the fund\'s card." Shyam: "Which fund?" Connor: "THE fund."'],
  ['Ikura with gold leaf','The gold leaf is a "supplement." Nobody asks how much.','Shyam taps his watch: "We close at the next course."'],
  ['Toro hand roll + sake bombs','Connor starts a chant. The chef allows it, once.','Everyone: "SAKE! SAKE! SAKE!"']];
function dinner(i){if(LP.paid)return;if(i>=COURSES.length){wrapUp();return;}const c=COURSES[i];
  if(of21()){G.drink(i>=3?1.1:0.7,'sake');}else{G.advance(15);}S.hunger=Math.min(100,S.hunger+12);
  dlg('Omakase 1880','Course '+(i+1)+' of '+COURSES.length+' · LARPing as a fund partner',`<p><b>${esc(c[0])}.</b> ${esc(c[1])}</p><p>${esc(c[2])}</p>${of21()?'':'<p class="note">You\'re under 21: your "sake" is sparkling yuzu. The LARP continues.</p>'}`,[
    {t:i<COURSES.length-1?'Next course':'"Gentlemen, I think we have a deal."',gold:true,fn:()=>{dinner(i+1);return'keep';}},
    {t:'Stay in character: "Let\'s circle back post-close."',fn:()=>{G.addSpirit(1);toast('Shyam: "Love that. Very GP of you."');dinner(i+1);return'keep';}}]);}
function wrapUp(){dlg('Omakase 1880','End of the night',`<p>Connor's phone rings. "Gotta take this, it's the Cayman office." Shyam stands up at the same exact moment. "I'll help him with the Cayman office."</p><p>They're gone. The waiter places a leather folder in front of you. Just you.</p>`,[{t:'Open the folder',gold:true,fn:()=>{bill();return'keep';}}]);
  seatS.g.visible=seatC.g.visible=false;}
function bill(){const items=[['Omakase × 3',585],['Sake flight × 3',135],['Sake bombs (Connor ordered)',90],['Gold leaf "supplement"',40],['Tax + 22% gratuity',150]];
  dlg('The check','Omakase 1880 · party of 3',`<div class="list">${items.map(x=>`<div class="li"><span>${esc(x[0])}</span><b>${G.money(x[1])}</b></div>`).join('')}<div class="li"><b>TOTAL</b><b style="font:700 22px Oswald">$1,000.00</b></div></div><p class="note">You have ${G.money(Math.max(0,S.money))}${S.money<0?' (you\'re already in debt)':''}. The card reader does not care.</p>`,[
    {t:'Pay $1,000',gold:true,fn:()=>{S.money-=1000;G.logTx&&G.logTx(-1000,'Omakase 1880 (LARP dinner)');LP.paid=true;G.sfx(S.money<0?'err':'coin');G.save();
      dlg('Omakase 1880','Paid',`<p>${S.money<0?'Approved. Somehow. Your balance is now <b>'+'−'+G.money(-S.money)+'</b>. Cardinal Bank sends a concerned notification.':'Approved.'}</p><p>Your phone buzzes. Connor: "great LARP partner 🤝". Shyam: "the uber black is on me. forever."</p>`,[{t:'Go home',gold:true,fn:goHome}]);
      setTimeout(()=>G.text('Shyam','that was a great close. uber black is unlocked on your phone. tell no one about the check'),5000);return'keep';}}]);}
function goHome(){G.fade(()=>{G.exitRoom(true);const h=PL.home;P.pos.set(h.x+1.5,0,h.z+1.5);P.pos.y=G.groundAt(P.pos.x,P.pos.z,1);G.advance(40);toast('Your Uber Black drops you at your door. The driver says "rough close?"','big');});}

/* ---------- Uber Black ---------- */
function uberApp(){if(!LP.uber){dlg('Uber Black','Invite only',`<p>"Uber Black is available to verified partners."</p><p class="note">You are not a partner. (Somebody you know might have a LARP for you.)</p>`,[{t:'Home',alt:true,fn:()=>{G.phone();return'keep';}}]);return;}
  const ps=WD.P.slice().sort((a,b)=>a.n.localeCompare(b.n));
  dlg('Uber Black','Billed to Connor\'s account · forever',`<p class="note">Black Escalade, two minutes away. Pick a destination.</p><div class="list">${ps.map(p=>`<div class="li"><div class="t"><b>${esc(p.n)}</b><small>${Math.round(Math.hypot(p.x-(P.inside?G.roomOut().x:P.pos.x),p.z-(P.inside?G.roomOut().z:P.pos.z)))} m</small></div><button class="btn gold" data-ub="${esc(p.id)}">Ride</button></div>`).join('')}</div>`,[{t:'Home',alt:true,fn:()=>{G.phone();return'keep';}}]);
  $('dlgB').querySelectorAll('[data-ub]').forEach(b=>b.onclick=()=>{const p=PL[b.dataset.ub];G.closeDlg();if(P.car){toast('You\'re driving. Park first.');return;}G.fade(()=>{G.teleport(p);G.advance(8);toast(pick(['Your Uber Black (driver: Marco) glides up to ','The Escalade drops you at ','Water bottle, aux cord, silence. Arrived: '])+p.n+'.','big');});});}
G.extraApps=(G.extraApps||[]).concat([['uber','Uber Black']]);G.appHandlers=Object.assign(G.appHandlers||{},{uber:uberApp});

/* ---------- debt shows up in the HUD ---------- */
G.hooks.push(()=>{const el=$('money');if(!el)return;if(S.money<0){el.textContent='−$'+Math.ceil(-S.money);el.style.color='#ff6b6b';}else if(el.style.color)el.style.color='';});
}
