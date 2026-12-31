/* SAL Living × Mountain View · the 3D stage
   Every photograph has a depth map. The stage moves a camera inside the photograph:
   near things pass faster than far ones, a doorway opens into the next room, water, trees and lights are alive. */
window.Stage=(cv)=>{
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
const VS=`#version 300 es
in vec2 a;out vec2 s;uniform vec2 V;void main(){gl_Position=vec4(a,0.,1.);s=vec2(a.x*.5+.5,.5-a.y*.5)*V;}`;
const FS=`#version 300 es
precision highp float;in vec2 s;out vec4 o;
uniform sampler2D T,D,K;uniform vec4 R,B,H;uniform vec3 C,G;uniform vec2 F,V,X;uniform float ns,qf,ft,time,night,hasK,expo,glow,pr,sun;
const float AR=1.7917;
vec2 at(vec2 p,float q){return F+p*(1.-C.z*q)+C.xy*vec2(1.,AR)*(q-qf);}
float dp(vec2 u){return texture(D,clamp(u,.001,.999)).r;}
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 tx(vec2 u,vec2 g,float m){u=clamp(u,.0008,.9992);return textureGrad(T,u,vec2(g.x*m,0.),vec2(0.,g.y*m)).rgb;}
void main(){
 vec2 p=(s-R.xy)/R.zw-F;
 float q1=min(1.,C.z>0.?.94/C.z:1.),dq=q1/24.,q=q1;bool hit=false;
 for(int i=0;i<24;i++){if(dp(at(p,q))>=q){hit=true;break;}q-=dq;}
 if(hit){float a=q,b=min(q+dq,q1);for(int i=0;i<6;i++){float m=.5*(a+b);if(dp(at(p,m))>=m)a=m;else b=m;}q=a;}else q=0.;
 vec2 u=at(p,q);vec3 k=hasK>.5?texture(K,clamp(u,0.,1.)).rgb:vec3(0.);
 if(hasK>.5){
  float sw=sin(time*1.15+u.x*38.+u.y*17.)+.6*sin(time*2.3+u.x*71.-u.y*33.);
  u+=k.g*vec2(sw,.35*sw)*.00055*(.35+q);
  float sc=mix(620.,120.,smoothstep(0.,.55,q));vec2 w=vec2(u.x*sc*.55,u.y*sc*2.1);
  float a=n2(w+vec2(time*.55,time*.9)),b=n2(w*1.9-vec2(time*.7,-time*.5));
  u+=k.b*vec2(a-.5,(b-.5)*.7)*mix(.0016,.0055,smoothstep(0.,.6,q));}
 vec2 g=vec2(1./(R.z*pr),1./(R.w*pr));vec3 c;
 float bl=abs(q-B.y)*B.x;
 if(bl>.0006){c=vec3(0.);float W=0.;float jit=h1(s)*6.28;for(int i=0;i<18;i++){if(float(i)>=ns)break;float r=sqrt((float(i)+.5)/ns),t=float(i)*2.39996+jit;vec2 d=vec2(cos(t),sin(t)*AR)*r*bl;float w=1.;vec3 e=tx(u+d,g,1.+bl*R.z*pr*.22);w=1.+1.6*smoothstep(.75,1.,max(e.r,e.g));c+=e*w;W+=w;}c/=W;}
 else c=tx(u,g,1.);
 float lu=dot(c,vec3(.3,.59,.11));
 if(hasK>.5){
  float sc=mix(900.,170.,smoothstep(0.,.55,q));vec2 w=vec2(u.x*sc*.6,u.y*sc*2.4);
  float sp=n2(w+vec2(time*1.1,time*.4))*n2(w*1.7-vec2(time*.8,time*1.3));
  float hi=smoothstep(.46,.95,sp);
  c+=k.b*(hi*.34*(1.-.55*night)*(.35+lu)+ (sp-.25)*.05);
  if(sun>0.){float cl=n2(u*vec2(3.2,4.6)+vec2(time*.018,time*.006));cl=smoothstep(.52,.86,cl);c*=1.-.17*cl*sun*(1.-night);}}
 if(night>.001){
  float sat=(max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)))/max(.05,max(c.r,max(c.g,c.b)));
  vec3 nn=mix(vec3(lu),c,.42);nn=pow(nn,vec3(1.25))*vec3(.175,.255,.42)*1.08;
  nn+=vec3(.010,.020,.040);
  nn+=k.b*smoothstep(.45,.8,sat)*smoothstep(.02,.18,c.b-c.r)*step(.04,q)*vec3(.0,.30,.36)*lu*1.6;
  float tw=.9+.1*sin(time*2.+h1(floor(u*260.))*40.);
  nn+=k.r*tw*(c*1.1+.22)*vec3(1.,.69,.38)*1.30;
  c=mix(c,nn,smoothstep(0.,1.,night));
  c+=vec3(.20,.07,.03)*(night*(1.-night)*4.)*(1.-smoothstep(0.,.55,u.y))*.9;}
 c*=expo;c=mix(c,c*c*(3.-2.*c),.10);
 float vg=length((s/V-.5)*vec2(1.05,.95));c*=1.-.30*smoothstep(.44,.90,vg);
 c+=(h1(s+fract(time)*61.)-.5)*.014;
 float al=1.;vec3 ad=vec3(0.);
 if(H.z>0.){vec2 v=(s-H.xy);float d=v.y<0.?length(v)/H.z:max(abs(v.x)/H.z,v.y/H.w);
  float in_=1.-smoothstep(1.-ft,1.+ft*.35,d);float rv=in_*G.x*(1.-smoothstep(B.w,B.w+.16,q));al=1.-rv;
  float rim=exp(-pow((d-1.)*7.,2.))*G.x;ad=vec3(1.,.74,.48)*rim*glow*(1.-smoothstep(B.w,B.w+.2,q));}
 al*=1.-B.z;
 o=vec4(max(c,0.)*al+ad*(1.-B.z),al);}`;
const sh=(t,x)=>{const h=gl.createShader(t);gl.shaderSource(h,x);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));return h};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);
const U={};for(let i=0;i<gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(P,i).name;U[n]=gl.getUniformLocation(P,n)}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const al=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
gl.uniform1i(U.T,0);gl.uniform1i(U.D,1);gl.uniform1i(U.K,2);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
const mk=(im,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,mip?gl.RGBA8:gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D);return t};
/* large pictures go to the graphics card in thin strips, one a frame, and never while the camera is moving */
const JOBS=[];let moving=false;
const strips=async im=>{const n=Math.ceil(im.height/ROW);if(n<2||!(window.ImageBitmap&&im instanceof ImageBitmap))return[im];try{return await Promise.all(Array.from({length:n},(_,i)=>createImageBitmap(im,0,i*ROW,im.width,Math.min(ROW,im.height-i*ROW))))}catch(e){return[im]}};
const ROW=256;
async function send(im,mip,n,urgent){const P=await strips(im);return new Promise((ok,no)=>JOBS.push({P,mip,n,u:urgent,w:im.width,h:im.height,i:0,ok,no}))}
function one(j){try{if(!j.t){j.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,j.t);gl.texStorage2D(gl.TEXTURE_2D,j.mip?1+Math.floor(Math.log2(Math.max(j.w,j.h))):1,gl.RGBA8,j.w,j.h);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,j.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)}
 else gl.bindTexture(gl.TEXTURE_2D,j.t);
 if(j.i<j.P.length){const p=j.P[j.i];gl.texSubImage2D(gl.TEXTURE_2D,0,0,j.i*ROW,p.width,p.height,gl.RGBA,gl.UNSIGNED_BYTE,p);if(j.P.length>1)p.close();j.i++;if(j.i<j.P.length||j.mip)return}
 else if(j.mip)gl.generateMipmap(gl.TEXTURE_2D);
 JOBS.splice(JOBS.indexOf(j),1);j.ok(j.t)}catch(e){JOBS.splice(JOBS.indexOf(j),1);j.no(e)}}
function pump(){if(!JOBS.length)return;gl.activeTexture(gl.TEXTURE0);const u=JOBS.find(j=>j.u);if(moving&&!u)return;const t=performance.now();let k=0;do{const j=JOBS.find(j=>j.u)||(moving?null:JOBS[0]);if(!j)break;one(j);k++}while((u&&!moving?k<4:k<1)&&performance.now()-t<5)}
const blank=mk(new ImageData(1,1),false);
const MASKED=new Set('world k1 k2 k9 sz_exterior sz_arrival sz_aerial sz_rooftop tw_exterior tw_arrival tw_garden chef_garden vu_exterior vu_arrival vu_garden vu_roof chef_vacation vu_pool vu_beach vu_kidsclub nc_rooftop nc_penthouse'.split(' '));
/* pictures: a light one first, the full-resolution one once you have arrived */
const get=async(u,o)=>{const r=await fetch(u);if(!r.ok)throw Error(u);const b=await r.blob();try{return await createImageBitmap(b,o||{})}catch(e){const i=new Image();i.src=URL.createObjectURL(b);await i.decode();return i}};
const N={};let seq=0,bigOK=()=>true;const maxT=gl.getParameter(gl.MAX_TEXTURE_SIZE);
const dc=document.createElement('canvas');dc.width=160;dc.height=90;const dx=dc.getContext('2d',{willReadFrequently:true});
function load(n,urgent){let e=N[n];if(urgent)JOBS.forEach(j=>{if(j.n===n)j.u=1});if(e){if(urgent)e.u=1;if(e.p)return e.p;return e.p=back(e)}e=N[n]={n,use:++seq,u:urgent?1:0};e.p=(async()=>{const[m,d,k]=await Promise.all([get('s/m/'+n+'.webp'),get('s/d/'+n+'.jpg'),MASKED.has(n)?get('s/k/'+n+'.jpg'):null]);
  dx.drawImage(d,0,0,160,90);const a=dx.getImageData(0,0,160,90).data;e.dm=new Uint8Array(14400);for(let i=0;i<14400;i++)e.dm[i]=a[i*4];
  e.src={m,d,k};const[t,dt,kt]=await Promise.all([send(m,true,n,e.u),send(d,false,n,e.u),k?send(k,false,n,e.u):null]);e.t=t;e.dt=dt;e.kt=kt;e.ready=true;return e})();e.p.catch(()=>{delete N[n]});return e.p}
/* a room that was put away comes back the same quiet way */
async function back(e){const{m,d,k}=e.src;[e.t,e.dt,e.kt]=await Promise.all([send(m,true,e.n,e.u),send(d,false,e.n,e.u),k?send(k,false,e.n,e.u):null]);e.ready=true;return e}
function up(e){if(e.t||!e.src)return;e.t=mk(e.src.m,true);e.dt=mk(e.src.d,false);if(e.src.k)e.kt=mk(e.src.k,false)}
async function big(n){const e=N[n];if(!e||!e.ready||e.l||e.lp)return;e.lp=1;try{const im=await get('s/l/'+n+'.webp');if(Math.max(im.width,im.height)<=maxT){const t=await send(im,true,n+'+',0);e.l=t;e.lm=0}im.close&&im.close();e.lp=0;trim()}catch(x){e.lp=0}}
function trim(){const B=Object.values(N).filter(e=>e.l).sort((a,b)=>b.use-a.use);B.slice(3).forEach(e=>{gl.deleteTexture(e.l);e.l=null});
 const M=Object.values(N).filter(e=>e.t).sort((a,b)=>b.use-a.use);M.slice(16).forEach(e=>{[e.t,e.dt,e.kt].forEach(t=>t&&gl.deleteTexture(t));e.t=e.dt=e.kt=null;e.ready=false;e.p=null})}
const depth=(n,x,y)=>{const e=N[n];if(!e||!e.dm)return .35;const X=Math.max(0,Math.min(159,x*160|0)),Y=Math.max(0,Math.min(89,y*90|0));return e.dm[Y*160+X]/255};
let W=0,H=0,pr=1,scale=1;
let calm=0,sm=1;const STILL=5.4e6,MOVE=3.1e6;   /* most pixels drawn when still, and in a move */
function size(){W=innerWidth;H=innerHeight;const lo=moving||calm<16;pr=Math.min(window.devicePixelRatio||1,2,Math.sqrt((lo?MOVE:STILL)/(W*H)))*(lo?Math.min(scale,sm):scale);const w=Math.round(W*pr),h=Math.round(H*pr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h)}
const bind=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)};
let lt=0;
function draw(Ls,time){const dt=Math.min(.05,Math.max(0,time-lt));lt=time;calm=moving?0:calm+1;pump();size();gl.uniform1f(U.ns,moving?11:18);gl.clearColor(.059,.106,.18,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.V,W,H);gl.uniform1f(U.time,time%1000);gl.uniform1f(U.pr,pr);
 let ok=true;for(const l of Ls){const e=N[l.img];if(!e||!e.ready){ok=false;continue}up(e);e.use=++seq;if(e.l&&e.lm<1&&!moving)e.lm=Math.min(1,e.lm+dt/.55);const L2=e.l&&e.lm>0;bind(0,L2&&e.lm>=1?e.l:e.t);bind(1,e.dt);bind(2,e.kt||blank);
  gl.uniform4f(U.R,l.r[0],l.r[1],l.r[2],l.r[3]);gl.uniform3f(U.C,l.tx||0,l.ty||0,l.tz||0);gl.uniform2f(U.F,l.fx==null?.5:l.fx,l.fy==null?.5:l.fy);gl.uniform1f(U.qf,l.qf==null?.35:l.qf);
  gl.uniform4f(U.B,l.blur||0,l.qb==null?.35:l.qb,l.fade||0,l.thr==null?2:l.thr);const h=l.hole;gl.uniform4f(U.H,h?h[0]:0,h?h[1]:0,h?h[2]:0,h?h[3]:0);gl.uniform1f(U.ft,h?h[4]:0);gl.uniform3f(U.G,h?h[5]:0,0,0);
  gl.uniform1f(U.glow,l.glow||0);gl.uniform1f(U.night,l.night||0);gl.uniform1f(U.hasK,e.kt?1:0);gl.uniform1f(U.expo,l.expo==null?1:l.expo);gl.uniform1f(U.sun,l.sun||0);
  gl.drawArrays(gl.TRIANGLES,0,3);
  /* the full picture fades in over the first one, so nothing jumps into focus */
  if(L2&&e.lm<1){const m=e.lm*e.lm*(3-2*e.lm);bind(0,e.l);gl.uniform4f(U.B,l.blur||0,l.qb==null?.35:l.qb,1-m*(1-(l.fade||0)),l.thr==null?2:l.thr);gl.drawArrays(gl.TRIANGLES,0,3)}}return ok}
/* where a point of the picture is on the screen, with the camera where it is now */
const project=(l,x,y)=>{const fx=l.fx==null?.5:l.fx,fy=l.fy==null?.5:l.fy,q=depth(l.img,x,y),k=Math.max(.06,1-(l.tz||0)*q),qf=l.qf==null?.35:l.qf;
 return [l.r[0]+(fx+(x-fx-(l.tx||0)*(q-qf))/k)*l.r[2],l.r[1]+(fy+(y-fy-(l.ty||0)*1.7917*(q-qf))/k)*l.r[3]]};
let lost=false;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
return{load,big,draw,project,depth,N,get lost(){return lost},set bigOK(f){bigOK=f},get scale(){return scale},set scale(v){scale=v},get moveScale(){return sm},set moveScale(v){sm=v},get moving(){return moving},set moving(v){moving=v},get waiting(){return JOBS.length}}};
