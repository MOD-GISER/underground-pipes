(function(){
'use strict';
const D=window.TANK_DATA, C=window.TANK_CONFIG, $=id=>document.getElementById(id);
const rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
// ---------------------------------------------------------------- coordinates
const G=D.georef; let mode='rigid'; let zEx=C.defaults.zExag;
const REF={E:G.similarity.cd[0],N:G.similarity.cd[1]};
function tf(){const t=G[mode];const th=rad(t.theta_deg);return{s:t.s,c:Math.cos(th),sn:Math.sin(th),cs:t.cs,cd:t.cd};}
let T=tf();
function loc2en(x,y){const dx=x-T.cs[0],dy=y-T.cs[1];return[T.cd[0]+T.s*(dx*T.c-dy*T.sn),T.cd[1]+T.s*(dx*T.sn+dy*T.c)];}
function en2loc(E,N){const u=(E-T.cd[0])/T.s,v=(N-T.cd[1])/T.s;return[T.cs[0]+u*T.c+v*T.sn,T.cs[1]-u*T.sn+v*T.c];}
function loc2w(x,y,z){const e=loc2en(x,y);return[e[0]-REF.E,e[1]-REF.N,z*zEx];}
function utm2ll(E,N){const a=6378137,f=1/298.257223563,k0=0.9996,E0=500000,lam0=rad(27);
 const n=f/(2-f),A=a/(1+n)*(1+n*n/4+Math.pow(n,4)/64);
 const b=[0,n/2-2*n*n/3+37*Math.pow(n,3)/96-Math.pow(n,4)/360,n*n/48+Math.pow(n,3)/15-437*Math.pow(n,4)/1440,17*Math.pow(n,3)/480-37*Math.pow(n,4)/840,4397*Math.pow(n,4)/161280];
 const d=[0,2*n-2*n*n/3-2*Math.pow(n,3)+116*Math.pow(n,4)/45,7*n*n/3-8*Math.pow(n,3)/5-227*Math.pow(n,4)/45,56*Math.pow(n,3)/15-136*Math.pow(n,4)/35,4279*Math.pow(n,4)/630];
 const xi=N/(k0*A),eta=(E-E0)/(k0*A);let x2=xi,e2=eta;
 for(let j=1;j<=4;j++){x2-=b[j]*Math.sin(2*j*xi)*Math.cosh(2*j*eta);e2-=b[j]*Math.cos(2*j*xi)*Math.sinh(2*j*eta);}
 const chi=Math.asin(Math.sin(x2)/Math.cosh(e2));let phi=chi;for(let j=1;j<=4;j++)phi+=d[j]*Math.sin(2*j*chi);
 return[deg(phi),deg(lam0+Math.atan2(Math.sinh(e2),Math.cos(x2)))];}
function ll2utm(lat,lon){const a=6378137,f=1/298.257223563,k0=0.9996,E0=500000,lam0=rad(27);
 const n=f/(2-f),A=a/(1+n)*(1+n*n/4+Math.pow(n,4)/64);
 const al=[0,n/2-2*n*n/3+5*Math.pow(n,3)/16+41*Math.pow(n,4)/180,13*n*n/48-3*Math.pow(n,3)/5+557*Math.pow(n,4)/1440,61*Math.pow(n,3)/240-103*Math.pow(n,4)/140,49561*Math.pow(n,4)/161280];
 const ph=rad(lat),dl=rad(lon)-lam0,q=2*Math.sqrt(n)/(1+n);
 const t=Math.sinh(Math.atanh(Math.sin(ph))-q*Math.atanh(q*Math.sin(ph)));
 const xi=Math.atan2(t,Math.cos(dl)),eta=Math.atanh(Math.sin(dl)/Math.sqrt(1+t*t));let X=xi,Y=eta;
 for(let j=1;j<=4;j++){X+=al[j]*Math.sin(2*j*xi)*Math.cosh(2*j*eta);Y+=al[j]*Math.cos(2*j*xi)*Math.sinh(2*j*eta);}
 return[E0+k0*A*Y,k0*A*X];}
window.__utm2ll=utm2ll;window.__ll2utm=ll2utm;
// ---------------------------------------------------------------- math
const M={
 persp(f,a,n,fa){const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0];},
 ortho(w,h,n,f){return[1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1];},
 look(e,c,u){let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2];let l=Math.hypot(zx,zy,zz);zx/=l;zy/=l;zz/=l;
  let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=Math.hypot(xx,xy,xz);xx/=l;xy/=l;xz/=l;
  const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
  return[xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1];},
 mul(a,b){const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s;}return o;},
 inv(m){const i=new Array(16),a=m;
  i[0]=a[5]*a[10]*a[15]-a[5]*a[11]*a[14]-a[9]*a[6]*a[15]+a[9]*a[7]*a[14]+a[13]*a[6]*a[11]-a[13]*a[7]*a[10];
  i[4]=-a[4]*a[10]*a[15]+a[4]*a[11]*a[14]+a[8]*a[6]*a[15]-a[8]*a[7]*a[14]-a[12]*a[6]*a[11]+a[12]*a[7]*a[10];
  i[8]=a[4]*a[9]*a[15]-a[4]*a[11]*a[13]-a[8]*a[5]*a[15]+a[8]*a[7]*a[13]+a[12]*a[5]*a[11]-a[12]*a[7]*a[9];
  i[12]=-a[4]*a[9]*a[14]+a[4]*a[10]*a[13]+a[8]*a[5]*a[14]-a[8]*a[6]*a[13]-a[12]*a[5]*a[10]+a[12]*a[6]*a[9];
  i[1]=-a[1]*a[10]*a[15]+a[1]*a[11]*a[14]+a[9]*a[2]*a[15]-a[9]*a[3]*a[14]-a[13]*a[2]*a[11]+a[13]*a[3]*a[10];
  i[5]=a[0]*a[10]*a[15]-a[0]*a[11]*a[14]-a[8]*a[2]*a[15]+a[8]*a[3]*a[14]+a[12]*a[2]*a[11]-a[12]*a[3]*a[10];
  i[9]=-a[0]*a[9]*a[15]+a[0]*a[11]*a[13]+a[8]*a[1]*a[15]-a[8]*a[3]*a[13]-a[12]*a[1]*a[11]+a[12]*a[3]*a[9];
  i[13]=a[0]*a[9]*a[14]-a[0]*a[10]*a[13]-a[8]*a[1]*a[14]+a[8]*a[2]*a[13]+a[12]*a[1]*a[10]-a[12]*a[2]*a[9];
  i[2]=a[1]*a[6]*a[15]-a[1]*a[7]*a[14]-a[5]*a[2]*a[15]+a[5]*a[3]*a[14]+a[13]*a[2]*a[7]-a[13]*a[3]*a[6];
  i[6]=-a[0]*a[6]*a[15]+a[0]*a[7]*a[14]+a[4]*a[2]*a[15]-a[4]*a[3]*a[14]-a[12]*a[2]*a[7]+a[12]*a[3]*a[6];
  i[10]=a[0]*a[5]*a[15]-a[0]*a[7]*a[13]-a[4]*a[1]*a[15]+a[4]*a[3]*a[13]+a[12]*a[1]*a[7]-a[12]*a[3]*a[5];
  i[14]=-a[0]*a[5]*a[14]+a[0]*a[6]*a[13]+a[4]*a[1]*a[14]-a[4]*a[2]*a[13]-a[12]*a[1]*a[6]+a[12]*a[2]*a[5];
  i[3]=-a[1]*a[6]*a[11]+a[1]*a[7]*a[10]+a[5]*a[2]*a[11]-a[5]*a[3]*a[10]-a[9]*a[2]*a[7]+a[9]*a[3]*a[6];
  i[7]=a[0]*a[6]*a[11]-a[0]*a[7]*a[10]-a[4]*a[2]*a[11]+a[4]*a[3]*a[10]+a[8]*a[2]*a[7]-a[8]*a[3]*a[6];
  i[11]=-a[0]*a[5]*a[11]+a[0]*a[7]*a[9]+a[4]*a[1]*a[11]-a[4]*a[3]*a[9]-a[8]*a[1]*a[7]+a[8]*a[3]*a[5];
  i[15]=a[0]*a[5]*a[10]-a[0]*a[6]*a[9]-a[4]*a[1]*a[10]+a[4]*a[2]*a[9]+a[8]*a[1]*a[6]-a[8]*a[2]*a[5];
  let d=a[0]*i[0]+a[1]*i[4]+a[2]*i[8]+a[3]*i[12];d=1/d;return i.map(x=>x*d);},
 tp(m,x,y,z,w){return[m[0]*x+m[4]*y+m[8]*z+m[12]*w,m[1]*x+m[5]*y+m[9]*z+m[13]*w,m[2]*x+m[6]*y+m[10]*z+m[14]*w,m[3]*x+m[7]*y+m[11]*z+m[15]*w];}
};
// ---------------------------------------------------------------- data decode
function b64(s){const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer;}
const EL=D.elements.map((e,k)=>{const f=x=>typeof x==='string'?new Float32Array(b64(x)):x;const i=typeof e.i!=='string'?e.i:e.it===16?new Uint16Array(b64(e.i)):new Uint32Array(b64(e.i));return{id:k,n:e.n,l:e.l,v:f(e.v),i,nt:i.length/3,pr:e.pr,ed:f(e.ed),ce:f(e.ce),pipe:e.pipe||null};});
// ---------------------------------------------------------------- gl
const cv=$('c');const gl=cv.getContext('webgl',{antialias:true,alpha:true,preserveDrawingBuffer:false})||cv.getContext('experimental-webgl');
if(!gl){document.body.innerHTML='<p style="padding:20px;font:16px sans-serif">WebGL is not available in this browser.</p>';return;}
function sh(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
function prog(vs,fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p;}
const P1=prog('attribute vec3 p;attribute vec3 n;uniform mat4 vp;varying vec3 vn;varying float vz;void main(){vn=n;vz=p.z;gl_Position=vp*vec4(p,1.0);}',
 'precision mediump float;varying vec3 vn;varying float vz;uniform vec3 col;uniform float clipz;uniform float tint;void main(){if(vz>clipz)discard;vec3 n=normalize(vn);vec3 l1=normalize(vec3(-0.45,-0.35,0.82));vec3 l2=normalize(vec3(0.6,0.5,0.25));float d=abs(dot(n,l1))*0.62+abs(dot(n,l2))*0.22;vec3 c=col*(0.50+d*0.8);c=mix(c,vec3(1.0,0.85,0.1),tint);gl_FragColor=vec4(c,1.0);}');
const P2=prog('attribute vec3 p;uniform mat4 vp;void main(){gl_Position=vp*vec4(p,1.0);}','precision mediump float;uniform vec3 col;void main(){gl_FragColor=vec4(col,1.0);}');
const U1={vp:gl.getUniformLocation(P1,'vp'),col:gl.getUniformLocation(P1,'col'),clipz:gl.getUniformLocation(P1,'clipz'),tint:gl.getUniformLocation(P1,'tint')};
const U2={vp:gl.getUniformLocation(P2,'vp'),col:gl.getUniformLocation(P2,'col')};
function hex(h){return[parseInt(h.substr(1,2),16)/255,parseInt(h.substr(3,2),16)/255,parseInt(h.substr(5,2),16)/255];}
// per element world buffers (rebuilt when transform / exaggeration change)
function rebuild(){
 T=tf();
 for(const e of EL){
  const nt=e.i.length/3;const pos=new Float32Array(nt*9),nor=new Float32Array(nt*9);
  const wv=new Float32Array(e.v.length);
  for(let k=0;k<e.v.length;k+=3){const w=loc2w(e.v[k],e.v[k+1],e.v[k+2]);wv[k]=w[0];wv[k+1]=w[1];wv[k+2]=w[2];}
  let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  for(let t=0;t<nt;t++){
   const a=e.i[t*3]*3,b=e.i[t*3+1]*3,c=e.i[t*3+2]*3;
   const ux=wv[b]-wv[a],uy=wv[b+1]-wv[a+1],uz=wv[b+2]-wv[a+2],vx=wv[c]-wv[a],vy=wv[c+1]-wv[a+1],vz=wv[c+2]-wv[a+2];
   let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
   const idx=[a,b,c];
   for(let q=0;q<3;q++){const s=idx[q];for(let d=0;d<3;d++){const val=wv[s+d];pos[t*9+q*3+d]=val;if(val<mn[d])mn[d]=val;if(val>mx[d])mx[d]=val;}nor[t*9+q*3]=nx;nor[t*9+q*3+1]=ny;nor[t*9+q*3+2]=nz;}
  }
  e.pos=pos;e.mn=mn;e.mx=mx;e.nt=nt;
  if(!e.bp){e.bp=gl.createBuffer();e.bn=gl.createBuffer();}
  gl.bindBuffer(gl.ARRAY_BUFFER,e.bp);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,e.bn);gl.bufferData(gl.ARRAY_BUFFER,nor,gl.STATIC_DRAW);
  // snap data (world coords, float64): unique endpoints, centres, segments
  {const key=new Map(),pts=[],segs=[];
   const ad=(x,y,z)=>{const k=Math.round(x*1e4)+','+Math.round(y*1e4)+','+Math.round(z*1e4);if(!key.has(k)){key.set(k,1);const w=loc2w(x,y,z);pts.push(w[0],w[1],w[2]);}};
   for(let k=0;k<e.ed.length;k+=6){ad(e.ed[k],e.ed[k+1],e.ed[k+2]);ad(e.ed[k+3],e.ed[k+4],e.ed[k+5]);
    const a=loc2w(e.ed[k],e.ed[k+1],e.ed[k+2]),b=loc2w(e.ed[k+3],e.ed[k+4],e.ed[k+5]);segs.push(a[0],a[1],a[2],b[0],b[1],b[2]);}
   const cen=[];for(let k=0;k<e.ce.length;k+=3){const w=loc2w(e.ce[k],e.ce[k+1],e.ce[k+2]);cen.push(w[0],w[1],w[2]);}
   e.sp=Float64Array.from(pts);e.ss=Float64Array.from(segs);e.sc=Float64Array.from(cen);}
 }
 buildLines();
 let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const e of EL)for(let d=0;d<3;d++){lo[d]=Math.min(lo[d],e.mn[d]);hi[d]=Math.max(hi[d],e.mx[d]);}
 bounds={lo,hi};
 buildExtra();buildSec();if(typeof gpsLayout==='function'&&gps.has)gpsLayout();
}
const secS={a:null,b:null,pre:null,buf:null,n:0,lab:[]};
const gps={has:false,on:false,id:null,follow:false,E:0,N:0,acc:0,lx:0,ly:0,w:null,inside:false,buf:null,n:0};
function buildSec(){const A=secS.a,B=secS.pre||secS.b;if(!A||!B){secS.n=0;secS.lab=[];return;}
 const zt=(bounds?bounds.hi[2]:10)+0.3,L=[],W=(x,y)=>loc2w(x,y,0);
 const a=W(A[0],A[1]),b=W(B[0],B[1]);L.push(a[0],a[1],zt,b[0],b[1],zt);
 const dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,vx=-uy,vy=ux,mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2;
 const tip=W(mx+vx*6,my+vy*6),m0=W(mx,my),h1=W(mx+vx*4.2-ux*1.2,my+vy*4.2-uy*1.2),h2=W(mx+vx*4.2+ux*1.2,my+vy*4.2+uy*1.2);
 L.push(m0[0],m0[1],zt,tip[0],tip[1],zt,tip[0],tip[1],zt,h1[0],h1[1],zt,tip[0],tip[1],zt,h2[0],h2[1],zt);
 secS.buf=secS.buf||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,secS.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L),gl.DYNAMIC_DRAW);secS.n=L.length/3;
 secS.lab=[{n:'A',p:[a[0],a[1],zt]},{n:secS.pre?'':'B',p:[b[0],b[1],zt]}];}
function setSecLine(a,b,pre){secS.a=a||null;secS.b=b||null;secS.pre=pre||null;buildSec();req();}
let siteBuf=null,siteN=0,flowBuf=null,flowN=0,flowSig='',ringBuf=null,ringN=0,gndBuf=null,progLabels=[],exLabels=[],exBuf=null,exN=0;
function mkBuf(buf,arr){buf=buf||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return buf;}
function buildExtra(){const z=AP.ground*zEx,S=window.SITEPLAN||[],L=[];for(let k=0;k<S.length;k+=4)L.push(S[k],S[k+1],z,S[k+2],S[k+3],z);siteBuf=mkBuf(siteBuf,L);siteN=L.length/3;
 const R=[];progLabels=[];for(const q of AP.inProgress){const x=q.E-REF.E,y=q.N-REF.N;if(q.r)for(let k=0;k<72;k++){const a=k/72*2*Math.PI,b=(k+1)/72*2*Math.PI;R.push(x+q.r*Math.cos(a),y+q.r*Math.sin(a),z+0.05,x+q.r*Math.cos(b),y+q.r*Math.sin(b),z+0.05);}
  progLabels.push({n:q.name+' – '+AP.inProgressText,p:[x,y,z+0.1]});}
 ringBuf=mkBuf(ringBuf,R);ringN=R.length/3;
 const X=[];exLabels=[];for(const q of (AP.exits||[])){const x=q.E-REF.E,y=q.N-REF.N,r=2.2;for(let k=0;k<48;k++){const a=k/48*2*Math.PI,b=(k+1)/48*2*Math.PI;X.push(x+r*Math.cos(a),y+r*Math.sin(a),q.Z*zEx,x+r*Math.cos(b),y+r*Math.sin(b),q.Z*zEx);}
  X.push(x-r,y,q.Z*zEx,x+r,y,q.Z*zEx,x,y-r,q.Z*zEx,x,y+r,q.Z*zEx);
  exLabels.push({n:q.line+' '+q.size+' exit (axis '+q.Z.toFixed(2)+')',p:[x,y,q.Z*zEx+3]});}
 exBuf=mkBuf(exBuf,X);exN=X.length/3;
 let b0=bounds.lo,b1=bounds.hi;gndBuf=mkBuf(gndBuf,[b0[0],b0[1],z,b1[0],b0[1],z,b1[0],b1[1],z,b0[0],b0[1],z,b1[0],b1[1],z,b0[0],b1[1],z]);flowSig='';}
function buildFlow(){const byId={};for(const e of EL)if(e.pipe)byId[e.pipe.id]=e;const L=[];
 for(const f of (window.FLOW||[])){const e=byId[f[6]];if(!e||!vis[e.l])continue;const[x,y,z,ux,uy,od]=f,s=Math.max(1,od),Z=z*zEx,vx=-uy,vy=ux;
  for(const o of [0,-0.7*s]){const tx=x+ux*(o+0.6*s),ty=y+uy*(o+0.6*s);L.push(tx,ty,Z,tx-ux*s+vx*od*0.42,ty-uy*s+vy*od*0.42,Z,tx,ty,Z,tx-ux*s-vx*od*0.42,ty-uy*s-vy*od*0.42,Z);}}
 flowBuf=mkBuf(flowBuf,L);flowN=L.length/3;}
let bounds=null,lineBuf=null,lineN=0,ctlBuf=null,ctlN=0,gridLabels=[],ctlLabels=[];
function buildLines(){
 const z0=C.refZ*zEx,L=[];gridLabels=[];
 for(const g of D.grids){
  const a=g.dir==='v'?loc2w(g.pos,g.a,C.refZ):loc2w(g.a,g.pos,C.refZ),b=g.dir==='v'?loc2w(g.pos,g.b,C.refZ):loc2w(g.b,g.pos,C.refZ);
  L.push(a[0],a[1],z0+0.05,b[0],b[1],z0+0.05);gridLabels.push({n:g.name,p:a},{n:g.name,p:b});
 }
 lineBuf=lineBuf||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,lineBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L),gl.STATIC_DRAW);lineN=L.length/3;
 const K=[];ctlLabels=[];
 for(const p of G.points){const w=loc2w(p.x,p.y,C.refZ),zt=10*zEx+3;K.push(w[0],w[1],w[2],w[0],w[1],zt);ctlLabels.push({n:p.name,p:[w[0],w[1],zt]});}
 ctlBuf=ctlBuf||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ctlBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(K),gl.STATIC_DRAW);ctlN=K.length/3;
}
// ---------------------------------------------------------------- state / UI
const vis={};for(const k in C.layers)vis[k]=C.layers[k].visible;
const AP=window.APP_CONFIG,SC=window.SCENE;let colorMode='type',hiFit=false,showSite=true,showFlow=true,showGround=false,showProg=true,showExit=true,showExLab=true;
const matOn={},srvOn={};for(const k in AP.materials)matOn[k]=true;for(const k in AP.services)srvOn[k]=true;
function applyStyle(){for(const k in C.layers){const L=C.layers[k],p=L.pipe;if(!p)continue;vis[k]=matOn[p.mat]&&srvOn[p.srv];
 L.color=colorMode==='type'?AP.materials[p.mat]:colorMode==='service'?AP.services[p.srv]:p.check?'#dc1e1e':SC.LV[p.lv][0];
 if(hiFit&&p.fit&&colorMode!=='level')L.color=p.check?'#ff3b30':'#f4f6f8';}}
applyStyle();let showGrid=C.grids.visible,showCtl=C.control.visible,showSecL=true;
const cam={tx:0,ty:0,tz:0,dist:300,az:-60,el:35,ortho:C.defaults.ortho};
let cutOn=C.defaults.cutOn,cutZ=9;
function fit(){const b=bounds;cam.tx=(b.lo[0]+b.hi[0])/2;cam.ty=(b.lo[1]+b.hi[1])/2;cam.tz=(b.lo[2]+b.hi[2])/2;cam.dist=Math.hypot(b.hi[0]-b.lo[0],b.hi[1]-b.lo[1])*0.85;}
function flyTo(i){const p=G.points[i],w=loc2w(p.x,p.y,0);cam.tx=w[0];cam.ty=w[1];cam.tz=2*zEx;cam.dist=Math.max(60,p.dist);req();}
function setView(v){if(v==='plan'){cam.el=89.9;cam.az=-90;cam.ortho=true;}else if(v==='3d'){cam.el=32;cam.az=-62;cam.ortho=false;}fit();syncUI();}
const walk={on:false,x:0,y:0,z:0,yaw:0,pitch:0,keys:{},fly:null,eyeH:1.7,speed:6};
function matrices(){
 const w=cv.clientWidth,h=cv.clientHeight,asp=w/h;
 if(walk.on){const cp=Math.cos(walk.pitch),eye=[walk.x,walk.y,walk.z];const V=M.look(eye,[eye[0]+cp*Math.cos(walk.yaw),eye[1]+cp*Math.sin(walk.yaw),eye[2]+Math.sin(walk.pitch)],[0,0,1]);const P=M.persp(rad(65),asp,0.08,4000);return{V,P,VP:M.mul(P,V),eye};}const el=rad(cam.el),az=rad(cam.az);
 const eye=[cam.tx+cam.dist*Math.cos(el)*Math.cos(az),cam.ty+cam.dist*Math.cos(el)*Math.sin(az),cam.tz+cam.dist*Math.sin(el)];
 const V=M.look(eye,[cam.tx,cam.ty,cam.tz],[0,0,1]);
 const P=cam.ortho?M.ortho(cam.dist*0.5*asp,cam.dist*0.5,cam.dist*0.01,cam.dist*8):M.persp(rad(38),asp,cam.dist*0.01,cam.dist*10);
 return{V,P,VP:M.mul(P,V),eye};}
function project(p,m){const q=M.tp(m.VP,p[0],p[1],p[2],1);if(q[3]<=0)return null;return[(q[0]/q[3]*0.5+0.5)*cv.clientWidth,(1-(q[1]/q[3]*0.5+0.5))*cv.clientHeight];}
// ---------------------------------------------------------------- picking
function ray(px,py,m){const inv=M.inv(m.VP);const nx=px/cv.clientWidth*2-1,ny=1-py/cv.clientHeight*2;
 const a=M.tp(inv,nx,ny,-1,1),b=M.tp(inv,nx,ny,1,1);const A=[a[0]/a[3],a[1]/a[3],a[2]/a[3]],B=[b[0]/b[3],b[1]/b[3],b[2]/b[3]];
 let d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]];const l=Math.hypot(d[0],d[1],d[2]);d=d.map(x=>x/l);return{o:A,d};}
function hitBox(r,mn,mx){let t0=0,t1=1e12;for(let i=0;i<3;i++){const inv=1/(r.d[i]||1e-12);let a=(mn[i]-r.o[i])*inv,b=(mx[i]-r.o[i])*inv;if(a>b){const t=a;a=b;b=t;}t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false;}return true;}
function rayHit(r,cz,solid){let best=1e12,bel=null;
 for(const e of EL){if(!vis[e.l])continue;if(solid&&!(C.layers[e.l]&&C.layers[e.l].building))continue;if(!hitBox(r,e.mn,e.mx))continue;const P=e.pos;
  for(let t=0;t<e.nt;t++){const o=t*9;
   const e1x=P[o+3]-P[o],e1y=P[o+4]-P[o+1],e1z=P[o+5]-P[o+2],e2x=P[o+6]-P[o],e2y=P[o+7]-P[o+1],e2z=P[o+8]-P[o+2];
   const hx=r.d[1]*e2z-r.d[2]*e2y,hy=r.d[2]*e2x-r.d[0]*e2z,hz=r.d[0]*e2y-r.d[1]*e2x;const a=e1x*hx+e1y*hy+e1z*hz;if(Math.abs(a)<1e-12)continue;
   const f=1/a,sx=r.o[0]-P[o],sy=r.o[1]-P[o+1],sz=r.o[2]-P[o+2];const u=f*(sx*hx+sy*hy+sz*hz);if(u<0||u>1)continue;
   const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x;const v=f*(r.d[0]*qx+r.d[1]*qy+r.d[2]*qz);if(v<0||u+v>1)continue;
   const tt=f*(e2x*qx+e2y*qy+e2z*qz);if(tt>1e-6&&tt<best){const zz=r.o[2]+r.d[2]*tt;if(zz<=cz){best=tt;bel=e;}}}}
 return bel?{t:best,el:bel}:null;}
function pick(px,py){const m=matrices();const r=ray(px,py,m);const h=rayHit(r,cutOn?cutZ*zEx:1e9);if(!h)return null;
 return{w:[r.o[0]+r.d[0]*h.t,r.o[1]+r.d[1]*h.t,r.o[2]+r.d[2]*h.t],el:h.el,type:'Surface'};}
// ---------------------------------------------------------------- snap (endpoint / centre / midpoint / nearest on edge)
let snapOn=true;const snapKinds={end:true,cen:true,mid:true,near:true};
function snapAt(px,py,tol){
 const m=matrices(),W=cv.clientWidth,H=cv.clientHeight,VP=m.VP,cz=cutOn?cutZ*zEx:1e9;tol=tol||14;
 const sc=(x,y,z)=>{const q3=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];if(q3<=1e-9)return null;
  return[((VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/q3*0.5+0.5)*W,(1-((VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/q3*0.5+0.5))*H,q3];};
 const A=[],B=[],Cc=[];   // end+centre, mid, nearest
 for(const e of EL){if(!vis[e.l])continue;
  if(snapKinds.end){const P=e.sp;for(let k=0;k<P.length;k+=3){if(P[k+2]>cz)continue;const s=sc(P[k],P[k+1],P[k+2]);if(!s)continue;const d=Math.hypot(s[0]-px,s[1]-py);if(d<tol)A.push({d,w:[P[k],P[k+1],P[k+2]],el:e,type:'Endpoint'});}}
  if(snapKinds.cen){const P=e.sc;for(let k=0;k<P.length;k+=3){if(P[k+2]>cz)continue;const s=sc(P[k],P[k+1],P[k+2]);if(!s)continue;const d=Math.hypot(s[0]-px,s[1]-py);if(d<tol)A.push({d:d-0.01,w:[P[k],P[k+1],P[k+2]],el:e,type:'Center'});}}
  if(snapKinds.mid||snapKinds.near){const S=e.ss;
   for(let k=0;k<S.length;k+=6){if(S[k+2]>cz&&S[k+5]>cz)continue;
    const a=sc(S[k],S[k+1],S[k+2]),b=sc(S[k+3],S[k+4],S[k+5]);if(!a||!b)continue;
    if(Math.max(a[0],b[0])<px-tol||Math.min(a[0],b[0])>px+tol||Math.max(a[1],b[1])<py-tol||Math.min(a[1],b[1])>py+tol)continue;
    const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy;if(L2<1e-9)continue;
    if(snapKinds.mid){const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,d=Math.hypot(mx-px,my-py);
     if(d<tol)B.push({d,w:[(S[k]+S[k+3])/2,(S[k+1]+S[k+4])/2,(S[k+2]+S[k+5])/2],el:e,type:'Midpoint'});}
    if(snapKinds.near){let t=((px-a[0])*dx+(py-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));const cx=a[0]+t*dx,cy=a[1]+t*dy,d=Math.hypot(cx-px,cy-py);
     if(d<tol){const u=t*a[2]/(b[2]*(1-t)+t*a[2]);Cc.push({d,w:[S[k]+(S[k+3]-S[k])*u,S[k+1]+(S[k+4]-S[k+1])*u,S[k+2]+(S[k+5]-S[k+2])*u],el:e,type:'On edge'});}}}}
 }
 let tests=0;
 for(const list of [A,B,Cc]){list.sort((p,q)=>p.d-q.d);
  for(const c of list){if(tests++>10)return null;
   const s=sc(c.w[0],c.w[1],c.w[2]);if(!s)continue;const r=ray(s[0],s[1],m);
   const tc=(c.w[0]-r.o[0])*r.d[0]+(c.w[1]-r.o[1])*r.d[1]+(c.w[2]-r.o[2])*r.d[2];
   const h=rayHit(r,cz);if(!h||h.t>=tc-(0.03+tc*0.0015))return c;}}
 return null;}
function w2info(w){const E=w[0]+REF.E,N=w[1]+REF.N,Z=w[2]/zEx;const l=en2loc(E,N);const ll=utm2ll(E,N);return{E,N,Z,lat:ll[0],lon:ll[1],lx:l[0],ly:l[1]};}
// ---------------------------------------------------------------- popup
const dp=C.decimals;let picks=[];const pop=$('pop');
function showPick(h){const i=w2info(h.w);picks.push({w:h.w,i,el:h.el,type:h.type||'Surface'});if(picks.length>2)picks.shift();selEl=h.el;renderPop();}
let selEl=null;
function layerName(el){const L=C.layers[el.l];return el.pipe?'Underground pipe':L?L.name:'Point at ground level';}
function onSeg(a,b,x,y,z){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];let t=((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1e-9);t=Math.max(0,Math.min(1,t));
 const q=[a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t];return{q,d,dist:Math.hypot(x-q[0],y-q[1],z-q[2])};}
function pipeAt(p,i){const x=p.w[0],y=p.w[1],z=p.w[2]/zEx;let best=null;for(const s of p.el.pipe.segs){const r=onSeg(s[0],s[1],x,y,z);if(!best||r.dist<best.dist){best=r;best.od=s[2];}}
 const q=best.q,d=best.d;return{E:q[0]+REF.E,N:q[1]+REF.N,Z:q[2],od:best.od,slope:Math.abs(d[2])/(Math.hypot(d[0],d[1])||1e-6)};}
function pipeRows(p){const q=p.el.pipe;if(!q)return'';const c=pipeAt(p),r=(k,v)=>'<div class="row s"><span>'+k+'</span><b>'+v+'</b></div>';
 const f=q.fit,fr=f?f.info.map(x=>r(x[0],esc(x[1]))).join('')+'<div class="pe" style="color:'+(f.status.indexOf('CHECK')===0?'#dc1e1e':'#5b6b7a')+'">'+esc(f.status)+'</div>':'';
 return '<div class="sep"></div>'+fr+r('Line',esc(q.tag))+r('Type',q.mat+' '+q.size)+r('Outside dia.',Math.round(c.od*1000)+' mm')+r('Carries',esc(q.srv))+((window.APP_CONFIG.lines||{})[q.tag]?'<div class="pe">'+esc(window.APP_CONFIG.lines[q.tag])+'</div>':'')+
 r('Axis E',c.E.toFixed(3))+r('Axis N',c.N.toFixed(3))+'<div class="row"><span>Axis level (CL)</span><b>'+c.Z.toFixed(2)+'</b></div>'+r('Top (outside)',(c.Z+c.od/2).toFixed(2))+r('Bottom (outside)',(c.Z-c.od/2).toFixed(2))+
 (c.slope>0.05?'<div class="pe">Sloped part: top / bottom are approximate.</div>':'')+'<div class="pe" style="color:'+SC.LV[q.lv][0]+'">'+SC.LV[q.lv][1]+'</div>';}
function renderPop(){const p=picks[picks.length-1];if(!p){pop.style.display='none';return;}const i=p.i;let extra='';
 if(picks.length===2){const a=picks[0].i,b=i;const dh=Math.hypot(b.E-a.E,b.N-a.N),dz=b.Z-a.Z;extra='<div class="sep"></div><div class="row"><span>From previous point</span></div><div class="row"><span>Horizontal</span><b>'+dh.toFixed(3)+' m</b></div><div class="row"><span>ΔZ</span><b>'+(dz>=0?'+':'')+dz.toFixed(3)+' m</b></div><div class="row"><span>Slope dist.</span><b>'+Math.hypot(dh,dz).toFixed(3)+' m</b></div>';}
 pop.innerHTML='<div class="ph"><div><div class="pn">'+esc(p.el.n)+'</div><div class="pl">'+esc(layerName(p.el))+'</div></div><button id="px" title="Close">×</button></div>'+
 '<div class="row"><span>E</span><b>'+i.E.toFixed(dp.en)+'</b></div><div class="row"><span>N</span><b>'+i.N.toFixed(dp.en)+'</b></div><div class="row"><span>Z</span><b>'+i.Z.toFixed(dp.z)+'</b></div>'+
 '<div class="row s"><span>Lat</span><b>'+i.lat.toFixed(dp.ll)+'</b></div><div class="row s"><span>Lon</span><b>'+i.lon.toFixed(dp.ll)+'</b></div>'+pipeRows(p)+extra+
 '<div class="btns"><button id="pc">Copy E,N,Z</button><button id="pm">Clear points</button></div><div class="pe">'+(p.type==='Surface'?'Surface point':'Snap: '+p.type)+' · WGS 84 / UTM 35N (EPSG:32635)</div>';
 pop.style.display='block';
 $('px').onclick=()=>{picks=[];selEl=null;renderPop();};
 $('pm').onclick=()=>{picks=[];selEl=null;renderPop();};
 $('pc').onclick=()=>{const t=i.E.toFixed(dp.en)+', '+i.N.toFixed(dp.en)+', '+i.Z.toFixed(dp.z);copy(t);$('pc').textContent='Copied';setTimeout(()=>{const b=$('pc');if(b)b.textContent='Copy E,N,Z';},1200);};}
function copy(t){try{navigator.clipboard.writeText(t);}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(_){}document.body.removeChild(a);}}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function placePop(m){const p=picks[picks.length-1];if(!p){return;}const s=project(p.w,m);if(!s){pop.style.visibility='hidden';return;}pop.style.visibility='visible';
 const W=cv.clientWidth,H=cv.clientHeight,pw=pop.offsetWidth,ph=pop.offsetHeight;let x=s[0]+16,y=s[1]-ph/2;if(x+pw>W-8)x=s[0]-pw-16;x=Math.max(8,x);y=Math.max(8,Math.min(H-ph-8,y));pop.style.left=x+'px';pop.style.top=y+'px';}
const hooks={capture:null,move:null};
function queryAt(px,py,touch){return(snapOn&&snapAt(px,py,touch?24:14))||pick(px,py);}
function infoOf(h){return{w:h.w,i:w2info(h.w),el:h.el,type:h.type||'Surface'};}
const snapm=document.createElement('div');snapm.id='snapm';document.body.appendChild(snapm);
function showSnapMark(h){if(!h||h.type==='Surface'||!snapOn){snapm.style.display='none';return;}const s=project(h.w,matrices());if(!s){snapm.style.display='none';return;}
 snapm.className='k'+h.type.replace(/\W/g,'');snapm.style.display='block';snapm.style.transform='translate('+s[0].toFixed(1)+'px,'+s[1].toFixed(1)+'px) translate(-50%,-50%)';snapm.dataset.t=h.type;}
// ---------------------------------------------------------------- draw
const labs=$('labs');let labEls=[];
function ensureLabels(n){while(labEls.length<n){const d=document.createElement('div');d.className='lab';labs.appendChild(d);labEls.push(d);}}
function draw(){
 const W=cv.clientWidth,H=cv.clientHeight,dpr=Math.min(window.devicePixelRatio||1,2);if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const m=matrices();
 gl.useProgram(P1);gl.uniformMatrix4fv(U1.vp,false,new Float32Array(m.VP));gl.uniform1f(U1.clipz,cutOn?cutZ*zEx:1e9);
 const a=gl.getAttribLocation(P1,'p'),n=gl.getAttribLocation(P1,'n');gl.enableVertexAttribArray(a);gl.enableVertexAttribArray(n);
 for(const e of EL){if(!vis[e.l])continue;const c=hex(C.layers[e.l].color);gl.uniform3fv(U1.col,c);gl.uniform1f(U1.tint,e===selEl?0.45:0);
  gl.bindBuffer(gl.ARRAY_BUFFER,e.bp);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,e.bn);gl.vertexAttribPointer(n,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,e.nt*3);}
 gl.disableVertexAttribArray(n);
 gl.useProgram(P2);gl.uniformMatrix4fv(U2.vp,false,new Float32Array(m.VP));const b=gl.getAttribLocation(P2,'p');gl.enableVertexAttribArray(b);
 if(showGrid){gl.uniform3fv(U2.col,hex(C.grids.color));gl.bindBuffer(gl.ARRAY_BUFFER,lineBuf);gl.vertexAttribPointer(b,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.LINES,0,lineN);}
 if(showCtl){gl.uniform3fv(U2.col,hex(C.control.color));gl.bindBuffer(gl.ARRAY_BUFFER,ctlBuf);gl.vertexAttribPointer(b,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.LINES,0,ctlN);}
 if(secS.n&&showSecL){gl.uniform3fv(U2.col,[1,0.48,0]);gl.bindBuffer(gl.ARRAY_BUFFER,secS.buf);gl.vertexAttribPointer(b,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.LINES,0,secS.n);}
 if(gps.buf&&gps.n&&gps.w){gl.uniform3fv(U2.col,[0.1,0.45,1]);gl.bindBuffer(gl.ARRAY_BUFFER,gps.buf);gl.vertexAttribPointer(b,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.LINES,0,gps.n);}
 const lines=(buf,n,col)=>{if(!n)return;gl.uniform3fv(U2.col,col);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.vertexAttribPointer(b,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.LINES,0,n);};
 if(showSite)lines(siteBuf,siteN,[0.42,0.47,0.52]);
 if(showProg)lines(ringBuf,ringN,[0.95,0.65,0.1]);
 if(showExit)lines(exBuf,exN,[1,0.15,0.15]);
 if(showFlow){const sig=JSON.stringify(vis)+zEx;if(sig!==flowSig){flowSig=sig;buildFlow();}if(!cutOn)lines(flowBuf,flowN,[1,0.95,0.2]);}
 if(showGround){gl.enable(gl.BLEND);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.blendColor(0,0,0,0.28);gl.depthMask(false);gl.uniform3fv(U2.col,[0.62,0.52,0.36]);gl.bindBuffer(gl.ARRAY_BUFFER,gndBuf);gl.vertexAttribPointer(b,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,6);gl.depthMask(true);gl.disable(gl.BLEND);}
 gl.disableVertexAttribArray(b);
 // html labels
 let k=0;const want=(showGrid?gridLabels.length:0)+(showCtl?ctlLabels.length:0)+picks.length+secS.lab.length+(showProg?progLabels.length:0)+(showExit&&showExLab?exLabels.length:0)+1;ensureLabels(want);
 const put=(txt,p,cls)=>{const s=project(p,m);const d=labEls[k++];if(!s){d.style.display='none';return;}d.style.display='block';d.className='lab '+cls;d.textContent=txt;d.style.transform='translate('+s[0].toFixed(1)+'px,'+s[1].toFixed(1)+'px) translate(-50%,-50%)';};
 if(showGrid)for(const g of gridLabels)put(g.n,g.p,'g');
 if(showCtl)for(const g of ctlLabels)put(g.n,g.p,'c');
 if(showExit&&showExLab)for(const g of exLabels)put(g.n,g.p,'ex');
 if(showProg){const near=cam.dist<420;for(const g of progLabels)put(near?g.n:AP.inProgressText,g.p,'prog');}

 if(showSecL)for(const g of secS.lab)if(g.n)put(g.n,g.p,'s');
 if(gps.w){put('',gps.w,'gps');}
 picks.forEach((p,j)=>put(j===picks.length-1?'':'',p.w,'m'+(j===picks.length-1?'1':'0')));
 for(;k<labEls.length;k++)labEls[k].style.display='none';
 placePop(m);
}
// ---------------------------------------------------------------- walk-through
function blocked(dx,dy,dz){const L=Math.hypot(dx,dy,dz);if(L<1e-9)return false;const d=[dx/L,dy/L,dz/L],pad=0.45;
 for(const h of [0,-0.9*zEx]){const z0=Math.max(walk.z+h,(AP.ground+0.2)*zEx);const hit=rayHit({o:[walk.x,walk.y,z0],d},1e9,true);if(hit&&hit.t<L+pad)return true;}return false;}
function walkMove(f,s,u){const c=Math.cos(walk.yaw),n=Math.sin(walk.yaw);let dx=c*f-n*s,dy=n*f+c*s,dz=u;
 if(!blocked(dx,dy,0)){walk.x+=dx;walk.y+=dy;}else{if(!blocked(dx,0,0))walk.x+=dx;else if(!blocked(0,dy,0))walk.y+=dy;}
 if(dz&&!blocked(0,0,dz))walk.z+=dz;
 walk.z=Math.max(walk.z,(AP.ground+0.3)*zEx);}
function pipeLines(){const o={},P=window.PIPES;if(!P)return o;for(const r of P.rows){(o[r[1]]=o[r[1]]||[]).push(r);}return o;}
function flyPath(tag){const rows=pipeLines()[tag]||[],o=window.PIPES.origin,pts=[];
 const add=(x,y,z)=>{const p=[x+o[0]-REF.E,y+o[1]-REF.N,z*zEx];const q=pts[pts.length-1];if(!q||Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])>0.05)pts.push(p);};
 for(const r of rows){add(r[7],r[8],r[9]);add(r[10],r[11],r[12]);}
 const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]));return{pts,cum,len:cum[cum.length-1]||0};}
function flyAt(F,s){s=Math.max(0,Math.min(F.len,s));let i=1;while(i<F.cum.length-1&&F.cum[i]<s)i++;const a=F.pts[i-1],b=F.pts[i],L=(F.cum[i]-F.cum[i-1])||1,t=(s-F.cum[i-1])/L;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
function startFly(tag,rev){const F=flyPath(tag);if(F.pts.length<2)return;walk.fly={F,s:rev?F.len:0,dir:rev?-1:1,tag};walkUI();loop();}
let lastT=0,looping=false;
function loop(){if(looping)return;looping=true;lastT=performance.now();const step=now=>{const dt=Math.min(0.1,(now-lastT)/1000);lastT=now;
 if(!walk.on){looping=false;return;}
 const k=walk.keys,sp=walk.speed*(k.Shift?3:1);
 if(walk.fly){const f=walk.fly;f.s+=f.dir*walk.speed*dt*(k.Shift?3:1);
  if(f.s<=0||f.s>=f.F.len){f.s=Math.max(0,Math.min(f.F.len,f.s));walk.fly=null;walkUI();}
  const p=flyAt(f.F,f.s),q=flyAt(f.F,f.s+f.dir*6);const out=!$('win').checked;walk.x=p[0];walk.y=p[1];walk.z=p[2]+(out?4*zEx:0);
  const dx=q[0]-p[0],dy=q[1]-p[1];if(Math.hypot(dx,dy)>0.01){let ty=Math.atan2(dy,dx),d=ty-walk.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));walk.yaw+=d*Math.min(1,dt*3);}
  walk.pitch+=((out?-0.3:0)-walk.pitch)*Math.min(1,dt*2);}
 else{const f=(k.w||k.ArrowUp||k.fwd?1:0)-(k.s||k.ArrowDown||k.back?1:0),s=(k.d||k.ArrowRight||k.right?1:0)-(k.a||k.ArrowLeft||k.left?1:0),u=(k.e||k.up?1:0)-(k.q||k.down?1:0);
  if(f||s||u)walkMove(f*sp*dt,s*sp*dt,u*sp*dt*0.6);
  if(k.ArrowLeft&&0){}}
 req();
 if(walk.fly||Object.values(k).some(x=>x))requestAnimationFrame(step);else looping=false;};requestAnimationFrame(step);}
function walkUI(){const h=$('walkhud');if(!h)return;h.style.display=walk.on?'flex':'none';$('bwalk').classList.toggle('on',walk.on);const b=$('wfly');if(b)b.textContent=walk.fly?'Stop':'Fly along pipe';}
function enterWalk(){const m=matrices();walk.x=cam.tx;walk.y=cam.ty;walk.z=Math.max(AP.ground,cam.tz/zEx)*zEx+walk.eyeH*zEx;
 walk.yaw=rad(cam.az+180);walk.pitch=0;walk.on=true;walk.fly=null;cam.ortho=false;picks=[];selEl=null;renderPop();walkUI();req();}
function exitWalk(){walk.on=false;walk.fly=null;walk.keys={};cam.tx=walk.x;cam.ty=walk.y;cam.tz=walk.z;cam.dist=60;cam.az=deg(walk.yaw)+180;cam.el=30;walkUI();syncUI();}
window.addEventListener('keydown',e=>{if(!walk.on||/INPUT|SELECT|TEXTAREA/.test((e.target.tagName||'')))return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(['w','a','s','d','q','e','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Shift'].includes(k)){e.preventDefault();
 if(k==='ArrowLeft'||k==='ArrowRight'){walk.yaw+=(k==='ArrowLeft'?0.06:-0.06);req();return;}
 walk.keys[k]=true;loop();}});
window.addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;delete walk.keys[k];});
let raf=0;function req(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();});}
// ---------------------------------------------------------------- input
let drag=null,pts=new Map(),moved=0;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;
 drag={x:e.clientX,y:e.clientY,btn:e.button,shift:e.shiftKey,d0:pinchDist(),c0:pinchCtr()};});
cv.addEventListener('pointermove',e=>{
 if(!pts.has(e.pointerId)){hover(e);return;}
 const prev=pts.get(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(walk.on&&pts.size>=2)return;
 if(pts.size>=2){const d=pinchDist(),c=pinchCtr();if(drag&&drag.d0){cam.dist=Math.max(2,Math.min(4000,cam.dist*drag.d0/d));panBy(c.x-drag.c0.x,c.y-drag.c0.y);drag.d0=d;drag.c0=c;moved=99;req();}return;}
 const dx=e.clientX-prev.x,dy=e.clientY-prev.y;moved+=Math.abs(dx)+Math.abs(dy);if(!drag)return;
 if(walk.on){snapm.style.display='none';walk.yaw+=dx*0.0045;walk.pitch=Math.max(-1.45,Math.min(1.45,walk.pitch+dy*0.0045));req();return;}
 if(drag.btn===2||drag.shift||drag.btn===1||(cam.ortho&&cam.el>=89))panBy(dx,dy);else{snapm.style.display='none';cam.az-=dx*0.4;cam.el=Math.max(2,Math.min(89.9,cam.el+dy*0.4));if(cam.ortho&&cam.el<89){cam.ortho=false;syncUI();}}
 req();});
function pinchDist(){if(pts.size<2)return 0;const a=[...pts.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);}
function pinchCtr(){const a=[...pts.values()];return a.length<2?{x:0,y:0}:{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2};}
function panBy(dx,dy){const az=rad(cam.az),el=rad(cam.el);const s=cam.dist/cv.clientHeight*(cam.ortho?1:0.69);
 const rx=-Math.sin(az),ry=Math.cos(az);const fx=-Math.cos(az)*Math.sin(el),fy=-Math.sin(az)*Math.sin(el);
 cam.tx+=(-dx*rx+dy*fx)*s;cam.ty+=(-dx*ry+dy*fy)*s;}
cv.addEventListener('pointerup',e=>{const was=pts.size;pts.delete(e.pointerId);
 if(was===1&&moved<5&&e.button===0){const r=cv.getBoundingClientRect();const h=queryAt(e.clientX-r.left,e.clientY-r.top,e.pointerType==='touch');
  if(hooks.capture){if(h)hooks.capture(infoOf(h));showSnapMark(h);req();}
  else{if(h){showPick(h);showSnapMark(h);}else{picks=[];selEl=null;renderPop();showSnapMark(null);}req();}}
 if(pts.size===0)drag=null;});
cv.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);drag=null;});
function groundAt(px,py){const r=ray(px,py,matrices());if(Math.abs(r.d[2])<1e-6)return null;const t=(cam.tz-r.o[2])/r.d[2];return t>0?[r.o[0]+r.d[0]*t,r.o[1]+r.d[1]*t]:null;}
cv.addEventListener('wheel',e=>{e.preventDefault();snapm.style.display='none';if(walk.on){walkMove(-e.deltaY*0.012,0,0);req();return;}const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;const g0=groundAt(px,py);
 cam.dist=Math.max(2,Math.min(4000,cam.dist*Math.exp(e.deltaY*0.0012)));const g1=groundAt(px,py);if(g0&&g1){cam.tx+=g0[0]-g1[0];cam.ty+=g0[1]-g1[1];}req();},{passive:false});
cv.addEventListener('dblclick',e=>{const r=cv.getBoundingClientRect();const h=pick(e.clientX-r.left,e.clientY-r.top);if(walk.on){if(h){const rr=ray(e.clientX-r.left,e.clientY-r.top,matrices());walk.fly=null;walk.x=h.w[0]-rr.d[0]*0.9;walk.y=h.w[1]-rr.d[1]*0.9;walk.z=Math.max(h.w[2]-rr.d[2]*0.9,AP.ground*zEx)+(h.w[2]<=AP.ground*zEx+0.3?walk.eyeH*zEx:0);walkUI();req();}return;}if(h){cam.tx=h.w[0];cam.ty=h.w[1];cam.tz=h.w[2];req();}});
let hv=0;function hover(e){const now=performance.now();if(now-hv<45)return;hv=now;const r=cv.getBoundingClientRect();const h=queryAt(e.clientX-r.left,e.clientY-r.top,false);const el=$('hov');
 showSnapMark(h);if(hooks.move)hooks.move(h?infoOf(h):null);
 if(!h){el.textContent='E – , N – , Z –';return;}const i=w2info(h.w);el.textContent='E '+i.E.toFixed(3)+'   N '+i.N.toFixed(3)+'   Z '+i.Z.toFixed(3)+'   ·   '+(h.type!=='Surface'?h.type+' · ':'')+h.el.n;}
// ---------------------------------------------------------------- panel
function buildPanel(){
 const L=$('layers');L.innerHTML='';
 const head=t=>{const h=document.createElement('h3');h.textContent=t;L.appendChild(h);};
 const add=(label,color,get,set)=>{const d=document.createElement('label');d.className='ly';d.innerHTML='<input type="checkbox" '+(get()?'checked':'')+'><i style="background:'+color+'"></i><span>'+esc(label)+'</span>';d.querySelector('input').onchange=e=>{set(e.target.checked);applyStyle();if(selEl&&!vis[selEl.l]){selEl=null;picks=[];renderPop();}req();};L.appendChild(d);};
 const len={};for(const e of EL)if(e.pipe){const q=e.pipe,l=q.segs.reduce((n,s)=>n+Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1],s[1][2]-s[0][2]),0);len[q.mat]=(len[q.mat]||0)+l;len[q.srv]=(len[q.srv]||0)+l;}
 const nf={elbow:0,tee:0,reducer:0};for(const e of EL)if(e.pipe&&e.pipe.fit)nf[e.pipe.fit.kind]++;
 const off='#9aa5b1';
 head('Colour pipes by');const m=document.createElement('div');m.className='modes';
 [['type','Pipe type'],['service','What it carries'],['level','Level check']].forEach(([k,t])=>{const b=document.createElement('button');b.textContent=t;if(k===colorMode)b.className='on';b.onclick=()=>{colorMode=k;applyStyle();buildPanel();req();window.dispatchEvent(new Event('recolor'));};m.appendChild(b);});L.appendChild(m);
 if(colorMode==='level'){const d=document.createElement('div');d.className='small';d.innerHTML='<b style="color:#1e9e3c">Green</b> level on drawing · <b style="color:#286edc">Blue</b> interpolated · <b style="color:#e08a00">Orange</b> held from the line\'s CL · <b style="color:#dc1e1e">Red</b> needs checking';L.appendChild(d);}
 head('Pipe type');for(const k in AP.materials)add(k+' ('+Math.round(len[k]||0)+' m)',colorMode==='type'?AP.materials[k]:off,()=>matOn[k],v=>matOn[k]=v);
 head('What it carries');for(const k in AP.services)if(len[k])add(k+' ('+Math.round(len[k])+' m)',colorMode==='service'?AP.services[k]:off,()=>srvOn[k],v=>srvOn[k]=v);
 head('Fittings');add('Highlight fittings: white = on drawing, red = to check ('+nf.elbow+' elbows, '+nf.tee+' tees, '+nf.reducer+' reducers)','#f4f6f8',()=>hiFit,v=>hiFit=v);
 head('Buildings');for(const k in C.layers){const q=C.layers[k];if(!q.building)continue;add(q.name,q.color,()=>vis[k],v=>vis[k]=v);if(q.link){const l=document.createElement('a');l.href=q.link;l.target='_blank';l.rel='noopener';l.className='small blink';l.textContent='Open the detailed model ↗';L.appendChild(l);}}
 add('Pipe exit rings (Distribution building)','#ff2626',()=>showExit,v=>showExit=v);
 add('Pipe exit labels','#d82626',()=>showExLab,v=>showExLab=v);
 add('Buildings in progress','#f2a61a',()=>showProg,v=>showProg=v);
 head('Drawing');add('Flow direction arrows','#f5e533',()=>showFlow,v=>showFlow=v);add('Site plan lines (at FGL)','#6b7885',()=>showSite,v=>showSite=v);add('Transparent ground (FGL +'+AP.ground.toFixed(2)+')','#9e855c',()=>showGround,v=>showGround=v);
 add('Building names',C.control.color,()=>showCtl,v=>showCtl=v);add('Section line',C.secColor,()=>showSecL,v=>showSecL=v);
 $('ctl').innerHTML=G.points.map((p,i)=>'<button class="tk" data-i="'+i+'" style="margin:0 6px 6px 0">'+esc(p.name)+'</button>').join('');
 $('ctl').querySelectorAll('.tk').forEach(r=>r.onclick=()=>flyTo(+r.dataset.i));
}
function syncUI(){$('ze').value=zEx;$('zev').textContent=zEx.toFixed(1)+'×';$('cut').checked=cutOn;$('cz').value=cutZ;$('czv').textContent=cutZ.toFixed(2);$('orth').checked=cam.ortho;buildPanel();req();}
$('ze').oninput=e=>{zEx=parseFloat(e.target.value);$('zev').textContent=zEx.toFixed(1)+'×';rebuild();picks=[];renderPop();req();};
$('cut').onchange=e=>{cutOn=e.target.checked;req();};$('cz').oninput=e=>{cutZ=parseFloat(e.target.value);$('czv').textContent=cutZ.toFixed(2);req();};
$('orth').onchange=e=>{cam.ortho=e.target.checked;req();};
$('bwalk').onclick=()=>{walk.on?exitWalk():enterWalk();};$('wexit').onclick=exitWalk;
{const sel=$('wline');Object.keys(pipeLines()).forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=t;sel.appendChild(o);});
 $('wfly').onclick=()=>{if(walk.fly){walk.fly=null;walkUI();}else startFly(sel.value,$('wrev').checked);};
 $('wspd').oninput=e=>{walk.speed=+e.target.value;$('wspv').textContent=walk.speed+' m/s';};
 for(const [id,key] of [['wf','fwd'],['wb','back'],['wl','left'],['wr','right'],['wu','up'],['wd','down']]){const b=$(id);const on=e=>{e.preventDefault();walk.fly=null;walk.keys[key]=true;walkUI();loop();},off=()=>{delete walk.keys[key];};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off);}}
$('b3').onclick=()=>setView('3d');$('bp').onclick=()=>setView('plan');$('bf').onclick=()=>{fit();req();};
function surfaceAt(wx,wy){const o=[wx,wy,200*zEx];const r={o,d:[0,0,-1]};let bt=1e12,bel=null,best=null;
 for(const e of EL){if(!vis[e.l])continue;if(!hitBox(r,e.mn,e.mx))continue;const P=e.pos;for(let t=0;t<e.nt;t++){const q=t*9;
  const ax=P[q],ay=P[q+1],bx=P[q+3],by=P[q+4],cx=P[q+6],cy=P[q+7];const d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(d)<1e-12)continue;
  const l1=((by-cy)*(wx-cx)+(cx-bx)*(wy-cy))/d,l2=((cy-ay)*(wx-cx)+(ax-cx)*(wy-cy))/d,l3=1-l1-l2;if(l1<-1e-6||l2<-1e-6||l3<-1e-6)continue;
  const z=l1*P[q+2]+l2*P[q+5]+l3*P[q+8];const tt=o[2]-z;if(tt>0&&tt<bt){bt=tt;bel=e;best=z;}}}
 return bel?{z:best,el:bel}:null;}
$('go').onclick=()=>{const E=parseFloat($('gE').value),N=parseFloat($('gN').value);if(isNaN(E)||isNaN(N)){$('gmsg').textContent='Enter E and N';return;}
 const l=en2loc(E,N);const w=loc2w(l[0],l[1],0);const sf=surfaceAt(w[0],w[1]);
 $('gmsg').innerHTML=nearText(w[0],w[1]);
 if(!sf){picks=[];showPick({w:[w[0],w[1],C.refZ*zEx],el:{n:'Go-to point',l:null},type:'Surface'});cam.tx=w[0];cam.ty=w[1];cam.tz=C.refZ*zEx;cam.dist=Math.min(cam.dist,150);req();return;}picks=[];showPick({w:[w[0],w[1],sf.z],el:sf.el,type:'Surface'});cam.tx=w[0];cam.ty=w[1];cam.tz=sf.z;cam.dist=Math.min(cam.dist,120);req();};

// ---------------------------------------------------------------- snap UI
function syncSnapUI(){$('bsn').classList.toggle('on',snapOn);if(!snapOn)snapm.style.display='none';}
$('bsn').onclick=()=>{snapOn=!snapOn;syncSnapUI();};
(function(){const box=$('snapopts');if(!box)return;const defs=[['end','Endpoint'],['cen','Center'],['mid','Midpoint'],['near','On edge']];
 box.innerHTML=defs.map(d=>'<label class="opt" style="display:inline-flex;margin-right:10px"><input type="checkbox" data-k="'+d[0]+'" checked><span>'+d[1]+'</span></label>').join('');
 box.querySelectorAll('input').forEach(i=>i.onchange=()=>{snapKinds[i.dataset.k]=i.checked;});})();
// ---------------------------------------------------------------- my location (GPS)
function nearestPipe(x,y){let best=null;for(const e of EL){const q=e.pipe;if(!q||!vis[e.l])continue;for(const s of q.segs){const a=s[0],b=s[1],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1e-9;let t=((x-a[0])*dx+(y-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));
 const d=Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t);if(!best||d<best.d)best={d,q,cl:a[2]+(b[2]-a[2])*t};}}return best;}
function nearText(x,y){const n=nearestPipe(x,y);return n?'Nearest pipe: <b>'+esc(n.q.tag)+'</b> '+n.q.mat+' '+n.q.size+' · '+n.d.toFixed(1)+' m from its axis (plan) · CL '+n.cl.toFixed(2):'';}
function gpsMsg(t){$('gpsm').innerHTML=t;}
function gpsLayout(){if(!gps.has)return;const l=en2loc(gps.E,gps.N);gps.lx=l[0];gps.ly=l[1];const w=loc2w(l[0],l[1],0);const sf=surfaceAt(w[0],w[1]);
 gps.inside=!!sf;gps.w=[w[0],w[1],sf?sf.z:C.refZ*zEx];const r=Math.min(Math.max(gps.acc,0.5),300),z=gps.w[2]+0.05,L=[];
 for(let k=0;k<64;k++){const a=k/64*2*Math.PI,b=(k+1)/64*2*Math.PI;L.push(w[0]+r*Math.cos(a),w[1]+r*Math.sin(a),z,w[0]+r*Math.cos(b),w[1]+r*Math.sin(b),z);}
 gps.buf=gps.buf||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,gps.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L),gl.DYNAMIC_DRAW);gps.n=L.length/3;
 gpsMsg('<b>E</b> '+gps.E.toFixed(2)+' &nbsp;<b>N</b> '+gps.N.toFixed(2)+' &nbsp;±'+gps.acc.toFixed(0)+' m<br>'+nearText(gps.lx,gps.ly)+
  '<br><span class="small">Phone GPS is only about ±3–10 m. Use it to find your way, not for setting out.</span>');}
function gpsPos(p){const c=p.coords,u=ll2utm(c.latitude,c.longitude);gps.E=u[0];gps.N=u[1];gps.acc=c.accuracy||0;gps.has=true;gpsLayout();
 if(gps.follow&&gps.w){cam.tx=gps.w[0];cam.ty=gps.w[1];}req();}
function gpsErr(e){const m={1:'Location permission was denied. Allow location for this site in the browser settings, then try again.',2:'Position unavailable. Move to an open area and try again.',3:'Timed out waiting for a position.'}[e.code]||'Location error';
 gpsMsg(m+(location.protocol==='https:'||location.hostname==='localhost'?'':' (Location needs an https link.)'));$('bloc').classList.remove('on');gps.on=false;}
function gpsToggle(){if(gps.on){navigator.geolocation.clearWatch(gps.id);gps.on=false;gps.has=false;gps.w=null;gps.n=0;$('bloc').classList.remove('on');gpsMsg('');req();return;}
 if(!navigator.geolocation){gpsMsg('This browser does not support location.');return;}
 gps.on=true;$('bloc').classList.add('on');gpsMsg('Locating…');$('panel').classList.remove('hide');
 gps.id=navigator.geolocation.watchPosition(gpsPos,gpsErr,{enableHighAccuracy:true,maximumAge:1000,timeout:30000});}
$('bloc').onclick=gpsToggle;$('gpsb').onclick=gpsToggle;$('gpsf').onchange=e=>{gps.follow=e.target.checked;if(gps.follow&&gps.w){cam.tx=gps.w[0];cam.ty=gps.w[1];req();}};

$('tg').onclick=()=>$('panel').classList.toggle('hide');
$('team').textContent=C.team;const _tb=$('tools'),_bl=$('bloc');G.points.forEach((p,i)=>{const b=document.createElement('button');b.textContent=p.name;b.title='Go to '+p.full;b.className='quick';b.onclick=()=>flyTo(i);_tb.insertBefore(b,_bl);});document.title=C.team+' – '+C.title;$('ttl').textContent=C.title;$('sub').textContent=C.subtitle;

window.addEventListener('resize',req);window.addEventListener('keydown',e=>{if(e.key==='Escape'){picks=[];selEl=null;renderPop();req();}});
if(window.innerWidth<700)$('panel').classList.add('hide');
rebuild();fit();syncUI();
window.__viewer={walk,setHiFit:x=>{hiFit=x;applyStyle();buildPanel();req();},project:w=>project(w,matrices()),cam,pick,snapAt,queryAt,infoOf,hooks,setSecLine,w2info,loc2w,loc2en,en2loc,loc2w,req,draw,D,C,vis,get EL(){return EL;},get zEx(){return zEx;},get mode(){return mode;},setColorMode(m){colorMode=m;applyStyle();buildPanel();req();},setGround(v){showGround=v;buildPanel();req();},syncUI,get bounds(){return bounds;},setMode(m){mode=m;rebuild();syncUI();},showPick,setZ(z){zEx=z;rebuild();},gpsPos,gps,setView,fit,flyTo,get snapOn(){return snapOn;},set snapOn(v){snapOn=v;syncSnapUI();}};
document.dispatchEvent(new Event('tankready'));
})();