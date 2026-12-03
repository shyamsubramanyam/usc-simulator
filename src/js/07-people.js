{
'use strict';
/* People: named crowd NPCs with real conversations, plus a fixed cast around campus */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,clamp}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL;const pick=a=>a[Math.floor(Math.random()*a.length)];
const NAMES=['Jake','Priya','Marcus','Sofia','Ethan','Maya','Daniel','Ava','Kenji','Isabella','Omar','Chloe','Ryan','Leila','Noah','Grace','Diego','Hannah','Jordan','Zoe','Arjun','Camila','Luke','Nia','Ben','Mei','Sam','Riley','Andre','Elena'];
const YEARS=['freshman','sophomore','junior','senior','grad student'];
const MAJORS=['business at Marshall','computer science at Viterbi','communication at Annenberg','film production at SCA','music at Thornton','biology in Dornsife','economics in Dornsife','architecture','public policy at Price','game design','journalism at Annenberg','mechanical engineering at Viterbi'];
const FOOD=['dulce','tcc','ministry','village_sb','tj','evk','parkside'];
S.friends=S.friends||[];
G.setWaypoint=(p)=>{G.wp={x:p.x,z:p.z,n:p.n};toast('Waypoint set: '+p.n);};
function persona(i){return{name:NAMES[(i*7)%NAMES.length],year:YEARS[(i*3)%YEARS.length],major:MAJORS[(i*5)%MAJORS.length],mood:(i*11)%4};}
function smalltalk(pn){const h=G.hour(),d=new Date(S.gt*60000).getUTCDay(),wet=G.wx&&G.wx.rain>0.05;const L=[];
  if(wet)L.push("I don't own a raincoat. Nobody in LA owns a raincoat.");
  if(h<10)L.push("I need coffee. Ministry or Dulce, I'm not picky right now.");
  if(h>=11&&h<14)L.push("Trying to find a seat at TCC is a full-contact sport.");
  if(h>=21||h<3)L.push(d===5||d===6||d===4?"You going to the Row tonight? Sigma Chi's supposed to be packed.":"Leavey's going to be a zoo tonight. Midterms.");
  if(d===6)L.push("Game day! The tailgates by the Coliseum have been going since 9.");
  if(pn.major.includes('Marshall'))L.push("My finance professor cold-called me on WACC. I said 'it depends.' He said 'on what.' I left.");
  if(pn.major.includes('Viterbi'))L.push("Debugging since 6am. The bug was a missing semicolon. I'm fine.");
  if(pn.major.includes('SCA'))L.push("I'm shooting a short film on Trousdale this weekend. Want to be an extra? It pays in pizza.");
  if(pn.major.includes('Thornton'))L.push("Practice rooms are booked till midnight. I've been playing scales in a stairwell.");
  if(pn.major.includes('Annenberg'))L.push("I have a podcast now. Everyone at Annenberg has a podcast now.");
  L.push("Fight On.","Did you see Traveler at the last game? That horse has more followers than me.","Beat the Bruins, obviously.");
  return pick(L);}
G.readyQ.push(()=>{G.npcNear=()=>{if(P.inside)return null;const npcs=G.npcs||[];const vis=G.npcVisN||0;let best=-1,bd=2.4;for(let i=0;i<vis;i++){const n=npcs[i];const d=Math.hypot(n.x-P.pos.x,n.z-P.pos.z);if(d<bd){bd=d;best=i;}}if(best<0)return null;
  const pn=persona(best);return{label:()=>'Talk to '+pn.name,fn:()=>talk(best,pn)};};});
function talk(i,pn){if(S.stinky){dlg(pn.name,'',`<div class="who"><div class="av">${esc(pn.name[0])}</div><q>Please don't come any closer. I'm begging you.</q></div>`,[{t:'Fair.',alt:true}]);return;}
  const known=S.friends.includes(pn.name+i);
  dlg(pn.name,pn.year+' · '+pn.major,`<div class="who"><div class="av">${esc(pn.name[0])}</div><q>${esc(known?pick(['Hey! Good to see you again.','There they are!','Oh hey, friend.']):pick(["Hey, what's up?","Hi! Do I know you from somewhere?","Sup.","Oh, hey."]))}</q></div>`,[
   {t:'"How\'s it going?"',fn:()=>{G.addSpirit(0.3);say(i,pn,smalltalk(pn));return'keep';}},
   {t:'"Where should I eat?"',fn:()=>{const p=PL[pick(FOOD)];G.setWaypoint(p);say(i,pn,pick(['Honestly? ','Trust me: ','Okay, controversial, but ']) +p.n+'. '+pick(['Go now before the line.','Get the thing everyone gets.','You won\'t regret it.']));return'keep';}},
   {t:'"Anything going on tonight?"',fn:()=>{const d=new Date(S.gt*60000).getUTCDay(),h=G.hour();const t=d===6&&h<19?"Tailgates by the Coliseum, all day. Free food if you're friendly.":h<21?"Sigma Chi's having people over at 9. Somebody at Rock's knows the password, apparently.":"It's already going! The Row is loud. Rock's is open till 2.";say(i,pn,t);return'keep';}},
   {t:'Toss the football around (10 min)',fn:()=>{G.advance(10);G.addSpirit(1);const r=Math.random();say(i,pn,r<0.4?'Nice spiral!':r<0.8?'I caught that. Barely.':'…Sorry about your face.');return'keep';}},
   {t:known?'"See you around."':'Swap numbers',fn:()=>{if(!known){S.friends.push(pn.name+i);G.addSpirit(1);toast(pn.name+' added to your contacts.');setTimeout(()=>G.text&&G.text(pn.name,pick(['hey it\'s '+pn.name+' from Trousdale!','this is '+pn.name+'. Fight On lol','saved u in my phone as "Trousdale person"'])),20000);}}},
   ...(G.bagHolders&&G.bagHolders.has(i)?[{t:'"Is that a Goyard?"',fn:()=>{say(i,pn,pick(["It's real. (It is not real.)","My cousin got it in Paris. My cousin has never been to Paris.","It's vintage. Vintage means Santee Alley, right?","Shh. Don't look at the stitching.","Everyone on Trousdale has one. That's how you know it's real. Statistically."]));return'keep';}}]:[]),
   {t:'Flirt (start the dating path)',fn:()=>{const id='npc'+i;const look={skin:i%5,hair:(i*2)%6,hs:i%4,shirt:i%6,pants:i%5,build:i%3};G.rom&&G.rom.addPerson(id,{name:pn.name+' '+['Kim','Patel','Lopez','Nguyen','Smith','Rossi','Okafor','Haddad','Cohen','Tanaka'][i%10],first:pn.name,year:pn.year,major:pn.major,look});G.rom&&G.rom.approach(id);return'keep';}},
   {t:'Start a fight',alt:true,fn:()=>{G.fightAnyone(pn.name,{shirt:['#990000','#ffcc00','#f2f2f2','#1d1d1f','#9b9b9b','#1f2d4d'][i%6],skin:['#f1d1b5','#e0b18e','#c68c5e','#8d5a3b','#5a3a26'][(i*3)%5]},{onEnd:w=>toast(w?pn.name+' taps out. "Okay okay. FIGHT ON, jeez."':pn.name+' wins and walks off to class like nothing happened.')});return'keep';}},
   {t:'Bye',alt:true}]);}
function say(i,pn,line){dlg(pn.name,pn.year+' · '+pn.major,`<div class="who"><div class="av">${esc(pn.name[0])}</div><q>${esc(line)}</q></div>`,[{t:'Keep talking',fn:()=>{talk(i,pn);return'keep';}},{t:'Bye',alt:true}]);}

/* ---------- fixed cast ---------- */
function freeSpot(x,z,r=6){for(let k=0;k<40;k++){const a=k*2.4,d=k*0.4;const px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(!W.nearBld(px,pz).some(j=>W.pip(px,pz,W.bld[j].p)||Math.hypot(px-(W.bld[j].bb[0]+W.bld[j].bb[2])/2,pz-(W.bld[j].bb[1]+W.bld[j].bb[3])/2)<1))return[px,pz];}return[x,z];}
const cast=[];
function actor(o,x,z,yaw,label){const c=G.makeChar(o);c.g.position.set(x,0,z);c.g.rotation.y=yaw;scene.add(c.g);const a={c,g:c.g,x,z,yaw,ph:Math.random()*6};if(label){const s=W.label(label,x,2.6,z,{max:45,k:0.7,fg:'#ffcc00'});scene.remove(s);c.g.add(s);s.position.set(0,2.5,0);}cast.push(a);return a;}
function hot(a,r,label,fn){G.hotspots.push({r,pos:()=>[a.g.position.x,a.g.position.z],label,fn});}
G.readyQ.push(()=>{
  // Tour guide walking backwards, with a group
  const tg=actor({shirtC:'#990000',pantsC:'#b59f7a',skin:2,hair:1,hs:1,hat:0},0,14,0,'Campus tour');tg.tour=true;tg.ang=0;const grp=[];
  for(let k=0;k<7;k++)grp.push(actor({skin:k%5,hair:(k*2)%6,hs:k%4,shirt:(k+2)%6,pants:k%5,hat:k===3?2:0,build:k%3},0,0,0));
  const FACTS=["USC was founded in 1880, with 53 students and 10 teachers.","Tommy Trojan, officially the Trojan Shrine, was dedicated in 1930.","Bovard Auditorium opened in 1921. That tower is the one on every brochure.","Doheny Memorial Library opened in 1932. Look up when you go in.","The Coliseum hosted the Summer Olympics in 1932 and 1984.","Traveler, the white horse, has been leading the Trojans onto the field since 1961.","USC Village opened in 2017. Yes, it looks like Hogwarts on purpose.","USC joined the Big Ten in 2024. Our football team now flies to New Jersey.","Fun fact: I walk backwards for a living. Please do not trip me."];
  hot(tg,2.6,()=>'Join the campus tour',()=>{dlg('Campus tour','Your guide is walking backwards',`<div class="who"><div class="av">T</div><q>${esc(pick(FACTS))}</q></div>`,[{t:'Another fact',fn:()=>{G.addSpirit(0.5);G.actions.KeyE&&0;dlg('Campus tour','Still walking backwards',`<div class="who"><div class="av">T</div><q>${esc(pick(FACTS))}</q></div>`,[{t:'Thanks!'}]);return'keep';}},{t:'"Is it true you never trip?"',fn:()=>{toast('"Never. Well. Once. Near Traveler. We don\'t talk about it."');}},{t:'Leave the tour',alt:true}]);});
  G.hooks.push((dt,t)=>{if(P.inside)return;tg.ang+=dt*0.05;const R=16;const x=Math.cos(tg.ang)*R,z=Math.sin(tg.ang)*R+6;tg.g.position.set(x,0,z);const fx=-Math.sin(tg.ang),fz=Math.cos(tg.ang);tg.g.rotation.y=Math.atan2(-fx,-fz);tg.ph+=dt*5;G.animChar(tg.c,-tg.ph,0.6);
    grp.forEach((a,k)=>{const b=tg.ang+0.12+(k%3)*0.03;const rr=R+((k%2)?1.6:-1.6)+(k>3?1:0);a.g.position.set(Math.cos(b+0.08*Math.floor(k/2))*rr,0,Math.sin(b+0.08*Math.floor(k/2))*rr+6);a.g.rotation.y=Math.atan2(x-a.g.position.x,z-a.g.position.z);a.ph+=dt*4;G.animChar(a.c,a.ph,0.5);});});
  // Fruit cart near the Village
  const fs=freeSpot(PL.village_sb.x+8,PL.village_sb.z+6);const fv=actor({shirtC:'#f2f2f2',pantsC:'#2e4a72',skin:3,hair:0,hat:1},fs[0],fs[1],Math.PI,'Fruit cart');
  const cart=new THREE.Group();cart.position.set(fs[0],0,fs[1]+1.2);const umb=new THREE.Mesh(new THREE.ConeGeometry(1.4,0.5,12),new THREE.MeshLambertMaterial({color:0xff7a2a}));umb.position.y=2.4;cart.add(umb);const bx=new THREE.Mesh(new THREE.BoxGeometry(1.6,0.9,0.8),new THREE.MeshLambertMaterial({color:0xdedede}));bx.position.y=0.65;cart.add(bx);
  [0xffb347,0x7fc65a,0xff6b6b,0xffe066].forEach((c,k)=>{const fr=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.12,0.5),new THREE.MeshLambertMaterial({color:c}));fr.position.set(-0.55+k*0.37,1.16,0);cart.add(fr);});scene.add(cart);
  hot(fv,2.6,()=>'Buy from the fruit cart',()=>dlg('Fruit cart','Cash only (in-game prices)',`<p>Mango, watermelon, cucumber, jicama, pineapple. Chili-lime salt and a squeeze of lime.</p>`,[{t:'Fruit cup with chili-lime',pr:'$7',fn:()=>{if(G.pay(7,'fruit cup')){S.hunger=Math.min(100,S.hunger+22);S.energy=Math.min(100,S.energy+5);toast('Elite. The chili-lime salt is non-negotiable.');}}},{t:'Mango on a stick',pr:'$6',fn:()=>{if(G.pay(6,'mango on a stick')){S.hunger=Math.min(100,S.hunger+15);toast('Cut like a flower. Art.');}}},{t:'Leave',alt:true}]));
  // Club tables on Trousdale
  const CLUBS=[['Pre-Law Society','"LSAT study group Tuesdays. Free snacks if you can define consideration."','pre-law'],['Hackathon Club','"We\'re building an app that tells you how long the Dulce line is."','hack'],['Spikeball Club','"No tryouts. Just vibes and minor injuries."','spike'],['Student Investment Fund','"We pitch stocks every Thursday. Bring a DCF or bring snacks."','fund']];
  CLUBS.forEach((c,k)=>{const sp=freeSpot(30+k*7,-26-k*12);const a=actor({skin:(k*2)%5,hair:k%6,hs:(k+1)%4,shirt:k%2?0:1,pants:k%5},sp[0],sp[1],-0.6,c[0]);
    const tb=new THREE.Mesh(new THREE.BoxGeometry(1.8,0.75,0.8),new THREE.MeshLambertMaterial({color:0x2b2b2b}));tb.position.set(sp[0]+Math.sin(-0.6)*1,0.38,sp[1]+Math.cos(-0.6)*1);tb.rotation.y=-0.6;scene.add(tb);
    const ban=new THREE.Mesh(new THREE.PlaneGeometry(1.7,0.45),new THREE.MeshBasicMaterial({map:W.textTex([c[0]],{w:512,h:128,size:44,fg:'#ffcc00',bg:'#990000',font:'Oswald'})}));ban.position.set(tb.position.x+Math.sin(-0.6)*0.42,0.55,tb.position.z+Math.cos(-0.6)*0.42);ban.rotation.y=-0.6;scene.add(ban);
    hot(a,2.6,()=>'Visit the '+c[0]+' table',()=>{const joined=(S.clubs||[]).includes(c[2]);dlg(c[0],'Club table on Trousdale',`<div class="who"><div class="av">${esc(c[0][0])}</div><q>${esc(c[1])}</q></div>`,[{t:joined?'Already a member':'Sign up',dis:joined,fn:()=>{S.clubs=(S.clubs||[]).concat(c[2]);G.addSpirit(2);toast('You joined '+c[0]+'. Expect 40 emails.');setTimeout(()=>G.text&&G.text(c[0],'Welcome! First meeting this week. Bring a friend (or snacks).'),15000);}},{t:'Take a free sticker',fn:()=>{G.addSpirit(0.5);toast('Sticker acquired. Laptop real estate: shrinking.');}},{t:'Keep walking',alt:true}]);});});
  // DPS officer near the Village
  const ds=freeSpot(PL.hecuba.x-10,PL.hecuba.z+8);const dps=actor({shirtC:'#f2d000',pantsC:'#1d1d1f',skin:4,hair:0,hat:1,build:2},ds[0],ds[1],0.4,'DPS');
  hot(dps,2.6,()=>'Talk to the DPS officer',()=>dlg('USC Department of Public Safety','Yellow jacket',`<div class="who"><div class="av">DPS</div><q>${esc(pick(["Evening. If you're out late, Campus Cruiser will get you home for free. Use it.","Keep your bike locked. Even if you're 'just running into Trader Joe's.'","Stay with your friends tonight. Nobody gets left at a party.","Saw you earlier on the bike. Maybe slow down by the Village fountain."]))}</q></div>`,[{t:'"Thanks, officer."',fn:()=>G.addSpirit(0.3)},{t:'"Can I get a Campus Cruiser home?"',fn:()=>G.cruiser&&G.cruiser('The officer calls you a Campus Cruiser.')}]));
  // Spikeball on McCarthy Quad
  const ms=freeSpot(PL.mccarthy.x+4,PL.mccarthy.z+4);const net=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.45,0.15,16),new THREE.MeshLambertMaterial({color:0xffd21f}));net.position.set(ms[0],0.12,ms[1]);scene.add(net);
  const sb=[];[[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].forEach(([u,v],k)=>sb.push(actor({skin:(k*3)%5,hair:k,hs:k%4,shirt:[1,0,2,3][k],pants:k},ms[0]+u,ms[1]+v,Math.atan2(-u,-v))));
  const ball=new THREE.Mesh(new THREE.SphereGeometry(0.1,8,6),new THREE.MeshLambertMaterial({color:0xffd21f}));scene.add(ball);
  G.hooks.push((dt,t)=>{const k=Math.floor(t*0.8)%4,f=(t*0.8)%1;const a=sb[k].g.position,b=sb[(k+1)%4].g.position;const mid=f<0.5?[lerp2(a.x,ms[0],f*2),lerp2(a.z,ms[1],f*2)]:[lerp2(ms[0],b.x,(f-0.5)*2),lerp2(ms[1],b.z,(f-0.5)*2)];ball.position.set(mid[0],0.2+Math.sin(f*Math.PI*2)**2*1.6,mid[1]);sb.forEach((s,i)=>{s.g.position.y=Math.abs(Math.sin(t*3+i))*0.08;});});
  hot(sb[0],3.5,()=>'Jump into the spikeball game',()=>dlg('Spikeball','McCarthy Quad',`<p>"We need a fourth, actually a fifth, actually just get in here."</p>`,[{t:'Play (20 min)',fn:()=>{G.advance(20);S.energy-=6;G.addSpirit(2);toast(pick(['You hit a pocket shot. They\'re stunned.','You dove. You missed. Grass stains forever.','Your team won 21–17.']));}},{t:'Watch',alt:true}]));
  // Spirit of Troy drummer near Bovard
  const bs=freeSpot(PL.bovard.x+6,PL.bovard.z+10);const dr=actor({shirtC:'#990000',pantsC:'#1d1d1f',skin:1,hair:0,hat:2},bs[0],bs[1],2.4,'Drumline');
  const drum=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,0.32,14),new THREE.MeshLambertMaterial({color:0xf2f2f2}));drum.position.set(0,1.05,0.32);dr.g.add(drum);
  G.hooks.push((dt,t)=>{dr.c.lArm.rotation.x=-1.2+Math.sin(t*14)*0.35;dr.c.rArm.rotation.x=-1.2-Math.sin(t*14)*0.35;});
  hot(dr,3,()=>'Listen to the drumline',()=>{G.advance(10);G.addSpirit(2);G.sfx('fight');toast('A Spirit of Troy drummer runs a cadence. Three people start marching.');});
  // Palms housemate on the porch
  const ps=freeSpot(PL.palms.x+3,PL.palms.z+1);const hm=actor({skin:3,hair:0,shirt:3,pants:3,hat:1},ps[0],ps[1],Math.PI,'Housemate');
  hot(hm,2.4,()=>'Talk to your housemate',()=>dlg('Housemate','Palms porch',`<div class="who"><div class="av">H</div><q>${esc(pick(["Door sticks, kick it.","Did you see the rent text? Friday.","Bring back Dulce and I'll love you forever.","Auggie called the house phone. We don't have a house phone."]))}</q></div>`,[{t:'"Rent\'s due Friday? Here."',pr:'$40',fn:()=>{if(G.pay(40,'rent share (utilities)')){S.rel.palms=(S.rel.palms||0)+2;toast('"Legend. You\'re the favorite roommate."');}}},{t:'Later',alt:true}]));
});
const lerp2=(a,b,t)=>a+(b-a)*t;
}
