{
'use strict';
const G=window.GAME,W=window.__W;
/* live weather: works when hosted (e.g. GitHub Pages); falls back to the baked forecast where network is blocked */
(async()=>{try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),5000);
  const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=34.0206&longitude=-118.2854&hourly=temperature_2m,weather_code,cloud_cover,precipitation,wind_speed_10m&daily=sunrise,sunset&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FLos_Angeles&past_days=1&forecast_days=7',{signal:ctl.signal});
  if(!r.ok)return;const w=await r.json();const h=w.hourly;Object.assign(W.WX,{start:h.time[0],src:'Open-Meteo (live)',T:h.temperature_2m.map(Math.round),C:h.weather_code,K:h.cloud_cover,P:h.precipitation,W:h.wind_speed_10m.map(Math.round),sun:w.daily.time.map((d,i)=>[d,w.daily.sunrise[i],w.daily.sunset[i]])});G.liveWx=true;}catch(e){}})();
const soon=n=>G.dlg(n,'Coming next update',`<p>This one's being built right now. Check back after the next push.</p>`,[{t:'Close'}]);
G.terminal=G.terminal||(()=>soon('Bloomberg Terminal'));
G.coliseum=G.coliseum||(()=>soon('USC vs. UCLA at the Coliseum'));
G.chalk=G.chalk||(()=>soon('Chalk Trousdale'));
}
