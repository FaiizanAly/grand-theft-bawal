// GTB v3.0 — lightweight driving feedback and interactive street furniture.
// All quantities use world metres and active simulation seconds.
const actionMarks=[], actionProps=[], actionPropSet=new Set();
let actionTyreVoice=null,actionSlip=0;
function tyreSlip(c,turn,handbrake,wet=rainIntensity){
 const speed=Math.abs(c.s),threshold=handbrake?5:10;
 if(speed<threshold||Math.abs(turn)<.18)return 0;
 return clamp((speed-threshold)/13*Math.abs(turn)*(handbrake?1.6:.8)*(1+wet*.6),0,1);
}
function actionGrip(c,turn,handbrake,wet){
 let drift=tyreSlip(c,turn,handbrake,wet);
 return {drift,slip:turn*(.035+wet*.075+drift*(handbrake?.55:.27)),grip:1-drift*.32};
}
function actionRearPoints(c,x,z){
 let w=isBike(c)?0:c.type==='Tuk-tuk'?.65:c.type==='Car'?.87:1.0;
 let rear=isBike(c)?-.80:c.type==='Car'?-1.18:c.type==='Tuk-tuk'?-.90:-1.55;
 return (w?[-w,w]:[0]).map(side=>({x:x+side*Math.cos(c.a)+rear*Math.sin(c.a),z:z-side*Math.sin(c.a)+rear*Math.cos(c.a)}));
}
function actionRoadAt(x,z){
 // Use the authored network widths, not the whole ground plane.
 if(z<-254&&senthalEdges.some(e=>distanceToSegment(x,z,senthalNodes[e.a],senthalNodes[e.b])<e.w*.5-.3))return true;
 for(let r of [...roads,...ringRoads]){let edge=r===0||ringRoads.includes(r)?242:102;if(Math.abs(x-r)<7.7&&Math.abs(z)<edge||Math.abs(z-r)<7.7&&Math.abs(x)<edge)return true}
 return expansionRoads.some(r=>{let p=projectRoad(r,x,z);return Math.hypot(x-p.x,z-p.z)<r.w*.5-.3});
}
function actionTrack(c,oldX,oldZ,drift){
 if(drift<.13||Math.abs(c.s)<5){c.actionTrack=null;return}
 let now=actionRearPoints(c,c.x,c.z);
 if(!c.actionTrack)c.actionTrack=actionRearPoints(c,oldX,oldZ);
 let prev=c.actionTrack;if(Math.hypot(now[0].x-prev[0].x,now[0].z-prev[0].z)<.30)return;
 c.actionTrack=now;
 for(let i=0;i<now.length;i++){let a=prev[i],b=now[i],len=Math.hypot(b.x-a.x,b.z-a.z);if(len>2.5||!actionRoadAt(b.x,b.z)||!actionRoadAt(a.x,a.z))continue;
  if(actionMarks.length>=(mobileMode?240:720))actionMarks.shift();
  actionMarks.push({a,b,width:isBike(c)?.12:.19,at:clock,strength:drift});
  if(graphics.weather>0&&particles.length<(mobileMode?70:180)&&Math.random()<drift*.8){spawnParticle(rainIntensity>.3?4:2,b.x,surfaceHeight(b.x,b.z)+.14,b.z);let p=particles[particles.length-1];if(p){p.life=.50+drift*.55;p.size=.23+drift*.18;p.vy=.48;p.vx=-Math.sin(c.a)*.65;p.vz=-Math.cos(c.a)*.65}}
 }
}
function actionSkidMesh(a){
 while(actionMarks.length&&clock-actionMarks[0].at>42)actionMarks.shift();
 for(let m of actionMarks){if(Math.hypot(m.b.x-player.x,m.b.z-player.z)>(mobileMode?38:65))continue;let d=Math.hypot(m.b.x-m.a.x,m.b.z-m.a.z);if(d<.01)continue;let dx=(m.b.z-m.a.z)/d*m.width/2,dz=(m.a.x-m.b.x)/d*m.width/2,at=(p,s)=>[p.x+dx*s,surfaceHeight(p.x+dx*s,p.z+dz*s)+.094,p.z+dz*s],fade=clamp((clock-m.at)/42,0,1),v=.115+fade*.13+(1-m.strength)*.05,col=[v,v*.98,v*.94];let p=at(m.a,-1),q=at(m.a,1),r=at(m.b,1),s=at(m.b,-1);triangle(a,p,q,r,col);triangle(a,p,r,s,col)}
}
function actionAudioInit(){
 if(actionTyreVoice||!ac)return;
 try{let n=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),p=n.getChannelData(0);for(let i=0;i<p.length;i++)p[i]=Math.random()*2-1;let src=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain();src.buffer=n;src.loop=true;filter.type='bandpass';filter.Q.value=5.8;filter.frequency.value=900;g.gain.value=0;src.connect(filter);filter.connect(g);g.connect(masterOutput);src.start();actionTyreVoice={src,filter,g}}catch(e){}
}
function actionAudioTick(){
 if(!ac||!actionTyreVoice)return;let audible=ride&&!muted&&active&&!stopOpen&&!shopOpen&&!mapOpen&&!atmOpen&&!refillOpen;
 actionTyreVoice.g.gain.setTargetAtTime(audible?Math.min(.075,actionSlip*.085):0,ac.currentTime,.08);
 actionTyreVoice.filter.frequency.setTargetAtTime(650+Math.min(20,Math.abs(ride?.s||0))*52,ac.currentTime,.09);
}
function actionSilence(){if(actionTyreVoice)actionTyreVoice.g.gain.value=0}
function actionIndex(o,add){
 for(let x=Math.floor((o.x-o.w/2-2)/blockCell);x<=Math.floor((o.x+o.w/2+2)/blockCell);x++)for(let z=Math.floor((o.z-o.d/2-2)/blockCell);z<=Math.floor((o.z+o.d/2+2)/blockCell);z++){
  let key=x+','+z,list=blockIndex.get(key);
  if(add){if(!list)blockIndex.set(key,list=[]);list.push(o)}
  else if(list){let i=list.indexOf(o);if(i>=0)list.splice(i,1);if(!list.length)blockIndex.delete(key)}
 }
 if(add){blocks.push(o);actionPropSet.add(o)}else{let i=blocks.indexOf(o);if(i>=0)blocks.splice(i,1);actionPropSet.delete(o)}
}
function initActionProps(){
 if(actionProps.length)return;
 const place=(x,z,k)=>{
  if(!safe(x,z,.65)||Math.hypot(x+136,z+386)<10||cars.some(c=>Math.hypot(c.x-x,c.z-z)<3))return;
  let kind=['cone','crate','bin'][k%3],w=kind==='cone'?.34:.61,h=kind==='cone'?.55:kind==='bin'?.83:.53;
  let o={x,z,w,d:w,h,kind,homeX:x,homeZ:z,y:0,angle:k*.7,tilt:0,hitAt:-100,live:true};actionProps.push(o);actionIndex(o,true);
 };
 for(let r of roads)for(let t of [-91,-48,-23,23,48,91])for(let s of [-1,1]){place(r+s*8.45,t,Math.abs(t+r+s)%3);place(t,r+s*8.45,Math.abs(t-r+s)%3)}
 for(let e of senthalEdges){let a=senthalNodes[e.a],b=senthalNodes[e.b],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<15)continue;let s=e.a%2?1:-1,offset=e.w/2+.65;place((a.x+b.x)/2-dz/len*s*offset,(a.z+b.z)/2+dx/len*s*offset,e.a%3)}
}
function actionImpact(c,x,z){
 if(Math.abs(c.s)<4)return false;
 let hit=false;
 // Same candidate position and clearance as the existing collision system;
 // architectural solids are never removed.
 for(let o of [...nearbyBlocks(x,z)]){if(!actionPropSet.has(o)||Math.abs(x-o.x)>=o.w/2+1||Math.abs(z-o.z)>=o.d/2+1)continue;
  actionIndex(o,false);let v=Math.min(12,Math.abs(c.s)*.48),dx=Math.sin(c.a)*Math.sign(c.s),dz=Math.cos(c.a)*Math.sign(c.s);
  o.live=false;o.hitAt=clock;o.vx=dx*v+dz*.6;o.vz=dz*v-dx*.6;o.vy=2.3+v*.16;o.spin=4+v*.3;o.tilt=.1;hit=true;
 }
 if(hit){c.s*=.9;if(ac&&!muted)blip(130,45,.12,.024,'triangle')}
 return hit;
}
function actionPropTick(dt){
 for(let o of actionProps){if(o.live)continue;
  if(clock-o.hitAt<4){o.vy-=9.8*dt;o.y+=o.vy*dt;let nx=o.x+o.vx*dt,nz=o.z+o.vz*dt;if(safe(nx,nz,.12)){o.x=nx;o.z=nz}else{o.vx*=-.35;o.vz*=-.35}o.angle+=o.spin*dt;o.tilt=Math.min(1.45,o.tilt+dt*4);if(o.y<0){o.y=0;o.vy=Math.abs(o.vy)>.7?-o.vy*.28:0;o.vx*=Math.exp(-dt*6);o.vz*=Math.exp(-dt*6);o.spin*=Math.exp(-dt*5)}}
  else if(clock-o.hitAt>40&&Math.hypot(player.x-o.homeX,player.z-o.homeZ)>32&&safe(o.homeX,o.homeZ,.32)&&!cars.some(c=>Math.hypot(c.x-o.homeX,c.z-o.homeZ)<3)){o.x=o.homeX;o.z=o.homeZ;o.y=o.tilt=0;o.live=true;actionIndex(o,true)}
 }
}
let actionPropMeshes=new Map();
function drawActionProps(a,shadows){
 for(let o of actionProps){if(Math.hypot(o.x-player.x,o.z-player.z)>(mobileMode?44:70))continue;let mesh=actionPropMeshes.get(o.kind);
  if(!mesh){let raw=[],p=(x,y,z,w,h,d,c)=>box(raw,x,y,z,w,h,d,c);
   if(o.kind==='cone'){p(0,.045,0,.38,.09,.38,'#4b4941');modelTube(raw,[0,.08,0],[0,.33,0],.15,.08,'#d96c27',8);modelTube(raw,[0,.33,0],[0,.40,0],.08,.06,'#e8ded0',8);modelTube(raw,[0,.40,0],[0,.55,0],.06,.025,'#d96c27',8)}
   else if(o.kind==='crate'){p(0,.265,0,.61,.53,.61,'#98734c');for(let side of [-1,1])for(let y of [.12,.40]){p(side*.31,y,0,.035,.07,.63,'#755334');p(0,y,side*.31,.63,.07,.035,'#755334')}p(0,.538,0,.56,.03,.56,'#af8959')}
   else{p(0,.39,0,.57,.78,.57,'#416b60');p(0,.80,0,.63,.09,.63,'#344e47');p(0,.86,0,.21,.065,.10,'#465950');p(0,.47,.296,.30,.16,.013,'#b7cdac')}
   mesh=new Float32Array(raw);actionPropMeshes.set(o.kind,mesh)
  }
  let c=Math.cos(o.angle),s=Math.sin(o.angle),ct=Math.cos(o.tilt),st=Math.sin(o.tilt),y=surfaceHeight(o.x,o.z)+o.y+(o.live?0:.10);
  let tf=[c,s*st,s*ct,o.x,0,ct,-st,y,-s,c*st,c*ct,o.z];
  if(batching)queueEntity(mesh,tf);else for(let i=0;i<mesh.length;i+=6){let x=mesh[i],h=mesh[i+1],z=mesh[i+2];a.push(tf[0]*x+tf[1]*h+tf[2]*z+tf[3],tf[4]*x+tf[5]*h+tf[6]*z+tf[7],tf[8]*x+tf[9]*h+tf[10]*z+tf[11],mesh[i+3],mesh[i+4],mesh[i+5])}
  if(graphics.shadow>0)shadow(shadows,o.x,o.z,.30,.30);
 }
 actionSkidMesh(a);
}
// Road-graph pursuit with local collision checks. No teleports through buildings.
function actionPoliceMove(c,dt,d){
 let state=c.pursuit||(c.pursuit={path:[],at:-100,targetX:Infinity,targetZ:Infinity,stuck:0,reverse:0});
 if(d<=2.3){c.s=0;return}
 if(clock>=state.at&&(state.path.length===0||Math.hypot(player.x-state.targetX,player.z-state.targetZ)>8||state.stuck>.8)){
  state.path=routeToPin(player.x,player.z,c.x,c.z).map(p=>({x:p.x,z:p.z}));state.at=clock+2.2;state.targetX=player.x;state.targetZ=player.z;
 }
 while(state.path.length&&Math.hypot(state.path[0].x-c.x,state.path[0].z-c.z)<4)state.path.shift();
 let direct=d<18&&clearSight(c.x,c.z,player.x,player.z),target=direct?player:state.path[0]||player;
 let aim=Math.atan2(target.x-c.x,target.z-c.z),diff=Math.atan2(Math.sin(aim-c.a),Math.cos(aim-c.a)),max=6+wanted*1.45;
 let reversing=state.reverse>0;if(reversing)state.reverse-=dt;
 c.a+=clamp(diff,-dt*(reversing?1.3:2.65),dt*(reversing?1.3:2.65))*(reversing?-.6:1);
 let desired=reversing?-2.7:max*clamp(1-Math.abs(diff)*.43,.15,1);
 if(!reversing)desired=Math.min(desired,trafficFollowing(c),Math.max(1,(d-2.2)*1.8));
 c.s+=(desired-c.s)*Math.min(1,dt*4);
 let x=c.x+Math.sin(c.a)*c.s*dt,z=c.z+Math.cos(c.a)*c.s*dt;
 if(moveAllowed(c,x,z)){c.x=x;c.z=z;state.stuck=Math.max(0,state.stuck-dt*2)}
 else{c.s=0;state.stuck+=dt}
 if(state.stuck>1.4&&!reversing){state.stuck=0;state.reverse=.8;state.at=clock;state.path=[]}
}
// Shallow procedural cabin details, behind the original transparent windshield.
function actionInterior(a,c){
 if(c.type!=='Car')return;
 let sh=shapeFor(c),top=sh.top,h=sh.roof-top,p=(x,y,z,w,h,d,col)=>box(a,x,y,z,w,h,d,col);
 p(0,top+.055,.09,.20,.11,.78,'#343a3b');
 p(.005,top+.15,.22,.045,.15,.047,'#353b3b');p(.005,top+.23,.22,.075,.055,.06,'#555b59');
 p(.34,top+.17,.56,.31,.055,.14,'#242e30');p(.34,top+.188,.53,.23,.025,.066,'#647f86');
 p(0,sh.roof-.105,.33,.22,.08,.04,'#283c42');p(0,sh.roof-.055,.36,.035,.12,.04,'#303737');
 for(let side of [-1,1]){p(side*.71,top+.07,.04,.07,.11,.74,'#343b3b');p(side*.72,top+.13,.17,.09,.025,.18,'#81847a');if(!sh.supercar&&!sh.pickup&&!sh.van)p(side*.34,top+Math.min(.35,h*.53),-.98,.22,.14,.15,'#3c3c38')}
}
// Actual displacement-driven gait: stationary actors don't walk in place.
// A small idle scale change is deliberately cheaper than rebuilding a rig.
function actionGait(p,x,z,enabled){
 let old=p.gaitSample;
 if(!old){p.gaitSample={x,z,phase:p.phase||0,at:clock,walk:0};return 0}
 let dt=clock-old.at,d=Math.hypot(x-old.x,z-old.z);
 if(dt>0){old.phase=(old.phase+(d<2?d:0)*7.1)%(PI*2);old.walk=enabled&&d>.004?Math.sin(old.phase)*clamp(d/dt/.85,0,1):old.walk*Math.exp(-dt*12);old.x=x;old.z=z;old.at=clock}
 return enabled?old.walk:0;
}
function actionEmergencyLights(a,c){
 if(!c.police||c!==police||!wanted||Math.hypot(c.x-player.x,c.z-player.z)>65)return;
 let y=shapeFor(c).roof+.30+surfaceHeight(c.x,c.z),co=Math.cos(c.a),si=Math.sin(c.a),phase=Math.floor(clock*7)%4;
 for(let side of [-1,1])if(phase===(side<0?0:2)||phase===(side<0?1:3))box(a,c.x+side*.25*co-.25*si,y,c.z-side*.25*si-.25*co,.38,.13,.28,side<0?'#ff4240':'#499dff',c.a);
}
function actionExterior(a,c){
 if(c.type!=='Car')return;let sh=shapeFor(c),r=c.bodyStyle==='utility'?.38:.33;
 // Curved ten-section wheel-well trim over existing real wheel locations,
 // following both front/rear arch contours instead of boxing in the tires.
 for(let side of [-1,1])for(let z of [-1.18,1.17]){
  let x=side*.995*sh.w,col=rgb(c.bodyStyle==='utility'?'#333a3a':c.color),pt=(t,rad)=>[x,r+Math.sin(t)*rad,z+Math.cos(t)*rad];
  for(let i=0;i<10;i++){let t=i*PI/10,u=(i+1)*PI/10,p=pt(t,r+.035),q=pt(u,r+.035),v=pt(u,r+.085),w=pt(t,r+.085);triangle(a,p,q,v,col,.87+.13*Math.sin(t));triangle(a,p,v,w,col,.87+.13*Math.sin(t))}
 }
}
