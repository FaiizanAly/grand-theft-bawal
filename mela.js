/* Senthal Mela: original permanent public fairground and landscaped park. */
const melaRides=[
 {name:'Giant wheel',x:222,z:-398,kind:'wheel',gateX:223,gateZ:-391,price:25},
 {name:'Carousel',x:207,z:-368,kind:'carousel',gateX:207,gateZ:-361,price:15},
 {name:'Flying swings',x:233,z:-368,kind:'swing',gateX:233,gateZ:-361,price:20}
];
let melaRide=null;
function parkReserve(x,z,m=0){return x>190-m&&x<247+m&&z>-418-m&&z<-348+m}
function buildMelaPark(){
 // Broad landscaped grounds: original stalls and location remain on the west side.
 b(218,-.025,-383,56,.10,69,'#889265');b(217,.045,-383,5,.10,67,'#b7ad96');b(218,.045,-382,55,.10,5,'#baaf99');b(213,.045,-359,47,.10,3.5,'#bdb49e');b(197,.045,-380,4,.10,22,'#bdb49e');b(193,.04,-376,10,.09,4,'#bdb49e');
 sign(217,3.8,-350,18,1.3,['SENTHAL MELA PARK','JHOOLE • FOOD • FAMILY MARKET'],'#85533d','#fff2d1');for(let x of [207,227])b(x,1.8,-350,.26,3.6,.26,'#a5815a');
 for(let x of [194,243])for(let z=-413;z<-351;z+=4){if(Math.abs(z+376)<3)continue;b(x,.62,z,.13,1.24,.14,'#8b8477');b(x,1.12,z,.12,.10,3.9,'#656d55')}
 for(let [x,z] of [[199,-409],[205,-405],[238,-408],[240,-388],[194,-362],[241,-354],[199,-355]]){if(!safe(x,z,.4))continue;b(x,1.2,z,.30,2.4,.3,'#786048');treeCanopy(x,3.1,z,1.65);obstacle(x,z,.35,.35,2.4)}
 for(let [x,z] of [[200,-383],[238,-383],[213,-356],[240,-396]]){b(x,.44,z,2.3,.15,.58,'#947b59');b(x,.83,z+.26,2.3,.55,.13,'#947b59');for(let k of [-.8,.8])b(x+k,.25,z,.15,.44,.20,'#4b5250')}
 for(let [i,name,kind] of [[0,'CHAI & BISCUIT',2],[1,'GOLGAPPE',3],[2,'SAMOSA PAKODI',0],[3,'KURTA & CLOTHES','clothes'],[4,'FRUIT & JUICE',1],[5,'KIRANA & TOYS',7]]){let x=196+i*8,z=-355;if(!safe(x,z,.6))continue;b(x,.65,z,4.1,1.2,2.2,'#977b5b');b(x,1.24,z,4.4,.14,2.5,'#c4a977');for(let dx of [-1.9,1.9])b(x+dx,1.73,z,.13,3.4,.13,'#6a5b48');b(x,3.42,z,4.7,.16,2.9,['#a95d4a','#b99b59','#577b79'][i%3]);sign(x,2.96,z+1.56,4.3,.60,[name],'#664c3b');for(let j=0;j<5;j++){let xx=x-1.5+j*.72;if(kind==='clothes')b(xx,1.94,z,.42,1.15,.10,['#9e433e','#c7b48b','#6f858c','#637453','#7c566b'][j]);else b(xx,1.45,z+.54,.42,.30,.40,['#c9a873','#996d4b','#c99c4d'][j%3])}obstacle(x,z,4.1,2.2,2.6);senthalShops.push({x,z:z+2.1,kind,name})}
 for(let r of melaRides){b(r.x,.09,r.z,r.kind==='wheel'?12:10,.17,r.kind==='wheel'?5:10,'#aaa795');b(r.gateX,1.1,r.gateZ,.13,2.2,.13,'#61716b');sign(r.gateX,2.20,r.gateZ,4.5,.75,[r.name.toUpperCase(),'₹'+r.price+' • E TO RIDE'],'#455c55');if(r.kind==='wheel'){for(let k of [-1,1]){b(r.x+k*2.8,4.4,r.z,.40,8.8,.50,'#6d7773');obstacle(r.x+k*2.8,r.z,.4,.5,8.8)}}else{b(r.x,2.45,r.z,.40,4.9,.4,'#777b70');obstacle(r.x,r.z,.4,.4,4.9)}}
}
function ridePosition(r,t){let a=t*(r.kind==='wheel'?.42:r.kind==='carousel'?.65:.88);if(r.kind==='wheel')return{x:r.x+6.1*Math.cos(a),z:r.z+.48,y:7.35+6.1*Math.sin(a)-.45,a:0};let rad=r.kind==='carousel'?3.0:3.8;return{x:r.x+rad*Math.cos(a),z:r.z+rad*Math.sin(a),y:r.kind==='carousel'?.85+.20*Math.sin(a*3):2.0+.22*Math.sin(a*2),a:-a}}
function melaRideNearby(){return melaRides.find(r=>Math.hypot(player.x-r.gateX,player.z-r.gateZ)<3.3)}
function melaAction(){if(melaRide){finishMelaRide();return true}if(ride)return false;let r=melaRideNearby();if(!r)return false;if(money<r.price){notice('Ride ticket costs ₹'+r.price);return true}money-=r.price;melaRide={r,until:clock+17};playerVX=playerVZ=0;notice(r.name+' • Ticket ₹'+r.price+' • E to exit');persist();return true}
function finishMelaRide(){if(!melaRide)return;let r=melaRide.r;player.x=r.gateX;player.z=r.gateZ;melaRide=null;playerVX=playerVZ=0;notice('Mela ride complete!')}
function drawMelaRides(a){if(Math.hypot(player.x-218,player.z+383)>105)return;
 const palette=['#a84d3f','#557e77','#d2a34d','#456a8d'];
 for(let r of melaRides){let t=clock*(r.kind==='wheel'?.42:r.kind==='carousel'?.65:.88);if(r.kind==='wheel'){
   let cy=7.35,rad=6.1;for(let i=0;i<24;i++){let k=t+i*PI/12,l=k+PI/12,px=r.x+rad*Math.cos(k),py=cy+rad*Math.sin(k),qx=r.x+rad*Math.cos(l),qy=cy+rad*Math.sin(l);triangle(a,[px,py,r.z],[qx,qy,r.z],[qx,qy-.13,r.z+.10],rgb('#ad814f'));triangle(a,[r.x,cy,r.z],[px,py,r.z],[px+.11,py,r.z+.08],rgb('#7b827b'));if(i%3===0){box(a,px,py-.37,r.z+.48,1.10,.58,.85,palette[(i/3)%4]);box(a,px,py+.03,r.z+.49,1.18,.11,1.0,'#b9b4a2')}}
  }else {let rad=r.kind==='carousel'?3.0:3.8,height=r.kind==='carousel'?3.4:4.6;
   for(let i=0;i<12;i++){let k=t+i*PI/6,l=k+PI/6,p=[r.x+rad*Math.cos(k),height,r.z+rad*Math.sin(k)],q=[r.x+rad*Math.cos(l),height,r.z+rad*Math.sin(l)];triangle(a,[r.x,height+.7,r.z],p,q,rgb(palette[i%4]));if(i%2===0){let y=r.kind==='carousel'?.85+.2*Math.sin(k*3):2+.22*Math.sin(k*2);box(a,p[0],(height+y)/2,p[2],.045,height-y,.045,'#767b75');box(a,p[0],y,p[2],.75,.30,.66,palette[i%4],-k);box(a,p[0],y+.25,p[2],.71,.44,.12,'#414b46',-k);}}
  }}
}
