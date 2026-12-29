/* Original GTB street, foliage and railway model details. No external assets.
   Uses the existing packed 6-float mesh format and WebGL chunk renderer. */
const realismDetailRanges=[];
const realismStats={facades:0,drains:0,roadPatches:0,trees:0,railProps:0,streetProps:0};
function modelTube(a,from,to,r0,r1,color,n=7){
 let d=norm(to.map((v,i)=>v-from[i])),ref=Math.abs(d[1])>.92?[1,0,0]:[0,1,0],u=norm(cross(d,ref)),v=cross(d,u),col=rgb(color);
 let ring=(p,r,t)=>p.map((x,i)=>x+r*(Math.cos(t)*u[i]+Math.sin(t)*v[i]));for(let j=0;j<n;j++){let t=j*2*PI/n,k=(j+1)*2*PI/n,p=ring(from,r0,t),q=ring(from,r0,k),r=ring(to,r1,t),s=ring(to,r1,k);triangle(a,p,q,s,col,.86+.13*Math.cos(t));triangle(a,p,s,r,col,.86+.13*Math.cos(t))}
}
function realismTree(x,y,z,r){
 let f=districtHash(x,z),trunkY=y-r*.92,base=[x,trunkY,z],fork=[x+r*.06,y-r*.26,z-r*.08],rank=districtHash(x,z,2),palette=f<.35?['#4f7540','#6c8748','#385e36']:f<.7?['#67864b','#3f6743','#7a9458']:['#527c47','#3c6741','#759150'];
 modelTube(world,base,fork,r*.095,r*.055,'#735d41',8);
 for(let j=0;j<6;j++){let a=j*2.39996+f*5,h=y+(j%3-.4)*r*.24,tip=[x+Math.cos(a)*r*.66,h,z+Math.sin(a)*r*.66];modelTube(world,fork,tip,r*.039,r*.010,'#79674d',6)}
 let start=world.length;
 // Asymmetric twig/leaf clusters, with octagonal crowns and individual leaf cards.
 for(let j=0;j<17;j++){let a=j*2.39996+f*9,rr=r*(.27+.12*districtHash(x+j,z)),rad=j===16?0:r*(.34+.44*districtHash(x,z+j)),cx=x+Math.cos(a)*rad,cz=z+Math.sin(a)*rad,cy=y+r*(.21+.45*Math.sin(j*1.8))+(j===16?r*.5:0),c=rgb(palette[j%3]);let rings=7;
  for(let k=0;k<rings;k++){let t=k*2*PI/rings,n=(k+1)*2*PI/rings,p=[cx+Math.cos(t)*rr,cy,cz+Math.sin(t)*rr],q=[cx+Math.cos(n)*rr,cy,cz+Math.sin(n)*rr];triangle(world,[cx,cy+rr*.76,cz],p,q,c,1.03);triangle(world,[cx,cy-rr*.63,cz],q,p,c,.72);
   if(j%2===0){let leaf=[cx+Math.cos(t)*rr*1.12,cy+rr*.1,cz+Math.sin(t)*rr*1.12],side=[-Math.sin(t)*rr*.17,rr*.13,Math.cos(t)*rr*.17];triangle(world,p,leaf,p.map((v,i)=>v+side[i]),c,1.06)}
  }
 }
 for(let i=start+3;i<world.length;i+=6)world[i]=world[i]%2+30;
 vegetationRanges.push({start,end:world.length,rank});shadeTrees.push({x,z,h:y+1.2,r});realismStats.trees++;
}
function detailedFacade(x,z,w,d,h,label,front=0){
 if(w<4||d<3)return;let detailStart=world.length,f=districtHash(x,z,12),side=front===PI?-1:1,face=z+side*(d/2+.09),wall='#d4c9b5',steel='#515b5b';
 // Roof gutter and drainpipe: sit against the existing facade, not in its collision path.
 let px=x-w*.43,pipeZ=face+side*.07;b(px,h*.47,pipeZ,.095,h*.91,.095,'#77776c');b(x,h-.1,face+side*.08,w,.13,.22,'#a39c8a');
 if(label){let doorW=Math.min(3.3,w*.32),xx=x+w*.26;
  // A recessed-looking rolling shutter and lintel, leaving the original signage untouched.
  b(xx,1.26,face+side*.12,doorW,2.49,.095,'#717a78');
  for(let row=0;row<11;row++)b(xx,.18+row*.21,face+side*.18,doorW-.1,.026,.035,'#4b5758');
  b(xx,2.58,face+side*.16,doorW+.19,.22,.25,'#a6a299');
  b(x-w*.24,1.34,face+side*.13,w*.33,2.28,.07,'#4c6570');for(let j=-1;j<=1;j++)b(x-w*.24+j*w*.11,1.34,face+side*.18,.055,2.3,.05,'#c1b7a0');
  if(w>=10){b(x-w*.25,2.45,face+side*.58,w*.38,.11,.82,'#c2a068');for(let j=-1;j<=1;j++)b(x-w*.25+j*w*.1,2.44,face+side*.92,.055,.16,.06,'#795f43')}
 }else if(h>6&&f>.37){
  let by=3.02,bw=Math.min(w*.53,4.2),bx=x+w*.11;
  b(bx,by,face+side*.38,bw,.17,.76,'#b6a996');
  for(let i=-2;i<=2;i++)b(bx+i*bw*.235,by+.39,face+side*.74,.045,.75,.045,steel);
  b(bx,by+.8,face+side*.74,bw,.055,.065,steel);
 }
 if(h>4.4&&f>.24){let xx=x+w*.32,yy=Math.min(h-.50,3.45);b(xx,yy,face+side*.18,.68,.43,.29,'#c2c5bc');for(let k=-2;k<=2;k++)b(xx+k*.105,yy,face+side*.34,.035,.28,.018,'#596267');b(xx-.28,yy-.27,face+side*.18,.055,.15,.22,'#777a71')}
 if(h>5.2&&f>.64){let xx=x-w*.28,zz=z+d*.22;b(xx,h+.43,zz,.10,.85,.10,'#878b82');let c=rgb('#b2b8b1'),p=[xx,h+.80,zz];for(let j=0;j<8;j++){let a=j*PI/4,k=a+PI/4;triangle(world,p,[xx+Math.cos(a)*.43,h+.98+Math.sin(a)*.14,zz+Math.sin(a)*.26],[xx+Math.cos(k)*.43,h+.98+Math.sin(k)*.14,zz+Math.sin(k)*.26],c,.91)}}
 realismDetailRanges.push({start:detailStart,end:world.length});realismStats.facades++;
}
function buildRealismDistrict(){
 // Detail the existing irregular Senthal street network, without moving any buildings or roads.
 for(let e of senthalEdges){let a=senthalNodes[e.a],q=senthalNodes[e.b],L=Math.hypot(q.x-a.x,q.z-a.z),dx=(q.x-a.x)/L,dz=(q.z-a.z)/L,at=(t,off)=>({x:a.x+dx*t-dz*off,z:a.z+dz*t+dx*off});
  for(let t=7;t<L-7;t+=8){for(let side of [-1,1]){let p=at(t,side*(e.w*.5+.43)),v=at(Math.min(t+3.2,L-5),side*(e.w*.5+.43));if(!safe(p.x,p.z,.12)||!safe(v.x,v.z,.12))continue;townQuad(p,v,.28,'#4d514d',.078);let r=at(t+.45,side*(e.w*.5+.43));b(r.x,.084,r.z,.36,.018,.25,'#777c73',Math.atan2(dx,dz));realismStats.drains++}
   if(districtHash(a.x+t,q.z)>.53){let o=(districtHash(q.x,t)-.5)*(e.w*.48),p=at(t,o),v=at(Math.min(t+1.25,L-4),o+.14);townQuad(p,v,.43,'#424844',.061);realismStats.roadPatches++}
  }
 }
 // Localized landscaping and civic street furniture, safely outside lanes and existing building bounds.
 for(let i=0;i<44;i++){let x=-193+districtHash(i,922)*120,z=-423+districtHash(i,834)*77;if(!townRoadFree(x,z,1.45)||!safe(x,z,1.45)||Math.hypot(x+136,z+386)<7)continue;let r=1.05+districtHash(i,5)*.60,h=2.4+r*.72;
  modelTube(world,[x,0,z],[x,h-r*.8,z],.14,.085,'#68543e',8);realismTree(x,h,z,r);obstacle(x,z,.25,.25,2);realismStats.streetProps++;
 }
 let polePoints=[];
 for(let n of senthalNodes.filter(n=>n.i%2===1)){let x=n.x+6.2,z=n.z+5.8;if(!safe(x,z,.45)||!townRoadFree(x,z,.45))continue;b(x,2.9,z,.15,5.8,.15,'#7e817b');b(x,5.72,z,.95,.10,.10,'#6e6d63');for(let i=-1;i<=1;i++)b(x+i*.37,5.83,z,.08,.20,.08,'#b9bcae');polePoints.push({x,z});obstacle(x,z,.20,.20,5.8);realismStats.streetProps++}
 for(let i=0;i<polePoints.length;i++){let p=polePoints[i],q=polePoints.slice(i+1).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(!q||Math.hypot(p.x-q.x,p.z-q.z)>44)continue;for(let side of [-1,1])for(let j=0;j<5;j++){let point=t=>[p.x+(q.x-p.x)*t+side*.37,5.94-.6*Math.sin(t*PI),p.z+(q.z-p.z)*t];modelTube(world,point(j/5),point((j+1)/5),.017,.017,'#474a46',4)}}
 buildRealismRailway();
}
function buildRealismRailway(){
 // Add ballast, station platform, canopy, fencing and catenary to the existing crossing route.
 for(let x=-278;x<=-150;x+=8){b(x,.012,340,7.95,.11,3.8,'#77746b');realismStats.railProps++}
 for(let x of [-268,-250,-232,-190,-172,-154]){b(x,3.16,343.3,.17,6.3,.17,'#777d78');b(x,6.19,341.7,.11,.13,3.3,'#777d78');b(x,5.76,340,.12,.8,.12,'#8a9284');realismStats.railProps++}
 for(let x=-274;x<-150;x+=8)b(x,5.42,340,8.02,.035,.035,'#4e5654');
 // Platform ends clear the existing arterial and track.
 b(-254,.30,335.15,37,.60,3.7,'#b4a99a');b(-254,.615,336.68,36.9,.055,.16,'#d1be7e');
 for(let x of [-270,-260,-250,-240]){b(x,1.88,333.72,.13,3.55,.13,'#657775');b(x,1.88,336.52,.13,3.55,.13,'#657775');realismStats.railProps++}
 b(-255,3.68,335.2,36,.24,3.5,'#637b81');b(-255,3.82,335.2,36,.06,3.76,'#b3bcb2');
 for(let x of [-265,-255,-245]){b(x,.98,334.36,2.3,.15,.43,'#8c6850');b(x,1.25,334.12,2.3,.45,.09,'#8c6850');for(let s of [-1,1])b(x+s*.88,.78,334.36,.12,.35,.39,'#555e58')}
 sign(-254,2.7,336.85,9,.78,['KISAN MANDI RAIL HALT'],'#365a50','#fff0d1');
 sign(-254,2.2,336.85,5,.48,['PLATFORM 1'],'#4f6170','#fff4d4');
}
function realismRailState(time=clock){let t=((time%70)+70)%70,curve=u=>u*u*(3-2*u),u=t<16?0:t<38?(t-16)/22:t<47?1:t<69?1-(t-47)/22:0,x=-235+80*curve(u);
 let speed=t>=16&&t<38?80*6*u*(1-u)/22:t>=47&&t<69?-80*6*u*(1-u)/22:0;return {t,x,z:340,speed,closed:(t>=20&&t<40)||(t>=50&&t<68),gate:t>=20&&t<40?Math.min(1,(t-20)*2,(40-t)*2):t>=50&&t<68?Math.min(1,(t-50)*2,(68-t)*2):0}}
let realismTrainMeshes=null,realismRailWheel=null;
function railwayVehicleMesh(kind){let a=[],engine=kind===0,freight=kind===2,paint=engine?'#3e737d':freight?'#967455':'#bca45c';
 // Locomotive and original passenger/freight body profiles, bevelled roof and cab nose.
 curvedLoft(a,[[-6.1,.46,2.42,1.18],[-5.8,.40,2.94,1.31],[5.4,.40,2.94,1.31],[6,.53,2.55,1.20]],paint);
 box(a,0,.36,0,2.12,.28,11.7,'#373e40');box(a,0,2.89,0,2.48,.17,11,'#777c78');box(a,0,2.95,0,1.62,.13,10.5,'#919994');
 for(let side of [-1,1]){box(a,side*1.29,1.13,0,.06,.18,11.4,engine?'#e4cd82':'#745543');if(freight){for(let j=-5;j<=5;j++)box(a,side*1.31,1.96,j,.09,1.55,.10,'#6f614f')}else{for(let j=-4.8;j<=4.9;j+=1.6){let z=j;box(a,side*1.30,2.02,z,.07,.68,1.12,'#c6c4b3');box(a,side*1.35,2.02,z,.045,.55,.98,'#395560');box(a,side*1.38,2.02,z,.025,.038,.98,'#9da6a0');if(!engine)box(a,side*1.39,2.02,z,.02,.53,.05,'#9da6a0')}box(a,side*1.31,1.5,-5.2,.07,1.9,.82,'#87958e');box(a,side*1.36,1.69,-4.86,.035,.17,.06,'#2f3c3e')}for(let z of [-4.15,4.15])box(a,side*.81,.41,z,.42,.42,1.8,'#454c49')}
 for(let z of [-6.17,6.05]){box(a,0,.5,z,1.32,.18,.22,'#343a39');box(a,0,.50,z+Math.sign(z)*.25,.21,.15,.37,'#4a504e');if(engine){for(let side of [-1,1]){box(a,side*.48,2.17,z, .72,.65,.065,'#314b58');box(a,side*.74,1.18,z,.24,.18,.065,'#e4d9a3')}}}
 if(engine){for(let j=-3;j<=3;j++)box(a,0,3.10,j*.65,1.22,.13,.18,'#5a6260');modelTube(a,[-.85,3.12,1.2],[0,3.62,1.65],.055,.055,'#656c62');modelTube(a,[.85,3.12,2],[0,3.62,1.65],.055,.055,'#656c62');box(a,0,3.65,1.65,1.24,.07,.11,'#61685d')}
 return new Float32Array(a)
}
function drawRealismRailway(a,lamps){
 if(Math.hypot(player.x+208,player.z-340)>150)return;let r=realismRailState();
 for(let z of [331,349]){let gate=r.gate,ang=(1-gate)*PI/2;
  for(let side of [-1,1]){let px=-208+side*7.9;box(a,px,1.44,z,.37,.35,.36,'#484e49');for(let i=0;i<7;i++){let point=t=>[px-side*t*Math.cos(ang),1.17+t*Math.sin(ang),z];modelTube(a,point(i*1.12),point((i+1)*1.12),.065,.065,i%2?'#dedbd0':'#b5483d',4)}box(lamps,px,1.62,z,.23,.19,.19,r.closed&&Math.floor(clock*4)%2?'#f64a36':r.closed?'#653d33':'#60c478')}
 }
 if(!realismTrainMeshes){realismTrainMeshes=[0,1,2].map(railwayVehicleMesh);let ar=[];wheel(ar,0,0,0,.37,.22,0);realismRailWheel=new Float32Array(ar)}
 let freight=Math.floor(clock/70)%3===2;
 for(let i=0;i<3;i++){let x=r.x-i*12.65,mesh=realismTrainMeshes[i===0?0:freight?2:1];if(Math.hypot(player.x-x,player.z-340)>115)continue;
  let tf=[0,0,1,x,0,1,0,.085,-1,0,0,340];if(batching)queueEntity(mesh,tf);else for(let j=0;j<mesh.length;j+=6)a.push(x+mesh[j+2],mesh[j+1]+.085,340-mesh[j],mesh[j+3],mesh[j+4],mesh[j+5]);
  let spin=(r.x+235)/.37,cs=Math.cos(spin),sn=Math.sin(spin);for(let side of [-1,1])for(let z of [-4.4,-3.4,3.4,4.4]){let wt=[0,sn,cs,x+z,0,cs,-sn,.455,-1,0,0,340-side*.96];if(batching)queueEntity(realismRailWheel,wt)}
  if(i===0){box(lamps,x+6.08,1.19,340-.73,.075,.17,.22,'#f7e0a5');box(lamps,x+6.08,1.19,340+.73,.075,.17,.22,'#f7e0a5')}
 }
}
// Find the closest safe point along the camera ray (including its height), not just its endpoint.
function cameraObstruction(origin,desired){let d=desired.map((v,i)=>v-origin[i]),length=Math.hypot(...d),steps=Math.max(1,Math.ceil(length/.33));for(let i=1;i<=steps;i++){let t=i/steps,p=origin.map((v,k)=>v+d[k]*t);if(flyoverCameraHit(p[0],p[1],p[2])||p[1]<surfaceHeight(p[0],p[2])+.26||nearbyBlocks(p[0],p[2]).some(o=>p[1]<(o.h||3)+.20&&Math.abs(p[0]-o.x)<o.w/2+.16&&Math.abs(p[2]-o.z)<o.d/2+.16)){let safeT=Math.max(.12,(i-1)/steps);return origin.map((v,k)=>v+d[k]*safeT)}}return desired}

function streetDetailVisible(ch,x,z){if(!ch.detail)return true;let d=Math.hypot(Math.max(0,ch.bounds.min[0]-x,x-ch.bounds.max[0]),Math.max(0,ch.bounds.min[2]-z,z-ch.bounds.max[2]));return d<(graphics.texture===0?27:mobileMode?50:85)*(.8+.2*adaptiveScale)}
function railTrainOccupied(x,z,time=clock){if(Math.abs(z-340)>=1.6)return false;let r=realismRailState(time);return x>=r.x-31.6&&x<=r.x+6.2}
function realismRailPeople(){if(Math.hypot(player.x+254,player.z-335)>65)return;for(let i=0;i<5;i++){if(people.some(p=>p.railWaiting===i))continue;let x=[-270,-265,-260,-255,-245][i],z=i%2?334.36:335.7;townPerson(x,z,i%2?'Passenger':'Local',{railWaiting:i,expansion:true,seated:i%2===1,speed:0,a:PI,appearance:(i*3+2)%12})}}
