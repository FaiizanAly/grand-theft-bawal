/* GTB v3.3 — bounded fictional police response. All routes and locations refer
   only to the existing synthetic game map. No services or new runtime dependencies. */
const responseCars=[];
let policeBlockade=null,policeDispatchAt=0,policeBlockAt=0,policeLastSeen=null;
function policePath(fromX,fromZ,toX,toZ,fromLevel=null,toLevel=null){
 const graph=getNavGraph(),start=snapNav(fromX,fromZ,fromLevel),goal=snapNav(toX,toZ,toLevel);
 if(!start||!goal)return [];
 const point=p=>({x:p.x,z:p.z,surfaceId:p.surfaceId||p.e?.surfaceId||null});
 if(start.e===goal.e)return [point(start),point(goal)];
 const n=graph.nodes.length,dist=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),closed=new Uint8Array(n);
 dist[start.e.a]=start.t*start.len;dist[start.e.b]=(1-start.t)*start.len;
 let best=-1,bestCost=Infinity;
 for(let i=0;i<n;i++){
  let u=-1,f=Infinity;
  for(let j=0;j<n;j++){if(closed[j]||!Number.isFinite(dist[j]))continue;let p=graph.nodes[j],cost=dist[j]+Math.hypot(p.x-goal.x,p.z-goal.z);if(cost<f){u=j;f=cost}}
  if(u<0||f>=bestCost)break;
  closed[u]=1;
  let extra=u===goal.e.a?goal.t*goal.len:u===goal.e.b?(1-goal.t)*goal.len:Infinity;
  if(dist[u]+extra<bestCost){best=u;bestCost=dist[u]+extra}
  for(let l of graph.nodes[u].links){let d=dist[u]+l.len;if(!closed[l.id]&&d<dist[l.id]){dist[l.id]=d;prev[l.id]=u}}
 }
 if(best<0)return [];
 let path=[];for(let i=best;i>=0;i=prev[i])path.push(point(graph.nodes[i]));
 return [point(start),...path.reverse(),point(goal)].filter((p,i,a)=>!i||Math.hypot(p.x-a[i-1].x,p.z-a[i-1].z)>.10)
}
function policeResponseLimit(level,mobile=mobileMode){return level<=0?0:level===1?1:level<4||mobile?2:3}
function policeSpawnClear(x,z,a,spacing=3.5){
 if(!safe(x,z,1.05)||!layerPointSafe(x,z,1.05,surfaceHeight(x,z),1.8)||sceneBlocked(x,z)||Math.abs(surfaceHeight(x,z))>.75||!actionRoadAt(x,z))return false;
 let co=Math.cos(a),si=Math.sin(a);
 for(let dx of [-.93,.93])for(let dz of [-1.88,1.88]){
  let xx=x+dx*co+dz*si,zz=z-dx*si+dz*co;
  if(!safe(xx,zz,.15)||sceneBlocked(xx,zz)||!actionRoadAt(xx,zz))return false;
 }
 return !cars.some(c=>Math.hypot(c.x-x,c.z-z)<spacing)&&!people.some(p=>!p.onboard&&!p.impact&&Math.hypot(p.x-x,p.z-z)<2.4)
}
function policeCreate(x,z,a,blockade=false){
 let c=makeCar(x,z,a,'Car',false);
 Object.assign(c,{police:true,responseUnit:true,policeBlock:Boolean(blockade),bodyStyle:'sedan',model:0,color:'#3b638b',s:0,condition:100,energy:100});
 return c
}
function policeRemove(c){
 let i=cars.indexOf(c);if(i>=0)cars.splice(i,1);
 invalidateCarGrid()
}
function policeDispatch(){
 if(clock<policeDispatchAt||responseCars.length>=policeResponseLimit(wanted))return false;
 policeDispatchAt=clock+2.5;
 let options=[],target=policeLastSeen||player;
 for(let e of getNavGraph().edges){if(e.surfaceId)continue;
  let dx=e.x2-e.x1,dz=e.z2-e.z1,L=Math.hypot(dx,dz);if(L<9)continue;
  for(let t of [.28,.5,.72]){let x=e.x1+dx*t,z=e.z1+dz*t,d=Math.hypot(x-player.x,z-player.z);if(d<29||d>105)continue;
   let a=Math.atan2(dx,dz),toward=Math.atan2(target.x-x,target.z-z);
   if(Math.cos(toward-a)<0)a+=PI;
   options.push({x:x+Math.cos(a)*1.7,z:z-Math.sin(a)*1.7,a,score:Math.abs(d-43)});
  }
 }
 options.sort((a,b)=>a.score-b.score);
 for(let p of options.slice(0,48)){
  if(!policeSpawnClear(p.x,p.z,p.a,5))continue;
  let path=policePath(p.x,p.z,target.x,target.z,null,target.surfaceId||null);if(!path.length)continue;
  let c=policeCreate(p.x,p.z,p.a);responseCars.push(c);if(!police)police=c;
  return true
 }
 return false
}
function policeClearBlockade(){
 if(!policeBlockade)return;
 for(let c of policeBlockade.cars)policeRemove(c);
 policeBlockade=null
}
function policeClearResponse(){
 for(let c of responseCars)policeRemove(c);
 responseCars.length=0;policeClearBlockade();police=null;policeLastSeen=null;policeDispatchAt=0;policeBlockAt=0
}
// One temporary, deliberately passable arcade formation on an eligible wide road.
function policeBlockadeTry(){
 if(wanted<3||policeBlockade||clock<policeBlockAt)return false;
 policeBlockAt=clock+8;
 let options=[];
 for(let e of getNavGraph().edges){if(e.surfaceId)continue;
  let dx=e.x2-e.x1,dz=e.z2-e.z1,L=Math.hypot(dx,dz);if(L<22)continue;
  let a=Math.atan2(dx,dz),co=Math.cos(a),si=Math.sin(a);
  for(let t of [.38,.62]){
   let x=e.x1+dx*t,z=e.z1+dz*t,d=Math.hypot(x-player.x,z-player.z);
   if(d<39||d>82||Math.hypot(x-(policeLastSeen||player).x,z-(policeLastSeen||player).z)>100)continue;
   if(!actionRoadAt(x+co*5,z-si*5)||!actionRoadAt(x-co*5,z+si*5))continue;
   options.push({x,z,a,co,si,score:Math.abs(d-53)})
  }
 }
 options.sort((a,b)=>a.score-b.score);
 for(let p of options.slice(0,30)){
  let spots=[-1,1].map(s=>({x:p.x+p.co*s*3.7,z:p.z-p.si*s*3.7,a:p.a+s*.32}));
  if(!spots.every(q=>policeSpawnClear(q.x,q.z,q.a,4.2)))continue;
  policeBlockade={x:p.x,z:p.z,at:clock,cars:spots.map(q=>policeCreate(q.x,q.z,q.a,true))};
  policeBlockAt=clock+30;notice('Police barricade active!');return true
 }
 return false
}
function policeMove(c,dt,target,visible){
 let state=c.pursuit||(c.pursuit={path:[],at:-100,targetX:Infinity,targetZ:Infinity,stuck:0,reverse:0});
 let d=Math.hypot(c.x-target.x,c.z-target.z);
 if(d<2.4&&layerOverlap(c,target)){c.s=0;return}
 if(clock>=state.at){
  if(!state.path.length||Math.hypot(target.x-state.targetX,target.z-state.targetZ)>6||state.stuck>.7){
   state.path=policePath(c.x,c.z,target.x,target.z,c.surfaceId||null,target.surfaceId||null);state.targetX=target.x;state.targetZ=target.z;
  }
  state.at=clock+1.1
 }
 while(state.path.length&&Math.hypot(state.path[0].x-c.x,state.path[0].z-c.z)<3.6)state.path.shift();
 let direct=visible&&layerOverlap(c,target)&&d<22&&clearSight(c.x,c.z,target.x,target.z),way=direct?target:state.path[0];
 if(!way){c.s=0;return}
 let aim=Math.atan2(way.x-c.x,way.z-c.z),diff=Math.atan2(Math.sin(aim-c.a),Math.cos(aim-c.a)),reversing=state.reverse>0;
 if(reversing){state.reverse=Math.max(0,state.reverse-dt);c.a+=clamp(diff,-1.5*dt,1.5*dt)*-.7}
 else c.a+=clamp(diff,-2.5*dt,2.5*dt);
 let desired=reversing?-2.5:(6+wanted*1.25)*clamp(1-Math.abs(diff)*.48,.13,1);
 if(!reversing)desired=Math.min(desired,trafficFollowing(c),Math.max(1,(d-2.4)*1.65));
 let before=c.s;c.s+=(desired-c.s)*Math.min(1,dt*4.5);
 c.braking=c.s<before-.08;
 let x=c.x+Math.sin(c.a)*c.s*dt,z=c.z+Math.cos(c.a)*c.s*dt;
 if(moveAllowed(c,x,z)&&Math.abs(c.s)>.1){c.x=x;c.z=z;state.stuck=Math.max(0,state.stuck-dt*2)}
 else{c.s=0;state.stuck+=dt}
 if(state.stuck>1.5&&!reversing){state.reverse=.82;state.at=clock;state.stuck=0;state.path=[]}
}
function policeTick(dt){
 if(!wanted)return;
 if(!policeLastSeen)policeLastSeen={x:player.x,z:player.z,surfaceId:player.surfaceId||null};
 policeDispatch();
 let units=policeBlockade?[...responseCars,...policeBlockade.cars]:responseCars,visible=false,near=false,catchable=false;
 for(let c of units){
  let d=Math.hypot(c.x-player.x,c.z-player.z),sees=d<35&&layerOverlap(c,player)&&clearSight(c.x,c.z,player.x,player.z);
  if(sees){visible=true;policeLastSeen={x:player.x,z:player.z,surfaceId:player.surfaceId||null}}
  if(d<32&&layerOverlap(c,player))near=true;
  if(sees&&d<(ride?extentLength(c)+extentLength(ride)+1.4:4)&&(!ride||Math.abs(ride.s)<2))catchable=true;
 }
 let foot=people.some(p=>p.officer&&p.footChasing&&!p.impact&&Math.hypot(p.x-player.x,p.z-player.z)<20);
 for(let c of responseCars)policeMove(c,dt,policeLastSeen,visible);
 if(policeBlockade&&clock-policeBlockade.at>25&&Math.hypot(player.x-policeBlockade.x,player.z-policeBlockade.z)>45)policeClearBlockade();
 policeBlockadeTry();
 caughtFor=catchable?caughtFor+dt:Math.max(0,caughtFor-dt*1.5);
 evadeFor=!visible&&!near&&!foot&&clock-lastCrime>10?evadeFor+dt:Math.max(0,evadeFor-dt);
 if(caughtFor>2.5){openPoliceStop(false);return}
 if(evadeFor>12){clearWanted();notice('Wanted level cleared!')}
}
function policeNearestDistance(){
 let d=Infinity;for(let c of responseCars)d=Math.min(d,Math.hypot(c.x-player.x,c.z-player.z));if(policeBlockade)for(let c of policeBlockade.cars)d=Math.min(d,Math.hypot(c.x-player.x,c.z-player.z));return d
}
