{
'use strict';
/* DRIVING: your own car (parked at Palms). Arcade car physics with grip, handbrake drifts, collisions,
   traffic, tickets, repairs, horn, radio, headlights. No driving after drinking. */
const G=window.GAME,W=window.__W,$=W.$,S=G.S,P=G.P,{scene,clamp,lerp,pip}=W;
const toast=G.toast,dlg=G.dlg,PL=G.PL;const pick=a=>a[Math.floor(Math.random()*a.length)];
const C=S.car=Object.assign({x:null,z:null,head:0,color:'#990000',tickets:0},S.car||{});
const car=new THREE.Group();const body=new THREE.Group();car.add(body);const wheels=[];const fronts=[];
{const L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));const paint=L(C.color);car.userData.paint=paint;
  const b=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;body.add(o);return o;};
  b(1.9,0.62,4.4,paint,0,0.66,0);b(1.66,0.58,2.2,L(0x22303d),0,1.25,-0.25);b(1.7,0.08,2.3,paint,0,1.56,-0.25);
  b(1.95,0.22,0.12,L(0x111111),0,0.48,2.22);b(1.95,0.22,0.12,L(0x111111),0,0.48,-2.22);
  const hl=L(0xfff6d0,{emissive:0xfff2c0,emissiveIntensity:0});car.userData.hl=hl;b(0.42,0.16,0.06,hl,-0.62,0.78,2.21);b(0.42,0.16,0.06,hl,0.62,0.78,2.21);
  const tl=L(0x7a0000,{emissive:0xff0000,emissiveIntensity:0.15});car.userData.tl=tl;b(0.4,0.14,0.06,tl,-0.66,0.8,-2.21);b(0.4,0.14,0.06,tl,0.66,0.8,-2.21);
  const tg=new THREE.CylinderGeometry(0.36,0.36,0.26,14);tg.rotateZ(Math.PI/2);const tm=L(0x161616),rim=L(0xcfcfcf);
  [[-0.92,1.38],[0.92,1.38],[-0.92,-1.38],[0.92,-1.38]].forEach(([x,z],i)=>{const piv=new THREE.Group();piv.position.set(x,0.36,z);const w=new THREE.Group();w.add(new THREE.Mesh(tg,tm));const r=new THREE.Mesh(new THREE.BoxGeometry(0.27,0.5,0.08),rim);w.add(r);w.children.forEach(c=>c.castShadow=true);piv.add(w);car.add(piv);wheels.push(w);if(i<2)fronts.push(piv);});
  const lamp=new THREE.SpotLight(0xfff2d0,0,45,0.5,0.5,1.2);lamp.position.set(0,0.9,2.3);lamp.target.position.set(0,0,12);car.add(lamp);car.add(lamp.target);car.userData.lamp=lamp;}
scene.add(car);
G.readyQ.push(()=>{if(C.x==null){const p=PL.palms;C.x=p.x+5;C.z=p.z-14;C.head=Math.PI/2;}car.position.set(C.x,0,C.z);car.rotation.y=C.head;});
const D={spd:0,steer:0,head:0,slip:0,crashT:0,radio:false};
function enter(){if(S.buzz>=1.5){dlg('Your car','Not tonight',`<p>You've been drinking. Your keys stay in your pocket.</p><p class="note">Campus Cruiser is free, or walk it off.</p>`,[{t:'Call a Campus Cruiser',fn:()=>G.cruiser&&G.cruiser('')},{t:'Walk',alt:true}]);return;}
  if(S.stinky){toast('You sit down. You regret it. The car will never be the same. (You can still drive.)');}
  P.car=true;P.bike=false;P.swing=null;D.spd=0;D.head=car.rotation.y;P.pos.set(car.position.x,0,car.position.z);P.vel.set(0,0,0);G.sfx('click');toast('Engine on. W gas, S brake/reverse, Space handbrake, G horn, R radio, E to get out.');}
function exitCar(){P.car=false;D.spd=0;C.x=car.position.x;C.z=car.position.z;C.head=car.rotation.y;const sx=Math.cos(car.rotation.y)*1.8,sz=-Math.sin(car.rotation.y)*1.8;P.pos.set(car.position.x+sx,0,car.position.z+sz);G.collide(P.pos,0.35);if(D.radio)G.radio();G.save();}
G.hotspots.push({r:3,pos:()=>[car.position.x,car.position.z],label:()=>P.car?'Get out of the car':'Get in your car',fn:()=>P.car?exitCar():enter()});
G.horn=()=>{G.sfx('err');toast(pick(['HONK.','*honk honk*','The fruit cart guy honks back.']));const tc=G.trafficCars||[];};
G.radio=()=>{D.radio=!D.radio;if(D.radio){D.prevMus=S.mus;S.mus=true;toast('Radio: 88.FM "Trojan Drive Time"');}else{S.mus=D.prevMus;toast('Radio off');}};
// on-road check
function onRoad(x,z){const R=W.roadPolys;for(const r of R){if(r.t!=='r')continue;const p=r.p;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];const dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1e-9;const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/L2,0,1);if((x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2<(r.w/2+1)**2)return true;}}return false;}
let roadT=0,road=true,speedT=0,footT=0;
G.driveUpdate=(dt,t,f,s,run)=>{const hb=G.keys.has('Space');const v=D.spd;roadT-=dt;if(roadT<=0){roadT=0.3;road=onRoad(P.pos.x,P.pos.z);}
  let acc=0;if(f>0)acc=f*(v<0?12:7.2*(1-Math.max(0,v)/(road?24:12)));else if(f<0)acc=v>0.5?-11*(-f):-4.5;acc-=Math.sign(v)*(0.4+0.0045*v*v+(road?0:1.6));if(hb)acc-=Math.sign(v)*4;
  if(f===0&&Math.abs(v)<0.3){D.spd=0;acc=0;}D.spd=clamp(v+acc*dt,-6,26);
  const maxSt=0.58/(1+Math.abs(D.spd)*0.07);D.steer=lerp(D.steer,-s*maxSt,Math.min(1,dt*5));
  let yr=D.spd*Math.tan(D.steer)/2.7;const wet=G.wx&&G.wx.rain>0.05;const mu=(wet?0.55:0.95)*9.8*(hb?0.45:1)*(road?1:0.7);const lat=Math.abs(D.spd*yr);
  if(lat>mu){D.slip=Math.min(1,D.slip+dt*3);yr=yr*(hb?1.15:mu/lat);}else D.slip=Math.max(0,D.slip-dt*2);
  D.head+=yr*dt;const hx=Math.sin(D.head)*D.spd,hz=Math.cos(D.head)*D.spd;const k=D.slip*0.85;P.vel.x=lerp(hx,P.vel.x,k);P.vel.z=lerp(hz,P.vel.z,k);P.vel.y=0;P.yaw=D.head;
  if(Math.abs(D.spd)>3&&!G.isDragging)G.cam.cy=lerpAng(G.cam.cy,D.head+Math.PI,Math.min(1,dt*2.2));
  car.position.set(P.pos.x,0,P.pos.z);car.rotation.y=D.head;body.rotation.z=clamp(-D.steer*D.spd*0.012,-0.06,0.06)+D.slip*Math.sign(D.steer)*0.03;body.rotation.x=clamp(-acc*0.004,-0.04,0.04);
  for(const w of wheels)w.rotation.x+=D.spd*dt/0.36;for(const fp of fronts)fp.rotation.y=D.steer;
  const night=G.hour()<6.6||G.hour()>17.2;car.userData.hl.emissiveIntensity=night?1:0;car.userData.lamp.intensity=night?2.2:0;car.userData.tl.emissiveIntensity=acc<-2?1:0.15;
  // tickets: speeding on campus streets, driving on walkways
  const mph=Math.abs(D.spd)*2.237;$('mdist')&&0;speedo(mph,road);
  if(mph>45){speedT+=dt;if(speedT>4){speedT=-20;ticket(mph>60?250:150,'Speeding ('+Math.round(mph)+' mph in a 30). LAPD was parked on Figueroa.');}}else speedT=Math.max(0,speedT-dt);
  if(!road&&Math.abs(D.spd)>2){footT+=dt;if(footT>6){footT=-25;ticket(75,'Driving on a campus walkway. DPS has entered the chat.');}}else footT=Math.max(0,footT-dt*0.5);
  if(D.crashT>0)D.crashT-=dt;};
function ticket(n,why){C.tickets++;S.money-=n;G.logTx&&G.logTx(-n,'Citation');G.sfx('err');toast('🚨 $'+n+' ticket. '+why,'big');}
const lerpAng=(a,b,t)=>{const d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+d*t;};
G.carCollide=()=>{const hit=G.collide(P.pos,1.35);if(hit){const sp=Math.abs(D.spd);if(sp>12&&D.crashT<=0){D.crashT=3;const cost=Math.round(sp*12);S.money-=cost;G.logTx&&G.logTx(-cost,'Body shop');toast('CRUNCH. $'+cost+' of bumper damage.','big');G.sfx('err');}else if(sp>4){toast(pick(['Scraped it.','Curb check.','That\'s going to leave a mark.']));}D.spd*=-0.25;D.slip=0;}
  const tc=G.trafficCars||[];for(const c of tc){const dx=P.pos.x-c.x,dz=P.pos.z-c.z,d=Math.hypot(dx,dz);if(d<2.6&&d>0.01){P.pos.x+=dx/d*(2.6-d);P.pos.z+=dz/d*(2.6-d);if(Math.abs(D.spd)>6&&D.crashT<=0){D.crashT=3;S.money-=180;G.logTx&&G.logTx(-180,'Fender bender');toast('You rear-ended a Prius. $180, exchanged insurance, very awkward.','big');}D.spd*=0.3;c.v=0;}}
  const npcs=G.npcs||[];const vis=G.npcVisN||0;for(let i=0;i<vis;i++){const n=npcs[i];if(Math.hypot(n.x-P.pos.x,n.z-P.pos.z)<2.4&&Math.abs(D.spd)>3){D.spd*=0.2;if(!n.dodged){n.dodged=1;setTimeout(()=>n.dodged=0,4000);toast(pick(['A student dives out of the way. "WATCH IT!"','Someone slaps your hood. Fair.','You brake hard. A tour group stares.']));}}}};
// speedometer
const sp=document.createElement('div');sp.style.cssText='position:fixed;right:14px;bottom:120px;z-index:6;background:rgba(20,8,8,.88);border:2px solid #ffcc00;border-radius:10px;padding:6px 12px;font:700 30px Oswald;color:#fff;display:none;text-align:center;min-width:110px';document.body.appendChild(sp);
function speedo(mph,road){sp.style.display='';sp.innerHTML=Math.round(mph)+'<span style="font:600 12px Inter;color:#ffcc00;display:block">MPH'+(road?'':' · OFF-ROAD')+(D.radio?' · RADIO':'')+'</span>';}
G.hooks.push(()=>{if(!P.car)sp.style.display='none';if(P.inside&&P.car)exitCar();});
// phone app: find / valet the car
G.extraApps=(G.extraApps||[]).concat([['car','My car']]);
G.appHandlers=Object.assign(G.appHandlers||{},{car:()=>{const d=Math.round(Math.hypot(car.position.x-P.pos.x,car.position.z-P.pos.z));
  dlg('My car','Parked '+d+' m away · '+C.tickets+' tickets lifetime',`<p>Your car is waiting where you left it.</p><p class="note">No driving after drinking. Tickets for speeding (over 45 mph) and driving on walkways.</p>`,[{t:'Set a waypoint to it',fn:()=>G.setWaypoint&&G.setWaypoint({x:car.position.x,z:car.position.z,n:'Your car'})},{t:'Valet: bring it to me',pr:'$15',dis:!!P.inside,fn:()=>{if(!G.pay(15,'Valet'))return;G.advance(10);const f=new THREE.Vector3(-Math.sin(G.cam.cy),0,-Math.cos(G.cam.cy));car.position.set(P.pos.x+f.z*3,0,P.pos.z-f.x*3);car.rotation.y=P.yaw;C.x=car.position.x;C.z=car.position.z;C.head=car.rotation.y;toast('Your car pulls up. The valet looks nervous about the parking job.');}},{t:'Paint it gold',pr:'$120',fn:()=>{if(!G.pay(120,'Paint job'))return;C.color='#ffcc00';car.userData.paint.color.set(C.color);toast('Gold. Like a true Trojan.');}},{t:'Paint it cardinal',pr:'$120',fn:()=>{if(!G.pay(120,'Paint job'))return;C.color='#990000';car.userData.paint.color.set(C.color);}},{t:'Back',alt:true,fn:()=>{G.phone();return'keep';}}]);}});
}
