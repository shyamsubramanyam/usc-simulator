{
'use strict';
/* ALEX GARCIA: lives at Palms. Always in a rush. Never answers texts. Wants to know how his jeans look.
   Like him enough and he starts asking you for real fashion advice. */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL;const pick=a=>a[Math.floor(Math.random()*a.length)];
const day=()=>Math.floor(S.gt/1440);
const AX=S.alex=Object.assign({aff:0,texts:[],asked:-1,advice:0,outfit:null,lastJeansDay:-1,lastJeansAnswer:null},S.alex||{});
const JEANS=[['light-wash straight leg','#7da2c9'],['dark raw denim','#1f2d4d'],['black skinny jeans','#1c1c1e'],['baggy carpenter jeans','#5b7da6'],['bootcut (bold)','#4a6a96'],['ripped mom jeans','#8fb1d6']];
const TOPS=['#f2f2f2','#990000','#1d1d1f','#9b9b9b','#ffcc00','#6b8e5a'];
const todayJeans=()=>AX.outfit&&AX.outfit.day===day()?JEANS[AX.outfit.j]:JEANS[(day()*7)%JEANS.length];
const RUSH=["Can't talk, can't talk, I'm late, I'm so late—","Walk with me, I've got like ninety seconds.","Hey! Bye! Wait—","I'm double-booked. Triple-booked. Don't ask.","Running to a thing. Then another thing. Then I'm late for a third thing."];
let alexIn=null,alexOut=null;
function build(o){const c=G.makeChar(Object.assign({skin:2,hair:0,hs:0,build:1,hat:0},o));return c;}
function dress(c){const j=todayJeans();c.lLeg.children[0].material.color.set(j[1]);c.rLeg.children[0].material.color.set(j[1]);const top=AX.outfit&&AX.outfit.day===day()?TOPS[AX.outfit.t]:TOPS[day()%TOPS.length];c.torso.material.color.set(top);}
G.readyQ.push(()=>{
  // indoor Alex in Palms (evenings, nights, early mornings)
  const r=G.rooms.palms;alexIn=r.npc({skin:2,hair:0,hs:0,shirtC:'#f2f2f2',pantsC:'#7da2c9',hat:0,build:1},2.5,0.5,Math.PI,'stand');
  const nm=W.label('Alex Garcia',0,2.6,0,{max:30,k:0.75,fg:'#7dc9ff'});scene.remove(nm);alexIn.g.add(nm);nm.position.set(0,2.5,0);W.labels[W.labels.length-1].room='palms';
  G.hotspots.push({room:'palms',r:2,pos:()=>alexIn.g.visible?[r.ox+alexIn.g.position.x,alexIn.g.position.z]:[1e6,1e6],label:()=>'Talk to Alex Garcia',fn:()=>talk('in')});
  // outdoor Alex: speed-walking between Palms and campus during the day
  alexOut=build({shirtC:'#f2f2f2',pantsC:'#7da2c9'});scene.add(alexOut.g);const nm2=W.label('Alex Garcia',0,2.6,0,{max:60,k:0.75,fg:'#7dc9ff'});scene.remove(nm2);alexOut.g.add(nm2);nm2.position.set(0,2.5,0);
  const route=[[PL.palms.x+1,PL.palms.z-6],[PL.palms.x+40,PL.palms.z+20],[PL.row.x-60,PL.row.z+40],[PL.tcc.x+10,PL.tcc.z-20],[PL.jff.x,PL.jff.z-30]].map(q=>q);let wi=0,dirn=1,pause=0,last=-1;
  G.hotspots.push({r:2.8,pos:()=>alexOut.g.visible?[alexOut.g.position.x,alexOut.g.position.z]:[1e6,1e6],label:()=>'Catch Alex Garcia',fn:()=>talk('out')});
  G.hooks.push((dt,t)=>{const h=G.hour();const out=h>=8&&h<19;alexOut.g.visible=out&&!P.inside;alexIn.g.visible=!out;if(day()!==last){last=day();dress(alexOut);dress(alexIn.c);}
    alexIn.c.lArm.rotation.x=-0.9+Math.sin(t*1.5)*0.1;alexIn.c.head.rotation.x=0.35;// staring at his phone
    if(!alexOut.g.visible)return;const a=alexOut.g;const d=Math.hypot(P.pos.x-a.position.x,P.pos.z-a.position.z);
    if(d<2.6){a.rotation.y=Math.atan2(P.pos.x-a.position.x,P.pos.z-a.position.z);G.animChar(alexOut,t*10,0.15);return;}
    if(pause>0){pause-=dt;return;}const w=route[wi];const dx=w[0]-a.position.x,dz=w[1]-a.position.z,L=Math.hypot(dx,dz);
    if(L>300){a.position.set(route[0][0],0,route[0][1]);wi=1;return;}
    if(L<1){wi+=dirn;if(wi>=route.length||wi<0){dirn*=-1;wi+=dirn*2;pause=2;}return;}
    const sp=3.4;a.position.x+=dx/L*sp*dt;a.position.z+=dz/L*sp*dt;a.rotation.y=Math.atan2(dx,dz);G.animChar(alexOut,t*11,0.9);alexOut.rArm.rotation.x=-1.4;});
  alexOut.g.position.set(route[0][0],0,route[0][1]);
});
function heart(){return AX.aff>=12?'best friend energy':AX.aff>=6?'likes you':AX.aff>=2?'friendly':'acquaintance';}
function talk(where){const j=todayJeans();const rush=where==='out'?pick(RUSH):pick(["Oh hey. One sec. Sorry. Okay. Hi.","*doesn't look up from phone* Yo.","Hey, did the door stick for you too? Kick it."]);
  if(S.stinky){dlg('Alex Garcia','in a rush',`<div class="who"><div class="av">AG</div><q>Bro I would stop but I physically cannot be near you right now. Shower. Love you. Bye.</q></div>`,[{t:'Fair',alt:true}]);return;}
  if(AX.aff>=6&&AX.asked!==day()){AX.asked=day();advice();return;}
  dlg('Alex Garcia','Palms · '+heart(),`<div class="who"><div class="av">AG</div><q>${esc(rush)} Real quick: how do these jeans look? They're the ${esc(j[0])}.</q></div>`,[
    {t:'"They fit great. You\'re good."',fn:()=>answer('hype',j)},
    {t:'"Honestly? A little too tight."',fn:()=>answer('honest',j)},
    {t:'"Weren\'t those the same ones from yesterday?"',fn:()=>answer('same',j)},
    {t:'"Bold choice."',fn:()=>answer('bold',j)},
    {t:'Fight Alex',fn:()=>{G.fightAnyone('Alex Garcia',{shirt:'#f2f2f2',skin:'#c68c5e',pants:todayJeans()[1]},{quips:['NOT THE JEANS!','I\'M LATE FOR THIS!','WATCH THE DENIM!'],onEnd:w=>{AX.aff+=w?-2:1;toast(w?'Alex: "You ripped my jeans. These were the good ones."':'Alex wins, checks his jeans, and speed-walks off. Still late.');}});return'keep';}},
    {t:'"Why don\'t you ever answer my texts?"',fn:()=>{dlg('Alex Garcia','',`<div class="who"><div class="av">AG</div><q>${esc(pick(["I saw them! I was going to answer. Then I was in a rush. I'm always in a rush. You know this.","My phone's at 3%. It's always at 3%. It's a lifestyle.","I reply in my head. Does that count? It counts.","I left you on read as a form of respect. Trust."]))}</q></div>`,[{t:'"Sure, Alex."',alt:true}]);}}]);}
function answer(k,j){const same=AX.lastJeansAnswer&&AX.lastJeansDay===day()-1&&todayJeans()[0]===JEANS[(Math.max(0,day()-1)*7)%JEANS.length][0];let line,d;
  if(k==='hype'){line=pick(["That's what I needed to hear. Okay. Okay! I'm late. Bye.","Thank you. Somebody gets it.","You're right. I look incredible. I have to go."]);d=1;}
  else if(k==='honest'){if(AX.aff>=3){line="…You're right. You're always right. I'll size up. Thank you for being real with me.";d=2;}else{line="Wow. Okay. Didn't ask. (I did ask.) I'm late anyway.";d=-1;}}
  else if(k==='same'){line=same?"…They're my lucky jeans. Don't tell anyone.":"They're DIFFERENT jeans. Same vibe. Different jeans. Please notice the difference.";d=same?1:0;}
  else{line=pick(["Bold is the point. Bold is the brand.","'Bold' is what people say when they mean bad. I'm hearing you."]);d=0;}
  AX.aff+=d;AX.lastJeansDay=day();AX.lastJeansAnswer=k;G.addSpirit(0.5);
  dlg('Alex Garcia','Palms · '+heart(),`<div class="who"><div class="av">AG</div><q>${esc(line)}</q></div>`,[{t:'Watch him speed-walk away',alt:true}]);}
const OCC=[['Rock\'s tonight','Something for a bar that\'s loud and sticky'],['A date at Dulce','Coffee date, first impression'],['Game day at the Coliseum','Six hours outside, school colors mandatory'],['A recruiting coffee chat','Business casual, but not a costume'],['A party on the Row','Sigma Chi, 10pm, it\'ll be hot inside']];
const FITS={0:[['Black tee, dark raw denim, clean white sneakers',3,{j:1,t:2}],['Cardinal tee, baggy carpenter jeans',2,{j:3,t:1}],['Full denim on denim',-1,{j:4,t:3}]],1:[['White tee, light-wash straight leg, a jacket',3,{j:0,t:0}],['Black skinny jeans, black tee, black everything',1,{j:2,t:2}],['Ripped jeans and a gym tank',-1,{j:5,t:3}]],
  2:[['Cardinal tee, light-wash, gold cap',3,{j:0,t:1}],['Gold tee, black jeans',2,{j:2,t:4}],['Anything blue. (It\'s USC.)',-2,{j:4,t:5}]],3:[['Grey sweater, dark denim, loafers',3,{j:1,t:3}],['White tee, light-wash, sneakers',1,{j:0,t:0}],['A full suit to a coffee chat',-1,{j:2,t:2}]],4:[['Black tee, dark denim, nothing you\'d cry about ruining',3,{j:1,t:2}],['White tee, light-wash',1,{j:0,t:0}],['A wool sweater',-2,{j:4,t:3}]]};
function advice(){const o=Math.floor(Math.random()*OCC.length);const oc=OCC[o];
  dlg('Alex Garcia','Asking for fashion advice',`<div class="who"><div class="av">AG</div><q>Okay, you have taste. I need help. ${esc(oc[0])}. ${esc(oc[1])}. What do I wear? Quick, I'm late.</q></div>`,FITS[o].map(f=>({t:f[0],fn:()=>{AX.aff+=f[1]>=2?2:f[1]>=0?1:-1;AX.advice++;AX.outfit=Object.assign({day:day()},f[2]);if(alexOut)dress(alexOut);if(alexIn)dress(alexIn.c);G.addSpirit(f[1]>0?2:0);
    toast(f[1]>=3?'Alex looks genuinely great. He tells everyone it was his idea.':f[1]>=1?'Alex: "Solid. Not iconic. Solid."':'Alex wore it. Alex regrets it. Alex blames you, lovingly.');
    if(f[1]>=3)setTimeout(()=>G.text&&G.text('Housemate (Palms)','did u dress alex today?? he looks like a person'),15000);}})));}
/* texting Alex: he never responds */
function textApp(){const th=AX.texts.slice(-10);const now=S.gt;
  const html=`<div style="max-height:300px;overflow:auto">${th.map(m=>`<div style="display:flex;justify-content:flex-end;margin:4px 0"><span style="max-width:78%;padding:7px 11px;border-radius:14px;background:#990000;border:1px solid #ffcc00">${esc(m.t)}</span></div><div style="text-align:right;font-size:11px;opacity:.7">${now-m.at>3?'Read '+esc(G.fmtTime(m.at+2)):'Delivered'}</div>`).join('')||'<p class="note">You have never received a text from Alex. Nobody has.</p>'}</div><p class="note">Alex Garcia · last active: always · replies: never</p>`;
  const send=t=>{AX.texts.push({t,at:S.gt});if(AX.texts.length>30)AX.texts.shift();if(AX.texts.length%6===0)setTimeout(()=>toast('Alex has read your messages. Alex is typing… Alex has stopped typing.'),3000);textApp();return'keep';};
  dlg('Alex Garcia','Messages',html,[{t:'"yo where are you"',fn:()=>send('yo where are you')},{t:'"how do the jeans look today"',fn:()=>send('how do the jeans look today')},{t:'"are you coming to rock\'s"',fn:()=>send('are you coming to rock\'s')},{t:'"ALEX"',fn:()=>send('ALEX')},{t:'Back',alt:true,fn:()=>{G.phone();return'keep';}}]);}
G.extraApps=(G.extraApps||[]).concat([['alex','Alex Garcia']]);G.appHandlers=Object.assign(G.appHandlers||{},{alex:textApp});
}
