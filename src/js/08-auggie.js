{
'use strict';
/* AUGGIE ROSE: the villain arc.
   stage 0 friend → 1 grudge (got himself thrown out of Rock's) → 2 scheming (sabotage around campus)
   → 3 showdown (bar fight at Rock's) → 4 redeemed.  Plus: random "Yo Boss" OpSec phone calls. */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,clamp,lerp}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL;const pick=a=>a[Math.floor(Math.random()*a.length)];
const AG=S.aug=Object.assign({stage:0,banUntil:0,waiting:false,declines:0,calls:0,sabotage:{},rumor:false,fights:0,wins:0,lastCall:0,stageAt:0},S.aug||{});
const day=()=>Math.floor(S.gt/1440);
const rk=()=>G.rooms&&G.rooms.rocks;
G.missions.push(['augvillain',"Auggie's revenge","Auggie Rose has turned on you. Settle it at Rock's, with your fists or your words.",'rocks',25,30]);
function setStage(n,msg){AG.stage=n;AG.stageAt=S.gt;if(msg)toast(msg,'big');G.save();}

/* ---------- puke & eject ---------- */
const puke=new THREE.Mesh(new THREE.CircleGeometry(0.75,14),new THREE.MeshLambertMaterial({color:0x9aa63a,transparent:true,opacity:0.92}));puke.rotation.x=-Math.PI/2;puke.visible=false;
G.readyQ.push(()=>{const r=rk();if(r)r.g.add(puke);});
G.augPuke=()=>{const r=rk(),a=r.aug;G.sfx('err');a.drunk=7;
  G.bubble(a,'I feel… *HURK*',2);setTimeout(()=>{puke.position.set(a.g.position.x+0.6,0.02,a.g.position.z+0.4);puke.visible=true;G.sfx('pour');toast('Auggie throws up on the floor of Rock\'s. Directly next to your shoes.','big');
    setTimeout(()=>{G.bubble(r.bartender,'THAT\'S IT. OUT. YOU\'RE DONE, AUGGIE.',3);toast('The bouncer escorts Auggie out by the collar.');
      setTimeout(()=>{a.gone=true;AG.banUntil=(day()+1)*1440+11*60;AG.waiting=true;if(AG.stage<1)setStage(1,'Auggie got kicked out of Rock\'s. He blames you.');
        setTimeout(()=>G.text&&G.text('Auggie Rose','u got me KICKED OUT of rocks. i wont forget this. yo boss.'),4000);},1800);},1600);},1200);};
G.hooks.push(()=>{const r=rk();if(!r||!r.aug)return;const a=r.aug;const banned=S.gt<AG.banUntil;
  if(a.gone&&!banned&&AG.stage!==3){a.gone=false;a.drunk=3;puke.visible=false;}
  if(!a.gone&&banned)a.gone=true;
  if(AG.stage===3&&P.inside!=='rocks'){a.gone=false;}});

/* ---------- outdoor Auggie (waiting outside Rock's, or lurking around campus at night) ---------- */
let out=null;
G.readyQ.push(()=>{const c=G.makeChar({skin:0,hair:2,hs:0,shirt:1,pants:1,hat:3,build:2});scene.add(c.g);c.g.visible=false;const nm=W.label('Auggie Rose',0,2.55,0,{max:60,k:0.75,fg:'#ff5d5d'});scene.remove(nm);c.g.add(nm);nm.position.set(0,2.55,0);
  out={c,g:c.g,where:null};
  G.hotspots.push({r:2.6,pos:()=>out.g.visible?[out.g.position.x,out.g.position.z]:[1e6,1e6],label:()=>'Confront Auggie Rose',fn:()=>outsideAuggie()});
  G.hooks.push((dt,t)=>{const h=G.hour();let show=false,spot=null;
    if(P.inside){out.g.visible=false;return;}
    if(AG.waiting){spot=PL.rocks;show=true;}
    else if(AG.stage===2&&(h>=20||h<3)){spot=PL[['tommy','dulce','hecuba','mccarthy','leavey'][day()%5]];show=true;}
    out.g.visible=show;if(!show)return;
    if(out.where!==spot){out.where=spot;out.g.position.set(spot.x+2.5,0,spot.z+2.5);}
    const dx=P.pos.x-out.g.position.x,dz=P.pos.z-out.g.position.z,d=Math.hypot(dx,dz);out.g.rotation.y=Math.atan2(dx,dz);out.g.rotation.z=Math.sin(t*1.3)*0.06;out.c.lArm.rotation.x=-0.4+Math.sin(t*3)*0.2;out.c.rArm.rotation.x=-1.4+Math.sin(t*2.6)*0.3;
    if(AG.waiting&&d<9&&d>2.8){out.g.position.x+=dx/d*dt*1.4;out.g.position.z+=dz/d*dt*1.4;G.animChar(out.c,t*6,0.6);}
    if(AG.waiting&&d<3&&!out.yelled){out.yelled=1;outsideAuggie();}});});
function outsideAuggie(){if(AG.waiting){dlg('Auggie Rose','Outside Rock\'s · banned',`<div class="who"><div class="av">AR</div><q>YOU. This is YOUR fault. You KNEW I was a four-beer guy and you bought me beer FIVE. Put 'em up. Yo boss. PUT 'EM UP.</q></div>`,[
    {t:'Fight him',fn:()=>{fight({where:'outside',onEnd:w=>{AG.waiting=false;out.yelled=0;if(w){G.text('Auggie Rose','this isnt over. i have a PLAN. a VILLAIN plan.');setStage(2,'Auggie Rose has entered his villain era.');}else{G.text('Auggie Rose','HAHA. next time bring friends. yo boss.');setStage(2,'Auggie Rose has entered his villain era.');}}});return'keep';}},
    {t:'"Auggie. Drink some water. Go home."',fn:()=>{if(S.spirit>=35||(S.rel&&S.rel.auggie>=4)){AG.waiting=false;out.yelled=0;toast('"…You\'re right. You\'re always right. I hate that."');G.text('Auggie Rose','ok i drank the water. still mad tho. villain mode: loading');setStage(2);}else{toast('"Don\'t TELL me what to do!" He\'s not hearing it.');}}},
    {t:'Run',alt:true,fn:()=>{out.yelled=0;P.vel.set(-Math.sin(G.cam.cy)*10,4,-Math.cos(G.cam.cy)*10);toast('You sprint away. Auggie gives up after four steps and sits on the curb.');AG.waiting=false;setStage(2);}}]);return;}
  dlg('Auggie Rose','Lurking',`<div class="who"><div class="av">AR</div><q>${esc(pick(["Oh, it's YOU. Enjoying your little campus? Enjoy it while it lasts.","I'm not following you. I'm… ambiently present.","Nice night for a SCHEME. Not that I'm scheming. Yo boss.","They took Rock's from me. So I'll take… something from you. TBD.","You'll see me at Rock's. When the time is right. Which is later. Bring cash."]))}</q></div>`,[{t:'"Let\'s settle this at Rock\'s."',fn:()=>{setStage(3,'Showdown set. Meet Auggie at Rock\'s, after 8pm.');}},{t:'Walk away',alt:true}]);}

/* ---------- villain-era sabotage ---------- */
G.hooks.push(()=>{if(AG.stage!==2)return;const sb=AG.sabotage;
  if(!sb.bike&&G.bike.visible&&!P.bike&&G.bike.position.distanceTo(P.pos)>40&&!P.inside){sb.bike=1;G.bike.visible=false;G.text('Auggie Rose','nice bike. WAS nice bike. its "in a safe place." opsec.');}
  if(!sb.rumor&&S.gt-AG.stageAt>120){sb.rumor=1;AG.rumor=true;G.text('Tyler (Sigma Chi)','yo… Auggie is telling everyone you\'re a narc. not saying I believe him. but the door might be weird tonight');}
  if(!sb.venmo&&S.gt-AG.stageAt>240){sb.venmo=1;G.text('Auggie Rose','sent u a venmo request for $40. memo: "emotional damages + 5th beer". u dont have to pay it. but u should.');}
  if(!sb.done&&(sb.bike||S.gt-AG.stageAt>420)&&sb.rumor&&S.gt-AG.stageAt>300){sb.done=1;setStage(3,'Auggie wants a showdown at Rock\'s. Tonight, after 8pm.');G.text('Auggie Rose','rocks. tonight. 8pm. come alone. or with people. idc. FIGHT ON (at you)');}});
const prevDoor=G.sigchiDoor;G.sigchiDoor=p=>{const h=G.hour();if(AG.rumor&&(h>=21||h<2)){AG.rumor=false;dlg('Sigma Chi','The door',`<div class="who"><div class="av">ΣΧ</div><q>Sorry man. Auggie Rose says you're a narc. Not tonight. Try tomorrow.</q></div><p class="note">Auggie's rumor cost you one night on the Row.</p>`,[{t:'Seethe quietly',alt:true}]);return;}prevDoor(p);};

/* ---------- showdown at Rock's ---------- */
const prevEnterHook=()=>{};
G.augTalk=orig=>{const r=rk(),a=r.aug;
  if(AG.stage===3){if(!(G.hour()>=20||G.hour()<2)){G.bubble(a,'Not yet. 8pm. I have a SCHEDULE.');return;}
    dlg('Auggie Rose','The showdown',`<div class="who"><div class="av">AR</div><q>Well, well, well. Yo boss. You took my bar. You took my dignity. You took… actually I think I lost my dignity myself. But you WATCHED. Tonight we settle it.</q></div>`,[
      {t:'Square up',gold:true,fn:()=>{fight({where:'rocks',boss:true,onEnd:w=>showdownEnd(w)});return'keep';}},
      {t:'Buy him a water and talk it out',pr:'Free',dis:!(S.spirit>=45||(S.rel&&S.rel.auggie>=5)),fn:()=>redeem('talk')},
      {t:'"Not tonight, Auggie."',alt:true}]);return;}
  if(AG.stage===4){dlg('Auggie Rose','Reformed (mostly)',`<div class="who"><div class="av">AR</div><q>${esc(pick(["Boss. BOSS. My guy. My redemption arc guy. Want a water? I'm buying. I'm a water guy now.","I've retired from villainy. Too much admin. So many schemes. Spreadsheets, even.","Sigma Chi password's 'Old Gold.' Still. They never change it. Terrible OpSec.","I tell everyone about the fight. In my version I win. In real life you won. Both are true."]))}</q></div>`,[{t:'"Love you, Auggie."',fn:()=>{G.addSpirit(1);toast('"Love you too, boss. Fight On."');}},{t:'Darts, $10',fn:()=>{orig();return'keep';}}]);return;}
  if(AG.stage===1||AG.stage===2){G.bubble(a,'I\'m not talking to you. *hic* Yo boss.');toast('Auggie is giving you the silent treatment, loudly.');return;}
  orig();};
function showdownEnd(w){AG.fights++;if(w){AG.wins++;redeem('fight');}else{G.fade(()=>{G.exitRoom(true);S.money=Math.max(0,S.money-20);G.logTx&&G.logTx(-20,'"damages" (Auggie)');S.energy=Math.max(0,S.energy-20);G.addSpirit(-3);toast('You wake up on the curb outside Rock\'s. Auggie took $20 for "damages." Rematch anytime after 8pm.','big');});}}
function redeem(how){setStage(4);G.complete('augvillain');S.rel.auggie=(S.rel.auggie||0)+6;S.pw=true;G.sfx('fanfare');
  dlg('Auggie Rose','Redemption arc',`<div class="who"><div class="av">AR</div><q>${how==='fight'?"…Okay. OKAY. You win. The bouncer is holding my hood. That's fine. Real talk, boss? I was mad because you're the only one who buys me water. I don't know what to do with kindness. It confuses my OpSec.":"A water? After everything? …Boss. BOSS. You're a real one. I was gonna fight you. I was gonna LOSE, but I was gonna fight you. Villain arc cancelled. Redemption arc: activated."}</q></div><p class="note">Auggie is back on your side. He'll keep calling, though.</p>`,[{t:'Hug it out',gold:true,fn:()=>{G.addSpirit(5);toast('The whole bar applauds. The bartender lets Auggie stay. Barely.');}}]);}

/* ---------- FIGHT MINIGAME ---------- */
function fight(o){const boss=!!o.boss;const st={me:100,au:boss?130:100,ph:'idle',t:0,wind:0,dir:0,open:0,msg:'',done:false,dodge:0,block:0,hitFlash:0,auFlash:0,cool:1.2,quip:''};
  const NAME=(o.name||'Auggie Rose');const SHIRT=o.shirt||'#ffcc00',SKIN=o.skin||'#f1d1b5',CAP=o.cap===undefined?'#990000':o.cap,PANTS=o.pants||'#b59f7a';
  dlg(o.title||(boss?'Showdown at Rock\'s':'Fight outside Rock\'s'),'A/D dodge · S block · Space/J punch',`<canvas id="mg" width="640" height="480"></canvas><div class="opts" style="flex-direction:row;flex-wrap:wrap;margin-top:8px"><button class="btn" data-k="KeyA">◀ Dodge</button><button class="btn" data-k="KeyS">Block</button><button class="btn" data-k="KeyD">Dodge ▶</button><button class="btn gold" data-k="Space">Punch</button></div><p id="mgt">Watch his wind-up. Dodge the other way, or block. Punch when he's open.</p>`);
  const cv=$('mg'),g=cv.getContext('2d');const drunk=Math.min(S.buzz,7);const aDrunk=o.drunk!=null?o.drunk:boss?3:5;const HP0=o.hp||(boss?130:100);st.au=HP0;
  const QUIPS=o.quips||['YO BOSS!','OPSEC!','FOR ROCK\'S!','I\'M A FOUR-BEER GUY!','TRAVELER GIVE ME STRENGTH!','THIS IS FOR THE STOOL!'];
  const key=k=>{if(st.done)return;if(k==='KeyA'||k==='ArrowLeft'){st.dodge=-1;st.dt=0.35;}else if(k==='KeyD'||k==='ArrowRight'){st.dodge=1;st.dt=0.35;}else if(k==='KeyS'||k==='ArrowDown'){st.block=0.4;}
    else if(k==='Space'||k==='KeyJ'||k==='Enter'){if(st.open>0){const dmg=(boss?9:12)+Math.round(Math.random()*5);st.au=Math.max(0,st.au-dmg);st.auFlash=0.2;G.sfx('dart');st.msg='HIT! −'+dmg;if(st.au<=0)end(true);}else{st.msg='Whiff.';st.me=Math.max(0,st.me-2);}}};
  G.mgKey=key;$('dlgB').querySelectorAll('[data-k]').forEach(b=>b.onpointerdown=e=>{e.preventDefault();key(b.dataset.k);});
  function end(w){st.done=true;st.msg=w?NAME.toUpperCase()+' IS DOWN. '+(o.ref||'The bouncer steps in.'):'YOU\'RE DOWN. '+(o.ref||'The bouncer steps in.');$('mgt').textContent=w?'You win. Nobody is proud of this, but you win.':NAME+' wins this round.';G.sfx(w?'cheer':'err');
    setTimeout(()=>{G.mgKey=null;G.closeDlg();o.onEnd&&o.onEnd(w);},2200);}
  let last=performance.now();
  const loop=now=>{if(!document.body.contains(cv)){G.mgKey=null;return;}const dt=Math.min(0.05,(now-last)/1000);last=now;st.t+=dt;
    if(!st.done){if(st.dt>0)st.dt-=dt;else st.dodge=0;if(st.block>0)st.block-=dt;if(st.open>0)st.open-=dt;
      if(st.ph==='idle'){st.cool-=dt;if(st.cool<=0){st.ph='wind';st.dir=pick([-1,1,0]);st.wind=(boss?0.62:0.75)+aDrunk*0.03-drunk*0.03;st.quip=Math.random()<0.4?pick(QUIPS):'';if(Math.random()<0.08&&!boss){st.ph='trip';st.wind=1.2;st.msg='Auggie trips over nothing.';}}}
      else if(st.ph==='trip'){st.wind-=dt;st.open=Math.max(st.open,0.6);if(st.wind<=0){st.ph='idle';st.cool=0.6;}}
      else if(st.ph==='wind'){st.wind-=dt;if(st.wind<=0){const dodged=st.dir!==0&&st.dodge===-st.dir;const ducked=st.dir===0&&st.dodge!==0;if(dodged||ducked){st.open=1.0+(aDrunk*0.05);st.msg='Dodged! He\'s OPEN!';G.sfx('swing');}
          else{const dmg=Math.round((boss?17:14)*(st.block>0?0.3:1));st.me=Math.max(0,st.me-dmg);st.hitFlash=0.25;st.msg=st.block>0?'Blocked. −'+dmg:'He tags you. −'+dmg;G.sfx('err');if(st.me<=0)end(false);}
          st.ph='idle';st.cool=0.7+Math.random()*0.9;}}}
    // draw
    g.fillStyle='#1b100c';g.fillRect(0,0,640,480);g.fillStyle='#3a2216';g.fillRect(0,330,640,150);g.fillStyle='#5a3420';for(let i=0;i<8;i++)g.fillRect(i*84,330,3,150);
    if(o.where==='rocks'){g.fillStyle='#2a1a10';g.fillRect(0,170,640,40);g.fillStyle='#ffcc00';g.font='700 18px Oswald';g.fillText("ROCK & REILLY'S",250,196);}else{g.fillStyle='#0b1428';g.fillRect(0,0,640,170);g.fillStyle='#ffd890';g.fillRect(70,60,26,40);g.fillRect(540,40,22,60);}
    const ax=320+(st.ph==='wind'?st.dir*-18:0)+Math.sin(st.t*2)*6*aDrunk/4,ay=300;
    // auggie
    const sway=Math.sin(st.t*1.4)*0.08;g.save();g.translate(ax,ay);g.rotate(st.ph==='trip'?0.5:sway);g.fillStyle=st.auFlash>0?'#fff':SHIRT;g.fillRect(-40,-150,80,95);g.fillStyle=PANTS;g.fillRect(-36,-55,30,85);g.fillRect(6,-55,30,85);
    g.fillStyle=SKIN;g.fillRect(-26,-205,52,52);if(CAP){g.fillStyle=CAP;g.fillRect(-30,-215,60,16);g.fillRect(-30,-206,-24,8);}
    g.fillStyle=SKIN;const wind=st.ph==='wind';const armL=wind&&st.dir===-1?-70:wind&&st.dir===0?-30:-56,armR=wind&&st.dir===1?70:wind&&st.dir===0?30:56;g.fillRect(armL-10,-150+(wind?-30:0),20,60);g.fillRect(armR-10,-150+(wind?-30:0),20,60);
    g.fillStyle='#1a1a1a';g.fillRect(-14,-186,8,8);g.fillRect(6,-186,8,8);g.fillRect(-12,-168,24,5);g.restore();st.auFlash-=dt;
    if(st.ph==='wind'){g.fillStyle='#ff4040';g.font='700 46px Oswald';g.textAlign='center';g.fillText(st.dir===-1?'◀ !':st.dir===1?'! ▶':'!! ↑ !!',ax,90);g.font='600 14px Inter';g.fillStyle='#fff';g.fillText(st.dir===0?'Haymaker: dodge either way':'Dodge '+(st.dir===-1?'RIGHT (D)':'LEFT (A)'),ax,112);}
    if(st.quip&&st.ph==='wind'){g.fillStyle='#fff';g.fillRect(ax+60,40,170,34);g.fillStyle='#1a0a0a';g.font='700 15px Inter';g.textAlign='left';g.fillText(st.quip,ax+68,63);}
    // your fists
    g.fillStyle=st.hitFlash>0?'#ff6b6b':'#e0b18e';const fx=st.dodge*90;g.fillRect(150+fx,400-(st.block>0?60:0),70,80);g.fillRect(420+fx,400-(st.block>0?60:0),70,80);st.hitFlash-=dt;
    if(st.open>0){g.fillStyle='#7fc65a';g.font='700 26px Oswald';g.textAlign='center';g.fillText('OPEN, PUNCH!',320,140);}
    // HP
    g.textAlign='left';g.fillStyle='#fff';g.font='700 16px Oswald';g.fillText('YOU',16,26);g.fillText(NAME.toUpperCase()+(boss?' · BOSS':''),360,26);
    g.fillStyle='#333';g.fillRect(16,34,260,14);g.fillRect(360,34,264,14);g.fillStyle='#7fc65a';g.fillRect(16,34,260*st.me/100,14);g.fillStyle='#ff4d4d';g.fillRect(360,34,264*st.au/HP0,14);
    if(st.msg){g.fillStyle='#ffcc00';g.font='700 20px Oswald';g.textAlign='center';g.fillText(st.msg,320,460);}
    requestAnimationFrame(loop);};requestAnimationFrame(loop);}
G.augFight=fight;
/* fight anyone: shared consequences */
G.fightAnyone=(name,look={},opts={})=>{if(S.stinky&&Math.random()<0.5){toast(name+' refuses to touch you. You smell.');return;}
  const night=G.hour()>=21||G.hour()<3;const where=P.inside?(G.roomName?G.roomName():'inside'):'campus';
  fight({name,shirt:look.shirt,skin:look.skin,cap:look.cap===undefined?null:look.cap,pants:look.pants,hp:opts.hp||90,drunk:opts.drunk!=null?opts.drunk:(night?3:1),quips:opts.quips||['SQUARE UP!','FIGHT ON (AT YOU)!','THIS IS FOR TROUSDALE!','I DID BOXING CLASS AT LYON!'],title:'Fight: '+name,ref:P.inside?'Someone pulls you two apart.':'A DPS officer jogs over.',
    onEnd:w=>{S.fights=(S.fights||0)+1;if(w)S.fightWins=(S.fightWins||0)+1;G.addSpirit(w?1:-2);
      if(!P.inside&&Math.random()<0.45){S.money-=75;G.logTx&&G.logTx(-75,'DPS citation (fighting)');toast('DPS: "Fighting on campus? That\'s a $75 citation and a talking-to."','big');}
      opts.onEnd&&opts.onEnd(w);G.save();}});};

/* ---------- random "Yo Boss" OpSec calls (answering = 5-minute unskippable call) ---------- */
const CALL=["Yo boss. Yo BOSS. You there? Okay. Good. Don't say my name. OpSec.","Are you somewhere private? Like actually private. Not Leavey private.","So I've been thinking a lot about operational security. OpSec. You know what that is? It's when you… secure… the operations.","Rule one of OpSec: never tell anyone the rules of OpSec. I have now broken rule one. That's on me, boss.","I put my phone in the freezer last night. For OpSec. It's still in there. I'm calling you from a different phone. Don't ask whose.","Real talk, yo boss. Do you think Traveler knows things? Like… horse knowledge?","I've been tracking the Dulce line. It's a psy-op, boss. The line IS the product.","I changed my Wi-Fi name to 'Surveillance Van 4.' Now I'm worried the real surveillance van is offended.","Okay. Codewords. 'Burrito' means yes. 'Double burrito' means no. 'Triple burrito' means I'm hungry. Triple burrito.","If anyone asks, I was at Rock's. If anyone ELSE asks, I was at Rock's. That's the beauty of it, boss. It's always true.","I've got a guy at Ministry of Coffee. He doesn't know he's my guy. That's next-level OpSec.","Boss. Boss. You're breathing really loud. Is that a wire? …Oh, that's just your breathing. Okay. Carry on.","I'm drafting a memo. Subject line: Yo Boss. Body: also Yo Boss. It's a short memo. It's a powerful memo.","Do you think Tommy Trojan has a burner phone? Where would he keep it. The shield. It's in the shield.","I tried to encrypt the group chat. Now nobody can read it. Including me. Mission accomplished?","You ever walk down Trousdale and feel like the lamp posts are listening? Fight On, lamp posts. I see you.","New policy: I only pick up numbers I DON'T know. Known numbers are compromised. You're compromised, boss. But I love you.","I'm not saying I'm in witness protection. I'm saying my name is Auggie Rose. …Wait. That's my real name. Abort.","Hold on, someone's at the door. …It's a DoorDash. False alarm. Or IS it. It is. It's my fries.","Security question: how many Heismans in Heritage Hall? …Eight? Okay, you're really you. Phew.","Biometric verification. Say 'Fight On.' …Close enough. Access granted.","I had a dream the Coliseum was a giant OpSec bunker. Then I woke up and it was still a stadium. Disappointing, boss.","Okay I'm getting off track. Where was I. OpSec. Right. Never say where you are. I'm at Rock's, by the way.","Yo boss, I'm putting you on hold. …Okay I'm back. I never put you on hold. That was a test. You passed.","I've been practicing my villain laugh. Heh. HEH. Mwah-ha. No. That one's a sneeze. I'll keep working.","Yo boss, do you think pigeons on McCarthy Quad are real? I'm not saying they're not. I'm asking.","I bought a fake mustache for OpSec. Then I lost it. So now somewhere out there, a mustache knows my secrets.","They should teach OpSec at Marshall. Like a whole class. 'Yo Boss 101.' Prerequisites: none. Snacks: required.","Here's my five-year plan, boss. Year one: OpSec. Year two: more OpSec. Year three: a boat. Years four and five: classified.","You know what the problem with Leavey is? Too many windows. Every window is a vulnerability. Doheny gets it. Big walls.","Remember: if someone says 'yo boss' to you and it's not me? Run. That's an imposter. Unless it's me. Then don't run.","I'm going to start speaking in code. Bloop. Bloop bloop. …That meant 'hello.' I don't have the rest of the code yet.","Boss, I counted. I've said 'yo boss' more times today than I've said my own name. Is that a cry for help? Yo boss.","I tried to whisper at Rock's for OpSec. The bartender thought I was ordering. I now have three waters. Hydration arc.","Fun fact: the Spirit of Troy is loud ON PURPOSE. Nobody can eavesdrop on a drumline. Genius. Military-grade genius.","I've labeled all my folders 'TAXES' so nobody opens them. Including my taxes. I haven't opened my taxes, boss.","Is your phone on airplane mode? No? Mine is. Then how am I calling you? …Great question. I'll get back to you.","Okay. Last thing. Very important. Are you listening? …I forgot. It'll come to me. Yo boss.","It came to me. The thing was: Fight On. That was the whole thing. Okay, it wasn't. But it's true.","Alright boss, I'm hanging up in thirty seconds. For OpSec, I'm not going to tell you which thirty seconds.","Still here. Still OpSec. You're doing great. I'm doing great. Traveler is doing great, probably.","Okay. For real this time. Yo boss. Yo boss. …Yo. Boss. Okay bye. Love you. OpSec."];
let callOn=false;
function ringOnce(){if(callOn||!G.isStarted()||$('dlg').classList.contains('on')||G.termOpen||P.inside==='rocks')return false;callOn=true;AG.lastCall=performance.now();
  const ring=setInterval(()=>{G.sfx('ding');setTimeout(()=>G.sfx('ding'),180);},1300);
  dlg('Incoming call','Auggie Rose',`<div style="text-align:center;padding:10px 0"><div class="av" style="width:96px;height:96px;margin:0 auto 10px;border-radius:50%;background:#990000;border:3px solid #ffcc00;display:grid;place-items:center;font:700 38px Oswald">AR</div><b style="font:700 24px Oswald">Auggie Rose</b><div class="note">mobile · ${AG.calls?'calls you a lot':'first time calling'}</div></div>`,[
    {t:'Answer',gold:true,fn:()=>{clearInterval(ring);startCall();return'keep';}},
    {t:'Decline',alt:true,fn:()=>{clearInterval(ring);callOn=false;AG.declines++;setTimeout(()=>G.text('Auggie Rose',pick(['u declined. noted. opsec respected. yo boss.','why u declining me. am i the villain now','ok call me back. or dont. thats what a spy would do']))
      ,6000);if(AG.declines>=4&&AG.stage===0){setStage(1,'Auggie has noticed you keep declining. He\'s… hurt.');}}}]);
  G.onDlgClose=()=>{clearInterval(ring);};return true;}
function startCall(){AG.calls++;const total=300;let el=0,i=0,yb=0;
  dlg('On call · Auggie Rose','You cannot hang up. You can only endure.',`<div style="text-align:center"><div class="av" style="width:84px;height:84px;margin:4px auto 8px;border-radius:50%;background:#990000;border:3px solid #ffcc00;display:grid;place-items:center;font:700 32px Oswald">AR</div>
    <div style="font:700 28px Oswald" id="cT">0:00</div><canvas id="cW" width="480" height="60" style="width:100%;height:60px;display:block;margin:6px 0"></canvas>
    <p id="cL" style="font-size:17px;min-height:78px;font-style:italic"></p><div class="note" id="cY">Times he's said "yo boss": 0</div><div class="note">Unskippable. ${G.fmtTime(S.gt)}. Game time keeps moving.</div></div>`);
  const close=$('dlg');G.actions._escape=G.actions.escape;G.actions.escape=()=>{toast('Auggie: "Don\'t you DARE hang up. OpSec."');};
  const cw=$('cW'),cg=cw.getContext('2d');const say=()=>{const l=CALL[i%CALL.length];i++;$('cL').textContent='"'+l+'"';yb+=(l.match(/yo boss/gi)||[]).length;$('cY').textContent='Times he\'s said "yo boss": '+yb;
    if(S.snd!==false){for(let k=0;k<Math.min(5,l.length/16);k++)setTimeout(()=>G.sfx('hic'),k*140);}};
  say();const lineEvery=total/CALL.length;let next=lineEvery;const start=performance.now();G.timeRunsInUI=true;
  const tick=()=>{if(!$('cT'))return;el=(performance.now()-start)/1000;$('cT').textContent=Math.floor(el/60)+':'+String(Math.floor(el%60)).padStart(2,'0')+' / 5:00';
    cg.clearRect(0,0,480,60);cg.fillStyle='#ffcc00';for(let k=0;k<48;k++){const h=8+Math.abs(Math.sin(el*7+k*0.7)*Math.sin(el*2.3+k))*44;cg.fillRect(k*10,30-h/2,6,h);}
    if(el>=next){next+=lineEvery;say();}
    if(el>=total){G.actions.escape=G.actions._escape;G.timeRunsInUI=false;callOn=false;dlg('Call ended','5:00 with Auggie Rose',`<p>Auggie hung up. Somehow you feel less secure than before. He said "yo boss" ${yb} times.</p>`,[{t:'Recover',gold:true,fn:()=>{S.energy=Math.max(0,S.energy-4);G.addSpirit(2);S.rel.auggie=(S.rel.auggie||0)+1;}}]);return;}
    requestAnimationFrame(tick);};requestAnimationFrame(tick);
  // block the close-by-button path: no option buttons exist, and Esc is intercepted
}
G.augCall=ringOnce;
// schedule: first call ~4 real minutes in, then every 6–12 real minutes
let nextCall=performance.now()+240000;
G.hooks.push(()=>{if(!G.isStarted())return;const now=performance.now();if(now<nextCall)return;if(ringOnce())nextCall=now+360000+Math.random()*360000;else nextCall=now+15000;});
}
