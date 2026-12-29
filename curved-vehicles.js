/* Original procedural vehicle panels. +Z is the front. Each ring is sampled
   around a rounded superellipse, with smooth colour gradients in the
   existing six-float position/material format. */
function curvedLoft(a,sections,paint,detail=quality>=.9,exponent=.47){
 const c=rgb(paint),n=detail?(mobileMode?12:16):8,sg=v=>Math.sign(v)*Math.pow(Math.abs(v),exponent);
 const ring=([z,b,t,w])=>Array.from({length:n},(_,j)=>{let q=j*PI*2/n,cy=sg(Math.sin(q)),cx=sg(Math.cos(q));return {p:[w*cx*(cy<-.6?.91:1),b+(t-b)*(cy+1)/2,z],shade:.77+.23*(cy+1)/2+.045*cx}});
 const emit=(p,q,r)=>{for(let v of [p,q,r])a.push(...v.p,...c.map(x=>clamp(x*v.shade,0,1)))};
 let rings=sections.map(ring);
 for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){let k=(j+1)%n,p=rings[i-1],q=rings[i];emit(p[j],q[j],q[k]);emit(p[j],q[k],p[k])}
 for(let j=1;j<n-1;j++){let p=rings[0],q=rings[rings.length-1];emit(p[0],p[j],p[j+1]);emit(q[0],q[j+1],q[j])}
}
function roundedPanel(a,x,y,z,w,h,d,color,detail=quality>=.9){
 const start=a.length;curvedLoft(a,[[-d/2,-h*.32,h*.32,w*.37],[-d*.37,-h/2,h/2,w/2],[d*.37,-h/2,h/2,w/2],[d/2,-h*.32,h*.32,w*.37]],color,detail,.64);
 for(let i=start;i<a.length;i+=6){a[i]+=x;a[i+1]+=y;a[i+2]+=z}
}
function heavyVehicle36(a,c,p,tire){
 let bus=c.type==='Bus',paint=c.color,near=quality>=.9;
 p(0,.50,-.15,1.65,.32,5.55,'#303638');
 // Raised bonnet, sloping front, a distinct tall cab and separate cargo bay.
 curvedLoft(a,[[.96,.63,1.39,1.00],[1.32,.63,1.42,.99],[1.75,.59,1.39,.94],[2.36,.55,1.28,.90],[2.70,.61,1.19,.83],[2.88,.66,1.12,.74]],paint,near,.55);
 if(bus){
  curvedLoft(a,[[-2.86,.66,2.52,.85],[-2.65,.56,2.70,1.05],[-2.30,.56,2.77,1.10],[.18,.56,2.77,1.10],[.84,.59,2.72,1.07],[1.22,.62,2.51,.92],[1.42,.66,1.39,.93]],paint,near,.42);
  for(let side of [-1,1]){
   for(let z of [-2.13,-1.40,-.67,.06,.73]){p(side*1.095,2.04,z,.045,.59,.61,'#31484f');p(side*1.12,2.04,z,.026,.49,.51,'#648490');if(near)p(side*1.13,1.82,z,.028,.04,.52,'#a1b1ad')}
   p(side*1.11,1.14,.70,.04,.85,.53,'#465753');p(side*1.17,.58,.70,.15,.10,.50,'#454946')
  }
  p(0,2.05,-2.87,1.48,.55,.04,'#536e78');p(0,2.60,1.19,1.47,.14,.04,'#e3c578');
 }else{
  curvedLoft(a,[[-.60,.65,2.50,.89],[-.38,.57,2.67,1.04],[.43,.57,2.70,1.06],[.91,.65,2.60,1.01],[1.25,.66,1.50,.94]],paint,near,.45);
  curvedLoft(a,[[-2.85,.72,2.30,.93],[-2.70,.68,2.48,1.06],[-.94,.68,2.48,1.06],[-.75,.72,2.33,.95]],'#80715a',near,.36);
  for(let side of [-1,1]){for(let z of [-2.55,-2.03,-1.51,-.99])p(side*1.075,1.44,z,.045,1.26,.05,'#c0a782');p(side*1.07,2.02,.32,.045,.61,.62,'#465f68');p(side*1.10,1.34,.18,.04,.055,.20,'#c4c4b9');p(side*1.12,.62,.4,.18,.12,.65,'#51524d')}
  p(0,1.50,-2.88,.045,1.40,.04,'#4b4740');
 }
 // Windshield slopes back from the hood; glazing and grille face +Z.
 let cab=bus?1.11:.95;
 for(let side of [-1,1]){let x=side*.48;let c0=rgb('#55717b');let v0=[x-.41,1.46,cab+.26],v1=[x+.41,1.46,cab+.26],v2=[x+.39,2.46,cab-.25],v3=[x-.39,2.46,cab-.25];triangle(a,v0,v1,v2,c0);triangle(a,v0,v2,v3,c0);
  roundedPanel(a,side*1.18,1.96,cab,.20,.35,.24,'#353d40',false);p(side*1.08,1.78,cab,.26,.045,.045,'#5f6561');
  roundedPanel(a,side*.81,.92,2.77,.34,.25,.14,'#dcd8c5',false);roundedPanel(a,side*.80,.89,-2.89,.26,.18,.10,'#a82e26',false);
  for(let z of [-1.88,1.76]){tire(side*.93,.43,z,.43,.31);if(!bus&&z<0)tire(side*.65,.43,z,.43,.21)}
  if(near){roundedPanel(a,side*.91,.96,1.76,.32,.20,1.02,paint,false);p(side*.89,.50,-2.21,.12,.25,.10,'#353b38')}
 }
 roundedPanel(a,0,.60,2.90,1.95,.23,.18,'#414743',false);p(0,.93,2.91,.89,.48,.045,'#222b2e');for(let i=-3;i<=3;i++)p(i*.11,.93,2.945,.042,.43,.025,'#909b96');p(0,.60,3.00,.50,.15,.035,'#ddd9ca');
 roundedPanel(a,0,.58,-2.91,1.89,.18,.16,'#414743',false);p(0,.74,-2.99,.48,.14,.03,'#dedbcf');
 if(near){for(let x of [-.65,0,.65])p(x,2.72,cab-.30,.13,.065,.13,'#dfa754')}
}
function vehicleBounds36(c){
 if(c.type==='Truck'||c.type==='Bus')return {w:1.26,l:3.03,h:2.82};
 if(c.type==='Car')return {w:1.09,l:2.06,h:shapeFor(c).roof+.40};
 if(c.type==='Tuk-tuk')return {w:.88,l:1.56,h:2.23};
 return {w:.49,l:1.14,h:1.85};
}
