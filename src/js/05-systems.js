{
'use strict';
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,clamp,lerp}=W;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=G.toast,dlg=G.dlg,PL=G.PL,money=G.money;
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);};
const fmt$=n=>(n<0?'-':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');

/* ---------- live weather (works when hosted; the artifact viewer blocks it and keeps the baked forecast) ---------- */
(async()=>{try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),5000);
  const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=34.0206&longitude=-118.2854&hourly=temperature_2m,weather_code,cloud_cover,precipitation,wind_speed_10m&daily=sunrise,sunset&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FLos_Angeles&past_days=1&forecast_days=7',{signal:ctl.signal});
  if(!r.ok)return;const w=await r.json();const h=w.hourly;Object.assign(W.WX,{start:h.time[0],src:'Open-Meteo (live)',T:h.temperature_2m.map(Math.round),C:h.weather_code,K:h.cloud_cover,P:h.precipitation,W:h.wind_speed_10m.map(Math.round),sun:w.daily.time.map((d,i)=>[d,w.daily.sunrise[i],w.daily.sunset[i]])});G.liveWx=true;}catch(e){}})();

/* =====================================================================
   BLOOMBERG-STYLE TERMINAL — simulated fixed income & credit market
   Benchmarks seeded from FRED (UST CMT yields, ICE BofA OAS by rating).
   Corporate issuers are fictional.
   ===================================================================== */
const RJ=JSON.parse($('ratesdata').textContent).series;
const TEN=[0.25,1,2,5,7,10,20,30],TK=['DGS3MO','DGS1','DGS2','DGS5','DGS7','DGS10','DGS20','DGS30'];
const BASE=TK.map(k=>RJ[k].value),ASOF=RJ.DGS10.date,OASOF=RJ.BAMLC0A0CM.date;
const OAS={AAA:RJ.BAMLC0A1CAAA.value*100,AA:RJ.BAMLC0A2CAA.value*100,A:RJ.BAMLC0A3CA.value*100,BBB:RJ.BAMLC0A4CBBB.value*100,BB:RJ.BAMLH0A1HYBB.value*100,B:RJ.BAMLH0A2HYB.value*100,CCC:RJ.BAMLH0A3HYC.value*100};
const HS={UST:0.1,AAA:0.75,AA:0.75,A:1,BBB:1.5,BB:4,B:6,CCC:20},VOL={UST:0,AAA:0.5,AA:0.6,A:0.8,BBB:1,BB:2.2,B:3.2,CCC:6};
const BONDS=[
 ['UST2','US Treasury','T',4.75,2028,11,'UST','Govt'],['UST5','US Treasury','T',4.75,2031,11,'UST','Govt'],['UST10','US Treasury','T',4.875,2036,11,'UST','Govt'],['UST30','US Treasury','T',5.25,2056,11,'UST','Govt'],
 ['HOV32','Hoover Software Corp','HOV',4.875,2032,4,'AAA','Technology',1],['VTB40','Vermont Biotech Inc','VTB',5.0,2040,2,'AA','Healthcare',1],['PCU33','Pacific Coast Utilities','PCU',5.125,2033,6,'A','Utilities',1],
 ['FIG35','Figueroa Financial Group','FIG',5.375,2035,1,'A','Banks',1.05],['HFT31','Harbor Freeway Telecom','HFT',5.25,2031,3,'BBB','Telecom',1],['TRJ34','Trojan Aerospace','TRJ',5.5,2034,8,'BBB','Aerospace',0.95],
 ['ADM45','Adams Rail Corp','ADM',5.625,2045,10,'BBB','Transportation',1.05],['WSM29','Westside Media Holdings','WSM',7.5,2029,9,'BB','Media',1.1],['JFR31','Jefferson Rides Inc','JFR',6.875,2031,7,'BB','Autos',1],
 ['EXP30','Exposition Energy Partners','EXP',8.25,2030,5,'B','Energy',1.05],['VIL28','Village Retail Co','VIL',9.75,2028,12,'CCC','Retail',0.85]].map(b=>({id:b[0],name:b[1],tk:b[2],cpn:b[3],my:b[4],mm:b[5],rtg:b[6],sec:b[7],mult:b[8]||0}));
const BY=Object.fromEntries(BONDS.map(b=>[b.id,b]));
const MK=S.mk=Object.assign({lvl:0,slp:0,cur:0,cr:0,id:{},carry:0,real:0,pos:{},trades:0,last:S.gt,news:[],open0:null,wasOpen:false},S.mk||{});
const yrs=b=>Math.max(0.02,(Date.UTC(b.my,b.mm-1,15)/60000-S.gt)/525960);
function ust(t){let i=0;while(i<TEN.length-2&&TEN[i+1]<t)i++;const f=clamp((t-TEN[i])/(TEN[i+1]-TEN[i]),0,1);const base=lerp(BASE[i],BASE[i+1],f);return base+MK.lvl+MK.slp*((t-5)/25)+MK.cur*(1-Math.abs(t-7)/23);}
function sprd(b){if(b.rtg==='UST')return 0;const T=yrs(b);return OAS[b.rtg]*b.mult*(1+0.18*clamp((T-7)/20,-0.3,1))*(1+MK.cr/100)+(MK.id[b.id]||0);}
const yld=b=>ust(yrs(b))+sprd(b)/100;
function px(c,y,T){const n=Math.max(T*2,0.02),r=y/200;return c/2*(1-Math.pow(1+r,-n))/r+100*Math.pow(1+r,-n);}
function quote(b){const T=yrs(b),y=yld(b),h=HS[b.rtg]/100*(marketOpen()?1:3);const mid=px(b.cpn,y,T);return{T,y,mid,bid:px(b.cpn,y+h,T),ask:px(b.cpn,y-h,T),by:y+h,ay:y-h,sp:sprd(b),dv01:(px(b.cpn,y-0.01,T)-px(b.cpn,y+0.01,T))/2*1e4,dur:(px(b.cpn,y-0.01,T)-px(b.cpn,y+0.01,T))/(2*mid*0.0001)};}
const p32=p=>{const w=Math.floor(p);const f=(p-w)*32;const t=Math.floor(f);const plus=f-t>=0.5?'+':'';return w+'-'+String(t).padStart(2,'0')+plus;};
const pxs=(b,p)=>b.rtg==='UST'?p32(p):p.toFixed(3);
function marketOpen(gt=S.gt){const d=new Date(gt*60000);const dow=d.getUTCDay();const m=d.getUTCHours()*60+d.getUTCMinutes();return dow>0&&dow<6&&m>=300&&m<840;}
const NEWS=[
 [()=>{MK.lvl+=0.03+Math.random()*0.05;MK.slp-=0.01;},'Fed speaker: "no urgency" to cut further; front end sells off'],
 [()=>{MK.lvl-=0.03+Math.random()*0.04;},'Jobless claims rise more than expected; Treasuries rally'],
 [()=>{MK.lvl+=0.04;MK.slp-=0.015;},'Retail sales beat consensus; 2Y leads the selloff'],
 [()=>{MK.lvl-=0.02;MK.slp-=0.01;},'10Y auction stops through by 1.4bp; strong indirect bid'],
 [()=>{MK.lvl+=0.025;MK.slp+=0.02;},'30Y auction tails 2.1bp; long end cheapens'],
 [()=>{MK.cr+=1.5+Math.random()*1.5;MK.lvl-=0.015;},'Equities slide in afternoon trade; IG spreads leak wider'],
 [()=>{MK.cr-=1+Math.random()*1.5;},'Risk-on: record IG issuance absorbed easily; spreads grind tighter'],
 [()=>{MK.lvl+=0.035;},'Core PCE prints hot; rate-cut odds pared'],
 [()=>{MK.lvl-=0.035;MK.slp+=0.02;},'Soft ISM print; curve bull-steepens']];
function issuerNews(){const corp=BONDS.filter(b=>b.rtg!=='UST');const b=corp[Math.floor(Math.random()*corp.length)];const r=Math.random();
  if(r<0.45){const d=4+Math.random()*8;MK.id[b.id]=(MK.id[b.id]||0)-d;return b.tk+' beats Q3 estimates, raises full-year guidance';}
  if(r<0.8){const d=(b.rtg==='CCC'?70:(b.rtg==='BB'||b.rtg==='B')?25:10)*(0.7+Math.random()*0.8);MK.id[b.id]=(MK.id[b.id]||0)+d;return'Rating agency places '+b.tk+' on review for downgrade';}
  if(b.rtg==='CCC'){MK.id[b.id]=(MK.id[b.id]||0)+180;return b.tk+' hires restructuring advisers; bonds drop sharply';}
  return b.tk+' prices $1.5bn new issue; secondary curve widens 4bp';}
function addNews(t){MK.news.unshift([S.gt,t]);if(MK.news.length>40)MK.news.length=40;if(G.termOpen&&G.termScr!=='NEWS')toast('[TERMINAL] '+t);}
function step(){let dm=S.gt-MK.last;if(dm<=0){MK.last=S.gt;return;}dm=Math.min(dm,600);MK.last=S.gt;const open=marketOpen();
  if(open&&!MK.wasOpen){MK.lvl+=gauss()*0.03;MK.cr+=gauss()*0.8;MK.open0=snap();addNews('Market open. Overnight: '+(MK.lvl>0?'Treasuries weaker':'Treasuries firmer')+'.');}
  MK.wasOpen=open;const sq=Math.sqrt(dm)*(open?1:0.3);
  MK.lvl+=gauss()*0.0016*sq-MK.lvl*0.0002*dm;MK.slp+=gauss()*0.0008*sq;MK.cur+=gauss()*0.0005*sq;MK.cr+=gauss()*0.06*sq-MK.cr*0.0004*dm;
  for(const b of BONDS)if(b.rtg!=='UST')MK.id[b.id]=(MK.id[b.id]||0)*(1-0.0003*dm)+gauss()*0.12*sq*VOL[b.rtg];
  for(const id in MK.pos){const p=MK.pos[id],b=BY[id];MK.carry+=p.q*1e6*(b.cpn-(ust(0.25)+0.1))/100*dm/525960;}
  if(open&&Math.random()<dm/55){Math.random()<0.55?((n)=>{n[0]();addNews(n[1]);})(NEWS[Math.floor(Math.random()*NEWS.length)]):addNews(issuerNews());}
  const tot=pnl().tot;if(MK.trades>0&&tot>=25000)G.complete('pnl');}
function snap(){const o={};for(const b of BONDS)o[b.id]=yld(b);return o;}
if(!MK.open0)MK.open0=snap();
function pnl(){let un=0,dv=0;for(const id in MK.pos){const p=MK.pos[id],q=quote(BY[id]);const mark=p.q>0?q.bid:q.ask;un+=(mark-p.avg)*p.q*1e4;dv+=q.dv01*p.q;}return{un,dv,real:MK.real,carry:MK.carry,tot:un+MK.real+MK.carry};}
function trade(id,side,q){const b=BY[id];if(!b)return'Unknown security '+id;const ah=!marketOpen();
  q=Math.round(q*10)/10;if(!(q>0&&q<=50))return'Size must be 0.1–50 (MM face).';const qt=quote(b);const px_=side>0?qt.ask:qt.bid;const p=MK.pos[id]||{q:0,avg:0};const nq=p.q+side*q;
  if(Math.abs(nq)>50)return'Line limit: 50MM per security.';const g=pnl();const ndv=Math.abs(g.dv+side*q*qt.dv01);if(ndv>150000&&ndv>Math.abs(g.dv))return'Risk limit: book DV01 would exceed $150,000.';
  if(p.q===0||Math.sign(p.q)===side){p.avg=(p.avg*Math.abs(p.q)+px_*q)/(Math.abs(p.q)+q);p.q=nq;}
  else{const close=Math.min(q,Math.abs(p.q));MK.real+=(px_-p.avg)*close*1e4*Math.sign(p.q);p.q=nq;if(Math.abs(p.q)<1e-9)p.q=0;else if(Math.sign(p.q)===side)p.avg=px_;}
  if(p.q===0)delete MK.pos[id];else MK.pos[id]=p;MK.trades++;G.complete('bbg');G.sfx('ding');G.save();
  return(ah?'[AFTER-HOURS, 3× wider spread] ':'')+(side>0?'BOUGHT ':'SOLD ')+q+'MM '+b.tk+' '+b.cpn+' '+b.my+' @ '+pxs(b,px_)+' ('+(side>0?qt.ay:qt.by).toFixed(3)+'%)';}
G.hooks.push(()=>step());
// terminal UI
const term=document.createElement('div');term.id='term';
term.innerHTML=`<style>
#term{position:fixed;inset:0;z-index:40;background:#000;color:#ffa028;font:13px/1.4 'IBM Plex Mono',ui-monospace,Menlo,Consolas,monospace;display:none;flex-direction:column}
#term.on{display:flex}#term .hd{display:flex;gap:10px;align-items:center;background:#ffa028;color:#000;padding:4px 10px;font-weight:700;flex-wrap:wrap}
#term .hd b{font-size:14px}#term .hd span{white-space:nowrap}#term .hd .sp{margin-left:auto}#term .hd button{font:700 12px inherit;font-family:inherit;background:#000;color:#ffa028;border:0;padding:4px 8px;cursor:pointer;min-height:28px}
#term .cl{display:flex;gap:6px;padding:6px 10px;border-bottom:1px solid #332000;align-items:center}#term .cl label{color:#fff}#term input{flex:1;background:#000;color:#fff;border:1px solid #664000;font:15px inherit;font-family:inherit;padding:6px 8px;text-transform:uppercase}
#term .fk{display:flex;gap:4px;padding:6px 10px;flex-wrap:wrap}#term .fk button{background:#d9b000;color:#000;border:0;font:700 12px inherit;font-family:inherit;padding:5px 9px;cursor:pointer;min-height:30px}#term .fk button.on{background:#fff}
#term .bd{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:0}#term .mn{overflow:auto;padding:8px 10px}#term .tk{border-left:1px solid #332000;padding:10px;overflow:auto}
#term table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}#term th{color:#fff;text-align:right;font-weight:400;border-bottom:1px solid #553300;padding:3px 6px;white-space:nowrap}#term th:nth-child(-n+2),#term td:nth-child(-n+2){text-align:left}
#term td{text-align:right;padding:3px 6px;white-space:nowrap;border-bottom:1px solid #1a1000}#term tr.r{cursor:pointer}#term tr.r:hover td{background:#1c1200}#term tr.sel td{background:#2a1a00}
#term .up{color:#3fd06a}#term .dn{color:#ff4d4d}#term .w{color:#fff}#term .c{color:#30d0ff}#term .dim{color:#8a6a30}#term h3{color:#fff;font-size:13px;margin:4px 0 6px;font-weight:700}
#term .tk .row{display:flex;justify-content:space-between;margin:3px 0}#term .tk .sides{display:flex;gap:6px;margin:8px 0}#term .tk .sides button{flex:1;padding:8px;border:1px solid #664000;background:#000;color:#ffa028;font:700 13px inherit;font-family:inherit;cursor:pointer}
#term .tk .sides button.on.b{background:#1f6b35;color:#fff}#term .tk .sides button.on.s{background:#8a1f1f;color:#fff}#term .tk .go{width:100%;background:#ffa028;color:#000;border:0;padding:10px;font:700 14px inherit;font-family:inherit;cursor:pointer;margin-top:8px}
#term .msg{padding:4px 10px;color:#fff;min-height:22px;border-top:1px solid #332000}#term .ft{padding:3px 10px;color:#8a6a30;font-size:11px}
@media(max-width:760px){#term .bd{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto}#term .tk{border-left:0;border-top:1px solid #332000;max-height:44vh}}
</style>
<div class="hd"><b>USC MARSHALL TRADING LAB</b><span id="tClk"></span><span id="tMkt"></span><span id="tPnl"></span><span id="tDv"></span><span class="sp"></span><button data-sp="1">1×</button><button data-sp="10">10×</button><button data-sp="60">60×</button><button id="tX">EXIT &lt;MENU&gt;</button></div>
<div class="cl"><label for="tcmd">&gt;</label><input id="tcmd" autocomplete="off" spellcheck="false" placeholder="ALLQ · GOVT · PORT · NEWS · CURV · DES HFT31 · BUY HFT31 5 · SELL UST10 10 · HELP   then &lt;GO&gt; (Enter)"></div>
<div class="fk">${['ALLQ','GOVT','PORT','NEWS','CURV','DES','OPEN','HELP'].map(k=>`<button data-k="${k}">${k}</button>`).join('')}</div>
<div class="bd"><div class="mn" id="tMain"></div><div class="tk" id="tTk"></div></div><div class="msg" id="tMsg"></div>
<div class="ft">SIMULATED MARKET FOR A GAME, NOT MARKET DATA. UST curve seeded from FRED constant-maturity yields (${esc(ASOF)}); credit spreads seeded from ICE BofA OAS by rating (${esc(OASOF)}). Corporate issuers are fictional. Paper book: no real money.</div>`;
document.body.appendChild(term);
const T$=id=>term.querySelector('#'+id);let scr='ALLQ',sel='HFT31',side=1,size=5,lastMsg='';
function rowQ(b){const q=quote(b),y0=MK.open0&&MK.open0[b.id]!=null?MK.open0[b.id]:q.y;const ch=(q.y-y0)*100;const p=MK.pos[b.id];
  return`<tr class="r${b.id===sel?' sel':''}" data-id="${b.id}"><td class="w">${b.id}</td><td>${esc(b.name)}</td><td>${b.cpn.toFixed(3)}</td><td>${String(b.mm).padStart(2,'0')}/${b.my}</td><td class="c">${b.rtg}</td><td class="w">${pxs(b,q.bid)}</td><td class="w">${pxs(b,q.ask)}</td><td>${q.by.toFixed(3)}</td><td>${b.rtg==='UST'?'—':q.sp.toFixed(0)}</td><td class="${ch>0.05?'dn':ch<-0.05?'up':''}">${ch>=0?'+':''}${ch.toFixed(1)}</td><td>${q.dur.toFixed(2)}</td><td class="${p?(p.q>0?'up':'dn'):'dim'}">${p?(p.q>0?'+':'')+p.q:'—'}</td></tr>`;}
const HEAD='<tr><th>SEC</th><th>ISSUER</th><th>CPN</th><th>MAT</th><th>RTG</th><th>BID</th><th>ASK</th><th>BID YLD</th><th>OAS bp</th><th>CHG bp</th><th>DUR</th><th>POS MM</th></tr>';
function render(){const m=T$('tMain');const g=pnl();
  T$('tClk').textContent=G.fmtTime(S.gt)+' PT';T$('tMkt').textContent=marketOpen()?'● MARKET OPEN':'◐ AFTER-HOURS · 3× wider spreads · regular session 5:00am–2:00pm PT Mon–Fri';T$('tPnl').textContent='P&L '+fmt$(g.tot);T$('tDv').textContent='DV01 '+fmt$(g.dv);
  term.querySelectorAll('.fk button').forEach(b=>b.classList.toggle('on',b.dataset.k===scr));
  if(scr==='ALLQ')m.innerHTML='<h3>ALLQ · CREDIT & RATES MONITOR</h3><table>'+HEAD+BONDS.map(rowQ).join('')+'</table><p class="dim">Click a line to load the ticket. Changes are vs. today\'s open. UST prices in 32nds.</p>';
  else if(scr==='GOVT'){const rows=TEN.map((t,i)=>{const y=ust(t),c=(y-BASE[i])*100;return`<tr><td class="w">${t<1?'3M':t+'Y'}</td><td>${esc(TK[i])}</td><td class="w">${y.toFixed(3)}</td><td>${BASE[i].toFixed(3)}</td><td class="${c>0.05?'dn':c<-0.05?'up':''}">${c>=0?'+':''}${c.toFixed(1)}</td></tr>`;}).join('');
    const s=(a,b)=>((ust(b)-ust(a))*100).toFixed(1);
    m.innerHTML=`<h3>GOVT · US TREASURY ACTIVES</h3><table><tr><th>TENOR</th><th>FRED SERIES</th><th>YLD</th><th>FRED CLOSE ${esc(ASOF)}</th><th>CHG bp</th></tr>${rows}</table><h3 style="margin-top:12px">CURVE</h3><table><tr><th>SPREAD</th><th></th><th>bp</th></tr><tr><td class="w">2s10s</td><td></td><td>${s(2,10)}</td></tr><tr><td class="w">5s30s</td><td></td><td>${s(5,30)}</td></tr><tr><td class="w">3m10y</td><td></td><td>${s(0.25,10)}</td></tr></table>`;}
  else if(scr==='PORT'){const ids=Object.keys(MK.pos);const rows=ids.map(id=>{const p=MK.pos[id],b=BY[id],q=quote(b);const mark=p.q>0?q.bid:q.ask;const un=(mark-p.avg)*p.q*1e4;return`<tr class="r" data-id="${id}"><td class="w">${id}</td><td>${esc(b.name)}</td><td class="${p.q>0?'up':'dn'}">${p.q>0?'+':''}${p.q}</td><td>${pxs(b,p.avg)}</td><td class="w">${pxs(b,mark)}</td><td class="${un>=0?'up':'dn'}">${fmt$(un)}</td><td>${fmt$(q.dv01*p.q)}</td></tr>`;}).join('');
    m.innerHTML=`<h3>PORT · PAPER BOOK</h3><table><tr><th>SEC</th><th>ISSUER</th><th>POS MM</th><th>AVG</th><th>MARK</th><th>UNREAL</th><th>DV01</th></tr>${rows||'<tr><td colspan="7" class="dim">Flat. Type BUY HFT31 5 or click a line in ALLQ.</td></tr>'}</table>
     <table style="margin-top:10px;max-width:420px"><tr><td class="w">Unrealized</td><td></td><td>${fmt$(g.un)}</td></tr><tr><td class="w">Realized</td><td></td><td>${fmt$(g.real)}</td></tr><tr><td class="w">Carry (cpn − repo)</td><td></td><td>${fmt$(g.carry)}</td></tr><tr><td class="w">TOTAL</td><td></td><td class="${g.tot>=0?'up':'dn'}">${fmt$(g.tot)}</td></tr><tr><td class="w">Book DV01</td><td></td><td>${fmt$(g.dv)}</td></tr><tr><td class="w">Limits</td><td></td><td>50MM/line · $150k DV01</td></tr><tr><td class="w">Trades</td><td></td><td>${MK.trades}</td></tr></table>`;}
  else if(scr==='NEWS')m.innerHTML='<h3>NEWS · TOP HEADLINES [SIMULATED]</h3>'+(MK.news.length?MK.news.map(n=>`<div style="padding:4px 0;border-bottom:1px solid #1a1000"><span class="c">${esc(G.fmtTime(n[0]))}</span> <span class="w">${esc(n[1])}</span></div>`).join(''):'<p class="dim">No headlines yet. News crosses during market hours.</p>');
  else if(scr==='CURV'){m.innerHTML='<h3>CURV · UST CURVE NOW vs FRED CLOSE</h3><canvas id="tCv" style="width:100%;height:320px;display:block"></canvas><p class="dim">Amber: live sim. Grey dashed: FRED close '+esc(ASOF)+'.</p>';drawCurve();}
  else if(scr==='DES'){const b=BY[sel],q=quote(b);m.innerHTML=`<h3>DES · ${b.id}</h3><table style="max-width:520px">${[['Issuer',b.name+(b.rtg==='UST'?'':' (fictional)')],['Ticker',b.tk],['Sector',b.sec],['Rating (sim)',b.rtg],['Coupon',b.cpn.toFixed(3)+'% semi-annual'],['Maturity',String(b.mm).padStart(2,'0')+'/15/'+b.my],['Years to maturity',q.T.toFixed(2)],['Mid price',pxs(b,q.mid)],['Mid yield',q.y.toFixed(3)+'%'],['OAS vs UST',b.rtg==='UST'?'—':q.sp.toFixed(0)+' bp'],['Mod. duration',q.dur.toFixed(2)],['DV01 per 1MM','$'+q.dv01.toFixed(0)],['Bid/ask (yield)',(HS[b.rtg]*2).toFixed(1)+' bp']].map(r=>`<tr><td class="w">${esc(r[0])}</td><td></td><td>${esc(r[1])}</td></tr>`).join('')}</table>`;}
  else m.innerHTML=`<h3>HELP</h3><table style="max-width:620px">${[['ALLQ','All quotes: Treasuries + corporate credit'],['GOVT','Treasury curve vs. FRED close'],['PORT','Positions, P&L, DV01, carry'],['NEWS','Headlines that move the market'],['CURV','Yield curve chart'],['DES <SEC>','Bond description, e.g. DES HFT31'],['BUY <SEC> <MM>','Buy at the ask, e.g. BUY TRJ34 5'],['SELL <SEC> <MM>','Sell at the bid (shorts allowed)'],['OPEN','Skip ahead to the next 5:00am market open'],['SPEED 1|10|60','Game-time speed while you watch'],['EXIT','Back to Fertitta Hall']].map(r=>`<tr><td class="w">${esc(r[0])}</td><td></td><td style="text-align:left">${esc(r[1])}</td></tr>`).join('')}</table><p class="dim">Price = PV of semi-annual coupons at (UST interpolated + OAS). P&L marks longs at the bid and shorts at the ask. Carry accrues coupon minus repo (3M bill + 10bp). Make +$25,000 for the mission.</p>`;
  m.querySelectorAll('tr.r').forEach(tr=>tr.onclick=()=>{sel=tr.dataset.id;renderTicket();render();});
  T$('tMsg').textContent=lastMsg;renderTicketPx();}
function drawCurve(){const cv=T$('tCv');if(!cv)return;const w=cv.clientWidth,h=cv.clientHeight;cv.width=w*devicePixelRatio;cv.height=h*devicePixelRatio;const g=cv.getContext('2d');g.scale(devicePixelRatio,devicePixelRatio);
  const ys=TEN.map(ust).concat(BASE);const lo=Math.min(...ys)-0.1,hi=Math.max(...ys)+0.1;const X=t=>40+Math.sqrt(t/30)*(w-60),Y=v=>h-24-(v-lo)/(hi-lo)*(h-40);
  g.strokeStyle='#332000';g.fillStyle='#8a6a30';g.font='11px monospace';for(let v=Math.ceil(lo*10)/10;v<=hi;v+=0.1){g.beginPath();g.moveTo(40,Y(v));g.lineTo(w-10,Y(v));g.stroke();g.fillText(v.toFixed(1),4,Y(v)+4);}
  TEN.forEach(t=>g.fillText(t<1?'3M':t+'Y',X(t)-8,h-6));
  g.setLineDash([5,4]);g.strokeStyle='#777';g.beginPath();TEN.forEach((t,i)=>i?g.lineTo(X(t),Y(BASE[i])):g.moveTo(X(t),Y(BASE[i])));g.stroke();g.setLineDash([]);
  g.strokeStyle='#ffa028';g.lineWidth=2;g.beginPath();TEN.forEach((t,i)=>i?g.lineTo(X(t),Y(ust(t))):g.moveTo(X(t),Y(ust(t))));g.stroke();TEN.forEach(t=>{g.fillStyle='#ffa028';g.beginPath();g.arc(X(t),Y(ust(t)),3,0,7);g.fill();});}
function renderTicket(){const b=BY[sel];T$('tTk').innerHTML=`<h3>TICKET · ${b.id}</h3><div class="dim">${esc(b.name)} ${b.cpn.toFixed(3)} ${String(b.mm).padStart(2,'0')}/${b.my} · ${b.rtg}</div>
  <div class="sides"><button class="b${side>0?' on':''}" data-s="1">BUY</button><button class="s${side<0?' on':''}" data-s="-1">SELL</button></div>
  <div class="row"><span class="w">Size (MM face)</span><input id="tSz" type="number" min="0.1" max="50" step="0.5" value="${size}" style="width:90px;flex:none"></div>
  <div class="row"><span>Price</span><span class="w" id="tkPx"></span></div><div class="row"><span>Yield</span><span class="w" id="tkY"></span></div><div class="row"><span>OAS</span><span id="tkS"></span></div><div class="row"><span>Trade DV01</span><span id="tkD"></span></div><div class="row"><span>Notional</span><span id="tkN"></span></div><div class="row"><span>Position</span><span id="tkP"></span></div>
  <button class="go" id="tGo">EXECUTE &lt;GO&gt;</button>`;
  T$('tTk').querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>{side=+x.dataset.s;renderTicket();});T$('tSz').oninput=e=>{size=parseFloat(e.target.value)||0;renderTicketPx();};
  T$('tGo').onclick=()=>{lastMsg=trade(sel,side,size);render();};renderTicketPx();}
function renderTicketPx(){const b=BY[sel];if(!b||!T$('tkPx'))return;const q=quote(b);const p=side>0?q.ask:q.bid;T$('tkPx').textContent=pxs(b,p);T$('tkY').textContent=(side>0?q.ay:q.by).toFixed(3)+'%';T$('tkS').textContent=b.rtg==='UST'?'—':q.sp.toFixed(0)+' bp';
  T$('tkD').textContent=fmt$(q.dv01*size);T$('tkN').textContent=fmt$(p/100*size*1e6);const ps=MK.pos[sel];T$('tkP').textContent=ps?(ps.q>0?'+':'')+ps.q+'MM @ '+pxs(b,ps.avg):'flat';}
function cmd(raw){const c=raw.trim().toUpperCase().split(/\s+/);if(!c[0])return;const k=c[0];
  if(['ALLQ','GOVT','PORT','NEWS','CURV','HELP'].includes(k)){scr=k;lastMsg='';}
  else if(k==='DES'){if(c[1]&&BY[c[1]])sel=c[1];scr='DES';renderTicket();}
  else if(k==='BUY'||k==='SELL'){if(!BY[c[1]]){lastMsg='Unknown security. Try ALLQ for the list.';}else{sel=c[1];side=k==='BUY'?1:-1;size=parseFloat(c[2])||size;renderTicket();lastMsg=trade(sel,side,size);}}
  else if(k==='OPEN'){if(marketOpen())lastMsg='Market is already open.';else{let m=S.gt;do{m+=1;}while(!marketOpen(m));G.advance(m-S.gt);step();lastMsg='Skipped to the open: '+G.fmtTime(S.gt)+'.';}}
  else if(k==='SPEED'){G.setSpeed([1,10,60].includes(+c[1])?+c[1]:1);lastMsg='Speed '+(c[1]||1)+'×';}
  else if(k==='EXIT'||k==='MENU'){closeTerm();return;}
  else if(BY[k]){sel=k;scr='DES';renderTicket();}
  else lastMsg='Unknown function '+k+'. Type HELP <GO>.';
  G.termScr=scr;render();}
T$('tcmd').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){cmd(e.target.value);e.target.value='';}if(e.key==='Escape')closeTerm();});
term.querySelectorAll('.fk button').forEach(b=>b.onclick=()=>{if(b.dataset.k==='DES')cmd('DES '+sel);else cmd(b.dataset.k);});
term.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{G.setSpeed(+b.dataset.sp);lastMsg='Speed '+b.dataset.sp+'×';render();});
T$('tX').onclick=()=>closeTerm();
let tInt=null;
G.terminal=()=>{if(S.stinky){toast('The student at the next terminal asks you to leave. Politely, but firmly.');return;}term.classList.add('on');G.termOpen=true;G.termScr=scr;G.setUI(true);G.timeRunsInUI=true;renderTicket();render();tInt=setInterval(render,600);setTimeout(()=>T$('tcmd').focus(),50);
  if(!marketOpen())lastMsg='After-hours: you can still trade, but spreads are 3× wider and the market barely moves. Type OPEN to skip to the 5:00am open, or use 60×.';render();};
function closeTerm(){term.classList.remove('on');G.termOpen=false;G.setUI(false);G.timeRunsInUI=false;clearInterval(tInt);G.setSpeed(1);G.save();}
G.closeTerm=closeTerm;

/* ===================== COLISEUM GAME ===================== */
G.coliseum=()=>{dlg('LA Memorial Coliseum','Home of Trojan football since 1923',`<p>USC vs. UCLA. The student section is already standing. The Spirit of Troy is warming up in the tunnel.</p><p class="note">Student ticket: free with your Sports Pass. The full game takes about 3½ hours of game time. Simulated game, not a real result.</p>`,[{t:'Find your seat',gold:true,fn:()=>{footballGame();return'keep';}},{t:'Leave',alt:true}]);};
function footballGame(){const st={q:1,clk:900,usc:0,ucla:0,pos:'USC',yl:25,down:1,togo:10,log:[],over:false,auto:false,half:false};
  const ylTxt=()=>st.yl<50?(st.pos+' '+st.yl):st.yl===50?'50':((st.pos==='USC'?'UCLA':'USC')+' '+(100-st.yl));
  const ord=['1st','2nd','3rd','4th'];
  const log=t=>{st.log.unshift(t);if(st.log.length>60)st.log.pop();};
  const change=(yl)=>{st.pos=st.pos==='USC'?'UCLA':'USC';st.yl=yl;st.down=1;st.togo=10;};
  const score=(team,pts,why)=>{st[team.toLowerCase()]+=pts;log('<b>'+(team==='USC'?'TOUCHDOWN TROJANS':why)+'</b> '+st.usc+'–'+st.ucla);
    if(team==='USC'){G.sfx('cheer');G.addSpirit(2);if(pts>=6)log('Traveler gallops around the Coliseum. The Spirit of Troy plays "Conquest."');}};
  function play(call){if(st.over)return;const usc=st.pos==='USC';if(!call)call=st.down===3&&st.togo>7?'deep':Math.random()<0.45?'run':Math.random()<0.75?'short':'deep';
    const pre=st.pos+' '+ord[st.down-1]+' & '+(st.yl+st.togo>=100?'Goal':st.togo)+' at '+ylTxt()+': ';
    if(st.down===4){if(st.yl>=63){const dist=100-st.yl+17;const pr=clamp(1.18-dist/58,0.25,0.97);const good=Math.random()<pr;log(pre+dist+'-yard field goal '+(good?'is GOOD.':'is NO GOOD.'));if(good)score(st.pos,3,'UCLA field goal');change(good?25:100-st.yl);tick(6);return render();}
      if(!(st.togo<=2&&st.yl>=40)){const land=st.yl+38+Math.round(Math.random()*12);log(pre+'Punt.'+(land>=100?' Touchback.':''));change(land>=100?20:100-land);tick(10);return render();}}
    const k=usc?1:0.92;let g=0,txt='',clockUse=0;const r=Math.random();
    if(call==='run'){if(r<0.015*(2-k)){txt='FUMBLE, recovered by the defense!';change(100-st.yl);tick(30);log(pre+txt);return render();}g=Math.round(-2+Math.random()*10*k+(Math.random()<0.06?20+Math.random()*40:0));txt='Run for '+g+'.';clockUse=35;}
    else if(call==='short'){if(r<0.02*(2-k)){txt='INTERCEPTED!';change(100-st.yl-8);tick(15);log(pre+txt);return render();}if(r<0.68*k){g=Math.round(3+Math.random()*10);txt='Short pass complete for '+g+'.';clockUse=32;}else{txt='Incomplete.';clockUse=6;}}
    else{if(r<0.05*(2-k)){txt='Deep shot INTERCEPTED!';change(100-st.yl-25>0?Math.max(5,100-st.yl-25):20);tick(10);log(pre+txt);return render();}if(r<0.33*k){g=Math.round(20+Math.random()*40);txt='Deep shot COMPLETE for '+g+'!';clockUse=12;}else{txt='Deep shot incomplete.';clockUse=6;}}
    st.yl+=g;log(pre+txt);
    if(st.yl>=100){const pat=Math.random()<0.96;score(st.pos,pat?7:6,'UCLA touchdown');change(25);}
    else if(st.yl<=0){log('Safety!');score(st.pos==='USC'?'UCLA':'USC',2,'Safety');change(35);}
    else if(g>=st.togo){st.down=1;st.togo=Math.min(10,100-st.yl);}else{st.down++;st.togo-=g;if(st.down>4){log('Turnover on downs.');change(100-st.yl);}}
    tick(clockUse);render();}
  function tick(s){st.clk-=s+Math.round(Math.random()*8);if(st.clk<=0){st.q++;st.clk=900;if(st.q===3){log('<b>HALFTIME.</b> The Spirit of Troy takes the field.');change(25);st.pos='UCLA';}
    if(st.q===5){if(st.usc===st.ucla){const w=Math.random()<0.55?'USC':'UCLA';st[w.toLowerCase()]+=3;log('<b>OVERTIME</b>: '+w+' wins it on a field goal.');}end();}}}
  function end(){st.over=true;st.auto=false;const won=st.usc>st.ucla;log('<b>FINAL: USC '+st.usc+', UCLA '+st.ucla+'.</b> '+(won?'The Victory Bell stays cardinal.':'Brutal. The walk back down Trousdale is quiet.'));G.complete('game');G.advance(210);G.addSpirit(won?10:3);if(won)G.sfx('fanfare');render();}
  function render(){if(!document.getElementById('cgSB'))return;$('cgSB').innerHTML=`<div class="tm"><b>${st.usc}</b><span>USC ${st.pos==='USC'&&!st.over?'●':''}</span></div><div class="mid">${st.over?'<b>FINAL</b>':`<b>${st.q>4?'OT':['1ST','2ND','3RD','4TH'][st.q-1]+' QTR'}</b>${Math.floor(st.clk/60)}:${String(Math.max(0,st.clk%60)).padStart(2,'0')}`}<div style="font-size:13px">${st.over?'':esc(ord[st.down-1]+' & '+st.togo+' · '+ylTxt())}</div></div><div class="tm"><b>${st.ucla}</b><span>UCLA ${st.pos==='UCLA'&&!st.over?'●':''}</span></div>`;
    $('pbp').innerHTML=st.log.map(l=>'<div>'+l+'</div>').join('');
    const usc=st.pos==='USC'&&!st.over;$('cgCalls').style.display=usc?'':'none';$('cgNext').style.display=!usc&&!st.over?'':'none';$('cgAuto').textContent=st.auto?'Stop auto-sim (F)':'Auto-sim (F)';}
  dlg('USC vs. UCLA','LA Memorial Coliseum',`<div class="sb" id="cgSB"></div><div id="pbp"></div>
    <div class="opts" id="cgCalls"><p style="margin:0">You're yelling plays from the student section. The offensive coordinator… agrees?</p><button class="btn" data-c="run">Run it</button><button class="btn" data-c="short">Short pass</button><button class="btn" data-c="deep">Deep shot</button></div>
    <div class="opts" style="margin-top:8px"><button class="btn" id="cgNext">Next play (N)</button><button class="btn alt" id="cgAuto">Auto-sim (F)</button><button class="btn gold" id="cgCheer">Cheer, Fight On ✌ (G)</button><button class="btn alt" id="cgLeave">Leave the stadium</button></div>`);
  $('dlgB').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>play(b.dataset.c));$('cgNext').onclick=()=>play();
  const auto=()=>{st.auto=!st.auto;render();const loop=()=>{if(!st.auto||st.over||!document.getElementById('cgSB'))return;play();setTimeout(loop,650);};loop();};$('cgAuto').onclick=auto;
  $('cgCheer').onclick=()=>{G.sfx('cheer');G.addSpirit(0.5);log('You lead a "Fight On" chant. Section 26 joins in.');render();};
  $('cgLeave').onclick=()=>{if(!st.over){G.advance(Math.round((st.q-1)*50));toast('You left early. Traffic on Figueroa is still terrible.');}G.closeDlg();};
  G.mgKey=k=>{if(k==='KeyN')play();if(k==='KeyF')auto();if(k==='KeyG')$('cgCheer').click();};
  G.onDlgClose=()=>{st.auto=false;G.mgKey=null;};log('Kickoff! USC receives.');render();}

/* ===================== CHALK TROUSDALE ===================== */
const chalkSpot=PL.trousdale;let decal=null;
function placeDecal(src){const img=new Image();img.onload=()=>{const t=new THREE.Texture(img);t.needsUpdate=true;if(!decal){decal=new THREE.Mesh(new THREE.PlaneGeometry(5,5),new THREE.MeshLambertMaterial({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-4}));decal.rotation.x=-Math.PI/2;decal.position.set(chalkSpot.x,0.14,chalkSpot.z-3);decal.receiveShadow=true;scene.add(decal);}else{decal.material.map=t;decal.material.needsUpdate=true;}};img.src=src;}
try{const s=localStorage.getItem('uscsim_chalk');if(s)placeDecal(s);}catch(e){}
G.chalk=()=>{const COLS=['#990000','#ffcc00','#ffffff','#ff8fb8','#7cc7ff','#8ee07a','#1a1a1a'];let col=COLS[1],tool='chalk',sz=14;const undo=[];
  dlg('Chalk Trousdale','Trousdale Parkway',`<canvas id="chalkc" width="512" height="512"></canvas>
   <div class="grid2" style="margin-top:10px"><span>Color</span><div class="sw" id="chC">${COLS.map(c=>`<button aria-label="color ${c}" data-c="${c}" style="background:${c}" class="${c===col?'on':''}"></button>`).join('')}</div>
   <span>Tool</span><div class="seg" id="chT"><button data-t="chalk" class="on">Chalk</button><button data-t="spray">Spray</button><button data-t="erase">Eraser</button></div>
   <span>Size</span><div class="seg" id="chS"><button data-s="7">S</button><button data-s="14" class="on">M</button><button data-s="28">L</button></div></div>`,
   [{t:'Undo',alt:true,fn:()=>{if(undo.length)g.putImageData(undo.pop(),0,0);return'keep';}},{t:'Fresh slab',alt:true,fn:()=>{undo.push(g.getImageData(0,0,512,512));g.clearRect(0,0,512,512);return'keep';}},
    {t:'Done, leave it on Trousdale',gold:true,fn:()=>{const url=cv.toDataURL('image/png');placeDecal(url);try{localStorage.setItem('uscsim_chalk',url);}catch(e){}G.advance(30);G.complete('chalk');G.addSpirit(3);toast('Your chalk art is on Trousdale. Someone already took a photo of it.');}},{t:'Cancel',alt:true}]);
  const cv=$('chalkc'),g=cv.getContext('2d');try{const s=localStorage.getItem('uscsim_chalk');if(s){const im=new Image();im.onload=()=>g.drawImage(im,0,0);im.src=s;}}catch(e){}
  const seg=(id,a,f)=>$(id).querySelectorAll('button').forEach(b=>b.onclick=()=>{$(id).querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');f(b.dataset[a]);});
  seg('chC','c',v=>col=v);seg('chT','t',v=>tool=v);seg('chS','s',v=>sz=+v);
  let down=false,lx=0,ly=0;const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*512,(e.clientY-r.top)/r.height*512];};
  const dab=(x,y)=>{if(tool==='erase'){g.save();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(x,y,sz,0,7);g.fill();g.restore();return;}
    g.fillStyle=col;const n=tool==='spray'?sz*2:sz*1.4;for(let i=0;i<n;i++){const a=Math.random()*7,rr=Math.random()*(tool==='spray'?sz*1.6:sz*0.75);g.globalAlpha=tool==='spray'?0.35:0.5;g.fillRect(x+Math.cos(a)*rr,y+Math.sin(a)*rr,tool==='spray'?1.4:2.4,tool==='spray'?1.4:2.4);}g.globalAlpha=1;};
  cv.addEventListener('pointerdown',e=>{undo.push(g.getImageData(0,0,512,512));if(undo.length>20)undo.shift();down=true;[lx,ly]=pos(e);dab(lx,ly);cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{if(!down)return;const[x,y]=pos(e);const d=Math.hypot(x-lx,y-ly),n=Math.max(1,Math.floor(d/3));for(let i=1;i<=n;i++)dab(lx+(x-lx)*i/n,ly+(y-ly)*i/n);lx=x;ly=y;});
  cv.addEventListener('pointerup',()=>down=false);};

/* ===================== PHONE ===================== */
const phoneBtn=document.createElement('button');phoneBtn.className='btn gold';phoneBtn.id='bPhone';phoneBtn.textContent='Phone (P)';$('topr').insertBefore(phoneBtn,$('bTodo'));
S.msgs=S.msgs||[];S.msgSeen=S.msgSeen||{};
const TEXTS=[[9,'palms_dulce','Housemate (Palms)',"Dulce run? Grab me a burrito, I'll Venmo you."],[11.5,'ta','Marshall Trading Lab',"Paper-trading competition is live on the lab terminals. +$25k P&L and you're on the leaderboard."],
 [16,'aug1','Auggie Rose','rocks?? im at rocks. come to rocks'],[18.5,'aug2','Auggie Rose','update: still at rocks'],[20.5,'tyler','Tyler (Sigma Chi)',"Party at the house tonight, 9pm. Don't be weird at the door."],[23.5,'door','Housemate (Palms)','if ur out late the front door sticks, just kick it']];
function text(from,body){S.msgs.unshift({from,body,t:S.gt,read:false});if(S.msgs.length>40)S.msgs.length=40;toast('New text from '+from);G.sfx('ding');badge();}
G.text=text;
function badge(){const n=S.msgs.filter(m=>!m.read).length;phoneBtn.textContent=n?'Phone (P) · '+n:'Phone (P)';}badge();
let lastH=G.hour();
G.hooks.push(()=>{const h=G.hour(),day=Math.floor(S.gt/1440);if(h!==lastH){for(const[th,id,from,body]of TEXTS){const crossed=lastH<=h?(lastH<th&&h>=th):(lastH<th||h>=th);if(crossed&&S.msgSeen[id]!==day){S.msgSeen[id]=day;text(from,body);}}
  const soon=W.weatherAt(S.gt+180);if(soon.rain>0.1&&!(G.wx&&G.wx.rain>0.05)&&S.msgSeen.rain!==day){S.msgSeen.rain=day;text('Housemate (Palms)',"It's about to rain. In LA. Bring a jacket, 28th St turns into a river.");}
  lastH=h;}});
function phone(app){if(app&&G.appHandlers&&G.appHandlers[app]){G.appHandlers[app]();return;}const apps=[['bank','Bank'],['msgs','Messages'],['wx','Weather'],['gig','TrojanEats'],['map','Map'],['todo','Missions']].concat(G.extraApps||[]);
  const home=`<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${apps.map(a=>`<button class="btn ${a[0]==='gig'?'gold':''}" data-app="${a[0]}" style="min-height:74px">${esc(a[1])}${a[0]==='msgs'&&S.msgs.some(m=>!m.read)?' ●':''}</button>`).join('')}</div>`;
  let body=home,title='Phone',sub=G.fmtTime(S.gt);
  if(app==='bank'){title='Cardinal Bank';sub='Checking ····'+String(1000+(S.char.name.length*137)%9000).slice(-4);
    body=`<p style="font:700 34px Oswald;margin:0">${money(S.money)}</p><p class="note" style="margin:0 0 10px">Available balance</p><div class="list">${(S.tx||[]).slice(0,25).map(t=>`<div class="li"><div class="t"><b>${esc(t[2])}</b><small>${esc(G.fmtTime(t[0]))}</small></div><b style="color:${t[1]>=0?'#7fc65a':'#ff8a8a'}">${t[1]>=0?'+':'−'}${money(Math.abs(t[1]))}</b></div>`).join('')||'<p class="note">No transactions yet.</p>'}</div>`;}
  if(app==='msgs'){title='Messages';S.msgs.forEach(m=>m.read=true);badge();body=`<div class="list">${S.msgs.map(m=>`<div class="li"><div class="t"><b>${esc(m.from)}</b><small>${esc(m.body)}</small></div><small>${esc(G.fmtTime(m.t))}</small></div>`).join('')||'<p class="note">No messages yet.</p>'}</div>`;}
  if(app==='wx'){title='Weather';sub='Los Angeles · University Park';const rows=[];for(let i=0;i<12;i++){const w=W.weatherAt(S.gt+i*60);rows.push(`<div class="li"><b>${esc(i?G.fmtTime(Math.floor((S.gt+i*60)/60)*60):'Now')}</b><span>${esc(W.WCODE[w.code]||'—')}</span><b>${Math.round(w.T)}°F</b></div>`);}
    body=`<div class="list">${rows.join('')}</div><p class="note">${G.wx&&G.wx.live?'Source: Open-Meteo forecast'+(G.liveWx?' (live)':' (baked at last build)'):'Outside the forecast window: typical December weather.'}</p>`;}
  if(app==='gig'){title='TrojanEats';sub='Delivery gig';body=G.gig?`<p>Active order: <b>${esc(G.gig.item)}</b> from ${esc(G.gig.from.n)} to ${esc(G.gig.to.n)}.</p>`:`<p>Pick up food and deliver it around campus. Faster delivery, bigger tip. A bike (B) helps a lot.</p><p class="note">Pay: base fare by distance plus a tip that drops as the clock runs.</p>`;}
  if(app==='map'){G.openMap();return;}if(app==='todo'){G.closeDlg();G.actions.KeyL();return;}
  const opts=app?[{t:'Home',alt:true,fn:()=>{phone();return'keep';}}]:[{t:'Put phone away',alt:true}];
  if(app==='gig'&&!G.gig)opts.unshift({t:'Accept next order',gold:true,fn:()=>{startGig();}});if(app==='gig'&&G.gig)opts.unshift({t:'Cancel order',fn:()=>{G.gig=null;toast('Order cancelled. Your rating dips.');}});
  dlg(title,sub,body,opts);$('dlgB').querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>phone(b.dataset.app));}
phoneBtn.onclick=()=>phone();G.actions.KeyP=()=>phone();G.phone=phone;

/* ===================== TROJANEATS DELIVERY GIG ===================== */
const PICK=['tcc','village_sb','ministry','tj','dulce','evk'],DROP=['parkside','palms','row','home','heritage','doheny','leavey','galen','mccarthy','shrine','lyon','jff'];
const ITEMS=['a breakfast burrito','two iced lattes','orange chicken','a chicken bowl','boba ×3','a pesto chicken sandwich','a croissant and a cortado','mandarin orange chicken (again)'];
function startGig(){if(P.inside){toast('Head outside to start delivering.');return;}if(S.stinky){toast('TrojanEats suspended your account after a "hygiene complaint."');return;}
  const from=PL[PICK[Math.floor(Math.random()*PICK.length)]];let to;do{to=PL[DROP[Math.floor(Math.random()*DROP.length)]];}while(to===from);
  const d1=Math.hypot(from.x-P.pos.x,from.z-P.pos.z),d2=Math.hypot(to.x-from.x,to.z-from.z);
  G.gig={on:true,stage:'pick',from,to,item:ITEMS[Math.floor(Math.random()*ITEMS.length)],limit:(d1+d2)/4.6+35,t:0,base:Math.round((3.5+d2/110)*100)/100};
  toast('New order: '+G.gig.item+' from '+from.n+'.','big');G.sfx('ding');}
G.gigHud=()=>{const g=G.gig;const tgt=g.stage==='pick'?g.from:g.to;$('mission').style.display='';$('mt').textContent='TrojanEats · '+(g.stage==='pick'?'Pick up':'Deliver');
  $('mdsc').textContent=(g.stage==='pick'?'Grab '+g.item+' at '+g.from.n:'Bring '+g.item+' to '+g.to.n)+'.';const left=Math.max(0,g.limit-g.t);
  if(P.inside){$('mdist').textContent='Head outside';$('arrow').style.display='none';return;}const d=G.pointArrow(tgt.x,tgt.z);$('mdist').textContent=Math.round(d)+' m · '+Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0')+' left for a full tip';};
G.hooks.push(dt=>{const g=G.gig;if(!g||P.inside)return;g.t+=dt;const tgt=g.stage==='pick'?g.from:g.to;if(Math.hypot(tgt.x-P.pos.x,tgt.z-P.pos.z)<5){
  if(g.stage==='pick'){g.stage='drop';toast('Picked up '+g.item+'. Go!');G.sfx('click');}
  else{const frac=clamp(1-g.t/g.limit,0,1);const tip=Math.round(frac*7*100)/100;G.gig=null;G.earn(g.base+tip,'TrojanEats delivery');toast(frac>0.5?'"You\'re a legend, 5 stars."':frac>0?'"Thanks!" 4 stars.':'"It\'s cold…" 2 stars.');G.addSpirit(0.5);
    setTimeout(()=>{if(!G.gig)toast('Press P → TrojanEats for another order.');},1800);}}});

/* ===================== LYON: BENCH PRESS MINIGAME ===================== */
const prevAct=G.placeAct;
G.placeAct=p=>{if(p.id==='lyon'&&!S.stinky){dlg('Lyon Center','USC Recreation',`<p>Racks are full. Someone's filming a TikTok by the mirrors.</p>`,[{t:'Bench press set (minigame)',gold:true,fn:()=>{bench();return'keep';}},{t:'Run the track (40 min)',fn:()=>{G.advance(40);S.energy-=12;S.hunger-=8;G.addSpirit(2);G.complete('lyon');toast('Ran 5K. Your watch says you\'re a legend.');}},{t:'Pickup basketball (1h)',fn:()=>{G.advance(60);S.energy-=18;S.hunger-=10;G.addSpirit(2);G.complete('lyon');toast(Math.random()<0.6?'Won 2 of 3. The trash talk was elite.':'Got cooked by a Viterbi kid in Crocs.');}},{t:'Shower',fn:()=>G.shower('the Lyon Center')},{t:'Leave',alt:true}]);return;}prevAct(p);};
function bench(){if(S.energy<12){toast('Too tired to lift. Eat or sleep first.');return;}
  dlg('Bench press','Hit Space or tap when the bar is in the green',`<canvas id="mg" width="640" height="480"></canvas><p id="mgt">10 reps. Miss 3 and you're done.</p>`,[{t:'Rack it',alt:true}]);
  const cv=$('mg'),g=cv.getContext('2d');const st={t:0,reps:0,miss:0,y:0,done:false,flash:0,zone:0.18};
  const hit=()=>{if(st.done)return;const ok=Math.abs(st.y-0.5)<st.zone/2;if(ok){st.reps++;st.flash=0.25;G.sfx('click');st.zone=Math.max(0.08,st.zone-0.008);}else{st.miss++;G.sfx('err');}
    if(st.reps>=10||st.miss>=3){st.done=true;G.advance(45);S.energy-=14;S.hunger-=8;G.addSpirit(st.reps>=10?4:1);G.complete('lyon');$('mgt').textContent=st.reps>=10?'10 clean reps. The TikTok guy asked for your split.':st.reps+' reps. Your spotter says "all you."';}};
  cv.addEventListener('pointerdown',hit);G.mgKey=k=>{if(k==='Space'||k==='Enter')hit();};
  let last=performance.now();const loop=now=>{if(!document.body.contains(cv)){G.mgKey=null;return;}const dt=Math.min(0.05,(now-last)/1000);last=now;st.t+=dt*(1+st.reps*0.07);st.y=0.5+0.5*Math.sin(st.t*2.6);
    g.fillStyle='#161616';g.fillRect(0,0,640,480);g.fillStyle='#2a2a2a';g.fillRect(290,40,60,400);g.fillStyle='#2f6b35';g.fillRect(285,40+(0.5-st.zone/2)*400,70,st.zone*400);
    const by=40+st.y*400;g.fillStyle=st.flash>0?'#ffcc00':'#bbb';g.fillRect(140,by-6,360,12);g.fillStyle='#990000';g.fillRect(150,by-34,26,68);g.fillRect(464,by-34,26,68);st.flash-=dt;
    g.fillStyle='#fff';g.font='700 24px Oswald';g.fillText('REPS '+st.reps+'/10',20,34);g.fillText('MISSES '+st.miss+'/3',500,34);if(st.done){g.fillStyle='#ffcc00';g.font='700 32px Oswald';g.textAlign='center';g.fillText(st.reps>=10?'SET COMPLETE':'RACKED',320,250);g.textAlign='left';return;}
    requestAnimationFrame(loop);};requestAnimationFrame(loop);}

/* ===================== LAMP POSTS + FIGHT ON BANNERS ===================== */
G.readyQ.push(()=>{const pts=[];const camp=G.campusPolys;for(const r of W.roadPolys){if(r.t!=='f'||r.w<3)continue;const p=r.p;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],Ln=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=10;s<Ln;s+=30){const f=s/Ln;const nx=-(b[1]-a[1])/Ln,nz=(b[0]-a[0])/Ln;const x=a[0]+(b[0]-a[0])*f+nx*(r.w/2+0.8),z=a[1]+(b[1]-a[1])*f+nz*(r.w/2+0.8);
    if(camp.some(c=>W.pip(x,z,c))&&!W.nearBld(x,z).some(j=>W.pip(x,z,W.bld[j].p)))pts.push([x,z,Math.atan2(b[0]-a[0],b[1]-a[1])]);}}}
  const N=Math.min(pts.length,700);const pole=new THREE.CylinderGeometry(0.07,0.1,4.4,6);pole.translate(0,2.2,0);const head=new THREE.SphereGeometry(0.22,8,6);head.translate(0,4.5,0);
  const ban=new THREE.PlaneGeometry(0.55,1.25);ban.translate(0.35,3.1,0);
  const banT=W.textTex(['FIGHT','ON'],{w:128,h:288,size:44,fg:'#ffcc00',bg:'#990000',font:'Oswald'});
  const headM=new THREE.MeshLambertMaterial({color:0xfff4d6,emissive:0xffd890,emissiveIntensity:0});
  const ims=[[pole,new THREE.MeshLambertMaterial({color:0x1d1d1d})],[head,headM],[ban,new THREE.MeshLambertMaterial({map:banT,side:THREE.DoubleSide})]].map(([g,m])=>{const im=new THREE.InstancedMesh(g,m,N);im.castShadow=true;scene.add(im);return im;});
  const d=new THREE.Object3D();for(let i=0;i<N;i++){d.position.set(pts[i][0],0,pts[i][1]);d.rotation.set(0,pts[i][2],0);d.updateMatrix();ims.forEach(im=>im.setMatrixAt(i,d.matrix));}
  G.hooks.push(()=>{const h=G.hour();headM.emissiveIntensity=(h<6.6||h>17)?1:0;});});
}
