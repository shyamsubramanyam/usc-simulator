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
const LP=S.larp=Object.assign({done:false,uber:false,paid:true,declined:0,count:0,lastDay:-9,venue:'omakase'},S.larp||{});
const dayN=()=>Math.floor(S.gt/1440);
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
    {t:'Fight Shyam',fn:()=>{G.fightAnyone('Shyam',{shirt:'#151a2b',skin:'#c68c5e',pants:'#151a2b'},{hp:110,quips:['NOT THE SUIT!','THIS IS TAILORED!','LICENSE TO BILL!','MIND THE WATCH!'],onEnd:w=>toast(w?'Shyam straightens his tie. "You wrinkled the canvas. Unforgivable. Respect."':'Shyam wins without loosening his tie.')});return'keep';}},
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
  G.hooks.push((dt,t)=>{const now=performance.now();const can=G.isStarted()&&!SH.failed&&LP.paid!==false&&dayN()-LP.lastDay>=2&&!P.inside&&!P.car&&!G.tripping;
    if(duo.on&&(now>duoUntil||!can||Math.hypot(P.pos.x-duo.x,P.pos.z-duo.z)>80)){duo.on=false;duoNext=now+300000+Math.random()*240000;}
    if(!duo.on&&can&&now>duoNext&&!$('dlg').classList.contains('on')){const cy=G.cam.cy;const fx=-Math.sin(cy),fz=-Math.cos(cy);const sp=freeSpot(P.pos.x+fx*13,P.pos.z+fz*13);duo.x=sp[0];duo.z=sp[1];duo.on=true;duoUntil=now+150000;
      toast('You spot Connor and Shyam together up ahead. They look like they\'re plotting something.','big');}
    duo.s.g.visible=duo.c.g.visible=duo.on&&!P.inside;if(!duo.on)return;
    const a=Math.atan2(P.pos.x-duo.x,P.pos.z-duo.z);duo.s.g.position.set(duo.x-0.6,0,duo.z);duo.c.g.position.set(duo.x+0.6,0,duo.z);duo.s.g.rotation.y=duo.c.g.rotation.y=a;
    duo.c.rArm.rotation.x=-0.5+Math.sin(t*3)*0.4;duo.s.lArm.rotation.x=-1.0;duo.s.lArm.rotation.z=0.5;});});
const BOND={shyam:["Shyam. Just Shyam. One name, like a watch brand.","Martini. Stirred, actually. I'm a contrarian.","For your eyes only: the wine list.","Diamonds are forever. So is my reservation.","I could tell you about the tailor, but then I'd have to bill you.","I never take my sunglasses off indoors. It's a security clearance thing.","From Fertitta, with love.","A license to bill. That's what this is.","Live and let dine.","The world is not enough. Neither are these portions.","Rule one of the double-oh program: always know where the exits are. Rule two: never be near them when the check comes."],
 connor:["Connor. Agent Connor. Licensed to DJ.","I don't negotiate with waiters. I negotiate with destiny.","You only live twice. Once at Rock's, once at omakase.","GoldenEye? Golden tuna. Same energy.","A view to a bill.","Quantum of solace? More like quantum of sake.","Tomorrow never dies. Neither does my tab.","Skyfall is what I call the moment the check lands.","Licence to chill. With an S. I'm American.","I'll have what Shyam's having. Stirred. Obviously."]};
G.bondLine=who=>pick(BOND[who]||BOND.shyam);
const VENUES=[
 {id:'omakase',name:'Omakase 1880',room:'omakase',total:1000,courses:[['Bluefin otoro','The chef places it on your plate with tweezers. It melts.'],['Hokkaido uni','Ocean butter. Connor orders "a round of sake for the partners."'],['A5 wagyu nigiri, torched','A flame, a sizzle, gold flakes. Connor films it "for the fund."'],['Ikura with gold leaf','The gold leaf is a "supplement." Nobody asks how much.'],['Toro hand roll + sake bombs','Connor starts a chant. The chef allows it, once.']],bill:[['Omakase × 3',585],['Sake flight × 3',135],['Sake bombs (Connor ordered)',90],['Gold leaf "supplement"',40],['Tax + 22% gratuity',150]]},
 {id:'steak',name:'The Coliseum Chophouse',room:'steak',total:1340,courses:[['Shrimp cocktail tower','It arrives on dry ice. Shyam: "The fog is for discretion."'],['Wedge salad','Connor eats only the bacon. "Protein is a love language."'],['Tomahawk ribeye for the table','Thirty-eight ounces. The waiter calls it "the deal."'],['Truffle mac and creamed spinach','Shyam requests the truffle be shaved "at a confident angle."'],['Bananas Foster, flambéed tableside','Connor tries to light his own. Security is called. Gently.']],bill:[['Tomahawk ribeye (market price)',420],['Shrimp tower',145],['Sides × 4',96],['Old Fashioneds × 6',168],['Bananas Foster',38],['"Table fire" surcharge',75],['Tax + 22% gratuity',398]]},
 {id:'bistro',name:'Le Petit Trojan',room:'bistro',total:860,courses:[['Escargots in garlic butter','Connor: "Snails are just land oysters." Nobody corrects him.'],['French onion soup','The cheese pull goes on for eleven seconds. Shyam times it on his watch.'],['Steak frites','Shyam orders his "à point." Then explains "à point."'],['Duck confit','Connor asks for ketchup. The waiter leaves for a while.'],['Crème brûlée + espresso','You tap the sugar crust. It cracks perfectly. Shyam nods once.']],bill:[['Prix fixe × 3',375],['Bottle of Bordeaux (Shyam "had a feeling")',220],['Espresso × 3',18],['Ketchup (special request)',4],['Tax + 22% gratuity',243]]},
 {id:'rooftop',name:'The Roof at 1923',room:'rooftop',total:1720,courses:[['Oysters on a silver tray','The DTLA skyline glows. Shyam puts his sunglasses ON.'],['Caviar bumps','Served on the back of your hand. Connor asks for a second hand.'],['Lobster roll sliders','Tiny. Expensive. Connor eats six.'],['Bottle service (sparklers included)','A server walks out with sparklers. Nobody ordered it. Everyone pretends they did.'],['A single, perfect ice cube','For your drink. It costs nineteen dollars. It is very clear.']],bill:[['Table minimum',900],['Caviar service',240],['Oysters (dozen × 2)',96],['Lobster sliders × 6',114],['"Artisanal ice"',19],['Service charge 20%',351]]},
 {id:'trattoria',name:'Trattoria Traveler',room:'trattoria',total:720,courses:[['Burrata with heirloom tomatoes','Shyam: "Burrata is just mozzarella with a secret. Like me."'],['Cacio e pepe, tossed in a wheel of pecorino','The waiter wheels out an entire cheese. Connor applauds the cheese.'],['Lobster linguine','Connor wears a bib unironically. It suits him.'],['Osso buco','Shyam: "Bone marrow is the alpha of the meal."'],['Tiramisu + limoncello','The owner brings limoncello "on the house." It is not on the house.']],bill:[['Pastas & mains × 3',264],['Bottle of Barolo',180],['"Complimentary" limoncello × 3',36],['Cheese wheel tableside fee',60],['Tax + 22% gratuity',180]]}];
const ENDINGS=[
 {text:'Connor\'s phone rings. "Gotta take this, it\'s the Cayman office." Shyam stands at the same exact moment. "I\'ll help him with the Cayman office." They\'re gone. The folder lands in front of you. Just you.',share:1},
 {text:'Shyam slides a black card across the table without looking. "Consider it a covert operation." He pays. He actually pays. Connor stares at him like he\'s seen a ghost.',share:0,when:()=>SH.drip&&Math.random()<0.5},
 {text:'Connor reaches for his wallet. "It\'s in the Aston Martin." Shyam: "Mine too. Same Aston." There is no Aston Martin. They leave to "get it."',share:1},
 {text:'"We split it three ways," Shyam announces. "Like gentlemen. Like double-oh agents." Connor\'s card is declined. Then Shyam\'s. Then yours isn\'t.',share:0.67},
 {text:'Connor proposes "card roulette." He somehow rigs it. Your card is drawn. Shyam: "The odds were never in your favour. That\'s a different franchise."',share:1}];
function larpAsk(){if(LP.paid===false){toast('Finish the last dinner first.');return;}const first=!LP.done;const v=VENUES[LP.count%VENUES.length];
  dlg('Connor & Shyam','Together. Plotting. In sunglasses.',`<div class="who"><div class="av" style="background:#2b3a55">CO</div><q>${esc(G.bondLine('connor'))} ${first?"We're LARPing tonight.":"Mission briefing: new venue."}</q></div><div class="who"><div class="av" style="background:#151a2b;border-color:#d4af37;color:#d4af37">SH</div><q>${first?"Live-action role play. Tonight we're three partners at a multi-strategy fund, closing a deal over dinner. Buy-in is five hundred. It's for the vibe.":"Tonight's operation: <b>"+esc(v.name)+"</b>. Same cover story. We're partners. We're closing. "+esc(G.bondLine('shyam'))}</q></div><p class="note">${first?'Saying yes costs $500 and unlocks Uber Black fast travel. ':''}Dinner at ${esc(v.name)}: the check is usually around $${v.total.toLocaleString('en-US')}. Somebody always ends up paying. It's usually you.</p>`,[
    {t:first?'"I\'m in. Let\'s LARP."':'"Briefing accepted."',gold:true,fn:()=>{startLarp(first);}},
    {t:'"Not tonight."',alt:true,fn:()=>{LP.declined++;duo.on=false;duoNext=performance.now()+360000;toast('"'+G.bondLine('shyam')+'" They walk off in perfect sync.');}}]);}
function startLarp(first){const v=VENUES[LP.count%VENUES.length];LP.venue=v.id;LP.count++;LP.lastDay=dayN();LP.done=true;LP.uber=true;LP.paid=false;duo.on=false;
  if(first){S.money-=500;G.logTx&&G.logTx(-500,'LARP buy-in');G.sfx('coin');toast('−$500 · LARP buy-in','money');setTimeout(()=>toast('Uber Black unlocked. Open your phone to fast travel in style.','big'),600);}
  G.complete('larp');G.save();G.enter(v.room);}

/* ---------- the restaurants ---------- */
const RSTYLE={omakase:{floor:0x2a1d14,wall:0x1a1410,trim:0xb08a4a,ceil:0x0f0b08,bar:0xe8d6b0,lamp:0xffe2b0},steak:{floor:0x3a2016,wall:0x2a1410,trim:0x8a6a3a,ceil:0x140c08,bar:0x5a2a1a,lamp:0xffc070},
  bistro:{floor:0xd9cfbf,wall:0x6b2a2a,trim:0xf2e6c9,ceil:0xf2ead6,bar:0xf6f2ea,lamp:0xfff0c0},rooftop:{floor:0x2a2a30,wall:0x101420,trim:0xd4af37,ceil:0x050710,bar:0x1a1a22,lamp:0x9fd0ff},trattoria:{floor:0xb5652e,wall:0xe9d6b0,trim:0x5a3416,ceil:0xf2ead6,bar:0xf2f2f2,lamp:0xffd28a}};
const VR={};
function buildVenue(v){const st=RSTYLE[v.id];const r=G.room(v.room,v.name,16,12,3.8,{floor:L(st.floor),wall:L(st.wall),trim:L(st.trim),ceil:L(st.ceil)});
  {r.b(4.4,0.76,1.6,L(st.bar),0,0.38,-2.2,true);[-1.2,0,1.2].forEach(x=>{const pl=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.18,0.03,16),L(0xf6f6f6));pl.position.set(x,0.78,-2.2);r.g.add(pl);});
    const cnd=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,0.25,8),L(0xfff6d0,{emissive:0xffb050,emissiveIntensity:0.9}));cnd.position.set(0,0.9,-2.2);r.g.add(cnd);
    for(let i=0;i<5;i++){const ln=new THREE.Mesh(new THREE.SphereGeometry(0.22,10,8),L(st.lamp,{emissive:st.lamp,emissiveIntensity:0.6}));ln.position.set(-5+i*2.5,3.1,-1);r.g.add(ln);}
    [[-5,2.5],[5,2.5],[-5,-1],[5,-1]].forEach(([x,z])=>{r.b(1.6,0.74,1.1,L(st.bar),x,0.37,z,true);});
    if(v.id==='rooftop'){const sky=W.textTex(['· DTLA ·'],{w:1024,h:256,size:80,fg:'#ffd890',bg:'#0b1428'});r.plane(14,3,sky,0,2,-5.84);r.b(3,0.5,2,L(0x3a8fd0,{emissive:0x0a3050,emissiveIntensity:0.6}),5,0.05,4);}
    const sign=W.textTex([v.name.toUpperCase()],{w:1024,h:160,size:80,fg:'#d4af37',font:'Georgia, serif'});r.plane(6,0.9,sign,0,3.0,-5.84);
    r.light(st.lamp,1.2,0,3.4,-1);r.light(st.lamp,0.8,-5,3.4,3);r.light(st.lamp,0.8,5,3.4,3);
    const waiter=r.npc({shirtC:'#f2f2f2',pantsC:'#1d1d1f',skin:3,hair:0,hs:2},2.4,-3.6,0,'stand');r.host=waiter;}
  const sS=r.npc(LOOK,-1.2,-1.2,Math.PI,'sit');drip(sS.c);const sC=r.npc(G.connorLook||{skin:0,hair:1,shirtC:'#2b3a55',pantsC:'#c9b48a'},1.2,-1.2,Math.PI,'sit');
  VR[v.id]={r,sS,sC};
  r.hot(0,-0.3,1.9,()=>LP.paid===false&&LP.venue===v.id?'Take your seat':'Thank the staff',()=>{if(LP.paid===false&&LP.venue===v.id)dinner(0);else toast('"Merci." "Grazie." "Arigatou." Whatever applies. They smile.');});
  const prevEnter=r.onEnter;r.onEnter=()=>{const live=LP.paid===false&&LP.venue===v.id;sS.g.visible=sC.g.visible=live;if(live)setTimeout(()=>dinner(0),900);};
  G.readyQ.push(()=>{const h=G.hotspots.find(h=>h.room===v.room&&h.x===r.ox&&Math.abs(h.z-(r.D/2-0.9))<0.01);if(h){h.label=()=>LP.paid===false&&LP.venue===v.id?'Leave':'Go home';h.fn=()=>{if(LP.paid===false&&LP.venue===v.id){toast('The host steps in front of the door. "Your party\'s check, sir."');bill();return;}goHome();};}});
  r.upd.push((dt,t)=>{if(!(LP.paid===false&&LP.venue===v.id))return;if(Math.random()<dt*0.12){const w=Math.random()<0.5?sS:sC;if(!w.bub)G.bubble(w,G.bondLine(w===sS?'shyam':'connor').slice(0,34),4);}});}
VENUES.forEach(buildVenue);
const curV=()=>VENUES.find(v=>v.id===LP.venue)||VENUES[0];
function dinner(i){if(LP.paid!==false)return;const v=curV();if(i>=v.courses.length){wrapUp();return;}const c=v.courses[i];
  if(of21()){G.drink(i>=3?1.0:0.6,'drinks');}else{G.advance(15);}S.hunger=Math.min(100,S.hunger+11);
  const who=i%2?'connor':'shyam';
  dlg(v.name,'Course '+(i+1)+' of '+v.courses.length+' · LARPing as fund partners',`<p><b>${esc(c[0])}.</b> ${esc(c[1])}</p><div class="who"><div class="av" style="background:${who==='shyam'?'#151a2b':'#2b3a55'}">${who==='shyam'?'SH':'CO'}</div><q>${esc(G.bondLine(who))}</q></div>${of21()?'':'<p class="note">You\'re under 21: your drinks are mocktails. The LARP continues.</p>'}`,[
    {t:i<v.courses.length-1?'Next course':'"Gentlemen, I think we have a deal."',gold:true,fn:()=>{dinner(i+1);return'keep';}},
    {t:'Stay in character: "Let\'s circle back post-close."',fn:()=>{G.addSpirit(1);toast('Shyam: "Very GP of you. Very double-oh."');dinner(i+1);return'keep';}},
    {t:'Do your own Bond line',fn:()=>{G.addSpirit(1.5);toast(pick(['"Agent Trojan. Licensed to split the check." They clap.','"I take my sake the way I take my midterms: under pressure." Connor stands up to applaud.','"From USC, with love." Shyam slowly removes his sunglasses. Then puts them back on.']));dinner(i+1);return'keep';}}]);}
function wrapUp(){const v=curV();const pool=ENDINGS.filter(e=>!e.when||e.when());const e=pool[(LP.count*3+Math.floor(Math.random()*pool.length))%pool.length];LP.ending=e;
  const vs=VR[v.id];if(vs){vs.sS.g.visible=vs.sC.g.visible=false;}
  if(e.share===0){LP.paid=true;G.addSpirit(3);G.save();dlg(v.name,'End of the night',`<p>${esc(e.text)}</p><p>"${esc(G.bondLine('shyam'))}"</p>`,[{t:'"…Thank you, Shyam."',gold:true,fn:goHome}]);setTimeout(()=>G.text&&G.text('Shyam','dinner was on me. tell no one. it ruins the mystique'),5000);return;}
  dlg(v.name,'End of the night',`<p>${esc(e.text)}</p>`,[{t:'Open the folder',gold:true,fn:()=>{bill();return'keep';}}]);}
function bill(){const v=curV(),e=LP.ending||ENDINGS[0];const share=e.share==null?1:e.share;const amt=Math.round(v.total*share);
  dlg('The check',v.name+' · party of 3',`<div class="list">${v.bill.map(x=>`<div class="li"><span>${esc(x[0])}</span><b>${G.money(x[1])}</b></div>`).join('')}<div class="li"><b>TOTAL</b><b style="font:700 22px Oswald">${G.money(v.total)}</b></div>${share<1?`<div class="li"><b>Your share (after the declines)</b><b>${G.money(amt)}</b></div>`:''}</div><p class="note">You have ${G.money(Math.max(0,S.money))}${S.money<0?' (you\'re already in debt)':''}. The card reader does not care.</p>`,[
    {t:'Pay '+G.money(amt),gold:true,fn:()=>{S.money-=amt;G.logTx&&G.logTx(-amt,v.name+' (LARP dinner)');LP.paid=true;G.sfx(S.money<0?'err':'coin');G.save();
      dlg(v.name,'Paid',`<p>${S.money<0?'Approved. Somehow. Your balance is now <b>−'+G.money(-S.money)+'</b>. Cardinal Bank sends a concerned notification.':'Approved.'}</p><p>Connor: "${esc(G.bondLine('connor'))}" Shyam: "the uber black is on me. forever."</p>`,[{t:'Go home',gold:true,fn:goHome}]);
      setTimeout(()=>G.text&&G.text('Connor',pick(['great op partner 🤝','mission accomplished. next op in 48 hours. burn this message','the fund thanks you for your service'])),5000);return'keep';}}]);}
function goHome(){G.fade(()=>{G.exitRoom(true);const h=PL.home;P.pos.set(h.x+1.5,0,h.z+1.5);P.pos.y=G.groundAt(P.pos.x,P.pos.z,1);G.advance(40);toast('Your Uber Black drops you at your door. The driver says "rough close?"','big');});}
// Bond riffs wherever Shyam shows up
G.hooks.push((dt)=>{for(const id in inst){const n=inst[id];if(n.g.visible&&P.inside===id&&!n.bub&&Math.random()<dt*0.08)G.bubble(n,G.bondLine('shyam').slice(0,34),4);}});

/* ---------- Uber Black ---------- */
function uberApp(){if(!LP.uber){dlg('Uber Black','Invite only',`<p>"Uber Black is available to verified partners."</p><p class="note">You are not a partner. (Somebody you know might have a LARP for you.)</p>`,[{t:'Home',alt:true,fn:()=>{G.phone();return'keep';}}]);return;}
  const ps=WD.P.slice().sort((a,b)=>a.n.localeCompare(b.n));
  dlg('Uber Black','Billed to Connor\'s account · forever',`<p class="note">Black Escalade, two minutes away. Pick a destination.</p><div class="list">${ps.map(p=>`<div class="li"><div class="t"><b>${esc(p.n)}</b><small>${Math.round(Math.hypot(p.x-(P.inside?G.roomOut().x:P.pos.x),p.z-(P.inside?G.roomOut().z:P.pos.z)))} m</small></div><button class="btn gold" data-ub="${esc(p.id)}">Ride</button></div>`).join('')}</div>`,[{t:'Home',alt:true,fn:()=>{G.phone();return'keep';}}]);
  $('dlgB').querySelectorAll('[data-ub]').forEach(b=>b.onclick=()=>{const p=PL[b.dataset.ub];G.closeDlg();if(P.car){toast('You\'re driving. Park first.');return;}G.fade(()=>{G.teleport(p);G.advance(8);toast(pick(['Your Uber Black (driver: Marco) glides up to ','The Escalade drops you at ','Water bottle, aux cord, silence. Arrived: '])+p.n+'.','big');});});}
G.extraApps=(G.extraApps||[]).concat([['uber','Uber Black']]);G.appHandlers=Object.assign(G.appHandlers||{},{uber:uberApp});

/* ---------- debt shows up in the HUD ---------- */
G.hooks.push(()=>{const el=$('money');if(!el)return;if(S.money<0){el.textContent='−$'+Math.ceil(-S.money);el.style.color='#ff6b6b';}else if(el.style.color)el.style.color='';});
}
