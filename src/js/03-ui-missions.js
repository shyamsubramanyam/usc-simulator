{
'use strict';
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,camera,renderer,clamp,lerp,pip,WD}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PL=Object.fromEntries(WD.P.map(p=>[p.id,p]));G.PL=PL;
const toast=G.toast;const money=n=>'$'+(Math.round(n*100)/100).toFixed(n%1?2:0);G.money=money;

/* ---------- dialogs ---------- */
let dlgOn=false;
function dlg(title,sub,html,opts){$('dlgT').textContent=title;$('dlgS').textContent=sub||'';const b=$('dlgB');b.innerHTML=html||'';
  if(opts&&opts.length){const o=document.createElement('div');o.className='opts';opts.forEach(op=>{const bt=document.createElement('button');bt.className='btn'+(op.alt?' alt':'')+(op.gold?' gold':'');bt.disabled=!!op.dis;bt.innerHTML='<span>'+esc(op.t)+'</span>'+(op.pr?'<span class="pr">'+esc(op.pr)+'</span>':'');
    bt.onclick=()=>{G.sfx('click');const before=G.dlgSeq;const r=op.fn&&op.fn();if(r!=='keep'&&G.dlgSeq===before)closeDlg();};o.appendChild(bt);});b.appendChild(o);}
  G.dlgSeq=(G.dlgSeq||0)+1;$('dlg').classList.add('on');dlgOn=true;G.setUI(true);G.onDlgOpen&&G.onDlgOpen();}
function closeDlg(){$('dlg').classList.remove('on');dlgOn=false;G.setUI(false);G.dlgSeq=(G.dlgSeq||0)+1;if(G.onDlgClose){const f=G.onDlgClose;G.onDlgClose=null;f();}}
G.dlg=dlg;G.closeDlg=closeDlg;
const logTx=(a,w)=>{S.tx=S.tx||[];S.tx.unshift([S.gt,a,w]);if(S.tx.length>60)S.tx.length=60;};G.logTx=logTx;
function pay(n,what){if(S.money+1e-9<n){toast('Not enough cash for '+what+'.');G.sfx('err');return false;}S.money-=n;logTx(-n,what);G.sfx('coin');toast('−'+money(n)+' · '+what,'money');return true;}
function earn(n,what){S.money+=n;logTx(n,what);G.sfx('coin');toast('+'+money(n)+' · '+what,'money');}
G.pay=pay;G.earn=earn;
const spirit=n=>{S.spirit+=n;};G.addSpirit=spirit;

/* ---------- missions ---------- */
const M=[
 ['tommy','Fight On at Tommy','Walk to Tommy Trojan and press G to throw up the Victory sign.','tommy',10,10],
 ['burrito','The Dulce line','Get a breakfast burrito at Cafe Dulce in USC Village.','dulce',5,10],
 ['marshall','Go to class','Attend a lecture at Fertitta Hall (Marshall).','jff',0,10],
 ['bbg','Trade on the terminal','Use the Bloomberg Terminal at Marshall to make a trade.','jff',10,15],
 ['chalk','Chalk Trousdale','Make a chalk drawing on Trousdale Parkway.','trousdale',10,10],
 ['leavey','Lock in at Leavey','Study at Leavey Library.','leavey',5,5],
 ['traveler','Meet Traveler','Visit the Traveler statue.','traveler',5,5],
 ['heisman','Count the Heismans','See the trophies at Heritage Hall.','heritage',5,5],
 ['lyon','Get a lift in','Work out at the Lyon Center.','lyon',5,5],
 ['bike','Bike Trousdale','Press B to summon a bike, E to ride it 300 m.',null,10,5],
 ['game','Beat the Bruins','Watch USC vs. UCLA at the Coliseum.','coliseum',20,25],
 ['palms','Swing by Palms','Hang out at Palms, 1256 W Adams.','palms',5,10],
 ['rocks',"A round at Rock's","Order a drink at Rock & Reilly's (soda counts if you're under 21).",'rocks',5,10],
 ['auggie','Who is Auggie Rose?',"Find Auggie Rose inside Rock's and talk to him.",'rocks',5,10],
 ['party','Get into Sigma Chi','Party on The Row after 9pm. Bring the password, or know your USC trivia.','sigchi',10,20],
 ['pong','Pong champion','Win a game of pong at the Sigma Chi party.','sigchi',20,30],
 ['metro','Ride the E Line','Take the Metro from Expo Park/USC.','expo',5,5],
 ['pnl','Make the desk money','Book +$25,000 P&L on the Marshall terminal.','jff',25,20],
 ['sleep','Lights out','Go back to your room in the Village and sleep.','home',0,5]];
G.missions=M;
function complete(id){if(S.done[id])return;const m=M.find(x=>x[0]===id);S.done[id]=true;if(!m)return;toast('Mission complete: '+m[1],'big');G.sfx('fanfare');if(m[4])earn(m[4],'mission reward');spirit(m[5]);
  const cur=M[S.cur];if(!cur||S.done[cur[0]])nextMission(true);G.save();}
G.complete=complete;
function nextMission(silent){for(let i=1;i<=M.length;i++){const j=(S.cur+i)%M.length;if(!S.done[M[j][0]]){S.cur=j;if(!silent)toast('Mission: '+M[j][1]);return;}}S.cur=-1;}
G.actions.KeyJ=()=>nextMission(false);
if(S.done[M[S.cur]?.[0]])nextMission(true);
const arrowG=$('arrg');G.pointArrow=(x,z)=>{const dx=x-P.pos.x,dz=z-P.pos.z;const ang=Math.atan2(dx,-dz)-(-G.cam.cy);$('arrow').style.display='';arrowG.setAttribute('transform','rotate('+(ang*180/Math.PI)+' 22 22)');return Math.hypot(dx,dz);};
G.hooks.push(()=>{if(G.gig&&G.gig.on){G.gigHud();return;}if(G.wp){const w=G.wp;$('mission').style.display='';$('mt').textContent='Waypoint';$('mdsc').textContent=w.n;if(P.inside){$('mdist').textContent='';$('arrow').style.display='none';return;}const d=G.pointArrow(w.x,w.z);$('mdist').textContent=Math.round(d)+' m';if(d<7){G.wp=null;toast('You made it: '+w.n);}return;}const m=M[S.cur];const box=$('mission'),ar=$('arrow');if(!m||S.cur<0){box.style.display='none';ar.style.display='none';return;}
  box.style.display='';$('mt').textContent=m[1];$('mdsc').textContent=m[2];
  const tgt=m[3]&&PL[m[3]];if(tgt&&!P.inside){const dx=tgt.x-P.pos.x,dz=tgt.z-P.pos.z,d=Math.hypot(dx,dz);$('mdist').textContent=d<6?'You\'re here':Math.round(d)+' m · '+tgt.n;
    const ang=Math.atan2(dx,-dz)-(-G.cam.cy);ar.style.display='';arrowG.setAttribute('transform','rotate('+(ang*180/Math.PI)+' 22 22)');}
  else{$('mdist').textContent=P.inside?'':'';ar.style.display='none';}
  if(m[0]==='bike'&&P.bikeDist>300)complete('bike');});
G.onEmote=()=>{const d=Math.hypot(P.pos.x,P.pos.z);if(d<14&&!P.inside){complete('tommy');spirit(2);toast('FIGHT ON! ✌','big');}else spirit(0.5);G.onEmoteRoom&&G.onEmoteRoom();};

/* ---------- time gates ---------- */
const H=()=>G.hour();
const openAt=(o,c)=>{const h=H();return o<c?(h>=o&&h<c):(h>=o||h<c);};
const hrs=h=>{const hh=Math.floor(h)%24,mm=Math.round((h%1)*60);return((hh%12)||12)+(mm?':'+String(mm).padStart(2,'0'):'')+(hh<12?'am':'pm');};
function waitUntil(h){let m=h*60-G.minOfDay();if(m<0)m+=1440;G.advance(m);toast('Time passes… it\'s '+G.fmtTime(S.gt));}
G.openAt=openAt;G.waitUntil=waitUntil;
function closed(p,o,c){dlg(p.n,'Closed',`<p>${esc(p.n)} is open ${hrs(o)}–${hrs(c)} in-game. It's ${G.fmtTime(S.gt)}.</p>`,[{t:'Wait until '+hrs(o),fn:()=>waitUntil(o)},{t:'Leave',alt:true}]);}
function fade(f){const el=$('fade');el.style.opacity=1;setTimeout(()=>{f();el.style.opacity=0;},360);}
G.fade=fade;

/* ---------- places ---------- */
const VERB={dulce:'Enter Cafe Dulce',rocks:"Enter Rock & Reilly's",sigchi:'Knock on the Sigma Chi door',palms:'Enter Palms',jff:'Enter Fertitta Hall (Marshall)',coliseum:'Go to the game',study:'Study here',home:'Go to your room',chalk:'Chalk Trousdale',metro:'Ride the Metro',dining:'Swipe in',gym:'Work out',tj:"Shop at Trader Joe's",coffee:'Order coffee',food:'Grab food',quad:'Hang out on the quad',class:'Attend a lecture'};
G.placeVerb=p=>VERB[p.id]||VERB[p.k]||('Look at '+p.n);
function sleep(){const h=H();let m=8*60-G.minOfDay();if(m<=180)m+=1440;G.advance(m);S.energy=100;S.buzz=0;S.hunger=Math.max(20,S.hunger);complete('sleep');G.save();toast('You slept. Good morning, Trojan.','big');}
const ACT={
 tommy:p=>dlg('Tommy Trojan','The Trojan Shrine · dedicated 1930',`<p>The bronze Trojan on Hahn Plaza is the center of campus and the default meeting spot. Students guard it, and wrap it in duct tape, during UCLA rivalry week.</p><p class="note">Press G here to throw up the Victory sign.</p>`,[{t:'Take a photo with Tommy',fn:()=>{spirit(1);toast('Posted. 212 likes. Fight On.');}},{t:'Close',alt:true}]),
 traveler:p=>{complete('traveler');dlg('Traveler','The Trojan horse',`<p>Traveler, a white horse ridden by a Trojan warrior, has led USC onto the Coliseum field since 1961. Every TD, Traveler gallops.</p>`,[{t:'Close'}]);},
 hecuba:p=>dlg('Hecuba, Queen of Troy','USC Village',`<p>The bronze queen at the heart of the Village, Tommy Trojan's counterpart on the north side of Jefferson.</p>`,[{t:'Close'}]),
 heritage:p=>{complete('heisman');dlg('Heritage Hall','Home of USC Athletics',`<p>The lobby holds USC's Heisman Trophies, eight in all:</p><p>Mike Garrett (1965) · O.J. Simpson (1968) · Charles White (1979) · Marcus Allen (1981) · Carson Palmer (2002) · Matt Leinart (2004) · Reggie Bush (2005, reinstated 2024) · Caleb Williams (2022)</p>`,[{t:'Close'}]);},
 bovard:p=>dlg('Bovard Auditorium','Built 1921',`<p>The Romanesque tower that anchors Trousdale Parkway. Concerts, convocation, and a lot of first-day photos.</p>`,[{t:'Close'}]),
 galen:p=>dlg('Galen Center','Opened 2006',`<p>Trojan basketball and volleyball. Student section stands the whole game.</p>`,[{t:'Catch a hoops game (2h)',pr:'Free',fn:()=>{G.advance(120);spirit(6);S.energy-=6;toast('USC wins in overtime. The Galen roof almost came off.');}},{t:'Close',alt:true}]),
 shrine:p=>dlg('Shrine Auditorium','Opened 1926',`<p>The Moorish-revival venue across Jefferson. It's hosted the Oscars, the Grammys, and every large concert you've walked past on the way to class.</p>`,[{t:'Close'}]),
 row:p=>dlg('The Row','West 28th Street',`<p>USC's Greek Row. Quiet at noon, loud at midnight. Sigma Chi's house is on this block.</p>`,[{t:'Close'}]),
 doheny:p=>study(p,false),leavey:p=>study(p,true),
 jff:p=>G.enter('marshall'),
 popovich:p=>lecture(p),
 dulce:p=>openAt(7,20)?G.enter('dulce'):closed(p,7,20),
 rocks:p=>openAt(11,2)?G.enter('rocks'):closed(p,11,2),
 palms:p=>{complete('palms');G.enter('palms');},
 sigchi:p=>G.sigchiDoor(p),
 coliseum:p=>G.coliseum(),
 trousdale:p=>G.chalk(),
 home:p=>dlg('Your Room','McCarthy Honors Residential College',`<p>Twin XL bed, a fridge full of Trader Joe's, and a window facing the Village.</p>`,[{t:'Sleep until morning',fn:sleep},{t:'Nap (1 hour)',fn:()=>{G.advance(60);S.energy=Math.min(100,S.energy+25);S.buzz=Math.max(0,S.buzz-1);toast('Power nap complete.');}},{t:'Save game',fn:()=>{G.save();toast('Saved.');}},{t:'Leave',alt:true}]),
 expo:p=>metro(p,'vermont'),vermont:p=>metro(p,'expo'),
 parkside:p=>dining(p),evk:p=>dining(p),
 tcc:p=>shop(p,'Ronald Tutor Campus Center food court',[['Chicken bowl',13,35,0],['Pizza slice + drink',10,25,0],['Boba',7,8,10]]),
 village_sb:p=>shop(p,'Starbucks',[['Cold brew',5.75,2,25],['Pumpkin cream cold brew',6.75,4,25],['Bacon gouda sandwich',6.25,25,5]]),
 tj:p=>{complete('tj');shop(p,"Trader Joe's",[['Mandarin orange chicken',5.49,40,0],['Everything bagel seasoning snacks',3.99,15,0],['Dark chocolate peanut butter cups',4.49,12,4],['Fresh flowers (for someone)',6.99,0,0,'spirit']]);},
 lyon:p=>dlg('Lyon Center','USC Recreation',`<p>Racks are full. Someone's filming a TikTok by the mirrors.</p>`,[{t:'Lift (1h)',fn:()=>workout(60,'Hit legs. You\'ll feel it on the Leavey stairs.')},{t:'Run the track (40 min)',fn:()=>workout(40,'Ran 5K. Garmin says you\'re a legend.')},{t:'Pickup basketball (1h)',fn:()=>workout(60,'Won 2 of 3. Trash talk was elite.')},{t:'Leave',alt:true}]),
 mccarthy:p=>dlg('McCarthy Quad','The lawn between Leavey and Doheny',`<p>Hammocks, spikeball, and someone with a speaker playing the Spirit of Troy's set.</p>`,[{t:'Lie in the grass (30 min)',fn:()=>{G.advance(30);S.energy=Math.min(100,S.energy+8);spirit(1);toast(G.wx&&G.wx.rain>0.05?'Grass is wet. Bold choice.':'Sun on your face. Peak USC.');}},{t:'Play spikeball (45 min)',fn:()=>{G.advance(45);S.energy-=8;spirit(2);toast('Your team went 3–1.');}},{t:'Leave',alt:true}]),
 fisher:p=>dlg(p.n,'',`<p>${esc(p.d)}</p>`,[{t:'Close'}])};
G.placeAct=p=>{if(P.bike){toast('Hop off the bike first (E).');return;}(ACT[p.id]||((p)=>dlg(p.n,'',`<p>${esc(p.d)}</p>`,[{t:'Close'}])))(p);};
function workout(m,msg){if(S.energy<15){toast('Too tired to work out. Eat or sleep first.');return;}G.advance(m);S.energy-=m*0.3;S.hunger-=m*0.2;spirit(2);complete('lyon');toast(msg);}
function study(p,lv){const opts=[{t:'Study (2h)',fn:()=>{if(S.energy<10){toast('You fall asleep on your notes.');G.advance(60);S.energy+=15;return;}G.advance(120);S.energy-=12;S.know+=2;spirit(1);if(lv)complete('leavey');toast('Locked in. Knowledge +2.');}},
   {t:'Nap in the stacks (1h)',fn:()=>{G.advance(60);S.energy=Math.min(100,S.energy+22);toast('Nobody judged you. Everyone does it.');}}];
  if(lv)opts.splice(1,0,{t:'Work-study shift at the desk (3h)',pr:'+$54',fn:()=>{G.advance(180);S.energy-=10;earn(54,'work-study pay');}});
  opts.push({t:'Leave',alt:true});
  dlg(p.n,lv?'Open 24 hours in-game':'Built 1932',lv?`<p>It's ${G.fmtTime(S.gt)} and every outlet is taken. The second floor is silent; the first floor is a group-project war zone.</p>`:`<p>The reading room ceiling is worth the walk. Quiet rules are enforced by glares.</p>`,opts);}
function lecture(p){if(!openAt(8,22)){closed(p,8,22);return;}dlg(p.n,'Marshall School of Business',`<p>A case discussion on a leveraged buyout. Cold calls are live.</p>`,[{t:'Attend lecture (1h 20m)',fn:()=>{G.advance(80);S.energy-=8;S.know+=2;spirit(1);complete('marshall');toast(Math.random()<0.5?'Got cold-called and nailed it.':'Took notes on the debt schedule. Knowledge +2.');}},{t:'Leave',alt:true}]);}
G.lecture=lecture;
function dining(p){dlg(p.n,'Dining hall',`<p>Stir-fry station, pizza, a salad bar, and soft serve. Meal swipe or pay at the door.</p>`,[{t:'Use a meal swipe',pr:'Free',fn:()=>{G.advance(30);S.hunger=Math.min(100,S.hunger+50);toast('Full. The soft serve machine was working today.');}},{t:'Leave',alt:true}]);}
function shop(p,title,items){dlg(p.n,title,`<p class="note">In-game prices; approximate.</p>`,[...items.map(it=>({t:it[0],pr:money(it[1]),fn:()=>{if(!pay(it[1],it[0]))return;G.advance(10);S.hunger=Math.min(100,S.hunger+it[2]);S.energy=Math.min(100,S.energy+it[3]);if(it[4]==='spirit')spirit(3);if(it[2]>=20)toast('That hit.');}})),{t:'Leave',alt:true}]);}
G.shop=shop;
function metro(p,to){const q=PL[to];dlg(p.n,'Metro E Line',`<p>The train runs along Exposition Boulevard. Next one in about 4 minutes.</p>`,[{t:'Ride to '+q.n,pr:'$1.75',fn:()=>{if(!pay(1.75,'TAP fare'))return;fade(()=>{G.advance(8);teleport(q);complete('metro');});}},{t:'Leave',alt:true}]);}
function teleport(q){if(P.inside)G.exitRoom(true);P.bike=false;P.swing=null;P.vel.set(0,0,0);P.pos.set(q.x+1.5,0,q.z+1.5);P.pos.y=G.groundAt(P.pos.x,P.pos.z,1);}
G.teleport=teleport;

/* ---------- map ---------- */
const mc=$('mapc'),mx=mc.getContext('2d');const[bx0,bx1,bz0,bz1]=WD.bounds;
let base=null;const view={s:0.6,x:0,z:-300};
function renderBase(){const sc=1.2;const c=document.createElement('canvas');c.width=Math.ceil((bx1-bx0)*sc);c.height=Math.ceil((bz1-bz0)*sc);const g=c.getContext('2d');g.scale(sc,sc);g.translate(-bx0,-bz0);
  g.fillStyle='#dcd3c3';g.fillRect(bx0,bz0,bx1-bx0,bz1-bz0);
  const poly=(p,f)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=f;g.fill();};
  G.campusPolys.forEach(p=>poly(p,'#ece4d3'));
  const AC={g:'#9cc27a',f:'#7fb35f',t:'#c0644e',p:'#bdbdbd',w:'#7db8e0',z:'#e6d8c2'};WD.A.forEach(a=>poly(W.unflat(a[1]),AC[a[0]]));
  g.lineCap='round';g.lineJoin='round';for(const r of W.roadPolys){g.beginPath();r.p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.strokeStyle=r.t==='r'?'#ffffff':'#d9b58f';g.lineWidth=r.t==='r'?r.w:Math.max(1.5,r.w*0.8);g.stroke();}
  W.bld.forEach(b=>poly(b.p,b.h>20?'#a05040':'#b5755f'));
  g.font='600 9px Inter';g.fillStyle='#5a4a3a';const seen=new Set();for(const r of W.roadPolys){if(r.t!=='r'||!r.n||seen.has(r.n)||r.w<9)continue;seen.add(r.n);const p=r.p[Math.floor(r.p.length/2)];g.fillText(r.n.replace('West ','W ').replace('South ','S '),p[0],p[1]);}
  base={c,sc};}
function drawMap(){const w=mc.clientWidth,h=mc.clientHeight;if(mc.width!==w*devicePixelRatio){mc.width=w*devicePixelRatio;mc.height=h*devicePixelRatio;}
  mx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);mx.fillStyle='#cfc6b4';mx.fillRect(0,0,w,h);
  const toS=(x,z)=>[(x-view.x)*view.s+w/2,(z-view.z)*view.s+h/2];
  const o=toS(bx0,bz0);mx.imageSmoothingEnabled=true;mx.drawImage(base.c,o[0],o[1],(bx1-bx0)*view.s,(bz1-bz0)*view.s);
  for(const p of WD.P){const[sx,sy]=toS(p.x,p.z);mx.beginPath();mx.arc(sx,sy,6,0,7);mx.fillStyle=p.k==='sight'?'#fff':'#ffcc00';mx.fill();mx.lineWidth=2;mx.strokeStyle='#4a0000';mx.stroke();
    if(view.s>0.45){mx.font='700 12px Inter';mx.lineWidth=3;mx.strokeStyle='rgba(255,255,255,.9)';mx.strokeText(p.n,sx+9,sy+4);mx.fillStyle='#4a0000';mx.fillText(p.n,sx+9,sy+4);}}
  const[px,py]=toS(P.inside?G.roomOut().x:P.pos.x,P.inside?G.roomOut().z:P.pos.z);mx.save();mx.translate(px,py);mx.rotate(-P.yaw+Math.PI);mx.beginPath();mx.moveTo(0,-11);mx.lineTo(8,9);mx.lineTo(0,4);mx.lineTo(-8,9);mx.closePath();mx.fillStyle='#990000';mx.fill();mx.strokeStyle='#fff';mx.lineWidth=2;mx.stroke();mx.restore();}
let mapDrag=null,pinch=null;const pts=new Map();
mc.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);mc.setPointerCapture(e.pointerId);mapDrag={x:e.clientX,y:e.clientY,moved:0};if(pts.size===2){const a=[...pts.values()];pinch={d:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),s:view.s};}});
mc.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2&&pinch){const a=[...pts.values()];view.s=clamp(pinch.s*Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])/pinch.d,0.2,4);drawMap();return;}
  if(mapDrag){const dx=e.clientX-mapDrag.x,dy=e.clientY-mapDrag.y;mapDrag.moved+=Math.abs(dx)+Math.abs(dy);mapDrag.x=e.clientX;mapDrag.y=e.clientY;view.x-=dx/view.s;view.z-=dy/view.s;drawMap();}});
mc.addEventListener('pointerup',e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(mapDrag&&mapDrag.moved<6){const r=mc.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)/view.s+view.x,z=(e.clientY-r.top-r.height/2)/view.s+view.z;let best=null,bd=16/view.s;for(const p of WD.P){const d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;best=p;}}if(best)travelAsk(best);}mapDrag=null;});
mc.addEventListener('wheel',e=>{e.preventDefault();view.s=clamp(view.s*(e.deltaY<0?1.15:0.87),0.2,4);drawMap();},{passive:false});
function travelAsk(p){closeMap();dlg('Travel to '+p.n,'',`<p>${esc(p.d)}</p>`,[{t:'Travel there',gold:true,fn:()=>fade(()=>{teleport(p);toast('Arrived: '+p.n);})},{t:'Cancel',alt:true}]);}
function openMap(){if(!base)renderBase();$('mapov').classList.add('on');G.setUI(true);const o=P.inside?G.roomOut():P.pos;view.x=o.x;view.z=o.z;
  $('maplist').innerHTML=WD.P.slice().sort((a,b)=>a.n.localeCompare(b.n)).map(p=>`<button data-id="${esc(p.id)}">${esc(p.n)}</button>`).join('');
  $('maplist').querySelectorAll('button').forEach(b=>b.onclick=()=>travelAsk(PL[b.dataset.id]));requestAnimationFrame(drawMap);}
function closeMap(){$('mapov').classList.remove('on');G.setUI(false);}
$('mapX').onclick=closeMap;$('bMap').onclick=()=>openMap();G.actions.KeyM=openMap;G.openMap=openMap;
addEventListener('resize',()=>{if($('mapov').classList.contains('on'))drawMap();});

/* ---------- things to do ---------- */
function todo(tab='m'){const ms=M.map((m,i)=>`<div class="li ${S.done[m[0]]?'done':''}"><div class="t"><b>${S.done[m[0]]?'<span class="ck">✓</span> ':''}${esc(m[1])}</b><small>${esc(m[2])}${m[4]?' · +$'+m[4]:''}</small></div>${S.done[m[0]]?'':`<button class="btn alt" data-m="${i}">Track</button>`}</div>`).join('');
  const pl=WD.P.map(p=>`<div class="li"><div class="t"><b>${esc(p.n)}</b><small>${esc(p.d)} · ${Math.round(Math.hypot(p.x-P.pos.x,p.z-P.pos.z))} m</small></div><button class="btn alt" data-p="${esc(p.id)}">Go</button></div>`).join('');
  const done=M.filter(m=>S.done[m[0]]).length;
  dlg('Things to do',done+'/'+M.length+' missions',`<div class="tabs"><button class="btn ${tab==='m'?'gold':'alt'}" id="tbM">Missions</button><button class="btn ${tab==='p'?'gold':'alt'}" id="tbP">Places</button></div><div class="list">${tab==='m'?ms:pl}</div>`,[{t:'Close',alt:true}]);
  $('tbM').onclick=()=>todo('m');$('tbP').onclick=()=>todo('p');
  $('dlgB').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{S.cur=+b.dataset.m;closeDlg();toast('Tracking: '+M[S.cur][1]);});
  $('dlgB').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>travelAsk(PL[b.dataset.p]));}
$('bTodo').onclick=()=>todo();G.actions.KeyL=()=>todo();

/* ---------- pause menu ---------- */
const Q={low:[0.75,false,900],med:[1,true,1300],high:[Math.min(devicePixelRatio||1,2),true,1600]};
function applyQ(){const q=Q[S.q]||Q.high;renderer.setPixelRatio(q[0]);renderer.shadowMap.enabled=q[1];W.sun.castShadow=q[1];renderer.setSize(innerWidth,innerHeight,false);G.resizePost&&G.resizePost();scene.traverse(o=>{if(o.material&&o.material.needsUpdate!==undefined)o.material.needsUpdate=true;});}
function menu(){const seg=(k,vals,lab)=>`<div class="seg">${vals.map(v=>`<button data-k="${k}" data-v="${v}" class="${String(S[k])===String(v)?'on':''}">${lab(v)}</button>`).join('')}</div>`;
  dlg('Paused','USC Simulator',`<div class="grid2"><span>Graphics</span>${seg('q',['low','med','high'],v=>({low:'Low',med:'Medium',high:'High'}[v]))}<span>Sound</span>${seg('snd',[true,false],v=>v?'On':'Off')}<span>Music</span>${seg('mus',[true,false],v=>v?'On':'Off')}<span>Holiday music</span>${seg('hol',[true,false],v=>v?'On':'Off')}<span>Time</span><span>${esc(G.fmtTime(S.gt))} · speed ${$('bSpeed').textContent}</span></div>
    <p class="note">Weather: ${esc(WD?'' :'')}${G.wx&&G.wx.live?'live Los Angeles forecast (Open-Meteo)':'typical December weather (outside forecast window)'}. Map © OpenStreetMap contributors.</p>`,
   [{t:'Resume',gold:true},{t:'Campus map',fn:()=>{closeDlg();openMap();return'keep';}},{t:'Things to do',fn:()=>{todo();return'keep';}},{t:'Customize character',fn:()=>{G.customize();return'keep';}},{t:'Save game',fn:()=>{G.save();toast('Saved.');}},{t:'Reset progress',alt:true,fn:()=>{dlg('Reset progress?','',`<p>This clears cash, missions and your character.</p>`,[{t:'Reset',fn:()=>{try{localStorage.removeItem('uscsim1');}catch(e){}location.reload();}},{t:'Cancel',alt:true}]);return'keep';}},{t:'Main menu',alt:true,fn:()=>{G.save();location.reload();}}]);
  $('dlgB').querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=b.dataset.v;S[k]=v==='true'?true:v==='false'?false:v;if(k==='q')applyQ();G.audioPrefs&&G.audioPrefs();G.sfx('click');menu();});}
G.actions.escape=()=>{if(G.mgStop)G.mgStop();if($('mapov').classList.contains('on'))return closeMap();if(dlgOn)return closeDlg();if(G.isStarted())menu();};
$('bMenu').onclick=()=>menu();
applyQ();

/* ---------- customize ---------- */
let pv=null;
function customize(fromTitle){const C=S.char;
  const sw=(k,arr,col)=>`<div class="sw">${arr.map((c,i)=>`<button aria-label="${k} ${i+1}" data-k="${k}" data-v="${i}" class="${C[k]===i?'on':''}" style="background:${col?col(c):c}"></button>`).join('')}</div>`;
  const seg=(k,arr)=>`<div class="seg">${arr.map((c,i)=>`<button data-k="${k}" data-v="${i}" class="${C[k]===i?'on':''}">${esc(c)}</button>`).join('')}</div>`;
  dlg('Your Trojan','Customize','<canvas id="preview"></canvas><div class="grid2"><label for="cn">Name</label><input id="cn" type="text" maxlength="18" value="'+esc(C.name)+'"><label for="ca">Age</label><input id="ca" type="number" min="18" max="30" value="'+C.age+'">'+
    '<span>Build</span>'+seg('build',['Slim','Average','Broad'])+'<span>Skin</span>'+sw('skin',['#f1d1b5','#e0b18e','#c68c5e','#8d5a3b','#5a3a26'])+'<span>Hair</span>'+sw('hair',['#1b1310','#4a2e1b','#8a5a2b','#d9b26a','#b04a24','#9a9a9a'])+'<span>Hairstyle</span>'+seg('hs',['Short','Long','Buzz','Bun'])+
    '<span>Top</span>'+sw('shirt',['#990000','#ffcc00','#f2f2f2','#1d1d1f','#9b9b9b','#1f2d4d'])+'<span>Pants</span>'+sw('pants',['#2e4a72','#b59f7a','#202020','#7c7c7c','#7a0000'])+'<span>Hat</span>'+seg('hat',['None','Cardinal cap','Gold beanie','Backwards cap'])+'</div><p class="note">Age matters: Rock\'s cards everyone, and only 21+ get served alcohol.</p>',
    [{t:'Randomize',alt:true,fn:()=>{Object.assign(C,{build:rnd(3),skin:rnd(5),hair:rnd(6),hs:rnd(4),shirt:rnd(6),pants:rnd(5),hat:rnd(4)});customize(fromTitle);return'keep';}},{t:fromTitle?'Done — Play':'Done',gold:true,fn:()=>{C.name=($('cn').value||'Trojan').slice(0,18);C.age=clamp(parseInt($('ca').value)||21,18,30);G.rebuildPlayer();G.save();if(fromTitle){G.audioInit();G.start();}}}]);
  const rnd=n=>Math.floor(Math.random()*n);
  $('dlgB').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{C.name=($('cn').value||'Trojan').slice(0,18);C.age=clamp(parseInt($('ca').value)||21,18,30);C[b.dataset.k]=+b.dataset.v;customize(fromTitle);});
  // preview
  const cv=$('preview');if(!pv){pv={r:new THREE.WebGLRenderer({antialias:true,alpha:true}),s:new THREE.Scene(),c:new THREE.PerspectiveCamera(30,2,0.1,50)};pv.s.add(new THREE.HemisphereLight(0xffffff,0x553333,1.0));const dl=new THREE.DirectionalLight(0xffffff,0.6);dl.position.set(2,3,4);pv.s.add(dl);pv.c.position.set(0,1.2,5.2);pv.c.lookAt(0,0.95,0);}
  cv.replaceWith(pv.r.domElement);pv.r.domElement.id='preview';const w=pv.r.domElement.parentElement.clientWidth-32||400;pv.r.setPixelRatio(Math.min(devicePixelRatio,2));pv.r.setSize(w,190);pv.c.aspect=w/190;pv.c.updateProjectionMatrix();
  if(pv.ch)pv.s.remove(pv.ch.g);pv.ch=G.makeChar(C);pv.s.add(pv.ch.g);
  const spin=()=>{if(!$('dlg').classList.contains('on')||!document.getElementById('preview'))return;pv.ch.g.rotation.y+=0.015;pv.r.render(pv.s,pv.c);requestAnimationFrame(spin);};spin();}
G.customize=customize;
$('tcust').onclick=()=>customize(true);

/* ---------- NPC crowd (built once roads exist) ---------- */
G.readyQ.push(()=>{
const paths=W.roadPolys.filter(r=>r.t==='f'&&r.p.length>=2).map(r=>{let L=0;const cum=[0];for(let i=1;i<r.p.length;i++){L+=Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]);cum.push(L);}return{p:r.p,cum,L};}).filter(q=>q.L>25&&q.p[0][1]>-1000&&q.p[0][1]<320);
const NPCN=Math.min(170,paths.length);const npcs=[];
const bodyG=new THREE.BoxGeometry(0.5,0.68,0.3);bodyG.translate(0,1.22,0);const legG=new THREE.BoxGeometry(0.42,0.88,0.24);legG.translate(0,0.44,0);const headG=new THREE.BoxGeometry(0.3,0.32,0.3);headG.translate(0,1.74,0);
const mkI=(g,c)=>{const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:0xffffff}),NPCN);m.castShadow=true;m.frustumCulled=false;scene.add(m);return m;};
const iBody=mkI(bodyG),iLeg=mkI(legG),iHead=mkI(headG);
const SHC=[0x990000,0xffcc00,0xf2f2f2,0x1d1d1f,0x9b9b9b,0x1f2d4d,0x990000,0x6b8e5a,0xd77a9b],PAC=[0x2e4a72,0xb59f7a,0x202020,0x7c7c7c,0x3b3b3b],SKC=[0xf1d1b5,0xe0b18e,0xc68c5e,0x8d5a3b,0x5a3a26];
for(let i=0;i<NPCN;i++){const pa=paths[(i*7919)%paths.length];npcs.push({pa,s:Math.random()*pa.L,d:Math.random()<0.5?1:-1,sp:1+Math.random()*0.6,off:(Math.random()-0.5)*1.4,x:0,z:0,y:0,yaw:0,pause:0});
  iBody.setColorAt(i,new THREE.Color(SHC[i%SHC.length]));iLeg.setColorAt(i,new THREE.Color(PAC[i%PAC.length]));iHead.setColorAt(i,new THREE.Color(SKC[(i*3)%SKC.length]));}
const dm=new THREE.Object3D();G.npcs=npcs;G.npcVis=()=>0;
G.hooks.push((dt,t)=>{const wet=G.wx&&G.wx.rain>0.05;const night=G.hour()<6||G.hour()>23;const cf=G.crowdFactor?G.crowdFactor():1;const vis=P.inside?0:Math.floor(NPCN*Math.min(1,(night?0.25:wet?0.5:1)*cf));
  for(let i=0;i<NPCN;i++){const n=npcs[i];if(i>=vis){dm.position.set(0,-50,0);dm.updateMatrix();iBody.setMatrixAt(i,dm.matrix);iLeg.setMatrixAt(i,dm.matrix);iHead.setMatrixAt(i,dm.matrix);continue;}
    const dP=Math.hypot(n.x-P.pos.x,n.z-P.pos.z);let near=dP<2.2;let flee=1;
    if(S.stinky&&dP<16){near=false;n.pause=0;const c0=n.pa.cum;let kk=1;while(kk<c0.length-1&&c0[kk]<n.s)kk++;const a0=n.pa.p[kk-1],b0=n.pa.p[kk];const fwd=(b0[0]-a0[0])*(n.x-P.pos.x)+(b0[1]-a0[1])*(n.z-P.pos.z);n.d=fwd>=0?1:-1;flee=3.2;if(!n.yelled&&dP<9){n.yelled=1;if(Math.random()<0.15)G.toast(['"WHAT is that smell?"','"Bro. BRO. Go home."','"Somebody call DPS, I think something died."'][i%3]);}}else n.yelled=0;
    if(dP<0.65&&!P.inside){const px=P.pos.x-n.x,pz=P.pos.z-n.z,pl=Math.hypot(px,pz)||1;P.pos.x+=px/pl*(0.65-dP);P.pos.z+=pz/pl*(0.65-dP);}
    if(n.pause>0)n.pause-=dt;else if(!near){n.s+=n.d*n.sp*flee*dt*(wet?1.4:1);if(n.s>n.pa.L){n.s=n.pa.L;n.d=-1;n.pause=Math.random()*3;}if(n.s<0){n.s=0;n.d=1;n.pause=Math.random()*3;}}
    const c=n.pa.cum;let k=1;while(k<c.length-1&&c[k]<n.s)k++;const a=n.pa.p[k-1],b=n.pa.p[k];const f=(n.s-c[k-1])/((c[k]-c[k-1])||1);const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;
    n.x=a[0]+dx*f-dz/L*n.off*n.d;n.z=a[1]+dz*f+dx/L*n.off*n.d;n.yaw=Math.atan2(dx*n.d,dz*n.d);
    if(near)n.yaw=Math.atan2(P.pos.x-n.x,P.pos.z-n.z);
    const bob=n.pause>0||near?0:Math.abs(Math.sin(t*n.sp*5+i))*0.05;
    dm.position.set(n.x,bob,n.z);dm.rotation.set(0,n.yaw,0);dm.updateMatrix();iBody.setMatrixAt(i,dm.matrix);iLeg.setMatrixAt(i,dm.matrix);iHead.setMatrixAt(i,dm.matrix);}
  G.npcVisN=vis;iBody.instanceMatrix.needsUpdate=iLeg.instanceMatrix.needsUpdate=iHead.instanceMatrix.needsUpdate=true;});
const CHAT=["Fight On!","Leavey at 2am is a lifestyle.","Did you see Traveler gallop after that touchdown?","I've been in the Dulce line since 8.","Conquest is stuck in my head again.","Beat the Bruins.","Protect Tommy this week. UCLA's been sniffing around.","My Marshall group project is due at 11:59.","Trojan Family, baby.","Viterbi kids never sleep.","Rock's after this?","Who's going to the Row tonight?","Have you seen the Heismans in Heritage Hall? Eight of them.","The Spirit of Troy is rehearsing, you can hear it from Doheny.","Trader Joe's line is wrapping around the Village again.","I swear Trousdale gets longer every semester.","Big Ten travel is no joke. We're flying to Jersey next week.","I'm on the E Line to DTLA later.","Sign up for my club? We have free boba."];
G.npcNear=()=>{if(P.inside)return null;let best=null,bd=2.3;for(let i=0;i<NPCN;i++){const n=npcs[i];const d=Math.hypot(n.x-P.pos.x,n.z-P.pos.z);if(d<bd){bd=d;best=n;}}if(!best)return null;
  return{label:()=>'Talk to a Trojan',fn:()=>{const wet=G.wx&&G.wx.rain>0.05,h=G.hour();let line=CHAT[Math.floor(Math.random()*CHAT.length)];if(wet&&Math.random()<0.5)line="It's raining. In LA. Classes should be cancelled.";else if((h>=22||h<4)&&Math.random()<0.5)line='Are you going to Sigma Chi tonight? I heard the password is something about gold.';
    toast('"'+line+'"');spirit(0.2);}};};

});
/* ---------- drunk vision (post-process) ---------- */
const rt=new THREE.WebGLRenderTarget(2,2);const pS=new THREE.Scene(),pC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const pM=new THREE.ShaderMaterial({uniforms:{tD:{value:rt.texture},k:{value:0},tm:{value:0},res:{value:new THREE.Vector2(1,1)}},depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D tD;uniform float k,tm;uniform vec2 res;varying vec2 v;
  vec3 bl(vec2 u){vec2 p=k*4.0/res;vec3 c=texture2D(tD,u).rgb*0.2;
   c+=texture2D(tD,u+vec2(p.x,0.)).rgb*0.1;c+=texture2D(tD,u-vec2(p.x,0.)).rgb*0.1;c+=texture2D(tD,u+vec2(0.,p.y)).rgb*0.1;c+=texture2D(tD,u-vec2(0.,p.y)).rgb*0.1;
   c+=texture2D(tD,u+p).rgb*0.1;c+=texture2D(tD,u-p).rgb*0.1;c+=texture2D(tD,u+vec2(p.x,-p.y)).rgb*0.1;c+=texture2D(tD,u+vec2(-p.x,p.y)).rgb*0.1;return c;}
  void main(){vec2 u=v+vec2(sin(v.y*7.0+tm*1.7),cos(v.x*6.0+tm*1.3))*0.004*k;vec2 o=vec2(sin(tm*0.9),cos(tm*0.63))*0.014*k;
   vec3 c=mix(bl(u-o),bl(u+o),0.5);float vg=smoothstep(0.95,0.25,length(v-0.5));c*=mix(1.0,vg,min(k,1.0)*0.65);c=mix(c,c*vec3(1.05,0.98,0.92),min(k,1.0)*0.5);gl_FragColor=vec4(c,1.);}`});
pS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),pM));
G.resizePost=()=>{const v=new THREE.Vector2();renderer.getDrawingBufferSize(v);rt.setSize(v.x,v.y);pM.uniforms.res.value.copy(v);};G.resizePost();addEventListener('resize',G.resizePost);
G.post=(dt,t)=>{const k=clamp((S.buzz-1.2)/3.2,0,1.6);if(k<0.01){renderer.render(scene,camera);return;}pM.uniforms.k.value=k;pM.uniforms.tm.value=t;renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pS,pC);};
G.drink=(n,what)=>{S.buzz+=n;G.advance(15);const b=S.buzz;if(b>=5)toast('Everything is spinning a little.');else if(b>=3.5)toast('You feel it. The room is soft around the edges.');else if(b>=2)toast('Nice buzz.');};

/* ---------- audio ---------- */
const AU={c:null,m:null,next:0,step:0,bar:0};
G.audioInit=()=>{if(AU.c)return;try{AU.c=new (window.AudioContext||window.webkitAudioContext)();AU.m=AU.c.createGain();AU.m.gain.value=0.5;AU.m.connect(AU.c.destination);}catch(e){}};
function tone(f,d,type='sine',v=0.12,when=0,dest){const c=AU.c;if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;const t0=c.currentTime+when;g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(v,t0+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t0+d);o.connect(g);g.connect(dest||AU.c.destination);o.start(t0);o.stop(t0+d+0.05);}
function noise(d,v,fq,when=0){const c=AU.c;if(!c)return;const n=c.createBuffer(1,c.sampleRate*d,c.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=n;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=fq;const g=c.createGain();const t0=c.currentTime+when;g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(0.0001,t0+d);s.connect(f);f.connect(g);g.connect(c.destination);s.start(t0);}
G.sfx=n=>{if(!S.snd||!AU.c)return;if(AU.c.state==='suspended')AU.c.resume();
  ({click:()=>tone(660,0.05,'square',0.04),coin:()=>{tone(988,0.08,'square',0.06);tone(1319,0.22,'square',0.06,0.08);},err:()=>tone(150,0.25,'sawtooth',0.06),jump:()=>tone(300,0.12,'triangle',0.08),
   swing:()=>noise(0.4,0.15,900),throw:()=>noise(0.2,0.1,1500),fight:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,0.25,'square',0.05,i*0.1));},
   fanfare:()=>{[392,523,659,784,659,784].forEach((f,i)=>tone(f,0.3,'square',0.05,i*0.11));},cheer:()=>noise(1.4,0.25,1200),hic:()=>tone(520,0.09,'triangle',0.1),cup:()=>{tone(820,0.1,'triangle',0.1);noise(0.15,0.12,2400);},
   pour:()=>noise(0.9,0.08,700),dart:()=>{noise(0.08,0.2,3000);tone(180,0.08,'square',0.06,0.05);},ding:()=>tone(1568,0.6,'sine',0.08)}[n]||(()=>{}))();};
const JB=[[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[64,1],[62,1],[62,1],[64,1],[62,2],[67,2],[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[67,1],[67,1],[65,1],[62,1],[60,4]];
const mf=n=>440*Math.pow(2,(n-69)/12);let jbI=0;
const CH=[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]];
setInterval(()=>{const c=AU.c;if(!c||c.state!=='running')return;const now=c.currentTime;if(AU.next<now)AU.next=now+0.05;
  while(AU.next<now+0.3){const t=AU.next-now;AU.step++;const room=P.inside;
    if(room==='sigchi'&&S.snd){if(AU.step%2===0)tone(55,0.25,'sine',0.35,t);if(AU.step%4===2)noise(0.08,0.12,6000,t);if(AU.step%8===4)noise(0.15,0.15,1800,t);if(AU.step%2===1)tone(mf([45,45,48,43][Math.floor(AU.step/8)%4]),0.2,'sawtooth',0.04,t);}
    else if((room==='rocks'||room==='palms')&&S.snd){if(AU.step%6===0)noise(0.5,0.02,500,t);}
    if(S.hol&&!room){const n=JB[jbI%JB.length];if(AU.step%2===0){AU.bar-=0.5;if(AU.bar<=0){tone(mf(n[0]+12),n[1]*0.24,'triangle',0.07,t,AU.m);tone(mf(n[0]),n[1]*0.24,'sine',0.03,t,AU.m);AU.bar=n[1];jbI++;}}}
    else if(S.mus&&!room&&AU.step%16===0){CH[Math.floor(AU.step/16)%4].forEach((n,i)=>tone(mf(n),3.6,'sine',0.025,t+i*0.02,AU.m));}
    if(!room&&S.snd&&AU.step%40===0&&G.wx&&G.wx.rain>0.05)noise(2.5,0.05,4000,t);
    AU.next+=0.25;}},100);
G.audioPrefs=()=>{};
}
