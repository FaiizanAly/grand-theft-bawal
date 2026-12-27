/* GTB original district generator. All positions and meshes are authored procedurally;
   no network assets or map data. The legacy core is left intact. */
const expandedBounds={minX:-560,maxX:560,minZ:-448,maxZ:560};
const districtPlaces=[
 {x:364,z:64,name:'Naya Bazaar'},{x:458,z:18,name:'Sunehri City'},{x:456,z:-210,name:'Shakti Industrial Estate'},
 {x:-421,z:-67,name:'Gulmohar Colony'},{x:-412,z:338,name:'Kisan Mandi'},
 {x:95,z:333,name:'Aman Vihar'},{x:365,z:449,name:'Surajpur Village'},
 {x:-412,z:-342,name:'West Logistics Park'},{x:35,z:485,name:'Green Belt'}
];
const expansionRoads=[],expansionJunctions=[],expansionLots=[],expansionLamps=[],expansionWalkways=[],expansionServices=[],expansionShops=[];
const districtHash=(x,z,n=0)=>{let v=Math.sin(x*12.9898+z*78.233+n*37.719)*43758.5453;return v-Math.floor(v)};
const districtName=(x,z)=>{if(Math.abs(x)<246&&z<246)return '';return districtPlaces.reduce((a,b)=>Math.hypot(a.x-x,a.z-z)<Math.hypot(b.x-x,b.z-z)?a:b).name};
function buildExpandedWorld(){
 const xs=[-520,-400,-290,290,400,520],zs=[-410,-280,-150,0,208,290,400,520];
 const seg=(x1,z1,x2,z2,w=14)=>{expansionRoads.push({x1,z1,x2,z2,w});let vert=x1===x2,len=Math.hypot(x2-x1,z2-z1),dx=(x2-x1)/len,dz=(z2-z1)/len;
  // Short slabs avoid huge uncullable triangles; intersection markings are skipped.
  for(let i=0;i<len;i+=32){let l=Math.min(32,len-i),x=x1+dx*(i+l/2),z=z1+dz*(i+l/2);b(x,vert?-.016:-.010,z,vert?w:l,.12,vert?l:w,'#595a57');}
  for(let i=6;i<len-4;i+=8){let x=x1+dx*i,z=z1+dz*i;if(Math.min(...(vert?zs:xs).map(v=>Math.abs((vert?z:x)-v)))<11)continue;b(x,.062,z,vert?.14:3.5,.018,vert?3.5:.14,'#d8cc9f');}
  for(let side of [-1,1]){for(let i=9;i<len-9;i+=12){let x=x1+dx*i+dz*side*(w/2+.62),z=z1+dz*i-dx*side*(w/2+.62);if(Math.min(...(vert?zs:xs).map(v=>Math.abs((vert?z:x)-v)))<11)continue;b(x,.07,z,vert?1.25:11.8,.14,vert?11.8:1.25,'#b4ada0');}
   for(let i=23;i<len-15;i+=45){let x=x1+dx*i+dz*side*(w/2+2.1),z=z1+dz*i-dx*side*(w/2+2.1);if(Math.min(...(vert?zs:xs).map(v=>Math.abs((vert?z:x)-v)))<14)continue;districtLamp(x,z,vert?'z':'x',vert?side:-side);expansionLamps.push({x,z,axis:vert?'z':'x',side:vert?side:-side});}
  }
 };
 // New side districts connect to the existing ring roads at three entrances each.
 for(let side of [-1,1]){
  let ordered=[side*244,side*290,side*400,side*520].sort((a,b)=>a-b);
  for(let x of [side*290,side*400,side*520])seg(x,-434,x,548,14);
  for(let z of zs){let x0=[0,208].includes(z)?side*241:side*290;seg(Math.min(x0,side*520),z,Math.max(x0,side*520),z,z===0?18:12);}
  seg(Math.min(side*241,side*290),-208,Math.max(side*241,side*290),-208,16);
 }
 for(let x of [-208,0,208])seg(x,241,x,520,x===0?18:14);
 for(let z of [290,400,520])seg(-290,z,290,z,14);
 // Larger contiguous ground, kept below existing core ground.
 for(let x=-544;x<=544;x+=64)for(let z=-416;z<=544;z+=64){b(x,-.50,z,64,.76,64,'#7a815a')}
 const roadGap=(x,z,w,d)=>expansionRoads.some(r=>r.x1===r.x2?Math.abs(x-r.x1)<w/2+r.w/2+3&&z+d/2>Math.min(r.z1,r.z2)-2&&z-d/2<Math.max(r.z1,r.z2)+2:Math.abs(z-r.z1)<d/2+r.w/2+3&&x+w/2>Math.min(r.x1,r.x2)-2&&x-w/2<Math.max(r.x1,r.x2)+2);
 function building(x,z,w,d,h,kind,f){let colors=kind==='industrial'?['#a4a49a','#a6a29a','#8f9993']:kind==='market'?['#c6aa85','#baaa90','#c4bba4']:['#c3bbaa','#b7aa96','#c9c1aa','#adb5a8'];let color=colors[Math.floor(f*colors.length)%colors.length],trim=kind==='industrial'?'#687575':'#a09a8a';
  b(x,h/2,z,w,h,d,color);b(x,h+.13,z,w+.34,.26,d+.34,trim);obstacle(x,z,w,d,h);
  // Inset bands and real frames, not painted-on windows.
  let floors=kind==='industrial'?1:Math.max(1,Math.floor(h/3));for(let k=0;k<floors;k++){let y=1.8+k*3;if(y>h-.45)break;for(let side of [-1,1]){let zz=z+side*(d/2+.045);for(let j=-w/2+2;j<w/2-1;j+=3.4){b(x+j,y,zz,1.55,1.45,.10,'#d5d0bf');b(x+j,y,zz+side*.075,1.35,1.23,.035,'#536f79');b(x+j,y,zz+side*.105,.045,1.25,.035,'#aeb5af');}b(x,y-.83,zz,w+.06,.12,.18,trim);}}
  if(kind==='industrial'){b(x,1.7,z+d/2+.08,w*.53,3.4,.15,'#777f7b');for(let i=-w*.25;i<w*.25;i+=.7)b(x+i,1.7,z+d/2+.17,.045,3.3,.035,'#596463');}
  else {b(x,1.05,z+d/2+.10,1.3,2.1,.12,'#625b4d');b(x,2.34,z+d/2+.40,2.05,.14,.8,'#9e907a');if(kind==='market'){b(x,1.42,z+d/2+.18,w*.67,2.6,.12,'#787d77');b(x,3.15,z+d/2+.55,w*.91,.22,.95,['#a96e4b','#677d73','#8f875b'][Math.floor(f*3)]);}}
  if(h>6){b(x+w*.23,h+.67,z-d*.22,1.25,1.1,1.25,'#4a5353');b(x+w*.23,h+1.25,z-d*.22,1.30,.13,1.30,'#71817b');}
 }
 for(let x=-532;x<=532;x+=25)for(let z=-423;z<=535;z+=27){
  if(Math.abs(x)<255&&z<255)continue;if(Math.abs(z-340)<12&&x>-280&&x<-140)continue;let f=districtHash(x,z),j=districtHash(x,z,1),xx=x+(j-.5)*6,zz=z+(f-.5)*6;
  let kind=x>419&&z>-150&&z<155?'luxury':z>365?'rural':Math.abs(x)>360&&z<-175?'industrial':x>270&&z<210?'market':'residential';
  let w=kind==='luxury'?18:kind==='industrial'?19:kind==='rural'?9+f*4:12+f*6,d=kind==='luxury'?18:kind==='industrial'?17:kind==='rural'?8+j*3:11+j*7;
  if(roadGap(xx,zz,w,d))continue;
  let park=(kind==='residential'&&f<.17)||(kind==='rural'&&f<.68);
  if(park){b(xx,-.02,zz,w+3,.10,d+3,kind==='rural'?'#8e8a59':'#73834f');if(kind==='rural'){for(let u=-w/2;u<w/2;u+=2.2)b(xx+u,.065,zz,1.1,.07,d,'#6f864d')}else{b(xx,.04,zz,w+.1,.09,1.3,'#b9b2a1');b(xx,.04,zz,1.3,.09,d+.1,'#b9b2a1');b(xx-3,.45,zz+2,1.8,.16,.50,'#826b53');b(xx-3,.76,zz+2.25,1.8,.48,.14,'#826b53');}if(j>.19){let tx=xx+w*.28,tz=zz+d*.26;b(tx,1.25,tz,.32,2.5,.32,'#6d5941');treeCanopy(tx,3.2,tz,1.7);}continue}
  if(kind==='rural'&&j<.24)continue;
  let h=kind==='luxury'?24+Math.floor(f*10)*3.2:kind==='industrial'?5+f*3:kind==='market'?4+Math.floor(f*3)*3:kind==='rural'?3.2+f:5+Math.floor(f*4)*3;
  if(kind==='luxury'){// A modern, original glass-and-stone skyline with setbacks and street plazas.
   b(xx,.06,zz,w+2,.12,d+2,'#c0beb3');let levels=3;for(let i=0;i<levels;i++){let hh=h/levels,ww=w-i*2.5,dd=d-i*2.3,y=i*hh;b(xx,y+hh/2,zz,ww,hh,dd,['#acb6b4','#677f87','#a1b3b7'][i]);for(let side of [-1,1]){let zz0=zz+side*(dd/2+.06),xx0=xx+side*(ww/2+.06);b(xx,y+hh/2,zz0,ww-.8,hh-.8,.12,'#4c6979');b(xx0,y+hh/2,zz,.12,hh-.8,dd-.8,'#587685');for(let f=1;f<hh;f+=3.15){b(xx,y+f,zz0+side*.07,ww-.3,.12,.08,'#c0c4bc');b(xx0+side*.07,y+f,zz,.08,.12,dd-.3,'#c0c4bc')}for(let j=-ww/2+1.5;j<ww/2;j+=3)b(xx+j,y+hh/2,zz0+side*.09,.095,hh,.10,'#9faeae')}}
   b(xx,h+.35,zz,w*.56,.35,d*.55,'#9ca8a7');obstacle(xx,zz,w,d,h);b(xx,2,zz+d/2+.15,w*.50,3.8,.22,'#425f6d');b(xx,4.15,zz+d/2+.65,w*.85,.25,1.3,'#b8b7a9');
   // Palm boulevard and low ornamental planter.
   if(safe(xx+w/2+2,zz,.5)){let tx=xx+w/2+2;b(tx,1.4,zz,.25,2.8,.25,'#756a4e');treeCanopy(tx,3.4,zz,1.7);}
  }else building(xx,zz,w,d,h,kind,f);expansionLots.push({x:xx,z:zz,w,d,kind});
  if(kind==='market'&&f>.57){let front=zz+d/2+1.6;if(!roadGap(xx,front,1,1)&&safe(xx,front,.4)){expansionShops.push({x:xx,z:front,kind:Math.floor(f*6)%6,name:['Chai corner','Fruit stall','Kirana store','Samosa shop'][Math.floor(j*4)]});}}
 }
 // A distinctive open luxury plaza at the city entrance.
 for(let [x,z] of [[442,180],[457,175],[475,172]]){if(!safe(x,z,2.8)||roadGap(x,z,5,5))continue;b(x,.12,z,5,.25,5,'#b7bab4');b(x,.29,z,4.3,.07,4.3,'#4c8b9d');b(x,.52,z,.8,.48,.8,'#b0b7b5');sign(x,2.45,z+3,9,.85,['SUNEHRI CITY','SKYLINE & LUXURY DISTRICT'],'#41565d');break}
 // Purpose-built service forecourts in road-adjacent vacant parcels.
 for(let [x,z,name] of [[307,15,'Naya Bazaar Service'],[-307,15,'Gulmohar Service'],[16,306,'Aman Vihar Service']]){
  // Keep pumps and signage outside carriageways; service interaction uses original Q/R.
  let x0=x,z0=z;if(!safe(x0,z0,.8))continue;b(x0,.07,z0,13,.12,8,'#b5b4a8');b(x0,3.1,z0,12,.3,6,'#a1b0a1');for(let dx of [-5,5]){b(x0+dx,1.5,z0,.24,3,.24,'#65776d');obstacle(x0+dx,z0,.24,.24,3)}b(x0,1.0,z0-2,1.2,2,.6,'#507268');obstacle(x0,z0-2,1.2,.6,2);sign(x0,3.35,z0+3.15,11,.65,['FUEL • EV CHARGING'],'#3d6352');expansionServices.push({x:x0,z:z0+3,name});
 }
 for(let p of districtPlaces){let x=p.x,z=p.z;if(!safe(x,z,.4))continue;sign(x,2.8,z,6,.9,[p.name.toUpperCase()],'#40574c');b(x,1.25,z,.12,2.5,.12,'#606760');}
 // Signalized crossings wherever the generated arterial roads intersect.
 for(let v of expansionRoads.filter(r=>r.x1===r.x2))for(let h of expansionRoads.filter(r=>r.z1===r.z2)){let x=v.x1,z=h.z1;if(x<Math.min(h.x1,h.x2)||x>Math.max(h.x1,h.x2)||z<Math.min(v.z1,v.z2)||z>Math.max(v.z1,v.z2)||expansionJunctions.some(j=>j.x===x&&j.z===z))continue;expansionJunctions.push({x,z,offset:districtHash(x,z)*24});for(let side of [-1,1]){b(x+side*8.8,2.0,z-side*8.8,.14,4,.14,'#616965');}}
 buildCrossings();
 // Active road-side population anchors; no simulated entities until the player approaches.
 for(let r of expansionRoads){let len=Math.hypot(r.x2-r.x1,r.z2-r.z1),dx=(r.x2-r.x1)/len,dz=(r.z2-r.z1)/len;for(let i=25;i<len-25;i+=85){let x=r.x1+dx*i+dz*(r.w/2+1.8),z=r.z1+dz*i-dx*(r.w/2+1.8);if(safe(x,z,.35))expansionWalkways.push({x,z,dx,dz,r});}}
}
// The new districts use proximity-based population spawning and recycling. Core NPCs,
// taxi services and missions retain their existing logic and identities.
let expansionNext=0;
function projectRoad(r,x,z){let dx=r.x2-r.x1,dz=r.z2-r.z1,len=Math.hypot(dx,dz),t=clamp(((x-r.x1)*dx+(z-r.z1)*dz)/(len*len),0,1);return {t,len,dx:dx/len,dz:dz/len,x:r.x1+t*dx,z:r.z1+t*dz}}
function spawnExpansionCar(){let options=expansionRoads.map(r=>({r,...projectRoad(r,player.x,player.z)})).filter(p=>Math.hypot(p.x-player.x,p.z-player.z)<90&&p.len>48);if(!options.length)return;
 for(let attempt=0;attempt<10;attempt++){let p=pick(options),dir=Math.random()<.5?-1:1,t=clamp(p.t+(Math.random()<.5?-1:1)*rand(28,75)/p.len,.04,.96),x=p.r.x1+p.dx*p.len*t+p.dz*dir*2.3,z=p.r.z1+p.dz*p.len*t-p.dx*dir*2.3;if(Math.hypot(x-player.x,z-player.z)<20||!safe(x,z,1)||cars.some(c=>Math.hypot(c.x-x,c.z-z)<4))continue;
 let fancy=districtName(x,z)==='Sunehri City',type=fancy?pick(['Car','Car','Car','Car','Bus']):pick(['Car','Car','Car','Bike','Scooter','Tuk-tuk','Bus','Truck']),c=makeCar(x,z,Math.atan2(p.dx*dir,p.dz*dir),type,true);if(fancy&&type==='Car'){c.bodyStyle=Math.random()<.6?'sedan':'utility';c.model=c.bodyStyle==='sedan'?pick([2,3,4]):pick([3,4,5]);}Object.assign(c,{expansion:true,expRoad:p.r,expDir:dir,base:type==='Bus'||type==='Truck'?7:rand(6,11),s:2});return c;}}
function spawnExpansionPerson(){let choices=expansionWalkways.filter(p=>Math.hypot(p.x-player.x,p.z-player.z)>13&&Math.hypot(p.x-player.x,p.z-player.z)<85);if(!choices.length)return;let p=pick(choices),t=rand(-7,7),x=p.x+p.dx*t,z=p.z+p.dz*t;if(!safe(x,z,.35)||people.some(o=>Math.hypot(o.x-x,o.z-z)<1.1))return;
 return townPerson(x,z,pick(['Local','Student','Office worker','Uncle']),{expansion:true,walkAnchor:p,walkOffset:t,walkDir:Math.random()<.5?-1:1,speed:rand(.6,1.15),a:Math.atan2(p.dx,p.dz)})}
function expansionTick(dt){
 if(clock>=expansionNext){expansionNext=clock+1;let inNew=Boolean(districtName(player.x,player.z))||Math.abs(player.x)>220||player.z>220;
  for(let i=cars.length-1;i>=0;i--){let c=cars[i];if(c.expansion&&c.ai&&!c.originalOwner&&Math.hypot(c.x-player.x,c.z-player.z)>175&&c!==ride)cars.splice(i,1)}
  for(let i=people.length-1;i>=0;i--){let p=people[i];if(p.expansion&&!p.ownCar&&!p.onboard&&Math.hypot(p.x-player.x,p.z-player.z)>155)people.splice(i,1)}
  if(inNew){let n=cars.filter(c=>c.expansion&&Math.hypot(c.x-player.x,c.z-player.z)<160).length,limit=graphics.traffic*(mobileMode?3:5);if(n<limit)spawnExpansionCar();
   let m=people.filter(p=>p.expansion&&!p.vendor&&Math.hypot(p.x-player.x,p.z-player.z)<120).length;if(m<graphics.npc*(mobileMode?5:8)){spawnExpansionPerson();spawnExpansionPerson()}
   for(let s of expansionShops){if(Math.hypot(s.x-player.x,s.z-player.z)<48&&!people.some(p=>p.vendor&&p.expansion&&p.vendorShop===s)){townPerson(s.x,s.z,'Dukandaar',{expansion:true,vendor:true,vendorKind:s.kind,vendorShop:s,speed:0})}}
  }
 }
 for(let c of cars){if(!c.expansion||!c.ai||c.tip||!c.expRoad)continue;if(Math.hypot(c.x-player.x,c.z-player.z)>175)continue;let r=c.expRoad,p=projectRoad(r,c.x,c.z),dir=c.expDir||1;
  if((dir>0&&(1-p.t)*p.len<18)||(dir<0&&p.t*p.len<18)){c.turnIndicator=dir;c.indicatorUntil=clock+1.4}
  if((dir>0&&p.t>.97)||(dir<0&&p.t<.03)){// continue onto a connected road if present, otherwise controlled U-turn
   let end=dir>0?{x:r.x2,z:r.z2}:{x:r.x1,z:r.z1},links=expansionRoads.filter(q=>q!==r&&(Math.hypot(q.x1-end.x,q.z1-end.z)<9||Math.hypot(q.x2-end.x,q.z2-end.z)<9));
   if(links.length&&Math.random()<.65){let q=pick(links);c.expRoad=q;c.expDir=Math.hypot(q.x1-end.x,q.z1-end.z)<9?1:-1;c.turnIndicator=Math.sign(Math.atan2((q.x2-q.x1)*c.expDir,(q.z2-q.z1)*c.expDir)-c.a)||1;c.indicatorUntil=clock+3}else c.expDir=-dir;c.stop=.3;continue}
  if(c.stop>0){c.stop-=dt;c.s=0;continue}
  let t=clamp(p.t+dir*8/p.len,0,1),x=r.x1+p.dx*p.len*t+p.dz*dir*2.3,z=r.z1+p.dz*p.len*t-p.dx*dir*2.3,dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz)||1,angle=Math.atan2(dx,dz),turn=Math.atan2(Math.sin(angle-c.a),Math.cos(angle-c.a));if(Math.abs(turn)>.25){c.turnIndicator=Math.sign(turn);c.indicatorUntil=clock+1.5}c.a+=clamp(turn,-dt*3,dt*3);
  // Brake before the stop line on red or amber; once inside a junction, clear it.
  let axis=r.x1===r.x2?'z':'x',j=expansionJunctions.find(j=>(axis==='z'?j.x===r.x1:j.z===r.z1)&&((j[axis]-c[axis])*dir)>7&&((j[axis]-c[axis])*dir)<34&&signalPhase(j,axis)!=='green'),stopDist=j?Math.max(0,(j[axis]-c[axis])*dir-9.5):Infinity,railStop=r.x1===-208&&r.x2===-208&&railClosed()&&((340-c.z)*dir)>5&&((340-c.z)*dir)<26,railDist=railStop?Math.max(0,(340-c.z)*dir-10):Infinity,red=Boolean(j)||railStop,lim=Math.min(c.base,trafficFollowing(c),Math.abs(turn)>.65?3:20,red?Math.sqrt(Math.min(stopDist,railDist)*8):Infinity);c.s=clamp(c.s+clamp(lim-c.s,-dt*9,dt*4),0,c.base);
  let step=Math.min(c.s*dt,d,stopDist,railDist),nx=c.x+dx/d*step,nz=c.z+dz/d*step;if(moveAllowed(c,nx,nz)){c.x=nx;c.z=nz;c.wait=0}else{c.s=0;if(red||lim<.2)continue;c.wait=(c.wait||0)+dt;if(c.wait>4){c.expDir=-dir;c.wait=0}}
 }
 for(let p of people){if(!p.expansion||!p.walkAnchor||p.impact||p.onboard||p.angryUntil>clock)continue;if(p.pause>0){p.pause-=dt;continue;}let a=p.walkAnchor,dir=p.walkDir;if(cars.some(c=>Math.abs(c.s)>2&&Math.hypot(c.x-p.x,c.z-p.z)<2.5)){p.walkDir=-dir;p.pause=.5;continue}let t=p.walkOffset+dir*p.speed*dt,nx=a.x+a.dx*t,nz=a.z+a.dz*t;if(Math.abs(t)>15||!safe(nx,nz,.3)||people.some(o=>o!==p&&!o.impact&&Math.hypot(o.x-nx,o.z-nz)<.38)){p.walkDir=-dir;continue}p.x=nx;p.z=nz;p.walkOffset=t;p.a=Math.atan2(a.dx*dir,a.dz*dir)}
}

function drawExpansionSignals(a){for(let j of expansionJunctions){if(Math.hypot(j.x-player.x,j.z-player.z)>graphics.view)continue;for(let side of [-1,1]){let x=j.x+side*8.8,z=j.z-side*8.8;box(a,x,4.1,z,.45,.88,.43,'#303831');for(let i=0;i<3;i++){let state=['red','amber','green'][i],col=['#e74337','#e6b644','#4cc46b'][i],y=4.39-i*.29;box(a,x+side*.23,y,z,.035,.20,.21,signalPhase(j,'x')===state?col:'#46463e');box(a,x,y,z-side*.23,.21,.20,.035,signalPhase(j,'z')===state?col:'#46463e')}}}}

// The original planar collision system can traverse this raised, single-layer
// overbridge; no stacked drivable roadway crosses it underneath.
function surfaceHeight(x,z){if(Math.abs(x)>8.7||z<320||z>390)return 0;if(z<344)return (z-320)/24*3.0;if(z>366)return (390-z)/24*3.0;return 3.0}
function buildCrossings(){
 // Road overbridge across a narrow drainage channel in Aman Vihar.
 b(0,-.065,355,58,.10,9,'#5c7979');for(let z=320;z<390;z+=3.5){let n=Math.min(z+3.5,390),y1=.075+surfaceHeight(0,z),y2=.075+surfaceHeight(0,n),col=rgb('#5d5d58');for(let v of [[-8.7,y1,z],[8.7,y1,z],[8.7,y2,n],[-8.7,y1,z],[8.7,y2,n],[-8.7,y2,n]])world.push(...v,col[0]+2,col[1],col[2]);for(let side of [-1,1]){b(side*8.65,(y1+y2)/2+.36,(z+n)/2,.22,.64,n-z,'#a09d91');obstacle(side*8.65,(z+n)/2,.22,n-z,.64)}if(Math.round(z/3.5)%2===0){b(0,(y1+y2)/2+.018,(z+n)/2,.12,.02,2.1,'#d0c6a0')}}
 for(let z of [320,390])sign(10,2.45,z,6,.7,['AMAN VIHAR OVERBRIDGE'],'#405b56');
 // At-grade railway crossing with timed train and barrier lights.
 for(let x=-274;x<-146;x+=2.2)b(x,.057,340,.25,.10,3.2,'#786c5b');for(let z of [339,341])b(-210,.11,z,128,.10,.10,'#666c6b');
 for(let z of [331,349]){for(let side of [-1,1])b(-208+side*7.9,1.2,z,.14,2.4,.14,'#656a63');sign(-197,2.5,z,5,.8,['RAILWAY CROSSING'],'#9c5848')}
}
function railClosed(){let t=clock%70;return t>=24&&t<39}
function railBlocked(x,z){return railClosed()&&Math.abs(x+208)<9&&Math.abs(z-340)<5}
function drawRailway(a,lamps){if(Math.hypot(player.x+208,player.z-340)>135)return;let closed=railClosed(),t=clock%70;for(let z of [331,349]){let side=z===331?-1:1;box(a,-208+side*7.9,1.46,z,.28,.22,.15,closed?'#d74535':'#47654e');if(closed){for(let i=0;i<9;i++)box(a,-208+side*(7.9-i*1.72),1.0,z,1.74,.12,.13,i%2?'#e2d9c6':'#b2493e');box(lamps,-208+side*7.9,1.46,z,.21,.19,.17,'#ef5040')}else box(a,-208+side*7.9,2.5,z,.12,3.0,.13,'#b7b2a0')}
 if(t>=27&&t<37){let x=-288+(t-27)*15;for(let i=0;i<3;i++){let xx=x-i*13;box(a,xx,1.45,340,12,2.55,2.65,i===0?'#476c79':'#b9ab84');box(a,xx,2.65,340,12.1,.18,2.77,'#616f70');for(let j=-4;j<=4;j+=2)for(let side of [-1,1])box(a,xx+j,1.85,340+side*1.34,1.35,.65,.045,'#526d78');}}
}
