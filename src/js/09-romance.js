{
'use strict';
/* Rizz, looksmaxxing, DMs and dating. All characters are fictional adult students.
   Design rule: being genuine, funny and respectful works; cringe lines, negging and pushing after a "no" backfire. */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,clamp}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL;const pick=a=>a[Math.floor(Math.random()*a.length)];
const day=()=>Math.floor(S.gt/1440);
const R=S.rom=Object.assign({rizz:10,cut:0,skin:0,skinDay:-1,kit:false,fit:0,gym:0,people:{},dms:{},dmQ:[],gf:null,dates:{},lastGfText:0},S.rom||{});
const SH=['#990000','#ffcc00','#f2f2f2','#1d1d1f','#9b9b9b','#1f2d4d'];

/* ---------- the four ---------- */
const PEOPLE={
 maya:{name:'Maya Chen',first:'Maya',handle:'@maya.compiles',year:'senior',major:'computer science at Viterbi',likes:['coffee','tech','dry'],look:{skin:0,hair:0,hs:1,shirtC:'#1f2d4d',pantsC:'#202020',hat:0,build:0},
  spots:[[8,12,'ministry'],[19,24,'leavey']],bio:'Builds things at 2am. Allergic to small talk, loves a good argument about tabs vs spaces.'},
 sofia:{name:'Sofia Reyes',first:'Sofia',handle:'@sofiareports',year:'junior',major:'journalism at Annenberg',likes:['football','food','stories'],look:{skin:2,hair:1,hs:1,shirtC:'#990000',pantsC:'#2e4a72',hat:0,build:0},
  spots:[[9,13,'dulce'],[14,18,'mccarthy']],bio:'Runs a campus food column. Will rate your burrito order out loud.'},
 leila:{name:'Leila Haddad',first:'Leila',handle:'@leila.ltv',year:'junior',major:'finance at Marshall',likes:['markets','gym','ambition'],look:{skin:1,hair:0,hs:3,shirtC:'#f2f2f2',pantsC:'#202020',hat:0,build:0},
  spots:[[10,16,'jff'],[17,20,'lyon']],bio:'Leveraged finance recruiting, 6am lifts, zero patience for people who say "the stock market."'},
 ava:{name:'Ava Brooks',first:'Ava',handle:'@avaplaysbass',year:'sophomore',major:'music at Thornton',likes:['music','spontaneous','night'],look:{skin:0,hair:3,hs:1,shirtC:'#1d1d1f',pantsC:'#2e4a72',hat:2,build:0},
  spots:[[12,17,'bovard'],[20,23.5,'tommy']],bio:'Plays bass in two bands and one jazz combo. Night walks, loud opinions about vinyl.'}};
for(const id in PEOPLE)R.people[id]=Object.assign({aff:0,met:false,num:false,dates:0,no:0,lastTalk:-1,cool:0},R.people[id]||{});

/* ---------- looks & rizz ---------- */
function looks(){const d=day();const cut=Math.max(0,15-(d-R.cut)*1.1)*(R.cut?1:0);const skin=Math.min(10,R.skin);const fit=[0,6,11,15][R.fit];const gym=Math.min(15,R.gym*1.5);
  let v=38+cut+skin+fit+gym+(S.energy<20?-5:0)+(S.hangover?-6:0)+(S.buzz>3?-6:0);if(S.stinky)v-=45;return clamp(Math.round(v),0,100);}
function rizz(){return clamp(Math.round(R.rizz+Math.min(10,S.spirit/12)),0,100);}
G.looks=looks;G.rizz=rizz;
G.hooks.push(()=>{$('rizz').textContent=rizz();$('looks').textContent=looks();});
// gym counts toward looks
const prevComplete=G.complete;G.complete=id=>{if(id==='lyon'){R.gym=Math.min(12,R.gym+1);R.gymDay=day();}prevComplete(id);};
G.hooks.push(()=>{if(R.gymDay!=null&&day()-R.gymDay>4&&R.gym>0){R.gym-=1;R.gymDay=day()-2;}if(R.skinDay>=0&&day()-R.skinDay>2&&R.skin>0){R.skin=Math.max(0,R.skin-3);R.skinDay=day()-1;}});

/* ---------- people on campus ---------- */
const actors={};
function freeSpot(x,z){for(let k=0;k<40;k++){const a=k*2.4,d=2+k*0.35;const px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(!W.nearBld(px,pz).some(j=>W.pip(px,pz,W.bld[j].p)))return[px,pz];}return[x+2,z+2];}
function where(id){const h=G.hour();for(const s of PEOPLE[id].spots){if(h>=s[0]&&h<s[1])return s[2];}return null;}
function mkActor(id){const p=PEOPLE[id];const c=G.makeChar(p.look);c.g.visible=false;scene.add(c.g);const nm=W.label(p.first,0,2.5,0,{max:40,k:0.7,fg:'#ff8fb8'});scene.remove(nm);c.g.add(nm);nm.position.set(0,2.45,0);actors[id]={c,g:c.g,at:null,ph:Math.random()*6};
  G.hotspots.push({r:2.4,pos:()=>actors[id].g.visible?[actors[id].g.position.x,actors[id].g.position.z]:[1e6,1e6],label:()=>(R.date&&R.date.active&&R.date.who===id?'Start your date with ':R.people[id].met?'Talk to ':'Say hi to ')+p.first,fn:()=>approachWrap(id)});}
G.readyQ.push(()=>{for(const id in PEOPLE){if(actors[id])continue;const p=PEOPLE[id];const c=G.makeChar(p.look);c.g.visible=false;scene.add(c.g);const nm=W.label(p.first,0,2.5,0,{max:40,k:0.7,fg:'#ff8fb8'});scene.remove(nm);c.g.add(nm);nm.position.set(0,2.45,0);actors[id]={c,g:c.g,at:null,ph:Math.random()*6};
    G.hotspots.push({r:2.4,pos:()=>actors[id].g.visible?[actors[id].g.position.x,actors[id].g.position.z]:[1e6,1e6],label:()=>(R.date&&R.date.active&&R.date.who===id?'Start your date with ':R.people[id].met?'Talk to ':'Say hi to ')+p.first,fn:()=>approachWrap(id)});}
  G.hooks.push((dt,t)=>{for(const id in actors){const a=actors[id];const dateHere=R.date&&R.date.who===id&&R.date.active;const pl=dateHere?R.date.place:where(id);if(!pl||P.inside||(R.gf&&R.gf!==id&&false)){a.g.visible=false;a.at=null;continue;}
      a.g.visible=true;if(a.at!==pl){a.at=pl;const q=PL[pl];const sp=freeSpot(q.x+(id.length%3)-1,q.z+3);a.g.position.set(sp[0],0,sp[1]);}
      const dx=P.pos.x-a.g.position.x,dz=P.pos.z-a.g.position.z,d=Math.hypot(dx,dz);a.ph+=dt;if(d<6)a.g.rotation.y=Math.atan2(dx,dz);else a.g.rotation.y=Math.sin(a.ph*0.3)*1.2;
      if(S.stinky&&d<10){a.c.rArm.rotation.x=-2.6;}else a.c.rArm.rotation.x=d<4?-0.6:0;}});});

/* ---------- conversation ---------- */
const LINES={
 genuine:{maya:['"What are you building right now? You look like you\'re mid-bug."','"Tabs or spaces? I need to know who I\'m dealing with."'],sofia:['"You run that food column, right? What\'s the most overrated thing in the Village?"','"What story are you chasing this week?"'],leila:['"How\'s recruiting going? Lev fin or private credit?"','"What\'s the trade you\'d put on right now if you could?"'],ava:['"What are you listening to? You\'ve got the headphones-on-but-thinking face."','"Which band are you playing with this week?"']},
 funny:['"I\'ve been in the Dulce line so long I think I\'m technically a regular now."','"Traveler has more followers than me and honestly he deserves it."','"I tried to climb Doheny. Campus security has questions."','"Quick poll: is Tommy Trojan\'s sword real? I\'m doing research."'],
 compliment:{maya:['"Your laptop has the best sticker collection I\'ve seen on campus."'],sofia:['"Your last column was genuinely funny. The EVK review?"'],leila:['"You explained the market better in ten seconds than my professor did all week."'],ava:['"I heard you play at the Thornton recital. You were really good."']},
 cringe:['"Are you a 10Y Treasury? Because I\'d hold you to maturity."','"You\'d be cute if you smiled more."','"Rate my jawline. I\'ve been mewing."','"I\'m kind of a big deal on the Row."','"Is your dad a baker? Because you\'re a cutie pie. …Wait."']};
const REPLY={
 good:{maya:['She laughs. "Spaces. Obviously. Okay, you pass."','"Mid-bug is accurate. It\'s a race condition. Want to watch me suffer?"'],sofia:['"Overrated? Don\'t make me say it on the record." She grins.','"Off the record? A story about the Dulce line. You might be a source."'],leila:['"Private credit, but don\'t tell my lev fin interviews." She smiles.','"Long duration. Rates have to come down eventually. Probably."'],ava:['"Okay, you get it." She pulls one earbud out.','"Two shows this weekend. You should come. Maybe."']},
 meh:['She smiles politely. "Ha. Yeah."','"Mm. Okay."','She checks her phone, then looks back. "Sorry. What?"'],
 bad:['She stares at you for a long second. "…No."','"Wow. Okay. I have to go."','She turns to her friend. "Did you hear that?"']};
const FAV={maya:{genuine:1.1,funny:1,compliment:0.8},sofia:{genuine:1,funny:1.2,compliment:0.9},leila:{genuine:1.2,funny:0.8,compliment:0.9},ava:{genuine:1,funny:1.1,compliment:1.1}};
function odds(id,kind){const st=R.people[id];const base={genuine:0.55,funny:0.5,compliment:0.45,cringe:0.04}[kind];let o=base*((FAV[id]||{})[kind]||1)+rizz()/220+(looks()-50)/250+st.aff/400;
  if(S.buzz>3)o-=0.15;if(S.hangover)o-=0.05;if(S.stinky)o=-1;if(R.gf&&R.gf!==id)o-=0.25;return clamp(o,0,0.95);}
function approach(id){const p=PEOPLE[id],st=R.people[id];
  if(S.stinky){dlg(p.name,'',`<div class="who"><div class="av">${p.first[0]}</div><q>Oh my god. Is that… you? I'm going to need you to stand downwind.</q></div>`,[{t:'Retreat with dignity',alt:true}]);st.aff=Math.max(-20,st.aff-5);return;}
  if(st.cool>S.gt){dlg(p.name,'',`<div class="who"><div class="av">${p.first[0]}</div><q>${esc(st.no>=2?"I said no. Please let it go.":"I'm kind of busy right now.")}</q></div>`,[{t:'Respect it and walk away',alt:true,fn:()=>{if(st.no>=2)R.rizz+=0.5;}}]);return;}
  if(!st.met){st.met=true;toast('You met '+p.name+'. '+p.year+', '+p.major+'.');}
  talk(id,0,0);}
function talk(id,round,score){const p=PEOPLE[id],st=R.people[id];
  const opts=[['genuine',pick(LINES.genuine[id]||GEN_G)],['funny',pick(LINES.funny)],['compliment',pick(LINES.compliment[id]||GEN_C)],['cringe',pick(LINES.cringe)]].sort(()=>Math.random()-0.5);
  const head=round===0?(st.aff>40?'"Hey you!"':st.aff>10?'"Oh, hi again."':'She glances up.'):'';
  dlg(p.name,p.year+' · '+p.major+' · '+heart(st.aff),`<div class="who"><div class="av">${p.first[0]}</div><q>${esc(head||'…')}</q></div><p class="note">${esc(p.bio)} Rizz ${rizz()} · Looks ${looks()}</p>`,
   opts.map(([k,line])=>({t:line,fn:()=>{const o=odds(id,k);const r=Math.random();let res,d;if(k==='cringe'){res='bad';d=-8;R.rizz=Math.max(0,R.rizz-1);}else if(r<o){res='good';d=6+Math.round(rizz()/20);R.rizz=Math.min(90,R.rizz+1.2);}else if(r<o+0.3){res='meh';d=1;}else{res='bad';d=-4;}
     st.aff=clamp(st.aff+d,-30,100);score+=d;const line=res==='good'?pick(REPLY.good[id]||GEN_R):pick(REPLY[res]);G.advance(3);
     if(res==='bad'&&k==='cringe')st.cool=S.gt+120;
     after(id,round,score,line,res);return'keep';}})).concat([{t:'Pick a fight (bad idea)',alt:true,fn:()=>{st.aff=Math.max(-30,st.aff-35);if(R.gf===id){R.gf=null;toast('You picked a fight with your girlfriend. You are now single.','big');}G.fightAnyone(p.first,{shirt:(p.look.shirtC||'#990000'),skin:'#f1d1b5'},{onEnd:w=>toast(p.first+' blocks your number. Correctly.')});return'keep';}},{t:'Wrap it up',alt:true,fn:()=>{st.lastTalk=day();}}]));}
function after(id,round,score,line,res){const p=PEOPLE[id],st=R.people[id];const opts=[];
  if(res!=='bad'&&round<2)opts.push({t:'Keep the conversation going',fn:()=>{talk(id,round+1,score);return'keep';}});
  if(!st.num&&res!=='bad')opts.push({t:'Ask for her number',fn:()=>{askNumber(id);return'keep';}});
  if(st.num&&st.aff>=50)opts.push({t:'Ask her out',fn:()=>{askOut(id);return'keep';}});
  opts.push({t:res==='bad'?'Walk away':'"Good talking to you."',alt:true,fn:()=>{st.lastTalk=day();if(res==='bad')st.cool=S.gt+60;}});
  dlg(p.name,heart(st.aff),`<div class="who"><div class="av">${p.first[0]}</div><q>${esc(line)}</q></div>`,opts);}
function heart(a){return a>=80?'♥♥♥♥':a>=50?'♥♥♥':a>=25?'♥♥':a>=8?'♥':'—';}
function askNumber(id){const p=PEOPLE[id],st=R.people[id];const ok=st.aff>=22&&Math.random()<0.55+rizz()/200+(looks()-50)/200;
  if(ok){st.num=true;R.rizz+=2;toast(p.first+' put her number in your phone and followed you: '+p.handle,'big');G.addSpirit(2);setTimeout(()=>dmIn(id,pick(['hey it\'s '+p.first.toLowerCase()+' :)','hi! this is '+p.first+'. you were funny','followed u back. dont make it weird'])),12000);
    dlg(p.name,heart(st.aff),`<div class="who"><div class="av">${p.first[0]}</div><q>Sure. Don't be weird about it.</q></div>`,[{t:'Smooth.',gold:true}]);}
  else{st.no++;st.cool=S.gt+(st.no>=2?1440:180);dlg(p.name,heart(st.aff),`<div class="who"><div class="av">${p.first[0]}</div><q>${esc(st.aff<22?"I don't really know you yet. Maybe another time.":"Hmm, not today. I'm flattered though.")}</q></div><p class="note">A "no" is a no. Give it time and keep it friendly. Pushing tanks your rizz.</p>`,[{t:'"Totally fair. See you around."',fn:()=>{st.aff+=2;R.rizz+=0.5;}},{t:'"Come on, just give it to me."',alt:true,fn:()=>{st.aff-=15;R.rizz=Math.max(0,R.rizz-3);toast('That did not help. At all.');}}]);}}

/* ---------- DMs ---------- */
const DM_REPLIES={
 open:['"what are you up to rn"','"thinking about dulce. you?"','"ok rate my day 1–10: lecture, gym, existential crisis"','"saw a dog on trousdale and thought you should know"'],
 good:['lol stop','ok that was actually funny','wait tell me more','haha yes','you\'re ridiculous','ok you\'re growing on me'],
 meh:['haha','lol','true','nice','mhm'],bad:['…ok','that\'s a lot','are you okay','👀']};
function dmIn(id,text){const t=R.dms[id]=R.dms[id]||[];t.push({me:false,t:text,at:S.gt});if(t.length>40)t.shift();R.unread=(R.unread||0)+1;toast('New DM from '+PEOPLE[id].handle);G.sfx('ding');}
function dmOut(id,text,kind){const st=R.people[id];const t=R.dms[id]=R.dms[id]||[];const lastMine=t.length&&t[t.length-1].me;t.push({me:true,t:text,at:S.gt});
  if(lastMine){st.aff-=3;toast('Double text. She has noticed. She is choosing not to respond yet.');}
  const o=kind==='cringe'?0.05:odds(id,kind==='sweet'?'compliment':kind==='funny'?'funny':'genuine');const r=Math.random();const res=r<o?'good':r<o+0.35?'meh':'bad';
  R.dmQ.push({id,due:S.gt+5+Math.random()*(res==='good'?20:70)+(sitOf()===id&&Math.random()<0.4?180:0),res,txt:text});st.aff=clamp(st.aff+(res==='good'?4:res==='meh'?1:-4)+(kind==='cringe'?-6:0),-30,100);}
G.hooks.push(()=>{for(let i=R.dmQ.length-1;i>=0;i--){const q=R.dmQ[i];if(S.gt>=q.due){R.dmQ.splice(i,1);if(q.res==='seen'){toast(PEOPLE[q.id].first+' left you on read.');continue;}dmIn(q.id,replyTo(q.id,q.txt||'',q.res));}}
  // she texts first sometimes
  if(Math.random()<0.0004){const ids=Object.keys(PEOPLE).filter(i=>R.people[i].num&&R.people[i].aff>=30);if(ids.length){const id=pick(ids);dmIn(id,pick(['what are u doing tonight','did you see the game','i\'m at '+(PL[where(id)]||PL.dulce).n+' if ur around','random but i thought of you during lecture lol']));}}});
function dmApp(id){const ids=Object.keys(PEOPLE).filter(i=>R.people[i].num);R.unread=0;
  if(!id){dlg('Gram','Direct messages',ids.length?`<div class="list">${ids.map(i=>{const t=R.dms[i]||[];const l=t[t.length-1];return`<button class="li" data-dm="${i}" style="cursor:pointer;color:#fff;text-align:left"><div class="t"><b>${esc(PEOPLE[i].handle)}${R.gf===i?' ♥':''}</b><small>${esc(l?(l.me?'You: ':'')+l.t:'Say hi')}</small></div><small>${heart(R.people[i].aff)}</small></button>`;}).join('')}</div>`:'<p class="note">No DMs yet. Meet people around campus and ask for their number.</p>',[{t:'Back',alt:true,fn:()=>{G.phone();return'keep';}}]);
    $('dlgB').querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>dmApp(b.dataset.dm));return;}
  const p=PEOPLE[id],st=R.people[id],t=R.dms[id]||[];
  const msgs=t.slice(-12).map(m=>`<div style="display:flex;justify-content:${m.me?'flex-end':'flex-start'};margin:4px 0"><span style="max-width:78%;padding:7px 11px;border-radius:14px;background:${m.me?'#990000':'#2a1a1a'};border:1px solid ${m.me?'#ffcc00':'#4b2626'}">${esc(m.t)}</span></div>`).join('');
  const send=(txt,kind)=>{dmOut(id,txt,kind);dmApp(id);return'keep';};
  const opts=[{t:pick(DM_REPLIES.open),fn:()=>send(pick(DM_REPLIES.open).replace(/"/g,''),'genuine')},{t:'Send a funny campus meme',fn:()=>send('[meme: Traveler with sunglasses, caption "me after one Dulce burrito"]','funny')},{t:'"had fun talking today :)"',fn:()=>send('had fun talking today :)','sweet')},{t:'"u up?"',alt:true,fn:()=>send('u up?','cringe')}];
  if(st.aff>=50)opts.unshift({t:'Ask her out',gold:true,fn:()=>{askOut(id);return'keep';}});
  if(sitOf()===id)opts.unshift({t:'"So… what are we?"',gold:true,fn:()=>{dtr(id);return'keep';}});
  if(st.dates>=2&&st.aff>=80&&R.gf!==id)opts.unshift({t:'Ask her to be your girlfriend',gold:true,fn:()=>{askGf(id);return'keep';}});
  opts.push({t:'Back',alt:true,fn:()=>{dmApp();return'keep';}});
  dlg(p.handle,p.name+' · '+heart(st.aff)+(R.gf===id?' · your girlfriend':sitOf()===id?' · situationship':''),`<div style="max-height:300px;overflow:auto" id="dmScroll">${msgs||'<p class="note">No messages yet.</p>'}</div>
    <div style="display:flex;gap:6px;margin:10px 0"><input id="dmTxt" type="text" maxlength="200" autocomplete="off" placeholder="Type a message…" style="flex:1;padding:10px;font:600 15px Inter;border-radius:18px;border:2px solid #ffcc00;background:#1a0a0a;color:#fff"><button class="btn gold" id="dmSend">Send</button></div><p class="note">She reacts to what you actually say. Ask about her stuff, be funny, make plans. Don't be weird.</p>`,opts);
  const box=$('dmScroll');if(box)box.scrollTop=1e6;const inp=$('dmTxt');const go=()=>{const v=(inp.value||'').trim();if(!v)return;const k=classify(id,v);if(k==='dtr'){dtr(id);return;}if(k==='plan'&&st.aff>=50){dmOut(id,v,'genuine');askOut(id);return;}dmOut(id,v,k);dmApp(id);};
  $('dmSend').onclick=go;inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')go();});setTimeout(()=>inp.focus(),40);}
const TOPIC={maya:/code|bug|hack|computer|cs|viterbi|tabs|spaces|python|java|app|startup|coffee|ministry/i,sofia:/food|dulce|burrito|story|column|write|news|game|football|coliseum|annenberg/i,leila:/market|bond|stock|rates|fed|credit|lev|finance|marshall|gym|lift|lyon|deal/i,ava:/music|band|bass|song|show|gig|vinyl|thornton|concert|jazz|playlist/i};
const CRINGE=/u up|send pics|nudes|rate (my|me)|jawline|mew|daddy|my wife|sexy|hot girl|wyd 🥵|alpha|sigma male|looksmax/i;
function classify(id,v){const t=v.toLowerCase();if(CRINGE.test(t))return'cringe';if(/what are we|define the relationship|\bdtr\b|are we (a thing|dating|exclusive)/i.test(t))return'dtr';
  if(/(coffee|dulce|dinner|drinks|date|hang|tonight|this weekend|tomorrow|wanna go|want to go|get food)/i.test(t))return'plan';
  if((TOPIC[id]||/zzzz/).test(t)||/\?$/.test(t))return'genuine';if(/(lol|lmao|haha|😂|💀|joke|traveler|tommy|fight on|bruin)/i.test(t))return'funny';if(/(cute|pretty|beautiful|miss you|thinking about you|had fun|:\)|♥|❤)/i.test(t))return'sweet';return t.length>140?'meh':'genuine';}
function replyTo(id,txt,res){const t=(txt||'').toLowerCase();const p=PEOPLE[id];
  if(res==='bad')return pick(['…ok','that\'s a lot','are you okay','why would you say that','👀','i\'m gonna pretend i didn\'t see that']);
  if(t.length>140)return pick(['that\'s a paragraph','ok i read all of that. respect','tl;dr? jk. kind of']);
  if(TOPIC[id]&&TOPIC[id].test(t)){const R2={maya:['ok you actually get it. it was a race condition btw','tabs. obviously. we can still be friends','come to the hackathon this weekend, i need a team member who can hold a conversation'],sofia:['ok off the record? yes. on the record? also yes','i\'m putting that in my column (anonymously)','dulce at 9? i\'ll rate your order'],leila:['long duration, short attention span. that\'s my thesis','ok you\'re the first person to text me about credit spreads and mean it','lyon at 6am. if you\'re serious'],ava:['wait you know that band??','i\'m playing friday. come. sit in the front. don\'t clap on 1 and 3','ok your music taste is a green flag']};return pick(R2[id]);}
  if(/dulce|burrito/.test(t))return pick(['omg dulce. yes','the dulce line is a lifestyle','are you buying']);
  if(/rock'?s|rock and reilly|reilly/.test(t))return pick(['is auggie there','rock\'s on a tuesday? bold','only if you keep auggie away from me']);
  if(/traveler|tommy|fight on|bruin|ucla/.test(t))return pick(['FIGHT ON','beat the bruins obviously','traveler is my favorite person on campus']);
  if(/\?$/.test(t))return res==='good'?pick(['good question actually','hmm. i\'ll tell you in person','yes. wait what was the question. yes']):pick(['idk','maybe','lol']);
  return res==='good'?pick(DM_REPLIES.good):pick(DM_REPLIES.meh);}
function sitOf(){if(R.gf)return null;let best=null,ba=0;for(const id in R.people){const st=R.people[id];if(st.dates>=1&&st.aff>=55&&st.aff>ba){ba=st.aff;best=id;}}return best;}
G.sitOf=sitOf;
function dtr(id){const p=PEOPLE[id],st=R.people[id];
  if(st.dates>=2&&st.aff>=75){askGf(id);dmIn(id,'i was literally waiting for you to ask');return;}
  if(st.aff>=55){st.aff+=2;dlg(p.handle,'Situationship',`<div class="who"><div class="av">${p.first[0]}</div><q>${esc(pick(["i like what we have. can we just… not label it yet?","we're two people who hang out and text every day and sometimes get dinner. that's all. for now.","ask me again after another date :)"]))}</q></div><p class="note">Still a situationship. Another good date and some more texting, then ask again.</p>`,[{t:'"Cool. Cool cool cool."',alt:true,fn:()=>{dmApp(id);return'keep';}}]);return;}
  st.aff-=10;dlg(p.handle,'',`<div class="who"><div class="av">${p.first[0]}</div><q>oh. i think we're friends? sorry if i gave you the wrong idea</q></div>`,[{t:'"Totally. Friends."',alt:true,fn:()=>{dmApp(id);return'keep';}}]);}
// situationship behaviour: late-night ironic texts, sometimes left on read
G.hooks.push(()=>{const id=sitOf();if(!id)return;const h=G.hour();if((h>=23||h<2)&&Math.random()<0.0006){dmIn(id,pick(['u up? (ironically)','what are you doing rn','random but i\'m bored','come to tommy trojan. no reason']));}});

/* ---------- dates & relationships ---------- */
const VENUES=[['dulce','Coffee at Dulce',14,0],['tj','Trader Joe\'s snack picnic on McCarthy Quad',18,0],['rocks','Drinks at Rock\'s',35,21],['coliseum','A game at the Coliseum',0,0],['tommy','Night walk down Trousdale',0,0]];
function askOut(id){const p=PEOPLE[id],st=R.people[id];if(st.aff<50){toast('Not quite there yet. Keep talking.');return;}
  dlg('Ask '+p.first+' out','Pick a plan',`<p>Where to? She'll meet you there in an hour.</p>`,VENUES.filter(v=>!v[3]||(S.char.age>=v[3])).map(v=>({t:v[1],pr:v[2]?'~$'+v[2]:'Free',fn:()=>{const yes=Math.random()<0.6+st.aff/200;
    if(!yes){toast('"Can\'t this time, but ask me again soon?"');st.aff+=1;return;}R.date={who:id,place:v[0],name:v[1],cost:v[2],at:S.gt+60,active:false};dmIn(id,'yes!! see you at '+PL[v[0]].n+' in an hour');G.setWaypoint&&G.setWaypoint(PL[v[0]]);}})).concat([{t:'Never mind',alt:true}]));}
G.hooks.push(()=>{const d=R.date;if(!d)return;if(!d.active&&S.gt>=d.at){d.active=true;toast(PEOPLE[d.who].first+' is at '+PL[d.place].n+'.');}
  if(d.active&&S.gt>d.at+120){toast(PEOPLE[d.who].first+' waited and left. Ouch.');R.people[d.who].aff-=20;dmIn(d.who,'i waited 2 hours. cool.');R.date=null;}});
const prevApproach=approach;
function approachWrap(id){const d=R.date;if(d&&d.active&&d.who===id){runDate(id);return;}prevApproach(id);}
function runDate(id){const p=PEOPLE[id],st=R.people[id],d=R.date;if(d.cost&&!G.pay(d.cost,d.name))return;let score=0;
  const beats=[["How was your week, actually?",[['Tell a real story about your week',8],['Talk about yourself for ten straight minutes',-6],['Ask about hers first, then share',10]]],
   ["Okay, important question.",[['Answer honestly and ask one back',9],['Make it a bit, keep it light',6],['Check your phone mid-answer',-10]]],
   ["This was fun.",[['"Same. Can I walk you back?"',10],['"We should do this again."',7],['"So… your place or—"',-12]]]];
  const go=i=>{if(i>=beats.length){G.advance(90);st.dates++;st.aff=clamp(st.aff+score/2,-30,100);R.date=null;G.addSpirit(3);R.rizz+=2;
      dlg('Date with '+p.first,heart(st.aff),`<p>${score>20?'That went really well. She texts you before you\'re even home.':score>0?'Nice night. Solid.':'Awkward. She was polite about it.'}</p>`,[{t:'Done',gold:true,fn:()=>{if(score>0)setTimeout(()=>dmIn(id,pick(['i had fun tonight','ok that was really nice','text me when ur home'])),8000);}}]);return;}
    const b=beats[i];dlg('Date with '+p.first,d.name,`<div class="who"><div class="av">${p.first[0]}</div><q>${esc(b[0])}</q></div>`,b[1].map(o=>({t:o[0],fn:()=>{score+=o[1]+(o[1]>0?Math.round(rizz()/25):0);go(i+1);return'keep';}})));};
  go(0);}
function askGf(id){const p=PEOPLE[id],st=R.people[id];const ok=st.dates>=2&&st.aff>=80;
  if(!ok){toast('Not yet.');return;}
  if(R.gf&&R.gf!==id){toast('You\'re already with '+PEOPLE[R.gf].first+'. Maybe sort that out first.');return;}
  R.gf=id;R.lastGfText=S.gt;st.aff=100;G.addSpirit(10);G.sfx('fanfare');toast('You\'re dating '+p.name+'. Official. Fight On.','big');dmIn(id,'ok it\'s official ♥');
  if(!G.missions.find(m=>m[0]==='gf'))G.missions.push(['gf','Shoot your shot','Get a girlfriend.',null,0,20]);G.complete('gf');}
// relationship upkeep: keep in touch, don't cheat
G.hooks.push(()=>{if(!R.gf)return;const id=R.gf,st=R.people[id];const t=R.dms[id]||[];const lastMine=[...t].reverse().find(m=>m.me);const quiet=S.gt-(lastMine?lastMine.at:R.lastGfText);
  if(quiet>1440*2&&!R.warned){R.warned=1;dmIn(id,'hey… you\'ve been quiet. everything ok?');st.aff-=10;}
  if(quiet<1440)R.warned=0;
  if(st.aff<35){dmIn(id,'i think we should talk. i don\'t think this is working.');toast('You and '+PEOPLE[id].first+' broke up.','big');R.gf=null;st.aff=20;st.dates=0;}
  for(const o in R.people){if(o===id)continue;const p=R.people[o];if(p.dates>(p.seenDates||0)){p.seenDates=p.dates;if(Math.random()<0.6){toast(PEOPLE[id].first+' found out about your date with '+PEOPLE[o].first+'.','big');dmIn(id,'so. '+PEOPLE[o].first+'? wow.');st.aff-=50;}}}});

const GEN_G=['"What are you studying? You look like you\'re mid-something."','"Okay, what\'s your favorite spot on campus? Wrong answers only."','"How\'s your week actually going?"'];
const GEN_C=['"I like your style. Genuinely."','"You have a really good laugh."'];
const GEN_R=['They laugh. "Okay, you\'re funny."','"Ha. Okay. I like that."','They actually stop walking. "Tell me more."'];
G.rom={PEOPLE,R,approach:id=>approachWrap(id),addPerson:(id,d)=>{if(PEOPLE[id])return id;PEOPLE[id]={name:d.name,first:d.first,handle:'@'+d.first.toLowerCase()+'.'+(id.length*7%97),year:d.year,major:d.major,likes:[],look:d.look||{},spots:[],bio:d.bio||('A '+d.year+' studying '+d.major+'. You met on Trousdale.')};R.people[id]=Object.assign({aff:0,met:false,num:false,dates:0,no:0,lastTalk:-1,cool:0},R.people[id]||{});mkActor(id);return id;}};
/* ---------- looksmaxxing ---------- */
function looksApp(){const d=day();const cutAge=R.cut?d-R.cut:null;
  dlg('Glow-up','Looks '+looks()+' · Rizz '+rizz(),`<div class="list">
    <div class="li"><div class="t"><b>Haircut</b><small>${cutAge==null?'Overdue. Very overdue.':cutAge===0?'Fresh today.':cutAge+' days old'}</small></div></div>
    <div class="li"><div class="t"><b>Skincare</b><small>${R.kit?'Streak: '+R.skin+(R.skinDay===d?' · done today':''):'No routine yet'}</small></div></div>
    <div class="li"><div class="t"><b>Fit</b><small>${['Whatever was on the floor','Clean basics','Fit-check approved','Head-turner'][R.fit]}</small></div></div>
    <div class="li"><div class="t"><b>Gym</b><small>${R.gym} recent sessions at the Lyon Center</small></div></div>
    <div class="li"><div class="t"><b>Hygiene</b><small>${S.stinky?'CRITICAL. Shower immediately.':'Good'}</small></div></div></div>
    <p class="note">Rizz grows from real conversations that go well. Cringe lines and pushing after a "no" cost you.</p>`,[
    {t:'Book a fade at the barbershop (45 min)',pr:'$35',fn:()=>{if(G.pay(35,'haircut')){G.advance(45);R.cut=day();toast('Fresh fade. You catch yourself in every window on Trousdale.');}}},
    {t:R.kit?'Do your skincare routine':'Buy a skincare kit',pr:R.kit?'Free':'$28',dis:R.kit&&R.skinDay===d,fn:()=>{if(!R.kit){if(!G.pay(28,'skincare kit'))return;R.kit=true;}R.skinDay=d;R.skin=Math.min(10,R.skin+2);G.advance(10);toast('Cleanser, moisturizer, SPF. Glowing.');}},
    {t:'Order a new fit',fn:()=>{dlg('Order a fit','Delivered to your room',`<p>Upgrades your look. Your character's top changes too.</p>`,[[1,'Clean basics',45],[2,'Fit-check approved',110],[3,'Head-turner',240]].map(([tier,n,c])=>({t:n,pr:'$'+c,dis:R.fit>=tier,fn:()=>{if(!G.pay(c,n))return;R.fit=tier;S.char.shirt=[2,3,0][tier-1];G.rebuildPlayer();G.save();toast(n+'. People are looking. In a good way.');}})).concat([{t:'Back',alt:true,fn:()=>{looksApp();return'keep';}}]));return'keep';}},
    {t:'Mew in the mirror (10 min)',alt:true,fn:()=>{G.advance(10);toast('Looks +0. Your jaw is tired. Your roommate saw.');}},
    {t:'Back',alt:true,fn:()=>{G.phone();return'keep';}}]);}

/* ---------- phone integration ---------- */
G.extraApps=[['gram','Gram (DMs)'],['glow','Glow-up'],['dating','Dating']];
G.appHandlers={gram:()=>dmApp(),glow:()=>looksApp(),dating:()=>{const rows=Object.keys(PEOPLE).map(id=>{const p=PEOPLE[id],st=R.people[id];const w=where(id);return`<div class="li"><div class="t"><b>${st.met?esc(p.name):'???'}${R.gf===id?' · ♥ girlfriend':''}</b><small>${st.met?esc(p.year+', '+p.major)+' · '+heart(st.aff)+(st.num?' · '+esc(p.handle):''):'You haven\'t met her yet.'}</small><small>${st.met&&w?'Usually around '+esc(PL[w].n)+' right now':''}</small></div>${st.met&&w?`<button class="btn alt" data-go="${w}">Go</button>`:''}</div>`;}).join('');
  dlg('Dating','Rizz '+rizz()+' · Looks '+looks(),`${R.gf?'<p>In a relationship with <b>'+esc(PEOPLE[R.gf].name)+'</b>. Keep texting her, and don\'t go on dates with anyone else.</p>':sitOf()?'<p>In a <b>situationship</b> with <b>'+esc(PEOPLE[sitOf()].name)+'</b>. Mixed signals, late-night texts. Ask "what are we?" in DMs when you\'re ready.</p>':'<p>Single. Meet people around campus, talk, ask for numbers, DM (type anything), then ask them out.</p>'}<div class="list">${rows}</div>${R.date?'<p class="note">Date planned: '+esc(R.date.name)+' with '+esc(PEOPLE[R.date.who].first)+' at '+esc(G.fmtTime(R.date.at))+'.</p>':''}`,[{t:'Back',alt:true,fn:()=>{G.phone();return'keep';}}]);
  $('dlgB').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{G.closeDlg();G.setWaypoint(PL[b.dataset.go]);});}};
// home: skincare + shower shortcut
const prevAct=G.placeAct;G.placeAct=p=>{if(p.id==='home'&&!S.stinky&&R.kit&&R.skinDay!==day()){prevAct(p);const box=$('dlgB').querySelector('.opts');if(box){const b=document.createElement('button');b.className='btn';b.innerHTML='<span>Skincare routine (10 min)</span>';b.onclick=()=>{R.skinDay=day();R.skin=Math.min(10,R.skin+2);G.advance(10);G.closeDlg();toast('Skincare done. Glowing.');};box.insertBefore(b,box.firstChild);}return;}prevAct(p);};
}
