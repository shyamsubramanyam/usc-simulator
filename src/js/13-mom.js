{
'use strict';
/* CALL MOM. Ask for "BREESH TO BALL". She sends anywhere from $1 to $27,000, mostly decided by your GPA. */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg;const pick=a=>a[Math.floor(Math.random()*a.length)];
const day=()=>Math.floor(S.gt/1440);
const M=S.mom=Object.assign({lastCall:-99,lastAsk:-99,asks:0,checkins:0,knowsBreesh:false,total:0,nagged:-1},S.mom||{});
const MIN=1,MAX=27000;
function gpa(){return G.gpa?G.gpa():3.1;}
function amount(){const g=gpa();const f=Math.max(0,Math.min(1,(g-1.8)/2.2));let a=Math.exp(Math.log(MAX)*Math.pow(f,1.3));
  const goodwill=Math.min(1.25,0.85+M.checkins*0.04);a*=goodwill;if(day()-M.lastCall>4)a*=0.8;if((S.car&&S.car.tickets>2))a*=0.85;
  return Math.round(Math.max(MIN,Math.min(MAX,a)));}
function call(){if(G.isStarted&&!G.isStarted())return;const g=gpa();const days=day()-M.lastCall;M.lastCall=day();
  const greet=days>5?"Oh, so you DO remember my number.":days>2?"Hi sweetheart! It's been a few days.":pick(["Hi honey! Twice in one week? Who are you?","Hi! I was just thinking about you.","Hello, my favorite Trojan."]);
  dlg('Mom','Calling… connected',`<div class="who"><div class="av">♥</div><q>${esc(greet)} Are you eating? You sound tired.</q></div><p class="note">GPA ${g.toFixed(2)} · Cash ${G.money(S.money)}</p>`,[
    {t:'"Just calling to check in."',fn:()=>{M.checkins++;G.advance(15);G.addSpirit(2);S.energy=Math.min(100,S.energy+5);dlg('Mom','',`<div class="who"><div class="av">♥</div><q>${esc(pick(["That's all I wanted. Wear a jacket, it's going to rain. In LA. I checked.","Your aunt asked about you. I said you're doing amazing. Don't make me a liar.","Are you sleeping? Real sleep, not the library-table kind.","I'm proud of you. That's it. That's the call."]))}</q></div>`,[{t:'"Love you, Mom."',gold:true}]);return'keep';}},
    {t:'"Let me tell you about my grades."',fn:()=>{G.advance(10);const r=g>=3.8?"Honey! I'm telling EVERYONE. I'm putting it on the fridge. I'm getting a bigger fridge.":g>=3.4?"That's really good. I knew you could do it. Now go to class.":g>=2.8?"Okay. It's okay. We can work with this. Are you going to class?":"…We'll talk about this when you're home. Go to class. ALL of the classes.";if(g>=3.4)M.checkins++;dlg('Mom','GPA '+g.toFixed(2),`<div class="who"><div class="av">♥</div><q>${esc(r)}</q></div>`,[{t:'"Got it."'}]);return'keep';}},
    {t:'"Mom… BREESH TO BALL."',gold:true,fn:()=>{breesh();return'keep';}},
    {t:'"Gotta go, love you!"',alt:true}]);}
function breesh(){const g=gpa();
  if(!M.knowsBreesh){M.knowsBreesh=true;dlg('Mom','',`<div class="who"><div class="av">♥</div><q>Breesh to… what? What is breesh? Is that a drug? Is that a fraternity thing?</q></div>`,[{t:'"It means money, Mom. Money to ball."',fn:()=>{dlg('Mom','',`<div class="who"><div class="av">♥</div><q>Money to BALL. Okay. And what is your GPA right now, mister baller?</q></div><p class="note">She's checking your GPA: ${g.toFixed(2)}.</p>`,[{t:'Tell her',gold:true,fn:()=>{pay();return'keep';}}]);return'keep';}}]);return;}
  if(day()-M.lastAsk<3){M.asks++;const amt=1;S.money+=amt;G.logTx&&G.logTx(amt,'Zelle from Mom');G.sfx('coin');
    dlg('Mom','Zelle: $1',`<div class="who"><div class="av">♥</div><q>I sent you money ${day()-M.lastAsk===0?'TODAY':'this week'}. Here's a dollar. Buy a banana. Eat the banana.</q></div><p class="note">Ask again in ${3-(day()-M.lastAsk)} day(s). Checking in without asking for anything helps.</p>`,[{t:'"…Thanks, Mom."'}]);return;}
  pay();}
function pay(){const g=gpa(),amt=amount();M.lastAsk=day();M.asks++;M.total+=amt;S.money+=amt;G.logTx&&G.logTx(amt,'Zelle from Mom');G.sfx(amt>=1000?'fanfare':'coin');
  const line=amt>=20000?"A 4.0?? You know what, ball. BALL. Buy something nice. Not a motorcycle.":amt>=5000?"These grades? You've earned it. Don't spend it all at that Rock place.":amt>=1000?"Okay, that's a good GPA. Here. Budget it. I mean it.":amt>=150?"Here's a little something. Groceries, not shots.":amt>=20?"This is what your GPA buys. Think about that.":"I'm sending you exactly what this GPA is worth.";
  toast('Zelle from Mom: +$'+amt.toLocaleString('en-US'),'big');
  dlg('Mom','Zelle: $'+amt.toLocaleString('en-US'),`<div class="who"><div class="av">♥</div><q>${esc(line)}</q></div><p class="note">GPA ${g.toFixed(2)} → $${amt.toLocaleString('en-US')}. Range: $1 (bad GPA) to $27,000 (4.0). Lifetime from Mom: $${M.total.toLocaleString('en-US')}.</p>`,[{t:'"BREESH RECEIVED. Love you!"',gold:true,fn:()=>{G.addSpirit(amt>=1000?4:1);}}]);
  if(amt>=1000)setTimeout(()=>G.text&&G.text('Mom','Don\'t tell your sister how much I sent you.'),20000);}
G.callMom=call;
// she checks on you if you go quiet
G.hooks.push(()=>{if(!G.text)return;const d=day();if(d-M.lastCall>=3&&M.nagged!==d&&G.hour()>=12&&G.hour()<21){M.nagged=d;G.text('Mom',pick(['Call your mother.','Did you eat today?','Are you alive? A thumbs up is fine.','I saw on the news it might rain there. Jacket.']));}});
G.extraApps=(G.extraApps||[]).concat([['mom','Call Mom ♥']]);G.appHandlers=Object.assign(G.appHandlers||{},{mom:call});
}
