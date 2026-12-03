{
'use strict';
/* College life: classes & GPA, hangovers, DPS / Campus Cruiser, crowd surges, umbrellas, Saturday tailgates, friendships */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,clamp}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL;
const day=()=>Math.floor(S.gt/1440),dow=()=>new Date(S.gt*60000).getUTCDay(),mod=()=>G.minOfDay();
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

/* ---------- academics ---------- */
const CLASSES=[{id:'fin',name:'Corporate Finance',days:[1,3],start:600,dur:80,place:'jff'},{id:'law',name:'Business Law',days:[2,4],start:840,dur:80,place:'popovich'},{id:'stats',name:'Business Statistics',days:[5],start:540,dur:110,place:'jff'}];
S.acad=Object.assign({att:0,miss:0,log:{}},S.acad||{});
const A=S.acad;
function gpa(){const rate=(A.att+7)/(A.att+A.miss+8);return clamp(3.05+(rate-0.75)*1.8+Math.min(S.know,40)*0.012+(S.story&&S.story.exam!=null?(S.story.exam-0.7)*0.7:0),1.8,4.0);}
G.gpa=gpa;
function current(){const d=dow(),m=mod();return CLASSES.find(c=>c.days.includes(d)&&m>=c.start-10&&m<=c.start+c.dur);}
function next(){for(let k=0;k<8;k++){const d=(dow()+k)%7;for(const c of CLASSES.slice().sort((a,b)=>a.start-b.start)){if(!c.days.includes(d))continue;if(k===0&&mod()>c.start+c.dur)continue;return{c,k};}}return null;}
let prevGt=S.gt;
G.hooks.push(()=>{const dd=day(),m=mod(),d=dow();const p0=prevGt,p1=S.gt;prevGt=p1;
  for(const c of CLASSES){if(!c.days.includes(d))continue;const key=c.id+dd;const s0=dd*1440+c.start,e0=s0+c.dur;
    if(m>=c.start-20&&m<c.start-5&&!A.log[key+'r']){A.log[key+'r']=1;G.text&&G.text('USC Calendar',c.name+' starts at '+G.fmtTime(c.start)+' in '+PL[c.place].n+'.');}
    if(p0<e0&&p1>=e0&&p1-p0<1440&&!A.log[key]){A.log[key]='miss';A.miss++;toast((p1-p0>60?'You slept through ':'You missed ')+c.name+'. That\'s going on the participation grade.');}}
  $('gpa').textContent=gpa().toFixed(2);$('bst').style.width=Math.round((P.stam??1)*100)+'%';
  const n=next(),el=$('nextcls');if(n&&!P.inside){el.style.display='';const c=n.c;el.textContent=(current()===c?'NOW: ':'Next class: ')+c.name+' · '+(n.k===0?'today':n.k===1?'tomorrow':DN[(dow()+n.k)%7])+' '+G.fmtTime(c.start)+' · '+PL[c.place].n;}else el.style.display='none';
  for(const k in A.log)if(+k.replace(/\D/g,'')<dd-8)delete A.log[k];});
const oldLecture=G.lecture;
G.lecture=p=>{const c=current();const here=c&&(c.place===p.id||(c.place==='jff'&&p.id==='jff'));
  if(here){const key=c.id+day();if(A.log[key]){toast('You already went to '+c.name+' today.');return;}
    dlg(c.name,PL[c.place].n+' · '+G.fmtTime(c.start),`<p>${esc(pickLecture(c))}</p>`,[{t:'Take a seat ('+c.dur+' min)',gold:true,fn:()=>{const late=Math.max(0,mod()-c.start);A.log[key]='att';A.att++;G.advance(Math.max(10,c.start+c.dur-mod()));S.energy=Math.max(0,S.energy-10-(S.hangover?8:0));S.know+=S.hangover?1:2;G.complete('marshall');
      toast(late>10?'You slid in '+Math.round(late)+' min late. The professor noticed.':S.hangover?'You survived lecture. Barely. Knowledge +1.':'Good class. Knowledge +2.');}},{t:'Skip it',alt:true}]);return;}
  oldLecture(p);};
function pickLecture(c){const L={fin:['Today: weighted average cost of capital. Somebody asks if WACC is a TikTok trend.','Cold call on a leveraged buyout case. The debt schedule has three tranches.'],law:['Contract formation: offer, acceptance, consideration. The professor uses a Dulce order as the example.','Agency law. Your professor tells the same story about a lawyer who fell asleep in a deposition.'],stats:['Regression day. Someone discovers R-squared and won\'t stop saying it.','Hypothesis testing. Your p-value is less than your patience.']};return L[c.id][day()%2];}
// make Popovich & JFF hotspots useful during class even from outside
const prevAct=G.placeAct;G.placeAct=p=>{const c=current();if(c&&p.id===c.place&&p.id!=='jff'){G.lecture(p);return;}prevAct(p);};
// inside Marshall, the lecture hall hotspot also routes through the schedule (it calls G.lecture already)

/* ---------- hangovers ---------- */
let lastBuzz=S.buzz,lastGt=S.gt;
G.hooks.push(()=>{const jumped=S.gt-lastGt>240;if(jumped&&lastBuzz>=3.2&&S.buzz<0.5){S.hangover=S.gt+360;setTimeout(()=>{toast('Hangover. Your head is a subwoofer.','big');},600);}
  if(S.hangover&&S.gt>S.hangover){S.hangover=0;toast('The hangover finally lifts.');}
  if(S.hangover){S.energy=Math.min(S.energy,62);}lastBuzz=S.buzz;lastGt=S.gt;});
const oldPost=G.post;G.post=(dt,t)=>{if(S.hangover&&S.buzz<1.2){const save=S.buzz;S.buzz=1.75;oldPost(dt,t);S.buzz=save;}else oldPost(dt,t);};
// water / food / coffee ease hangovers
const oldCoffee=G.coffee;G.coffee=n=>{oldCoffee(n);if(S.hangover){S.hangover-=90;toast('Coffee takes the edge off the hangover.');}};

/* ---------- DPS & Campus Cruiser ---------- */
let dpsT=0;
G.hooks.push(dt=>{const h=G.hour();const night=h>=22||h<5;if(P.inside||!night||S.buzz<4.5||S.dpsNight===day()){dpsT=0;return;}dpsT+=dt;
  if(dpsT>10){S.dpsNight=day();dpsT=0;G.sfx('err');
    dlg('USC Department of Public Safety','Yellow jacket, flashlight',`<div class="who"><div class="av">DPS</div><q>Hey, you doing okay tonight? You're walking a little sideways. Where do you live?</q></div>`,[
      {t:'"McCarthy Honors, in the Village."',fn:()=>cruiser('DPS calls you a Campus Cruiser.')},
      {t:'"I\'m good, officer. Just heading home."',fn:()=>{if(S.buzz>=5.5)return cruiser('The officer is not convinced. They call you a Campus Cruiser anyway.');toast('"Alright. Drink some water. Fight On."');S.buzz=Math.max(0,S.buzz-0.3);}},
      {t:'Run',alt:true,fn:()=>{toast('You trip over a curb on Trousdale. The officer helps you up and calls you a Campus Cruiser.');G.addSpirit(-2);cruiser('');}}]);}});
function cruiser(msg){if(msg)toast(msg);G.fade(()=>{G.advance(20);G.teleport(PL.home);S.buzz=Math.max(0,S.buzz-0.5);toast('Campus Cruiser dropped you at McCarthy Honors. Free, and nobody judged you.');});}
G.cruiser=cruiser;

/* ---------- crowd surges between classes ---------- */
G.crowdFactor=()=>{const m=mod()%60,h=G.hour(),d=dow();if(d===0||d===6)return h>=11&&h<18?0.65:0.4;if(h<7||h>21)return 0.5;return(m>=50||m<10)?1:0.6;};

/* ---------- umbrellas in the rain ---------- */
G.readyQ.push(()=>{const npcs=G.npcs||[];const N=npcs.length;if(!N)return;const ug=new THREE.ConeGeometry(0.62,0.32,10,1,true);ug.translate(0,2.12,0);
  const um=new THREE.InstancedMesh(ug,new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}),N);const UC=[0x990000,0xffcc00,0x1d1d1f,0x2b4a7a,0x6b8e5a,0xd77a9b];for(let i=0;i<N;i++)um.setColorAt(i,new THREE.Color(UC[i%UC.length]));um.frustumCulled=false;scene.add(um);
  const d=new THREE.Object3D();G.hooks.push(()=>{const wet=G.wx&&G.wx.rain>0.05&&!P.inside;um.visible=wet;if(!wet)return;const vis=G.npcVisN||0;
    for(let i=0;i<N;i++){const n=npcs[i];d.position.set(i<vis&&i%5!==0?n.x:0,i<vis&&i%5!==0?0:-50,i<vis&&i%5!==0?n.z:0);d.updateMatrix();um.setMatrixAt(i,d.matrix);}um.instanceMatrix.needsUpdate=true;});});

/* ---------- Saturday game-day tailgates ---------- */
G.readyQ.push(()=>{const col=W.lm&&W.lm.colCenter;if(!col)return;const spots=[];for(let a=0;a<Math.PI*2&&spots.length<26;a+=0.21){for(const r of[230,255]){const x=col[0]+Math.cos(a)*r,z=col[1]+Math.sin(a)*r*0.85;if(z<250)continue;if(W.nearBld(x,z).some(j=>W.pip(x,z,W.bld[j].p)))continue;spots.push([x,z,a]);}}
  const g=new THREE.Group();scene.add(g);const can=[new THREE.MeshLambertMaterial({color:0x990000}),new THREE.MeshLambertMaterial({color:0xffcc00})],leg=new THREE.MeshLambertMaterial({color:0x888888});
  spots.forEach(([x,z,a],i)=>{const t=new THREE.Group();t.position.set(x,0,z);t.rotation.y=a;const top=new THREE.Mesh(new THREE.ConeGeometry(2.4,0.9,4),can[i%2]);top.rotation.y=Math.PI/4;top.position.y=2.75;t.add(top);
    [[-1.6,-1.6],[1.6,-1.6],[1.6,1.6],[-1.6,1.6]].forEach(([u,v])=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,2.4,5),leg);l.position.set(u,1.2,v);t.add(l);});
    const tb=new THREE.Mesh(new THREE.BoxGeometry(1.8,0.75,0.7),new THREE.MeshLambertMaterial({color:0xeeeeee}));tb.position.y=0.38;t.add(tb);const gr=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.3,0.9,10),new THREE.MeshLambertMaterial({color:0x222222}));gr.position.set(2.2,0.45,0);t.add(gr);
    for(let k=0;k<3;k++){const c=G.makeChar({skin:(i+k)%5,hair:(i*2+k)%6,hs:k%4,shirt:(i+k)%2,pants:(k+i)%5,hat:(i+k)%4===0?1:0,build:k%3});c.g.position.set(-1.2+k*1.2,0,1.5+(k%2)*0.6);c.g.rotation.y=Math.PI+(k-1)*0.4;t.add(c.g);c.rArm.rotation.x=-1.2;}
    g.add(t);});
  const hot={x:spots[0]?spots[0][0]:0,z:spots[0]?spots[0][1]+2:0,r:4,label:()=>'Join the tailgate',fn:()=>{const of=S.char.age>=21;dlg('Tailgate','Exposition Park · game day',`<p>Carne asada on the grill, cornhole, and a speaker playing the Spirit of Troy. A stranger hands you a plate.</p>`,[{t:'Eat (free)',fn:()=>{S.hunger=Math.min(100,S.hunger+40);G.advance(20);toast('Best carne asada of your life. Trojan Family.');}},{t:'Have a beer',dis:!of,fn:()=>G.drink(1,'tailgate beer')},{t:'Play cornhole (20 min)',fn:()=>{G.advance(20);G.addSpirit(2);toast(Math.random()<0.5?'Four-bagger. The tent goes silent, then erupts.':'Your partner carried you.');}},{t:'Lead a Fight On chant',fn:()=>{G.addSpirit(3);G.sfx('cheer');toast('Three tents join in. FIGHT ON.');}},{t:'Leave',alt:true}]);}};
  G.hotspots.push(hot);
  G.hooks.push(()=>{const on=dow()===6&&G.hour()>=9&&G.hour()<19;g.visible=on&&!P.inside;hot.r=on?4:0;});});

/* ---------- friendships ---------- */
S.rel=Object.assign({auggie:0,palms:0,tyler:0},S.rel||{});
G.befriend=(who,n,why)=>{S.rel[who]=(S.rel[who]||0)+n;if(why)toast(why);};
// Auggie remembers you
if(G.rooms&&G.rooms.rocks){const r=G.rooms.rocks;const oe=r.onEnter;r.onEnter=()=>{oe&&oe();if(S.rel.auggie>=2)setTimeout(()=>G.bubble(r.aug,S.rel.auggie>=5?'MY GUY!!! Everybody, this is my guy!':'Ayyy, it\'s you!'),900);};}
let augD=null;G.hooks.push(()=>{const a=G.rooms&&G.rooms.rocks&&G.rooms.rocks.aug;if(!a)return;if(augD!==null&&a.drunk!==augD){G.befriend('auggie',a.drunk<augD?2:1);}augD=a.drunk;});
G.hooks.push(()=>{if(G.S.sigNight===day()&&!S.relTyler){S.relTyler=day();S.rel.tyler++;}if(S.relTyler&&S.relTyler!==day()&&G.S.sigNight!==day())S.relTyler=0;});
}
