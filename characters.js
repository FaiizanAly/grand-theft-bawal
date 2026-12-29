/* GTB original articulated character rig. Each body piece is a persistent
   mesh, posed by joint transforms, rather than re-tessellated each animation frame.
   High-detail actors are deliberately budgeted; the original human mesh remains
   the fallback for distant/low-quality actors and special existing poses. */
const rigMeshes=new Map();
let rigUsed=0;
function rigBeginFrame(){rigUsed=0}
function rigSample(actor,x,z,enabled){
 let old=actor.gaitSample,d=old?Math.hypot(x-old.x,z-old.z):0,dt=old?Math.max(0,clock-old.at):0;
 if(!old){old=actor.gaitSample={x,z,phase:actor.phase||0,at:clock,walk:0,speed:0};return 0}
 if(dt>0){
  let measured=d<2&&enabled?Math.min(8,d/dt):0;
  old.speed=(old.speed||0)+(measured-(old.speed||0))*(1-Math.exp(-dt*12));
  let stride=1.28+clamp((old.speed-2)/5,0,1)*.65;
  old.phase=(old.phase+(d<2&&enabled?d:0)*PI*2/stride)%(PI*2);
  old.walk=Math.sin(old.phase)*clamp(old.speed/.85,0,1);
  old.x=x;old.z=z;old.at=clock;
 }
 return enabled?old.walk:0
}
function rigPose(phase,speed,ground=[0,0],air=0,landing=0,punch=0){
 const run=clamp((speed-2.4)/4,0,1),amount=clamp(speed/.8,0,1),bend=clamp(landing,0,1)*.12;
 let hipY=.765-.035*run-bend+.014*Math.cos(phase*2)*amount,legs=[],arms=[];
 for(let i=0;i<2;i++){
  let side=i*2-1,t=((phase/(PI*2)+i*.5)%1+1)%1,stance=.58-.10*run,reach=(.24+.15*run)*amount;
  let footZ=t<stance?reach*(1-2*t/stance):reach*(-Math.cos(PI*(t-stance)/(1-stance)));
  let lift=t<stance?0:Math.sin(PI*(t-stance)/(1-stance))*(.12+.13*run)*amount;
  let hip=[side*.098,hipY,0],ankle=[side*.112,.105+lift+ground[i],footZ];
  if(air>0){ankle[1]+=.10*air+(i===0?.045:0)*air;ankle[2]+=(i===0?.20:-.14)*air}
  // Constrain reachable ankle positions to the two limb lengths.
  let delta=ankle.map((v,k)=>v-hip[k]),len=Math.hypot(...delta),cap=.735;
  if(len>cap)ankle=hip.map((v,k)=>v+delta[k]*cap/len);
  let knee=ikKnee(hip,ankle,.375,.365);legs.push({hip,knee,ankle});
  let swing=-Math.cos(t*PI*2)*amount*(.16+.16*run);
  let shoulder=[side*.205,hipY+.50,.005],elbow=[side*.251,hipY+.245+.045*run,swing*.54],wrist=[side*.246,hipY+.025+.15*run,swing];
  if(air>0){elbow[1]+=.08*air;wrist[1]+=.23*air;wrist[2]+=.16*air}
  if(punch>0&&side===1){elbow=[.25,hipY+.36,.16*punch];wrist=[.18,hipY+.35,.45*punch]}
  arms.push({shoulder,elbow,wrist});
 }
 return {hipY,legs,arms,lean:run*.085,twist:Math.sin(phase)*amount*.055}
}
function rigMakeMeshes(shirt,pants,appearance,officer){
 let key=[shirt,pants,appearance,officer].join('|'),cached=rigMeshes.get(key);if(cached)return cached;
 let skin=skinPalette[appearance%skinPalette.length],hair=appearance%4===0?'#49403a':'#252824',out={};
 const build=(name,fn)=>{let a=[];fn(a);out[name]=new Float32Array(a)};
 const tube=(a,r0,r1,c)=>modelTube(a,[0,0,0],[0,1,0],r0,r1,c,8);
 build('thigh',a=>tube(a,.078,.063,pants));build('shin',a=>tube(a,.064,.041,pants));
 build('upper',a=>tube(a,.064,.045,shirt));build('fore',a=>tube(a,.043,.031,skin));
 build('knee',a=>orb(a,0,0,0,.064,.065,.062,pants));build('elbow',a=>orb(a,0,0,0,.044,.043,.044,skin));
 build('hand',a=>{orb(a,0,-.024,0,.035,.053,.031,skin);for(let i=0;i<4;i++)box(a,(i-1.5)*.015,-.066,.009,.012,.037,.020,skin);orb(a,-.033,-.023,.014,.013,.026,.016,skin)});
 build('shoe',a=>{orb(a,0,-.038,.055,.065,.060,.127,'#343834');box(a,0,-.084,.053,.129,.027,.222,'#646961');for(let k=0;k<3;k++)box(a,0,.007,.027+k*.024,.065,.013,.013,'#96968b')});
 build('body',a=>{
  // Tapered connected torso rings; pulled-in waist and natural shoulder contour.
  let c=rgb(shirt),rings=[[.01,.17,.107],[.15,.169,.112],[.35,.208,.130],[.47,.213,.113],[.51,.139,.093]];
  for(let j=0;j<rings.length-1;j++){let r=rings[j],s=rings[j+1];for(let i=0;i<12;i++){let t=i*PI/6,u=(i+1)*PI/6,at=(v,k)=>[v[1]*Math.cos(k),v[0],v[2]*Math.sin(k)];triangle(a,at(r,t),at(r,u),at(s,u),c,.91+.09*Math.sin(t));triangle(a,at(r,t),at(s,u),at(s,t),c,.91+.09*Math.sin(t))}}
  orb(a,0,-.025,0,.167,.104,.111,pants);orb(a,0,.53,0,.062,.083,.067,skin);
  for(let s of [-1,1]){orb(a,s*.19,.44,0,.075,.085,.092,shirt);box(a,s*.13,.24,.098,.017,.15,.018,shirt)}
  box(a,0,.26,.128,.016,.32,.014,'#a69d87');box(a,-.106,.34,.127,.069,.064,.014,shirt);box(a,0,.015,.124,.073,.035,.014,'#55534c');
  if(officer){box(a,.105,.38,.129,.052,.023,.016,'#d6be82');box(a,0,.03,0,.34,.055,.245,'#484137')}
  else if(appearance%5===2){orb(a,0,-.01,0,.179,.14,.123,shirt)}
 });
 for(let blink of [0,1])build('head'+blink,a=>{
  orb(a,0,.14,0,.115,.157,.121,skin,true);orb(a,0,.085,.026,.101,.091,.097,skin);
  orb(a,0,.224,-.023,.120,.081,.122,hair,true);for(let k=-2;k<=2;k++)orb(a,k*.036,.259-Math.abs(k)*.007,-.04,.030,.032,.081,hair);
  for(let side of [-1,1]){orb(a,side*.112,.138,0,.019,.031,.021,skin);box(a,side*.041,.153,.112,.036,.012,.011,blink?'#795640':'#e3d9c9');if(!blink)box(a,side*.041,.154,.120,.014,.014,.009,'#382b26');box(a,side*.043,.176,.111,.036,.012,.015,hair)}
  orb(a,0,.124,.123,.019,.027,.025,skin);box(a,0,.074,.113,.043,.009,.015,'#905d4c');
  if(appearance%4===1||appearance%4===3)box(a,0,.093,.124,.058,.018,.018,hair);
  if(officer){box(a,0,.28,0,.263,.07,.255,'#a38b64');box(a,0,.252,.112,.267,.03,.14,'#514b3b')}
 });
 if(rigMeshes.size>=40)rigMeshes.delete(rigMeshes.keys().next().value);rigMeshes.set(key,out);return out;
}
function rigDraw(a,x,z,heading,shirt,pants,appearance,officer,owner,y,strike){
 let body=rigMakeMeshes(shirt,pants,appearance,officer),phase=owner.gaitSample?.phase||0,speed=owner.gaitSample?.speed||0,
 scale=.94+(appearance%5)*.029,wide=.89+(appearance%4)*.075,co=Math.cos(heading),si=Math.sin(heading),base=entityY(owner,x,z)+y;
 let air=owner===player&&jump>0?Math.sin(Math.PI*jump/.64):0,land=owner===player?Math.max(0,1-(clock-(owner.landAt??-100))/.19):0,
 punch=strike?Math.sin(Math.PI*clamp(((owner===player?playerStrike:owner.strikeUntil)-clock)/.22,0,1))+.15:0;
 let pose=rigPose(phase,speed,[0,0],air,land,punch);
 let floor=pose.legs.map(({ankle:p})=>y>.06?0:clamp((entityY(owner,x+p[0]*co+p[2]*si,z-p[0]*si+p[2]*co)-entityY(owner,x,z))/scale,-.13,.13));
 pose=rigPose(phase,speed,floor,air,land,punch);
 const worldPoint=p=>[x+p[0]*wide*co+p[2]*si,base+p[1]*scale,z-p[0]*wide*si+p[2]*co];
 function emit(mesh,origin,u=[1,0,0],v=[0,1,0],w=[0,0,1],length=1,tracked=false){
  let o=worldPoint(origin),vec=b=>[b[0]*wide*co+b[2]*si,b[1]*scale,-b[0]*wide*si+b[2]*co],U=vec(u),V=vec(v.map(n=>n*length)),W=vec(w),tf=[U[0],V[0],W[0],o[0],U[1],V[1],W[1],o[1],U[2],V[2],W[2],o[2]];
  if(batching){queueEntity(mesh,tf);if(tracked)trackMotion(owner,mesh,tf)}
  else for(let i=0;i<mesh.length;i+=6){let px=mesh[i],py=mesh[i+1],pz=mesh[i+2];a.push(tf[0]*px+tf[1]*py+tf[2]*pz+tf[3],tf[4]*px+tf[5]*py+tf[6]*pz+tf[7],tf[8]*px+tf[9]*py+tf[10]*pz+tf[11],mesh[i+3],mesh[i+4],mesh[i+5])}
 }
 function bone(mesh,start,end){let d=end.map((n,i)=>n-start[i]),l=Math.hypot(...d)||.001,v=norm(d),ref=Math.abs(v[2])>.9?[1,0,0]:[0,0,1],u=norm(cross(v,ref)),w=cross(u,v);emit(mesh,start,u,v,w,l)}
 let twist=pose.twist,lean=pose.lean,up=norm([0,1,lean]),right=norm([Math.cos(twist),0,-Math.sin(twist)]),forward=norm(cross(right,up));
 emit(body.body,[0,pose.hipY,0],right,up,forward,1+.003*Math.sin(clock*2.2+(owner.phase||0)),true);
 let blink=((clock+(owner.phase||0)*.73)%4.7)<.10;emit(body['head'+Number(blink)],[0,pose.hipY+.60,lean*.45],right,[0,1,0],norm(cross(right,[0,1,0])));
 for(let i=0;i<2;i++){let l=pose.legs[i],arm=pose.arms[i];bone(body.thigh,l.hip,l.knee);bone(body.shin,l.knee,l.ankle);emit(body.knee,l.knee);emit(body.shoe,l.ankle);bone(body.upper,arm.shoulder,arm.elbow);bone(body.fore,arm.elbow,arm.wrist);emit(body.elbow,arm.elbow);emit(body.hand,arm.wrist)}
}
function rigEligible(owner,x,z,y,fall,flat,seated,strike){
 if(!owner||quality<.9||fall||flat||seated||owner.impact||owner===player&&melaRide)return false;
 if(owner===player)return true;
 if(y>.04||rigUsed>=(mobileMode?2:5)||Math.hypot(x-player.x,z-player.z)>(mobileMode?10:15))return false;
 // Keep the existing phone activity and its object pose intact.
 if(!strike&&!owner.officer&&!owner.vendor&&Math.abs(owner.gaitSample?.walk||0)<.07&&Math.sin(clock*.24+(owner.phase||0)*5)>.82)return false;
 rigUsed++;return true
}
// Oriented footprint test shared by player movement and nearby walking NPCs.
// Permit movement out of an existing overlap (for example after vehicle exit).
function rigVehiclePenetration(c,x,z,r=.27){
 let co=Math.cos(c.a),si=Math.sin(c.a),dx=x-c.x,dz=z-c.z,
 w=vehicleBounds36(c).w,
 l=extentLength(c),localX=dx*co-dz*si,localZ=dx*si+dz*co;
 return Math.max(0,Math.min(w+r-Math.abs(localX),l+r-Math.abs(localZ)))
}
function rigCanStep(ox,oz,x,z,r=.27,owner=null){
 for(let c of nearbyCars(x,z,4)){
  if(c.tip||owner&&!layerOverlap(owner,c,x,z)||!owner&&entityY(c)>2.5)continue;
  let penetration=rigVehiclePenetration(c,x,z,r);
  if(penetration>0&&penetration>=rigVehiclePenetration(c,ox,oz,r)-.0001)return false;
 }
 return true
}
