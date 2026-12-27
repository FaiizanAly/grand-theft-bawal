'use strict';
const $=id=>document.getElementById(id), canvas=$('game');
const mobileMode=typeof navigator!=='undefined'&&(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&typeof window.matchMedia==='function'&&window.matchMedia('(pointer: coarse) and (hover: none)').matches));
let orientationBlocked=mobileMode&&innerHeight>innerWidth;
const gl=canvas.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
if(!gl){$('error').textContent='WebGL is unavailable. Enable hardware acceleration in your browser.'; $('start').disabled=true;throw Error('WebGL unavailable');}
const PI=Math.PI, rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const shader=(type,src)=>{let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
const program=(v,f)=>{let p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p};
const worldVertex='attribute vec3 p;attribute vec3 c;uniform mat4 vp;varying mediump vec3 col;varying mediump float depth;varying mediump vec3 worldPos;varying mediump float mat;void main(){worldPos=p;gl_Position=vp*vec4(p,1.);float code=floor(c.r*.5);col=vec3(c.r-code*2.,c.gb);mat=code-1.;depth=gl_Position.w;}';
const basicFragment='precision mediump float;varying mediump vec3 col;varying mediump float depth;varying mediump vec3 worldPos;uniform float detail;uniform vec3 sky;uniform vec3 light;uniform float fogEnd;uniform float opacity;uniform vec3 eye;void main(){vec3 base=col*light;if(detail>.5){float grit=fract(sin(dot(mod(floor(worldPos.xz*37.+worldPos.y*9.),64.),vec2(.129898,.78233)))*197.345);float f=1.-smoothstep(14.,65.,depth);base*=1.+(grit-.5)*.10*f;}gl_FragColor=vec4(mix(base,sky,smoothstep(35.,fogEnd,depth)),opacity);}';
const litFragment='#extension GL_OES_standard_derivatives : enable\nprecision mediump float;varying mediump vec3 col;varying mediump float depth;varying mediump vec3 worldPos;uniform float detail;uniform vec3 sky;uniform vec3 light;uniform float fogEnd;uniform float opacity;uniform vec3 eye;void main(){vec3 base=col*light;if(detail>.5){vec3 n=normalize(cross(dFdx(worldPos),dFdy(worldPos))+vec3(.00001));vec3 v=normalize(eye-worldPos);if(dot(n,v)<0.)n=-n;vec3 sun=normalize(vec3(-.48,.81,.34));float nd=max(dot(n,sun),0.);float lit=.78+.37*nd;float f=1.-smoothstep(12.,75.,depth);float noise=fract(sin(dot(mod(floor(worldPos.xz*35.+worldPos.y*8.),64.),vec2(.129898,.78233)))*197.345);float grain=(noise-.5)*.12*f;float spec=pow(max(dot(n,normalize(sun+v)),0.),20.)*.12*light.r;float glazing=step(.035,col.b-col.r)*step(.15,col.r)*step(col.r,.53);base=base*(lit+grain)+vec3(spec*(.4+glazing));base*=vec3(1.025,1.012,.985);}gl_FragColor=vec4(mix(base,sky,smoothstep(35.,fogEnd,depth)),opacity);}';
const materialFragment=`#extension GL_OES_standard_derivatives : enable
precision highp float;
varying mediump vec3 col;varying mediump float depth;varying highp vec3 worldPos;varying mediump float mat;
uniform float detail;uniform vec3 sky;uniform vec3 light;uniform float fogEnd;uniform float opacity;uniform vec3 eye;
uniform sampler2D atlas;uniform sampler2D groundShade;uniform sampler2D surfaceAtlas;uniform float staticWorld;uniform vec3 sunDir;uniform float warmth;uniform float wetness;uniform float surfaceReady;uniform float dayLevel;
vec3 environment(vec3 r){vec3 top=mix(vec3(.045,.065,.13),vec3(.20,.49,.76),dayLevel);return mix(mix(vec3(.15,.14,.12),sky,.50),mix(sky,top,smoothstep(0.,.86,r.y)),smoothstep(-.22,.04,r.y));}
void main(){
 vec3 base=col*light;
 if(detail>.5){
 vec3 rawN=cross(dFdx(worldPos),dFdy(worldPos));vec3 n=normalize(rawN+vec3(.00000001));vec3 v=normalize(eye-worldPos);if(dot(n,v)<0.)n=-n;
 vec3 sun=normalize(sunDir);float horizontal=step(.69,abs(n.y));float id=floor(mat+.5);float nearDetail=1.-smoothstep(24.,115.,depth);
 float rough=.79;float surface=0.;float glass=0.;float metal=0.;float road=0.;float paint=0.;vec3 albedo=col;
 if(staticWorld>.5){
  if(id<0.)id=1.;road=1.-step(.1,abs(id));glass=1.-step(.1,abs(id-6.));metal=1.-step(.1,abs(id-4.));
  float marking=1.-step(.1,abs(id-9.));float water=1.-step(.1,abs(id-8.));
  float tileId=marking>.5?0.:water>.5?6.:clamp(id,0.,7.);
  float scale=tileId==0.? .19:tileId==1.? .30:tileId==2.? .39:tileId==3.? .53:tileId==4.? .45:tileId==5.? .37:.51;
  vec3 axisU=horizontal>.5?vec3(1.,0.,0.):abs(n.x)>abs(n.z)?vec3(0.,0.,1.):vec3(1.,0.,0.);
  vec3 axisV=horizontal>.5?vec3(0.,0.,1.):vec3(0.,1.,0.);
  vec2 uv=vec2(dot(worldPos,axisU),dot(worldPos,axisV))*scale;
  // Stagger the atlas repeat by surface coordinates, rather than duplicate one obvious patch on every wall.
  vec2 tile=vec2(mod(tileId,4.),floor(tileId/4.));
  vec2 at=(tile+mix(vec2(.022),vec2(.978),fract(uv)))/vec2(4.,2.);
  vec3 tex=texture2D(atlas,at).rgb;
  float amount=road>.5?.86:glass>.5?.25:marking>.5?.38:.69;
  albedo*=mix(vec3(1.),tex*1.47,amount*nearDetail);
  if(marking>.5)albedo=mix(albedo,vec3(.32,.31,.28),(1.-smoothstep(.18,.42,tex.r))*nearDetail*.65);
  if(horizontal<.5&&id==1.)albedo*=mix(.55,1.,smoothstep(.08,1.25,worldPos.y));
  rough=road>.5?.88:glass>.5?.17:metal>.5?.48:.90;
  if(detail>1.5&&surfaceReady>.5&&depth<115.){
   vec3 surfaceSample=texture2D(surfaceAtlas,at).rgb;vec2 bump=(surfaceSample.rg*2.-1.)*nearDetail*(glass>.5?.15:road>.5?.76:.54);
   vec3 tangent=normalize(axisU-n*dot(axisU,n)+vec3(.00001));vec3 bitangent=normalize(axisV-n*dot(axisV,n)+vec3(.00001));n=normalize(n+tangent*bump.x+bitangent*bump.y);rough=mix(rough,surfaceSample.b,.63*nearDetail);
  }
  if(water>.5){rough=.10;glass=1.;albedo=col*.72;n=normalize(n+vec3(sin(worldPos.x*3.7+worldPos.z*1.5)*.035,0.,cos(worldPos.z*3.-worldPos.x*1.3)*.035));}
  float moist=wetness*road*(.42+.58*smoothstep(.35,.72,tex.r));rough=mix(rough,.19,moist);albedo*=1.-moist*.29;surface=moist*.72;
 }else{
  paint=1.-step(.1,abs(id-10.));glass=1.-step(.1,abs(id-11.));metal=1.-step(.1,abs(id-12.));float tire=1.-step(.1,abs(id-13.));
  rough=mix(.84,.30,paint);rough=mix(rough,.12,glass);rough=mix(rough,.37,metal);rough=mix(rough,.93,tire);
  if(tire>.5)albedo*=.85;
 }
 float ndl=max(dot(n,sun),0.);float hemi=.55+.45*max(n.y,0.);float direct=ndl*(.55+.32*dayLevel);float lambert=.48+.26*hemi+direct;
 float shadeMap=texture2D(groundShade,clamp((worldPos.xz+vec2(450.))/900.,vec2(.001),vec2(.999))).r;
 float contact=staticWorld>.5?(1.-smoothstep(.14,2.5,worldPos.y)):.67;
 float shadow=mix(1.,shadeMap,contact*.64*dayLevel);
 vec3 ambientTint=mix(vec3(.73,.83,1.),vec3(.93,.97,1.0),dayLevel);
 base=albedo*light*(ambientTint*(.42+.24*hemi)+direct*shadow);
 base*=mix(1.,shadow,.43);
 vec3 reflection=environment(reflect(-v,n));float fresnel=pow(1.-clamp(dot(n,v),0.,1.),4.);
 float specPower=mix(85.,7.,rough);float spec=pow(max(dot(n,normalize(sun+v)),0.),specPower)*(1.-rough)*dayLevel;
 float reflector=max(max(glass*.60,paint*.27),max(metal*.20,surface));
 base=mix(base,reflection*max(.20,dayLevel),reflector*(.38+.62*fresnel));
 base+=vec3(1.,.91,.75)*spec*(.22+reflector*.65);
 if(glass>.5&&staticWorld>.5&&id==6.&&dayLevel<.35){float window=fract(sin(dot(floor(worldPos.xz*.65)+floor(worldPos.y*.34),vec2(21.1,37.3)))*4301.12);base+=vec3(.37,.24,.095)*step(.58,window)*(.35-dayLevel)*2.3;}
 base*=mix(vec3(1.02,1.01,.99),vec3(1.06,1.015,.89),warmth);
 base=pow(max(base,vec3(0.)),vec3(.94));
 }
 float dist=max(0.,depth-18.)/max(60.,fogEnd*.86);float fog=detail>.5?1.-exp(-dist*dist*1.30):smoothstep(32.,fogEnd,depth);fog=mix(fog,1.,smoothstep(fogEnd*.77,fogEnd,depth));
 gl_FragColor=vec4(mix(base,sky,fog),opacity);
}`;
let basic,materialsActive=false;try{if(gl.getExtension('OES_standard_derivatives')){basic=program(worldVertex.replace("varying mediump vec3 worldPos","varying highp vec3 worldPos"),materialFragment);materialsActive=true}else basic=program(worldVertex,basicFragment)}catch(e){basic=program(worldVertex,basicFragment)}
const atlasTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,atlasTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([167,167,167,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
let atlasLoaded=false;if(typeof Image!=='undefined'&&typeof materialAtlasURL!=='undefined'){let img=new Image();img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,atlasTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const af=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic')||gl.getExtension('MOZ_EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)||1));atlasLoaded=true};img.src=materialAtlasURL}
const surfaceTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,surfaceTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,220,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
let surfaceLoaded=false;if(typeof Image!=='undefined'&&typeof surfaceAtlasURL!=='undefined'&&materialsActive){let img=new Image();img.onload=()=>{if(img.width>gl.getParameter(gl.MAX_TEXTURE_SIZE))return;gl.bindTexture(gl.TEXTURE_2D,surfaceTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const af=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)||1));surfaceLoaded=true};img.src=surfaceAtlasURL}
const skyProg=program('attribute vec2 p;varying mediump vec2 uv;void main(){uv=p;gl_Position=vec4(p,0.,1.);}',`precision mediump float;
varying mediump vec2 uv;uniform vec3 horizon;uniform float day;uniform float rain;uniform float clouds;uniform float warmth;uniform vec3 skyForward;uniform vec3 skyRight;uniform vec3 skyUp;uniform vec3 skySun;uniform float aspect;uniform float skyTime;uniform float skyDetail;
float hash(vec2 p){return fract(sin(dot(mod(p,128.),vec2(12.9898,78.233)))*4375.23);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
void main(){vec3 ray=normalize(skyForward+skyRight*uv.x*aspect*.57735+skyUp*uv.y*.57735);float h=max(ray.y,0.);vec3 top=mix(vec3(.018,.035,.085),vec3(.12,.42,.70),day);top=mix(top,vec3(.28,.45,.63),warmth*.42);top=mix(top,horizon,rain*.70);vec3 c=mix(horizon,top,smoothstep(.0,.65,h));
float sunDot=clamp(dot(ray,skySun),0.,1.);float glow=pow(sunDot,18.)*.24+smoothstep(.9996,.9999,sunDot)*.80;vec3 sunlight=mix(vec3(1.,.96,.80),vec3(1.,.58,.27),warmth);c+=sunlight*day*glow*(1.-rain*.85);
if(skyDetail>.5&&h>.025){vec2 p=ray.xz/(h+.19)*2.65+vec2(skyTime*.014,skyTime*.006);float f=noise(p)*.55+noise(p*2.03)*.27+noise(p*4.11)*.13+noise(p*8.0)*.05;float cover=smoothstep(.66-clouds*.20,.78-clouds*.12,f)*smoothstep(.025,.18,h);vec3 cloudColor=mix(vec3(.25,.31,.43),vec3(.96,.95,.91),day);cloudColor=mix(cloudColor,vec3(.52,.57,.64),rain*.75);cloudColor+=sunlight*warmth*pow(sunDot,4.)*.12;c=mix(c,cloudColor,cover*.86);}
if(day<.32&&h>.14){float star=step(.9987,hash(floor(ray.xz/(h+.12)*310.)));c+=vec3(star*.35*(1.-day/.32)*(1.-rain));}gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
const textureProgram=program('attribute vec3 p;attribute vec2 uv;uniform mat4 vp;varying mediump vec2 t;varying mediump float dist;void main(){gl_Position=vp*vec4(p,1.);dist=gl_Position.w;t=uv;}','precision mediump float;varying mediump vec2 t;varying mediump float dist;uniform sampler2D tex;uniform vec3 light;uniform vec3 horizon;void main(){vec2 u=gl_FrontFacing?t:vec2(1.0-t.x,t.y);vec4 c=texture2D(tex,u);gl_FragColor=vec4(mix(c.rgb*max(light,vec3(.48,.48,.58)),horizon,smoothstep(40.,155.,dist)),c.a);}');
const norm=a=>{let m=Math.hypot(...a)||1;return a.map(x=>x/m)}, cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function vp(eye,target,aspect){let z=norm(eye.map((v,i)=>v-target[i])),x=norm(cross([0,1,0],z)),y=cross(z,x),v=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1],f=1/Math.tan(PI/6),n=.12,far=355,p=[f/aspect,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0],m=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)m.push(p[r]*v[c*4]+p[r+4]*v[c*4+1]+p[r+8]*v[c*4+2]+p[r+12]*v[c*4+3]);return new Float32Array(m)}
const rgb=h=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)};
const faces=[[0,1,2,3,.82],[4,7,6,5,.68],[0,4,5,1,.83],[3,2,6,7,1.12],[1,5,6,2,.97],[0,3,7,4,.72]], points=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
function materialCode(c,flat,y,w=0,d=0){
 let [r,g,b]=c,grey=Math.max(r,g,b)-Math.min(r,g,b),green=g>r*1.06&&g>b*1.13;
 if(flat&&b>g*1.08&&g>r*1.35&&y>.15&&y<.6)return 8;
 if(flat&&y<.13&&r>.68&&g>.58&&b<.80)return 9;
 if(flat&&y<.16&&grey<.11&&r<.43&&r>.24)return 0;
 if(green)return 3;
 if(!flat&&b>r+.045&&g>r+.025&&r>.16&&r<.62)return 6;
 if(!flat&&grey<.075&&r<.53)return 4;
 if(!flat&&r>g+.11&&g>b+.035&&r>.40)return 5;
 if(flat)return y<.0?3:y<1.0?2:7;
 return 1;
}
function box(a,x,y,z,w,h,d,color,rot=0){let c=typeof color==='string'?rgb(color):color,cs=Math.cos(rot),sn=Math.sin(rot),v=points.map(p=>[x+p[0]*w/2*cs+p[2]*d/2*sn,y+p[1]*h/2,z-p[0]*w/2*sn+p[2]*d/2*cs]);for(let [i,j,k,l,s] of faces){let cc=c.map(n=>Math.min(1,n*s));if(a===world)cc[0]+=2*(materialCode(c,Math.abs(points[i][1]-points[k][1])<.1,v[i][1],w,d)+1);for(let q of [i,j,k,i,k,l])a.push(...v[q],...cc)}}
function triangle(a,v1,v2,v3,c,shade=1){let color=c.map(v=>clamp(v*shade,0,1));if(a===world){let dy=Math.max(v1[1],v2[1],v3[1])-Math.min(v1[1],v2[1],v3[1]);color[0]+=2*(materialCode(c,dy<.055,(v1[1]+v2[1]+v3[1])/3)+1)}for(let v of [v1,v2,v3])a.push(...v,...color)}
function wheel(a,x,y,z,r,w,angle){
 let co=Math.cos(angle),si=Math.sin(angle),black=rgb('#282b2b'),hub=rgb('#9aa3a4');
 const pt=(ax,ay,az)=>[x+ax*co+az*si,y+ay,z-ax*si+az*co];
 let sides=quality<.9?8:18;for(let i=0;i<sides;i++){let t=i*2*PI/sides,u=(i+1)*2*PI/sides,y1=Math.sin(t)*r,z1=Math.cos(t)*r,y2=Math.sin(u)*r,z2=Math.cos(u)*r;
 let l1=pt(-w/2,y1,z1),l2=pt(-w/2,y2,z2),r1=pt(w/2,y1,z1),r2=pt(w/2,y2,z2);
 triangle(a,l1,r1,r2,black,.78+.25*Math.sin(t));triangle(a,l1,r2,l2,black,.78+.25*Math.sin(t));
 for(let side of [-1,1]){let edge=side*w/2;triangle(a,pt(edge,0,0),pt(edge,y1,z1),pt(edge,y2,z2),black,.82);triangle(a,pt(edge+side*.012,0,0),pt(edge+side*.012,y1*.72,z1*.72),pt(edge+side*.012,y2*.72,z2*.72),i%3===0?hub:rgb('#394247'),.85+.15*Math.sin(t));if(i%3===0)triangle(a,pt(edge+side*.018,0,0),pt(edge+side*.018,y1*.70,z1*.70),pt(edge+side*.018,y2*.34,z2*.34),rgb('#d1d7d6'),1)}
 }}
function orb(a,x,y,z,rx,ry,rz,color,fine=false){let c=rgb(color);const v=(lat,lon)=>[x+rx*Math.cos(lat)*Math.cos(lon),y+ry*Math.sin(lat),z+rz*Math.cos(lat)*Math.sin(lon)];let rows=fine&&quality>=1?7:quality<.9?3:5,cols=fine&&quality>=1?12:quality<.9?6:8;for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){let t=-PI/2+i*PI/rows,u=t+PI/rows,l=j*2*PI/cols,n=l+2*PI/cols,shade=.78+.18*Math.sin((t+u)/2)+.12*Math.cos(l);triangle(a,v(t,l),v(t,n),v(u,n),c,shade);triangle(a,v(t,l),v(u,n),v(u,l),c,shade)}}
function shadow(a,x,z,rx,rz,angle=0){let c=[.035,.045,.04],co=Math.cos(angle),si=Math.sin(angle);for(let i=0;i<12;i++){let t=i*PI/6,u=(i+1)*PI/6,v=k=>[x+rx*Math.cos(k)*co+rz*Math.sin(k)*si,.086,z-rx*Math.cos(k)*si+rz*Math.sin(k)*co];triangle(a,[x,.086,z],v(t),v(u),c)}}
let world=[], blocks=[], signs=[],shadeTrees=[];const b=(...args)=>box(world,...args);
function obstacle(x,z,w,d,h=null){blocks.push({x,z,w,d,h:h??(w>5&&d>4?Math.min(13,Math.max(w,d)*.66):w<5&&d<2?.7:2.8)})}
function sign(x,y,z,w,h,lines,bg='#173631',fg='#fff3cc',rotation=0){let c=document.createElement('canvas');let resolution=w>=10?2:1;c.width=512*resolution;c.height=256*resolution;let g=c.getContext('2d');g.scale(resolution,resolution);g.fillStyle=bg;g.fillRect(0,0,512,256);g.strokeStyle='#dfa64b';g.lineWidth=8;g.strokeRect(8,8,496,240);g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;let step=220/lines.length;lines.forEach((line,i)=>{g.font=(i===0?'bold ':'')+Math.min(i===0?Math.min(96,step*.66):Math.min(64,step*.66),Math.floor(470/(line.length*.56)))+'px sans-serif';g.fillText(line,256,18+step*(i+.5),470)});let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);let verts=[];for(let [px,py,u,v] of [[-1,-1,0,1],[1,-1,1,1],[1,1,1,0],[-1,-1,0,1],[1,1,1,0],[-1,1,0,0]])verts.push(x+px*w/2*Math.cos(rotation),y+py*h/2,z+px*w/2*Math.sin(rotation),u,v);let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);signs.push({t,buf,x,z})}
const roads=[-72,0,72],ringRoads=[-208,208],mapRadius=250, shops=['SAMOSA & PAKODI','FRESH FRUIT','CHAI KI TAPRI','GOLGAPPE','MOBILE REPAIR','GENERAL STORE'];
b(0,-.48,-100,500,.8,700,'#697d47');for(let r of roads){b(r,-.014,0,17,.12,218,'#5b5950');b(0,-.01,r,218,.12,17,'#5b5950');for(let i=-104;i<=104;i+=8){if(roads.some(t=>Math.abs(i-t)<10))continue;b(r-.12,.06,i,.10,.02,3,'#ddc886');b(r+.12,.06,i,.10,.02,3,'#ddc886');b(i,.06,r-.12,3,.02,.10,'#ddc886');b(i,.06,r+.12,3,.02,.10,'#ddc886')}} 
// Central divided boulevard, with deliberate gaps for shortcuts.
for(let x=-100;x<102;x+=4){if([-72,-36,0,36,72].some(q=>Math.abs(x-q)<8))continue;b(x,.3,0,3.8,.6,.8,'#d1bfa2');b(x,.64,0,3.8,.08,.8,'#5e675a');obstacle(x,0,3.8,.8)}
for(let x of [-96,-45,25,49,96])for(let z of [-94,-43,36,93]){if(x===25&&z===36)continue;let w=rand(12,18),d=rand(12,20),h=Math.abs(z)>85?rand(12,25):rand(7,15),color=pick(['#dfc7a3','#e9d6c3','#c2b89d','#b1c3b7','#d0ad91']);b(x,h/2,z,w,h,d,color);b(x,h+.25,z,w+.6,.5,d+.6,'#9b8c75');for(let floor=2;floor<h-1;floor+=2.7){for(let j=-1;j<=1;j++){let px=x+j*w*.28;for(let side of [-1,1]){let zz=z+side*(d/2+.035);b(px,floor,zz,w*.16,1.58,.14,'#e0ddd2');b(px,floor,zz+side*.085,w*.135,1.33,.06,'#627783');b(px,floor,zz+side*.13,.09,1.35,.05,'#e3d8c1');b(px,floor-.73,zz+side*.16,w*.19,.14,.38,'#a59e8e')}}for(let j=-1;j<=1;j++)for(let side of [-1,1]){let zz=z+j*d*.27,xx=x+side*(w/2+.08);b(xx,floor,zz,.14,1.45,d*.14,'#e1d8c5');b(xx+side*.09,floor,zz,.05,1.22,d*.116,'#586f7c')}}b(x,1.1,z+d/2+.10,1.7,2.2,.13,'#645947');b(x,h+.68,z+d/2,w+.2,.5,.22,'#ad9c83');b(x,h+.68,z-d/2,w+.2,.5,.22,'#ad9c83');b(x-2,h+.85,z-2,1.8,1.2,1.8,'#535b60');b(x-2,h+1.53,z-2,1.7,.15,1.7,'#42494d');obstacle(x,z,w,d)}
// Open-front home base, with developer billboard.
b(22,.12,20,16,.2,17,'#b4b5a8');b(22,3,11.8,16,6,.5,'#cfcfc2');b(14,3,20,.5,6,17,'#cfcfc2');b(30,3,20,.5,6,17,'#cfcfc2');b(22,6.05,20,16.7,.3,17.5,'#8a9690');b(22,5.55,28.3,16,1,.4,'#355751');obstacle(22,11.8,16,.5);obstacle(14,20,.5,17);obstacle(30,20,.5,17);sign(22,3.7,12.08,10,4.4,['GTB • alyxfai','Created with ❤️ in India','By Faizan Ali','Instagram @faiizanaly','GitHub FaiizanAly','LinkedIn faiizanaly','dev-faizan.vercel.app']);sign(22,5.55,28.56,13,1,['FAIZAN ENTERPRISES • GARAGE']);b(16.5,.65,15,2.2,1.3,1,'#785c45');b(16.5,1.7,15,.9,.7,.14,'#273d43');b(27,.55,15,3,1.1,1.2,'#647d72');
// Original automotive garage: concrete forecourt, service canopy, shopfront details.
b(22,.04,34,22,.10,10,'#b8bab5');b(22,.085,39,22,.05,.35,'#8c908c');
b(22,5.2,30.3,17.8,.38,4.6,'#dddfd7');b(22,5.45,32.65,17.8,.35,.25,'#e6a53d');b(22,5.15,32.67,17.8,.19,.26,'#343a3d');
for(let xx of [13.8,30.2]){b(xx,2.6,32.1,.34,5.0,.34,'#b3b9b9');b(xx,.42,32.1,.52,.84,.52,'#555b5b')}
for(let xx of [17,22,27]){b(xx,5.0,30.6,2.3,.08,.38,'#f4f0d9')}
for(let xx of [14.9,29.1]){b(xx,2.8,12.34,1.3,2.1,.06,'#516d7a');b(xx,2.8,12.40,.07,2.1,.09,'#c3c9c3');}
for(let xx of [14.8,20,25.2,30.4])b(xx,.11,35,.09,.025,5.1,'#f0eee0');
// Garage clothing rack and workshop equipment.
b(28.2,1.35,16.9,1.1,2.7,2.1,'#715b48');b(27.58,1.35,16.9,.1,2.2,1.9,'#927656');sign(27.55,2.85,16.9,1.6,.5,['WARDROBE'],'#47584b', '#fff3cc',PI/2);obstacle(28.2,16.9,1.1,2.1);
b(15.8,.6,23.1,1.4,1.2,1.0,'#a55342');b(15.8,1.25,23.1,1.5,.12,1.1,'#474c47');obstacle(15.8,23.1,1.4,1);
// Roadside market stalls spill into the carriageway.
const stalls=[];
for(let i=0;i<14;i++){
 let x=-62+4.2*i,z=i%2===0?7.1:-7.1,kind=i%6,front=z>0?-1:1;
 stalls.push({x,z,kind});
 b(x,.58,z,3.05,1.03,1.65,'#90613d');b(x,1.13,z,3.2,.13,1.85,'#d2ad78');
 for(let sx of [-1.1,1.1])for(let dz of [-.87,.87])b(x+sx,.32,z+dz,.49,.55,.16,'#292e2b');
 for(let sx of [-1.4,1.4])for(let dz of [-.85,.85])b(x+sx,1.92,z+dz,.12,2.9,.12,'#604c39');
 let awning=['#d66a43','#e9b448','#43917b','#e6d9b4'][kind%4];
 for(let k=0;k<7;k++)b(x-1.5+k*.5,3.4,z,.5,.12,2.3,k%2?awning:'#f3e5bd');
 if(kind===0||kind===3){for(let j=0;j<3;j++){b(x-.95+j*.95,1.23,z,.83,.12,1.05,'#b6b9ae');for(let k=0;k<8;k++)b(x-.95+j*.95+rand(-.32,.32),1.42,z+rand(-.4,.4),.22,.2,.23,'#df9b3e')}}
 else if(kind===1){for(let j=0;j<3;j++)for(let k=0;k<7;k++)b(x-1+j+rand(-.32,.32),1.29+rand(0,.17),z+rand(-.58,.58),.26,.25,.26,['#de9c31','#c95740','#8baf55'][j])}
 else if(kind===2){b(x-.75,1.4,z,.66,.52,.54,'#aeafab');b(x-.75,1.71,z,.64,.08,.54,'#d7d8d0');for(let j=0;j<5;j++)b(x+.1+j*.2,1.28,z,.13,.18,.13,'#c2aa80')}
 else for(let j=0;j<6;j++)b(x-1.14+j*.43,1.33,z,.29,.33,.35,pick(['#d8b272','#809f87','#aaa9a0']));
 sign(x,2.99,z+front*1.18,3.1,.72,[shops[kind]],'#683d2c');
 obstacle(x,z,3.1,1.9)
}
// Station and a paved tuk-tuk stand on the far side of town.
b(45,.12,-18,31,.18,14,'#bcb7a8');b(45,2.9,-21,29,5.6,8,'#d5b69c');
b(45,6,-21,30,.35,8.6,'#a85b48');b(45,3,-16.8,7,4.4,.1,'#354749');
sign(45,5,-16.72,17,1.4,['BAWAL NAGAR RAILWAY STATION'],'#bc8230');obstacle(45,-21,29,8);
for(let x=32;x<59;x+=5){b(x,.23,-10,3.7,.07,.17,'#f4e7ba')}
// Railway-side passenger adda. Named routes are in-world destinations, not a real map.
const addaRoutes=[
 {name:'Bareilly',hi:'बरेली',bay:32,stop:{x:-93,z:-3.8},fare:25},
 {name:'Pilibhit',hi:'पीलीभीत',bay:38,stop:{x:145,z:-3.8},fare:40},
 {name:'Hafizganj',hi:'हाफिजगंज',bay:44,stop:{x:-48,z:-3.8},fare:20},
 {name:'Nawabganj',hi:'नवाबगंज',bay:50,stop:{x:104,z:-3.8},fare:35},
 {name:'Rithora',hi:'रिठौरा',bay:56,stop:{x:83,z:-3.8},fare:30},
 {name:'Senthal',hi:'सेंथल',bay:62,stop:{x:-137,z:-3.8},fare:45}
];
b(47,.13,-11.6,38,.17,9.3,'#beb7a2');
for(let r of addaRoutes){for(let side of [-1,1])b(r.bay+side*2.5,.24,-11.5,.10,.025,6.2,'#efe8ce');b(r.bay,2.0,-14.55,.12,4,.12,'#5b655c');b(r.bay,3.75,-14.55,5.3,.68,.13,'#42684c');sign(r.bay,3.75,-14.46,5.1,.7,[r.name.toUpperCase()],'#365c48')}
b(47,4.7,-15.8,38.3,.26,1.8,'#52796a');sign(47,5.55,-14.85,33,1.65,['TUK-TUK ADDA','BAREILLY • PILIBHIT • HAFIZGANJ','NAWABGANJ • RITHORA • SENTHAL'],'#204e43');b(64.8,.5,-13,2.1,.18,.7,'#806348');b(64.8,.9,-13.32,2.1,.48,.12,'#806348');
 // Senthal Chowk: a dedicated small rural shelter and landmark on the west road.
 b(-137,.11,-12,13,.19,6,'#b6ae96');b(-137,.3,-9.2,13,.35,.42,'#d1c5a3');b(-137,2.7,-13,11,.23,3.3,'#934d34');
 for(let x of [-142,-132]){b(x,1.35,-13,.19,2.7,.20,'#676b5f');b(x,.16,-13,.45,.30,.45,'#a9a28a')}
 b(-137,1.5,-14.65,10.8,2.5,.19,'#b5b298');b(-137,.55,-13.8,8,.16,.68,'#765939');b(-137,.87,-14.06,8,.5,.12,'#765939');
 sign(-137,3.15,-11.39,10.5,.7,['SENTHAL CHOWK • E-RICKSHAW STOP'],'#305641');
 b(-146,1.55,-12,.15,3.1,.15,'#5f635b');sign(-146,3.03,-11.88,3.5,1.1,['SENTHAL','← BAWAL NAGAR'],'#355b45');obstacle(-137,-14.65,10.8,.19,2.5);
// Small police outpost at the west side of the main road.
b(-24,.12,21,17,.18,13,'#c0c0b4');b(-24,2.8,17,17,5.4,7,'#d7d5c4');b(-24,5.7,17,18,.4,7.6,'#526c83');b(-24,1.65,20.56,3.1,3.3,.12,'#405367');sign(-24,4.15,20.6,14,1.3,['BAWAL NAGAR POLICE'],'#304b66');obstacle(-24,17,17,7);
for(let i=0;i<32;i++){let x=rand(-105,105),z=rand(-105,105);if(roads.some(r=>Math.abs(x-r)<13||Math.abs(z-r)<13)||Math.hypot(x-22,z-20)<15||blocks.some(o=>Math.abs(x-o.x)<o.w/2+2&&Math.abs(z-o.z)<o.d/2+2))continue;b(x,1.5,z,.5,3,.5,'#70553b');b(x,3.7,z,3.6,2.7,3.3,'#588454');b(x,4.8,z,2.4,1.8,2.4,'#72965c')}
// Outer district: extend the two central roads into rural land.
for(let dir of [-1,1]){
 b(dir*138,-.01,0,62,.12,17,'#5b5950');b(0,-.014,dir*138,17,.12,62,'#5b5950');
 for(let i=112;i<168;i+=8){b(dir*i,.06,0,3,.02,.16,'#e7d9a4');b(0,.06,dir*i,.16,.02,3,'#e7d9a4')}
 for(let side of [-1,1]){b(dir*138,.03,side*8.2,62,.04,.14,'#dfdfd0');b(side*8.2,.03,dir*138,.14,.04,62,'#dfdfd0')}
}
// Fields and a small original village.
for(let x of [-145,-119,24,51])for(let z of [123,151]){
 b(x,.02,z,23,.12,23,'#918a58');for(let j=-9;j<=9;j+=3)b(x+j,.12,z,1.3,.12,20,'#688c46');
}
for(let x of [19,36,53,70])for(let z of [111,145]){
 if(x===19&&z===111)continue;let w=8,d=7;
 b(x,1.9,z,w,3.8,d,pick(['#dfbd8f','#ba9271','#d5cab1']));
 b(x,4,z,w+.5,.4,d+.5,'#845e47');b(x,1.25,z+3.53,1.7,2.5,.08,'#5c5146');b(x-2.5,2.2,z+3.54,1.4,1.2,.09,'#66807b');obstacle(x,z,w,d)
}
b(23,.12,119,22,.2,8,'#c1b092');b(23,2.8,115,8,5.6,1,'#e6c392');sign(23,4.4,115.54,7,1.8,['RAMPUR GAON','WELCOME'],'#6e7148');obstacle(23,115,8,1);
b(21,.04,133,12,.12,14,'#719b9b');b(21,.13,126,13,.18,.7,'#c2b58b');
// A roadside dhaba and a service stop on the eastern highway.
b(133,.12,15,23,.2,12,'#c5ba9d');b(133,2.2,19,19,4.4,5,'#d9b984');b(133,4.55,19,20,.3,6,'#ae6046');b(133,2.8,15.5,18,.2,3,'#bf693f');
for(let x of [125,133,141]){b(x,1.5,14.3,.18,2.8,.18,'#604e38');b(x,.55,12.5,2.1,.2,1.4,'#8b6544')}
sign(133,3.9,16.42,15,1.1,['DESI DHABA • CHAI & PARATHA'],'#724332');obstacle(133,19,19,5);
b(142,.1,-15,22,.18,11,'#c8c6b5');b(142,3,-17,20,.3,8,'#8aaf99');for(let x of [134,150])b(x,1.5,-17,.35,3,.35,'#526b61');b(142,1.2,-18,1.5,2.4,.6,'#4d8970');sign(142,3.05,-12.9,15,.8,['FUEL • EV CHARGING • REPAIR'],'#35644e');
for(let x of [-158,-115,114,158])for(let z of [-150,-125,100,150]){if(Math.abs(z)<15)continue;b(x,1.7,z,.6,3.4,.6,'#785d3c');b(x,4,z,4.2,3,4,'#5e864e')}
// Low-cost street detailing: zebra crossings at safe divider gaps, curbs, street lamps.
for(let x of [-36,36])for(let i=0;i<10;i++)b(x,.075,-7.5+i*1.65,2.7,.024,.72,'#eee3cf');
for(let r of roads)for(let q=-96;q<=96;q+=12){if(roads.some(v=>Math.abs(q-v)<13))continue;for(let side of [-1,1]){b(q,.15,r+side*8.9,11.5,.25,.85,'#b5b7a7');b(r+side*8.9,.15,q,.85,.25,11.5,'#b5b7a7')}}
for(let r of [-72,0,72])for(let q of [-88,-49,16,49,89]){let x=q,z=r+10.4;if(!safe(x,z,.45))continue;b(x,2.7,z,.17,5.4,.17,'#5e6764');b(x,5.35,z-.65,.13,.14,1.4,'#5e6764');b(x,5.2,z-1.25,.48,.16,.58,'#e8d8a9')}
for(let x of [-90,-18,54,91]){if(safe(x,12,.4)){b(x,.47,12,1.8,.17,.55,'#8d7355');b(x,.87,12.27,1.8,.45,.12,'#937756');for(let dx of [-.65,.65])b(x+dx,.21,12,.12,.42,.12,'#4f5652')}}
// More legible shop fronts and layered city details.
const facadeNames=['SHARMA GENERAL STORE','BAWAL MOBILE CENTRE','DESI BAKERY','BOMBAY TAILORS','NAGAR MEDICAL','CHAI CORNER'];
for(let i=0;i<6;i++){let x=-94+i*34.8,z=39;if(!safe(x,z,.3))continue;let h=4.4,w=9;b(x,h/2,z,w,h,4,'#d0b99d');b(x,h+.10,z,w+.3,.26,4.4,'#837d72');b(x,1.3,z+2.04,w*.68,2.35,.14,'#60716f');b(x,2.63,z+2.1,w*.8,.15,.15,'#ddddc4');for(let j=-1;j<=1;j++)b(x+j*2.1,1.32,z+2.16,.11,2.4,.13,'#d6d5c4');b(x,3.1,z+2.75,w+0.2,.15,1.8,['#a75043','#416c67','#a08346'][i%3]);sign(x,3.72,z+2.16,w-.5,.82,[facadeNames[i]],'#344b4a');obstacle(x,z,w,4)}
for(let x of [-90,-49,-14,19,52,89])for(let z of [-62,24,80]){if(safe(x,z,.5)){b(x,.3,z,.55,.6,.55,'#7a8275');b(x,1.65,z,.14,3.3,.14,'#66706e');b(x,3.3,z,.56,.74,.12,'#466f54');}}
for(let x of [-65,-55,-45,-35,-25,-15]){b(x,.14,10.8,.8,.22,.8,'#b2a48b');b(x,.6,10.8,.28,.83,.28,'#876748');b(x,1.36,10.8,1.2,1.05,1.2,'#6c925e');b(x,1.97,10.8,.8,.48,.8,'#7c9b66')}
function treeCanopy(x,y,z,r){shadeTrees.push({x,z,h:y+1.2,r});for(let j=0;j<13;j++){let ang=j*2.399963,cy=y+Math.sin(j*1.93)*r*.36,dx=Math.cos(ang)*r*.68,dz=Math.sin(ang)*r*.68,rr=r*(.25+.08*Math.sin(j*2.7)),color=rgb(j%3===0?'#708c4c':j%3===1?'#426a3d':'#628349');for(let k=0;k<5;k++){let t=k*PI*2/5,u=(k+1)*PI*2/5,p=[x+dx+Math.cos(t)*rr,cy,z+dz+Math.sin(t)*rr],q=[x+dx+Math.cos(u)*rr,cy,z+dz+Math.sin(u)*rr];triangle(world,[x+dx,cy+rr*.7,z+dz],p,q,color,1.04);triangle(world,[x+dx,cy-rr*.55,z+dz],q,p,color,.79)}}let shades=['#527c48','#5b874c','#6a9454'];for(let i=0;i<7;i++){let theta=i*PI/3,dx=i===6?0:Math.cos(theta)*r*.5,dz=i===6?0:Math.sin(theta)*r*.5,rr=r*(i===6?.78:.6),cy=y+(i===6?.65:0);let c=rgb(shades[i%3]);for(let j=0;j<8;j++){let t=j*PI/4,u=(j+1)*PI/4,v=k=>[x+dx+Math.cos(k)*rr,cy,z+dz+Math.sin(k)*rr];triangle(world,[x+dx,cy+rr*.8,z+dz],v(t),v(u),c,1.03);triangle(world,[x+dx,cy-rr*.68,z+dz],v(u),v(t),c,.72)}}}
for(let [x,z] of [[-63,21],[-43,20],[-23,35],[12,37],[38,35],[63,22],[92,13],[-88,-18],[-20,-21],[14,-18],[65,-21],[112,16],[145,27],[38,110],[70,125]]){if(!safe(x,z,.7))continue;b(x,1.8,z,.45,3.6,.45,'#775c42');treeCanopy(x,4,z,2.35)}
for(let x=-90;x<95;x+=14){if(roads.some(r=>Math.abs(x-r)<8))continue;b(x,.15,8.65,2.3,.29,.6,'#777d73');b(x+2.5,.15,8.65,2.3,.29,.6,'#d0bda1')}
for(let r of roads){for(let dir of [-1,1])for(let i=-102;i<102;i+=4){if(roads.some(q=>Math.abs(i-q)<11)||r===0&&i<0)continue;b(i,.13,r+dir*9,3.95,.20,1.45,'#bdb8ad');b(i,.21,r+dir*8.3,3.95,.14,.20,(Math.floor(i/4)%2===0)?'#e3ded0':'#575d5e');b(r+dir*9,.13,i,1.45,.20,3.95,'#bdb8ad');b(r+dir*8.3,.21,i,.20,.14,3.95,'#c6c3b9')}}
// Original Bawal Nagar residential streets: modest Indian homes, shaded verandas, gardens and palms.
function parcelFree(x,z,w,d){return !roads.some(r=>Math.abs(x-r)<9+w/2||Math.abs(z-r)<9+d/2)&&!blocks.some(o=>Math.abs(x-o.x)<(w+o.w)/2+1&&Math.abs(z-o.z)<(d+o.d)/2+1)}
function localHouse(x,z,facing,color,roofColor){
 let w=6.8,d=7.2,h=3.2,co=Math.cos(facing),si=Math.sin(facing),pt=(u,y,v)=>[x+u*co+v*si,y,z-u*si+v*co],part=(u,y,v,w,h,d,c)=>{let p=pt(u,y,v);b(p[0],p[1],p[2],w,h,d,c,facing)},tri=(a,c,e,col,shade=1)=>triangle(world,pt(...a),pt(...c),pt(...e),rgb(col),shade);
 part(0,.08,0,8.2,.17,9.6,'#b0a995');part(0,h/2,0,w,h,d,color);
 let l=-3.75,r=3.75,back=-3.9,front=3.9,ridge=4.45,e=3.22;
 tri([l,e,back],[0,ridge,back],[0,ridge,front],roofColor,.83);tri([l,e,back],[0,ridge,front],[l,e,front],roofColor,.83);
 tri([0,ridge,back],[r,e,back],[r,e,front],roofColor,1.03);tri([0,ridge,back],[r,e,front],[0,ridge,front],roofColor,1.03);
 tri([l,e,front],[r,e,front],[0,ridge,front],color,.9);tri([r,e,back],[l,e,back],[0,ridge,back],color,.92);
 for(let k=-3;k<=3;k++)part(k,3.29+1.16*(1-Math.abs(k)/3.75),0,.045,.05,7.9,'#765d47');
 part(0,1.1,3.64,1.15,2.2,.1,'#5b4937');part(.43,1.0,3.71,.09,.095,.06,'#c3a269');
 for(let u of [-2.1,2.1]){part(u,1.74,3.65,1.34,1.2,.11,'#e1d3b3');part(u,1.74,3.72,1.12,.98,.08,'#485e62');for(let k=-2;k<=2;k++)part(u+k*.205,1.74,3.78,.045,1.02,.045,'#b9b9a2');part(u,1.16,3.83,1.42,.12,.25,'#ad9f80')}
 part(0,2.88,4.05,7.2,.17,1.7,roofColor);for(let u of [-3.25,3.25])part(u,1.45,4.65,.12,2.82,.12,'#d4c2a1');
 part(0,.27,4.39,2.5,.24,.86,'#b4a58a');part(0,.12,5.0,2.7,.20,.49,'#c6b79b');
 for(let u of [-3.3,3.3]){part(u,.30,4.35,.68,.6,.68,'#a16742');part(u,.85,4.35,.78,.62,.78,'#567343')}
 obstacle(x,z,w,d,h); 
}
let homeColors=['#c7b69a','#d8c6a6','#b5b18a','#c5b3a1','#c49d80'];
for(let road of [-72,0,72])for(let side of [-1,1])for(let z of [-59,-46,-32,47,59,85,101]){let x=road+side*15.3;if(parcelFree(x,z,8.8,9.6))localHouse(x,z,side>0?-PI/2:PI/2,pick(homeColors),pick(['#88614b','#7a7564','#8d7761']))}
function palm(x,z,h){shadeTrees.push({x,z,h,r:1.7});let c=rgb('#5e5940'),topX=x+.38;for(let i=0;i<8;i++){let y=i*h/8,bx=x+.38*i/8;b(bx,y+h/16,z,.30-i*.016,h/8+.04,.29-i*.014,i%2?'#71664b':'#827153')}for(let j=0;j<9;j++){let t=j*2*PI/9,dx=Math.cos(t),dz=Math.sin(t),u=[topX,h,z],m=[topX+dx*1.15,h+.27,z+dz*1.15],v=[topX+dx*2.6,h-.83,z+dz*2.6];let leaf=rgb(j%3===0?'#526f33':'#6b823a');let left=[m[0]-dz*.32,m[1]-.10,m[2]+dx*.32],right=[m[0]+dz*.32,m[1]-.10,m[2]-dx*.32];triangle(world,u,left,m,leaf,.84);triangle(world,u,m,right,leaf,1.0);triangle(world,m,left,v,leaf,.90);triangle(world,m,v,right,leaf,1.08);for(let q=1;q<=4;q++){let k=q/5,px=m[0]+(v[0]-m[0])*k,pz=m[2]+(v[2]-m[2])*k,py=m[1]+(v[1]-m[1])*k;triangle(world,[px,py,pz],[px-dz*.45,py-.35,pz+dx*.45],[px+dx*.6,py-.28,pz+dz*.6],leaf,.82)}}}
for(let r of [-72,0,72])for(let z of [-100,-60,-22,43,65,102])for(let side of [-1,1]){let x=r+side*10.2;if(safe(x,z,.45)&&roads.every(q=>Math.abs(z-q)>12))palm(x,z,5.6+Math.abs(Math.sin(z))*1.8)}
function powerWire(x,z1,z2,y){let len=z2-z1;for(let i=0;i<8;i++){let t=i/8,u=(i+1)/8,zz=z1+len*t,zz2=z1+len*u,yy=y-Math.sin(t*PI)*.68,yy2=y-Math.sin(u*PI)*.68,c=rgb('#47443b');triangle(world,[x-.026,yy,zz],[x+.026,yy,zz],[x+.026,yy2,zz2],c);triangle(world,[x-.026,yy,zz],[x+.026,yy2,zz2],[x-.026,yy2,zz2],c);triangle(world,[x,yy-.026,zz],[x,yy+.026,zz],[x,yy2+.026,zz2],c);triangle(world,[x,yy-.026,zz],[x,yy2+.026,zz2],[x,yy2-.026,zz2],c)}}
for(let r of [-72,0,72]){let x=r-10.4,lastZ=null;for(let z of [-103,-84,-59,-39,-19,19,39,59,84,103]){if(!safe(x,z,.45)){lastZ=null;continue}b(x,3.4,z,.25,6.8,.25,'#88867b');b(x,6.35,z,1.6,.12,.14,'#625e4f');for(let k of [-.65,.65]){b(x+k,6.48,z,.11,.23,.11,'#b7a99a');if(lastZ!==null&&z-lastZ<40)powerWire(x+k,lastZ,z,6.6)}lastZ=z}}
// Outer loop — four connected wide roads and extended east/west/north/south highways.
for(let dir of [-1,1]){
 b(dir*208,-.013,0,17,.12,484,'#575951');b(0,-.011,dir*208,484,.12,17,'#575951');
 b(dir*207,-.009,0,80,.12,17,'#5b5950');b(0,-.007,dir*207,17,.12,80,'#5b5950');
 for(let i=-236;i<=236;i+=8){if([-208,0,208].some(q=>Math.abs(i-q)<12))continue;b(dir*208,.06,i,.20,.02,3.2,'#e4d4a2');b(i,.06,dir*208,3.2,.02,.20,'#e4d4a2')}
 for(let i=172;i<244;i+=8){if(Math.abs(i-208)<12)continue;b(dir*i,.066,0,3.2,.02,.20,'#e4d4a2');b(0,.066,dir*i,.20,.02,3.2,'#e4d4a2')}
 for(let side of [-1,1]){for(let i=-234;i<236;i+=8){if([-208,0,208].some(q=>Math.abs(i-q)<13))continue;b(dir*208+side*9.3,.11,i,1.5,.18,7.8,'#b6b6ac');b(i,.11,dir*208+side*9.3,7.8,.18,1.5,'#b6b6ac')}}
}
function skylineTower(x,z,w,d,h,col,variant){
 // Stone podium + distinct glass or residential tower with floor belts and facade mullions.
 let podium=4.3,palette=variant===0?'#427d9d':variant===1?'#597b8b':'#52717e',trim=variant===0?'#ccd5d2':variant===1?'#adada0':'#c2b5a0';
 b(x,.10,z,w+4,.19,d+4,'#aaa99c');b(x,podium/2,z,w+1.1,podium,d+1.1,col);b(x,podium+.10,z,w+1.75,.25,d+1.75,'#655e53');
 b(x, (h+podium)/2,z,w,h-podium,d,col);
 for(let y=podium+1.5;y<h-.65;y+=3.1){
  for(let side of [-1,1]){
   let zz=z+side*(d/2+.06),xx=x+side*(w/2+.06);
   if(variant===0){b(x,y,zz,w-.7,2.48,.12,palette);b(xx,y,z,.12,2.48,d-.7,palette);
    for(let u=-w/2+1.9;u<w/2-1;u+=2.75)b(x+u,y,zz+side*.08,.08,2.52,.08,trim);
    for(let u=-d/2+1.9;u<d/2-1;u+=2.75)b(xx+side*.08,y,z+u,.08,2.52,.08,trim);
   }else{for(let u=-w/2+2;u<w/2-1;u+=4.5){b(x+u,y,zz,2.4,1.65,.14,palette);b(x+u,y+.92,zz+side*.08,2.6,.11,.18,trim);if(variant===1&&side===1){b(x+u,y-.92,zz+side*.55,2.8,.15,1.2,trim);b(x+u,y-.55,zz+side*1.12,2.8,.48,.07,'#7f8d8f')}}for(let u=-d/2+2;u<d/2-1;u+=4.5)b(xx,y,z+u,.14,1.65,2.4,palette)}
   b(x,y-1.37,zz,w+.1,.12,.13,trim);b(xx,y-1.37,z,.13,.12,d+.1,trim)
  }
 }
 b(x,h+.16,z,w+.75,.30,d+.75,'#8e928b');b(x,h+.50,z+d/2,w+.30,.5,.16,trim);b(x,h+.50,z-d/2,w+.30,.5,.16,trim);b(x+w/2,h+.50,z,.16,.5,d,trim);b(x-w/2,h+.50,z,.16,.5,d,trim);
 b(x-2,h+1.35,z-1,w*.28,2.4,d*.32,'#67716e');b(x-2,h+2.65,z-1,w*.30,.23,d*.35,'#a2aaa4');b(x+2,h+.8,z+2,2.7,1.25,2.2,'#626d70');
 let face=z<0?1:-1;for(let u=-w/2+2;u<w/2-1;u+=4){b(x+u,1.7,z+face*(d/2+.62),2.8,2.7,.13,'#405b62');b(x+u,1.7,z+face*(d/2+.72),.07,2.7,.06,'#acb3ad')}
 // Glazed street-facing retail fronts, recessed frames and wide rain canopy.
 for(let side of [-1,1]){let xx=x+side*(w/2+.62);for(let u=-d/2+1.8;u<d/2-1;u+=3.8){b(xx,1.75,z+u,.14,2.8,3.15,'#3b606f');b(xx+side*.08,1.75,z+u,.09,2.85,.09,'#b3c2be');b(xx+side*.09,1.75,z+u-1.56,.10,2.85,.09,'#9ca8a5');}b(xx+side*.38,3.52,z,1.10,.22,d+.6,'#b9b7ac');b(xx+side*.91,3.52,z,.16,.28,d+.6,variant===0?'#526d7a':'#977451');}
 b(x,3.7,z+face*(d/2+.92),w,.20,.72,'#c1beb0');b(x,3.65,z+face*(d/2+1.25),w,.35,.21,'#aa8b5c');
 obstacle(x,z,w+1.2,d+1.2,h);
}
const towerSites=[];
for(let side of [-1,1])for(let z of [-172,-132,-91,-50,-26,26,50,91,132,172]){
 let x=side*(182+(Math.abs(z)%3)*1.4),h=26+Math.abs(Math.sin(z*1.7))*25,w=14+Math.abs(Math.cos(z))*4,d=13+Math.abs(Math.sin(z))*3;
 skylineTower(x,z,w,d,h,pick(['#c8c8c0','#b8b9ab','#c8bca7','#aabbb9']),(Math.round(Math.abs(z)/15)+(side>0?1:0))%3);towerSites.push({x,z,h});
 if(Math.abs(z)>40&&Math.abs(z)<150){let xx=side*232;skylineTower(xx,z,12,17,24+Math.abs(Math.sin(z))*13,'#c5c2b4',2);towerSites.push({x:xx,z,h:30})}
}
for(let side of [-1,1])for(let x of [-145,-106,-58,58,106,145]){
 let z=side*182;skylineTower(x,z,18,17,25+Math.abs(Math.sin(x*1.3))*19,'#b6bfbd',x%2?0:1)
}
// New commercial forecourts with distinctive signboards and street furniture.
for(let side of [-1,1]){
 let x=side*181,z=side*12.6;b(x,.06,z,19,.1,8.7,'#b4b7b0');sign(x,3.85,z-side*4,14,1.05,[side===1?'BAWAL BUSINESS DISTRICT':'WEST CITY PLAZA'],'#3d535a','#fff7dd');
 for(let x2 of [x-7,x+7]){b(x2,1.9,z-side*4,.17,3.8,.17,'#5c6461');b(x2,.37,z-side*4,.5,.72,.5,'#a3a496')}
}
for(let r of ringRoads)for(let i of [-188,-154,-115,-75,-35,35,75,115,154,188])for(let side of [-1,1]){let x=r+side*11.2;if(safe(x,i,.5))palm(x,i,6.5);let z=r+side*11.2;if(safe(i,z,.5))palm(i,z,6.5)}

// Road-edge markings, layered curbs, streetlights, seating and planted sidewalks.
function districtLamp(x,z,axis,side){b(x,2.85,z,.15,5.7,.15,'#555f65');b(x,.27,z,.43,.54,.43,'#a6aaa4');if(axis==='z'){b(x-side*.72,5.62,z,1.55,.12,.12,'#59656a');b(x-side*1.42,5.51,z,.56,.13,.30,'#e2dfcb')}else{b(x,5.62,z-side*.72,.12,.12,1.55,'#59656a');b(x,5.51,z-side*1.42,.30,.13,.56,'#e2dfcb')}}
for(let r of ringRoads)for(let side of [-1,1]){
 for(let i=-232;i<232;i+=8){if([-208,0,208].some(q=>Math.abs(i-q)<15))continue;let c=Math.round((i+232)/8)%2?'#e4dfce':'#4b5351';b(r+side*8.52,.115,i,.26,.20,7.85,c);b(i,.115,r+side*8.52,7.85,.20,.26,c);b(r+side*7.83,.055,i,.10,.018,7.87,'#d2d2c4');b(i,.055,r+side*7.83,7.87,.018,.10,'#d2d2c4')}
 for(let i of [-185,-145,-105,-65,-25,25,65,105,145,185]){districtLamp(r+side*9.8,i,'z',side);districtLamp(i,r+side*9.8,'x',side)}
 for(let i of [-165,-85,-45,45,85,165]){let x=r+side*12.5,z=i;if(safe(x,z,1.2)){b(x,.22,z,1.4,.44,2.2,'#a39c87');b(x,.58,z,1.26,.5,2.0,'#587842');b(x,.79,z,.9,.45,1.55,'#74904c');b(x-side*.88,.48,z,.38,.12,1.9,'#947856')}}
}

let townSeed=340261;function townRand(a,b){townSeed=(townSeed*1664525+1013904223)>>>0;return a+(b-a)*townSeed/4294967296}function townPick(a){return a[Math.floor(townRand(0,a.length))]}
// Original compressed town plan: diagonal through road, irregular western lanes, northern station.
const senthalNodes=[
 [0,-242],[-9,-267],[25,-285],[58,-315],[82,-351],[108,-384],[135,-425],
 [-48,-278],[-74,-307],[-58,-339],[-90,-365],[-133,-397],[-159,-423],
 [-107,-284],[-143,-314],[-117,-336],[-155,-365],[-181,-396],
 [-15,-308],[4,-339],[-25,-362],[-11,-397],[32,-370],[37,-407],[74,-416],
 [-182,-333],[-202,-359],[99,-300],[144,-329],[161,-371],[-62,-407],
 [-37,-435],[-102,-428],[177,-416]
].map(([x,z],i)=>({x,z,i}));
const senthalEdges=[
 [0,1,12],[1,2,12],[2,3,12],[3,4,12],[4,5,12],[5,6,12],
 [1,7,8],[7,8,6],[8,9,5],[9,10,7],[10,11,7],[11,12,9],
 [7,13,6],[13,14,5],[14,15,6],[15,10,5],[14,25,5],[25,26,5],[26,17,5],[17,16,6],[16,15,6],[17,12,6],
 [2,18,7],[18,8,6],[18,19,5],[19,9,6],[19,20,5],[20,10,6],[20,21,6],[21,30,6],[30,11,6],[21,31,6],[31,32,6],[32,12,7],
 [3,19,7],[4,22,8],[22,20,6],[22,23,7],[23,21,7],[23,24,9],[24,5,8],[24,6,7],
 [2,27,7],[27,28,7],[28,4,7],[28,29,6],[29,5,7],[29,33,7],[33,6,8]
].map(([a,b,w])=>({a,b,w}));
const senthalPlaces=[
 ['ठाकुरद्वारा','Thakurdwara',8],['पछायां','Pachayan',10],['मुगलबुखारी','Mughalbukhari',14],['चौधरी','Chaudhary',7],['महलवालान','Mahalwalan',19],['मजवा कस्सावान','Majwa Kassawan',16],['पुलिस चौकी','Police Chowki',22],['इमलीबाग','Imlibagh',15],['टंकी','Tanki',20],['तलैया','Talaiya',18],['गड़ी मोहल्ला','Gadi Mohalla',13],
 ['इमामबाड़ा गुलशन अली','Imambara Gulshan Ali',10],['लूली पाकड़','Looli Pakad',9],['बड़ा इमामबाड़ा','Bada Imambara',15],['खेड़ा कब्रिस्तान','Kheda Cemetery',26],['करबला','Karbala',30],['शाज महल','Shaj Mahal',22],['स्विमिंग पूल','Swimming Pool',23],['सेंथल रेलवे स्टेशन','Senthal Railway Station',12],['फैजान एंटरप्राइजेज','Faizan Enterprises',11],['ठाकुर साहब बाबू भाई की मार्केट','Babu Bhai Market',11],['मेला','Senthal Mela',29]
].map(([hi,name,node])=>({hi,name,node,...senthalNodes[node]}));
const senthalShowroom={x:-136,z:-386,name:'Faizan Enterprises',node:11},senthalMarket={x:-124,z:-399,name:'Babu Bhai Market',node:11};
const senthalShops=[],senthalLots=[],senthalSignals=[1,3,8,22,5],senthalCarStarts=[2,4,6,9,14,16,20,24,27,29,12,18];
function senthalNearestNode(x,z){return senthalNodes.reduce((best,n)=>Math.hypot(n.x-x,n.z-z)<Math.hypot(best.x-x,best.z-z)?n:best,senthalNodes[0]).i}
function senthalPath(start,end){let q=[start],prev=new Map([[start,-1]]);for(let i=0;i<q.length;i++){let n=q[i];if(n===end)break;for(let e of senthalEdges){let other=e.a===n?e.b:e.b===n?e.a:-1;if(other>=0&&!prev.has(other)){prev.set(other,n);q.push(other)}}}if(!prev.has(end))return [];let out=[];for(let n=end;n!==-1;n=prev.get(n))out.unshift(n);return out}
function distanceToSegment(x,z,a,b){let dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a.x-t*dx,z-a.z-t*dz)}
function townRoadFree(x,z,r){return senthalEdges.every(e=>distanceToSegment(x,z,senthalNodes[e.a],senthalNodes[e.b])>e.w/2+r)}
function townQuad(a,b,w,col,y=.045){let dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),nx=-dz/l*w/2,nz=dx/l*w/2,c=rgb(col),p=[a.x+nx,y,a.z+nz],q=[a.x-nx,y,a.z-nz],r=[b.x-nx,y,b.z-nz],s=[b.x+nx,y,b.z+nz];triangle(world,p,q,r,c);triangle(world,p,r,s,c)}
for(let e of senthalEdges){let a=senthalNodes[e.a],d=senthalNodes[e.b],len=Math.hypot(d.x-a.x,d.z-a.z),dx=(d.x-a.x)/len,dz=(d.z-a.z)/len;townQuad(a,d,e.w+1.5,'#bdb4a1',.025);townQuad(a,d,e.w,'#575955',.05);if(e.w>=9)for(let t=4;t<len-3;t+=7){let p={x:a.x+dx*t,z:a.z+dz*t},q={x:p.x+dx*3,z:p.z+dz*3};townQuad(p,q,.13,'#e8d6a1',.065)}}
for(let n of senthalNodes){let width=Math.max(...senthalEdges.filter(e=>e.a===n.i||e.b===n.i).map(e=>e.w));for(let k=0;k<12;k++){let t=k*PI/6,u=t+PI/6;triangle(world,[n.x,.051,n.z],[n.x+Math.cos(t)*width/2,.051,n.z+Math.sin(t)*width/2],[n.x+Math.cos(u)*width/2,.051,n.z+Math.sin(u)*width/2],rgb('#575955'))}}
function townBuilding(x,z,w,d,h,color,label,front=0){b(x,.12,z,w+1.4,.24,d+1.3,'#b5b0a2');b(x,h/2,z,w,h,d,color);b(x,h+.16,z,w+.45,.32,d+.45,'#a7a49a');b(x,h+.44,z+.0,w+.22,.55,.16,'#c8c2b0');for(let y=2.4;y<h-.8;y+=2.7)for(let q=-w/2+1.4;q<w/2-1;q+=2.5){for(let side of [-1,1]){b(x+q,y,z+side*(d/2+.025),1.3,1.3,.06,'#526b74');b(x+q,y,z+side*(d/2+.075),.07,1.3,.08,'#d4cfc0');b(x+q,y-.72,z+side*(d/2+.14),1.55,.13,.25,'#b5a793')}}// Recessed painted lintels, rainwater pipes, rooftop tanks and parapets stay on existing footprints.
 for(let side of [-1,1]){b(x+side*(w/2-.18),h*.5,z+d/2+.04,.095,h-.22,.095,'#7d7a70');b(x,h-.12,z+side*(d/2+.10),w+.12,.15,.24,'#a7a091')}
 if(h>4.1&&w>5.5){let xx=x+w*.22,zz=z-d*.23;b(xx,h+.33,zz,1.05,.58,1.05,'#7d7c71');b(xx,h+.86,zz,.94,.68,.94,'#333c3d');b(xx,h+1.24,zz,.99,.12,.99,'#525b58');b(xx-.41,h+.77,zz+.47,.06,.57,.06,'#92958a')}
 if(label){let dz=front===PI?-1:1;b(x,1.3,z+dz*(d/2+.05),w*.75,2.6,.12,'#48646c');b(x,3.05,z+dz*(d/2+.45),w+.4,.2,.95,'#c38e42');sign(x,3.42,z+dz*(d/2+.92),w*.94,.84,[label],'#284e43','#fff6d7',0)}else{b(x,1.2,z+d/2+.04,1.2,2.4,.08,'#655040');b(x,1.7,z-d/2-.05,w*.25,1.3,.07,'#435961')}obstacle(x,z,w,d,h);senthalLots.push({x,z,w,d,h})}
function specialLot(x,z,w,d,h,label,color='#c9baa4'){townBuilding(x,z,w,d,h,color,label);}
// Station and real named businesses, arranged fictionally for game play.
specialLot(-169,-435,33,12,5.2,'SENTHAL RAILWAY STATION','#d6b38d');
b(-170,.065,-444,86,.15,4.6,'#a59b83');for(let rail of [-445.5,-443.8])b(-170,.19,rail,88,.12,.10,'#646b6c');for(let x=-214;x<-125;x+=2)b(x,.115,-444.6,.24,.1,2.5,'#685c4b');
townBuilding(-136,-378,16,10,4.8,'#dfdcd1','FAIZAN ENTERPRISES',PI);b(-136,.065,-386,17,.12,7,'#bfc0b7');sign(-136,5.8,-383.6,16,1.5,['FAIZAN ENTERPRISES','ELECTRIC SCOOTERS • SALES & SERVICE'],'#8d3030','#fff6e6');specialLot(-120,-408,15,9,4.3,'BABU BHAI MARKET','#d9c9b1'); 
specialLot(19,-386,15,9,4.5,'SENTHAL POLICE CHOWKI','#d0c7b4');specialLot(49,-376,19,10,6.2,'SHAJ MAHAL','#d8c4a5');b(53,.12,-395,15,.22,10,'#d0d6cf');b(53,.235,-395,13.2,.025,8.2,'#3398bd');for(let n of [-1,1])b(53+n*6.8,.35,-395,.23,.5,8.4,'#e1ded1');sign(53,2.2,-400.3,9,1.1,['SWIMMING POOL'],'#245d72');
specialLot(-118,-367,12,9,4.4,'IMAMBARA GULSHAN ALI','#d9d8ca');specialLot(-145,-338,15,9,5.1,'BADA IMAMBARA','#e5dbc7');
b(-193,.05,-374,26,.12,20,'#7c8a62');sign(-192,2.1,-365,11,1.0,['KHEDA CEMETERY'],'#3d5b44');for(let x=-204;x<-182;x+=5)for(let z=-380;z<-369;z+=5)b(x,.20,z,.75,.40,2.0,'#b3b09b');
b(-59,.065,-419,22,.14,12,'#a6a18c');sign(-59,2.4,-413,9,1.2,['KARBALA'],'#3b614e');palm(-62,-326,7);b(-62,.36,-326,3.9,.64,3.9,'#a49b85');sign(-62,2.5,-322,6,1.1,['LOOLI PAKAD'],'#35563c');
for(let place of senthalPlaces.slice(0,11)){let n=senthalNodes[place.node];sign(n.x+3.5,2.35,n.z+3.5,4.8,1.15,[place.hi,place.name],'#24574c','#fff4db');b(n.x+3.5,1.1,n.z+3.5,.12,2.2,.12,'#5e655d')}
// Roadside stores and small food stalls, varied blocks and gaps.
const localStoreKinds=[['SAMOSA • 3 / ₹20',0],['FRESH FRUIT',1],['CHAI TAPRI',2],['GOLGAPPE',3],['KIRANA STORE',7],['DAIRY • MILK & PANEER',8],['DESI HOTEL',6],['SABZI THELA',9]];
for(let i=0;i<senthalEdges.length;i++){let e=senthalEdges[i],a=senthalNodes[e.a],d=senthalNodes[e.b],len=Math.hypot(d.x-a.x,d.z-a.z),ux=(d.x-a.x)/len,uz=(d.z-a.z)/len;for(let side of [-1,1])for(let t=9;t<len-7;t+=townRand(9,15)){let off=e.w/2+townRand(5,8),x=a.x+t*ux-uz*off*side,z=a.z+t*uz+ux*off*side,w=townRand(5,8),dep=townRand(5,8);if(z>-259||!townRoadFree(x,z,Math.hypot(w,dep)/2+.7)||!safe(x,z,Math.max(w,dep)/2+1)||Math.hypot(x-150,z+370)<20)continue;let store=townRand(0,1)<.30,kind=townPick(localStoreKinds);townBuilding(x,z,w,dep,townRand(3.2,9.5),townPick(['#d7c4a6','#c6c0aa','#c0cbbd','#d6b5a0','#c8c0ab']),store?kind[0]:null);if(store){let pts=[{x,z:z+dep/2+1.2},{x,z:z-dep/2-1.2},{x:x+w/2+1.2,z}];let p=pts.find(v=>safe(v.x,v.z,.35));if(p)senthalShops.push({...p,kind:kind[1],name:kind[0]})}}}
for(let i=0;i<localStoreKinds.length;i++){let [name,kind]=localStoreKinds[i],x=126+i%4*9,z=-350-Math.floor(i/4)*10;if(!safe(x,z,1.7)||!townRoadFree(x,z,1.8))continue;b(x,.65,z,3.2,1.3,1.4,'#9d704e');for(let side of [-1,1])b(x+side*1.4,1.7,z,.12,3.4,.12,'#6a5945');b(x,3.4,z,3.8,.16,2.3,townPick(['#d37c47','#e3bb58','#458d78']));sign(x,2.95,z+.85,3.4,.6,[name],'#644c37');senthalShops.push({x,z:z+1.6,kind,name})}
// Fairground, stalls and a stylized wheel (decorative, not rideable).
b(170,.06,-385,34,.12,28,'#b5a47d');sign(170,4.4,-369,14,1.6,['SENTHAL MELA','GOLGAPPE • TOYS • JHOOLE'],'#a74435');
let fx=174,fz=-390,fy=10,rad=8;for(let i=0;i<24;i++){let t=i*PI/12,u=(i+1)*PI/12,aa=[fx+rad*Math.cos(t),fy+rad*Math.sin(t),fz],bb=[fx+rad*Math.cos(u),fy+rad*Math.sin(u),fz];triangle(world,[fx,fy,fz],aa,[aa[0]+.13,aa[1]+.13,fz],rgb('#b54f36'));triangle(world,aa,bb,[bb[0],bb[1]-.23,fz+.12],rgb('#e5b54c'));if(i%3===0)b(aa[0],aa[1]-.35,fz,1.2,.8,.85,townPick(['#ad5240','#498c8a','#d7aa43']))}b(fx-3,4.3,fz,.45,8.6,.4,'#8b5940');b(fx+3,4.3,fz,.45,8.6,.4,'#8b5940');
for(let i=0;i<4;i++){let x=158+i*7,z=-374;b(x,.65,z,3.6,1.3,1.5,'#996d47');b(x,2.8,z,4.1,.22,2.8,townPick(['#b84938','#e9b348','#498876']));for(let s of [-1,1])b(x+s*1.6,1.7,z,.13,2.2,.13,'#725e46');senthalShops.push({x,z:z+1.5,kind:i===0?0:3,name:i===0?'Mela samose':'Mela chaat'})}
for(let i=0;i<30;i++){let x=townRand(-214,195),z=townRand(-433,-265);if(townRoadFree(x,z,2)&&safe(x,z,1.4))palm(x,z,townRand(3.8,6.7))}
for(let n of senthalNodes.filter(n=>n.i%2===0)){let x=n.x+6,z=n.z-4;if(safe(x,z,.4))districtLamp(x,z,'z',1)}

const junctions=[];const allSignalRoads=[...roads,...ringRoads];for(let x of allSignalRoads)for(let z of allSignalRoads){if((ringRoads.includes(x)||ringRoads.includes(z))&&!(ringRoads.includes(x)&&ringRoads.includes(z)||x===0||z===0))continue;junctions.push({x,z,offset:((x+z+144)/72)*2.1});for(let side of [-1,1]){b(x+side*8.65,2.25,z-side*8.65,.16,4.5,.16,'#565d59');b(x+side*8.65,.25,z-side*8.65,.38,.5,.38,'#a7a49a');for(let j=-3;j<=3;j++){b(x+j*1.1,.073,z+side*9.0,.54,.02,1.6,'#d7d5c4');b(x+side*9.0,.073,z+j*1.1,1.6,.02,.54,'#d7d5c4')}b(x,.066,z+side*10.05,15.3,.02,.12,'#d9d5bb');b(x+side*10.05,.066,z,.12,.02,15.3,'#d9d5bb')}}
// Fictional GTB Bank kiosks: placed along sidewalks, never within existing road lanes.
const atms=[];
const atmSites=[['showroom','Showroom ATM',-136,-386],['station','Station ATM',-161,-429],['pachayan','Pachayan ATM',-90,-365],['chowdhary','Chaudhary ATM',-48,-278],['chowki','Chowki ATM',19,-386],['mela','Mela ATM',161,-371],['tanki','Tanki ATM',-25,-362],['east','East district ATM',182,25],['west','West district ATM',-182,-50],['bazaar','Bazaar ATM',-42,10],['garage','Garage ATM',22,26],['adda','Adda ATM',46,-11],['highway','Highway ATM',133,11]];
function atmRoadDistance(x,z){if(z<-254)return Math.min(...senthalEdges.map(e=>distanceToSegment(x,z,senthalNodes[e.a],senthalNodes[e.b])-e.w/2));let distances=[];for(let q of roads){if(Math.abs(z)<108)distances.push(Math.abs(x-q)-8.5);if(Math.abs(x)<108)distances.push(Math.abs(z-q)-8.5)}for(let q of ringRoads){if(Math.abs(z)<242)distances.push(Math.abs(x-q)-8.5);if(Math.abs(x)<242)distances.push(Math.abs(z-q)-8.5)}if(Math.abs(z)<245)distances.push(Math.abs(x)-8.5);if(Math.abs(x)<245)distances.push(Math.abs(z)-8.5);return Math.min(...distances)}
function placeATM(id,name,x,z){
 let best=null,score=Infinity;for(let dz=-24;dz<=24;dz+=2)for(let dx=-24;dx<=24;dx+=2){let xx=x+dx,zz=z+dz,d=atmRoadDistance(xx,zz);if(d<1.25||d>6||!safe(xx,zz,1.15)||atms.some(t=>Math.hypot(t.x-xx,t.z-zz)<11))continue;let approaches=[[0,1.8],[0,-1.8],[1.8,0],[-1.8,0]].filter(([a,b])=>safe(xx+a,zz+b,.6));if(!approaches.length)continue;approaches.sort((a,b)=>atmRoadDistance(xx+a[0],zz+a[1])-atmRoadDistance(xx+b[0],zz+b[1]));let [ax,az]=approaches[0];if(Math.hypot(xx+ax+136,zz+az+386)<5||Math.hypot(xx+ax-22,zz+az-26)<5)continue;let v=Math.hypot(dx,dz)+Math.abs(d-2.5)*.65;if(v<score){score=v;best={id,name,x:xx,z:zz,ax,az}}}
 if(!best)return;let t=best,a=Math.atan2(t.ax,t.az),co=Math.cos(a),si=Math.sin(a);function part(u,y,v,w,h,d,c){b(t.x+u*co+v*si,y,t.z-u*si+v*co,w,h,d,c,a)}
 part(0,.13,0,1.25,.23,1.05,'#b5b6aa');part(0,1.04,0,.89,1.85,.63,'#284e5b');part(0,1.53,.35,.65,.46,.09,'#618b92');part(0,1.30,.397,.56,.10,.04,'#aab7b3');part(0,.99,.34,.44,.11,.08,'#242d32');part(0,1.93,0,1.13,.19,.92,'#2d7975');part(0,2.15,0,1.22,.14,.92,'#d7c998');sign(t.x+Math.sin(a)*.47,1.98,t.z+Math.cos(a)*.47,.98,.28,['GTB ATM'],'#174853','#e9fdf0',-a);obstacle(t.x,t.z,.98,.98,2.1);atms.push(t)
}
for(let [id,name,x,z] of atmSites)placeATM(id,name,x,z);
// Baked shadow atlas projected from original obstacle volumes. One extra texture sample in detailed graphics.
const shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=1024;const shg=shadeCanvas.getContext('2d');shg.fillStyle='#fff';shg.fillRect(0,0,1024,1024);const shP=v=>(v+450)*1024/900;
function shadePoly(pts){shg.beginPath();pts.forEach(([x,z],i)=>i?shg.lineTo(shP(x),shP(z)):shg.moveTo(shP(x),shP(z)));shg.closePath();shg.fill()}
shg.fillStyle='#424a40';
for(let o of blocks){if(o.w<1||o.d<.25)continue;let x1=o.x-o.w/2,x2=o.x+o.w/2,z1=o.z-o.d/2,z2=o.z+o.d/2,dx=o.h*.58,dz=-o.h*.41;shadePoly([[x1,z1],[x1+dx,z1+dz],[x2+dx,z1+dz],[x2+dx,z2+dz],[x2,z2],[x1,z2]])}
for(let t of shadeTrees){shg.fillStyle='#74786d';shg.beginPath();shg.ellipse(shP(t.x+t.h*.58),shP(t.z-t.h*.41),t.r*1024/900*1.2,t.r*1024/900*.84,0,0,2*PI);shg.fill()}
// Blur the baked contact/shadow map using a second tiny canvas (no per-frame shadow-map rendering).
const softShade=document.createElement('canvas');softShade.width=softShade.height=1024;const softG=softShade.getContext('2d');softG.fillStyle='#fff';softG.fillRect(0,0,1024,1024);softG.filter='blur(2px)';softG.drawImage(shadeCanvas,0,0);softG.filter='none';
const groundShadeTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,groundShadeTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,softShade);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
const staticBuffers=new Set(),worldChunks=[],wideWorld=[],chunkData=new Map(),chunkSide=64;
function makeStaticBuffer(data){let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);staticBuffers.add(buf);return buf}
for(let i=0;i<world.length;i+=18){let xs=[world[i],world[i+6],world[i+12]],zs=[world[i+2],world[i+8],world[i+14]];if(Math.max(...xs)-Math.min(...xs)>chunkSide||Math.max(...zs)-Math.min(...zs)>chunkSide){for(let j=0;j<18;j++)wideWorld.push(world[i+j]);continue}let cx=Math.floor((xs[0]+xs[1]+xs[2])/3/chunkSide),cz=Math.floor((zs[0]+zs[1]+zs[2])/3/chunkSide),key=cx+','+cz;let bin=chunkData.get(key);if(!bin){bin={cx,cz,data:[]};chunkData.set(key,bin)}for(let j=0;j<18;j++)bin.data.push(world[i+j])}
const worldBuffer=makeStaticBuffer(wideWorld),wideCount=wideWorld.length/6;
for(let v of chunkData.values())worldChunks.push({buf:makeStaticBuffer(v.data),count:v.data.length/6,x:(v.cx+.5)*chunkSide,z:(v.cz+.5)*chunkSide});chunkData.clear();wideWorld.length=0;if(mobileMode)world.length=0;
const dynamicBuffer=gl.createBuffer(),shadowBuffer=gl.createBuffer(),lampBuffer=gl.createBuffer(),glowBuffer=gl.createBuffer();
function drawWorld(m){draw(worldBuffer,wideCount,m);let x=active?player.x:0,z=active?player.z:0,range=mobileMode?(quality<1?92:138):quality<.9?112:quality<1.1?174:224;for(let ch of worldChunks){if(Math.hypot(ch.x-x,ch.z-z)<=range+48)draw(ch.buf,ch.count,m)}}
const skyBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);
const skyLoc={forward:gl.getUniformLocation(skyProg,'skyForward'),right:gl.getUniformLocation(skyProg,'skyRight'),up:gl.getUniformLocation(skyProg,'skyUp'),direction:gl.getUniformLocation(skyProg,'skySun'),aspect:gl.getUniformLocation(skyProg,'aspect'),time:gl.getUniformLocation(skyProg,'skyTime'),detail:gl.getUniformLocation(skyProg,'skyDetail'),p:gl.getAttribLocation(skyProg,'p'),horizon:gl.getUniformLocation(skyProg,'horizon'),day:gl.getUniformLocation(skyProg,'day'),rain:gl.getUniformLocation(skyProg,'rain'),sun:gl.getUniformLocation(skyProg,'sun'),clouds:gl.getUniformLocation(skyProg,'clouds'),warmth:gl.getUniformLocation(skyProg,'warmth')};
function drawSky(target){let forward=norm(target.map((v,i)=>v-camEye[i])),right=norm(cross(forward,[0,1,0])),up=norm(cross(right,forward));gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.useProgram(skyProg);gl.uniform3fv(skyLoc.forward,forward);gl.uniform3fv(skyLoc.right,right);gl.uniform3fv(skyLoc.up,up);gl.uniform3fv(skyLoc.direction,sunDir);gl.uniform1f(skyLoc.aspect,canvas.width/canvas.height);gl.uniform1f(skyLoc.time,clock%1000);gl.uniform1f(skyLoc.detail,quality>=1?1:0);gl.uniform3fv(skyLoc.horizon,skyColor);gl.uniform1f(skyLoc.day,daylight);gl.uniform1f(skyLoc.warmth,goldenHour);gl.uniform1f(skyLoc.rain,rainIntensity);gl.uniform1f(skyLoc.clouds,cloudCoverage);gl.uniform2f(skyLoc.sun,.5+Math.sin(yaw+gameHour*PI/12)*.37, .42+Math.max(0,Math.sin((gameHour-6)*PI/12))*.48);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.enableVertexAttribArray(skyLoc.p);gl.vertexAttribPointer(skyLoc.p,2,gl.FLOAT,false,8,0);gl.drawArrays(gl.TRIANGLES,0,6);gl.disableVertexAttribArray(skyLoc.p);gl.depthMask(true);gl.enable(gl.DEPTH_TEST)}
const basicLocations={surfaceAtlas:gl.getUniformLocation(basic,'surfaceAtlas'),surfaceReady:gl.getUniformLocation(basic,'surfaceReady'),wetness:gl.getUniformLocation(basic,'wetness'),dayLevel:gl.getUniformLocation(basic,'dayLevel'),sunDir:gl.getUniformLocation(basic,'sunDir'),warmth:gl.getUniformLocation(basic,'warmth'),groundShade:gl.getUniformLocation(basic,'groundShade'),atlas:gl.getUniformLocation(basic,'atlas'),staticWorld:gl.getUniformLocation(basic,'staticWorld'),p:gl.getAttribLocation(basic,'p'),c:gl.getAttribLocation(basic,'c'),opacity:gl.getUniformLocation(basic,'opacity'),detail:gl.getUniformLocation(basic,'detail'),eye:gl.getUniformLocation(basic,'eye'),sky:gl.getUniformLocation(basic,'sky'),light:gl.getUniformLocation(basic,'light'),fog:gl.getUniformLocation(basic,'fogEnd'),vp:gl.getUniformLocation(basic,'vp')};
const textureLocations={horizon:gl.getUniformLocation(textureProgram,'horizon'),p:gl.getAttribLocation(textureProgram,'p'),uv:gl.getAttribLocation(textureProgram,'uv'),light:gl.getUniformLocation(textureProgram,'light'),vp:gl.getUniformLocation(textureProgram,'vp')};
function draw(buf,count,m,opacity=1,emissive=false){gl.useProgram(basic);gl.uniform1f(basicLocations.opacity,opacity);gl.uniform1f(basicLocations.detail,!emissive&&quality>=1&&opacity===1&&(!materialsActive||atlasLoaded)?(quality>=1.2&&adaptiveScale>=.86?2:1):0);gl.uniform1f(basicLocations.staticWorld,staticBuffers.has(buf)?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlasTexture);gl.uniform1i(basicLocations.atlas,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,groundShadeTexture);gl.uniform1i(basicLocations.groundShade,1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,surfaceTexture);gl.uniform1i(basicLocations.surfaceAtlas,2);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(basicLocations.surfaceReady,surfaceLoaded?1:0);gl.uniform1f(basicLocations.wetness,rainIntensity);gl.uniform1f(basicLocations.dayLevel,daylight);gl.uniform3fv(basicLocations.eye,camEye||[0,3,0]);gl.uniform3fv(basicLocations.sky,skyColor);gl.uniform3fv(basicLocations.light,emissive?[1.18,1.18,1.18]:worldLight);gl.uniform3fv(basicLocations.sunDir,sunDir);gl.uniform1f(basicLocations.warmth,goldenHour);let dryFog=quality<.9?148:230;gl.uniform1f(basicLocations.fog,dryFog+(110-dryFog)*rainIntensity);gl.uniformMatrix4fv(basicLocations.vp,false,m);gl.bindBuffer(gl.ARRAY_BUFFER,buf);let p=basicLocations.p,c=basicLocations.c;gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(c);gl.vertexAttribPointer(p,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(c,3,gl.FLOAT,false,24,12);gl.drawArrays(gl.TRIANGLES,0,count);gl.disableVertexAttribArray(p);gl.disableVertexAttribArray(c)}
function drawSigns(m){gl.useProgram(textureProgram);gl.uniform3fv(textureLocations.light,worldLight);gl.uniform3fv(textureLocations.horizon,skyColor);gl.uniformMatrix4fv(textureLocations.vp,false,m);let p=textureLocations.p,uv=textureLocations.uv;gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(uv);for(let s of signs){if(Math.hypot(s.x-(active?player.x:-20),s.z-(active?player.z:0))>(mobileMode?72:105))continue;gl.bindTexture(gl.TEXTURE_2D,s.t);gl.bindBuffer(gl.ARRAY_BUFFER,s.buf);gl.vertexAttribPointer(p,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);gl.drawArrays(gl.TRIANGLES,0,6)}gl.disableVertexAttribArray(p);gl.disableVertexAttribArray(uv)}
let player={x:-136,z:-386,y:0,a:0},yaw=0,cameraPitch=.30;
const cars=[], colors=['#b82f2b','#e0d6be','#3c7093','#889243','#d6a23d','#338b88'];
function makeCar(x,z,a,type,ai=true){
 let c={x,z,a,type,ai,s:0,energy:ai?rand(52,100):100,condition:100,lastHit:-100,color:pick(colors),timer:rand(3,10),stop:0,wrong:false,base:ai?(type==='Car'?rand(8,12):type==='Bike'||type==='Scooter'?rand(7.5,11):rand(5.5,8.5)):0,ignoreSignal:Math.random()<.075,route:[],wait:0,decisions:0,personality:pick(['normal','normal','impatient','shortcut','passenger']),bodyStyle:type==='Car'?pick(['sedan','hatch','utility']):null,streetRoute:type==='Tuk-tuk'?pick(addaRoutes):null,streetCallAt:0};cars.push(c);return c
}
makeCar(-141,-385,0,'Tuk-tuk',false);makeCar(-132,-385,0,'Scooter',false);makeCar(24,24,0,'Tuk-tuk',false);makeCar(19,26,0,'Car',false);makeCar(27,26,0,'Scooter',false);makeCar(128,8.6,PI/2,'Truck',false);makeCar(136,-9.7,-PI/2,'Bus',false);
const axes=['x','z'];
const laneOffset=(axis,dir,wrong)=> (axis==='z'?dir:-dir)*3.8*(wrong?-1:1);
for(let r of roads)for(let axis of axes)for(let dir of [-1,1])for(let j=0;j<2;j++){
 let wrong=Math.random()<.07,along=dir===1?-96+j*49:96-j*49;
 let pos=r+laneOffset(axis,dir,wrong),type=pick(['Tuk-tuk','Tuk-tuk','Tuk-tuk','Car','Scooter','Bike']);
 let sx=axis==='z'?pos:along,sz=axis==='z'?along:pos;if(cars.some(v=>Math.hypot(v.x-sx,v.z-sz)<5)){along+=dir*7;sx=axis==='z'?pos:along;sz=axis==='z'?along:pos}if(cars.some(v=>Math.hypot(v.x-sx,v.z-sz)<4.5))continue;let c=makeCar(sx,sz,axis==='z'?(dir===1?0:PI):(dir===1?PI/2:-PI/2),type);
 Object.assign(c,{axis,dir,road:r,wrong});
}
for(let dir of [-1,1]){let c=makeCar(dir*140, laneOffset('x',dir,false),dir===1?PI/2:-PI/2,'Truck');Object.assign(c,{axis:'x',dir,road:0,wrong:false,base:5.5})}
for(let r of ringRoads)for(let axis of axes)for(let dir of [-1,1]){let along=dir>0?-125:125,pos=r+laneOffset(axis,dir,false),c=makeCar(axis==='z'?pos:along,axis==='z'?along:pos,axis==='z'?(dir>0?0:PI):(dir>0?PI/2:-PI/2),pick(['Car','Car','Tuk-tuk','Bike']));Object.assign(c,{axis,dir,road:r,wrong:false,base:8.5})}
const patrol=makeCar(-61,-3.8,PI/2,'Car');Object.assign(patrol,{police:true,patrol:true,color:'#3b638b',axis:'x',dir:1,road:0,wrong:false,base:4.8,personality:'normal'});
const addaCars=addaRoutes.map((r,i)=>{let c=makeCar(r.bay,-11.3,0,'Tuk-tuk',true);Object.assign(c,{shuttle:true,routeInfo:r,shuttlePhase:'loading',boardAt:3+i*2.1,callAt:1+i*2,phaseAt:0,passengers:[],waiting:[],shuttleStopIndex:0,s:0,base:5.2});return c});
function waypoint(c,axis,coord,along){return axis==='z'?{x:coord,z:along}:{x:along,z:coord}}
function signalPhase(j,axis){let phase=((clock+j.offset)%24+24)%24;if(axis==='x')return phase<10?'green':phase<12?'amber':'red';return phase<12?'red':phase<22?'green':'amber'}
function trafficSignalMesh(a){for(let j of junctions){if(active&&Math.hypot(j.x-player.x,j.z-player.z)>112)continue;for(let side of [-1,1]){let x=j.x+side*8.65,z=j.z-side*8.65;box(a,x,4.4,z,.48,.97,.45,'#29302c');for(let i=0;i<3;i++){let y=4.71-i*.31,name=['red','amber','green'][i],cx=signalPhase(j,'x')===name?['#ff342b','#ffc34b','#59e65a'][i]:'#41483e',cz=signalPhase(j,'z')===name?['#ff342b','#ffc34b','#59e65a'][i]:'#41483e';box(a,x+side*.25,y,z,.045,.21,.23,cx);box(a,x,y,z-side*.25,.23,.21,.045,cz)}}}}
function signalSpeed(c){if(c.ignoreSignal||c.police&&wanted)return Infinity;let j=junctions.find(j=>{let along=c.axis==='x'?j.x:j.z,cross=c.axis==='x'?j.z:j.x;let ahead=(along-c[c.axis])*c.dir;return cross===c.road&&ahead>=9.8&&ahead<24});if(!j||signalPhase(j,c.axis)==='green')return Infinity;let d=((c.axis==='x'?j.x:j.z)-c[c.axis])*c.dir-10.7;return Math.sqrt(Math.max(0,d)*6)}
function extentLength(c){return c.type==='Truck'||c.type==='Bus'?2.46:c.type==='Car'?1.93:c.type==='Tuk-tuk'?1.3:1.0}
function trafficFollowing(c){let dx=Math.sin(c.a),dz=Math.cos(c.a),best=Infinity;for(let o of cars){if(o===c)continue;let rx=o.x-c.x,rz=o.z-c.z;if(Math.abs(rx)>18||Math.abs(rz)>18)continue;let ahead=rx*dx+rz*dz,side=Math.abs(rx*dz-rz*dx);if(ahead>0&&side<1.65){let gap=ahead-extentLength(c)-extentLength(o)-.85;best=Math.min(best,Math.sqrt(Math.max(0,gap)*6)+Math.max(0,o.s)*.30)}}return best}
function moveAllowed(c,x,z){if(!safe(x,z,.65)||sceneBlocked(x,z))return false;let block=collisionCar(c,x,z);if(!block)return true;let old=collisionCar(c,c.x,c.z);return old===block&&Math.hypot(x-block.x,z-block.z)>Math.hypot(c.x-block.x,c.z-block.z)+.001}
function recoverTraffic(c,dt){let dx=Math.sin(c.a),dz=Math.cos(c.a),step=2.2*dt,sign=c.recoverSide??(c.recoverSide=Math.random()<.5?-1:1);let options=[[-dx,-dz],[-dx*.65+dz*sign,-dz*.65-dx*sign],[dz*sign,-dx*sign],[dz*-sign,dx*sign],[dx,dz]];for(let [u,v] of options){let x=c.x+u*step,z=c.z+v*step;if(moveAllowed(c,x,z)){c.x=x;c.z=z;c.s=0;c.recoverTime=(c.recoverTime||0)+dt;if(c.recoverTime>.75){c.route=[];c.wait=0;c.recoverTime=0;c.recoverSide=null}return true}}c.recoverTime=0;return false}
function planTraffic(c){
 let axis=c.axis,dir=c.dir,road=c.road,pos=c[axis],outer=ringRoads.includes(road),edgeLimit=road===0||outer?242:102,xings=(outer?[-208,0,208]:road===0?[...roads,...ringRoads]:roads).concat([-edgeLimit,edgeLimit]).sort((a,b)=>a-b);
 if(axis==='x'&&road===0&&c.personality==='shortcut'&&Math.random()<.33)xings=xings.concat([-36,36]).sort((a,b)=>a-b);
 let next=(dir>0?xings.find(v=>v>pos+4):[...xings].reverse().find(v=>v<pos-4));
 if(next===undefined){next=dir>0?edgeLimit:-edgeLimit;}
 let lane=road+laneOffset(axis,dir,c.wrong),edge=Math.abs(next)===edgeLimit,gap=Math.abs(next)===36;
 let turn=edge?'u':gap?(Math.random()<.30?'u':'straight'):(outer&&ringRoads.includes(next)?Math.random()<.8?'turn':'straight':Math.random()<.24?'turn':'straight');
 let points=[waypoint(c,axis,lane,next-dir*3)];
 if(turn==='u'){
  let newWrong=edge?false:Math.random()<.12,newDir=-dir,newLane=road+laneOffset(axis,newDir,newWrong);
  points.push(waypoint(c,axis,lane,next),waypoint(c,axis,newLane,next),waypoint(c,axis,newLane,next+newDir*5));
  c.next={axis,road,dir:newDir,wrong:newWrong};c.motion=gap?'divider shortcut':'U-turn';
 }else if(turn==='turn'){
  let newAxis=axis==='x'?'z':'x',newDir=Math.random()<.5?1:-1,newWrong=Math.random()<(c.personality==='impatient'?.13:.035),newLane=next+laneOffset(newAxis,newDir,newWrong);
  points.push(waypoint(c,axis,lane,next),waypoint(c,newAxis,newLane,road+newDir*7));
  c.next={axis:newAxis,road:next,dir:newDir,wrong:newWrong};c.motion='sudden turn';
 }else{
  points.push(waypoint(c,axis,lane,next+dir*5));c.next={axis,road,dir,wrong:c.wrong};c.motion=c.wrong?'wrong side':'cruise'
 }
 c.route=points;c.decisions++;
}
const people=[],cashDrops=[];
for(let i=0;i<24;i++){let z=pick([-11,11,61,83]),x=rand(-65,66);if(!safe(x,z))continue;people.push({x,z,a:Math.random()<.5?PI/2:-PI/2,shirt:pick(['#e5c273','#527c9d','#b85b65','#73a38a','#d4d1bd']),speed:rand(.5,1.25),phase:rand(0,6),pause:0})}
for(let st of stalls){let front=st.z>0?-1:1;people.push({x:st.x,z:st.z-front*1.55,a:front>0?0:PI,shirt:'#dfc7a3',speed:0,phase:0,pause:0,vendor:true,vendorKind:st.kind});if(Math.random()<.7)people.push({x:st.x+rand(-.8,.8),z:st.z+front*1.75,a:front>0?PI:0,shirt:pick(['#427c8a','#936a9e','#d3b367']),speed:0,phase:0,pause:0,customer:true})}
for(let [x,z] of [[12,124],[29,122],[40,137],[60,138],[126,11],[135,12],[144,10]])people.push({x,z,a:PI/2,shirt:pick(['#f4dcc2','#728c9a','#ad8659']),speed:rand(.4,.8),phase:rand(0,6),pause:0});
// Crossings with pedestrians that wait, cross, and turn around.
for(let x of [-36,36])for(let side of [-1,1]){
 people.push({x,z:side*10.5,a:side>0?PI:0,shirt:pick(['#86a7a0','#bd947d','#e1c89e']),speed:.9,phase:rand(0,6),crossing:true,crossDir:-side,reckless:Math.random()<.35,pause:rand(1,6)})
}
people.push({x:20,z:21,a:PI/2,shirt:'#c6a67b',speed:0,phase:0,role:'Uncle'});
people.push({x:24,z:31,a:PI,shirt:'#7e9ab0',speed:0,phase:0,role:'Student'});people.push({x:133,z:13.9,a:PI,shirt:'#cdbf9c',speed:0,phase:0,role:'Dukandaar',vendor:true,vendorKind:6});
people.push({x:-24,z:22.6,a:0,shirt:'#b6a079',speed:0,phase:0,role:'Police wala',officer:true});
people.push({x:45,z:-11.5,a:PI,shirt:'#b6a079',speed:0,phase:0,role:'Police wala',officer:true});
const passengerShirts=['#9a7658','#e1d0a5','#758aab','#b77b79','#658b6d'];
function newPassenger(c,i){let side=i%2?1:-1,p={x:c.routeInfo.bay+side*(1.65+Math.random()),z:-13.2+rand(-.45,.45),a:0,shirt:pick(passengerShirts),speed:1.1,phase:rand(0,6),pause:0,role:'Sawari',transport:true,passengerState:'waiting',service:c,lastTalk:-100};people.push(p);c.waiting.push(p);return p}
for(let c of addaCars)for(let i=0;i<3;i++)newPassenger(c,i)
for(let r of ringRoads)for(let d of [-1,1])for(let q of [-120,48,150]){let x=r+d*10.5;if(safe(x,q,.3))people.push({x,z:q,a:0,shirt:pick(['#b89c79','#5e788b','#7a906d']),speed:.65,phase:rand(0,6),pause:0,role:'Office worker',outerWalk:true})}
for(let id of senthalCarStarts){let n=senthalNodes[id],c=makeCar(n.x,n.z,0,pick(['Car','Tuk-tuk','Scooter','Bike']));Object.assign(c,{town:true,base:c.type==='Tuk-tuk'?5.4:7,wait:0,townRoute:[]})}
for(let n of senthalNodes){for(let side of [-1,1]){let x=n.x+side*4,z=n.z+side*4;townPerson(x,z,n.i%4===0?'Local':'Student',{speed:.45,outerWalk:true})}}
for(let sh of senthalShops){townPerson(sh.x,sh.z,'Dukandaar',{vendor:true,vendorKind:sh.kind});townPerson(sh.x+1.1,sh.z+.7,'Customer',{customer:true})}
for(let [i,n] of [senthalNodes[1],senthalNodes[8],senthalNodes[22]].entries())for(let j=0;j<4;j++)townPerson(n.x+5+j*.85,n.z+4,['Rajmistri','Plumber','Painter','Electrician'][j],{worker:true,workerKind:j});
for(let i=0;i<10;i++)townPerson(158+i%5*4,-371-Math.floor(i/5)*2,'Mela visitor',{speed:.35,outerWalk:true});
townPerson(18,-380,'Police wala',{officer:true});
const townTaxis=[];
for(let [i,id] of [12,3,29].entries()){let n=senthalNodes[id],x=n.x+2.4,z=n.z+2.4,c=makeCar(x,z,0,'Tuk-tuk');Object.assign(c,{town:true,townTaxi:true,taxiOrigin:id,taxiDrop:[22,12,7][i],taxiPhase:'loading',taxiNext:4+i*3,townRoute:[],base:5.4,wait:0,passengers:[],taxiWaiting:[],fareCollected:0});townTaxis.push(c);for(let j=0;j<3;j++){let p=townPerson(x+2+j*.6,z+1.8,'Sawari',{transport:true,passengerState:'townWait',speed:0,service:c});if(p)c.taxiWaiting.push(p)}}
// Foot patrols use short safe sidewalk waypoints, independent of traffic routing.
function patrolRoute(x,z){let base=null;for(let rad of [0,1.5,3,5,7]){for(let i=0;i<8;i++){let t=i*PI/4,xx=x+Math.cos(t)*rad,zz=z+Math.sin(t)*rad;if(safe(xx,zz,.45)&&atmRoadDistance(xx,zz)>-.2){base={x:xx,z:zz};break}}if(base)break}if(!base)return null;let ends=[];for(let i=0;i<12;i++){let t=i*PI/6;for(let length of [10,7,4,2]){let xx=base.x+Math.cos(t)*length,zz=base.z+Math.sin(t)*length;let good=true;for(let j=1;j<=8;j++){let a=base.x+(xx-base.x)*j/8,b=base.z+(zz-base.z)*j/8;if(!safe(a,b,.38)||atmRoadDistance(a,b)<-.25){good=false;break}}if(good){ends.push({x:xx,z:zz,l:length});break}}}ends.sort((a,b)=>b.l-a.l);if(!ends.length)return null;let first=ends[0],other=ends.find(e=>Math.hypot(e.x-first.x,e.z-first.z)>5);return other?[base,first,base,other]:[base,first]}
function assignFootPatrol(p,x=p.x,z=p.z){let route=patrolRoute(x,z);if(!route)return false;Object.assign(p,{x:route[0].x,z:route[0].z,a:Math.atan2(route[1].x-route[0].x,route[1].z-route[0].z),shirt:'#ae956b',pants:'#9b845d',speed:.94,phase:rand(0,6),pause:0,officer:true,role:'Police wala',patrol:route,patrolIndex:1,footCaught:0,footChasing:false});return true}
for(let p of people.filter(p=>p.officer))assignFootPatrol(p);
for(let id of ['showroom','station','chowki','mela','east','west','bazaar']){let t=atms.find(a=>a.id===id);if(!t)continue;let x=t.x+t.ax*2.7,z=t.z+t.az*2.7;if(people.some(p=>p.officer&&Math.hypot(p.x-x,p.z-z)<14))continue;let p={x,z};if(assignFootPatrol(p))people.push(p)}
const roles=['Uncle','Student','Office worker','Local','Driver'];
for(let p of people){p.role=p.role||(p.vendor?'Dukandaar':p.customer?'Customer':pick(roles));p.lastTalk=-100;p.voicePitch=rand(.85,1.18);p.voiceRate=rand(.9,1.1)}
const humanCache=new Map(),carCache=new Map();
function human(a,x,z,angle,shirt,walk=0,y=0,pants='#34454b',fall=0,flat=false,strike=0,officer=false){
 walk=Math.round(walk*3)/3;let cacheKey=[shirt,pants,walk,quality>=.9,strike,officer].join('|'),mesh=humanCache.get(cacheKey),co=Math.cos(angle),si=Math.sin(angle),tilt=fall*PI/2,ct=Math.cos(tilt),st=Math.sin(tilt);
 if(!mesh){mesh=[];function part(dx,dy,dz,w,h,d,c){box(mesh,dx,dy,dz,w,h,d,c)}
 function limb(dx,dy,dz,w,h,d,c,swing){let tmp=[];box(tmp,0,-h/2,0,w,h,d,c);let cs=Math.cos(swing),sn=Math.sin(swing);for(let i=0;i<tmp.length;i+=6){let yy=tmp[i+1],zz=tmp[i+2];mesh.push(tmp[i]+dx,dy+yy*cs-zz*sn,dz+yy*sn+zz*cs,tmp[i+3],tmp[i+4],tmp[i+5])}}
 if(quality>=.9){orb(mesh,0,1.06,0,.225,.29,.14,shirt);part(0,.84,0,.32,.16,.24,shirt);part(0,1.15,.144,.025,.14,.016,'#d0c5a6');part(0,.785,0,.35,.045,.26,'#51473d')}else part(0,1.01,0,.44,.58,.29,shirt);part(0,.73,0,.43,.10,.27,pants);part(0,1.34,0,.18,.12,.18,'#b98460');
 orb(mesh,0,1.50,0,.155,.20,.16,'#c99570',true);orb(mesh,0,1.60,-.02,.158,.105,.163,'#292c29');part(-.052,1.52,.144,.024,.018,.02,'#322b28');part(.052,1.52,.144,.024,.018,.02,'#322b28');part(0,1.45,.151,.056,.015,.018,'#875843');if(quality>=.9){orb(mesh,0,1.49,.150,.024,.038,.029,'#c38f6b');for(let side of [-1,1]){orb(mesh,side*.151,1.50,0,.025,.044,.030,'#be8666');part(side*.053,1.545,.144,.047,.012,.02,'#514037')}}
 for(let side of [-1,1]){let sw=walk*side*.46;limb(side*.125,.73,0,.17,.43,.19,pants,sw);limb(side*.125,.31,Math.sin(sw)*-.25,.16,.26,.18,pants,sw*.5);part(side*.125,.07,Math.sin(sw)*-.20+.04,.19,.14,.29,'#29312d');let arm=strike&&side===1?-1.38:-sw;limb(side*.29,1.22,0,.14,.32,.17,shirt,arm);limb(side*.29,strike&&side===1?1.15:.91,strike&&side===1?.31:Math.sin(sw)*.12,.115,.28,.13,'#c99570',strike&&side===1?-1.38:-sw*.8)}
 if(quality>=.9){let sc=rgb(shirt),dark=sc.map(v=>v*.68),seam=sc.map(v=>Math.min(1,v*1.13));part(-.105,1.09,.135,.105,.095,.016,dark);part(-.105,1.135,.147,.105,.014,.014,seam);for(let i=0;i<2;i++){part((i?1:-1)*.094,.91+i*.075,.131,.12,.018,.018,dark);part((i?1:-1)*.08,.91+i*.075,-.132,.14,.012,.014,dark)}part(0,.78,.145,.075,.045,.016,'#8b8171')}if(officer){part(0,1.683,0,.33,.11,.30,'#9a835e');part(0,1.644,.122,.32,.038,.19,'#514b3b');part(0,1.706,.147,.045,.045,.026,'#e3c97c');part(0,.783,0,.39,.065,.30,'#40362d');part(0,.783,.163,.085,.055,.019,'#a89a75');part(.117,1.13,.143,.061,.045,.021,'#d5cbaa');part(-.175,1.29,0,.088,.035,.15,'#6b5843');part(.175,1.29,0,.088,.035,.15,'#6b5843')}if(humanCache.size>220)humanCache.clear();humanCache.set(cacheKey,mesh)}
 for(let i=0;i<mesh.length;i+=6){let xx=mesh[i],yy=mesh[i+1],zz=mesh[i+2],ry=yy*ct-zz*st,rz=yy*st+zz*ct;let height=flat?ry*.33:ry;a.push(x+xx*co+rz*si,y+height+(fall>.5?.18:0),z-xx*si+rz*co,mesh[i+3],mesh[i+4],mesh[i+5])}
}
function profilePrism(a,sections,color){let c=rgb(color);for(let i=0;i<sections.length-1;i++){let [z,b,t,w]=sections[i],[z2,b2,t2,w2]=sections[i+1],p=[[-w,b,z],[w,b,z],[w,t,z],[-w,t,z]],q=[[-w2,b2,z2],[w2,b2,z2],[w2,t2,z2],[-w2,t2,z2]];for(let j=0;j<4;j++){let k=(j+1)%4,shade=[.62,.87,1.1,.77][j];triangle(a,p[j],q[j],q[k],c,shade);triangle(a,p[j],q[k],p[k],c,shade)}if(i===0){triangle(a,p[0],p[1],p[2],c,.8);triangle(a,p[0],p[2],p[3],c,.8)}if(i===sections.length-2){triangle(a,q[0],q[2],q[1],c,.94);triangle(a,q[0],q[3],q[2],c,.94)}}}
function beveledBody(a,sections,color){let c=rgb(color);let ring=([z,b,t,w])=>[[-w*.78,b,z],[w*.78,b,z],[w,b+.20*(t-b),z],[w,t-.22*(t-b),z],[w*.78,t,z],[-w*.78,t,z],[-w,t-.22*(t-b),z],[-w,b+.20*(t-b),z]];for(let i=0;i<sections.length-1;i++){let p=ring(sections[i]),q=ring(sections[i+1]);for(let j=0;j<8;j++){let k=(j+1)%8,sh=[.64,.76,.90,1.04,1.10,1.03,.89,.76][j];triangle(a,p[j],q[j],q[k],c,sh);triangle(a,p[j],q[k],p[k],c,sh)}for(let j=1;j<7;j++){if(i===0)triangle(a,p[0],p[j],p[j+1],c,.82);if(i===sections.length-2)triangle(a,q[0],q[j+1],q[j],c,.88)}}}
function rawCarMesh(a,c){let tuk=c.type==='Tuk-tuk',sn=Math.sin(c.a),cs=Math.cos(c.a);const p=(dx,y,dz,w,h,d,col)=>box(a,c.x+dx*cs+dz*sn,y,c.z-dx*sn+dz*cs,w,h,d,col,c.a);const tire=(dx,y,dz,r,w)=>wheel(a,c.x+dx*cs+dz*sn,y,c.z-dx*sn+dz*cs,r,w,c.a);if(c.type==='Truck'||c.type==='Bus'){let bus=c.type==='Bus';p(0,.68,0,2.15,.5,4.9,'#56554e');p(0,bus?1.62:1.45,bus?0:-.7,2.15,bus?2.1:1.7,bus?4.8:3.3,c.color);if(bus){for(let z=-1.65;z<1.9;z+=.9){p(-1.09,2,z,.06,.68,.65,'#58737d');p(1.09,2,z,.06,.68,.65,'#58737d')}}else{p(0,1.55,1.65,2.12,1.75,1.5,'#b57c3d');p(0,2,2.42,1.65,.7,.06,'#617e83')}for(let x of [-1.03,1.03])for(let z of [-1.55,1.55])tire(x,.43,z,.43,.32);p(0,1.04,2.5,1.7,.17,.07,'#f6e2b3');p(0,.76,2.51,.57,.18,.08,'#e6e3ca');p(0,.57,-2.51,1.9,.15,.07,'#2f393c');for(let x of [-.82,.82]){p(x,.87,-2.53,.3,.18,.06,'#db4c45');p(x,1.55,2.47,.06,.55,.04,'#364246')}if(bus){p(0,2.01,2.43,1.85,.73,.07,'#52737c');p(0,2.04,2.48,.08,.69,.025,'#344044');p(1.09,1.29,1.48,.04,.9,.7,'#536e73');p(0,2.6,2.44,1.9,.21,.09,'#dbc78b')}return}if(c.type==='Scooter'||c.type==='Bike'){let bike=c.type==='Bike';for(let z of [-.8,.8]){tire(0,.34,z,.34,.23)}if(bike){orb(a,0,.86,.15,.25,.23,.47,c.color);p(0,.52,0,.30,.30,.95,'#485353')}else{orb(a,0,.67,-.25,.36,.27,.66,c.color);orb(a,0,.81,.52,.27,.37,.29,c.color);p(0,.44,0,.46,.13,.83,'#404b4b')}p(0,.93,-.3,.55,.16,.74,'#313633');p(0,1.04,.57,.18,.68,.2,c.color);p(0,1.42,.6,.76,.09,.12,'#263633');p(0,1.04,.76,.36,.23,.11,'#fff2d3');p(0,.65,-1.0,.31,.14,.06,'#cd4f45');if(c.ai||c.driven){p(0,1.27,-.2,.46,.65,.32,'#647e91');p(0,1.76,-.14,.32,.32,.31,'#c2916c');p(0,1.92,-.14,.34,.16,.33,'#394548');for(let x of [-.25,.25])p(x,.82,-.1,.17,.5,.36,'#37464a')}return}if(tuk){p(0,.48,0,1.58,.45,2.55,'#337e5d');p(0,.92,-.62,1.5,.65,1.15,c.color);p(0,1.25,-.84,1.32,.17,.38,'#394945');p(0,1.06,-.28,1.28,.13,.66,'#a17245');p(0,.63,-1.31,.76,.18,.035,'#dfe4c9');for(let side of [-1,1])p(side*.78,1.09,-.6,.1,.12,1.15,'#f1c84e');beveledBody(a,[[-1.50,1.97,2.10,.73],[-1.38,1.96,2.20,.84],[.70,1.96,2.20,.84],[1.00,1.97,2.07,.71]],'#dfb743');p(0,2.11,-.23,1.22,.045,2.03,'#e7cb68');p(0,1.96,-1.54,1.40,.075,.06,'#705e35');p(0,.49,-1.28,1.45,.12,.12,'#333c35');for(let x of [-.7,.7]){p(x,1.54,-.95,.12,.9,.12,'#313f3a');p(x,1.54,.65,.12,.9,.12,'#313f3a')}beveledBody(a,[[.68,1.13,1.90,.66],[.79,1.13,1.9,.67]],'#7a9da2');p(0,1.48,.842,.035,.69,.04,'#4b5b58');p(.25,1.29,.852,.42,.035,.026,'#435551',.2);beveledBody(a,[[.76,.50,.89,.35],[1.04,.48,.96,.44],[1.34,.47,.84,.38],[1.48,.51,.70,.25]],'#337e5d');p(0,.66,1.34,.57,.12,.15,'#364840');tire(0,.31,1.09,.31,.27);for(let side of [-1,1]){p(side*.78,.48,-.80,.16,.10,.72,'#2a3833');p(side*.77,1.20,-.78,.06,.18,.94,'#c8ae63');p(side*.73,1.57,.84,.06,.49,.06,'#2b3832');p(side*.52,.66,-1.30,.25,.14,.065,'#bf4038');p(side*.54,1.55,.89,.23,.12,.18,'#3d4942')}for(let x of [-.72,.72])tire(x,.30,-.8,.30,.26);p(0,.88,1.43,.25,.18,.08,'#fff1ce');p(0,1.08,.18,.32,.55,.3,'#bd8962');if(c.ai||c.driven){p(0,1.29,.35,.38,.49,.29,'#6e7277');orb(a,0,1.68,.34,.14,.17,.14,'#c38d67')}}else{
 let utility=c.bodyStyle==='utility'&&!c.police,hatch=c.bodyStyle==='hatch'&&!c.police,roof=utility?1.86:hatch?1.65:1.49,bodyTop=utility?1.12:.95,paint=c.color,tyreR=utility?.37:.34,tyreY=tyreR;
 // Profile rings have raised lower edges at the wheel wells, not solid slabs across the wheels.
 const rings=[[-1.97,.44,.78,.78],[-1.78,.36,.89,.91],[-1.58,.43,bodyTop,.95],[-1.43,.59,bodyTop,.98],[-1.19,.71,bodyTop,.99],[-.97,.59,bodyTop,.98],[-.76,.33,bodyTop,.94],[.75,.33,bodyTop,.94],[.94,.59,bodyTop,.97],[1.17,.71,bodyTop,.98],[1.41,.59,bodyTop-.02,.97],[1.60,.43,bodyTop-.07,.94],[1.80,.36,.79,.91],[1.97,.44,.72,.76]];
 beveledBody(a,rings,paint);p(0,.40,0,1.35,.27,3.46,'#303637');
 let rear=hatch||utility?-1.56:-1.24,backRoof=hatch||utility?-1.20:-.63,frontRoof=utility?.48:.31;
 beveledBody(a,[[rear,bodyTop-.025,bodyTop+.12,.80],[backRoof,bodyTop-.02,roof,.75],[frontRoof,bodyTop-.02,roof,.71],[1.02,bodyTop-.02,bodyTop+.08,.77]],'#41606b');
 beveledBody(a,[[backRoof-.045,roof-.055,roof+.015,.70],[backRoof+.12,roof-.035,roof+.065,.70],[frontRoof-.07,roof-.045,roof+.055,.67],[frontRoof+.055,roof-.07,roof,.65]],paint);
 for(let side of [-1,1]){
  const mid=roof-(roof-bodyTop)*.51;p(side*.76,mid,-.16,.055,roof-bodyTop-.10,.13,'#242e34');p(side*.87,bodyTop-.12,-.42,.036,.045,.25,'#c0c6c5');p(side*.87,bodyTop-.12,.38,.036,.045,.20,'#c0c6c5');
  p(side*.80,bodyTop+.20,.61,.14,.07,.13,'#2d3639');p(side*.96,bodyTop+.22,.63,.20,.13,.19,paint);
  p(side*.91,.50,0,.035,.11,1.45,utility?'#353b3c':paint);p(side*.90,bodyTop-.19,0,.025,.023,1.56,'#4c5355');
  for(let z of [-1.18,1.17]){tire(side*.89,tyreY,z,tyreR,.28);if(utility)p(side*.96,.74,z,.09,.10,.65,'#323a3b')}
  p(side*.61,.73,1.93,.41,.17,.052,'#f3e9ce');p(side*.62,.74,-1.95,.38,.16,.052,'#ae2f29');p(side*.68,.70,-1.982,.19,.055,.026,'#edb49c');
  p(side*.72,.49,1.97,.22,.09,.05,'#e2e0c8');p(side*.66,.40,-1.988,.20,.07,.055,'#a9acaa');
 }
 p(0,.47,1.95,1.52,.15,.13,'#31393a');p(0,.47,-1.95,1.55,.16,.13,'#303637');p(0,.73,1.976,.77,.16,.045,'#252d31');for(let j=-3;j<=3;j++)p(j*.10,.73,2.015,.025,.13,.021,'#919b9a');
 p(0,.54,2.03,.42,.13,.024,'#dfe3d7');p(0,.61,-2.02,.43,.14,.027,'#e9e7d7');p(0,bodyTop-.04,-1.89,.35,.05,.009,'#c4c6c0');
 if(utility){for(let side of [-1,1]){p(side*.56,roof+.105,-.27,.07,.08,1.45,'#34393b');p(side*.56,roof+.055,.28,.075,.07,.12,'#555c5b')}}
 if(c.police){p(0,roof+.20,-.25,.95,.12,.27,'#343b42');p(-.25,roof+.30,-.25,.42,.14,.3,Math.sin(clock*13)>0?'#fa5252':'#6e2323');p(.25,roof+.30,-.25,.42,.14,.3,Math.sin(clock*13)>0?'#263b8d':'#589dff');p(-.94,.77,-.15,.035,.23,1.07,'#f2e8cc');p(.94,.77,-.15,.035,.23,1.07,'#f2e8cc')}
}}
function headlightGlow(a,c){if(daylight>.47||quality<1||c.tip||Math.hypot(c.x-player.x,c.z-player.z)>31)return;let co=Math.cos(c.a),si=Math.sin(c.a),length=c.type==='Bus'||c.type==='Truck'?2.5:c.type==='Car'?1.97:c.type==='Tuk-tuk'?1.45:1.0;let centerZ=length+2.1,fade=(.47-daylight)*2.5,origin=[c.x+si*centerZ,.084,c.z+co*centerZ];let col=[.19*fade,.15*fade,.085*fade],outer=[0,0,0];for(let i=0;i<12;i++){let t=i*PI/6,u=(i+1)*PI/6;let point=q=>{let dx=Math.cos(q)*1.13,dz=Math.sin(q)*2.65;return [origin[0]+dx*co+dz*si,.084,origin[2]-dx*si+dz*co]};a.push(...origin,...col,...point(t),...outer,...point(u),...outer)}}
function vehicleLamps(a,c){if(daylight>.57||c.tip||Math.hypot(c.x-player.x,c.z-player.z)>42)return;let co=Math.cos(c.a),si=Math.sin(c.a);function p(x,y,z,w,h,color){box(a,c.x+x*co+z*si,y,c.z-x*si+z*co,w,h,.04,color,c.a)}
 if(c.type==='Car'){for(let x of [-.61,.61]){p(x,.73,1.977,.27,.105,'#fff2ba');p(x,.74,-2.00,.25,.105,'#ff3e25')}}
 else if(c.type==='Tuk-tuk'){p(0,.88,1.49,.18,.12,'#fff3b6');for(let x of [-.52,.52])p(x,.66,-1.35,.15,.09,'#ff402a')}
 else if(c.type==='Bus'||c.type==='Truck'){for(let x of [-.76,.76]){p(x,1.04,2.555,.22,.13,'#fff4c5');p(x,.87,-2.58,.20,.12,'#ff4229')}}
 else{p(0,1.04,.83,.25,.13,'#fff2b3');p(0,.65,-1.04,.20,.10,'#ff4529')}
}
function indicatorMesh(a,c){if(!c.ai||c.indicatorUntil<clock||!c.turnIndicator||Math.floor(clock*3)%2===0)return;let w=c.type==='Car'?.82:c.type==='Tuk-tuk'?.65:.25,z=c.type==='Car'?1.92:c.type==='Tuk-tuk'?1.32:.94,x=w*Math.sign(c.turnIndicator),co=Math.cos(c.a),si=Math.sin(c.a);for(let t of [-z,z])box(a,c.x+x*co+t*si,.69,c.z-x*si+t*co,.17,.11,.09,'#ffae32',c.a)}
// Small material/contour accents share the existing cached meshes and collision dimensions.
function vehicleTrim(a,c){if(quality<1)return;const p=(x,y,z,w,h,d,col)=>box(a,x,y,z,w,h,d,col);const side=[-1,1];
 if(c.type==='Car'){let top=c.bodyStyle==='utility'?1.12:.95;for(let x of [-1,1]){p(x*.69,top-.013,1.23,.018,.018,.72,'#343d41');p(x*.49,.53,2.021,.21,.05,.018,'#9aa3a4');p(x*.55,.78,-1.985,.15,.023,.012,'#f4c08c')}p(0,.49,1.99,1.03,.04,.025,'#697274');for(let x of side){p(x*.963,top-.07,-.4,.018,.018,.8,'#c5b8a1');p(x*.951,.54,.05,.025,.07,1.37,'#373739');p(x*.94,top-.11,-.03,.018,.20,.025,'#424745');p(x*.64,.73,1.963,.28,.07,.025,'#e6d7b2');p(x*.62,.75,-1.989,.27,.038,.024,'#eb8770')}}
 else if(c.type==='Tuk-tuk'){for(let x of side){p(x*.76,.76,-.68,.05,.065,1.02,'#b6a15c');p(x*.73,1.90,-.31,.06,.055,1.12,'#48433a');p(x*.73,.63,-1.31,.08,.13,.04,'#d38f39')}p(0,.79,1.40,.37,.07,.035,'#343b35');p(0,1.99,.89,1.30,.035,.055,'#d0c394')}
 else if(c.type==='Bus'||c.type==='Truck'){for(let x of side){p(x*1.09,.87,0,.035,.105,4.45,'#363c39');p(x*1.09,1.17,0,.026,.035,3.6,'#c6a269');p(x*1.08,1.75,2.05,.115,.065,.16,'#343b3a');p(x*1.16,1.90,2.09,.10,.22,.14,'#77878a')}if(c.type==='Bus')for(let z=-1.65;z<1.9;z+=.9)for(let x of side)p(x*1.125,2,z,.025,.63,.035,'#354447')}
 else{p(0,.92,.69,.21,.035,.17,'#b7bab1');for(let x of side){p(x*.39,1.43,.62,.13,.085,.10,'#303637');p(x*.25,.49,-.20,.08,.075,.38,'#92928a')}if(c.type==='Bike')p(.22,.39,-.42,.10,.1,.72,'#9c9c91')}
}
function carMesh(a,c){let driven=c===ride,key=[c.type,c.bodyStyle,c.color,Boolean(c.police),c.police?Math.sin(clock*13)>0:false,Boolean((c.ai||driven)&&!c.tip),quality>=.9].join('|'),mesh=carCache.get(key);if(!mesh){mesh=[];rawCarMesh(mesh,{...c,x:0,z:0,a:0,ai:c.ai&&!c.tip,driven:driven&&!c.tip});vehicleTrim(mesh,c);if(carCache.size>130)carCache.clear();carCache.set(key,mesh)}let co=Math.cos(c.a),si=Math.sin(c.a);for(let i=0;i<mesh.length;i+=6){let x=mesh[i],y=mesh[i+1],z=mesh[i+2];if(c.tip){let roll=c.tip.roll||0,cs=Math.cos(roll),sn=Math.sin(roll),rx=x*cs-y*sn,ry=x*sn+y*cs;x=rx;y=ry+.48*Math.abs(sn)}let r=mesh[i+3],g=mesh[i+4],b=mesh[i+5],sat=Math.max(r,g,b)-Math.min(r,g,b),j=i-i%18,avgY=(mesh[j+1]+mesh[j+7]+mesh[j+13])/3,matId=r<.23&&g<.24&&b<.25?13:b>r+.045&&g>r+.025&&avgY>(c.type==='Car'?(c.bodyStyle==='utility'?1.13:.96):1.13)&&avgY<2.65?11:sat<.085&&r>.43?12:10;a.push(c.x+x*co+z*si,y,c.z-x*si+z*co,r+2*(matId+1),g,b)}}
const lines=['भैया, इंडिकेटर दिया था... मन में!','अरे भाई, सड़क तुम्हारे नाम है क्या?','स्टेशन! स्टेशन! एक सवारी और, बस!','हॉर्न में ही जान अटकी है क्या?','गाड़ी चलाना यूट्यूब से सीखा है क्या?','अरे रुक! घर की चाबी गाड़ी में है!','भैया, मेरी छत्तीस ईएमआई बाकी हैं!','ब्रेक आपकी गाड़ी में भी तो हैं!','चाय पी लो भैया, उधार बंद है!','इस जाम में तो मेरी दाढ़ी बढ़ जाएगी!','गाड़ी इलेक्ट्रिक है, ट्रैफिक रूल वायरलेस नहीं हैं!','जगह है भैया, थोड़ा एडजस्ट कर लो!','समोसे गरम हैं, ट्रैफिक ठंडा है!'];
const talkBank={
 'Uncle':['बेटा, पढ़ाई कर लो। गाड़ियां तो बाद में भी भगती रहेंगी!','तुम्हारे पापा को जानता हूं, बहुत शरीफ आदमी हैं।','पहले यहां सड़क खाली रहती थी, अब सिर्फ बहाने खाली हैं!','आजकल लोग हेलमेट जेब में रखते हैं क्या?','मोबाइल रख दो, आगे खंभा है!','अरे बेटा, चाचा को नमस्ते करके जाओ!'],
 'Student':['भाई, असाइनमेंट की डेडलाइन है और मैं जाम में फंसा हूं!','क्लास ऑनलाइन होती तो अभी तक अटेंडेंस लग गई होती।','भाई, नोट्स मिलेंगे? गाड़ी नहीं चाहिए!','मेरा रिजल्ट और इस शहर का ट्रैफिक, दोनों अनप्रेडिक्टेबल हैं!','भाई, पेट्रोल के पैसे नहीं हैं, पैदल ही सही!','कल से पक्का पढ़ूंगा... आज बस एक राउंड!'],
 'Office worker':['बॉस को बोल दिया जाम है, अब जाम सच में लग गया!','ऑफिस की मीटिंग से ज्यादा लंबा ये सिग्नल है।','भैया, मेरा लंच ब्रेक इसी सड़क पर खत्म हो जाएगा!','ईएमआई समय पर जाती है, मैं समय पर नहीं पहुंचता।','आज फिर लेट, कल फिर जल्दी निकलने का वादा!','ट्रैफिक देखकर वर्क फ्रॉम होम याद आता है।'],
 'Local':['भाई, ये रास्ता छोटा है, लेकिन जाम बड़ा है!','गूगल मैप भी यहां आकर बोलता है खुद देख लो।','साइड दे दो भाई, घर में सब्जी ठंडी हो रही है!','यहां सिग्नल से ज्यादा इशारे चलते हैं!','भैया, सड़क पर इतना ज्ञान मत बांटो, थोड़ा रास्ता भी दो!','कल भी यहीं जाम था, लगता है स्थायी सदस्य है।','किसी को जल्दी है, लेकिन किसी को रास्ता नहीं देना!'],
 'Driver':['इंडिकेटर बिल्कुल ठीक है, बस मेरी आदत खराब है!','भैया, एक सवारी और! फिर सीधे चलेंगे।','गाड़ी मेरी, ईएमआई बैंक की, टेंशन सबकी!','बिना हॉर्न के गाड़ी चलाऊं तो लोग मुझे पार्क समझते हैं!','बोलो कहां जाना है, जल्दी नहीं है तो बैठो!','साहब, बैटरी चार्ज है, लेकिन किस्मत डिस्चार्ज है!'],
 'Dukandaar':['चाय पी लो भैया, जाम खुलते खुलते दूसरी भी हो जाएगी!','पैसे बाद में नहीं, यूपीआई अभी!','भैया, रेट वही है, सामान थोड़ा कम नहीं है!','समोसा गरम है, बहस बाद में करना।','देखिए भैया, दुकानदार हूं, बैंक नहीं!','ले लो भैया, फोटो खींचने से पेट नहीं भरता!'],
 'Customer':['मैंने दो समोसे मांगे थे, सलाह मुफ्त में मिल गई।','भैया, गोलगप्पे में पानी ज्यादा डालना!','बस एक चीज लेने आया था, आधा बाजार खरीद लिया!','यहां खरीदारी पांच मिनट की, पार्किंग आधे घंटे की।','चाय में चीनी कम, बातें ज्यादा!','दुकानदार ने कहा पांच मिनट, मैं कल से खड़ा हूं।']
};
const banter=[
 ['आज जाम क्यों लगा है?','क्योंकि सबको लग रहा है कि सिर्फ उन्हीं को जल्दी है!'],
 ['भैया, रास्ता किधर है?','जहां गाड़ी नहीं खड़ी है, बस वही रास्ता है!'],
 ['एक कप चाय देना।','पहले पिछली वाली का हिसाब दे दो भैया!'],
 ['आज बहुत भीड़ है!','कल कम थी, इसलिए आज सब एक साथ आ गए।'],
 ['तुम गाड़ी कहां पार्क करोगे?','जहां जगह मिल जाए, वहीं हमारा पार्किंग स्टैंड!'],
 ['भाई, मौसम अच्छा है।','हां, बस सड़क पर मौसम से ज्यादा हॉर्न हैं!']
];
const hitArguments=[
 ['अबे ओये! अंधा है क्या, देख के चला!','अरे भैया, सामने अचानक आ गए आप!','अचानक? मैं सुबह से यहीं खड़ा हूं!'],
 ['अरी मैया, मार डाला रे! मेरी कमर!','भैया माफ करना, ब्रेक थोड़ा लेट लगा।','ब्रेक लेट लगा या अक्ल लेट आई?'],
 ['अरे भाई! गाड़ी चला रहे हो या पतंग उड़ा रहे हो?','अरे भाई, गलती हो गई, उठो तो सही!','पहले मेरी चप्पल ढूंढ, फिर माफी मांगना!'],
 ['अबे आंखें खोल के चलाया कर!','भाई, हॉर्न दिया था मैंने!','हॉर्न सुना था, बुलडोजर नहीं बुलाया था!'],
 ['अरे मेरे घुटने! तूने सड़क को रेस ट्रैक बना दिया?','अरे चाचा, इतना गुस्सा क्यों कर रहे हो?','गुस्सा नहीं करूं तो तेरी आरती उतारूं?'],
 ['ये क्या था बे! ऊपर से गाड़ी चढ़ा दी!','भाई, धीरे से लगी है, ठीक हो?','धीरे से? मेरी पूरी जिंदगी घूम गई!'],
 ['ओ भैया! मेरी चप्पल उधर, मैं इधर!','रुको भाई, मैं उठा देता हूं।','चप्पल उठा, ज्ञान मत दे!'],
 ['अरे बाप रे! मेरे ऊपर ही पार्किंग मिली?','अरे गलती से हो गया, साइड हो जाओ।','पहले गाड़ी हटा, फिर मैं साइड होऊं!'],
 ['अंधा है क्या? कम से कम ब्रेक तो मार!','ब्रेक मारा था भाई, फिसल गई!','तेरी गाड़ी फिसली या दिमाग?'],
 ['अबे ओये, रुक! भाग कहां रहा है?','अरे भाई, रुक गया हूं, आराम से बोलो।','आराम से? मेरी कमर का आराम चला गया!'],
 ['अरे भाई साहब, मेरा इंटरव्यू है आज!','अरे माफ करना, जल्दी में था।','अब इंटरव्यू में चलकर नहीं, लंगड़ा कर जाऊंगा!'],
 ['अरी मैया! मेरी सब्जी सड़क पर बिखर गई!','भैया, नई सब्जी दिला दूंगा।','पहले ये टमाटर उठा, बाद में ऑफर देना!']
];
const crashArguments=[['अबे क्या पी रखी है तूने?','अरे यार, गलती हो गई!','अभी सर्विस करवाके लाया था यार!'],['अरे भाई क्या पी रखी है तूने?','भैया, थोड़ा ब्रेक लगाओ!','अरे यार मेरी गाड़ी देखो पहले!'],
 ['अबे ओये! अंधा है क्या? मेरी गाड़ी ठोक दी!','अरे भैया, आप भी तो अचानक मुड़े!','इंडिकेटर दिया था... दिल से!'],
 ['मेरी गाड़ी की ईएमआई अभी बाकी है भाई!','अरे मामूली सी टक्कर है।','मामूली? बैंक वाले भी मामूली किस्त नहीं लेते!'],
 ['देख के चला भाई! नया बम्पर था मेरा!','भैया, आप गलत साइड से आ रहे थे।','गलत साइड? मेरी साइड ही सही है!'],
 ['अरे भाई, ये सड़क है, बम्पर कार नहीं!','आपने ब्रेक अचानक मार दिया!','ब्रेक मेरी गाड़ी में है, तुम्हारी में सजावट है क्या?'],
 ['ओ भाई! मेरी गाड़ी में डेंट पड़ गया!','अरे भाई, आपकी गाड़ी पहले से ऐसी थी।','क्या बोल रहा है? सुबह ही धुलवाई थी!'],
 ['गाड़ी रोक! कहां जा रहा है बे?','अरे रोक ली, अब आराम से बोल।','पहले डेंट देख, फिर आराम करना!'],
 ['भाई, लाइसेंस है या सिर्फ आधार कार्ड?','लाइसेंस है भाई, आप क्यों चिल्ला रहे हो?','क्योंकि गाड़ी मेरी है, जवाब तुम्हारा है!'],
 ['अबे ये हॉर्न नहीं, ब्रेक का काम था!','मैंने ब्रेक दबाया था, गाड़ी नहीं रुकी।','तो भैया वर्कशॉप में जा, मेरे बम्पर पर नहीं!'],
 ['अरे भैया, सवारी बैठी है पीछे!','भाई, गलती हो गई, माफ कर दो।','सवारी का किराया भी तुझसे वसूलूं क्या?'],
 ['मेरे टुकटुक को स्पोर्ट्स कार समझ लिया?','आपने बिना देखे कट मारा था!','अरे भाई, कट मेरा था, ब्रेक तेरा था!'],
 ['अबे ओये! शीशा तोड़ दिया मेरा!','अरे भाई, इतनी भी जोर से नहीं लगी।','तूने सुना नहीं? मेरा शीशा बोल गया टाटा!'],
 ['अरे चाचा, गाड़ी ठीक से पार्क करो!','भैया, जगह ही नहीं मिली।','तो मेरे बम्पर पर जगह मिली?'],
 ['तेरी अकल क्या घास चरने गई है क्या?','भैया, ब्रेक लगाया था, गाड़ी फिसल गई!','तो सड़क पर साबुन भी तूने ही लगाया होगा!'],
 ['अबे ढक्कन! ब्रेक है या शोपीस?','भैया जी, इसमें ब्रेक भी है और हॉर्न भी!','तो दोनों में फर्क समझ ले पहले!'],
 ['ओ भाई, इतना बड़ा कट? हवाई जहाज है क्या?','आपके टुकटुक ने भी अचानक मोड़ लिया!','भैया, टुकटुक है, टेलीपैथी नहीं आती!'],
 ['हद है यार! किसने सिखाई तुझे ड्राइविंग?','आप ही सिखा दो फिर!','पहले मेरी गाड़ी का बम्पर लगवा!'],
 ['अबे, सड़क पर दिमाग लगाया कर!','आपने भी तो सिग्नल नहीं दिया!','अरे भैया, सिग्नल आंखों से पढ़ लिया कर!']
];
const greetings=['नमस्ते भाई, कैसे हो?','अस्सलामु अलैकुम भाई, और सब बढ़िया?','सत श्री अकाल जी! सब ठीक?','गुड मॉर्निंग भाई!','राम राम भाई साहब! कैसे हैं?','हेलो भाई, आज कहां जा रहे हो?','और भैया, सब बढ़िया?','भाई साहब, नमस्कार!','आदाब भाई, क्या हाल है?','अरे वाह, बहुत दिन बाद दिखे!','गुड इवनिंग! घर जा रहे हो?','और दोस्त, क्या सीन है?'];
const greetingReplies=['सब बढ़िया भाई, आप सुनाओ!','जी, बहुत बढ़िया!','और सब ठीक है, अपना ध्यान रखना!','बस भैया, ऐसे ही घूम रहे हैं!','आप कैसे हो? सब खैरियत?'];
let argument=null,nextGreeting=1,argumentPlaying=false;
function argumentLine(text,who,profile){speechAt=0;argumentPlaying=true;let ticket=speak(text,who,profile);argumentPlaying=false;return ticket}
function startArgument(source,triplets){if(!source||argument&&clock<argument.until)return;let lines=Math.random()<.018?['चला जा साले यहाँ से, अध्दा मार दूँगा उठाके!','अरे यार, बात मत बढ़ाओ!','अरे जाने दो यार, काहे बात बढ़ा रहे हो?']:pick(triplets);argument={source,rows:[{text:lines[0],who:source.role||'Driver',profile:source},{text:lines[1],who:'You',profile:{voicePitch:.93,voiceRate:1.02}},{text:lines[2],who:source.role||'Driver',profile:source}],index:0,next:clock,until:clock+12};argumentTick()}
function finishArgument(a){if(a?.holdSource){if(a.source.type){a.source.stop=1;a.source.s=0}else a.source.pause=1}argument=null}
function argumentTick(){if(!argument)return;let a=argument;if(a.holdSource){if(a.source.type){a.source.stop=Math.max(a.source.stop||0,1.5);a.source.s=0}else a.source.pause=Math.max(a.source.pause||0,1.5)}if(Math.hypot(a.source.x-player.x,a.source.z-player.z)>15){if(a.ticket&&!a.ticket.done&&a.ticket!==nowSpeech)a.ticket.done=true;pendingSpeech.splice(0,pendingSpeech.length,...pendingSpeech.filter(row=>!row.done));finishArgument(a);return}if(a.ticket&&!a.ticket.done){a.until=clock+12;return}if(Math.hypot(a.source.x-player.x,a.source.z-player.z)>19||clock>a.until){finishArgument(a);return}if(a.ticket){a.ticket=null;a.next=clock+.25}if(a.index>=a.rows.length){finishArgument(a);return}if(clock>=a.next){let row=a.rows[a.index],ticket=argumentLine(row.text,row.who,row.profile);if(ticket){a.index++;a.ticket=ticket;a.until=clock+15}}}
function grievance(p){if(p.officer)return;p.angryUntil=clock+rand(9,15);p.gathered=false;p.angerSpoke=false;p.lastShove=-100}
function crowdTick(dt){for(let p of people){if(!p.angryUntil||p.angryUntil<clock||p.impact)continue;let dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz);if(d>22){p.angryUntil=0;continue}p.a=Math.atan2(dx,dz);p.pause=0;
 if(d>(ride?3.1:1.0)){let step=Math.min(d,dt*(ride?1.9:2.7)),nx=p.x+dx/d*step,nz=p.z+dz/d*step;if(safe(nx,nz,.26)){p.x=nx;p.z=nz}}
 if(!p.gathered&&d<11){p.gathered=true;let others=people.filter(o=>o!==p&&!o.officer&&!o.vendor&&!o.impact&&!o.onboard&&!o.angryUntil&&Math.hypot(o.x-p.x,o.z-p.z)<10).slice(0,3);for(let o of others){o.angryUntil=clock+8;o.gathered=true;o.angerSpoke=true;o.lastShove=-100}if(!argument){speechAt=0;speak('अरे ओ भाइयों, इधर आओ! देखो इसकी ड्राइविंग!',p.role||'Local',p)}notice(others.length?'Public gathering! Move away.':'An angry local is coming back!')}
 if(!ride&&d<1.2&&clock-p.lastShove>3){p.lastShove=clock;p.strikeUntil=clock+.25;stamina=Math.max(0,stamina-12);health=Math.max(0,health-10);let nx=player.x+dx/(d||1)*.65,nz=player.z+dz/(d||1)*.65;if(safe(nx,nz)){player.x=nx;player.z=nz}if(!argument){speechAt=0;speak('अबे भाग यहां से, गाड़ी चलाना सीख पहले!',p.role||'Local',p)}notice('Public argument — back away!');if(health<=0){stopScuffle();return}}
 }}
function greetTick(){if(ride||argument||clock<nextGreeting||clock<speechAt)return;let p=people.find(p=>!p.impact&&!p.onboard&&!p.transport&&!(p.angryUntil>clock)&&!p.vendor&&Math.hypot(p.x-player.x,p.z-player.z)<2.65&&clock-(p.lastGreeting??-100)>38);if(!p)return;p.lastGreeting=clock;nextGreeting=clock+17;p.a=Math.atan2(player.x-p.x,player.z-p.z);p.pause=1.6;let greeting=pick(greetings);if(greeting.includes('मॉर्निंग')&&gameHour>=12)greeting='नमस्कार भाई, क्या हाल है?';if(greeting.includes('इवनिंग')&&gameHour<16)greeting='और भाई, सब बढ़िया?';argument={source:p,rows:[{text:greeting,who:p.role||'Local',profile:p},{text:greeting.includes('अस्सलामु अलैकुम')?'वालेकुम अस्सलाम भाई! और सब बढ़िया?':pick(greetingReplies),who:'You'}],index:0,next:clock,until:clock+8};argumentTick()}
function localSequence(source,rows,holdSource=false){if(!source||argument||Math.hypot(source.x-player.x,source.z-player.z)>16)return false;argument={source,rows,holdSource,index:0,next:clock,until:clock+16};argumentTick();return true}
const driverRow=text=>({text,who:'Tuk-tuk wala',profile:{voicePitch:.87,voiceRate:1.04}});
const passengerRow=(p,text)=>({text,who:'Sawari',profile:p});
function shuttleMove(c,tx,tz,dt){let dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz);if(d<.35){c.s=0;return true}let v=Math.min(d,c.base*dt),x=c.x+dx/d*v,z=c.z+dz/d*v,angle=Math.atan2(dx,dz);let turn=Math.atan2(Math.sin(angle-c.a),Math.cos(angle-c.a));c.a+=clamp(turn,-dt*3,dt*3);
 let blocked=cars.some(o=>o!==c&&Math.hypot(o.x-x,o.z-z)<1.6&&Math.hypot(o.x-x,o.z-z)<Math.hypot(o.x-c.x,o.z-c.z)+.02);
 if((!blocked||c.wait>4)&&safe(x,z,.66)&&!sceneBlocked(x,z)){c.x=x;c.z=z;c.s=c.base;c.wait=0}else{c.s=0;c.wait+=dt}return false}
function leavePassenger(c,p){if(c.shuttle&&c.ai){let fare=c.routeInfo?.fare||10,discount=Math.random()<.13; c.fareCollected=(c.fareCollected||0)+(discount?Math.max(5,fare-3):fare);if(discount&&Math.hypot(c.x-player.x,c.z-player.z)<17&&!argument)localSequence(c,[passengerRow(p,'अरे भैया पाँच रुपये लगते हैं, दस क्यों माँग रहे हो?'),driverRow('अरे भाई, पाँच में क्या बैटरी चार्ज करवाऊँगा?'),passengerRow(p,'अच्छा यार सात ले लो, रोज की सवारी हूँ तुम्हारी।'),driverRow('चलो सात दे दो यार, रोज की सवारी हो।')])}p.passengerState='leaving';p.onboard=null;p.transport=true;p.x=c.x+Math.cos(c.a)*1.0;p.z=c.z-Math.sin(c.a)*1.0;let sign=c.z<0?-1:1;p.exitX=c.x+rand(-3,3);p.exitZ=c.z+sign*7;p.leaveAt=clock+12;p.a=Math.atan2(p.exitX-p.x,p.exitZ-p.z)}
function walkPassenger(p,tx,tz,dt){let dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);if(d<.35)return true;p.a=Math.atan2(dx,dz);let step=Math.min(d,dt*1.6),x=p.x+dx/d*step,z=p.z+dz/d*step;if(safe(x,z,.15)){p.x=x;p.z=z}else return true;return false}
function shuttleTick(dt){
 if(people.length>105){let idx=people.findIndex(p=>p.formerPassenger&&Math.hypot(p.x-player.x,p.z-player.z)>30);if(idx>=0)people.splice(idx,1)}
 for(let c of addaCars){if(!c.shuttle||!c.ai){if(c.passengers.length){for(let p of c.passengers)leavePassenger(c,p);c.passengers=[]}for(let p of c.waiting){p.transport=false;p.passengerState=null}c.waiting=[];if(!c.disabledAt)c.disabledAt=clock+35;if(clock>c.disabledAt&&cars.length<48&&Math.hypot(player.x-44,player.z+11)>20&&!cars.some(o=>Math.hypot(o.x-c.routeInfo.bay,o.z+11.3)<2.5)){let repl=makeCar(c.routeInfo.bay,-11.3,0,'Tuk-tuk',true);Object.assign(repl,{shuttle:true,routeInfo:c.routeInfo,shuttlePhase:'loading',boardAt:clock+3,callAt:clock+1,phaseAt:clock,passengers:[],waiting:[],shuttleStopIndex:0,s:0,base:5.2});addaCars[addaCars.indexOf(c)]=repl;for(let i=0;i<3;i++)newPassenger(repl,i)}continue}
 let r=c.routeInfo,phase=c.shuttlePhase;
 if(phase==='loading'){
 c.s=0;
 if(clock>=c.callAt){c.callAt=clock+rand(6,11);if(c.passengers.length<3)localSequence(c,[driverRow(r.hi+'! '+r.hi+'! '+pick(['सवारी बैठो, सीधा जाएगा!','चलो भैया, बहुत जगह है!','एकदम जल्दी चलेंगे!']))]);}
 let approaching=c.waiting.find(p=>p.passengerState==='approach');
 if(c.passengers.length===2&&!c.twoSince)c.twoSince=clock;let waitForCall=c.passengers.length===2&&!c.waitSaid&&Math.hypot(c.x-player.x,c.z-player.z)<16&&clock-c.twoSince<13;if(!approaching&&!waitForCall&&clock>=c.boardAt&&c.waiting.length&&c.passengers.length<3){
 let p=c.waiting[0];p.passengerState='approach';c.boardAt=clock+rand(4,6.5);
 localSequence(c,[driverRow('कहां जाओगे भैया? बैठो, बहुत जगह है!'),passengerRow(p,r.hi+' जाना है भैया। सीधे जाओगे ना?'),driverRow('हां भैया, बैठो बैठो, अभी चल रहे हैं!')])
 }
 if(c.passengers.length===2&&!c.waitSaid&&clock-c.phaseAt>5){if(localSequence(c,[passengerRow(c.passengers[0],'भैया चलो ना, देर हो रही है!'),driverRow('भैया एक सवारी कम है, बस सवारी पूरी हो जाए फिर चल रहे हैं!')])){c.waitSaid=true;c.boardAt=Math.max(c.boardAt,clock+6)}}
 if(c.passengers.length>=3){if(!c.departAt){c.departAt=clock+rand(3,5);localSequence(c,[driverRow('चलो भैया, सवारी पूरी! '+r.hi+' चलो!')])}if(clock>=c.departAt){c.shuttlePhase='outbound';c.shuttleStopIndex=0;c.travel=[{x:r.bay,z:-3.8},r.stop];c.phaseAt=clock;c.departAt=0}}
 }else if(phase==='outbound'||phase==='return'){
 let target=c.travel[c.shuttleStopIndex];if(shuttleMove(c,target.x,target.z,dt)){
 c.shuttleStopIndex++;if(c.shuttleStopIndex>=c.travel.length){
 if(phase==='outbound'){c.shuttlePhase='unload';c.phaseAt=clock;c.exitAt=clock;localSequence(c,[driverRow(r.hi+' आ गया भैया! जिसको उतरना है उतर जाओ।'),passengerRow(c.passengers[0],'ठीक है भैया, शुक्रिया!')])}
 else{c.shuttlePhase='loading';c.a=0;c.phaseAt=clock;c.boardAt=clock+2;c.callAt=clock+1;c.waitSaid=false;c.twoSince=0;c.departAt=0;for(let i=0;i<3;i++)newPassenger(c,i)}
 }}
 }else if(phase==='unload'&&clock>=c.exitAt){c.exitAt=clock+1.15;if(c.passengers.length)leavePassenger(c,c.passengers.shift());else if(clock-c.phaseAt>4){c.shuttlePhase='return';c.shuttleStopIndex=0;c.travel=[{x:r.bay,z:-3.8},{x:r.bay,z:-11.3}];c.phaseAt=clock}}
 }
 for(let i=people.length-1;i>=0;i--){let p=people[i];if(!p.transport||p.impact)continue;let c=p.service;if(p.passengerState==='approach'&&c&&c.shuttle&&c.ai){let targetX=c.x+1.1,targetZ=c.z;if(walkPassenger(p,targetX,targetZ,dt)){p.passengerState='onboard';p.onboard=c;c.passengers.push(p);c.waiting=c.waiting.filter(o=>o!==p)}}else if(p.passengerState==='onboard'&&p.onboard){p.x=p.onboard.x;p.z=p.onboard.z;p.a=p.onboard.a}else if(p.passengerState==='leaving'){walkPassenger(p,p.exitX,p.exitZ,dt);if(clock>p.leaveAt&&Math.hypot(p.x-player.x,p.z-player.z)>20)people.splice(i,1);else if(clock>p.leaveAt+20){p.transport=false;p.passengerState=null;p.speed=.7;p.formerPassenger=true}}}
}
function passengerMesh(a,c){
 let n=(c.shuttle||c.townTaxi)&&c.ai?c.passengers.length:(ride===c&&job?.transport&&jobStage===2?2:0);
 let co=Math.cos(c.a),si=Math.sin(c.a);
 for(let i=0;i<Math.min(3,n);i++){let dx=(i-1)*.43,dz=-.65,x=c.x+dx*co+dz*si,z=c.z-dx*si+dz*co,color=c.passengers?.[i]?.shirt||passengerShirts[i%passengerShirts.length];box(a,x,1.36,z,.31,.46,.25,color,c.a);orb(a,x,1.68,z,.12,.15,.12,'#c58e6c');box(a,x,1.81,z,.22,.08,.22,'#32352d',c.a)}
}
function collisionCar(c,x,z){let extent=v=>v.type==='Truck'||v.type==='Bus'?[1.08,2.46]:v.type==='Car'?[.93,1.88]:v.type==='Tuk-tuk'?[.80,1.28]:[.34,1];let [cw,cl]=extent(c),cx=Math.cos(c.a),cz=-Math.sin(c.a),fx=Math.sin(c.a),fz=Math.cos(c.a);
 for(let o of cars){if(o===c||Math.hypot(o.x-x,o.z-z)>6)continue;let [ow,ol]=extent(o),ox=Math.cos(o.a),oz=-Math.sin(o.a),ofx=Math.sin(o.a),ofz=Math.cos(o.a),dx=o.x-x,dz=o.z-z,axes=[[cx,cz],[fx,fz],[ox,oz],[ofx,ofz]],hit=true;for(let [ax,az] of axes){let a=cw*Math.abs(cx*ax+cz*az)+cl*Math.abs(fx*ax+fz*az),b=ow*Math.abs(ox*ax+oz*az)+ol*Math.abs(ofx*ax+ofz*az);if(Math.abs(dx*ax+dz*az)>a+b-.12){hit=false;break}}if(hit)return o}return null}
let active=false,sessionStarted=false,muted=false,ride=null,keys={},last=0,clock=0,speechAt=0,noticeAt=0,jump=0,quality=1.2,ac=null,engine=null,gain=null,hornAt=0;
const pendingSpeech=[];let nowSpeech=null,speechSerial=0;
const recordedByText=new Map(Object.entries(streetClips).map(([key,clip])=>[clip.line.trim(),key])),voiceBuffers=new Map();
let voiceOutput=null,preloadStarted=false;
function voiceBuffer(key){if(!ac||!streetClips[key])return Promise.resolve(null);if(!voiceBuffers.has(key)){let clip=streetClips[key],bin=atob(clip.src.split(',')[1]),bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));voiceBuffers.set(key,ac.decodeAudioData(bytes.buffer).catch(()=>null))}return voiceBuffers.get(key)}
function preloadVoices(){if(preloadStarted||!ac)return;preloadStarted=true;let keys=Object.keys(streetClips);(async()=>{for(let i=0;i<keys.length;i+=4){await Promise.all(keys.slice(i,i+4).map(voiceBuffer));await new Promise(r=>setTimeout(r,35))}})()}
function recordedAudio(key,volume,rate=1){let clip=streetClips[key],item={ended:false,volume,source:null,gain:null,stopped:false,html:null};Object.defineProperty(item,'volume',{get(){return this._volume},set(v){this._volume=v;if(this.gain&&ac)this.gain.gain.setTargetAtTime(v,ac.currentTime,.06);if(this.html)this.html.volume=v},configurable:true});item.volume=volume;item.pause=()=>{item.stopped=true;item.ended=true;if(item.source)try{item.source.stop()}catch(e){}if(item.html)item.html.pause()};const fallback=()=>{if(item.stopped)return;try{let audio=new Audio(clip.src);item.html=audio;audio.volume=item.volume;audio.playbackRate=rate;audio.onended=()=>item.ended=true;audio.play().catch(()=>{item.ended=true})}catch(e){item.ended=true}};
 if(ac&&voiceOutput){voiceBuffer(key).then(buf=>{if(item.stopped)return;if(!buf){fallback();return}let node=ac.createBufferSource(),gain=ac.createGain();item.source=node;item.gain=gain;node.buffer=buf;node.playbackRate.value=rate;gain.gain.value=item.volume;node.connect(gain);gain.connect(voiceOutput);node.onended=()=>{item.ended=true;node.disconnect();gain.disconnect()};node.start()}).catch(fallback)}else fallback();return item}

// Player replies never rely on the phone having a Hindi TTS voice.
function playerReplyPlan(line){let direct=Object.keys(streetClips).find(k=>k.startsWith('p_')&&streetClips[k].line.trim()===line.trim());if(direct)return [direct];let keys=[];
 if(line.includes('फैजान एंटरप्राइजेज'))keys=[line.includes('सही होगी')?'p_repair':line.includes('मार्केट')?'p_market':'p_fe'];
 else if(line.includes('बाबू भाई'))keys=['p_babu'];
 else if(line.includes('नहीं पता'))keys=['p_unknown'];
 else if(line.includes('वालेकुम')||line.includes('वालेकुम अस्सलाम'))keys=['p_salaam'];
 else if(line.includes('पूरब')||line.includes('पश्चिम')||line.includes('उत्तर')||line.includes('दक्षिण')){keys=[line.includes('पूरब')?'p_east':line.includes('पश्चिम')?'p_west':line.includes('उत्तर')?'p_north':'p_south'];if(line.includes('बाएं'))keys.push('p_left');else if(line.includes('दाएं'))keys.push('p_right');else keys.push('p_straight')}
 else if(line.includes('पास में')||line.includes('बोर्ड देख'))keys=['p_near'];
 else if(line.includes('ब्रेक')||line.includes('फिसल'))keys=['p_brake'];else if(line.includes('देख')||line.includes('धीरे'))keys=['p_bump'];
 else if(line.includes('बढ़ा')||line.includes('चिल्ला'))keys=['p_bargue'];
 else if(line.includes('आराम')||line.includes('रुको')||line.includes('रोक'))keys=['p_calm'];
 else if(line.includes('बैठो')||line.includes('चल दिए'))keys=['p_board'];
 else if(line.includes('बढ़िया')||line.includes('खैरियत')||line.includes('कैसे')||line.includes('ध्यान रखना'))keys=['p_good'];
 else if(line.includes('घूम'))keys=['p_walk'];
 else keys=['p_sorry'];
 return keys.filter(k=>streetClips[k]);}
function playVoiceSequence(keys,volume=1){let index=0,current=recordedAudio(keys[0],volume,1),stopped=false;return {get ended(){return stopped||index===keys.length-1&&current.ended},tick(){if(!stopped&&current.ended&&index<keys.length-1){index++;current=recordedAudio(keys[index],volume,1)}},pause(){stopped=true;current.pause()}}}
function paintPrimary(row){$('dialogue').hidden=!row;if(row)$('dialogue').textContent=row.who+': “'+row.line+'”'}
function completeSpeech(row){if(nowSpeech!==row)return;row.done=true;if(row.recorded)row.recorded.pause();nowSpeech=null;paintPrimary(null)}
function clearSpeech(){for(let row of pendingSpeech)row.done=true;pendingSpeech.length=0;if(nowSpeech){nowSpeech.done=true;nowSpeech.recorded?.pause();nowSpeech=null}paintPrimary(null);window.speechSynthesis?.cancel()}
function speechPump(){
 if(nowSpeech?.source&&Math.hypot(nowSpeech.source.x-player.x,nowSpeech.source.z-player.z)>15){let row=nowSpeech;completeSpeech(row);if(row.native&&typeof speechSynthesis!=='undefined')speechSynthesis.cancel()}
 if(nowSpeech){nowSpeech.recorded?.tick?.();if(nowSpeech.recorded?.ended)completeSpeech(nowSpeech);else if(Date.now()>nowSpeech.deadline&&!nowSpeech.native)completeSpeech(nowSpeech);else if(nowSpeech.native&&Date.now()>nowSpeech.deadline){completeSpeech(nowSpeech);if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel()}else return}
 if(!active||mapOpen||!pendingSpeech.length)return;
 let row=pendingSpeech.shift();if(row.source&&Math.hypot(row.source.x-player.x,row.source.z-player.z)>15){row.done=true;return}
 nowSpeech=row;row.startedAt=clock;let pKeys=row.who==='You'?playerReplyPlan(row.line):[];if(pKeys.length){row.line=pKeys.map(k=>streetClips[k].line).join(' ');row.duration=pKeys.reduce((n,k)=>n+streetClips[k].duration,0);paintPrimary(row);row.native=false;row.deadline=Date.now()+row.duration*1000+3500;if(!muted)row.recorded=playVoiceSequence(pKeys,1);return}paintPrimary(row);row.deadline=Date.now()+Math.max(2100,row.line.length*65);row.native=false;row.duration=Math.max(2.1,row.line.length*.065);
 let key=recordedByText.get(row.line.trim());if(!muted&&key){row.recorded=recordedAudio(key,row.source?clamp(1-Math.hypot(row.source.x-player.x,row.source.z-player.z)/18,.12,1):.92,1);row.duration=streetClips[key].duration;row.deadline=Date.now()+row.duration*1000+2500;return}
 if(!muted&&'speechSynthesis' in window&&typeof speechSynthesis!=='undefined'){
  let hi=speechSynthesis.getVoices().find(v=>/^hi(?:-|$)/i.test(v.lang));if(hi){let u=new SpeechSynthesisUtterance(row.line);u.voice=hi;u.lang='hi-IN';u.pitch=row.profile?.voicePitch??rand(.85,1.2);u.rate=row.profile?.voiceRate??rand(.94,1.08);u.volume=row.who==='You'||!row.source?1:clamp(1-Math.hypot(row.source.x-player.x,row.source.z-player.z)/17,.10,1);row.native=true;row.deadline=Date.now()+Math.max(12000,row.line.length*220);u.onend=()=>completeSpeech(row);u.onerror=()=>{row.native=false;row.deadline=Date.now()+Math.max(1800,row.line.length*55)};try{speechSynthesis.speak(u)}catch(e){row.native=false;row.deadline=Date.now()+Math.max(1800,row.line.length*55)}}
 }
}
function speak(line,who='Public',profile=null){
 let priority=argumentPlaying||who==='Police wala';if(!priority&&clock<speechAt)return null;
 if(typeof line!=='string'||!line||pendingSpeech.length>=8||[nowSpeech,...pendingSpeech].some(r=>r&&r.line===line&&r.who===who))return null;
 speechAt=clock+(priority?2:4.1);let row={line,who,profile,priority,source:who==='You'?null:profile&&Number.isFinite(profile.x)?profile:argumentPlaying?argument?.source||null:null,id:++speechSerial,done:false};
 if(priority){let idx=pendingSpeech.findIndex(r=>!r.priority);if(idx<0)pendingSpeech.push(row);else pendingSpeech.splice(idx,0,row)}else pendingSpeech.push(row);speechPump();return row
}
const streetVoices=[],streetCaptions=[];let nextStreet=2,streetNextAllowed=0;
function stopStreet(){for(let v of streetVoices){try{v.audio.pause()}catch(e){}}streetVoices.length=0;streetCaptions.length=0;streetNextAllowed=clock+1.0;paintStreet()}
function paintStreet(){let el=$('streetDialogue');el.hidden=streetCaptions.length===0;el.textContent=streetCaptions.map(v=>v.who+': “'+v.line+'”').join('\n')}
function streetSpeak(key,source,who){if(typeof streetClips==='undefined'||!streetClips[key]||!source||source.onboard||source.impact||nowSpeech?.source===source||mapOpen)return false;let distance=Math.hypot(source.x-player.x,source.z-player.z),isForeground=Boolean(nowSpeech);
 if(distance>23||clock<streetNextAllowed||clock<(source.ambientSpeakAt||0)||streetCaptions.length>=(isForeground?1:2)||streetVoices.length>=(isForeground?1:2)||streetCaptions.some(v=>v.source===source))return false;
 // A background vendor can call over the latter half of NPC dialogue, but not over the player's reply.
 if(nowSpeech&&(nowSpeech.who==='You'||clock-(nowSpeech.startedAt||0)<(nowSpeech.duration||3)*.57))return false;
 let clip=streetClips[key],d=Math.max(1.8,clip.duration);source.ambientSpeakAt=clock+rand(13,23);streetNextAllowed=clock+(Math.random()<.38?d*.62:d+rand(.25,1.05));streetCaptions.push({line:clip.line,source,who,until:clock+d});paintStreet();if(!muted){let audio=recordedAudio(key,clamp((1-distance/24)*(isForeground?.16:.43),0,.43),rand(.98,1.04));streetVoices.push({audio,source,until:clock+d+2.5})}return true}
const routeClip=['bareilly','pilibhit','hafiz','nawab','rithora','senthal'],vendorClip=['samosa20','mango','chai_new','gol','shop','shop','paratha','shop','dairy','sabzi'];
function streetTick(){let change=false;for(let i=streetCaptions.length-1;i>=0;i--){let v=streetCaptions[i];if(clock>v.until||Math.hypot(v.source.x-player.x,v.source.z-player.z)>24){streetCaptions.splice(i,1);change=true}}if(change)paintStreet();for(let i=streetVoices.length-1;i>=0;i--){let v=streetVoices[i],d=Math.hypot(v.source.x-player.x,v.source.z-player.z);if(muted||v.audio.ended||d>=24||clock>v.until+5){v.audio.pause();streetVoices.splice(i,1)}else v.audio.volume=clamp((1-d/24)*(nowSpeech?(nowSpeech.who==='You'?.085:.18):.43),0,.43)}if(clock<nextStreet)return;nextStreet=clock+rand(1.5,2.8);if(clock<streetNextAllowed)return;
 let nearby=people.filter(p=>!p.onboard&&!p.impact&&Math.hypot(p.x-player.x,p.z-player.z)<22);
 let sources=[];for(let v of nearby){if(v.vendor)sources.push([v.vendorKind===8?pick(['dairy','paneer']):vendorClip[v.vendorKind]||'shop',v,'Dukandaar']);else if(v.worker)sources.push([v.workerKind===1?'plumber':'mason',v,v.role]);else if(v.role==='Mela visitor')sources.push(['mela_chat',v,v.role]);else if(v.ownCar)sources.push(['theft',v,v.role]);else if(v.angryUntil>clock)sources.push([pick(ride?['crowd','akal','watch','brake','cut']:['crowd','akal','watch']),v,v.role]);else if(v.transport&&v.passengerState==='waiting')sources.push(['wait',v,'Sawari']);}
 for(let c of cars){if(!c.ai||c.type!=='Tuk-tuk'||c.tip||Math.hypot(c.x-player.x,c.z-player.z)>18||clock<(c.streetCallAt||0))continue;
 if(c.townTaxi&&c.taxiPhase==='loading'){sources.push(['mela_call',c,'Tuk-tuk wala']);continue}let route=c.shuttle?c.routeInfo:c.streetRoute;if(!route||c.shuttle&&(!c.waiting?.length||c.shuttlePhase!=='loading'))continue;
 let key=routeClip[addaRoutes.indexOf(route)];if(!key)continue;
 if(c.shuttle&&Math.random()<.18)key='one';else if(route.name==='Senthal'&&Math.random()<.35)key='senthal_board';
 else if(!c.shuttle&&c.s<1&&Math.random()<.15)key='route_invite';
 sources.push([key,c,'Tuk-tuk wala']);
 }
 if(sources.length){let eligible=sources.filter(v=>clock>=(v[1].ambientSpeakAt||0)&&!streetCaptions.some(c=>c.source===v[1]));if(eligible.length){let sel=pick(eligible);if(streetSpeak(...sel)&&sel[1].type==='Tuk-tuk')sel[1].streetCallAt=clock+rand(15,24)}}
}
function notice(t){$('notice').textContent=t;noticeAt=clock+3}
let ambientGain=null,noiseFilter=null,sirenOsc=null,sirenGain=null,nextStep=0,nextBird=0,nextTrafficHorn=0;
function initAudio(){if(ac){ac.resume().catch(()=>{});preloadVoices();return}try{
 ac=new (window.AudioContext||window.webkitAudioContext)();voiceOutput=ac.createDynamicsCompressor();voiceOutput.threshold.value=-15;voiceOutput.ratio.value=4;voiceOutput.connect(ac.destination);preloadVoices();engine=ac.createOscillator();gain=ac.createGain();engine.type='triangle';gain.gain.value=0;engine.connect(gain);gain.connect(ac.destination);engine.start();
 let buffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.55;
 let noise=ac.createBufferSource();noise.buffer=buffer;noise.loop=true;noiseFilter=ac.createBiquadFilter();noiseFilter.type='lowpass';noiseFilter.frequency.value=430;ambientGain=ac.createGain();ambientGain.gain.value=0;noise.connect(noiseFilter);noiseFilter.connect(ambientGain);ambientGain.connect(ac.destination);noise.start();
 sirenOsc=ac.createOscillator();sirenGain=ac.createGain();sirenOsc.type='sine';sirenGain.gain.value=0;sirenOsc.connect(sirenGain);sirenGain.connect(ac.destination);sirenOsc.start();
 }catch(e){}}
document.addEventListener('pointerdown',()=>{if(active&&!muted&&ac&&ac.state!=='running')ac.resume().catch(()=>{})},{passive:true});
function blip(freq,end,duration,volume,type='sine'){if(!ac||muted)return;let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(ac.destination);o.start();o.stop(t+duration+.02)}
function environmentAudio(){
 if(!ac)return;let t=ac.currentTime,market=Math.abs(player.z)<18&&player.x<0,walking=!ride&&(keys.w||keys.a||keys.s||keys.d);
 if(ambientGain){let ambientDry=market?.023:.012,filterDry=market?950:430;ambientGain.gain.setTargetAtTime(muted||stopOpen?0:ambientDry+(.075-ambientDry)*rainIntensity,t,.3);noiseFilter.frequency.setTargetAtTime(filterDry+(3000-filterDry)*rainIntensity,t,.3)}
 if(sirenGain){let distance=police?Math.hypot(police.x-player.x,police.z-player.z):999;sirenGain.gain.setTargetAtTime(muted||!wanted||stopOpen?0:Math.max(0,.04*(1-distance/45)),t,.15);sirenOsc.frequency.setTargetAtTime(650+Math.sin(clock*7)*180,t,.04)}
 if(!stopOpen&&walking&&clock>nextStep){nextStep=clock+(keys.shift?.26:.43);blip(95,42,.09,.024,'triangle')}
 if(clock>nextBird){nextBird=clock+rand(5,14);if(daylight>.45&&weather!=='Rain')blip(1800,2600,.12,.012)}
 if(clock>nextTrafficHorn){nextTrafficHorn=clock+rand(5,14);if(cars.some(c=>c.ai&&Math.hypot(c.x-player.x,c.z-player.z)<20))blip(335,310,.18,.012,'square')}
}
function silenceAmbient(){if(ambientGain)ambientGain.gain.value=0;if(sirenGain)sirenGain.gain.value=0}
function horn(){if(muted||clock<hornAt)return;hornAt=clock+.35;initAudio();if(ac){let o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=ride&&ride.type==='Tuk-tuk'?380:265;g.gain.setValueAtTime(.045,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.28);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.3)}}
function safe(x,z,r=.4){return Math.abs(x)<246&&z>-448&&z<246&&!blocks.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)}
function nearest(){let near=null,d=3.3;for(let c of cars){if(c.police)continue;let t=Math.hypot(c.x-player.x,c.z-player.z);if(t<d){near=c;d=t}}return near}
function clearSight(ax,az,bx,bz){let dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz);for(let i=1;i<Math.ceil(d/2);i++){let t=i/Math.ceil(d/2),x=ax+dx*t,z=az+dz*t;if(blocks.some(o=>o.w>=4&&o.d>=3&&Math.abs(x-o.x)<o.w/2&&Math.abs(z-o.z)<o.d/2))return false}return true}
function policeWitness(x,z){let candidates=[...people.filter(p=>p.officer&&!p.impact),...cars.filter(c=>c.police)];return candidates.find(p=>Math.hypot(p.x-x,p.z-z)<22&&clearSight(p.x,p.z,x,z))}
function localPerson(x,z,range=14){return people.filter(p=>!p.onboard&&!p.impact&&Math.hypot(p.x-x,p.z-z)<range&&Math.hypot(p.x-player.x,p.z-player.z)<18).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]}
function reactLocal(x,z,choices=lines){let p=localPerson(x,z);if(p)speak(pick(choices),p.role||'Public',p)}
const theftCries=['अरे बचाओ! मेरी गाड़ी!','चोर चोर! पकड़ो पकड़ो! मेरी गाड़ी ले जा रहा है!','अरे कोई पुलिस बुलाओ! मेरी गाड़ी छीन ली!','अरे भाई रुक! घर की चाबी अंदर है!','पकड़ो इसको! मेरी मेहनत की गाड़ी है!','अरे भैया, मेरी गाड़ी वापस करो! अभी किस्त बाकी है!'];
const walkArguments=[
 ['अबे अंधा है क्या? देख के चल!','अरे भाई, इतनी भी क्या जल्दी है?','जल्दी मुझे है या टक्कर मारने वाले को?'],
 ['अरे ओये! सामने देखकर चल भाई!','भैया, आप भी तो फोन देख रहे थे!','फोन मेरा है, आंखें तेरी हैं!'],
 ['अरे मेरी चप्पल पर पैर रख दिया!','सॉरी भाई, गलती हो गई।','सॉरी बाद में, चप्पल सीधी कर!'],
 ['अबे क्या बुलडोजर बन के घूम रहा है?','अरे हल्की सी टक्कर थी यार।','हल्की? मेरा पूरा बैलेंस बिगड़ गया!'],
 ['भाई साहब, रास्ता देखो!','आप भी तो सामने आ गए थे!','सड़क पर हूं, आसमान में थोड़ी चलूंगा!'],
 ['अरे ओ भैया! धक्का क्यों दे रहे हो?','अरे गलती हो गई, आगे बढ़ो।','आगे बढ़ूं? पहले ठीक से बोल!'],
 ['अबे ओये, आंखें जेब में रखी हैं क्या?','भाई, आंखें ठीक हैं, रास्ता छोटा है।','रास्ता छोटा है तो धक्का बड़ा क्यों?'],
 ['भाई मेरी चाय गिर गई!','अरे नई चाय पिला दूंगा, गुस्सा मत करो।','पहले ये वाली साफ कर, फिर चाय पिलाना!'],
 ['अबे तेरी अकल घास चरने गई है क्या?','अरे भाई, गलती से धक्का लगा!','गलती से? मेरी चप्पल भी गलती से टूट गई?'],
 ['अबे बकलोल, कहां देखकर चल रहा है?','भाई, सामने ही देख रहा था!','अच्छा? मैं क्या अदृश्य हूं?'],
 ['ओ हो, बड़ा आया रॉकेट!','भैया, बस थोड़ा जल्दी में था।','तो उड़ के जा ना, धक्का क्यों दे रहा है?'],
 ['अबे धक्कामार एक्सप्रेस, जरा धीरे चल!','भाई, इतना बड़ा नाम मत रखो!','नाम छोटा कर दूं, पहले धक्का छोटा कर!']
];
let health=100,lastBump=-100,lastPunch=-100,playerStrike=0;
function ownerSpawn(c){
 let options=[1,-1].map(k=>({x:c.x+Math.cos(c.a)*1.75*k,z:c.z-Math.sin(c.a)*1.75*k}));options.push({x:c.x-Math.sin(c.a)*2,z:c.z-Math.cos(c.a)*2});
 let q=options.find(p=>safe(p.x,p.z,.25))||{x:c.x,z:c.z};
 let p={...q,a:c.a,shirt:'#d9c9a4',speed:0,phase:0,pause:0,role:'Vehicle owner',ownCar:c,ownerUntil:clock+32,reclaimSince:0,lastCry:clock,lastTalk:-100};people.push(p);c.originalOwner=p;
 argument=null;argumentLine(pick(theftCries),p.role,p);return p
}
function restoreCarControl(c,p){let routes=[...roads,...ringRoads],xroad=routes.reduce((best,r)=>Math.abs(c.x-r)<Math.abs(c.x-best)?r:best,routes[0]),zroad=routes.reduce((best,r)=>Math.abs(c.z-r)<Math.abs(c.z-best)?r:best,routes[0]);c.axis=Math.abs(c.x-xroad)<Math.abs(c.z-zroad)?'z':'x';c.road=c.axis==='z'?xroad:zroad;c.dir=c.axis==='z'?(Math.cos(c.a)>=0?1:-1):(Math.sin(c.a)>=0?1:-1);c.wrong=false;c.route=[];c.stop=1.2;c.ai=true;c.shuttle=false;c.s=0;c.base=4.6;c.originalOwner=null;p.ownCar=null;p.remountAt=clock+.3;notice('Owner took the vehicle back!')}
function ownerTick(dt){for(let p of people){let c=p.ownCar;if(!c||p.impact)continue;let dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz);if(clock>p.ownerUntil||d>35){p.ownCar=null;c.originalOwner=null;p.speed=.7;continue}p.a=Math.atan2(dx,dz);if(d>1.6){let step=Math.min(d,2.8*dt),x=p.x+dx/d*step,z=p.z+dz/d*step;if(safe(x,z,.2)){p.x=x;p.z=z}p.reclaimSince=0}
 if(d<8&&clock-p.lastCry>6&&Math.hypot(player.x-p.x,player.z-p.z)<16&&!argument){p.lastCry=clock;speechAt=0;speak(d<3?'उतर मेरी गाड़ी से! मेरी गाड़ी है ये!':pick(theftCries),p.role,p)}
 if(d<2.6&&Math.abs(c.s)<1){if(!p.reclaimSince){p.reclaimSince=clock;if(ride===c&&!argument)localSequence(p,[{text:'उतर! मेरी गाड़ी वापस कर!',who:p.role,profile:p},{text:'अरे भाई, आराम से!',who:'You'}]);notice('Owner is trying to reclaim the vehicle!')}
 if(clock-p.reclaimSince>1.65){if(ride===c){let q=[{x:c.x+Math.cos(c.a)*1.8,z:c.z-Math.sin(c.a)*1.8},{x:c.x-Math.cos(c.a)*1.8,z:c.z+Math.sin(c.a)*1.8}].find(q=>safe(q.x,q.z,.3));if(!q)continue;player.x=q.x;player.z=q.z;ride=null;health=Math.max(1,health-4)}restoreCarControl(c,p)}}
 else if(Math.abs(c.s)>=1)p.reclaimSince=0}
 for(let i=people.length-1;i>=0;i--)if(people[i].remountAt&&clock>=people[i].remountAt)people.splice(i,1)
}
function stopScuffle(){health=100;stamina=100;argument=null;for(let p of people){p.angryUntil=0;p.escalateAt=0}clearWanted();respawn();notice('Back at the garage — take a breather!')}
function walkingBump(ox,oz){if(ride||clock-lastBump<2.7||Math.hypot(player.x-ox,player.z-oz)<.025)return;let p=people.find(p=>!p.onboard&&!p.impact&&!p.ownCar&&!p.officer&&Math.hypot(p.x-player.x,p.z-player.z)<.69);if(!p)return;lastBump=clock;p.pause=2.8;p.a=Math.atan2(player.x-p.x,player.z-p.z);let dx=p.x-player.x,dz=p.z-player.z,d=Math.hypot(dx,dz)||1,nx=p.x+dx/d*.30,nz=p.z+dz/d*.30;if(safe(nx,nz,.2)){p.x=nx;p.z=nz}if(!argument)startArgument(p,walkArguments);if(Math.random()<.076)p.escalateAt=clock+4.5}
function punch(){if(!active||ride||stopOpen||shopOpen||atmOpen||mapOpen||orientationBlocked||clock-lastPunch<.7)return;lastPunch=clock;playerStrike=clock+.22;let p=people.filter(p=>!p.onboard&&!p.impact&&Math.hypot(p.x-player.x,p.z-player.z)<1.6).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0];if(!p)return;player.a=Math.atan2(p.x-player.x,p.z-player.z);p.hitCount=(p.hitCount||0)+1;stamina=Math.max(0,stamina-5);let dx=p.x-player.x,dz=p.z-player.z,d=Math.hypot(dx,dz)||1;
 dropNpcCash(p,p.hitCount>=2);if(p.hitCount>=2){p.hitCount=0;p.impact={age:0,life:2.4,mode:'tumble',vx:dx/d*1.8,vz:dz/d*1.8,vy:.8,y:0,fall:0};p.angryUntil=clock+9}else{p.pause=.25;let x=p.x+dx/d*.22,z=p.z+dz/d*.22;if(safe(x,z,.2)){p.x=x;p.z=z}grievance(p)}if(!argument){speechAt=0;speak(pick(['अबे ओये! हाथ क्यों चला रहा है?','अरे भाई, बात कर ना, धक्का क्यों दे रहा है!','अरे ओ लोगों, यहां देखो!']),p.role||'Local',p)}notice('Street scuffle! Back away or defend yourself.')
}
// Town navigation, flexible jobs, traffic and local encounters.
function townRoute(c,target=null){let from=senthalNearestNode(c.x,c.z),end=target??pick(senthalNodes.filter(n=>n.i!==from)).i,ids=senthalPath(from,end);c.townDestination=end;c.townRoute=[];for(let i=1;i<ids.length;i++){let a=senthalNodes[ids[i-1]],b=senthalNodes[ids[i]],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),e=senthalEdges.find(e=>e.a===a.i&&e.b===b.i||e.a===b.i&&e.b===a.i),side=Math.min(2.0,e.w*.19);c.townRoute.push({x:a.x+dx/l*2-dz/l*side,z:a.z+dz/l*2+dx/l*side},{x:b.x-dx/l*2-dz/l*side,z:b.z-dz/l*2+dx/l*side,signalNode:b.i,signalAxis:Math.abs(dx)>Math.abs(dz)?'x':'z'},{x:b.x,z:b.z,node:b.i})}if(!c.townRoute.length)c.townRoute=[{...senthalNodes[end],node:end}]}
function townTraffic(dt){for(let c of cars){if(!c.ai||!c.town||c.tip||c.shuttle||c.townTaxi&&['loading','unload'].includes(c.taxiPhase))continue;if(c.stop>0){c.stop-=dt;c.s=0;continue}if(!c.townRoute?.length)townRoute(c);let t=c.townRoute[0],dx=t.x-c.x,dz=t.z-c.z,d=Math.hypot(dx,dz);if(d<.65){c.townRoute.shift();if(!c.townRoute.length){c.stop=rand(1,4);if(c.townTaxi){c.taxiPhase=c.taxiPhase==='outbound'?'unload':'loading';c.taxiNext=clock+1.7}else if(c.townQuestionTarget)c.townQuestionTarget=null}continue}let angle=Math.atan2(dx,dz),turn=Math.atan2(Math.sin(angle-c.a),Math.cos(angle-c.a));if(Math.abs(turn)>.25){c.turnIndicator=Math.sign(turn);c.indicatorUntil=clock+1.2}c.a+=clamp(turn,-dt*4,dt*4);let red=t.signalNode!=null&&senthalSignals.includes(t.signalNode)&&!c.ignoreSignal&&townSignal(t.signalNode,t.signalAxis)==='red'&&d>2.4&&d<8,lim=red?0:Math.min(c.base*(Math.abs(turn)>.65?.45:1),trafficFollowing(c));c.s=clamp(c.s+clamp(lim-c.s,-dt*10,dt*4),0,c.base);let step=Math.min(c.s*dt,d),x=c.x+dx/d*step,z=c.z+dz/d*step;if(step>.001&&moveAllowed(c,x,z)){c.x=x;c.z=z;c.wait=0}else if(!red){c.wait=(c.wait||0)+dt;if(c.wait>5){c.wait=0;townRoute(c);c.stop=rand(.25,1.2)}}}}
function townTaxiTick(dt){for(let c of townTaxis){if(!c.ai){for(let p of [...c.passengers,...c.taxiWaiting]){if(p.onboard)leavePassenger(c,p);else{p.transport=false;p.passengerState=null}}c.passengers=[];c.taxiWaiting=[];c.townTaxi=false;continue}if(!c.townTaxi)continue;
 if(c.taxiPhase==='loading'){c.s=0;if(!c.taxiWaiting.length&&c.passengers.length===0){for(let i=0;i<3;i++){let p=townPerson(c.x+1.4+i*.7,c.z+2,'Sawari',{transport:true,passengerState:'townWait',service:c});if(p)c.taxiWaiting.push(p)}}
 let p=c.taxiWaiting[0];if(p&&!p.impact&&clock>=c.taxiNext&&walkPassenger(p,c.x+1.0,c.z,dt)){p.onboard=c;p.passengerState='onboard';c.passengers.push(p);c.taxiWaiting.shift();c.taxiNext=clock+1.8;if(c.passengers.length===1)streetSpeak('mela_call',c,'Tuk-tuk wala')}
 if((c.passengers.length>=3||(!c.taxiWaiting.length&&c.passengers.length>0))&&clock>=c.taxiNext){c.taxiPhase='outbound';let options=[7,12,22,29].filter(n=>n!==c.taxiOrigin);c.taxiDrop=pick(options);townRoute(c,c.taxiDrop);c.stop=.2}
 }else if(c.taxiPhase==='unload'&&clock>=c.taxiNext){if(c.passengers.length){let p=c.passengers.shift(),bargain=Math.random()<.17;leavePassenger(c,p);c.fareCollected+=bargain?7:10;c.taxiNext=clock+1.8;if(bargain&&!argument&&Math.hypot(c.x-player.x,c.z-player.z)<20)localSequence(c,[passengerRow(p,'अरे भैया पाँच रुपये लगते हैं, दस क्यों माँग रहे हो?'),driverRow('अरे भाई, पाँच में क्या बैटरी चार्ज करवाऊँगा?'),passengerRow(p,'अच्छा यार सात ले लो, रोज की सवारी हूँ तुम्हारी।'),driverRow('चलो सात दे दो यार, रोज की सवारी हो।')]);else if(Math.hypot(c.x-player.x,c.z-player.z)<20&&!argument)localSequence(c,[passengerRow(p,'लो भैया, दस रुपये।'),driverRow('ठीक है भैया, फिर आना!')])}else{c.taxiPhase='return';townRoute(c,c.taxiOrigin);c.stop=1.2}}
 for(let p of c.passengers){p.x=c.x;p.z=c.z;p.a=c.a}
 }}
function townSignal(id,axis){let t=(clock+id*1.31)%24;return axis==='x'?(t<10?'green':t<12?'amber':'red'):(t<12?'red':t<22?'green':'amber')}
function townSignalDraw(a){for(let id of senthalSignals){let n=senthalNodes[id];if(Math.hypot(n.x-player.x,n.z-player.z)>112)continue;let x=n.x+5,z=n.z+4;box(a,x,2,z,.13,4,.13,'#535955');box(a,x,4,z,.45,.92,.38,'#272e2c');for(let i=0;i<3;i++){let color=['#ff3b33','#ffc240','#50d75b'][i],state=['red','amber','green'][i];box(a,x,4.3-i*.29,z+.2,.23,.20,.04,townSignal(id,'z')===state?color:'#454941');box(a,x+.24,4.3-i*.29,z,.04,.20,.22,townSignal(id,'x')===state?color:'#454941')}}}
function townPerson(x,z,role,extra={}){if(!safe(x,z,.2))return null;let p={x,z,a:rand(-PI,PI),shirt:pick(passengerShirts),speed:0,phase:rand(0,6),pause:0,role,lastTalk:-100,voiceRate:rand(.95,1.09),voicePitch:rand(.9,1.13),...extra};people.push(p);return p}
function townDirection(target,from){if(target.name==='Faizan Enterprises')return 'सेंथल रेलवे स्टेशन के पास चले जाओ भैया, वहीं है फैजान एंटरप्राइजेज।';if(target.name==='Babu Bhai Market')return 'सीधे सेंथल रेलवे स्टेशन चले जाओ। फैजान एंटरप्राइजेज के सामने वाली मार्केट है उनकी।';if(target.repair)return 'सेंथल रेलवे स्टेशन के पास फैजान एंटरप्राइजेज चले जाओ, वहीं स्कूटी सही होगी।';let path=senthalPath(senthalNearestNode(from.x,from.z),target.node);if(path.length<2)return 'भैया, यहीं पास में है, बोर्ड देख लो।';let a=senthalNodes[path[0]],b=senthalNodes[path[1]],c=senthalNodes[path[2]],dx=b.x-a.x,dz=b.z-a.z,turn=c?dx*(c.z-b.z)-dz*(c.x-b.x):0,turnText=c?(turn>10?'फिर दाएं मुड़ जाना।':turn<-10?'फिर बाएं मुड़ जाना।':'फिर सीधे चलते जाना।'):'';return 'भैया, पहले '+(Math.abs(dx)>Math.abs(dz)?(dx>0?'पूरब':'पश्चिम'):(dz>0?'दक्षिण':'उत्तर'))+' की तरफ वाली गली पकड़ लो। '+turnText+' '+target.hi+' आ जाएगा।'}
const townDestinations=[...senthalPlaces,{...senthalPlaces.find(p=>p.name==='Faizan Enterprises'),name:'Scooter repair',repair:true,hi:'स्कूटी की रिपेयर'}];
const festivalChatter=[['भैया दिवाली कब है इस बार?','कैलेंडर देख लेना यार, अभी से पटाखे मत खरीदना!'],['भैया रमज़ान कब से हैं?','चाँद देखकर पता चलेगा भाई।'],['ईद कब है भैया?','चाँद दिखेगा तब तय होगा भाई!'],['होली कब है यार?','कैलेंडर देख लेना, अभी रंग बचा के रखो!'],['मुहर्रम कब है भैया?','चाँद के हिसाब से तारीख देख लेना भाई।'],['क्रिसमस कब है?','पच्चीस दिसंबर यार!'],['नया साल कब है भैया?','एक जनवरी भाई, हर साल वही!'],['यार मेले में गोलगप्पे खाने चल!','चल भाई, लेकिन पैसे तू देगा!']];
function townAskLine(t){if(t.name==='Faizan Enterprises')return 'भैया, इलेक्ट्रिक स्कूटर लेना है, फैजान एंटरप्राइजेज कहाँ है?';if(t.name==='Babu Bhai Market')return 'भैया, ठाकुर साहब की दुकान कहाँ है?';if(t.repair)return 'भैया हमारी इलेक्ट्रिक स्कूटी कहाँ सही होगी?';return 'भैया, '+t.hi+' किधर पड़ेगा?'}
function townResponseLine(t){return t.repair?'अच्छा भैया शुक्रिया, धक्का लगाते लगाते कमर टूट गई यार!':t.name==='Faizan Enterprises'?'अच्छा भैया, स्कूटी लेने जा रहे हैं, टुक टुक वालों से परेशान हो गए यार!':t.name==='Babu Bhai Market'?'अच्छा भैया, बहुत मेहरबानी!':'अच्छा भैया, शुक्रिया!'}
let nextTownChat=3;
function townChatter(){if(player.z>-254||clock<nextTownChat||argument||directionRequest||ride)return;nextTownChat=clock+rand(22,38);let locals=people.filter(p=>!p.officer&&!p.vendor&&!p.impact&&!p.onboard&&Math.hypot(p.x-player.x,p.z-player.z)<12);if(!locals.length)return;let a=pick(locals),b=locals.find(p=>p!==a&&Math.hypot(p.x-a.x,p.z-a.z)<6);if(!b)return;if(Math.random()<.16){let rows=pick(festivalChatter);localSequence(a,[{text:rows[0],who:a.role,profile:a},{text:rows[1],who:b.role,profile:b}]);return}let t=pick(townDestinations);localSequence(a,[{text:townAskLine(t),who:a.role,profile:a},{text:townDirection(t,a),who:b.role,profile:b},{text:townResponseLine(t),who:a.role,profile:a}])}

let directionRequest=null,nextDirection=6;
function directionTick(){if(directionRequest){let q=directionRequest;if(ride||clock>q.until||Math.hypot(q.car.x-player.x,q.car.z-player.z)>13){q.car.stop=Math.min(q.car.stop||0,1);directionRequest=null;$('directionBox').hidden=true}return}if(ride||argument||clock<nextDirection||clock<speechAt)return;let c=cars.find(c=>c.ai&&!c.police&&!c.shuttle&&!c.tip&&Math.hypot(c.x-player.x,c.z-player.z)<6.5);if(!c&&player.z<-254)c=people.find(p=>!p.vendor&&!p.officer&&!p.onboard&&!p.impact&&Math.hypot(p.x-player.x,p.z-player.z)<3.6);if(!c)return;nextDirection=clock+rand(18,32);if(player.z<-254){let t=Math.random()<.30?townDestinations.find(p=>p.name==='Faizan Enterprises'):Math.random()<.25?townDestinations.find(p=>p.name==='Scooter repair'):pick(townDestinations);directionRequest={car:c,townTarget:t,until:clock+12};c.stop=12;c.pause=12;c.s=0;$('directionBox').hidden=false;$('directionQuestion').textContent=(c.type?'Driver: ':'Local: ')+t.name+'?';speechAt=0;argumentLine(townAskLine(t),c.type?'Driver':c.role,c);return}let route=player.x<-80&&Math.random()<.5?addaRoutes.find(r=>r.name==='Senthal'):pick(addaRoutes);directionRequest={car:c,route,until:clock+10};c.stop=10;c.s=0;$('directionBox').hidden=false;$('directionQuestion').textContent='Driver: '+route.name+' kidhar se jaayenge?';speechAt=0;argumentLine(route.name==='Senthal'?streetClips.senthal_question.line:'भैया '+route.hi+' जाना है, किधर से जाएं?','Driver',c)}
function answerDirection(yes){if(!directionRequest)return;let q=directionRequest;directionRequest=null;$('directionBox').hidden=true;q.car.stop=18;if(q.townTarget){q.car.pause=18;let t=q.townTarget,rows=[];if(yes&&t.name==='Babu Bhai Market')rows.push({text:'बाबू भाई? ठाकुर साहब बाबू भाई?',who:'You'},{text:'हाँ भैया, उन्हीं की।',who:q.car.role||'Driver',profile:q.car});rows.push({text:yes?townDirection(t,q.car):'भैया, मुझे नहीं पता। आगे किसी से पूछ लो।',who:'You'},{text:yes?townResponseLine(t):'ठीक है भैया!',who:q.car.role||'Driver',profile:q.car});argument=null;localSequence(q.car,rows,true);if(yes&&q.car.town){townRoute(q.car,t.node);q.car.townQuestionTarget=t.node}return}let dir=q.route.stop.x>player.x?'पूरब':'पश्चिम';argument=null;localSequence(q.car,[{text:yes?'भैया, मुख्य सड़क पर '+dir+' की ओर जाना, वहीं '+q.route.hi+' वाला स्टॉप है।':'भैया, मुझे नहीं पता। आगे किसी से पूछ लो।',who:'You'},{text:yes?'अच्छा भैया, बहुत बहुत शुक्रिया!':'ठीक है भैया, धन्यवाद!',who:'Driver',profile:q.car}],true)}
$('directionYes').onclick=()=>answerDirection(true);$('directionNo').onclick=()=>answerDirection(false);
function enter(){if(ride){let x=ride.x+Math.cos(ride.a)*1.6,z=ride.z-Math.sin(ride.a)*1.6;if(!safe(x,z)){x=ride.x-Math.cos(ride.a)*1.6;z=ride.z+Math.sin(ride.a)*1.6}if(!safe(x,z))return notice('No space to exit!');player.x=x;player.z=z;ride.s=0;ride.ai=false;ride=null;notice('Back on foot');return}let c=nearest();if(!c)return notice('Move closer to a vehicle');if(c.police)return notice('Police vehicle is restricted');if(c.ai){ownerSpawn(c);if(policeWitness(c.x,c.z))raiseWanted()}let stolen=c.ai;ride=c;c.ai=false;yaw=c.a;player.x=c.x;player.z=c.z;notice(stolen?(wanted?'Vehicle taken — police alerted!':'Vehicle taken — no police witness'):'Driving '+c.type)}
document.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k)&&active)e.preventDefault();if(mapOpen){if(!e.repeat&&(k==='escape'||k==='p'))closeWorldMap();return}if(stopOpen)return;if(atmOpen){if(k==='escape'||k==='e')closeATM();return}if(shopOpen){if(k==='escape'||k==='b')closeShop();return}keys[k]=true;if(e.repeat)return;if((k==='escape'||k==='p')&&mapOpen){closeWorldMap();return}if(k==='p'&&active){openWorldMap();return}if(k==='escape'&&active)pause();if(!active)return;if(k==='f1'){e.preventDefault();$('controlsHUD').hidden=!$('controlsHUD').hidden;return}if(k==='f2'){e.preventDefault();$('debugHUD').hidden=!$('debugHUD').hidden;return}if(k==='m'){$('sound').onclick();return}if(k==='1')answerDirection(true);if(k==='2')answerDirection(false);if(k==='j')punch();if(k==='f')enter();if(k==='e')interactAction();if(k==='k'){let t=nearbyATM();if(t)openATM(t);else notice('Walk up to an ATM first')}if(k==='g')talk();if(k==='v'){cameraMode=(cameraMode+1)%3;notice(['Follow camera','Close camera','Wide camera'][cameraMode])}if(k==='b')openShop();if(k==='c')cycleOutfit();if(k==='q')serviceAction('refill');if(k==='r')serviceAction('repair');if(k==='t')emergencyTow();if(k==='h'){horn();let nearby=cars.find(c=>c!==ride&&c.ai&&Math.hypot(c.x-player.x,c.z-player.z)<12);if(nearby)speak(pick(lines),nearby.type==='Tuk-tuk'?'Tuk-tuk wala':'Driver',nearby);else reactLocal(player.x,player.z)}if(k===' '&&!ride&&jump===0)jump=.64});
document.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);window.addEventListener('blur',()=>keys={});
canvas.addEventListener('click',e=>{if(mobileMode||!active||shopOpen||stopOpen||mapOpen||atmOpen||orientationBlocked||e.button!==0)return;if(canvas.requestPointerLock&&document.pointerLockElement!==canvas){try{canvas.requestPointerLock()?.catch?.(()=>{})}catch(err){}}if(!ride)punch()});document.addEventListener('mousemove',e=>{if(!mobileMode&&active&&!mapOpen&&!shopOpen&&!stopOpen&&!atmOpen&&(document.pointerLockElement===canvas||e.buttons===1)){yaw-=(e.movementX||0)*.004;cameraPitch=clamp(cameraPitch+(e.movementY||0)*.004,-.09,1.13)}});
function pause(){if(atmOpen)closeATM();if(mapOpen)closeWorldMap();if(active)persist();active=false;keys={};resetTouch();syncMobileUI();$('menu').hidden=false;$('hud').hidden=true;$('start').firstChild.textContent='CONTINUE GAME ';$('reset').hidden=false;if(document.pointerLockElement)document.exitPointerLock();if(gain)gain.gain.value=0;silenceAmbient();stopStreet();clearSpeech()}
$('start').onclick=()=>{if(orientationBlocked)return;active=true;sessionStarted=true;quality=Number($('quality').value);fpsCap=Number($('fpsLimit').value)||30;adaptiveScale=1;resize();$('menu').hidden=true;$('hud').hidden=false;missionHUD();vehicleHUD();socialHUD();initAudio();syncMobileUI();notice('Welcome to Senthal • E: jobs / ATM · B: shop')};$('pause').onclick=pause;$('sound').onclick=()=>{muted=!muted;$('sound').textContent='Sound: '+(muted?'OFF':'ON');if(muted){stopStreet();clearSpeech();}if(!muted)initAudio()};
let adaptiveScale=1,fpsCap=30;function resize(){let scale=(mobileMode?(quality>=1.2?Math.min(1.8,Math.max(1.35,devicePixelRatio)):quality>=1?1.25:quality):Math.min(quality,Math.max(1.2,devicePixelRatio)))*adaptiveScale;if(mobileMode)scale=Math.min(scale,1800/Math.max(innerWidth,innerHeight));canvas.width=Math.max(320,Math.round(innerWidth*scale));canvas.height=Math.max(180,Math.round(innerHeight*scale));gl.viewport(0,0,canvas.width,canvas.height)}window.addEventListener('resize',resize);resize();gl.enable(gl.DEPTH_TEST);
// Mobile: simultaneous movement, pedals and camera drag. Hold actions release on pointer cancellation.
let touchStickId=null,touchCameraId=null,touchDX=0,touchDY=0,touchCamX=0,touchCamY=0,touchModeState=null,touchHoldById=new Map(),touchWritten=new Set(),touchHintUntil=0;
function resetTouch(){if(!mobileMode)return;for(let k of touchWritten)keys[k]=false;touchWritten.clear();touchStickId=null;touchCameraId=null;touchDX=touchDY=0;for(let [id,v] of touchHoldById){v.button.classList?.remove('held')}touchHoldById.clear();let knob=$('stickKnob');if(knob)knob.style.transform='translate(0,0)';}
function touchAllowed(){return mobileMode&&active&&!orientationBlocked&&!stopOpen&&!shopOpen&&!mapOpen&&!atmOpen}
function syncMobileUI(){if(!mobileMode)return;let state=!touchAllowed()?'hidden':ride?'drive':'walk';if(state!==touchModeState){resetTouch();touchModeState=state;if(state!=='hidden'&&clock<8)touchHintUntil=clock+3;$('mobileControls').hidden=state==='hidden';$('touchWalk').hidden=state!=='walk';$('touchDrive').hidden=state!=='drive';$('touchEnter').textContent=ride?'Exit':'Enter';$('touchEnter').setAttribute('aria-label',ride?'Exit vehicle':'Enter vehicle');$('touchExtras').hidden=true;$('touchMore').setAttribute('aria-expanded','false')}if(state!=='hidden')$('touchCameraHint').hidden=clock>touchHintUntil;}
function applyTouchKeys(){if(!mobileMode)return;for(let k of touchWritten)keys[k]=false;touchWritten.clear();if(!touchAllowed())return;let wanted=new Set();if(touchDX<-.20)wanted.add('a');if(touchDX>.20)wanted.add('d');if(!ride){if(touchDY<-.20)wanted.add('w');if(touchDY>.20)wanted.add('s')}for(let v of touchHoldById.values())wanted.add(v.key);for(let k of wanted){keys[k]=true;touchWritten.add(k)}}
function updateOrientation(){if(!mobileMode)return;let blocked=innerHeight>innerWidth;if(blocked!==orientationBlocked){orientationBlocked=blocked;resetTouch();keys={};if(blocked){silenceAmbient();stopStreet();clearSpeech();if(gain)gain.gain.value=0}else if(active)touchHintUntil=clock+3;last=0} $('rotateGate').hidden=!orientationBlocked;syncMobileUI();resize()}
function joystickPosition(e){let stick=$('touchStick'),r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,radius=Math.max(1,r.width*.32),d=Math.hypot(dx,dy),m=d>radius?radius/d:1;touchDX=dx*m/radius;touchDY=dy*m/radius;$('stickKnob').style.transform='translate('+Math.round(dx*m)+'px,'+Math.round(dy*m)+'px)'}
function touchAction(id,fn){$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(touchAllowed())fn()})}
function touchHold(id,key){let button=$(id);button.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!touchAllowed())return;button.setPointerCapture?.(e.pointerId);touchHoldById.set(e.pointerId,{key,button});button.classList.add('held');applyTouchKeys()});let release=e=>{let entry=touchHoldById.get(e.pointerId);if(entry){touchHoldById.delete(e.pointerId);entry.button.classList.remove('held');applyTouchKeys()}};for(let ev of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(ev,release)}
function setupMobile(){
 if(!mobileMode)return;document.body.classList.add('mobileGame');$('menuHint').textContent='Landscape touch controls · drag to look';
 let stick=$('touchStick');stick.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!touchAllowed()||touchStickId!==null)return;touchStickId=e.pointerId;stick.setPointerCapture?.(e.pointerId);joystickPosition(e);applyTouchKeys()});stick.addEventListener('pointermove',e=>{if(e.pointerId===touchStickId){e.preventDefault();joystickPosition(e);applyTouchKeys()}});for(let ev of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(ev,e=>{if(e.pointerId===touchStickId){touchStickId=null;touchDX=touchDY=0;$('stickKnob').style.transform='translate(0,0)';applyTouchKeys()}});
 canvas.addEventListener('pointerdown',e=>{if(!touchAllowed()||e.pointerType==='mouse'||touchCameraId!==null)return;e.preventDefault();touchCameraId=e.pointerId;touchCamX=e.clientX;touchCamY=e.clientY;canvas.setPointerCapture?.(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(e.pointerId!==touchCameraId||!touchAllowed())return;e.preventDefault();yaw-=(e.clientX-touchCamX)*.009;cameraPitch=clamp(cameraPitch+(e.clientY-touchCamY)*.007,-.09,1.13);touchCamX=e.clientX;touchCamY=e.clientY;$('touchCameraHint').hidden=true;touchHintUntil=0});
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(e.pointerId===touchCameraId)touchCameraId=null});
 touchHold('touchRun','shift');touchHold('touchThrottle','w');touchHold('touchReverse','s');touchHold('touchBrake',' ');
 touchAction('touchJump',()=>{if(!ride&&jump===0)jump=.64});touchAction('touchPunch',punch);touchAction('touchEnter',()=>{resetTouch();enter();syncMobileUI()});touchAction('touchInteract',interactAction);
 touchAction('touchTalk',talk);touchAction('touchShop',()=>{resetTouch();openShop();syncMobileUI()});touchAction('touchHorn',horn);touchAction('touchView',()=>{cameraMode=(cameraMode+1)%3});touchAction('touchOutfit',cycleOutfit);touchAction('touchMute',()=>$('sound').onclick());
 touchAction('touchMore',()=>{let e=$('touchExtras');e.hidden=!e.hidden;$('touchMore').setAttribute('aria-expanded',String(!e.hidden))});
 window.addEventListener('resize',updateOrientation);window.addEventListener('orientationchange',()=>setTimeout(updateOrientation,80));window.addEventListener('blur',resetTouch);document.addEventListener('contextmenu',e=>{if(active)e.preventDefault()});updateOrientation()
}
// Local progress uses browser storage only. No login or server.
const saveKey='gtb-v03-progress',startingMoney=20000,startingBank=10000;
const outfits=[{name:'Classic',shirt:'#d19d43',pants:'#34454b'},{name:'Black & Denim',shirt:'#34383f',pants:'#476d8c'},{name:'Desi Kurta',shirt:'#e6d8bd',pants:'#a59b87'},{name:'Streetwear',shirt:'#9b423e',pants:'#262e35'},{name:'Green Casual',shirt:'#5f9274',pants:'#c6b595'}];let outfit=0,ownedOutfits=[0];
let ownedVehicles=[],money=startingMoney,bankBalance=startingBank,robbedAtms={},completed=0,wanted=0,police=null,lastCrime=-100,caughtFor=0,evadeFor=0,job=null,jobStage=0;
const baseJob={x:-136,z:-386,name:'Faizan Enterprises'};const oldBaseJob={x:22,z:26,name:'Garage'};
const jobs=[
 {title:'Chai Pe Charcha',description:'Collect chai from the bazaar, then deliver it to the station.',pickup:{x:-42,z:-11,name:'Chai stall'},drop:{x:45,z:-11,name:'Railway station'},reward:120,pickupLine:'भैया, चाय गरम है, गाड़ी धीरे चलाना!'},
 {title:'Station Express',description:'Collect a passenger at the station and drop them at the bazaar in a tuk-tuk.',pickup:{x:45,z:-11,name:'Railway station'},drop:{x:-56,z:11,name:'Bazaar'},reward:180,vehicle:'Tuk-tuk',pickupLine:'भैया मीटर से चलेंगे ना? एकदम आराम से!'},
 {title:'Samosa Delivery',description:'Pick up samosas in the bazaar and take them back to the garage.',pickup:{x:-60,z:11,name:'Samosa cart'},drop:{x:22,z:26,name:'Garage'},reward:150,pickupLine:'समोसे गिन लेना, रास्ते में खुद मत खा जाना!'},
 {title:'Gaon Ki Delivery',description:'Collect a package at the garage and take it to Rampur Gaon.',pickup:{x:22,z:26,name:'Garage'},drop:{x:13,z:119,name:'Rampur Gaon'},reward:230,pickupLine:'भैया, गांव में पहुंचा देना, रास्ते में भैंसों का ध्यान रखना!'},
 {title:'Dhaba Express',description:'Collect food at the highway dhaba and deliver to the railway station.',pickup:{x:133,z:9,name:'Highway dhaba'},drop:{x:45,z:-11,name:'Station'},reward:220,pickupLine:'पराठे गरम हैं, रास्ते में गाय को मत खिला देना!'}
];
for(let r of addaRoutes)jobs.push({title:r.name+' Adda Service',description:'Carry passengers from the tuk-tuk adda to the '+r.name+' route stop.',pickup:{x:44,z:-10,name:'Tuk-tuk adda'},drop:{x:r.stop.x,z:r.stop.z,name:r.name+' route stop'},reward:r.fare*2,vehicle:'Tuk-tuk',transport:true,pickupLine:r.hi+' जाना है भैया, जल्दी चलो!'})
const townJobStart=jobs.length;
const taskRows=[['Samosa Delivery',80,0,8,null],['Kirana Delivery',100,7,19,null],['Mela Sawari',150,12,29,'Tuk-tuk'],['Station Express',200,22,12,'Tuk-tuk'],['Scooter Delivery',500,11,14,'Scooter'],['Workshop Delivery',300,24,11,'Scooter'],['Mazdoor Express',150,1,22,'Tuk-tuk']];
for(let [title,reward,start,end,vehicle] of taskRows){let a=senthalNodes[start],b=senthalNodes[end];if(start===0)a=senthalShops.find(s=>s.kind===0)||senthalNodes[8];if(start===7)a=senthalShops.find(s=>s.kind===7)||a;jobs.push({townJob:true,title,description:'Collect at the yellow marker and deliver to the next marker.',pickup:{x:a.x,z:a.z,name:start===11?'Faizan Enterprises':start===12?'Railway station':'Pickup point'},drop:{x:b.x,z:b.z,name:end===11?'Faizan Enterprises':end===12?'Railway station':senthalPlaces.find(p=>p.node===end)?.name||'Delivery point'},reward,vehicle,transport:vehicle==='Tuk-tuk',pickupLine:'भैया, जल्दी पहुँचा देना यार! रास्ते में संभल के जाना।'})}
for(let i=0;i<7;i++){let j=jobs[townJobStart+i],alt=senthalNodes[[15,18,24,29,8,11,10][i]];jobs.push({...j,title:j.title+' • Local',drop:{x:alt.x,z:alt.z,name:senthalPlaces.find(p=>p.node===alt.i)?.name||'Local stop'}})}
function gameSnapshot(){return {format:'GTB-save-1',graphicsVersion:2,money,bankBalance,robbedAtms:{...robbedAtms},completed,outfit,ownedVehicles,ownedOutfits,position:{x:player.x,z:player.z,a:player.a},yaw,cameraPitch,stamina,health,jobIndex:job?jobs.indexOf(job):-1,jobStage:job?jobStage:0,vehicle:ride?{type:ride.type,x:ride.x,z:ride.z,a:ride.a,energy:ride.energy,condition:ride.condition,color:ride.color,bodyStyle:ride.bodyStyle}:null,gameHour,weather,weatherRemaining:Math.max(0,weatherAt-clock),weatherVisual:{cloudShade,cloudCoverage,rainIntensity},muted,quality,fpsCap,cameraMode}}
function persist(){try{localStorage.setItem(saveKey,JSON.stringify(gameSnapshot()));return true}catch(e){return false}}
function applySave(data){
 if(!data||typeof data!=='object')return false;cashDrops.length=0;
 const num=(v,fallback,min,max)=>Number.isFinite(Number(v))?clamp(Number(v),min,max):fallback;
 money=Math.floor(num(data.money,0,0,1e9));bankBalance=Math.floor(num(data.bankBalance,startingBank,0,1e9));robbedAtms={};if(data.robbedAtms&&typeof data.robbedAtms==='object')for(let atm of atms){let until=Number(data.robbedAtms[atm.id]);if(Number.isFinite(until)&&until>Date.now())robbedAtms[atm.id]=Math.min(until,Date.now()+300000)}completed=Math.floor(num(data.completed,0,0,1e6));outfit=Math.floor(num(data.outfit,0,0,outfits.length-1));ownedOutfits=Array.isArray(data.ownedOutfits)?[...new Set([0,...data.ownedOutfits.filter(n=>Number.isInteger(n)&&n>=0&&n<outfits.length),outfit])]:[0,outfit];
 if(data.format!=='GTB-save-1')return true;
 ownedVehicles=Array.isArray(data.ownedVehicles)?data.ownedVehicles.filter(v=>v&&['Scooter','Tuk-tuk','Bike','Car'].includes(v.type)&&/^#[a-f0-9]{6}$/i.test(v.color||'')).slice(0,12):[];for(let c of cars.filter(c=>c.purchased)){cars.splice(cars.indexOf(c),1)}for(let [i,v] of ownedVehicles.entries()){let p=ownedParking(i);if(safe(p.x,p.z,.5)){let c=makeCar(p.x,p.z,0,v.type,false);Object.assign(c,{color:v.color,purchased:true})}}clearWanted();argument=null;for(let p of people)p.angryUntil=0;if(ride){ride.s=0;ride=null}let p=data.position;if(p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&safe(p.x,p.z,.4)){player.x=p.x;player.z=p.z;player.a=num(p.a,0,-1e5,1e5)}else respawn();
 yaw=num(data.yaw,player.a,-1e5,1e5);cameraPitch=num(data.cameraPitch,.30,-.09,1.13);stamina=num(data.stamina,100,0,100);health=num(data.health,100,1,100);exhausted=false;
 let index=Math.floor(num(data.jobIndex,-1,-1,jobs.length-1));job=index>=0?jobs[index]:null;jobStage=job?Math.max(1,Math.min(2,Math.floor(num(data.jobStage,1,1,2)))):0;
 gameHour=num(data.gameHour,8,0,23.99);weather=['Clear','Cloudy','Rain'].includes(data.weather)?data.weather:'Clear';setWeatherVisual(weather);weatherAt=clock+num(data.weatherRemaining,weatherDuration(weather),1,600);if(data.weatherVisual&&typeof data.weatherVisual==='object'){cloudShade=num(data.weatherVisual.cloudShade,cloudShade,.67,1);cloudCoverage=num(data.weatherVisual.cloudCoverage,cloudCoverage,.35,1);rainIntensity=num(data.weatherVisual.rainIntensity,rainIntensity,0,1)}updateWeather(0);
 muted=Boolean(data.muted);$('sound').textContent='Sound: '+(muted?'OFF':'ON');quality=data.graphicsVersion===2&&[.65,.85,1,1.2].includes(data.quality)?data.quality:1.2;$('quality').value=String(quality);fpsCap=data.fpsCap===60?60:30;$('fpsLimit').value=String(fpsCap);cameraMode=Math.floor(num(data.cameraMode,0,0,2));
 let v=data.vehicle;if(v&&['Car','Tuk-tuk','Scooter','Bike','Bus','Truck'].includes(v.type)&&Number.isFinite(v.x)&&Number.isFinite(v.z)&&safe(v.x,v.z,1)){
 let c=cars.find(c=>!c.ai&&!c.police&&c.type===v.type&&Math.hypot(c.x-v.x,c.z-v.z)<3)||makeCar(v.x,v.z,0,v.type,false);c.x=v.x;c.z=v.z;c.a=num(v.a,0,-1e5,1e5);c.energy=num(v.energy,100,0,100);c.condition=num(v.condition,100,0,100);c.s=0;if(/^#[0-9a-f]{6}$/i.test(v.color||''))c.color=v.color;if(['sedan','hatch','utility'].includes(v.bodyStyle))c.bodyStyle=v.bodyStyle;ride=c;player.x=c.x;player.z=c.z;player.a=c.a}
 return true
}
function restore(){try{let data=JSON.parse(localStorage.getItem(saveKey)||'null');return data?applySave(data):false}catch(e){return false}}
function saveStatus(message){$('saveStatus').textContent=message}
function saveNow(){saveStatus(persist()?'Progress saved on this browser.':'Local storage unavailable — export your save instead.')}
function downloadSave(){let blob=new Blob([JSON.stringify(gameSnapshot(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='GTB-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);saveStatus('Save exported. Keep this file to move between versions.')}
async function importSave(file){if(!file)return;try{if(file.size>100000)throw Error('File too large');let data=JSON.parse(await file.text());if(data.format!=='GTB-save-1'||!applySave(data))throw Error('Invalid save');sessionStarted=true;persist();missionHUD();vehicleHUD();socialHUD();$('start').firstChild.textContent='CONTINUE GAME ';$('reset').hidden=false;saveStatus('Save imported successfully.');resize()}catch(e){saveStatus('Could not import: invalid GTB save file.')}finally{$('savePicker').value=''}}
const servicePoints=[{...senthalShowroom},{x:22,z:22,name:'Home garage'},{x:142,z:-15,name:'Highway service stop'}];
function nearService(){return servicePoints.find(p=>Math.hypot(p.x-player.x,p.z-player.z)<12)}
function electric(c){return c.type==='Tuk-tuk'||c.type==='Scooter'}
function cycleOutfit(){if(ride)return notice('Get out of the vehicle first');if(Math.hypot(player.x-22,player.z-22)>8&&Math.hypot(player.x-senthalShowroom.x,player.z-senthalShowroom.z)>8)return notice('Change outfits at the home garage (C)');let next=(outfit+1)%outfits.length,cost=60+next*20;if(!ownedOutfits.includes(next)){if(money<cost)return notice('Outfit costs ₹'+cost+' — earn money from jobs');money-=cost;ownedOutfits.push(next)}outfit=next;persist();notice('Outfit: '+outfits[outfit].name)}
function serviceAction(kind){if(stopOpen||!active||!ride)return notice('Enter a vehicle first');let spot=nearService();if(!spot)return notice('Visit the garage or highway service stop');if(Math.abs(ride.s)>1)return notice('Stop the vehicle first');let field=kind==='refill'?'energy':'condition',label=kind==='refill'?(electric(ride)?'Battery':'Fuel'):'Condition';
 let deficit=100-ride[field];if(deficit<.5)return notice(label+' is already full');let cost=Math.max(1,Math.ceil(deficit*(kind==='refill'?.8:1.15)));
 if(money>=cost){money-=cost;ride[field]=100;persist();notice(label+' restored · ₹'+cost)}
 else if((spot.name==='Home garage'||spot.name==='Faizan Enterprises')&&ride[field]<30){ride[field]=30;notice('Emergency '+label.toLowerCase()+' restored to 30% — free at home')}
 else notice('Not enough game money. Earn rewards from jobs.');vehicleHUD();
}
function emergencyTow(){if(stopOpen||!active||!ride)return;if(ride.energy>1&&ride.condition>5)return notice('Tow is only available for stranded vehicles');
 let c=ride,spots=player.z<-245?[[-136,-386],[-141,-385],[-132,-385]]:[[22,24],[19,20],[26,20],[23,17],[22,28]],p=spots.find(([x,z])=>safe(x,z,.9)&&!cars.some(o=>o!==c&&Math.hypot(o.x-x,o.z-z)<2.5))||[22,29.5];
 c.x=p[0];c.z=p[1];c.a=0;c.s=0;c.energy=Math.max(c.energy,20);c.condition=Math.max(c.condition,25);player.x=c.x;player.z=c.z;yaw=0;notice('Workshop tow complete — emergency service applied');vehicleHUD()
}
function vehicleHUD(){let show=Boolean(ride);$('vehicleCare').hidden=!show;if(!show)return;let c=ride,energy=Math.round(c.energy),condition=Math.round(c.condition),spot=nearService();$('conditionRow').hidden=condition>=98&&!spot;
 $('energyType').textContent=electric(c)?'Battery':'Fuel';$('energyValue').textContent=energy+'%';$('conditionValue').textContent=condition+'%';$('energyBar').value=energy;$('conditionBar').value=condition;
 $('careButtons').hidden=!spot;$('chargeBtn').textContent=(electric(c)?'Q · Charge':'Q · Refuel')+' ₹'+Math.ceil((100-c.energy)*.8);$('repairBtn').textContent='R · Repair ₹'+Math.ceil((100-c.condition)*1.15);$('chargeBtn').disabled=c.energy>=99.9;$('repairBtn').disabled=c.condition>=99.9;$('towBtn').hidden=c.energy>1&&c.condition>5;
 $('careHint').textContent=spot?spot.name+' · Stop to service':energy<=12?'Low '+(electric(c)?'battery':'fuel')+'! Visit service.':condition<=25?'Heavy damage · Visit service':'';
}
$('chargeBtn').onclick=()=>serviceAction('refill');$('repairBtn').onclick=()=>serviceAction('repair');$('towBtn').onclick=emergencyTow;
let stamina=100,exhausted=false,shopOpen=false,currentShop=null,atmOpen=false,currentATM=null,shopMethod='cash',nextBanter=15,reply=null;
const foodMenus={
 0:[{name:'Samosa (3)',price:20,boost:40},{name:'Pakodi plate',price:20,boost:42}],
 1:[{name:'Fruit cup',price:18,boost:36},{name:'Banana',price:8,boost:18}],
 2:[{name:'Masala chai',price:10,boost:22},{name:'Chai & biscuit',price:16,boost:32}],
 3:[{name:'Golgappe',price:20,boost:38},{name:'Aloo chaat',price:25,boost:50}],
 6:[{name:'Paratha',price:30,boost:60},{name:'Chai',price:12,boost:25}],7:[{name:'Biscuit',price:10,boost:20},{name:'Namkeen',price:20,boost:30}],8:[{name:'Milk',price:20,boost:35},{name:'Paneer',price:40,boost:55}],9:[{name:'Vegetables',price:25,boost:30}],10:[{name:'Samosa (3)',price:20,boost:45}]
};
const snackShops=stalls.filter(s=>foodMenus[s.kind]).map(s=>({...s,name:shops[s.kind]}));snackShops.push({name:'Desi Dhaba',kind:6,x:133,z:12.5},...senthalShops);
const vehicleStock=[{name:'Electric Scooter',type:'Scooter',price:750,color:'#b82f2b'},{name:'E-Rickshaw',type:'Tuk-tuk',price:1400,color:'#338b88'},{name:'Motorbike',type:'Bike',price:1800,color:'#3c7093'},{name:'City Car',type:'Car',price:2500,color:'#e0d6be'}];function ownedParking(i){return {x:-147+(i%4)*4,z:-391-Math.floor(i/4)*3}}
function nearbyShop(){if(Math.hypot(player.x-senthalShowroom.x,player.z-senthalShowroom.z)<7)return {...senthalShowroom,kind:'vehicles'};return snackShops.filter(s=>Math.hypot(s.x-player.x,s.z-player.z)<4.2).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0]}
function nearbyPerson(){let best=null,dist=3.1;for(let p of people){if(p.impact||p.onboard||p.angryUntil>clock)continue;let d=Math.hypot(p.x-player.x,p.z-player.z);if(d<dist){best=p;dist=d}}return best}
const shopPitches={
 0:['भैया क्या लोगे? आ जाओ, समोसे गरम हैं!','गरम गरम समोसे पकौड़ी! भैया इधर आओ!','समोसा ले लो भाई, चटनी मुफ्त!'],
 1:['भैया फल ले लो! मीठे संतरे, ताजे केले!','सेब ले लो भैया, एकदम बढ़िया!','आओ भाई, फल चख के देखो!'],
 2:['चाय चाय! गरम मसाला चाय!','भैया, चाय पियोगे? बिस्कुट भी हैं!','आओ भाई, एक कप चाय हो जाए!'],
 3:['भैया गोलगप्पे खाओ! तीखा या मीठा?','चाट ले लो भैया, एकदम चटपटी!','आओ भाई, गोलगप्पे में पानी भर दूं?'],
 6:['भैया, गरम पराठे और चाय तैयार हैं!','ढाबे पर आ जाओ, खाना गरम है!'],7:['आओ भैया, किराने का सामान ले जाओ!','बिस्कुट नमकीन सब है यार!'],8:['ताजा दूध पनीर ले लो भैया!','ताजा पनीर है भैया, सुबह का बना हुआ!'],9:['आलू प्याज ले लो!','अरे भैया, ताजा सब्जी है!']
};
const shopChats={
 0:['भैया दो समोसे देना, चटनी ज्यादा।','दो समोसे तैयार! चटनी पूरी मिलेगी।'],
 1:['भैया केले कितने के दिए?','एकदम ताजे हैं भैया, ले जाओ!'],
 2:['एक चाय देना, चीनी कम।','ठीक है भैया, चाय तैयार है!'],
 3:['भैया थोड़ा कम तीखा देना।','अरे भैया, पानी अलग कर देता हूं!'],
 6:['एक पराठा लगा दो और चाय।','बैठो भैया, अभी गरम गरम लाया!']
};
let nextVendor=3,lastVendor=null;
function vendorTick(){if(clock<nextVendor||argument||clock<speechAt||ride)return;let shop=snackShops.find(s=>Math.hypot(s.x-player.x,s.z-player.z)<8.5);if(!shop)return;let v=people.find(p=>p.vendor&&!p.impact&&p.vendorKind===shop.kind&&Math.hypot(p.x-shop.x,p.z-shop.z)<3),customer=people.find(p=>p.customer&&!p.impact&&Math.hypot(p.x-shop.x,p.z-shop.z)<3);if(!v&&shop.kind!==6)return;let source=v||shop;nextVendor=clock+rand(16,26);if(customer&&Math.random()<.42){let pair=shopChats[shop.kind]||['भैया, कितने का है?','सही रेट है भैया, ले जाओ!'];localSequence(source,[{text:pair[0],who:'Customer',profile:customer},{text:pair[1],who:'Dukandaar',profile:v}])}else localSequence(source,[{text:pick(shopPitches[shop.kind]||talkBank.Dukandaar),who:'Dukandaar',profile:v}]);lastVendor=shop}
function talk(){if(ride)return notice('Get out to talk to people');let p=nearbyPerson();if(!p)return notice('Move near a person and press G');if(clock-(p.lastTalk??-100)<4)return notice('Give them a moment!');let shop=nearbyShop(),bank=p.worker?['भैया मकान बनवाना है क्या?','टंकी फिटिंग करवानी हो तो बताना!','काम करवा लो भैया, सही रेट लगाएंगे!']:p.vendor?(shopPitches[p.vendorKind]||talkBank.Dukandaar):talkBank[p.role]||talkBank.Local,choices=bank.filter(v=>v!==p.previousLine);let line=pick(choices);p.lastTalk=clock;p.previousLine=line;p.pause=2.7;p.a=Math.atan2(player.x-p.x,player.z-p.z);speechAt=0;speak(line,p.role||'Local',p)}
const bankMoney=n=>'₹'+Math.floor(n).toLocaleString('en-IN');
function nearbyATM(){if(ride)return null;return atms.filter(t=>Math.hypot(t.x-player.x,t.z-player.z)<3.4&&clearSight(player.x,player.z,t.x,t.z)).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0]||null}
function interactAction(){if(!active||stopOpen||shopOpen||atmOpen||mapOpen)return;let m=marker();let atm=nearbyATM(),jobDist=Math.hypot(player.x-m.x,player.z-m.z);if(atm&&(jobDist>4||Math.hypot(player.x-atm.x,player.z-atm.z)<jobDist))return openATM(atm);return interactJob()}
function openATM(atm){if(!active||ride||atmOpen||shopOpen||stopOpen||mapOpen||nearbyATM()!==atm)return;atmOpen=true;currentATM=atm;keys={};resetTouch();if(document.pointerLockElement)document.exitPointerLock();silenceAmbient();stopStreet();clearSpeech();$('atmDialog').hidden=false;$('atmLocation').textContent=atm.name;$('atmFeedback').textContent='Choose a virtual cash transaction.';$('atmRobConfirm').hidden=true;renderATM();syncMobileUI()}
function renderATM(){if(!currentATM)return;$('atmCash').textContent=bankMoney(money);$('atmBank').textContent=bankMoney(bankBalance);for(let amount of [500,1000,5000]){$('withdraw'+amount).disabled=bankBalance<amount;$('deposit'+amount).disabled=money<amount}let wait=Math.max(0,(robbedAtms[currentATM.id]||0)-Date.now());$('atmRob').disabled=wait>0;$('atmRob').textContent=wait>0?'Arcade heist unavailable — cooldown':'Arcade heist';}
function atmTransfer(amount,deposit=false){if(!atmOpen||!currentATM||![500,1000,5000].includes(amount))return false;if(deposit?money<amount:bankBalance<amount){$('atmFeedback').textContent='Insufficient funds.';return false}if(deposit){money-=amount;bankBalance+=amount}else{bankBalance-=amount;money+=amount}persist();missionHUD();renderATM();$('atmFeedback').textContent=(deposit?'Deposited ':'Withdrawn ')+bankMoney(amount)+' successfully.';return true}
function closeATM(){if(!atmOpen)return;atmOpen=false;currentATM=null;$('atmDialog').hidden=true;$('atmRobConfirm').hidden=true;keys={};last=0;nextStreet=clock+1.3;speechAt=0;syncMobileUI()}
function arcadeATMHeist(){if(!atmOpen||!currentATM||$('atmRobConfirm').hidden)return false;let t=currentATM;if((robbedAtms[t.id]||0)>Date.now())return false;let witnesses=people.filter(p=>!p.onboard&&!p.impact&&Math.hypot(p.x-player.x,p.z-player.z)<18&&clearSight(p.x,p.z,player.x,player.z));let caught=Boolean(witnesses.length||policeWitness(player.x,player.z));let loot=Math.floor(rand(400,1501)/50)*50;robbedAtms[t.id]=Date.now()+300000;money+=loot;closeATM();if(caught){raiseWanted();let p=witnesses.sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0];if(p){p.pause=4;p.a=Math.atan2(player.x-p.x,player.z-p.z);argument=null;localSequence(p,[{text:streetClips.crowd.line,who:p.role||'Local',profile:p},{text:'अरे चोर! एटीएम लूट लिया! पुलिस बुलाओ भैया!',who:p.role||'Local',profile:p}],true)}notice('ATM heist +'+bankMoney(loot)+' • Witness reported you! Police alerted!')}else notice('ATM heist +'+bankMoney(loot)+' • No witness spotted you');persist();missionHUD();return true}
for(let amount of [500,1000,5000]){$('withdraw'+amount).onclick=()=>atmTransfer(amount);$('deposit'+amount).onclick=()=>atmTransfer(amount,true)}
$('atmClose').onclick=closeATM;$('atmRob').onclick=()=>{if(atmOpen&&currentATM&&!$('atmRob').disabled)$('atmRobConfirm').hidden=false};$('atmRobCancel').onclick=()=>{$('atmRobConfirm').hidden=true};$('atmRobGo').onclick=arcadeATMHeist;
function paymentFunds(){return shopMethod==='upi'?bankBalance:money}
function chargeShop(price){if(!Number.isInteger(price)||price<0||paymentFunds()<price)return false;if(shopMethod==='upi')bankBalance-=price;else money-=price;return true}
$('payByCash').onclick=()=>{shopMethod='cash';renderShop()};$('payByUPI').onclick=()=>{shopMethod='upi';renderShop()};
function openShop(){if(ride)return notice('Get out to visit the shop');let shop=nearbyShop();if(!shop)return notice('Walk up to a store, food stall or showroom');currentShop=shop;shopOpen=true;shopMethod='cash';keys={};resetTouch();if(document.pointerLockElement)document.exitPointerLock();silenceAmbient();$('shopDialog').hidden=false;$('shopName').textContent=shop.name;$('shopGreeting').textContent='“'+pick(shopPitches[shop.kind]||talkBank.Dukandaar)+'”';$('shopFeedback').textContent=shop.kind==='vehicles'?'Pay with virtual cash or UPI. Your vehicle is saved.':'Game snacks restore stamina.';renderShop()}
function renderShop(){if(!currentShop)return;$('shopCash').textContent=bankMoney(money);$('shopBank').textContent=bankMoney(bankBalance);$('payByCash').setAttribute('aria-pressed',String(shopMethod==='cash'));$('payByUPI').setAttribute('aria-pressed',String(shopMethod==='upi'));$('shopItems').replaceChildren();if(currentShop.kind==='vehicles'){for(let item of vehicleStock){let button=document.createElement('button');button.textContent=item.name;let price=document.createElement('span');price.textContent='₹'+item.price;button.appendChild(price);button.disabled=paymentFunds()<item.price||ownedVehicles.length>=12;button.onclick=()=>buyVehicle(item);$('shopItems').appendChild(button)}return}for(let item of foodMenus[currentShop.kind]||[]){let button=document.createElement('button');button.textContent=item.name+' · +'+item.boost+' stamina';let price=document.createElement('span');price.textContent='₹'+item.price;button.appendChild(price);button.disabled=paymentFunds()<item.price;button.onclick=()=>buySnack(item);$('shopItems').appendChild(button)}}
function buyVehicle(item){if(!shopOpen||currentShop?.kind!=='vehicles'||!vehicleStock.includes(item)||paymentFunds()<item.price||ownedVehicles.length>=12)return;let p=ownedParking(ownedVehicles.length);if(!safe(p.x,p.z,.5)||cars.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<2)){let n=senthalNodes[11];p={x:n.x+5+ownedVehicles.length*.6,z:n.z+5};if(!safe(p.x,p.z,.5))return notice('Parking full, move a vehicle first')}if(!chargeShop(item.price))return;ownedVehicles.push({type:item.type,color:item.color});let c=makeCar(p.x,p.z,0,item.type,false);Object.assign(c,{color:item.color,purchased:true});persist();$('shopFeedback').textContent=item.name+' purchased via '+(shopMethod==='upi'?'UPI':'cash')+'! Parked near showroom.';renderShop();missionHUD()}
function buySnack(item){if(!shopOpen||!currentShop||!foodMenus[currentShop.kind]?.includes(item)||paymentFunds()<item.price)return;if(!chargeShop(item.price))return;stamina=Math.min(100,stamina+item.boost);persist();$('shopFeedback').textContent='Paid via '+(shopMethod==='upi'?'UPI':'cash')+' • Enjoy your '+item.name+'! Stamina '+Math.round(stamina)+'%';renderShop();socialHUD();missionHUD()}
function closeShop(){shopOpen=false;currentShop=null;$('shopDialog').hidden=true;keys={};speechAt=0;notice('Back to the streets')}
$('closeShop').onclick=closeShop;
function socialHUD(){let p=nearbyPerson(),s=nearbyShop();$('healthRow').hidden=health>=99.5;$('staminaRow').hidden=stamina>=99.5;$('social').hidden=health>=99.5&&stamina>=99.5;$('socialHint').hidden=Boolean(ride)||!p&&!s;$('healthValue').textContent=Math.round(health)+'%';$('healthBar').value=health;$('staminaValue').textContent=Math.round(stamina)+'%';$('staminaBar').value=stamina;$('socialHint').textContent=ride?'Exit the vehicle to interact':s?'B — Browse '+s.name+(p?' · G Talk':''):p?'G — Talk to '+(p.role||'Local'):'G — Talk · J — Punch · B — Browse shops'}
function socialTick(dt){
 if(!ride&&keys.shift&&(keys.w||keys.a||keys.s||keys.d)&&!exhausted){stamina=Math.max(0,stamina-dt*9);if(stamina<=0)exhausted=true}else{stamina=Math.min(100,stamina+dt*4.5);if(stamina>=20)exhausted=false}
 if(reply&&clock>=reply.at){if(clock>=speechAt-1){speechAt=0;if(reply.source&&Math.hypot(reply.source.x-player.x,reply.source.z-player.z)<16)speak(reply.line,reply.role,reply.source);reply=null}}
 if(clock>nextBanter&&!reply){nextBanter=clock+rand(20,36);let locals=people.filter(p=>Math.hypot(p.x-player.x,p.z-player.z)<13&&!p.crossing&&!p.impact&&!p.onboard);if(locals.length>1&&clock>speechAt){let a=pick(locals),b=pick(locals.filter(p=>p!==a)),lines=pick(banter);if(Math.hypot(a.x-b.x,a.z-b.z)<7){a.pause=8;b.pause=8;a.a=Math.atan2(b.x-a.x,b.z-a.z);b.a=a.a+PI;speak(lines[0],a.role,a);reply={line:lines[1],role:b.role,source:b,at:clock+5.4}}}}
 if(hudDue)socialHUD()
}
const marker=()=>job?(jobStage===1?job.pickup:job.drop):player.z<-245?baseJob:oldBaseJob;
function missionHUD(){let m=marker(),d=Math.ceil(Math.hypot(m.x-player.x,m.z-player.z));$('money').textContent='₹ '+money.toLocaleString('en-IN');$('wanted').hidden=false;$('wanted').setAttribute?.('aria-label','Wanted level '+wanted+' of 5');for(let i=1;i<=5;i++){let star=$('wantedStar'+i),on=i<=wanted;star.textContent=on?'★':'☆';star.classList.toggle('activeStar',on)}$('missionTitle').hidden=!job;$('missionText').hidden=!job;$('missionDistance').hidden=!job&&d>9;$('missionTitle').textContent=job?job.title:'Choose a job';$('missionText').textContent=job?(jobStage===1?'Collect at ':'Deliver to ')+m.name+(job.vehicle?' • '+job.vehicle+' required':''):'Go to the yellow job marker and press E.';$('missionDistance').textContent=d<=4?'E — '+(job?(jobStage===1?'Collect':'Complete job'):'Start job'):m.name+' · '+d+' m';}
function interactJob(){if(!job&&ride?.type==='Tuk-tuk'&&Math.hypot(player.x-47,player.z+10)<22){job=jobs.find(j=>j.transport&&j.title===(ride.routeInfo||ride.streetRoute)?.name+' Adda Service')||pick(jobs.filter(j=>j.transport));jobStage=2;notice(job.title+' — Two passengers boarded!');localSequence(ride,[driverRow('कहां जाओगे भैया? बैठो, जगह है!'),{text:job.pickupLine,who:'Sawari'},{text:'बैठो भैया, चल दिए!',who:'You'}]);persist();return}let m=marker();if(Math.hypot(m.x-player.x,m.z-player.z)>4)return notice('Follow the yellow marker');if(!job){job=pick(player.z<-245?jobs.filter(j=>j.townJob):jobs.filter(j=>!j.townJob));jobStage=1;notice(job.title+' — '+job.description);return}if(job.vehicle&&(!ride||ride.type!==job.vehicle))return notice('Bring a '+job.vehicle+' for this job');if(jobStage===1){jobStage=2;speechAt=0;speak(job.pickupLine,'Customer',m);notice('Pickup complete — follow the yellow marker!');return}if(job.transport&&ride){for(let i=0;i<2;i++){let p={x:ride.x,z:ride.z,a:ride.a,shirt:passengerShirts[i],speed:.8,phase:i,pause:0,role:'Sawari',transport:true};people.push(p);leavePassenger(ride,p)}}money+=job.reward;completed++;notice('Job complete! +₹'+job.reward);speechAt=0;speak('भैया, बढ़िया काम! चाय हमारी तरफ से!','Customer',m);job=null;jobStage=0;persist()}
function raiseWanted(){wanted=Math.min(5,wanted+1);lastCrime=clock;evadeFor=0;caughtFor=0;if(!police){let options=[];for(let road of roads)for(let q of [-84,-42,42,84]){options.push({x:q,z:road+3.8},{x:road+3.8,z:q})}if(player.z<-245){for(let e of senthalEdges){let a=senthalNodes[e.a],b=senthalNodes[e.b];options.push({x:(a.x+b.x)/2,z:(a.z+b.z)/2})}}let p=options.filter(p=>safe(p.x,p.z,1)&&Math.hypot(p.x-player.x,p.z-player.z)>19).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0]||{x:-72,z:30};police=makeCar(p.x,p.z,0,'Car',false);police.police=true;police.color='#3b638b'}notice('Police alerted!')}
function clearWanted(){wanted=0;evadeFor=0;caughtFor=0;if(police){let i=cars.indexOf(police);if(i>=0)cars.splice(i,1);police=null}}
function respawn(){if(ride){ride.s=0;ride=null}player.x=-136;player.z=-386;player.a=0;yaw=0;cameraPitch=.30}
let stopOpen=false,stopFine=0,stopChai=0,checkAt=0;
const officerLines=['चालान तो कटेगा भाई... बाकी थोड़ा खर्चा-पानी देख लो!','कागज़ पूरे हैं? अच्छा, चाय-पानी का इंतज़ाम देख लो, बहुत ड्यूटी है आज!','भैया, नियम तो नियम हैं... बाकी खर्चा-पानी देख लो, समझदार लगते हो!'];
function openPoliceStop(checkpoint=false){
 if(stopOpen)return;stopOpen=true;keys={};resetTouch();if(ride)ride.s=0;if(gain)gain.gain.value=0;silenceAmbient();if(document.pointerLockElement)document.exitPointerLock();
 let level=Math.max(1,wanted);stopFine=100*level;stopChai=35*level;let line=pick(officerLines);
 $('stopTitle').textContent=checkpoint?'Random checking':'Challan time!';
 $('officerLine').textContent='“'+line+'”';$('payFine').textContent='Pay challan — ₹'+stopFine;$('payChai').textContent='Kharcha-paani — ₹'+stopChai;
 $('payFine').disabled=money<stopFine;$('payChai').disabled=money<stopChai;
 $('policeStop').hidden=false;speechAt=0;speak(line,'Police wala');
}
function resolveStop(choice){if(!stopOpen)return;let cost=choice==='fine'?stopFine:choice==='chai'?stopChai:Math.min(money,stopFine);if(money<cost)return;money-=cost;stopOpen=false;$('policeStop').hidden=true;keys={};clearWanted();checkAt=clock+55;persist();speechAt=0;
 if(choice==='custody'){respawn();job=null;jobStage=0;notice('Back at the garage · ₹'+cost+' deducted');speak('चलो भाई, अगली बार कागज़ ठीक रखना!','Police wala')}
 else if(choice==='chai'){notice('Kharcha-paani paid · You are free to go!');speak('चलो भैया, जाओ। चाय ठंडी हो रही है!','Police wala')}
 else{notice('Challan paid · You are free to go!');speak('रसीद रख लो भाई, अगली बार नियम से चलना!','Police wala')}missionHUD()
}
$('payFine').onclick=()=>resolveStop('fine');$('payChai').onclick=()=>resolveStop('chai');$('acceptCustody').onclick=()=>resolveStop('custody');
function footPatrolTick(p,dt){if(!p.patrol)return false;let dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz),canSee=wanted>0&&d<20&&clearSight(p.x,p.z,player.x,player.z);
 if(canSee){if(!p.footChasing){p.footChasing=true;p.pause=0;if(d<13&&!argument){speechAt=0;speak('ओ भाई, रुको! पुलिस है!', 'Police wala',p)}}let aim=Math.atan2(dx,dz),step=2.5*dt;p.a=aim;p.speed=2.5;let next=null;for(let off of [0,.65,-.65,1.2,-1.2]){let x=p.x+Math.sin(aim+off)*step,z=p.z+Math.cos(aim+off)*step;if(safe(x,z,.32)){next={x,z};break}}if(next&&d>1.05){p.x=next.x;p.z=next.z}if(d<1.65&&(!ride||Math.abs(ride.s)<1.5))p.footCaught=(p.footCaught||0)+dt;else p.footCaught=0;if(p.footCaught>1.6&&!stopOpen)openPoliceStop(false);return true}
 if(p.footChasing){p.footChasing=false;p.footCaught=0;let nearest=0;for(let i=1;i<p.patrol.length;i++)if(Math.hypot(p.x-p.patrol[i].x,p.z-p.patrol[i].z)<Math.hypot(p.x-p.patrol[nearest].x,p.z-p.patrol[nearest].z))nearest=i;p.patrolIndex=nearest}
 if(p.pause>0){p.pause=Math.max(0,p.pause-dt);return true}let t=p.patrol[p.patrolIndex],x=t.x-p.x,z=t.z-p.z,dist=Math.hypot(x,z);if(dist<.30){p.patrolIndex=(p.patrolIndex+1)%p.patrol.length;p.pause=rand(.65,2.2);return true}p.a=Math.atan2(x,z);p.speed=.94;let step=Math.min(dist,p.speed*dt),xx=p.x+x/dist*step,zz=p.z+z/dist*step;if(safe(xx,zz,.32)){p.x=xx;p.z=zz}else{p.patrolIndex=(p.patrolIndex+1)%p.patrol.length;p.pause=.55}return true}
function updatePolice(dt){
 if(!wanted||!police)return;let c=police,d=Math.hypot(player.x-c.x,player.z-c.z),target=Math.atan2(player.x-c.x,player.z-c.z),speed=6+wanted*1.45;
 // Simple obstacle avoidance, not a full city-wide navigation mesh.
 let candidate=null;
 for(let offset of [0,.45,-.45,.9,-.9,1.5,-1.5,2.2,-2.2]){
  let angle=target+offset,x=c.x+Math.sin(angle)*speed*dt,z=c.z+Math.cos(angle)*speed*dt;
  if(safe(x,z,.85)&&!cars.some(o=>o!==c&&o!==ride&&Math.hypot(o.x-x,o.z-z)<1.5)){candidate={x,z,angle};break}
 }
 if(candidate&&d>2.2){c.x=candidate.x;c.z=candidate.z;let turn=Math.atan2(Math.sin(candidate.angle-c.a),Math.cos(candidate.angle-c.a));c.a+=clamp(turn,-dt*4,dt*4);c.s=speed}
 if(d<4&&(!ride||Math.abs(ride.s)<2))caughtFor+=dt;else caughtFor=Math.max(0,caughtFor-dt*1.5);
 if(d>32&&clock-lastCrime>10)evadeFor+=dt;else evadeFor=Math.max(0,evadeFor-dt);
 if(caughtFor>2.5){openPoliceStop(false)}
 else if(evadeFor>12&&!people.some(p=>p.officer&&p.footChasing&&!p.impact&&Math.hypot(p.x-player.x,p.z-player.z)<20)){clearWanted();notice('Wanted level cleared!')}
}
$('reset').hidden=completed===0&&money===startingMoney&&bankBalance===startingBank;
$('reset').onclick=()=>{if(typeof window.confirm==='function'&&!window.confirm('Reset your saved GTB progress?'))return;stopOpen=false;$('policeStop').hidden=true;clearWanted();cashDrops.length=0;for(let p of people){if(p.defeated){p.impact=null;p.defeated=false;p.hiddenDefeated=false}p.vehicleHits=0;p.vehicleContact=null;p.lastVehicleHit=-100;p.cashDropped=false;p.hitCount=0}money=startingMoney;bankBalance=startingBank;robbedAtms={};completed=0;outfit=0;ownedOutfits=[0];stamina=100;health=100;exhausted=false;job=null;jobStage=0;ownedVehicles=[];for(let i=cars.length-1;i>=0;i--)if(cars[i].purchased)cars.splice(i,1);respawn();gameHour=16.4;weather='Clear';weatherAt=clock+weatherDuration(weather);setWeatherVisual(weather);updateWeather(0);cameraMode=0;persist();$('reset').hidden=true;saveStatus('New game ready.');$('start').firstChild.textContent='START GAME ';notice('New game ready')};
// One full day = 48 active gameplay minutes. Weather lasts several real minutes.
const gameHoursPerSecond=1/120;
function weatherDuration(state){return state==='Rain'?rand(120,240):state==='Cloudy'?rand(240,360):rand(360,600)}
function weatherTarget(state){return state==='Rain'?[.67,1,1]:state==='Cloudy'?[.84,.94,0]:[1,.35,0]}
let gameHour=16.4,goldenHour=.65,sunDir=[-.81,.38,.34],weather='Clear',weatherAt=weatherDuration('Clear'),daylight=1,skyColor=[.72,.80,.77],worldLight=[1,1,1],lastWeatherLabel='',cloudShade=1,cloudCoverage=.35,rainIntensity=0,lastRainOpacity=-1;
function setWeatherVisual(state){[cloudShade,cloudCoverage,rainIntensity]=weatherTarget(state);lastRainOpacity=-1}
function updateWeather(dt){gameHour=(gameHour+dt*gameHoursPerSecond)%24;if(clock>=weatherAt){
 // No instant sunny-to-rain switch. A rainy spell always passes through clouds.
 weather=weather==='Clear'?'Cloudy':weather==='Rain'?'Cloudy':Math.random()<.42?'Rain':'Clear';
 weatherAt=clock+weatherDuration(weather);notice(weather==='Rain'?'Baarish shuru! Drive carefully.':weather==='Cloudy'?'Clouds over Bawal Nagar':'The sky is clearing')
 }
 let [shade,cover,wet]=weatherTarget(weather),blend=1-Math.exp(-dt/6);cloudShade+=(shade-cloudShade)*blend;cloudCoverage+=(cover-cloudCoverage)*blend;rainIntensity+=(wet-rainIntensity)*blend;
 let alt=Math.sin((gameHour-6)*PI/12);daylight=clamp(alt*.85+.34,.16,1);let cloud=cloudShade,light=daylight*cloud;goldenHour=Math.max(Math.exp(-Math.pow((gameHour-17.2)/2.05,2)),Math.exp(-Math.pow((gameHour-6.7)/1.35,2)))*cloud;sunDir=norm([Math.cos((gameHour-6)*PI/12)*.92,Math.max(.24,alt),.34]);let g=goldenHour;skyColor=[.075+.61*light+.19*g,.105+.70*light-.045*g,.20+.68*light-.19*g].map(v=>clamp(v,.015,.98));worldLight=[.25+.82*light+.12*g,.29+.77*light+.015*g,.40+.58*light-.10*g].map(v=>clamp(v,.08,1.17));
 let hour=Math.floor(gameHour),minute=Math.floor((gameHour-hour)*60),label=String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0')+' · '+weather;if(label!==lastWeatherLabel){$('weather').textContent=label;lastWeatherLabel=label}let rainOpacity=Math.round(rainIntensity*38)/100;if(rainOpacity!==lastRainOpacity){$('rain').hidden=rainOpacity===0;$('rain').style.opacity=String(rainOpacity);lastRainOpacity=rainOpacity}}
let worldEvent=null,sceneAt=rand(16,28),lastScene='';
function chooseScene(){
 let nearRoad=[...roads,...ringRoads].find(r=>Math.abs(player.x-r)<22),alongRoad=[...roads,...ringRoads].find(r=>Math.abs(player.z-r)<22),rural=player.z>100||Math.abs(player.x)>108||player.z<-108;
 let vertical=nearRoad!==undefined&&(alongRoad===undefined||Math.random()<.5),road=vertical?nearRoad:alongRoad;
 if(road===undefined)return;
 let limit=road===0||ringRoads.includes(road)?238:95,along=clamp((vertical?player.z:player.x)+pick([-1,1])*rand(10,23),-limit,limit);
 let kind=pick((rural?['cow','cow','wedding','breakdown','cricket']:['cow','wedding','breakdown','cricket']).filter(k=>k!==lastScene));
 let lane=road+pick([-3.8,3.8]),x=vertical?lane:along,z=vertical?along:lane;
 if(!safe(x,z,.8))return;
 let text={cow:['Cow on the road!','गाय माता को जल्दी नहीं है, आपको है तो इंतज़ार करो!'],wedding:['Baraat blocking traffic!','भैया दूल्हा आएगा, तब तक हॉर्न बंद रखो!'],breakdown:['Vehicle breakdown — traffic slowing','धक्का लगा दो भाई, स्टार्ट होते ही निकल जाएंगे!'],cricket:['Gully cricket interrupted traffic!','अरे अंकल, बॉल दे दो! गाड़ी थोड़ी देर रोक लो!']}[kind];
 worldEvent={kind,x,z,vertical,road,age:0,life:kind==='wedding'?18:12,a:vertical?0:PI/2};lastScene=kind;notice(text[0]);speechAt=0;if(Math.hypot(x-player.x,z-player.z)<16&&(kind!=='cow'||localPerson(x,z,8)))speak(text[1],'Public',worldEvent)
}
function updateScene(dt){if(worldEvent){let e=worldEvent;e.age+=dt;if(e.kind==='cow'){let step=.65*dt;if(e.vertical)e.x+=step;else e.z+=step}if(e.kind==='wedding'){if(e.vertical)e.z+=.55*dt;else e.x+=.55*dt}if(e.age>e.life)worldEvent=null}if(!worldEvent&&clock>sceneAt){sceneAt=clock+rand(18,32);chooseScene()}}
function sceneBlocked(x,z){if(!worldEvent)return false;let e=worldEvent;return Math.hypot(x-e.x,z-e.z)<(e.kind==='wedding'?3.2:e.kind==='cow'?1.5:2.2)}
function sceneMesh(a){if(!worldEvent)return;let e=worldEvent,x=e.x,z=e.z;
 if(e.kind==='cow'){box(a,x,.95,z,1.6,.8,.75,'#e8e3d3');box(a,x+.85,1.13,z,.48,.55,.53,'#e8e3d3');box(a,x+.97,1.47,z-.15,.15,.32,.13,'#ae905b');box(a,x+.97,1.47,z+.15,.15,.32,.13,'#ae905b');for(let dx of [-.54,.54])for(let dz of [-.24,.24])box(a,x+dx,.35,z+dz,.13,.7,.13,'#c6b9a1');box(a,x-.25,1.03,z+.38,.6,.43,.04,'#756754')}
 else if(e.kind==='breakdown'){carMesh(a,{x,z,a:e.a,ai:false,type:'Car',color:'#b38759'});human(a,x-1.1,z-1.8,e.a,'#a9c5ad',0)}
 else if(e.kind==='wedding'){for(let i=0;i<5;i++){let dx=e.vertical?((i%2)*1.5-0.75):i*1.2-2.4,dz=e.vertical?i*1.2-2.4:((i%2)*1.5-0.75);human(a,x+dx,z+dz,e.a,pickFixed(i),Math.sin(clock*7+i))}box(a,x,2.25,z,2.1,.15,1.5,'#efb949')}
 else{for(let i=0;i<3;i++)human(a,x+i*.8-1,z+(i%2)*1.2,e.a,'#c7ac69',Math.sin(clock*3+i));box(a,x+.7,.52,z+.8,.09,1,.19,'#d6bb86');box(a,x-1,.15,z-1,.18,.18,.18,'#bc5444')}
}
function pickFixed(i){return ['#b44248','#dca648','#5c9b82','#b486bd','#e4cfb0'][i%5]}
let eventAt=8;
const bikeCrashLines=[
 ['अबे ओये! बाइक गिरा दी, देख के चला!','अरे भैया, आप अचानक सामने आ गए!','सामने आया था, आसमान से नहीं टपका था!'],
 ['अरी मैया! बाइक भी गिरी और मैं भी!','अरे भाई माफ करो, ब्रेक लगा रहा था!','भैया, ब्रेक गाड़ी में लगाओ, मेरे ऊपर नहीं!'],
 ['अंधा है क्या बे? मेरा शीशा टूट गया!','अरे भाई, कट अचानक था!','कट था तो ब्रेक मारता, बाइक नहीं!'],
 ['अरे टुकटुक वाले! मेरी बाइक का हैंडल टेढ़ा हो गया!','भैया, सवारी बैठी है पीछे, गलती हो गई!','सवारी बैठी है तो सड़क खाली है क्या?']
];
function isBike(c){return c&&['Bike','Scooter'].includes(c.type)}
function knockBike(bike,attacker,playerCaused){if(!isBike(bike)||bike.tip||!bike.ai)return false;let co=Math.cos(bike.a),si=Math.sin(bike.a),p={x:bike.x+co*.52,z:bike.z-si*.52,a:bike.a,shirt:'#758b9e',speed:0,phase:0,role:'Bike rider',lastTalk:-100,temporary:true};p.impact={age:0,life:3.1,mode:'tumble',vx:co*1.2,vz:-si*1.2,vy:1.25,y:0,fall:0,noGrudge:!playerCaused};people.push(p);bike.tip={age:0,roll:0,side:Math.random()<.5?-1:1,rider:p};bike.s=0;bike.stop=0;
 if(playerCaused){startArgument(p,bikeCrashLines)}else{let trip=pick(bikeCrashLines);localSequence(p,[{text:trip[0],who:'Bike rider',profile:p},{text:trip[1],who:attacker.type==='Tuk-tuk'?'Tuk-tuk wala':'Driver',profile:attacker},{text:trip[2],who:'Bike rider',profile:p}])}if(Math.hypot(bike.x-player.x,bike.z-player.z)<18)notice('Bike knocked over!');return true}
function bikeFallTick(dt){for(let c of cars){let f=c.tip;if(!f)continue;f.age+=dt;f.roll=f.side*Math.min(1.42,f.age*5);if(f.age>6.1)f.roll=f.side*Math.max(0,1.42*(7-f.age)/.9);if(f.age>=7){let p=f.rider;c.tip=null;c.s=0;if(p&&(!p.angryUntil||p.angryUntil<clock)){let i=people.indexOf(p);if(i>=0)people.splice(i,1)}else if(p){p.speed=.9;p.temporary=false}}}}
// Arcade combat loot is entirely virtual. Each NPC can drop cash only once.
function dropNpcCash(p,guaranteed=false){if(p.cashDropped||(!guaranteed&&Math.random()>.48))return false;p.cashDropped=true;let x=p.x,z=p.z;if(!safe(x,z,.15)){x=player.x;z=player.z}if(cashDrops.length>=40)cashDrops.shift();cashDrops.push({x,z,amount:Math.floor(rand(2,31))*5,availableAt:clock+.6,expires:clock+90});return true}
function collectCashDrops(){let total=0;for(let i=cashDrops.length-1;i>=0;i--){let d=cashDrops[i];if(clock>=d.expires){cashDrops.splice(i,1);continue}if(!ride&&clock>=d.availableAt&&Math.hypot(player.x-d.x,player.z-d.z)<1.35){total+=d.amount;cashDrops.splice(i,1)}}if(total){money+=total;persist();missionHUD();notice('Cash picked up • +₹'+total);if(ac&&!muted)blip(520,880,.12,.035,'sine')}}
function cashDropMesh(a){for(let d of cashDrops){if(Math.hypot(player.x-d.x,player.z-d.z)>38)continue;let y=.13+Math.sin(clock*3+d.x)*.035,angle=clock*.6;box(a,d.x,y,d.z,.38,.09,.24,'#457f43',angle);box(a,d.x,y+.055,d.z,.36,.025,.22,'#a6cf83',angle);box(a,d.x,y+.075,d.z,.095,.022,.245,'#f5ddb0',angle)}}
function defeatNpc(p){p.defeated=true;p.impact.life=Infinity;p.angryUntil=0;p.escalateAt=0;p.footChasing=false;p.footCaught=0;if(argument?.source===p)finishArgument(argument);let c=p.service;if(c){for(let key of ['waiting','taxiWaiting'])if(c[key])c[key]=c[key].filter(o=>o!==p);if(c.shuttle&&c.ai&&c.shuttlePhase==='loading'&&c.waiting.length+c.passengers.length<3)newPassenger(c,c.waiting.length+c.passengers.length)}p.transport=false;p.passengerState=null;p.service=null;if(p.ownCar){if(p.ownCar.originalOwner===p)p.ownCar.originalOwner=null;p.ownCar=null}}
function hitPedestrians(c,x,z){let speed=Math.abs(c.s);let co=Math.cos(c.a),si=Math.sin(c.a),long=c.type==='Truck'||c.type==='Bus'?2.45:c.type==='Car'?1.85:c.type==='Tuk-tuk'?1.32:1.0,wide=c.type==='Truck'||c.type==='Bus'?1.14:c.type==='Car'?.96:c.type==='Tuk-tuk'?.79:.39;
 for(let p of people){if(p.onboard||p.defeated||p.officer&&wanted>0&&clock-p.lastTalk<3)continue;let dx=p.x-x,dz=p.z-z,side=dx*co-dz*si,forward=dx*si+dz*co;if(Math.abs(side)>wide+.30||Math.abs(forward)>long+.28){if(p.vehicleContact===c)p.vehicleContact=null;continue}if(speed<1.5||p.vehicleContact===c||clock-(p.lastVehicleHit??-100)<.75)continue;
 p.vehicleContact=c;p.lastVehicleHit=clock;p.vehicleHits=Math.min(3,(p.vehicleHits||0)+1);
 let launch=speed>5&&Math.random()<.72,sign=Math.sign(c.s)||1,force=launch?Math.min(6.5,2.1+speed*.29):.65;p.impact={age:0,life:launch?4.3:3.2,x:p.x,z:p.z,mode:launch?'tumble':'flat',vx:si*sign*force+co*side*.9,vz:co*sign*force-si*side*.9,vy:launch?2.5+speed*.13:0,y:0,fall:0};p.a=c.a;
 dropNpcCash(p,p.vehicleHits===3);if(p.vehicleHits===3){defeatNpc(p);notice('NPC defeated • 3 impacts')}else if(Math.hypot(p.x-player.x,p.z-player.z)<12){startArgument(p,hitArguments)}
 c.s*=launch?.74:.46;c.condition=Math.max(0,c.condition-2);if(ac&&!muted)blip(95,38,.16,.04,'triangle')
 }}
function pedestrianImpact(p,dt){let f=p.impact;if(!f)return false;f.age+=dt;f.fall=Math.min(1,f.age*5);if(p.defeated&&f.age>=3){f.fall=1;f.y=0;f.vx=f.vz=f.vy=0;if(f.age>20&&Math.hypot(p.x-player.x,p.z-player.z)>18||f.age>45)p.hiddenDefeated=true;return true}if(f.mode==='tumble'){let nx=p.x+f.vx*dt,nz=p.z+f.vz*dt;if(safe(nx,nz,.15)){p.x=nx;p.z=nz}f.y=Math.max(0,f.y+f.vy*dt);f.vy-=dt*9.8;if(f.y<=0){f.vx*=Math.pow(.08,dt);f.vz*=Math.pow(.08,dt)}}else if(f.age<.45){let nx=p.x+f.vx*dt,nz=p.z+f.vz*dt;if(safe(nx,nz,.15)){p.x=nx;p.z=nz}}
 if(f.age>f.life-.6)f.fall=Math.max(0,(f.life-f.age)/.6);
 if(f.age>=f.life){p.impact=null;p.pause=1.6;if(!f.noGrudge&&Math.random()<.68&&Math.hypot(p.x-player.x,p.z-player.z)<19)grievance(p);p.lastTalk=clock;if(p.vendor){p.x=f.x;p.z=f.z}if(p.crossing){p.x=f.x;p.z=clamp(p.z,-10.3,10.3)}return false}return true
}
let nextAutoSave=20,nextHUD=0,hudDue=true;
function update(dt){if(stopOpen||shopOpen||orientationBlocked||mapOpen||atmOpen)return;applyTouchKeys();clock+=dt;for(let p of people)if(p.escalateAt&&clock>=p.escalateAt){p.escalateAt=0;if(Math.hypot(p.x-player.x,p.z-player.z)<14)grievance(p)}hudDue=clock>=nextHUD;if(hudDue)nextHUD=clock+.12;if(clock>=nextAutoSave){nextAutoSave=clock+20;persist()}updateWeather(dt);updateScene(dt);argumentTick();ownerTick(dt);crowdTick(dt);directionTick();townChatter();greetTick();socialTick(dt);shuttleTick(dt);vendorTick();bikeFallTick(dt);if(keys.arrowleft)yaw+=dt*1.7;if(keys.arrowright)yaw-=dt*1.7;if(ride){let throttle=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);let driveable=ride.energy>.01&&ride.condition>5,limit=(ride.type==='Tuk-tuk'?14:ride.type==='Scooter'?20:ride.type==='Bike'?25:ride.type==='Bus'||ride.type==='Truck'?17:26)*(.30+.70*ride.condition/100);if(!driveable){throttle=0;ride.s*=Math.pow(.02,dt)}ride.s=clamp(ride.s+throttle*dt*(weather==='Rain'?5:7),-Math.min(5,limit),limit);if(!throttle)ride.s*=Math.pow(.35,dt);if(keys[' '])ride.s*=Math.pow(.04,dt);let turn=(keys.a?1:0)-(keys.d?1:0);ride.a+=turn*dt*1.8*clamp(Math.abs(ride.s)/2.2,.15,1)*Math.sign(ride.s);let x=ride.x+Math.sin(ride.a)*ride.s*dt,z=ride.z+Math.cos(ride.a)*ride.s*dt;let other=collisionCar(ride,x,z);if(other&&Math.hypot(x-other.x,z-other.z)>Math.hypot(ride.x-other.x,ride.z-other.z)+.0002&&collisionCar(ride,ride.x,ride.z)===other)other=null;if(safe(x,z,1)&&!sceneBlocked(x,z)&&!other){let distance=Math.hypot(x-ride.x,z-ride.z);ride.x=x;ride.z=z;hitPedestrians(ride,x,z);ride.energy=Math.max(0,ride.energy-distance*(electric(ride)?.10:ride.type==='Truck'||ride.type==='Bus'?.18:.13));if(ride.energy<12&&!ride.lowWarn){ride.lowWarn=true;notice((electric(ride)?'Battery':'Fuel')+' low! Use Q at a service stop.')}else if(ride.energy>15)ride.lowWarn=false}else{if(Math.abs(ride.s)>3.5&&clock-ride.lastHit>2.4){if(other?.ai&&isBike(other)){knockBike(other,ride,true)}else if(other?.ai&&!other.police){other.stop=rand(2.5,5.5);other.role='Driver';startArgument(other,crashArguments)}else if(other){let witness=localPerson(other.x,other.z,7);if(witness)startArgument(witness,crashArguments)}ride.condition=Math.max(0,ride.condition-Math.min(22,Math.abs(ride.s)*1.6));ride.lastHit=clock;notice('Vehicle damage! Condition '+Math.round(ride.condition)+'%');if(ac&&!muted)blip(90,32,.18,.05,'triangle')}ride.s*=-.15;reactLocal(ride.x,ride.z)}player.x=ride.x;player.z=ride.z;player.a=ride.a;if(turn)yaw=ride.a}else{let oldX=player.x,oldZ=player.z;let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),s=(keys.a?1:0)-(keys.d?1:0),len=Math.hypot(f,s)||1,dx=(Math.sin(yaw)*f+Math.cos(yaw)*s)/len,dz=(Math.cos(yaw)*f-Math.sin(yaw)*s)/len,sp=keys.shift&&!exhausted?7:4;if(f||s){player.a=Math.atan2(dx,dz);if(safe(player.x+dx*sp*dt,player.z))player.x+=dx*sp*dt;if(safe(player.x,player.z+dz*sp*dt))player.z+=dz*sp*dt}if(jump>0)jump=Math.max(0,jump-dt);walkingBump(oldX,oldZ)}
for(let c of cars){
 if(!c.ai||c.shuttle||c.tip||c.town)continue;
 c.timer-=dt;
 if(c.timer<=0){c.timer=rand(15,34);if(c.type==='Tuk-tuk'&&(c.personality==='passenger'||Math.random()<.10)){c.stop=rand(1.3,3.2);c.motion='picking up passenger'}}
 if(c.stop>0){c.stop-=dt;c.s=0;continue}
 if(!c.route.length)planTraffic(c);
 let target=c.route[0],dx=target.x-c.x,dz=target.z-c.z,d=Math.hypot(dx,dz);
 if(d<.50){c.route.shift();if(!c.route.length){if(c.next)Object.assign(c,c.next);c.next=null;}continue}
 let desired=Math.atan2(dx,dz),turn=Math.atan2(Math.sin(desired-c.a),Math.cos(desired-c.a));if(Math.abs(turn)>.25){c.turnIndicator=Math.sign(turn);c.indicatorUntil=clock+1.2}c.a+=clamp(turn,-3*dt,3*dt);
 let inBazaar=Math.abs(c.z)<9&&c.x>-66&&c.x<-4,lightLimit=signalSpeed(c),follow=trafficFollowing(c),max=Math.min(c.base*(Math.abs(turn)>.65?.52:1)*(inBazaar?.75:1),lightLimit,follow);
 let crossing=people.some(p=>p.crossing&&!p.impact&&Math.hypot(p.x-c.x,p.z-c.z)<4&&((p.x-c.x)*Math.sin(c.a)+(p.z-c.z)*Math.cos(c.a))>0);if(crossing)max=Math.min(max,1.3);
 let prev=c.s;c.s=clamp(c.s+clamp(max-c.s,-dt*10,dt*4.5),0,c.base);let step=Math.min(d,c.s*dt),x=c.x+dx/d*step,z=c.z+dz/d*step;
 let block=collisionCar(c,x,z),allowed=moveAllowed(c,x,z);
 if(allowed&&step>.001){c.x=x;c.z=z;c.wait=Math.max(0,c.wait-dt*3);c.recoverTime=0}
 else{c.s=0;let red=lightLimit<.4||crossing;let queued=follow<.4&&block===null;if(!red&&!queued)c.wait+=dt;else c.wait=Math.max(0,c.wait-dt);
  if(block&&isBike(block)&&!isBike(c)&&prev>5.7&&clock-(c.lastTrafficAccident??-100)>35&&Math.random()<dt*.018){c.lastTrafficAccident=clock;knockBike(block,c,false)}
  if(c.wait>3.2&&!red)recoverTraffic(c,dt);
 }
}

for(let p of people){if(pedestrianImpact(p,dt))continue;if(p.officer&&footPatrolTick(p,dt))continue;if(p.ownCar)continue;if(p.transport)continue;if(p.angryUntil>clock)continue;if(p.angryUntil&&p.angryUntil<=clock)p.angryUntil=0;if(!p.speed)continue;if(p.pause>0){p.pause-=dt;continue}if(p.crossing){let approaching=cars.some(c=>c.ai&&Math.hypot(c.x-p.x,c.z-p.z)<4.5);if(!p.reckless&&approaching&&Math.abs(p.z)>8){p.pause=.7;continue}let z=p.z+p.crossDir*p.speed*dt;if(Math.abs(z)>10.6){p.crossDir*=-1;p.a=p.crossDir>0?0:PI;p.pause=rand(1.5,6)}else if(safe(p.x,z,.22))p.z=z;else{p.crossDir*=-1;p.a=p.crossDir>0?0:PI;p.pause=1}continue}let x=p.x+Math.sin(p.a)*p.speed*dt,z=p.z+(p.outerWalk?Math.cos(p.a)*p.speed*dt:0);if(Math.abs(x)>244||(z< -446||z>244)||!safe(x,z))p.a+=PI;else{p.x=x;p.z=z}}
collectCashDrops();townTaxiTick(dt);townTraffic(dt);updatePolice(dt);if(!wanted&&ride&&clock>checkAt&&(Math.hypot(player.x+24,player.z-21)<10||Math.hypot(player.x-19,player.z+386)<12)){checkAt=clock+55;if(Math.random()<.7)openPoliceStop(true)}if(hudDue){missionHUD();vehicleHUD();}environmentAudio();streetTick();if(clock>eventAt){eventAt=clock+rand(9,20);let nearby=cars.filter(c=>c.ai&&c.type==='Tuk-tuk'&&Math.hypot(c.x-player.x,c.z-player.z)<16),choice=Math.random();if(nearby.length&&choice<.65){let c=pick(nearby);c.stop=rand(4,9);speak(pick(lines),'Tuk-tuk wala',c);notice('Tuk-tuk stopped for a passenger!')}else if(people.some(p=>p.vendor&&!p.impact&&Math.hypot(p.x-player.x,p.z-player.z)<12)){vendorTick()}else if(nearby.length){let c=pick(nearby);speak('भैया, बैटरी कम है। धक्का लगा दो, पैसे कम कर दूंगा!','Tuk-tuk wala',c);c.stop=7;notice('Unexpected battery trouble')}else if(localPerson(player.x,player.z,10))reactLocal(player.x,player.z)}
if(clock>noticeAt)$('notice').textContent='';if(hudDue){let n=nearest(),atm=nearbyATM(),m=marker(),cashNear=!ride&&cashDrops.some(d=>Math.hypot(player.x-d.x,player.z-d.z)<5);$('prompt').textContent=cashNear?'Walk over cash to collect':!ride&&atm?'E / K — Use ATM':ride?(ride.type==='Tuk-tuk'&&!job&&Math.hypot(player.x-47,player.z+10)<22?'E — Take sawari   •   F — Exit':'F — Get out   •   H — Horn'):n?'F — Drive '+n.type:Math.hypot(player.x-22,player.z-22)<8?'C — Change outfit   •   E — Start job':'';$('vehicle').textContent=ride?ride.type:'On foot';$('speed').textContent=ride?Math.round(Math.abs(ride.s)*3.6)+' km/h':'';$('place').textContent=player.z<-254?(Math.hypot(player.x-senthalShowroom.x,player.z-senthalShowroom.z)<10?'FAIZAN ENTERPRISES':senthalPlaces.reduce((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)<Math.hypot(b.x-player.x,b.z-player.z)?a:b).name.toUpperCase()):player.x>13&&player.x<31&&player.z>11&&player.z<29?'GARAGE':Math.hypot(player.x-47,player.z+11)<22?'TUK-TUK ADDA':player.z>105?'RAMPUR GAON':Math.hypot(player.x+137,player.z+6)<18?'SENTHAL CHOWK':player.x>165?'BUSINESS DISTRICT':player.x<-165?'WEST CITY':player.z<-165?'NORTH HEIGHTS':player.z>165?'OUTER LOOP':Math.abs(player.x)>108||player.z<-108?'HIGHWAY':Math.abs(player.z)<17&&player.x<0?'BAZAAR':'BAWAL NAGAR';let jam=cars.filter(c=>c.ai&&(c.stop>0||c.wait>1.5)).length;$('chaos').textContent=jam>5?'HIGH':jam>2?'BUSY':'LIVE';$('traffic').textContent=jam+' stalled'}if(gain){gain.gain.setTargetAtTime(muted||!ride||stopOpen?0:.012+Math.abs(ride.s)*.001,ac.currentTime,.1);engine.frequency.setTargetAtTime(ride?55+Math.abs(ride.s)*7:40,ac.currentTime,.1)}}
// Cached original road map, drawn in world coordinates; the mini view follows the player.
const miniCanvas=$('map'),map=miniCanvas.getContext('2d'),bigCanvas=$('worldMap'),bigMap=bigCanvas.getContext('2d');
let mapOpen=false,mapCenter={x:0,z:0},mapZoom=1.25,mapFollow=true,lastMapDraw=-1000;
const mapBounds={x:-250,z:-450,w:500,h:700},mapAtlas=document.createElement('canvas');mapAtlas.width=1000;mapAtlas.height=1400;
function makeMapAtlas(){let g=mapAtlas.getContext('2d');g.fillStyle='#79886a';g.fillRect(0,0,mapAtlas.width,mapAtlas.height);g.save();g.scale(2,2);g.translate(250,450);
 g.fillStyle='#646c60';for(let r of roads){let end=r===0?246:109,start=r===0?-246:-109;g.fillRect(r-8,start,16,end-start);g.fillRect(start,r-8,end-start,16)}for(let r of ringRoads){g.fillRect(r-8,-242,16,484);g.fillRect(-242,r-8,484,16)}
 g.lineCap='round';g.lineJoin='round';for(let e of senthalEdges){let a=senthalNodes[e.a],b=senthalNodes[e.b];g.strokeStyle='#b7b29b';g.lineWidth=e.w+1.4;g.beginPath();g.moveTo(a.x,a.z);g.lineTo(b.x,b.z);g.stroke();g.strokeStyle=e.w>=9?'#555f59':'#6d7469';g.lineWidth=e.w;g.beginPath();g.moveTo(a.x,a.z);g.lineTo(b.x,b.z);g.stroke()}
 g.fillStyle='#c8c2aa';for(let o of blocks)g.fillRect(o.x-o.w/2,o.z-o.d/2,o.w,o.d);
 g.strokeStyle='#d2c7aa';g.lineWidth=1;g.beginPath();g.moveTo(-214,-445.5);g.lineTo(-125,-445.5);g.stroke();g.restore();}
makeMapAtlas();
function mapDot(g,x,z,r,c){g.fillStyle=c;g.beginPath();g.arc(x,z,r,0,PI*2);g.fill()}
function mapRender(g,w,h,cx,cz,scale,large=false){let sx=x=>w/2+(x-cx)*scale,sz=z=>h/2+(z-cz)*scale;
 g.clearRect(0,0,w,h);g.fillStyle='#27382c';g.fillRect(0,0,w,h);g.save();g.translate(sx(mapBounds.x),sz(mapBounds.z));g.scale(scale,scale);g.drawImage(mapAtlas,0,0,mapBounds.w,mapBounds.h);g.restore();
 let m=marker();g.save();g.beginPath();g.rect(0,0,w,h);g.clip();
 if(job&&player.z<-245&&m.z<-245){let path=senthalPath(senthalNearestNode(player.x,player.z),senthalNearestNode(m.x,m.z));g.lineJoin='round';g.lineCap='round';g.beginPath();g.moveTo(sx(player.x),sz(player.z));for(let id of path){let n=senthalNodes[id];g.lineTo(sx(n.x),sz(n.z))}g.lineTo(sx(m.x),sz(m.z));g.strokeStyle='#f4c45b';g.lineWidth=large?4:3;g.stroke()}
 for(let c of cars){let x=sx(c.x),z=sz(c.z);if(x<0||x>w||z<0||z>h)continue;mapDot(g,x,z,large?2.2:1.7,c.police?'#67baff':c.type==='Tuk-tuk'?'#f1b66b':'#dfe5df')}
 let points=[{x:47,z:-11,name:'Bawal Nagar Adda'},senthalShowroom,senthalMarket,...senthalPlaces.filter(p=>!['Faizan Enterprises','Babu Bhai Market'].includes(p.name))];for(let p of points){let x=sx(p.x),z=sz(p.z);if(x<5||z<5||x>w-5||z>h-5)continue;mapDot(g,x,z,large?3.3:2.3,'#8be1c7');if(large&&scale>.88){g.font='600 11px system-ui';g.textAlign='center';g.lineWidth=2.5;g.strokeStyle='#27382c';g.strokeText(p.name,x,z-9);g.fillStyle='#e9f1e4';g.fillText(p.name,x,z-9)}}
 for(let t of atms){let x=sx(t.x),z=sz(t.z);if(x<4||x>w-4||z<4||z>h-4)continue;mapDot(g,x,z,large?5:3.1,'#69b4ff');if(large&&scale>.82){g.font='bold 10px system-ui';g.textAlign='center';g.fillStyle='#d9efff';g.fillText('ATM',x,z+13)}}
 let mx=sx(m.x),mz=sz(m.z);mapDot(g,mx,mz,large?6:4,'#ffc84d');if(large){g.font='bold 12px system-ui';g.textAlign='center';g.fillStyle='#ffe4a4';g.fillText(m.name,mx,mz+16)}
 let px=sx(player.x),pz=sz(player.z),a=ride?ride.a:player.a;g.save();g.translate(px,pz);g.rotate(-a+PI);g.beginPath();g.moveTo(0,-8);g.lineTo(5,6);g.lineTo(0,3);g.lineTo(-5,6);g.closePath();g.fillStyle='#faf5e4';g.strokeStyle='#211e18';g.lineWidth=1.8;g.stroke();g.fill();g.restore();
 if(large){g.fillStyle='#e5ece2';g.font='bold 11px system-ui';g.textAlign='left';g.fillText('N ↑',12,18);g.fillText(Math.round(60/scale)+' m',12,h-9);g.fillRect(12,h-5,60,2)}
 else{g.fillStyle='#edf1dd';g.font='bold 11px system-ui';g.textAlign='center';g.fillText('N',w/2,13)}
 g.restore();}
function minimap(){mapRender(map,miniCanvas.width,miniCanvas.height,player.x,player.z,1.6,false)}
function fullMapSize(){let r=bigCanvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),w=Math.max(300,Math.round(r.width*dpr)),h=Math.max(180,Math.round(r.height*dpr));if(bigCanvas.width!==w||bigCanvas.height!==h){bigCanvas.width=w;bigCanvas.height=h}return {w,h,dpr,cssW:w/dpr,cssH:h/dpr}}
function renderBigMap(){if(!mapOpen)return;let {w,h,dpr,cssW,cssH}=fullMapSize();if(mapFollow){mapCenter.x=player.x;mapCenter.z=player.z}bigMap.setTransform(dpr,0,0,dpr,0,0);mapRender(bigMap,cssW,cssH,mapCenter.x,mapCenter.z,mapZoom,true);$('mapLocation').textContent=$('place').textContent+' · '+Math.round(mapZoom*100)+'%'}
function openWorldMap(){if(!active||orientationBlocked||stopOpen||shopOpen||mapOpen||atmOpen)return;mapOpen=true;mapFollow=true;mapCenter={x:player.x,z:player.z};mapZoom=1.3;keys={};resetTouch();syncMobileUI();if(document.pointerLockElement)document.exitPointerLock();silenceAmbient();stopStreet();clearSpeech();if(gain)gain.gain.value=0;$('mapDialog').hidden=false;renderBigMap();$('mapClose').focus?.()}
function closeWorldMap(){if(!mapOpen)return;mapOpen=false;mapPointers.clear();$('mapDialog').hidden=true;keys={};resetTouch();syncMobileUI();last=0;nextStreet=clock+1.3}
function toggleWorldMap(){if(mapOpen)closeWorldMap();else openWorldMap()}
function mapZoomBy(f,ax=null,az=null){if(!mapOpen)return;let old=mapZoom;mapZoom=clamp(mapZoom*f,.24,4);if(ax!==null&&az!==null){let r=bigCanvas.getBoundingClientRect();mapCenter.x+=(ax-r.left-r.width/2)*(1/old-1/mapZoom);mapCenter.z+=(az-r.top-r.height/2)*(1/old-1/mapZoom);mapFollow=false}renderBigMap()}
function mapOverview(){let {cssW,cssH}=fullMapSize();mapFollow=false;mapCenter={x:0,z:-100};mapZoom=clamp(Math.min(cssW/540,cssH/740),.24,4);renderBigMap()}
const mapPointers=new Map();
miniCanvas.addEventListener('click',toggleWorldMap);miniCanvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();toggleWorldMap()}});
$('mapClose').onclick=closeWorldMap;$('mapPlus').onclick=()=>mapZoomBy(1.3);$('mapMinus').onclick=()=>mapZoomBy(1/1.3);$('mapOverview').onclick=mapOverview;$('mapCenter').onclick=()=>{mapFollow=true;mapZoom=1.3;renderBigMap()};
bigCanvas.addEventListener('wheel',e=>{if(mapOpen){e.preventDefault();mapZoomBy(e.deltaY<0?1.16:1/1.16,e.clientX,e.clientY)}},{passive:false});
bigCanvas.addEventListener('pointerdown',e=>{if(!mapOpen)return;e.preventDefault();mapPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});bigCanvas.setPointerCapture?.(e.pointerId)});
bigCanvas.addEventListener('pointermove',e=>{let p=mapPointers.get(e.pointerId);if(!p||!mapOpen)return;e.preventDefault();mapFollow=false;let other=[...mapPointers.entries()].find(([id])=>id!==e.pointerId)?.[1];if(other){let d1=Math.hypot(p.x-other.x,p.y-other.y),d2=Math.hypot(e.clientX-other.x,e.clientY-other.y);if(d1>4)mapZoomBy(d2/d1,(e.clientX+other.x)/2,(e.clientY+other.y)/2)}else{mapCenter.x=clamp(mapCenter.x-(e.clientX-p.x)/mapZoom,-350,350);mapCenter.z=clamp(mapCenter.z-(e.clientY-p.y)/mapZoom,-550,350)}mapPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});renderBigMap()});
for(let type of ['pointerup','pointercancel','lostpointercapture'])bigCanvas.addEventListener(type,e=>mapPointers.delete(e.pointerId));window.addEventListener('resize',()=>{if(mapOpen)renderBigMap()});

let cameraMode=0,camEye=null;let frames=0,fpstime=0,slowSamples=0,renderAt=0;function frame(t){requestAnimationFrame(frame);syncMobileUI();if(orientationBlocked){last=t;return}speechPump();let interval=active?1000/fpsCap:100;if(last&&t-last<interval-2)return;let elapsed=(t-last)/1000||.016,dt=Math.min(.12,elapsed);last=t;if(active&&!mapOpen){let remaining=dt;while(remaining>.0001){let step=Math.min(.033,remaining);update(step);remaining-=step}}let a=[],shadows=[],lamps=[],glows=[],moving=keys.w||keys.a||keys.s||keys.d;let radius=mobileMode?(quality<1?56:76):quality<.75?62:quality<1?85:116;for(let c of cars)if(Math.hypot(c.x-(active?player.x:-20),c.z-(active?player.z:0))<radius){carMesh(a,c);indicatorMesh(a,c);vehicleLamps(lamps,c);headlightGlow(glows,c);if(c.type==='Tuk-tuk')passengerMesh(a,c);if(quality>.65)shadow(shadows,c.x,c.z,c.type==='Truck'||c.type==='Bus'?1.25:.95,c.type==='Truck'||c.type==='Bus'?2.7:c.type==='Car'?1.9:1.4,c.a)}for(let p of people)if(!p.onboard&&!p.hiddenDefeated&&(Math.hypot(p.x-(active?player.x:-20),p.z-(active?player.z:0))<radius)){human(a,p.x,p.z,p.a,p.shirt,(p.speed||p.ownCar||p.angryUntil>clock)&&!(p.pause>0)&&!p.impact?Math.sin(clock*(p.angryUntil>clock||p.footChasing?8:5)+p.phase):0,p.impact?.y||0,p.pants||'#34454b',p.impact?.fall||0,p.impact?.mode==='flat',p.strikeUntil>clock?1:0,Boolean(p.officer));if(quality>.65)shadow(shadows,p.x,p.z,.35,p.impact?.fall?1:.36,p.a)}if(ride&&ride.condition<26){for(let i=0;i<3;i++){let h=(clock*.6+i*.35)%1.2;box(a,ride.x+Math.sin(ride.a)*.7,1.7+h,ride.z+Math.cos(ride.a)*.7,.16+h*.22,.18+h*.18,.16+h*.22,'#737d77',clock*.4)}}cashDropMesh(a);trafficSignalMesh(a);townSignalDraw(a);sceneMesh(a);let mark=marker();box(a,mark.x,.13,mark.z,2.5,.12,2.5,'#e8bd45',.785);box(a,mark.x,1.9+Math.sin(clock*3)*.25,mark.z,.35,.65,.35,'#ffdb54',clock);if(!ride){if(quality>.65)shadow(shadows,player.x,player.z,.38,.4,player.a);human(a,player.x,player.z,player.a,outfits[outfit].shirt,moving?Math.sin(clock*10):0,jump>0?Math.sin(jump/.64*PI)*1.1:0,outfits[outfit].pants,0,false,playerStrike>clock?1:0)}gl.bindBuffer(gl.ARRAY_BUFFER,dynamicBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);let angle=active?yaw:1.2,orbitDist=(ride?8.2:6.5)*[1,.65,1.4][cameraMode],pitch=clamp(cameraPitch,-.09,1.13),dist=orbitDist*Math.cos(pitch);if(active){while(dist>1.6&&!safe(player.x-Math.sin(angle)*dist,player.z-Math.cos(angle)*dist,.15))dist-=.4}let desired=active?[player.x-Math.sin(angle)*dist,Math.max(.45,(ride?1.15:1.18)+Math.sin(pitch)*orbitDist),player.z-Math.cos(angle)*dist]:[-22,13,34];if(!camEye||!active||Math.hypot(camEye[0]-desired[0],camEye[2]-desired[2])>25)camEye=desired;else{let t=1-Math.pow(.0005,dt);camEye=camEye.map((v,i)=>v+(desired[i]-v)*t);if(!safe(camEye[0],camEye[2],.15))camEye=desired}let target=active?[player.x+(ride?Math.sin(angle)*.82:0),ride?1.15:1.18,player.z+(ride?Math.cos(angle)*.82:0)]:[-20,1,0],m=vp(camEye,target,canvas.width/canvas.height);gl.clearColor(...skyColor,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawSky(target);drawWorld(m);if(glows.length){gl.bindBuffer(gl.ARRAY_BUFFER,glowBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(glows),gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);draw(glowBuffer,glows.length/6,m,.60,true);gl.depthMask(true);gl.disable(gl.BLEND)}if(quality>.65&&shadows.length){gl.bindBuffer(gl.ARRAY_BUFFER,shadowBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(shadows),gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);draw(shadowBuffer,shadows.length/6,m,.38);gl.depthMask(true);gl.disable(gl.BLEND)}draw(dynamicBuffer,a.length/6,m);if(lamps.length){gl.bindBuffer(gl.ARRAY_BUFFER,lampBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(lamps),gl.DYNAMIC_DRAW);draw(lampBuffer,lamps.length/6,m,1,true)}drawSigns(m);if(active){frames++;fpstime+=elapsed;if(fpstime>.7){let fps=Math.round(frames/fpstime);$('fps').textContent=fps+' FPS'+(adaptiveScale<.99?' · Adaptive':'');if(fps<fpsCap*.78){slowSamples++;if(slowSamples>=3&&adaptiveScale>(mobileMode?.78:.62)){adaptiveScale=Math.max(mobileMode?.78:.62,adaptiveScale-.08);resize();slowSamples=0}}else slowSamples=0;frames=0;fpstime=0}if(t-lastMapDraw>=90){lastMapDraw=t;minimap();if(mapOpen)renderBigMap()}}}function toggleFullscreen(){try{let result;if(document.fullscreenElement)result=document.exitFullscreen();else if(document.documentElement.requestFullscreen)result=document.documentElement.requestFullscreen();else saveStatus('Fullscreen unavailable in this browser.');if(result?.catch)result.catch(()=>saveStatus('Fullscreen unavailable.'))}catch(e){saveStatus('Fullscreen unavailable.')}}
$('fullscreen').onclick=toggleFullscreen;$('menuFullscreen').onclick=toggleFullscreen;$('saveGame').onclick=saveNow;$('exportSave').onclick=downloadSave;$('importSave').onclick=()=>$('savePicker').click();$('savePicker').onchange=e=>importSave(e.target.files[0]);window.addEventListener('pagehide',()=>{if(sessionStarted)persist()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)pause()});updateWeather(0);const restoredGame=restore();if(restoredGame){sessionStarted=true;missionHUD();vehicleHUD();socialHUD();$('start').firstChild.textContent='CONTINUE GAME ';$('reset').hidden=false;saveStatus('Saved progress found.')}if(mobileMode&&!restoredGame){quality=1.2;$('quality').value='1.2';fpsCap=30;$('fpsLimit').value='30';}setupMobile();resize();requestAnimationFrame(frame);
