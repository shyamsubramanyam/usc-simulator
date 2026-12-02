{
'use strict';
/* GREEK LIFE: get into Sigma Chi by naming five brothers (never Auggie Rose), pledge (pushups, errands,
   the charge, 100 beers), black out on the roof of Webb Tower, then enjoy the Brotherhood: pledges run your
   errands and the group chat keeps asking who Auggie Rose is.  Also: DAY WALKERS, who chase you around the
   edge of campus and leave you in your underwear. */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,clamp,lerp,pip}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL;const pick=a=>a[Math.floor(Math.random()*a.length)];
const day=()=>Math.floor(S.gt/1440);const night=()=>Math.floor((S.gt-360)/1440);
const GR=S.greek=Object.assign({ban:false,pledge:null,brother:false,denied:-1,gc:[],gcRead:0,tasks:{},photos:false},S.greek||{});
const of21=()=>S.char.age>=21;
const debit=(n,what)=>{S.money-=n;G.logTx&&G.logTx(-n,what);G.sfx('coin');toast('−'+G.money(n)+' · '+what,'money');};
G.debit=debit;

/* ---------- small shared audio (own context so it works alongside the game's synth) ---------- */
let AC=null;const ac=()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC;};
G.xtone=(f,d,type='triangle',v=0.08,when=0)=>{if(S.snd===false)return;const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;const t0=c.currentTime+when;g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(v,t0+0.005);g.gain.exponentialRampToValueAtTime(0.0001,t0+d);o.connect(g);g.connect(c.destination);o.start(t0);o.stop(t0+d+0.05);};
G.chirp=(v=0.05)=>{for(let k=0;k<3;k++){G.xtone(4400+Math.random()*200,0.05,'sine',v,k*0.07);}};

/* ---------- missions ---------- */
const party=G.missions.find(m=>m[0]==='party');if(party)party[2]='Party on The Row after 9pm. Name five brothers at the door (not Auggie Rose), or pledge.';
G.missions.push(['pledge','Pledge Sigma Chi','Pledge at The Row: 100 pushups, 5 errands, the charge, 100 beers. Then the Brotherhood.','sigchi',25,25]);

/* ---------- the door: name five brothers ---------- */
const BRO=('chad tyler brett brad connor jake kyle tanner chase cole blake bryce hunter carter parker cooper logan trevor trent preston grant garrett wyatt colton brody brady chandler spencer tucker drew matt matthew mike michael john johnny jack will william ryan ben sam luke josh zach zack nick andrew alex tom tommy thomas charlie henry james jimmy jim danny dan daniel kevin brian steve steven scott sean patrick pat chris christian mason jackson landon austin dylan cody derek todd greg jeff mark paul peter ted teddy ethan noah liam owen hayden reid reed rhett beau bo ford griffin harrison hudson sawyer sterling walker wes wesley chip biff trip tripp skip chet brock tate finn bennett graham hank cam cameron max jared jason justin travis troy brandon bradley chase davis dawson easton harper kyle maverick nolan pierce quinn ross ryder sully weston whit wade fraser shyam').split(' ');
const isAuggie=s=>/aug+ie|augustus|auggy/i.test(s)&&/rose/i.test(s)||/^\s*aug+ie\s*$/i.test(s);
const prevDoor=G.sigchiDoor;
G.sigchiDoor=p=>{const h=G.hour(),n=night(),open=h>=21||h<2;
  if(GR.brother){if(open){S.sigNight=n;toast('"BROTHER! Get in here!"');G.enter('sigchi');}else dlg('Sigma Chi','Chapter house',`<div class="who"><div class="av">ΣΧ</div><q>Brother. Party's at 9. A pledge is vacuuming. Want him to run something for you?</q></div>`,[{t:'Open the Brotherhood app',gold:true,fn:()=>{broApp('tasks');return'keep';}},{t:'Wait until 9pm',fn:()=>G.waitUntil(21)},{t:'Later',alt:true}]);return;}
  if(GR.pledge){pledgeMenu();return;}
  if(!open){dlg('Sigma Chi','The Row',`<div class="who"><div class="av">ΣΧ</div><q>Party's not till 9, man. Come back tonight. …Unless you're here to pledge.</q></div>`,[{t:'Wait until 9pm',fn:()=>G.waitUntil(21)},{t:'"I want to pledge."',gold:true,fn:()=>{pledgeMenu();return'keep';}},{t:'Walk away',alt:true}]);return;}
  if(S.sigNight===n){G.enter('sigchi');return;}
  if(S.stinky||(S.aug&&S.aug.rumor)){prevDoor(p);return;}
  if(GR.ban){dlg('Sigma Chi','The door',`<div class="who"><div class="av">ΣΧ</div><q>Oh, it's YOU. The Auggie Rose guy. Nah. You're banned. Permanently. Unless you pledge, and then you're family, and we don't talk about it.</q></div><p class="note">Banned for naming Auggie Rose. Pledging lifts the ban.</p>`,[{t:'"Fine. I\'ll pledge."',gold:true,fn:()=>{pledgeMenu();return'keep';}},{t:'Walk away',alt:true}]);return;}
  if(GR.denied===n){dlg('Sigma Chi','The door',`<div class="who"><div class="av">ΣΧ</div><q>Already told you, not tonight. Try tomorrow. Or pledge.</q></div>`,[{t:'"I want to pledge."',fn:()=>{pledgeMenu();return'keep';}},{t:'Walk away',alt:true}]);return;}
  dlg('Sigma Chi','The door',`<div class="who"><div class="av">ΣΧ</div><q>Nobody gets in unless they're with a brother. Name five brothers. Go.</q></div>`,[
    {t:'Name five brothers',gold:true,fn:()=>{nameFive();return'keep';}},
    ...(S.pw?[{t:'"Old Gold."',fn:()=>{dlg('Sigma Chi','',`<div class="who"><div class="av">ΣΧ</div><q>…Who told you the password? Auggie? We changed it. New rule: name five brothers.</q></div>`,[{t:'Name five brothers',gold:true,fn:()=>{nameFive();return'keep';}}]);return'keep';}}]:[]),
    {t:'"Actually, I want to pledge."',fn:()=>{pledgeMenu();return'keep';}},
    {t:'Walk away',alt:true}]);};
function nameFive(){
  dlg('Sigma Chi','Name five brothers',`<div class="who"><div class="av">ΣΧ</div><q>Five names. Real brothers. Don't make it weird.</q></div>
    ${[0,1,2,3,4].map(i=>`<input id="bro${i}" type="text" maxlength="24" placeholder="Brother ${i+1}" autocomplete="off" style="width:100%;margin:4px 0;padding:8px;font:600 15px Inter;border-radius:6px;border:2px solid #ffcc00;background:#1a0a0a;color:#fff">`).join('')}
    <p class="note">Tip: think of a guy named Tyler. Then think of four more guys named basically Tyler.</p>`,
    [{t:'Say the names',gold:true,fn:()=>{judge([0,1,2,3,4].map(i=>($('bro'+i).value||'').trim()));return'keep';}},{t:'Walk away',alt:true}]);
  setTimeout(()=>{const f=$('bro0');f&&f.focus();},50);
  [0,1,2,3,4].forEach(i=>{const el=$('bro'+i);el&&el.addEventListener('keydown',e=>{if(e.key==='Enter'){const nx=$('bro'+(i+1));if(nx)nx.focus();else judge([0,1,2,3,4].map(k=>($('bro'+k).value||'').trim()));}});});}
function judge(names){const n=night();
  if(names.some(isAuggie)){GR.ban=true;G.sfx('err');G.save();
    dlg('Sigma Chi','',`<div class="who"><div class="av">ΣΧ</div><q>Auggie… ROSE? Auggie Rose is NOT a brother. Auggie Rose has never BEEN a brother. He tried to rush four times. He calls the house phone. We don't HAVE a house phone. You're banned. Forever.</q></div><p class="note">Permanently banned from Sigma Chi, until you pledge.</p>`,[{t:'Walk away',alt:true}]);return;}
  const filled=names.filter(Boolean);if(filled.length<5){toast('"That\'s not five. Count with me."');return;}
  const low=filled.map(s=>s.toLowerCase().split(/\s+/)[0].replace(/[^a-z]/g,''));if(new Set(low).size<5){toast('"You said the same guy twice. Five DIFFERENT brothers."');return;}
  const bad=filled.find((s,i)=>!BRO.includes(low[i]));
  if(bad){GR.denied=n;dlg('Sigma Chi','',`<div class="who"><div class="av">ΣΧ</div><q>"${esc(bad)}"? There's no "${esc(bad)}" in this house. I know every name in this house. Not tonight.</q></div><p class="note">Every name has to sound like it belongs on a Sigma Chi composite.</p>`,[{t:'Walk away',alt:true}]);return;}
  if(Math.random()<0.5){S.sigNight=n;G.addSpirit(2);dlg('Sigma Chi','',`<div class="who"><div class="av">ΣΧ</div><q>${esc(filled[0])}, ${esc(filled[1])}, ${esc(filled[2])}… yeah, yeah, those are my guys. Get in.</q></div>`,[{t:'Go inside',gold:true,fn:()=>G.enter('sigchi')}]);}
  else{GR.denied=n;dlg('Sigma Chi','',`<div class="who"><div class="av">ΣΧ</div><q>${esc(filled[3])}? He's not here tonight. None of them are. Weird. Anyway, no.</q></div><p class="note">Right names, wrong night: it's a coin flip at this door. Pledges always get in.</p>`,[{t:'Walk away',alt:true}]);}}

/* ---------- The Row: pledge from any house ---------- */
const prevAct=G.placeAct;
G.placeAct=p=>{if(p.id==='row'&&!P.bike){dlg('The Row','West 28th Street',`<p>USC's Greek Row. Quiet at noon, loud at midnight. Every porch has a guy in a quarter-zip who wants you to pledge.</p>`,[
    {t:GR.brother?'You\'re a brother. Act like it.':GR.pledge?'Continue pledging':'Pledge a house',gold:!GR.brother,dis:GR.brother,fn:()=>{pledgeMenu();return'keep';}},{t:'Close',alt:true}]);return;}
  if(p.id==='home'&&S.undies&&!P.bike){dlg('Your Room','Finally',`<p>Your roommate looks up, looks at your underwear, looks back down. Says nothing. Respect.</p>`,[{t:'Get dressed',gold:true,fn:dressUp},{t:'Stay like this',alt:true}]);return;}
  if(p.id==='palms'&&S.undies&&!P.bike){prevAct(p);setTimeout(()=>toast('Your housemate throws you a pair of sweats. "Day walkers?" "Day walkers."'),900);dressUp();return;}
  prevAct(p);};

/* ---------- pledging ---------- */
const ERR=[['Pick up a slop bowl for Tyler','tcc',13,'"Double chicken, extra sauce, and don\'t let them skimp on the rice." The bowl weighs four pounds.'],
  ['Beer run: a 30-rack for the chapter','tj',27,'You carry a 30-rack down Jefferson like a newborn.'],
  ['Breakfast burritos for the exec board (x4)','dulce',48,'Four burritos. The line was 22 people. You are a hero nobody will thank.'],
  ['An oat milk cortado for Chad, "extra hot, but not hot"','ministry',4.75,'Chad will say it\'s too hot. Or too cold. Chad will say something.'],
  ['Fill Tyler\'s gallon jug at the Lyon Center','lyon',0,'One gallon. Tyler has "HYDRATE OR DIE-DRATE" written on it in Sharpie.']];
function pledgeMenu(){if(GR.brother){toast('You\'re already a brother.');return;}
  if(!GR.pledge){dlg('Sigma Chi','Pledging',`<div class="who"><div class="av">TY</div><q>Tyler here, pledge master. You want in for real? Four tasks. One: a hundred pushups. Two: five errands. Three: recite the charge, under time. Four: the hundred.</q></div><p class="note">Pledges get in every night, 100% of the time. ${GR.ban?'It also lifts your Auggie Rose ban. ':''}Press Space or tap to do pushups and drink.</p>`,[
      {t:'"I\'m in."',gold:true,fn:()=>{GR.pledge={step:0,errand:0};G.save();pledgeMenu();return'keep';}},{t:'"Let me think about it."',alt:true}]);return;}
  const st=GR.pledge.step;
  if(st===0){pushups();return;}
  if(st===1){if(GR.pledge.errand<5){const e=ERR[GR.pledge.errand];
      dlg('Pledging','Task 2 of 4 · Errands '+GR.pledge.errand+'/5',`<div class="who"><div class="av">TY</div><q>Errand ${GR.pledge.errand+1}: ${esc(e[0])}. ${esc(PL[e[1]].n)}. Go. Run.</q></div><div class="list">${ERR.map((x,i)=>`<div class="li ${i<GR.pledge.errand?'done':''}"><div class="t"><b>${i<GR.pledge.errand?'<span class="ck">✓</span> ':''}${esc(x[0])}</b><small>${esc(PL[x[1]].n)}${x[2]?' · ~'+G.money(x[2])+' (yours. pledges pay.)':''}</small></div></div>`).join('')}</div>`,
        [{t:'Set a waypoint and go',gold:true,fn:()=>G.setWaypoint(PL[e[1]])},{t:'Later',alt:true}]);return;}
    GR.pledge.step=2;G.save();}
  if(GR.pledge.step===2){charge();return;}
  if(GR.pledge.step===3){beers();return;}}
G.pledgeMenu=pledgeMenu;
G.hooks.push(()=>{const pg=GR.pledge;if(!pg||pg.step!==1||pg.errand>=5||P.inside)return;const e=ERR[pg.errand],q=PL[e[1]];if(Math.hypot(q.x-P.pos.x,q.z-P.pos.z)>9)return;
  if(e[2])debit(e[2],'Pledge errand: '+e[0].split(':')[0]);G.advance(10);toast('Errand done: '+e[0]+'. '+e[3],'big');pg.errand++;G.save();
  if(pg.errand<5){const nx=ERR[pg.errand];setTimeout(()=>{G.text('Tyler (Sigma Chi)','next: '+nx[0].toLowerCase()+'. '+PL[nx[1]].n.toLowerCase()+'. clock is ticking pledge');G.setWaypoint(PL[nx[1]]);},1400);}
  else setTimeout(()=>{G.text('Tyler (Sigma Chi)','ok all 5 done. get back to the house. bring your voice, you\'re reciting the charge');G.setWaypoint(PL.sigchi);},1400);});

// press-counter minigames ignore key auto-repeat (holding Space doesn't count)
function presser(onPress){const h=e=>{if(e.code==='Space'&&!e.repeat&&e.target.tagName!=='INPUT'){onPress();}};addEventListener('keydown',h,true);return()=>removeEventListener('keydown',h,true);}
function pushups(){let n=0,down=0;const total=100;
  dlg('Pledging','Task 1 of 4 · 100 pushups',`<canvas id="mg" width="640" height="360"></canvas><div class="opts"><button class="btn gold" id="pushB">Push up (Space)</button></div><p id="mgt">Press Space (or tap) once per pushup. No holding it down. Tyler is counting.</p>`,[{t:'Quit (keep your progress? no.)',alt:true}]);
  const cv=$('mg'),g=cv.getContext('2d');let done=false;
  const press=()=>{if(done)return;n++;down=0.18;if(n%10===0)G.sfx('click');if(n>=total){done=true;off();$('mgt').textContent='100. Tyler: "…Okay. Okay. That was actually a hundred."';G.sfx('fanfare');GR.pledge.step=1;G.save();
      setTimeout(()=>{G.closeDlg();toast('Pushups: done. Now: errands.','big');pledgeMenu();},1600);}};
  const off=presser(press);$('pushB').onpointerdown=e=>{e.preventDefault();press();};G.onDlgClose=()=>off();
  const QUIPS=['"ONE MORE." (there are 80 more)','"Chest to the floor, pledge."','"My grandma does these faster."','"Are you crying or sweating?"','"Fight On. Push on."'];let q=QUIPS[0];
  let last=performance.now();const loop=now=>{if(!document.body.contains(cv))return;const dt=Math.min(0.05,(now-last)/1000);last=now;down=Math.max(0,down-dt);if(n%17===16)q=QUIPS[(n/17|0)%QUIPS.length];
    const k=down>0?1:0;g.fillStyle='#120a1e';g.fillRect(0,0,640,360);g.fillStyle='#3a2216';g.fillRect(0,300,640,60);
    // stick figure doing a pushup
    const fy=300,hy=k?285:245;g.strokeStyle='#ffcc00';g.lineWidth=10;g.lineCap='round';g.beginPath();g.moveTo(170,fy-6);g.lineTo(430,hy);g.stroke();g.fillStyle='#f1d1b5';g.beginPath();g.arc(452,hy-8,16,0,7);g.fill();
    g.strokeStyle='#f1d1b5';g.lineWidth=7;g.beginPath();g.moveTo(410,hy+2);g.lineTo(k?440:415,k?280:270);g.lineTo(415,fy);g.stroke();
    g.fillStyle='#fff';g.font='700 64px Oswald';g.textAlign='center';g.fillText(n+' / '+total,320,110);g.font='600 16px Inter';g.fillStyle='#ffcc00';g.fillText(q,320,150);
    g.fillStyle='#333';g.fillRect(120,170,400,10);g.fillStyle='#7fc65a';g.fillRect(120,170,400*n/total,10);requestAnimationFrame(loop);};requestAnimationFrame(loop);}

const CHARGE="I solemnly swear to carry the ice, guard the couch, never tell the password to anyone named Auggie, always bring the good cups, and Fight On in all things, forever, so help me Traveler.";
function lev(a,b){const m=a.length,n=b.length;let prev=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const cur=[i];for(let j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur;}return prev[n];}
function charge(){const LIM=70;
  dlg('Pledging','Task 3 of 4 · The charge',`<div class="who"><div class="av">TY</div><q>Recite the charge. Word for word. You have ${LIM} seconds. Every brother in this room had to do it. Most of them cried.</q></div>
    <p style="font:600 16px Georgia,serif;background:#f4ecd8;color:#2a1a0a;padding:12px;border-radius:6px;user-select:none" id="chT">${esc(CHARGE)}</p>
    <input id="chI" type="text" autocomplete="off" spellcheck="false" placeholder="Start typing…" style="width:100%;padding:10px;font:600 15px Inter;border-radius:6px;border:2px solid #ffcc00;background:#1a0a0a;color:#fff">
    <div style="display:flex;justify-content:space-between;margin-top:8px"><b id="chC" style="font:700 22px Oswald">${LIM}s</b><span class="note" id="chA">Accuracy: –</span></div><p class="note">Copy-paste is disabled. Tyler checked.</p>`,[{t:'Give up',alt:true}]);
  const inp=$('chI');inp.addEventListener('paste',e=>{e.preventDefault();toast('"Did you just try to PASTE the charge?"');});setTimeout(()=>inp.focus(),60);
  let start=null,done=false;const finish=(why)=>{if(done)return;done=true;const typed=inp.value.trim();const acc=Math.max(0,1-lev(typed,CHARGE)/CHARGE.length);
    if(acc>=0.9&&why==='enter'){GR.pledge.step=3;G.save();G.sfx('fanfare');dlg('Pledging','The charge',`<div class="who"><div class="av">TY</div><q>${Math.round(acc*100)}% word for word. Brothers are snapping. Someone is actually crying. Okay. Last task. The hundred.</q></div>`,[{t:'"Let\'s go."',gold:true,fn:()=>{beers();return'keep';}},{t:'"Give me a minute."',alt:true}]);}
    else{G.sfx('err');dlg('Pledging','The charge',`<div class="who"><div class="av">TY</div><q>${why==='time'?'TIME. ':''}${Math.round(acc*100)}% accurate. You need 90 to pass, and you need to finish before the clock. Again.</q></div>`,[{t:'Try again',gold:true,fn:()=>{charge();return'keep';}},{t:'Later',alt:true}]);}};
  inp.addEventListener('input',()=>{if(start==null)start=performance.now();const t=inp.value;let ok=0;for(let i=0;i<t.length;i++)if(t[i]===CHARGE[i])ok++;$('chA').textContent='Accuracy: '+(t.length?Math.round(ok/t.length*100):0)+'% · '+t.length+'/'+CHARGE.length;});
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')finish('enter');});
  const tick=()=>{if(done||!$('chC'))return;const el=start==null?0:(performance.now()-start)/1000;const left=Math.max(0,LIM-el);$('chC').textContent=Math.ceil(left)+'s';$('chC').style.color=left<15?'#ff6b6b':'';
    if(inp.value.length>=CHARGE.length-1&&inp.value.trim().slice(-1)==='.'&&start!=null){finish('enter');return;}if(left<=0){finish('time');return;}requestAnimationFrame(tick);};requestAnimationFrame(tick);}

function beers(){const LIM=45,total=100;const drink=of21()?'beers':'Celsius cans';let n=0,start=null,done=false;
  dlg('Pledging','Task 4 of 4 · The hundred',`<canvas id="mg" width="640" height="360"></canvas><div class="opts"><button class="btn gold" id="chug">Chug (Space)</button></div><p id="mgt">${total} ${drink} in ${LIM} seconds. Press Space (or tap) once per ${of21()?'beer':'can'}. The clock starts on your first sip.</p>${of21()?'':'<p class="note">You\'re under 21, so the chapter is doing this with energy drinks. It is somehow worse.</p>'}`,[{t:'Tap out',alt:true}]);
  const cv=$('mg'),g=cv.getContext('2d');let fail=false;
  const press=()=>{if(done)return;if(start==null)start=performance.now();n++;if(n%5===0)G.sfx('pour');if(n>=total){done=true;off();G.sfx('cheer');$('mgt').textContent='ONE HUNDRED. The room is chanting your name. The room is also spinning.';setTimeout(blackout,1800);}};
  const off=presser(press);$('chug').onpointerdown=e=>{e.preventDefault();press();};G.onDlgClose=()=>{off();};
  let last=performance.now();const loop=now=>{if(!document.body.contains(cv))return;last=now;const el=start==null?0:(now-start)/1000;const left=Math.max(0,LIM-el);
    if(!done&&start!=null&&left<=0){done=true;fail=true;off();G.sfx('err');$('mgt').textContent=n+'/'+total+'. Not enough. Tyler: "Go hydrate and run it back."';
      setTimeout(()=>{if(!$('mg'))return;dlg('Pledging','The hundred',`<div class="who"><div class="av">TY</div><q>${n}. That's not a hundred. Go again when you're ready.</q></div>`,[{t:'Run it back',gold:true,fn:()=>{beers();return'keep';}},{t:'Later',alt:true}]);},1600);}
    g.fillStyle='#1a0e06';g.fillRect(0,0,640,360);
    for(let i=0;i<Math.min(n,100);i++){const cx=40+(i%20)*28,cy=330-Math.floor(i/20)*36;g.fillStyle=of21()?'#c21414':'#e8e8e8';g.fillRect(cx-9,cy-28,18,28);g.fillStyle=of21()?'#fff':'#ff7a1a';g.fillRect(cx-9,cy-22,18,4);}
    g.fillStyle='#fff';g.font='700 56px Oswald';g.textAlign='center';g.fillText(n+' / '+total,320,70);g.font='700 26px Oswald';g.fillStyle=left<10?'#ff6b6b':'#ffcc00';g.fillText(start==null?LIM+'.0s':left.toFixed(1)+'s',320,104);
    if(n>40){g.globalAlpha=Math.min(0.5,(n-40)/120);g.fillStyle='#000';g.fillRect(0,0,640,360);g.globalAlpha=1;}
    requestAnimationFrame(loop);};requestAnimationFrame(loop);}

/* ---------- blackout → Webb Tower roof ---------- */
let webb=null;G.readyQ.push(()=>{const b=W.bld.find(b=>b.n==='Webb Tower');if(b)webb={x:(b.bb[0]+b.bb[2])/2,z:(b.bb[1]+b.bb[3])/2};});
function blackout(){G.closeDlg();if(P.inside)G.exitRoom(true);P.bike=false;P.swing=null;G.setUI(true);
  const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:#000;z-index:60;display:grid;place-items:center;color:#777;font:600 22px Inter;text-align:center;transition:opacity 1.2s';document.body.appendChild(ov);
  const lines=['…','…the room is…','…why is everyone chanting…','…is that Traveler…?','',''];let i=0;const iv=setInterval(()=>{ov.textContent=lines[i++]||'';if(i>=lines.length){clearInterval(iv);wake(ov);}},1100);}
function wake(ov){let m=9*60-G.minOfDay();if(m<=60)m+=1440;G.advance(m);S.buzz=0;S.hangover=S.gt+360;S.energy=Math.min(S.energy,30);S.hunger=Math.min(S.hunger,20);
  const w=webb||{x:-208,z:-448};P.pos.set(w.x,0,w.z);P.pos.y=G.groundAt(w.x,w.z,999)+0.05;P.vel.set(0,0,0);
  GR.pledge=null;GR.brother=true;GR.ban=false;GR.photos=true;GR.gc=GR.gc||[];G.complete('pledge');G.save();
  setTimeout(()=>{ov.style.opacity=0;G.setUI(false);setTimeout(()=>ov.remove(),1300);toast('You wake up on the roof of Webb Tower. It is 9am. You do not know how you got here.','big');},400);
  const T=[['Tyler (Sigma Chi)','BRO. you streaked down trousdale. at 1am. you yelled "I AM THE TROJAN HORSE"'],['Chad (Sigma Chi)','you threw up in the bushes outside the house. then you apologized to the bushes. then you threw up again'],['Housemate (Palms)','why did someone send me a video of you peeing on the ground outside leavey'],['Brett (Sigma Chi)','you tried to rizz up 6 different girls at the party and every single one walked away mid-sentence. 6. we counted'],['Unknown number','who is this. you called me 4 times at 3am and just said "fight on" and hung up'],['Mom','Why did you send me a picture of a traffic cone that just says "my son"?'],['Auggie Rose','heard u blacked out. classic. respect. did u say my name at the door again. yo boss'],['Tyler (Sigma Chi)','anyway. welcome to the brotherhood, brother. you\'re one of us now. check the GC. check your PHOTOS 💀']];
  T.forEach((t,k)=>setTimeout(()=>G.text(t[0],t[1]),2500+k*1700));setTimeout(()=>{gcPost('Tyler','everyone welcome our newest brother. he blacked out on the roof of webb tower. absolute legend');toast('Phone: new app, Photos. New app, Sigma Chi.','big');},2500+T.length*1700+800);}

/* ---------- photos (procedurally drawn) ---------- */
let PHOTOS=null;
function photo(draw){const c=document.createElement('canvas');c.width=320;c.height=240;const g=c.getContext('2d');g.fillStyle='#0b1428';g.fillRect(0,0,320,240);draw(g);
  g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,0,320,240);for(let i=0;i<900;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*0.08})`;g.fillRect(Math.random()*320,Math.random()*240,1,1);}return c.toDataURL('image/jpeg',0.8);}
const guy=(g,x,y,s=1,pose=0,skin='#f1d1b5',shirt=null)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=skin;g.fillRect(-9,-62,18,18);g.fillStyle=shirt||skin;g.fillRect(-11,-44,22,26);g.fillStyle=skin;g.fillRect(-11,-18,9,30);g.fillRect(2,-18,9,30);
  g.fillRect(-19,-44+(pose?-14:0),7,24);g.fillRect(12,-44+(pose?-14:0),7,24);g.restore();};
const censor=(g,x,y,w,h)=>{g.fillStyle='#000';g.fillRect(x,y,w,h);g.fillStyle='#fff';g.font='700 9px Inter';g.textAlign='center';g.fillText('CENSORED',x+w/2,y+h/2+3);};
function makePhotos(){if(PHOTOS)return PHOTOS;PHOTOS=[
  ['1:04 AM · Trousdale Parkway','Streaking. You are doing a Victory sign.',photo(g=>{g.fillStyle='#1d1d1f';g.fillRect(0,170,320,70);g.fillStyle='#ffd890';[40,140,250].forEach(x=>{g.fillRect(x,60,6,110);g.beginPath();g.arc(x+3,58,12,0,7);g.fill();});g.fillStyle='#8a5a3a';g.fillRect(250,90,60,80);
    guy(g,150,205,1.4,1);censor(g,133,165,34,16);g.fillStyle='#fff';g.font='700 16px Oswald';g.textAlign='left';g.fillText('✌ FIGHT ON',190,120);for(let i=0;i<5;i++){g.strokeStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(110-i*14,150+i*8);g.lineTo(80-i*14,150+i*8);g.stroke();}})],
  ['1:37 AM · outside the house','Throwing up in the bushes. Then apologizing to the bushes.',photo(g=>{g.fillStyle='#2a4a2a';g.fillRect(0,180,320,60);g.fillStyle='#2f6b3a';for(let i=0;i<7;i++){g.beginPath();g.arc(170+i*22,170,26,0,7);g.fill();}g.fillStyle='#1c2e5c';g.fillRect(0,40,120,140);g.fillStyle='#e8c45a';g.font='700 34px Georgia';g.fillText('ΣΧ',30,100);
    g.save();g.translate(160,200);g.rotate(0.9);guy(g,0,0,1.2,0,'#f1d1b5','#990000');g.restore();g.fillStyle='#b7c23a';g.beginPath();g.ellipse(215,185,24,8,0,0,7);g.fill();g.fillStyle='#fff';g.font='italic 700 13px Inter';g.fillText('"sorry bushes"',190,140);})],
  ['2:12 AM · outside Leavey','Peeing on the ground. In front of a "Lock in at Leavey" sign.',photo(g=>{g.fillStyle='#c8b9a0';g.fillRect(0,40,320,140);g.fillStyle='#8a7a60';for(let i=0;i<6;i++)g.fillRect(20+i*50,60,30,90);g.fillStyle='#555';g.fillRect(0,180,320,60);
    guy(g,170,210,1.3,0,'#f1d1b5','#1d1d1f');g.fillStyle='#e8d84a';g.beginPath();g.ellipse(170,222,30,6,0,0,7);g.fill();censor(g,150,170,40,14);g.fillStyle='#990000';g.fillRect(230,110,80,30);g.fillStyle='#fff';g.font='700 10px Inter';g.fillText('LOCK IN AT LEAVEY',270,129);})],
  ['12:41 AM · the dance floor','Striking out. She is already walking away.',photo(g=>{g.fillStyle='#2a1440';g.fillRect(0,0,320,240);for(let i=0;i<6;i++){g.fillStyle=`hsla(${i*60},90%,55%,.35)`;g.beginPath();g.arc(40+i*50,40,30,0,7);g.fill();}
    guy(g,110,215,1.3,1,'#e0b18e','#990000');guy(g,240,215,1.2,0,'#f1d1b5','#ff8fb8');g.fillStyle='#fff';g.fillRect(40,90,140,40);g.fillStyle='#1a0a0a';g.font='700 12px Inter';g.textAlign='left';g.fillText('"so do you come here',48,106);g.fillText(' often or"',48,122);g.fillStyle='#ffcc00';g.font='700 18px Oswald';g.fillText('→ leaving',250,120);})],
  ['12:58 AM · the dance floor','Striking out again. Different girl. Same line.',photo(g=>{g.fillStyle='#2a1440';g.fillRect(0,0,320,240);guy(g,100,215,1.3,1,'#e0b18e','#990000');guy(g,250,215,1.2,0,'#c68c5e','#f2f2f2');
    g.fillStyle='#fff';g.fillRect(150,60,150,36);g.fillStyle='#1a0a0a';g.font='700 13px Inter';g.textAlign='left';g.fillText('"I have a boyfriend."',158,83);g.fillStyle='#ffcc00';g.font='700 14px Inter';g.fillText('(she does not)',180,120);})],
  ['3:30 AM · Webb Tower roof','A selfie. You are asleep in it. Somebody else took it.',photo(g=>{g.fillStyle='#0a1020';g.fillRect(0,0,320,240);g.fillStyle='#ffd890';for(let i=0;i<60;i++)g.fillRect((i*53)%320,120+((i*29)%70),3,2);g.fillStyle='#555';g.fillRect(0,190,320,50);
    g.save();g.translate(160,205);g.rotate(1.57);guy(g,0,0,1.1,0,'#f1d1b5','#990000');g.restore();g.fillStyle='#fff';g.font='700 16px Oswald';g.textAlign='center';g.fillText('zzz',190,170);})]];return PHOTOS;}
function photosApp(){if(!GR.photos){dlg('Photos','',`<p class="note">Nothing worth seeing. Yet.</p>`,[{t:'Home',alt:true,fn:()=>{G.phone();return'keep';}}]);return;}
  const ps=makePhotos();dlg('Photos','Last night · '+ps.length+' items',`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${ps.map(p=>`<figure style="margin:0"><img src="${p[2]}" alt="${esc(p[1])}" style="width:100%;border-radius:6px;border:2px solid #ffcc00"><figcaption style="font-size:12px;margin-top:4px"><b>${esc(p[0])}</b><br>${esc(p[1])}</figcaption></figure>`).join('')}</div><p class="note">You don't remember taking any of these. You took all of them.</p>`,[{t:'Home',alt:true,fn:()=>{G.phone();return'keep';}}]);}

/* ---------- Brotherhood: group chat + pledge tasks ---------- */
const BROS=['Tyler','Chad','Brett','Tanner','Cole','Preston','Hunter'];
const GC=['who has the aux tonight','pledges: the couch smells like a dog. we dont have a dog. fix it','reminder chapter is mandatory. "mandatory"','someone left a fruit cup on the pong table again','tyler is doing his "I\'m gonna lock in at leavey" speech again','big ten travel week. who is flying to jersey','pledges did the dishes. all of them. crying','the founder guy in swim trunks tried to pitch us at the door','password is NOT old gold anymore. stop saying old gold','who took my quarter-zip','marshall group project is due at 11:59 and we are at rocks','pledge brought back a slop bowl with no rice. war crime'];
const AUGQ=['genuinely who is auggie rose','is auggie rose a brother?? he says he\'s a brother','auggie rose called the house phone. we don\'t have a house phone','someone named auggie rose venmo requested the chapter $40. memo "opsec"','AUGGIE ROSE IS AT THE DOOR AGAIN. who is this guy','does anyone actually know auggie rose or is he like a campus legend','auggie rose just said "yo boss" to me at rocks and walked away. who is he','i think auggie rose lives in our walls'];
const AUGA=['no idea','bro idk','never met him. met him 40 times.','he\'s a myth','ask the new brother, he named him at the door once'];
function gcPost(from,body){GR.gc.push([S.gt,from,body]);if(GR.gc.length>60)GR.gc.splice(0,GR.gc.length-60);}
let gcNext=performance.now()+60000;
G.hooks.push(()=>{if(!GR.brother||!G.isStarted())return;const now=performance.now();if(now<gcNext)return;gcNext=now+90000+Math.random()*110000;
  if(Math.random()<0.32){const q=pick(AUGQ);const a=pick(BROS);gcPost(a,q);setTimeout(()=>gcPost(pick(BROS.filter(b=>b!==a)),pick(AUGA)),4000);toast('Sigma Chi GC · '+a+': '+q);}else{const a=pick(BROS),l=pick(GC);gcPost(a,l);toast('Sigma Chi GC · '+a+': '+l);}
  G.sfx('ding');});
const TASKS=[['food','"Bring me food"','A pledge sprints to TCC and back with a bowl.',()=>{S.hunger=Math.min(100,S.hunger+55);}],
  ['coffee','"Bring me a coffee"','Delivered to your hand, still hot. (Pledge coffee doesn\'t count toward your coffee limit.)',()=>{S.energy=Math.min(100,S.energy+28);}],
  ['shift','"Take my TrojanEats shift"','A pledge does three deliveries on his scooter and Venmos you the money.',()=>{S.money+=65;G.logTx&&G.logTx(65,'TrojanEats (pledge did it)');G.sfx('coin');}],
  ['lecture','"Go to my lecture and take notes"','He sits in the front row and types everything. Including the jokes.',()=>{S.know+=2;}],
  ['laundry','"Do my laundry. And hose me down."','You smell like a Bath & Body Works. Clean clothes, too.',()=>{if(S.stinky){S.stinky=false;S.coffees=0;}if(S.undies)dressUp(true);G.addSpirit(1);}],
  ['bike','"Bring my bike around"','Your bike appears next to you, wiped down.',()=>{if(!P.inside)G.actions.KeyB&&G.actions.KeyB();}]];
function broApp(tab='gc'){if(!GR.brother){dlg('Sigma Chi','Brothers only',`<p>Pledge to unlock the brotherhood group chat and pledges who run your errands.</p>`,[{t:'Home',alt:true,fn:()=>{G.phone();return'keep';}}]);return;}
  GR.gcRead=GR.gc.length;const d=day();
  const body=tab==='gc'?`<div class="list">${GR.gc.slice().reverse().map(m=>`<div class="li"><div class="t"><b>${esc(m[1])}</b><small>${esc(m[2])}</small></div><small>${esc(G.fmtTime(m[0]))}</small></div>`).join('')||'<p class="note">Quiet. Suspiciously quiet.</p>'}</div>`
    :`<p class="note">Each pledge task works once per day.</p><div class="list">${TASKS.map(t=>`<div class="li"><div class="t"><b>${esc(t[1])}</b><small>${esc(t[2])}</small></div><button class="btn ${GR.tasks[t[0]]===d?'alt':'gold'}" data-task="${t[0]}" ${GR.tasks[t[0]]===d?'disabled':''}>${GR.tasks[t[0]]===d?'Done today':'Send a pledge'}</button></div>`).join('')}</div>`;
  dlg('Sigma Chi','Brotherhood',`<div class="tabs"><button class="btn ${tab==='gc'?'gold':'alt'}" id="tbG">Group chat</button><button class="btn ${tab==='tasks'?'gold':'alt'}" id="tbT">Pledge tasks</button></div>${body}`,[{t:'Home',alt:true,fn:()=>{G.phone();return'keep';}}]);
  $('tbG').onclick=()=>broApp('gc');$('tbT').onclick=()=>broApp('tasks');
  $('dlgB').querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>{const t=TASKS.find(x=>x[0]===b.dataset.task);GR.tasks[t[0]]=day();G.advance(15);t[3]();toast('Pledge: "On it, sir." '+t[2]);gcPost('Pledge','task done for the new brother: '+t[1].replace(/"/g,'').toLowerCase());G.save();broApp('tasks');});}
G.broApp=broApp;
G.extraApps=(G.extraApps||[]).concat([['photos','Photos'],['bro','Sigma Chi']]);G.appHandlers=Object.assign(G.appHandlers||{},{photos:photosApp,bro:()=>broApp('gc')});

/* ---------- player mesh hooks (underwear, falls) ---------- */
const RB=G.rebuildPlayer;G.rebuildPlayer=()=>{RB();const g=scene.children[scene.children.length-1];G.playerG=g;if(S.undies)boxers(g);};
function boxers(g){const legs=g.children.filter(c=>c.type==='Group'&&Math.abs(c.position.y-0.9)<0.01);
  const tex=W.textTex(['♥ ♥'],{w:128,h:128,size:44,fg:'#d0103a',bg:'#f6f6f6'});const m=new THREE.MeshLambertMaterial({map:tex});
  legs.forEach(l=>{const b=new THREE.Mesh(new THREE.BoxGeometry(0.25,0.3,0.27),m);b.position.set(0,-0.13,0);l.add(b);});
  const band=new THREE.Mesh(new THREE.BoxGeometry(0.56,0.08,0.33),new THREE.MeshLambertMaterial({color:0xf6f6f6}));band.position.set(0,0.92,0);g.add(band);}
G.rebuildPlayer();
function strip(){if(S.undies)return;const C=S.char;S.undiesPrev={shirtC:C.shirtC,pantsC:C.pantsC,hat:C.hat};const sk=['#f1d1b5','#e0b18e','#c68c5e','#8d5a3b','#5a3a26'][C.skin??1];C.shirtC=sk;C.pantsC=sk;C.hat=0;S.undies=true;G.rebuildPlayer();G.save();}
function dressUp(silent){if(!S.undies)return;const C=S.char,pv=S.undiesPrev||{};if(pv.shirtC)C.shirtC=pv.shirtC;else delete C.shirtC;if(pv.pantsC)C.pantsC=pv.pantsC;else delete C.pantsC;C.hat=pv.hat??C.hat;S.undies=false;G.rebuildPlayer();G.save();if(!silent)toast('You\'re dressed. Society welcomes you back.');}
G.strip=strip;G.dressUp=dressUp;
if(G.looks){const L0=G.looks;G.looks=()=>L0()-(S.undies?18:0);}
// the campus reacts to you in your underwear
const UNDIE=['"Bro. Where are your PANTS?"','"Is this a pledge thing? Blink twice."','"Day walkers got you too? Happens to the best of us."','"Love the hearts. Bold."','*someone takes a photo*','"Sir this is a Trousdale."','"I\'m not looking. I\'m looking. I\'m not looking."','"Honestly? Confident. I respect it."','"Somebody get this man a hoodie."','"Is it laundry day or is it a lifestyle?"'];
let undieT=0;G.hooks.push((dt)=>{if(!S.undies||P.inside||P.car)return;undieT-=dt;if(undieT>0)return;const npcs=G.npcs||[],vis=G.npcVisN||0;
  for(let i=0;i<vis;i++){const n=npcs[i];if(Math.hypot(n.x-P.pos.x,n.z-P.pos.z)<7){toast(pick(UNDIE));undieT=6+Math.random()*6;G.addSpirit(-0.2);return;}}undieT=1;});

/* ---------- DAY WALKERS ---------- */
const DW=[];let robCool=0,warnT=0;
G.readyQ.push(()=>{const camp=G.campusPolys||[];const onCamp=(x,z)=>camp.some(p=>pip(x,z,p));const inBld=(x,z)=>W.nearBld(x,z).some(j=>pip(x,z,W.bld[j].p));
  const cand=[];for(const r of W.roadPolys){if(r.t!=='r')continue;for(const q of r.p){const[x,z]=q;if(x<-560||x>800||z<-1050||z>650)continue;if(onCamp(x,z)||inBld(x,z))continue;let far=true;for(const p of W.WD.P)if(Math.hypot(p.x-x,p.z-z)<35){far=false;break;}if(far)cand.push([x,z]);}}
  if(!cand.length)return;cand.sort((a,b)=>Math.atan2(a[0],a[1])-Math.atan2(b[0],b[1]));const N=9;
  const HOOD=['#3b3b3b','#4a4033','#2f3b2f','#5a2f2f','#2b2b3d','#6b6b6b'];
  for(let k=0;k<N;k++){const h=cand[Math.floor((k+0.5)*cand.length/N)];const c=G.makeChar({skin:(k*2)%5,hair:k%6,hs:k%3===0?2:0,shirtC:HOOD[k%HOOD.length],pantsC:'#2a2a2a',hat:k%2?3:0,build:(k%3)});
    const hood=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.42,0.38),new THREE.MeshLambertMaterial({color:HOOD[k%HOOD.length]}));hood.position.set(0,0.2,-0.03);if(k%2===0)c.head.add(hood);
    scene.add(c.g);const nm=W.label('Day walker',0,2.6,0,{max:55,k:0.7,fg:'#ff6b6b'});scene.remove(nm);c.g.add(nm);nm.position.set(0,2.5,0);
    const w={c,g:c.g,home:h,tgt:[h[0],h[1]],st:'idle',ph:Math.random()*6,p:new THREE.Vector3(h[0],0,h[1]),wait:0};c.g.position.copy(w.p);DW.push(w);}
  G.dayWalkers=DW;
  G.hooks.push((dt,t)=>{const h=G.hour();const on=!P.inside&&h>=7&&h<22;const now=performance.now();
    const ui=$('dlg').classList.contains('on')||$('mapov').classList.contains('on');
    for(const w of DW){w.g.visible=on;if(!on){w.st='idle';continue;}if(ui)continue;
      const dx=P.pos.x-w.p.x,dz=P.pos.z-w.p.z,d=Math.hypot(dx,dz);const fromHome=Math.hypot(w.p.x-w.home[0],w.p.z-w.home[1]);
      const catchable=!P.car&&P.pos.y<2.5&&now>robCool&&!(P.swing);
      if(w.st==='chase'){if(!catchable||d>34||fromHome>90){w.st='home';if(d>34&&catchable)toast('You lost the day walker. He shouts something about your shoes.');}
        else{const sp=6.3;w.p.x+=dx/d*sp*dt;w.p.z+=dz/d*sp*dt;w.g.rotation.y=Math.atan2(dx,dz);w.ph+=dt*12;G.animChar(w.c,w.ph,1);if(d<1.1){rob(w);break;}}}
      else if(w.st==='home'){const hx=w.home[0]-w.p.x,hz=w.home[1]-w.p.z,hd=Math.hypot(hx,hz);if(hd<1.5)w.st='idle';else{w.p.x+=hx/hd*2.2*dt;w.p.z+=hz/hd*2.2*dt;w.g.rotation.y=Math.atan2(hx,hz);w.ph+=dt*6;G.animChar(w.c,w.ph,0.6);}}
      else{if(catchable&&d<20&&P.pos.y<2.5){w.st='chase';if(now>warnT){warnT=now+8000;toast('A DAY WALKER IS CHASING YOU. RUN. (Hold Shift)','big');G.sfx('err');}continue;}
        if(w.wait>0){w.wait-=dt;w.c.lLeg.rotation.x=w.c.rLeg.rotation.x=0;if(d<30)w.g.rotation.y=Math.atan2(dx,dz);}
        else{const tx=w.tgt[0]-w.p.x,tz=w.tgt[1]-w.p.z,td=Math.hypot(tx,tz);if(td<0.6){w.wait=2+Math.random()*5;const a=Math.random()*7;w.tgt=[w.home[0]+Math.cos(a)*9,w.home[1]+Math.sin(a)*9];}else{w.p.x+=tx/td*1.1*dt;w.p.z+=tz/td*1.1*dt;w.g.rotation.y=Math.atan2(tx,tz);w.ph+=dt*4;G.animChar(w.c,w.ph,0.4);}}}
      w.p.y=0;G.collide(w.p,0.35);w.g.position.set(w.p.x,0,w.p.z);}});});
function rob(w){robCool=performance.now()+120000;DW.forEach(x=>x.st='home');const lost=Math.max(0,S.money);
  if(lost>0){S.money-=lost;G.logTx&&G.logTx(-lost,'Robbed by a day walker');}P.vel.set(0,0,0);G.sfx('err');const had=S.undies;strip();
  setTimeout(()=>{w.p.set(w.home[0],0,w.home[1]);},50);
  dlg('Caught by a day walker','',`<p>He takes everything. ${lost>0?'Your '+G.money(lost)+'. ':'You had no money, which makes him angrier. '}${had?'You were already in your underwear. He takes a moment to respect that.':'Your hoodie. Your pants. Your shoes. He leaves you your underwear "for dignity."'}</p><p class="note">You're in your underwear until you get dressed at your room (or Palms). People will notice.</p>`,[{t:'Walk it off',gold:true}]);
  if(GR.brother)setTimeout(()=>gcPost('Chad','yo was that our new brother running down jefferson in heart boxers'),20000);}
}
