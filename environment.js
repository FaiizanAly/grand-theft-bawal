/* Original, deterministic GTB countryside. No external geometry or textures. */
const scenicSegments=[],scenicSamples=[],countryPlants=[];
const countryGrid={x:-560,z:548,step:4,nx:281,nz:24,h:null};
function countryHash(x,z){let n=Math.imul(x,374761393)+Math.imul(z,668265263);n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0}
function countryPerlin(x,z){let ix=Math.floor(x),iz=Math.floor(z),u=x-ix,v=z-iz,f=t=>t*t*t*(t*(t*6-15)+10),lerp=(a,b,t)=>a+(b-a)*t;
 let grad=(a,b)=>{let k=countryHash(a,b)%8,ang=k*Math.PI/4;return Math.cos(ang)*(x-a)+Math.sin(ang)*(z-b)};
 return lerp(lerp(grad(ix,iz),grad(ix+1,iz),f(u)),lerp(grad(ix,iz+1),grad(ix+1,iz+1),f(u)),f(v))}
function countrySmooth(a,b,t){t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)}
function countryNoise(x,z){return countryPerlin(x*.008,z*.008)*.58+countryPerlin(x*.021+19,z*.021)*.27+countryPerlin(x*.049,z*.049-13)*.11+countryPerlin(x*.1,z*.1)*.04}
function countryRaw(x,z){return (4.2+countryNoise(x,z)*12)*countrySmooth(548,585,z)}
function countryRoadDistance(x,z){let best={d:Infinity,y:0};for(let i=1;i<scenicSamples.length;i++){let a=scenicSamples[i-1],b=scenicSamples[i],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-a.x-dx*t,z-a.z-dz*t);if(d<best.d)best={d,y:a.y+(b.y-a.y)*t}}return best}
function countryFieldHeight(x,z){let q=countryRoadDistance(x,z);return Math.max(0,q.y+(countryRaw(x,z)-q.y)*countrySmooth(13,29,q.d))*countrySmooth(548,552,z)}
function countrySurfaceHeight(x,z){let g=countryGrid;if(!g.h||z<548)return 0;let xx=Math.max(0,Math.min(g.nx-1.00001,(x-g.x)/g.step)),zz=Math.max(0,Math.min(g.nz-1.00001,(z-g.z)/g.step)),i=Math.floor(xx),j=Math.floor(zz),u=xx-i,v=zz-j,at=(a,b)=>g.h[b*g.nx+a],a=at(i,j),b=at(i+1,j),c=at(i,j+1),d=at(i+1,j+1),terrain=u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);let q=countryRoadDistance(x,z);return q.d<10?Math.max(terrain,q.y+.05):terrain}
function catmull(a,b,c,d,t){return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)}
function buildCountryside(){
 const control=[[-520,548],[-520,563],[-490,590],[-370,612],[-230,580],[-90,609],[65,579],[210,613],[355,582],[485,593],[520,563],[520,548]];
 for(let i=0;i<control.length-1;i++){let a=control[Math.max(0,i-1)],b=control[i],c=control[i+1],d=control[Math.min(control.length-1,i+2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/12);for(let j=0;j<n;j++){let t=j/n,x=catmull(a[0],b[0],c[0],d[0],t),z=catmull(a[1],b[1],c[1],d[1],t);scenicSamples.push({x,z,y:countryRaw(x,z)*.78})}}scenicSamples.push({x:520,z:548,y:0});
 // Shared surface triangles: identical interpolation is used by shoes and vehicles.
 let g=countryGrid;g.h=new Float32Array(g.nx*g.nz);for(let j=0;j<g.nz;j++)for(let i=0;i<g.nx;i++)g.h[j*g.nx+i]=countryFieldHeight(g.x+i*g.step,g.z+j*g.step);
 function tri(a,b,c,col,id){let v=rgb(col);for(let p of [a,b,c])world.push(...p,v[0]+2*(id+1),v[1],v[2])}
 let point=(i,j)=>[g.x+i*g.step,g.h[j*g.nx+i]-.09,g.z+j*g.step];for(let j=0;j<g.nz-1;j++)for(let i=0;i<g.nx-1;i++){let a=point(i,j),b=point(i+1,j),c=point(i,j+1),d=point(i+1,j+1);tri(a,c,b,'#788361',15);tri(b,c,d,'#788361',15)}
 const pos=(i,o,h)=>{let a=scenicSamples[Math.max(0,i-1)],b=scenicSamples[Math.min(scenicSamples.length-1,i+1)],p=scenicSamples[i],l=Math.hypot(b.x-a.x,b.z-a.z)||1;return [p.x+(b.z-a.z)/l*o,p.y+h,p.z-(b.x-a.x)/l*o]};
 function ribbon(i,l,r,h,col,id){let a=pos(i,l,h),b=pos(i,r,h),c=pos(i+1,l,h),d=pos(i+1,r,h);tri(a,c,b,col,id);tri(b,c,d,col,id)}
 for(let i=0;i<scenicSamples.length-1;i++){let a=scenicSamples[i],b=scenicSamples[i+1];let r={x1:a.x,z1:a.z,x2:b.x,z2:b.z,w:14,scenic:true,index:i};scenicSegments.push(r);expansionRoads.push(r);ribbon(i,-7,7,.055,'#626361',0);for(let side of [-1,1]){ribbon(i,side*7,side*8.85,.105,'#b3aa98',2);ribbon(i,side*6.55,side*6.68,.074,'#d3cdb1',9)}if(i%2===0)ribbon(i,-.075,.075,.074,'#d7c997',9);
  if(i%5===2){for(let side of [-1,1]){let [x,y,z]=pos(i,side*9.15,.48),[xx,yy,zz]=pos(i+1,side*9.15,.48),length=Math.hypot(xx-x,zz-z);box(world,(x+xx)*.5,(y+yy)*.5,(z+zz)*.5,.16,.19,length,'#898d84',Math.atan2(xx-x,zz-z));box(world,x,y-.18,z,.13,.76,.13,'#777c74')}} 
  if(i%4===1){for(let side of [-1,1]){let [x,y,z]=pos(i,side*9.4,0);bumpLamp(x,y,z);expansionLamps.push({x,z,axis:'x',side});let [wx,wy,wz]=pos(i,side*8,0);expansionWalkways.push({x:wx,z:wz,dx:(b.x-a.x)/Math.hypot(b.x-a.x,b.z-a.z),dz:(b.z-a.z)/Math.hypot(b.x-a.x,b.z-a.z)})}}
 }
 function bumpLamp(x,y,z){box(world,x,y+2.8,z,.13,5.5,.13,'#686d68');box(world,x,y+5.52,z,.72,.16,.28,'#c6bda0');obstacle(x,z,.2,.2,5.5)}
 // Seeded Poisson rejection on a grid; every accepted pair has >= 7.2m spacing.
 let seed=8192,rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},cells=new Map(),spacing=7.2,cell=spacing/Math.SQRT2;
 for(let i=0;i<12000&&countryPlants.length<650;i++){let x=-548+rnd()*1096,z=555+rnd()*79,ix=Math.floor(x/cell),iz=Math.floor(z/cell);if(countryRoadDistance(x,z).d<12||!safe(x,z,1.5))continue;let hit=false;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){let p=cells.get((ix+a)+','+(iz+b));if(p&&Math.hypot(x-p.x,z-p.z)<spacing)hit=true}if(hit)continue;let p={x,z,y:countrySurfaceHeight(x,z),kind:Math.floor(rnd()*4),s:.7+rnd()*.65,a:rnd()*Math.PI*2,rank:rnd()};cells.set(ix+','+iz,p);countryPlants.push(p);if(p.kind===0)obstacle(x,z,.37*p.s,.37*p.s,2)}
 districtPlaces.push({x:0,z:615,name:'Sunehri Scenic Highway'});
}
let countryPlantMeshes=null;
let countryPlantIndex=null;
function queueCountrysidePlants(){if(player.z<450||!graphics.vegetation)return;if(!countryPlantMeshes){countryPlantMeshes=[];for(let i=0;i<4;i++){let a=[];if(i===0)box(a,0,1.1,0,.26,2.2,.26,'#735b42');let start=a.length;if(i===0){orb(a,0,2.6,0,1.35,1.38,1.25,'#55764a');orb(a,.7,2.35,.1,.86,.88,.8,'#68874c')}else if(i===1)orb(a,0,.48,0,.8,.60,.72,'#697c42');else if(i===2){for(let j=0;j<9;j++){let a1=j*2.4,x=Math.cos(a1)*.22,z=Math.sin(a1)*.22,c=rgb('#7d8a4d');triangle(a,[x-.045,0,z],[x+.045,0,z],[x+.17,.35+(j%3)*.07,z+.12],c)}}else orb(a,0,.22,0,.64,.35,.44,'#8d887a');if(i!==3)for(let j=start+3;j<a.length;j+=6)a[j]+=2*((i===2?16:14)+1);countryPlantMeshes.push(new Float32Array(a))}}
 let range=mobileMode?65:Math.min(150,graphics.view*.8);if(!countryPlantIndex)countryPlantIndex=buildSpatialIndex(countryPlants,32);for(let p of spatialCircle(countryPlantIndex,player.x,player.z,range)){if((p.kind!==0&&p.rank>graphics.vegetation/3)||Math.hypot(p.x-player.x,p.z-player.z)>range)continue;let c=Math.cos(p.a)*p.s,s=Math.sin(p.a)*p.s;queueEntity(countryPlantMeshes[p.kind],[c,0,s,p.x,0,p.s,0,p.y,-s,0,c,p.z])}
}
function ikKnee(hip,foot,upper,lower){let delta=foot.map((v,i)=>v-hip[i]),d=Math.hypot(...delta)||.001,L=Math.min(d,upper+lower-.0001),u=delta.map(v=>v/d),a=(upper*upper-lower*lower+L*L)/(2*L),h=Math.sqrt(Math.max(0,upper*upper-a*a)),forward=[0,0,1],dot=u[2],n=forward.map((v,i)=>v-dot*u[i]),l=Math.hypot(...n)||1;return hip.map((v,i)=>v+u[i]*a+n[i]/l*h)}
let countryPrefetchPending=false;
function runCountryPrefetch(){countryPrefetchPending=false;if(!active||mapOpen)return;let vx=ride?Math.sin(ride.a)*ride.s:playerVX,vz=ride?Math.cos(ride.a)*ride.s:playerVZ,x=player.x+vx*2.2,z=player.z+vz*2.2,r=graphics.view*(mobileMode?.7:1),budget=(mobileMode?20:38)*1048576;let candidates=spatialCircle(worldChunkIndex,x,z,r+55).filter(ch=>!ch.buf&&(!ch.tier||ch.tier<=graphics.vegetation)&&streetDetailVisible(ch,x,z)&&Math.hypot(ch.x-x,ch.z-z)<r+55).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));for(let ch of candidates.slice(0,mobileMode?1:2))if(streamingStats.gpuBytes+ch.data.byteLength<budget)loadChunk(ch)}
function prefetchCountryChunks(){if(!active||mapOpen||countryPrefetchPending)return;countryPrefetchPending=true;let run=runCountryPrefetch;
 if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:120});else setTimeout(run,0)}
// Lightweight seated player arms with analytic two-bone IK to the turning wheel.
// Only the currently driven passenger car needs this close-detail mesh.
const countryDriverCache=new Map();
function carDriverPose(c){let shape=shapeFor(c),angle=Math.round(clamp(c.visualSteer||0,-1,1)*5)/5,key=[shape.top,shape.roof,angle].join('|');if(countryDriverCache.has(key))return countryDriverCache.get(key);
 let a=[],cx=.34,cy=shape.top+Math.min(.23,(shape.roof-shape.top)*.43),cz=.43,r=.13,shirt='#647c86',skin='#bd8b68',headY=shape.roof-.14;
 const pt=t=>[cx+Math.cos(t)*r,cy+Math.sin(t)*r,cz];
 function limb(u,v,r1,r2,col){let d=norm(v.map((n,i)=>n-u[i])),p=norm(cross(d,[0,0,1]));if(Math.hypot(...p)<.1)p=[1,0,0];let q=norm(cross(d,p)),rgbCol=rgb(col),at=(base,r,t)=>base.map((n,i)=>n+r*(p[i]*Math.cos(t)+q[i]*Math.sin(t)));for(let i=0;i<6;i++){let x=i*Math.PI/3,y=(i+1)*Math.PI/3;triangle(a,at(u,r1,x),at(v,r2,x),at(v,r2,y),rgbCol);triangle(a,at(u,r1,x),at(v,r2,y),at(u,r1,y),rgbCol)}}
 for(let i=0;i<12;i++)limb(pt(i*Math.PI/6),pt((i+1)*Math.PI/6),.017,.017,'#252c2d');
 limb([cx-r,cy,cz],[cx+r,cy,cz],.014,.014,'#30383b');orb(a,cx,headY,-.10,.105,.12,.104,skin);orb(a,cx,headY+.06,-.115,.108,.065,.105,'#30312d');orb(a,cx,shape.top+.13,-.14,.145,.18,.10,shirt);
 for(let side of [-1,1]){let shoulder=[cx+side*.125,Math.min(headY-.11,shape.top+.27),-.095],hand=pt((side===1?0:Math.PI)+angle*.62),delta=hand.map((v,i)=>v-shoulder[i]),d=Math.hypot(...delta)||.001,u=delta.map(v=>v/d),upper=Math.max(.27,d*.52),lower=Math.max(.27,d*.52),along=(upper*upper-lower*lower+d*d)/(2*d),bend=Math.sqrt(Math.max(0,upper*upper-along*along)),pole=[0,-1,0],dot=-u[1],v=norm(pole.map((v,i)=>v-dot*u[i])),elbow=shoulder.map((v1,i)=>v1+u[i]*along+v[i]*bend);limb(shoulder,elbow,.047,.038,shirt);limb(elbow,hand,.036,.026,skin);orb(a,...hand,.036,.033,.035,skin)}
 let data=new Float32Array(a);if(countryDriverCache.size>48)countryDriverCache.delete(countryDriverCache.keys().next().value);countryDriverCache.set(key,data);return data}
