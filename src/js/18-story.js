{
'use strict';
/* STORY: "Senior Fall" — fourteen days until winter break. Five chapters, a final exam, a last-night choice, and many endings. */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{clamp}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL;const pick=a=>a[Math.floor(Math.random()*a.length)];
const dayAbs=()=>Math.floor(S.gt/1440);
const ST=S.story=Object.assign({start:null,ch:-1,exam:null,last:null,ended:null,texted:{}},S.story||{});
const DAYS=14;
const dayN=()=>ST.start==null?1:dayAbs()-ST.start+1;
const CH=[
 {d:1,t:'Welcome Back, Trojan',txt:'Senior fall. Fourteen days until winter break, and then the real world starts asking questions. Your GPA, your bank account, your friends: everything you do in the next two weeks decides how this semester ends.',obj:['Get a breakfast burrito at Dulce','Go to class (check the next-class box under your stats)','Find Auggie Rose at Rock\'s']},
 {d:4,t:'The Row & The Heart',txt:'The Row is loud, the DMs are louder. Someone on Trousdale keeps catching your eye, and Sigma Chi wants to know if you\'re a brother or a guest.',obj:['Get into Sigma Chi, or pledge','Get someone\'s number and ask them out','Make some money: TrojanEats, work-study, or the terminal']},
 {d:7,t:'Villain Era',txt:'Something has shifted. Auggie Rose has decided you are the reason his life is falling apart. He has a plan. It is not a good plan. But it is a plan.',obj:['Survive Auggie\'s sabotage','Settle it at Rock\'s: fists or water','Keep your GPA alive']},
 {d:10,t:'Finals Week',txt:'Leavey is full. Dulce is fuller. Your Corporate Finance final is at Fertitta Hall on Day 12 or 13, and you can\'t cram your way out of everything.',obj:['Study at Leavey (each session helps on the exam)','Take your final at Fertitta Hall (Day 12 or 13)','Don\'t get a hangover the morning of']},
 {d:14,t:'The Last Night',txt:'Last night of the semester. Everyone you know is going somewhere tonight. Meet them at Tommy Trojan at 10pm, and choose where you spend it. That choice, and everything before it, decides your ending.',obj:['Be at Tommy Trojan by 10pm','Choose how you spend the last night']}];

/* ---------- title cards ---------- */
const css=document.createElement('style');css.textContent=`#storyCard{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 35%,#b30000,#4a0000 70%,#1a0000);color:#fff;text-align:center;padding:24px}
#storyCard.on{display:flex}#storyCard .k{font:700 14px Inter;letter-spacing:.2em;color:#ffcc00}#storyCard h1{font:700 clamp(40px,8vw,84px)/1 Oswald;margin:.2em 0;color:#ffcc00;text-shadow:0 4px 0 #3a0000}
#storyCard p{max-width:640px;margin:0 auto 14px;font:400 18px/1.6 Georgia,serif}#storyCard ul{list-style:none;padding:0;margin:0 auto 18px;max-width:520px;text-align:left}#storyCard li{padding:6px 10px;margin:4px 0;background:rgba(0,0,0,.3);border-left:4px solid #ffcc00;border-radius:4px;font:600 15px Inter}
#storyCard .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;max-width:720px;margin:0 auto 18px}#storyCard .stats div{background:rgba(0,0,0,.3);border-radius:6px;padding:8px}#storyCard .stats b{display:block;font:700 24px Oswald;color:#ffcc00}
#storyCard .ep{max-width:680px;margin:0 auto 16px;text-align:left;font:400 15px/1.55 Inter}#storyCard .ep div{margin:5px 0}
#storyBadge{font:600 12px Inter;background:rgba(153,0,0,.92);border:1px solid #ffcc00;border-radius:5px;padding:4px 8px;max-width:340px}`;document.head.appendChild(css);
const card=document.createElement('div');card.id='storyCard';document.body.appendChild(card);
const badge=document.createElement('div');badge.id='storyBadge';$('topl').appendChild(badge);
function showCard(html,btns){card.innerHTML=`<div style="max-height:92vh;overflow:auto;width:100%">${html}<div class="row" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${btns.map((b,i)=>`<button class="btn ${i?'alt':'gold'}" data-i="${i}" style="font-size:17px;padding:12px 24px">${esc(b[0])}</button>`).join('')}</div></div>`;
  card.classList.add('on');G.setUI(true);card.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{card.classList.remove('on');G.setUI(false);G.sfx('click');const f=btns[+b.dataset.i][1];f&&f();});}
function chapterCard(i){const c=CH[i];G.sfx('fanfare');showCard(`<div class="k">CHAPTER ${i+1} OF ${CH.length} · DAY ${Math.min(dayN(),DAYS)} OF ${DAYS}</div><h1>${esc(c.t)}</h1><p>${esc(c.txt)}</p><ul>${c.obj.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>`,[['Fight On']]);}

/* ---------- progression ---------- */
G.hooks.push(()=>{if(!G.isStarted()||ST.ended)return;if(ST.start==null){ST.start=dayAbs();G.save();}
  const d=dayN();let ch=0;for(let i=0;i<CH.length;i++)if(d>=CH[i].d)ch=i;
  if(ch!==ST.ch&&!card.classList.contains('on')&&!$('dlg').classList.contains('on')){ST.ch=ch;G.save();chapterCard(ch);
    if(ch===2&&S.aug&&S.aug.stage===0){S.aug.stage=1;S.aug.waiting=true;S.aug.stageAt=S.gt;setTimeout(()=>G.text&&G.text('Auggie Rose','we need to talk. outside rocks. you know what you did. (i don\'t know what you did. but you did it)'),5000);}
    if(ch===3)setTimeout(()=>G.text&&G.text('USC Calendar','FINAL EXAM: Corporate Finance. Fertitta Hall. Day 12 or Day 13, 9am–5pm.'),3000);
    if(ch===4)setTimeout(()=>{G.text&&G.text('Housemate (Palms)','last night of the semester. tommy trojan at 10. everyone\'s going');G.text&&G.text('Auggie Rose','tommy trojan 10pm. opsec. yo boss');},4000);}
  badge.textContent='Ch.'+(ST.ch+1)+' · '+(CH[Math.max(0,ST.ch)]||CH[0]).t+' · Day '+Math.min(d,DAYS)+'/'+DAYS+(ST.exam!=null?' · Final: '+Math.round(ST.exam*100)+'%':'');
  if(d>DAYS&&!ST.last){ST.last='slept';ending();}});

/* ---------- the final exam ---------- */
const QS=[['If market interest rates rise, the price of an existing fixed-rate bond…',['Falls','Rises','Stays the same','Doubles'],0],
 ['WACC stands for…',['Weighted average cost of capital','Working asset capital cost','Weighted annual capital cash','Whole-asset credit coverage'],0],
 ['A bond\'s duration measures…',['Sensitivity of its price to changes in yield','How long until the first coupon','Its credit rating','Its trading volume'],0],
 ['A project with a positive NPV…',['Adds value and should be accepted','Destroys value','Has an IRR of zero','Has no cash flows'],0],
 ['EBITDA stands for earnings before…',['Interest, taxes, depreciation and amortization','Investments, taxes, dividends and assets','Interest, tariffs, debt and accruals','Income, taxes, dividends and amortization'],0],
 ['For a lender, which is riskier?',['Subordinated debt','Senior secured debt','A Treasury bill','Cash'],0],
 ['If a stock trades at a P/E of 20 and EPS is $5, the price is about…',['$100','$25','$4','$520'],0],
 ['Unlevered free cash flow starts from…',['EBIT × (1 − tax rate)','Net income + dividends','Revenue − dividends','Equity value'],0],
 ['Holding everything else equal, a higher discount rate makes a company\'s DCF value…',['Lower','Higher','Unchanged','Negative always'],0],
 ['The yield on a bond selling below par is…',['Higher than its coupon rate','Lower than its coupon rate','Equal to its coupon rate','Zero'],0]];
function examOpen(){const d=dayN();return(d===12||d===13)&&G.hour()>=9&&G.hour()<17;}
function takeExam(){if(ST.exam!=null){toast('You already took your final: '+Math.round(ST.exam*100)+'%.');return;}
  const study=Math.min(6,Math.floor((S.know||0)/2));const hung=!!S.hangover;const per=hung?14:20;const qs=QS.slice().sort(()=>Math.random()-0.5).slice(0,6);let i=0,right=0;
  showCard(`<div class="k">FERTITTA HALL · CORPORATE FINANCE</div><h1>The Final</h1><p>Six questions. ${per} seconds each${hung?' (you\'re hungover: less time)':''}. Your studying crosses out wrong answers: you have ${study} hint${study===1?'':'s'}.</p>`,[['Flip the exam over',()=>next()],['Not yet',null]]);
  let hints=study;
  function next(){if(i>=qs.length){ST.exam=right/qs.length;G.advance(120);G.save();const gr=ST.exam>=0.9?'A':ST.exam>=0.8?'A-':ST.exam>=0.67?'B':ST.exam>=0.5?'C':'D';
      G.sfx(ST.exam>=0.67?'fanfare':'err');dlg('Final exam','Graded',`<p style="font:700 42px Oswald;margin:0;color:#ffcc00">${gr}</p><p>${right}/${qs.length} correct. ${ST.exam>=0.8?'Your professor writes "excellent" in red pen. Underlined.':ST.exam>=0.5?'Solid. Not legendary. Solid.':'You\'re going to be thinking about question 4 for a while.'}</p>`,[{t:'Walk out into the sun',gold:true}]);return;}
    const q=qs[i];let opts=q[1].map((a,k)=>[a,k]);if(hints>0){const wrong=opts.filter(o=>o[1]!==q[2]);opts=opts.filter(o=>o!==wrong[0]);hints--;}opts.sort(()=>Math.random()-0.5);
    let left=per;const t0=performance.now();
    dlg('Final exam','Question '+(i+1)+' of '+qs.length,`<p style="font-size:18px">${esc(q[0])}</p><div class="note" id="exT">${per}s</div>`,opts.map(o=>({t:o[0],fn:()=>{clearInterval(iv);if(o[1]===q[2])right++;i++;next();return'keep';}})));
    const iv=setInterval(()=>{left=per-(performance.now()-t0)/1000;const el=$('exT');if(!el){clearInterval(iv);return;}el.textContent=Math.ceil(Math.max(0,left))+'s';if(left<=0){clearInterval(iv);toast('Time!');i++;next();}},200);}}
G.takeExam=takeExam;
// exam bonus folds into GPA
/* exam bonus is folded into gpa() in 06-life.js via S.story.exam */
const prevAct=G.placeAct;G.placeAct=p=>{if(p.id==='jff'&&examOpen()&&ST.exam==null&&!P.bike){dlg('Fertitta Hall','FINALS WEEK',`<p>Proctors at the door. Blue books. Someone is crying quietly in a corner, which is normal.</p>`,[{t:'Take your Corporate Finance final',gold:true,fn:()=>{takeExam();}},{t:'Go inside (trading lab)',fn:()=>G.enter('marshall')},{t:'Not yet',alt:true}]);return;}
  if(p.id==='tommy'&&dayN()>=DAYS&&G.hour()>=21.5&&!ST.last&&!ST.ended){lastNight();return;}prevAct(p);};
if(G.placeVerb){const pv=G.placeVerb;G.placeVerb=p=>p.id==='jff'&&examOpen()&&ST.exam==null?'Take your final at Fertitta':p.id==='tommy'&&dayN()>=DAYS&&G.hour()>=21.5&&!ST.last&&!ST.ended?'The last night: everyone is here':pv(p);}

/* ---------- the last night ---------- */
function lastNight(){const R=S.rom||{},gf=R.gf,sit=G.sitOf&&G.sitOf();const ppl=(G.rom&&G.rom.PEOPLE)||{};const aug=S.aug||{};const greek=S.greek||{};
  const o=[];
  o.push(['rocks','Rock\'s with Auggie Rose',aug.stage===4?'He\'s been texting "LAST NIGHT LAST NIGHT LAST NIGHT" for an hour.':aug.stage>=1&&aug.stage<4?'He\'s still mad at you. He\'s also already there.':'He\'s already three beers in. Of course he is.']);
  if(gf||sit)o.push(['date','A last-night date with '+((ppl[gf||sit]||{}).first||'them'),gf?'Your girlfriend wants to walk Trousdale and get Dulce at midnight.':'The situationship. Tonight might decide what it is.']);
  if(greek.brother||S.sigNight!=null)o.push(['sigchi','The Sigma Chi send-off',greek.brother?'Your brothers are doing a chant. It has your name in it.':'Name five brothers one last time.']);
  o.push(['palms','Palms, with your housemates and Alex','Alex says he\'s coming. Alex is late. Alex is wearing new jeans.']);
  o.push(['lab','An all-nighter on the Marshall terminal','The market doesn\'t care that it\'s the last night. Neither do you.']);
  if(S.gob&&S.gob.visited)o.push(['gobekli','The Gobekli Tepe stoop','Fraser lit a candle "for the semester." The banjo guy is tuning.']);
  o.push(['alone','Stay at Tommy Trojan, alone, and take it in','The plaza gets quiet. Bovard is lit up. You just stand there.']);
  showCard(`<div class="k">DAY ${DAYS} · 10:00 PM · TOMMY TROJAN</div><h1>The Last Night</h1><p>Everyone you know is on Hahn Plaza. Phones are buzzing. Everyone has a plan for tonight, and every plan has you in it. Where do you go?</p><ul>${o.map(x=>`<li><b>${esc(x[1])}</b><br><span style="font-weight:400">${esc(x[2])}</span></li>`).join('')}</ul>`,o.map(x=>[x[1].replace(/,.*$/,''),()=>{ST.last=x[0];G.save();G.fade(()=>{G.advance(240);ending();});}]));}

/* ---------- endings ---------- */
function stats(){const R=S.rom||{};const ppl=(G.rom&&G.rom.PEOPLE)||{};const mk=S.mk||{};let pnl=0;try{pnl=(mk.real||0)+(mk.carry||0);}catch(e){}
  return{gpa:G.gpa?G.gpa():3,money:S.money,spirit:Math.round(S.spirit),gf:R.gf?(ppl[R.gf]||{}).name:null,sit:G.sitOf&&G.sitOf()?(ppl[G.sitOf()]||{}).name:null,aug:(S.aug||{}).stage||0,brother:!!(S.greek||{}).brother,pnl,mom:(S.mom||{}).total||0,fights:S.fightWins||0,tickets:(S.car||{}).tickets||0,cvo:!!S.founderCVO,alex:(S.alex||{}).aff||0,exam:ST.exam};}
const ENDINGS=[
 ['legend','Campus Legend',s=>s.fights>=8&&s.spirit>=180,'You fought half of campus and somehow everyone loves you for it. There\'s a mural of you on Trousdale by spring. Nobody remembers who painted it. Traveler nods at you during the first game of next season.'],
 ['wolf','The Wolf of Fertitta',s=>s.pnl>=100000,'Your paper book finished the semester up six figures. A managing director heard about it from a TA who heard it from a guy at Rock\'s. You get a call over break. The offer letter uses the word "exceptional" twice.'],
 ['valedictorian','The Valedictorian',s=>s.gpa>=3.8&&(s.exam||0)>=0.8,'Straight A\'s. The professor who cold-calls everyone asks if you want to TA next semester. Your mom frames the transcript. You pretend to be annoyed. You are not annoyed.'],
 ['love','Love on Trousdale',s=>s.gf&&ST.last==='date','You and '+'{gf}'+' walk the length of Trousdale at midnight, past the lamp posts and the banners, to the end of the semester. Dulce is closed. You don\'t care. Over break you text every day. Nobody double-texts. Growth.'],
 ['row','King of the Row',s=>s.brother&&ST.last==='sigchi','The send-off ends with your name on the composite and a chant that will outlive you. Pledges will tell stories about the brother who woke up on Webb Tower. Some of them are even true.'],
 ['yoboss','Yo Boss, Forever',s=>s.aug===4&&ST.last==='rocks','You and Auggie close down Rock\'s. At 1:58am he raises a water, not a beer, and says "to OpSec." Then "to you, boss." Then he calls you from across the table, just to say it again.'],
 ['cvo','Chief Vibes Officer',s=>s.cvo&&s.money>=0,'The Founder\'s company raises a pre-seed round over break. Nobody knows what it does. Your title is printed on a business card. The card is blank, except for your title. That\'s the whole card.'],
 ['broke','Broke, But Fighting On',s=>s.money<0,'The semester ends with a negative balance, three Venmo requests from Auggie and a check from an omakase you still think about. Your mom sends "BREESH" with a question mark. You\'ll figure it out. Trojans always do. Probably.'],
 ['fifth','The Fifth Year',s=>s.gpa<2.6,'The registrar\'s email says "academic standing." You read it on the Leavey steps. Next fall, you\'ll be the one telling freshmen which Dulce line moves faster. Some people call it a setback. You call it a victory lap.'],
 ['quiet','The Quiet One',s=>ST.last==='alone','Everyone is somewhere loud. You stay at Tommy Trojan until the plaza empties, until it\'s just you and the statue and Bovard lit up gold. You don\'t post about it. It\'s the best night of the semester.'],
 ['palms','Home Is Palms',s=>ST.last==='palms','Alex shows up at 1am in new jeans and asks how they look. They look great. You all sit on the porch on West Adams until the sun comes up, talking about nothing, which is everything.'],
 ['stoop','Everything Is a Circle',s=>ST.last==='gobekli','Fraser hands you the candle "for the semester." The banjo guy plays until a string snaps, and everyone agrees that was the song. You still don\'t know what any of it meant. You think about it all break.'],
 ['fighton','Fight On',s=>true,'Fourteen days, a lot of burritos, and at least one bad decision per day. You didn\'t do everything. You did enough. The semester ends the way the good ones do: tired, a little broke, already nostalgic.']];
function ending(){const s=stats();const e=ENDINGS.find(x=>x[2](s));ST.ended=e[0];G.save();G.sfx('fanfare');
  const body=e[3].replace('{gf}',s.gf||'them');
  const ep=[];
  ep.push(s.aug===4?'Auggie Rose: redeemed. Still calls. Still says "yo boss."':s.aug>=1?'Auggie Rose: unresolved. Somewhere, he is still scheming.':'Auggie Rose: at Rock\'s. Where else.');
  ep.push(s.gf?'Love life: dating '+s.gf+'.':s.sit?'Love life: a situationship with '+s.sit+'. Undefined. Ongoing.':'Love life: single. Free agent.');
  ep.push(s.brother?'Greek life: a Sigma Chi brother.':'Greek life: a guest on the Row.');
  ep.push(s.alex>=6?'Alex Garcia: your best friend. Still never texts back.':'Alex Garcia: still late. Still asking about his jeans.');
  if(s.cvo)ep.push('The Founder: your boss, technically. Unpaid, technically.');
  if(s.mom>0)ep.push('Breesh from Mom this semester: $'+s.mom.toLocaleString('en-US')+'.');
  if(s.tickets)ep.push('Traffic tickets: '+s.tickets+'. The DMV knows your name.');
  if(s.fights)ep.push('Fights won: '+s.fights+'.');
  showCard(`<div class="k">THE END · ${esc(String(ENDINGS.indexOf(e)+1))} OF ${ENDINGS.length} ENDINGS</div><h1>${esc(e[1])}</h1><p>${esc(body)}</p>
    <div class="stats"><div><b>${s.gpa.toFixed(2)}</b>GPA</div><div><b>${s.money<0?'−$'+Math.round(-s.money):'$'+Math.round(s.money)}</b>Cash</div><div><b>${s.spirit}</b>Spirit</div><div><b>${s.exam!=null?Math.round(s.exam*100)+'%':'—'}</b>Final exam</div><div><b>${s.pnl>=0?'+':'−'}$${Math.abs(Math.round(s.pnl)).toLocaleString('en-US')}</b>Trading P&amp;L</div></div>
    <div class="ep">${ep.map(x=>`<div>• ${esc(x)}</div>`).join('')}</div><p style="font-size:14px;opacity:.8">Other endings are out there. Different choices, different last night.</p>`,
    [['Keep playing (free roam)',()=>toast('Free roam. The semester never ends. Fight On.','big')],['Start a new semester',()=>{try{const keep={char:S.char};localStorage.setItem('uscsim1',JSON.stringify(keep));localStorage.removeItem('uscsim_chalk');}catch(e){}location.reload();}]]);}
G.storyEnding=ending;

/* ---------- intro & story app ---------- */
G.hooks.push(()=>{if(G.isStarted()&&ST.ch===-1&&!card.classList.contains('on')){/* handled by progression on first frame */}});
function storyApp(){const d=dayN();const c=CH[Math.max(0,ST.ch)];
  dlg('Story','Senior Fall · Day '+Math.min(d,DAYS)+' of '+DAYS,`<p><b>Chapter ${ST.ch+1}: ${esc(c.t)}</b></p><p>${esc(c.txt)}</p><div class="list">${c.obj.map(o=>`<div class="li"><span>${esc(o)}</span></div>`).join('')}</div>
    <p class="note">${ST.ended?'You finished the story ('+esc((ENDINGS.find(e=>e[0]===ST.ended)||[])[1]||'')+'). Free roam.':DAYS-d>0?(DAYS-d)+' day(s) until the last night. Sleeping in your room skips to the next morning.':'Tonight\'s the night. Tommy Trojan, 10pm.'}</p>`,[{t:'Home',alt:true,fn:()=>{G.phone();return'keep';}}]);}
G.extraApps=(G.extraApps||[]).concat([['story','Story']]);G.appHandlers=Object.assign(G.appHandlers||{},{story:storyApp});
}
