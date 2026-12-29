/* Layered flyovers laid along existing authored arterial roads. Ground is
   still the default; the deck can only be entered at a ramp endpoint. */
const flyovers=[
 {id:'city',name:'Sunehri City Flyover',x:400,start:-133,up:-17,down:17,end:133,h:5.5,cross:[0]},
 {id:'rail',name:'Kisan Mandi Rail Overbridge',x:-208,start:218,up:281,down:409,end:513,h:7.1,cross:[290,340,400]},
 {id:'market',name:'Gulmohar Bypass',x:-400,start:-133,up:-17,down:17,end:133,h:5.5,cross:[0]}
];
const flyHalf=5.35;
function bridgeById(id){return flyovers.find(b=>b.id===id)||null}
function bridgeHeight(b,z){let t=z<b.up?(z-b.start)/(b.up-b.start):z>b.down?(b.end-z)/(b.end-b.down):1;t=clamp(t,0,1);let e=.15,s=t<e?t*t/(2*e):t>1-e?1-e-(1-t)*(1-t)/(2*e):t-e/2;return b.h*(t>1-e?1-(1-t)*(1-t)/(2*e*(1-e)):s/(1-e))}
function bridgeAt(x,z){return flyovers.find(b=>Math.abs(x-b.x)<=flyHalf&&z>=b.start&&z<=b.end)||null}
function validatedLevel(id,x,z){let b=bridgeById(id);return b&&z>=b.start-.05&&z<=b.end+.05&&Math.abs(x-b.x)<flyHalf?id:null}
function entityY(o,x=o.x,z=o.z){if(!Number.isFinite(x)||!Number.isFinite(z))return 0;let b=bridgeById(o?.surfaceId);return b?bridgeHeight(b,z):surfaceHeight(x,z)}
function nextRoadLevel(o,x,z,r=.3){
 let b=bridgeById(o.surfaceId);
 if(b){if(z<b.start||z>b.end)return {id:null,y:surfaceHeight(x,z)};if(Math.abs(x-b.x)+r>flyHalf-.18)return null;return {id:b.id,y:bridgeHeight(b,z)}}
 b=bridgeAt(x,z);
 if(b&&Math.abs(x-b.x)+r<flyHalf-.18&&((o.z<=b.start+.18&&z>=b.start)||(o.z>=b.end-.18&&z<=b.end)))return {id:b.id,y:bridgeHeight(b,z)};
 return {id:null,y:surfaceHeight(x,z)}
}
function layerOverlap(a,b,x=a.x,z=a.z){
 let sa=nextRoadLevel(a,x,z)||{y:entityY(a)},y=sa.y,other=entityY(b);
 return y<other+(b.type?vehicleBounds36(b).h:1.8)-.15&&other<y+(a.type?vehicleBounds36(a).h:1.8)-.15
}
function layerPointSafe(x,z,r,y,h=1.8,id=null){
 if(Math.abs(x)>=expandedBounds.maxX-2||z<=expandedBounds.minZ||z>=expandedBounds.maxZ-2)return false;
 let b=bridgeAt(x,z);
 if(!id&&b){let deck=bridgeHeight(b,z);if(deck>.25&&deck-.44<y+h&&deck>y+.12)return false}
 return !nearbyBlocks(x,z).some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r&&y<(o.h||3)-.08&&y+h>(o.minY||0));
}
function layeredVehicleMove(c,x,z){
 let bounds=vehicleBounds36(c),level=nextRoadLevel(c,x,z,bounds.w);
 if(!c.surfaceId&&!bridgeAt(x,z)&&!bridgeAt(c.x,c.z)&&c.type!=='Truck'&&c.type!=='Bus')return safe(x,z,.65);
 if(!level||!layerPointSafe(x,z,.52,level.y,bounds.h,level.id))return false;
 let co=Math.cos(c.a),si=Math.sin(c.a),b=bridgeById(level.id);
 for(let dx of [-bounds.w*.82,bounds.w*.82])for(let dz of [-bounds.l*.92,bounds.l*.92]){
  let xx=x+dx*co+dz*si,zz=z-dx*si+dz*co;
  if(b&&zz>b.start&&zz<b.end&&Math.abs(xx-b.x)>flyHalf-.14)return false;
  let y=b?bridgeHeight(b,zz):surfaceHeight(xx,zz);
  if(!layerPointSafe(xx,zz,.10,y,bounds.h,level.id))return false;
 }
 return true
}
function commitLevel(o,x,z){let level=nextRoadLevel(o,x,z);o.surfaceId=level?.id||null}
function walkLayerMove(o,x,z){
 let l=nextRoadLevel(o,x,z,.30);if(!l||!layerPointSafe(x,z,.28,l.y,1.8,l.id)||(!l.id&&railTrainOccupied(x,z)))return false;
 if(!rigCanStep(o.x,o.z,x,z,.27,o))return false;commitLevel(o,x,z);return true
}
function buildFlyovers(){
 const quad=(a,b,c,d,col)=>{triangle(world,a,b,c,col);triangle(world,a,c,d,col)};
 for(let f of flyovers){
  let concrete=rgb('#a7a89e'),asphalt=rgb('#555958'),white=rgb('#e3ddc7');
  for(let z=f.start;z<f.end;z+=2.5){
   let n=Math.min(z+2.5,f.end),y=bridgeHeight(f,z)+.085,v=bridgeHeight(f,n)+.085;
   let xyz=(x,h,z)=>[f.x+x,h,z];
   quad(xyz(-flyHalf,y,z),xyz(flyHalf,y,z),xyz(flyHalf,v,n),xyz(-flyHalf,v,n),asphalt);
   quad(xyz(-flyHalf,y-.44,z),xyz(-flyHalf,v-.44,n),xyz(flyHalf,v-.44,n),xyz(flyHalf,y-.44,z),concrete);
   for(let side of [-1,1]){
    let x=flyHalf*side,x2=x-side*.22;
    quad(xyz(x,y-.44,z),xyz(x,v-.44,n),xyz(x,v+.62,n),xyz(x,y+.62,z),concrete);
    quad(xyz(x2,y,z),xyz(x2,v,n),xyz(x2,v+.62,n),xyz(x2,y+.62,z),concrete);
    quad(xyz(x,y+.62,z),xyz(x2,y+.62,z),xyz(x2,v+.62,n),xyz(x,v+.62,n),concrete);
    let a=x-side*.48;quad(xyz(a-.065,y+.012,z),xyz(a+.065,y+.012,z),xyz(a+.065,v+.012,n),xyz(a-.065,v+.012,n),white);
   }
   if(Math.round((z-f.start)/2.5)%3!==2)quad(xyz(-.07,y+.012,z),xyz(.07,y+.012,z),xyz(.07,v+.012,n),xyz(-.07,v+.012,n),white);
  }
  for(let z=f.start+23;z<f.end-12;z+=24){let h=bridgeHeight(f,z)-.47;if(h<.8||f.cross.some(q=>Math.abs(z-q)<14))continue;b(f.x,h/2,z,.68,h,.80,'#93968d');obstacle(f.x,z,.68,.80,h);b(f.x,h-.08,z,7.2,.35,.82,'#a2a59d')}
  for(let z=f.start+14,i=0;z<f.end-10;z+=34,i++){let side=i%2?1:-1,x=f.x+side*(flyHalf-.13),h=bridgeHeight(f,z)+.085;
   b(x,h+2.40,z,.12,4.8,.12,'#666e71');b(x-side*.70,h+4.78,z,1.50,.10,.10,'#777c7c');b(x-side*1.40,h+4.70,z,.45,.14,.28,'#e1dfce');streetSources.push({x:x-side*1.40,y:h+4.63,z});
  }
  for(let z of [f.start+4,f.end-4])sign(f.x+6.2,2.6,z,5.8,1.1,[f.name.toUpperCase(),'FLYOVER • KEEP LEFT'],'#315c54','#f4efcf');
 }
}
function flyoverCameraHit(x,y,z){let f=bridgeAt(x,z);if(!f)return false;let h=bridgeHeight(f,z)+.085;return y>h-.53&&y<h+.22||Math.abs(x-f.x)>flyHalf-.30&&y>h-.15&&y<h+.80}
let bridgeTrafficNext=0;
function initFlyoverTraffic(){ // called on startup and periodically near the player
 if(clock<bridgeTrafficNext)return;bridgeTrafficNext=clock+2;
 if(cars.filter(c=>c.ai&&c.expansion).length>=(mobileMode?36:54))return;
 for(let f of flyovers){
  if(Math.hypot(player.x-f.x,player.z-clamp(player.z,f.start,f.end))>100)continue;
  let road=expansionRoads.find(r=>r.x1===f.x&&r.x2===f.x&&Math.max(r.z1,r.z2)>f.up&&Math.min(r.z1,r.z2)<f.down);
  if(!road)continue;
  for(let dir of [-1,1]){
   if(cars.filter(c=>c.ai&&c.expansion).length>=(mobileMode?36:54)||cars.some(c=>c.ai&&c.surfaceId===f.id&&Math.sign(Math.cos(c.a))===dir))continue;
   let z=clamp(player.z-dir*60,f.start+5,f.end-5),x=f.x+dir*2.3,a=dir>0?0:PI,d=Math.hypot(x-player.x,z-player.z);
   if(d<22||d>100||!layerPointSafe(x,z,1,bridgeHeight(f,z),2.82,f.id)||cars.some(c=>Math.hypot(c.x-x,c.z-z)<8))continue;
   let c=makeCar(x,z,a,dir>0?'Car':'Truck',true);Object.assign(c,{surfaceId:f.id,expansion:true,expRoad:road,expDir:dir,base:8,flyDir:dir,s:3});
  }
 }
}
function flyoverTraffic(dt){
 initFlyoverTraffic();
 for(let c of cars){
  if(!c.ai||c.police||c.tip||!c.surfaceId||Math.hypot(c.x-player.x,c.z-player.z)>275)continue;
  let f=bridgeById(c.surfaceId);if(!f){c.surfaceId=null;continue}
  let dir=c.flyDir||(c.flyDir=Math.cos(c.a)>=0?1:-1),targetX=f.x+dir*2.30,targetZ=dir>0?f.end+1:f.start-1;
  let angle=Math.atan2((targetX-c.x)*.35,dir*5),turn=Math.atan2(Math.sin(angle-c.a),Math.cos(angle-c.a));c.a+=clamp(turn,-dt*2,dt*2);
  c.s+=clamp(Math.min(c.base||8,trafficFollowing(c),10)-c.s,-dt*9,dt*3);
  let x=c.x+Math.sin(c.a)*c.s*dt,z=c.z+Math.cos(c.a)*c.s*dt;
  if(moveAllowed(c,x,z)){c.x=x;c.z=z;if(!c.surfaceId){c.flyDir=0;c.route=[]}}else c.s=0;
 }
}
function drawFlyoverMap(g,sx,sz,large){
 for(let f of flyovers){g.beginPath();g.moveTo(sx(f.x,f.start),sz(f.x,f.start));g.lineTo(sx(f.x,f.end),sz(f.x,f.end));g.strokeStyle='#334847';g.lineWidth=large?7:5;g.stroke();g.strokeStyle='#e2c383';g.lineWidth=large?3:2;g.stroke()}
}
