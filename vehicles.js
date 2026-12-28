// GTB v3.2 — original arcade drivetrain, terrain-following suspension and vehicle geometry.
// Uses metres/seconds, the existing fixed simulation substeps and collision system.
function vehicleSpec(c){
 let s=c.type==='Car'?shapeFor(c):null;
 if(s?.supercar)return {accel:11,brake:14,drag:.59,steer:2.4,limit:32,wheelbase:2.35,angle:.59,spring:17,roll:.64,gears:6};
 if(s?.pickup||s?.van)return {accel:6.2,brake:9.1,drag:.79,steer:1.65,limit:26,wheelbase:2.35,angle:.52,spring:11,roll:1.18,gears:5};
 let base=vehicleHandling[c.type]||vehicleHandling.Car;
 const data={
  Car:[26,2.35,.61,14,1,5],
  'Tuk-tuk':[14,1.89,.72,10,1.36,1],
  Scooter:[20,1.56,.64,13,1.6,1],
  Bike:[25,1.66,.65,16,1.75,5],
  Bus:[17,3.10,.51,9,1.4,5],
  Truck:[17,3.10,.53,10,1.35,5]};
 let [limit,wheelbase,angle,spring,roll,gears]=data[c.type]||data.Car;
 if(s&&c.bodyStyle==='utility'){spring=11;roll=1.30}
 return {...base,limit,wheelbase,angle,spring,roll,gears}
}
function vehicleTransmission(c,spec=vehicleSpec(c),throttle=0){
 let speed=Math.abs(c.s||0),isElectric=spec.gears===1;
 if(isElectric)return {label:c.s<-.15?'R':speed<.12&&!throttle?'N':'D',gear:1,rpm:Math.round(speed/spec.limit*4200),electric:true};
 let normalized=speed/spec.limit,gear=clamp(Math.floor(normalized*spec.gears*1.12)+1,1,spec.gears);
 let segment=spec.limit/(spec.gears*1.12),range=clamp((speed-(gear-1)*segment)/segment,0,1);
 let rpm=Math.round(850+(gear===1?range*4000:1500+range*2900)+Math.max(0,throttle)*230);
 return {label:c.s<-.15?'R':speed<.12&&!throttle?'N':String(gear),gear,rpm,electric:false}
}
function vehicleRoadSample(c){
 if(!c.roadSample||clock-c.roadSample.at>.25||Math.hypot(c.x-c.roadSample.x,c.z-c.roadSample.z)>2.8)c.roadSample={x:c.x,z:c.z,at:clock,road:actionRoadAt(c.x,c.z)};
 return c.roadSample.road
}
function vehicleGrade(c){
 let si=Math.sin(c.a),co=Math.cos(c.a);
 return clamp((surfaceHeight(c.x+si*1.2,c.z+co*1.2)-surfaceHeight(c.x-si*1.2,c.z-co*1.2))/2.4,-.45,.45)
}
// Brake before reversing; keep a scalar arcade speed but steer with a bicycle-model yaw.
function vehicleMotionStep(c,dt,throttle,turn,handbrake,wet=0,snow=0,onRoad=true,grade=0){
 const spec=vehicleSpec(c),before=c.s||0,driveable=c.energy>.01&&c.condition>5;
 let grip=clamp(1-wet*.30-snow*.13-(onRoad?0:.16),.42,1),limit=spec.limit*(.30+.70*c.condition/100),s=before;
 if(!driveable){throttle=0;s*=Math.pow(.02,dt)}
 let opposite=throttle&&Math.abs(s)>.12&&Math.sign(s)!==throttle,
 brake=Boolean(handbrake||opposite);
 if(opposite)s=Math.sign(s)*Math.max(0,Math.abs(s)-spec.brake*grip*dt);
 else if(throttle&&driveable){
  let taper=.44+.56*(1-clamp(Math.abs(s)/limit,0,1)),t=vehicleTransmission(c,spec,throttle);
  if(!t.electric&&t.gear>(c.transmissionGear||1))c.shiftRemaining=.13;
  c.transmissionGear=t.gear;c.shiftRemaining=Math.max(0,(c.shiftRemaining||0)-dt);
  let band=t.electric?1:clamp(1.06-Math.abs(t.rpm-3400)/12000,.82,1.05),shift=c.shiftRemaining>0?.56:1;
  s+=throttle*spec.accel*taper*grip*band*shift*dt
 }
 else s*=Math.exp(-dt*spec.drag*(onRoad?1:1.35));
 if(handbrake){let drift=Math.abs(turn)>.25&&Math.abs(s)>6;let b=spec.brake*grip*(drift?.48:1);s=Math.sign(s)*Math.max(0,Math.abs(s)-b*dt)}
 if(Math.abs(s)>.12&&driveable)s-=grade*3.2*dt;
 if(Math.abs(s)<.045&&!throttle)s=0;
 c.s=clamp(s,-Math.min(5,limit),limit);c.braking=brake;c.longAccel=(c.s-before)/Math.max(dt,.001);
 c.steer=(c.steer||0)+(turn-(c.steer||0))*(1-Math.exp(-dt*(Math.abs(c.s)<4?11:7)));
 const speed=Math.abs(c.s),drift=actionGrip(c,c.steer,handbrake,wet);
 let steering=spec.angle*c.steer/(1+speed*.032),
 yawRate=clamp(c.s/spec.wheelbase*Math.tan(steering),-spec.steer,spec.steer)*grip*(1-drift.drift*.25);
 c.a+=yawRate*dt;c.steeringAngle=steering;c.yawRate=yawRate;
 let targetSlip=drift.slip+(onRoad?0:c.steer*.07*clamp(speed/12,0,1));
 c.slip=(c.slip||0)+(targetSlip-(c.slip||0))*(1-Math.exp(-dt*5.7));
 const heading=c.a-c.slip*Math.sign(c.s);c.driveTrain=vehicleTransmission(c,spec,throttle);
 return {x:c.x+Math.sin(heading)*c.s*dt,z:c.z+Math.cos(heading)*c.s*dt,drift:drift.drift}
}
function vehicleEnginePitch(c){
 let t=c.driveTrain||vehicleTransmission(c);
 if(t.electric)return 76+Math.abs(c.s||0)*6.5;
 return (c.type==='Truck'||c.type==='Bus'?36:45)+t.rpm*(c.type==='Bike'?.028:.022)
}
// Sample the four chassis support positions. Independent tyre heights follow the ground;
// the sprung body smoothly approaches the support plane and acceleration load transfer.
function vehicleGroundAt(c,dx,dz){
 let co=Math.cos(c.a),si=Math.sin(c.a);return surfaceHeight(c.x+dx*co+dz*si,c.z-dx*si+dz*co)
}
function vehicleSpring(old,velocity,target,dt,k){
 let y=Number.isFinite(old)?old:target,v=Number.isFinite(velocity)?velocity:0;
 for(let left=Math.min(dt,.12);left>.00001;){let h=Math.min(.016,left);v+=(k*k*(target-y)-2*k*.86*v)*h;y+=v*h;left-=h}
 return [y,v]
}
function vehicleSuspension(c,dt,turn,delta,driven){
 let spec=vehicleSpec(c),half=spec.wheelbase*.5,w=isBike(c)?.18:c.type==='Tuk-tuk'?.72:c.type==='Bus'||c.type==='Truck'?1.03:.89,
 g0=surfaceHeight(c.x,c.z),fl=vehicleGroundAt(c,-w,half),fr=vehicleGroundAt(c,w,half),rl=vehicleGroundAt(c,-w,-half),rr=vehicleGroundAt(c,w,-half);
 let planePitch=-Math.atan2((fl+fr-rl-rr)*.5,half*2),planeRoll=Math.atan2((fr+rr-fl-rl)*.5,w*2),height=clamp((fl+fr+rl+rr)*.25-g0,-.24,.24);
 let accel=driven?c.longAccel||0:dt>.001?delta/dt:0,lateral=driven?(c.yawRate||0)*Math.abs(c.s):turn*Math.abs(c.s)*.85,
 pitch=planePitch-clamp(accel*.0045,-.09,.09),roll=planeRoll+clamp(lateral*.0045*spec.roll,-.13,.13);
 if(isBike(c))roll=planeRoll-clamp(lateral*.009,-.32,.32);
 let bob=Math.min(.018,Math.abs(c.s)*.0008)*Math.sin((c.rollDistance||0)*4.3);
 let [p,pv]=vehicleSpring(c.visualPitch,c.springPitch,pitch,dt,spec.spring),[r,rv]=vehicleSpring(c.visualRoll,c.springRoll,roll,dt,spec.spring),[h,hv]=vehicleSpring(c.suspensionY,c.springY,height+bob,dt,spec.spring);
 c.visualPitch=p;c.springPitch=pv;c.visualRoll=r;c.springRoll=rv;c.suspensionY=h;c.springY=hv;
 return {ground:g0,heave:h,pitch:p,roll:r,planePitch,planeRoll}
}
// Keep the same collision envelope and wheel centres, vary original body contours.
function vehicleBodyRings(c,shape){
 let t=shape.top,utility=c.bodyStyle==='utility'&&!c.police,hatch=c.bodyStyle==='hatch'&&!c.police,sport=shape.supercar;
 let end=sport?.73:utility?.94:hatch?.75:.76,hood=sport?t-.025:utility?t-.07:t-.045,rear=utility?t-.045:hatch?t-.045:sport?t-.02:t-.02;
 return [[-1.97,.44,end,.76],[-1.80,.36,rear,.90],[-1.59,.43,t,.95],[-1.43,.59,t,.98],[-1.19,.71,Math.max(t,.75),.99],[-.97,.59,t,.98],[-.76,.33,t,.94],[.75,.33,t,.94],[.94,.59,t,.97],[1.17,.71,Math.max(hood,.75),.98],[1.41,.59,Math.max(hood,.69),.97],[1.60,.43,Math.max(hood-.035,.63),.94],[1.80,.36,end+.02,.90],[1.97,.44,end-.035,.76]].map(([z,b,h,w])=>[z,b,Math.max(b+.045,h),w*shape.w])
}
function vehiclePremiumWheel(a,r,w){
 let rubber=rgb('#292c2a'),sidewall=rgb('#343734'),alloy=rgb('#b4bdbb'),inner=rgb('#30383b'),brake=rgb('#767c7a');
 let sections=[[-w/2,.80],[-w*.45,.92],[-w*.31,1],[w*.31,1],[w*.45,.92],[w/2,.80]],n=mobileMode?16:20;
 const pt=(x,rad,t)=>[x,Math.sin(t)*rad*r,Math.cos(t)*rad*r];
 for(let j=0;j<sections.length-1;j++)for(let i=0;i<n;i++){let t=i*PI*2/n,u=(i+1)*PI*2/n,[x0,r0]=sections[j],[x1,r1]=sections[j+1],col=j===2&&i%2?sidewall:rubber;triangle(a,pt(x0,r0,t),pt(x1,r1,t),pt(x1,r1,u),col,.91);triangle(a,pt(x0,r0,t),pt(x1,r1,u),pt(x0,r0,u),col,.91)}
 for(let sign of [-1,1]){let x=sign*(w*.5+.003),outer=x+sign*.008;
  for(let i=0;i<n;i++){let t=i*PI*2/n,u=(i+1)*PI*2/n;triangle(a,pt(x,.80,t),pt(x,.80,u),pt(x,.70,u),rubber);triangle(a,pt(x,.80,t),pt(x,.70,u),pt(x,.70,t),rubber);triangle(a,pt(outer,.70,t),pt(outer,.70,u),pt(outer,.61,u),alloy);triangle(a,pt(outer,.70,t),pt(outer,.61,u),pt(outer,.61,t),alloy);triangle(a,[x-sign*.018,0,0],pt(x-sign*.018,.62,t),pt(x-sign*.018,.62,u),i%4===0?brake:inner)}
  for(let i=0;i<5;i++){let t=i*PI*2/5,u=t+.24;triangle(a,pt(outer,.16,t-.28),pt(outer,.64,t),pt(outer,.64,u),alloy);triangle(a,pt(outer,.16,t-.28),pt(outer,.64,u),pt(outer,.19,t+.40),alloy)}
  for(let i=0;i<10;i++)triangle(a,[outer,0,0],pt(outer,.18,i*PI/5),pt(outer,.18,(i+1)*PI/5),alloy);
 }
}
function vehicleDetail32(a,c){
 const p=(x,y,z,w,h,d,col)=>box(a,x,y,z,w,h,d,col);
 if(c.type==='Car'){
  let s=shapeFor(c),t=s.top,roof=s.roof;
  // Original panel seams and trim, behind front and rear lamp overlays.
  for(let side of [-1,1]){
   let sx=side*.958*s.w;for(let z of [-.82,.72])p(sx,t-.17,z,.017,.24,.018,'#454b49');
   p(sx,t-.27,-.05,.021,.025,1.34,'#39403e');
   modelTube(a,[side*.747,roof-.07,s.back],[side*.80,t+.045,s.pickup?-.38:s.supercar?-1.50:c.bodyStyle==='sedan'?-1.24:-1.65],.018,.018,'#384347',5);
   modelTube(a,[side*.70,roof-.055,s.front],[side*.78,t+.02,1.02],.024,.022,'#303d40',5);
   p(side*.61,.735,1.962,.45,.20,.025,'#333c3b');p(side*.61,.742,1.979,.32,.09,.017,'#e5e9d4');
   p(side*.62,.735,-1.974,.42,.19,.021,'#64342e');p(side*.62,.755,-1.988,.31,.069,.020,'#bd4336');
   if(!s.supercar)p(side*.61,.33,-1.87,.13,.065,.19,'#92998f');
  }
  p(0,.48,2.02,1.15,.085,.036,'#333d3c');for(let i=-4;i<=4;i++)p(i*.118,.48,2.044,.022,.07,.018,'#686f6d');
 }else if(c.type==='Bus'||c.type==='Truck'){
  const bus=c.type==='Bus';for(let side of [-1,1]){p(side*1.09,.66,-1.85,.04,.28,.21,'#363a38');p(side*1.09,.66,1.85,.04,.28,.21,'#363a38');for(let i=0;i<4;i++)p(side*1.09,.90,-1.95+i*1.0,.028,.046,.16,'#d5ac66')}
  if(bus){p(0,2.76,-.68,1.24,.19,1.27,'#b9c1bc');for(let j=0;j<5;j++)p(0,2.865,-1.09+j*.18,1.05,.02,.045,'#535f5d')}
  else{for(let s of [-1,1])for(let z of [-1.9,-1.1,-.3,.5])p(s*1.09,1.57,z,.055,1.20,.06,'#76644b');p(0,2.40,1.67,2.06,.11,1.5,c.color)}
 }else if(c.type==='Tuk-tuk'){for(let s of [-1,1]){p(s*.72,1.08,-.66,.045,.05,.94,'#a9a27d');p(s*.51,1.50,.88,.085,.13,.10,'#43514a')}p(0,1.10,.51,.43,.055,.10,'#363b36')}
 else if(isBike(c)){for(let side of [-1,1]){let r=c.type==='Bike'?.34:.29,z=c.type==='Bike'?-.83:-.78;modelTube(a,[side*.12,r+.01,z],[side*.12,.76,-.38],.028,.038,'#a1aca8',6);p(side*.18,.52,-.18,.13,.055,.24,'#373b37')}p(0,1.32,.56,.24,.12,.10,'#485655');p(0,1.39,.56,.16,.016,.075,'#a7b9b6')}
}

// Mount small lamp/indicator meshes on the same sprung body as their housing.
function vehicleMount(c,x,y,z){
 let pitch=c.visualPitch||0,roll=c.visualRoll||0,cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll),yy=y-.48;
 let zp=z*cp+yy*sp;yy=yy*cp-z*sp;
 let xp=x*cr-yy*sr;yy=x*sr+yy*cr;
 let si=Math.sin(c.a),co=Math.cos(c.a);
 return [c.x+xp*co+zp*si,yy+.48+(c.suspensionY||0)+surfaceHeight(c.x,c.z),c.z-xp*si+zp*co]
}
