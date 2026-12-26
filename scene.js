// Builds the 3D scene from pipes-data.js, buildings/*.js and config.js
(function(){
'use strict';
const A=window.APP_CONFIG, PI=window.PIPES, O=PI.origin;
const elements=[], layers={};
const SRV=Object.keys(A.services);
const LV={'CL on drawing':['#1e9e3c','Level on drawing (CL)'],'Interpolated between CL points':['#286edc','Interpolated between CL points'],
 'Level held from the CL on this line':['#e08a00','Level taken from the CL point on this line (no CL label at this end)'],
 'CHECK - no CL at this end (level held)':['#dc1e1e','CHECK – no level on the drawing at this end (last level kept)'],'CHECK - level assumed':['#dc1e1e','CHECK – assumed level']};
const pipes=PI.rows.map(r=>({id:r[0],tag:r[1],mat:r[2],size:r[3],od:r[4]/1000,srv:r[5],lv:r[6],a:[r[7],r[8],r[9]],b:[r[10],r[11],r[12]],j1:r[13],j2:r[14]}));
function mesh(){const v=[],i=[],pr=[];let last=0;return{v,i,pr,end(){const n=i.length/3;if(n>last){pr.push(n-last);last=n;}}};}
function tube(m,a,b,r,ed){const N=20,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d);const w=d.map(x=>x/L);
 const up=Math.abs(w[2])>0.99?[1,0,0]:[0,0,1];let u=[up[1]*w[2]-up[2]*w[1],up[2]*w[0]-up[0]*w[2],up[0]*w[1]-up[1]*w[0]];const lu=Math.hypot(...u);u=u.map(x=>x/lu);
 const q=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]];const base=m.v.length/3;
 for(const p of [a,b])for(let k=0;k<N;k++){const t=k/N*2*Math.PI,c=Math.cos(t)*r,s=Math.sin(t)*r;m.v.push(p[0]+u[0]*c+q[0]*s,p[1]+u[1]*c+q[1]*s,p[2]+u[2]*c+q[2]*s);}
 m.v.push(...a,...b);const ca=base+2*N,cb=ca+1;
 for(let k=0;k<N;k++){const k2=(k+1)%N,p0=base+k,p1=base+k2,p2=base+N+k,p3=base+N+k2;m.i.push(p0,p1,p3,p0,p3,p2,ca,p1,p0,cb,p2,p3);}
 m.end();
 const V=j=>[m.v[j*3],m.v[j*3+1],m.v[j*3+2]];
 for(let k=0;k<N;k++){ed.push(...V(base+k),...V(base+(k+1)%N),...V(base+N+k),...V(base+N+(k+1)%N));if(k%5===0)ed.push(...V(base+k),...V(base+N+k));}}
function sub(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function unit(a){const l=Math.hypot(...a)||1;return a.map(x=>x/l);}
// closed tube along a path (one ring per mitre joint); t0 / t1 = exact directions at the two ends
function sweep(m,P,rad,ed,t0,t1){const N=20,n=P.length,base=m.v.length/3;let u=null;
 for(let s=0;s<n;s++){let w;if(s===0)w=unit(t0);else if(s===n-1)w=unit(t1);else{const a=unit(sub(P[s],P[s-1])),b=unit(sub(P[s+1],P[s]));w=unit([a[0]+b[0],a[1]+b[1],a[2]+b[2]]);}
  if(!u){const up=Math.abs(w[2])>0.9?[1,0,0]:[0,0,1];u=[up[1]*w[2]-up[2]*w[1],up[2]*w[0]-up[0]*w[2],up[0]*w[1]-up[1]*w[0]];}
  const d=u[0]*w[0]+u[1]*w[1]+u[2]*w[2];u=unit([u[0]-w[0]*d,u[1]-w[1]*d,u[2]-w[2]*d]);
  const q=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]];
  for(let k=0;k<N;k++){const t=k/N*2*Math.PI,c=Math.cos(t)*rad[s],z=Math.sin(t)*rad[s];m.v.push(P[s][0]+u[0]*c+q[0]*z,P[s][1]+u[1]*c+q[1]*z,P[s][2]+u[2]*c+q[2]*z);}}
 const ca=m.v.length/3,cb=ca+1;m.v.push(...P[0],...P[n-1]);
 for(let s=0;s+1<n;s++)for(let k=0;k<N;k++){const k2=(k+1)%N,p0=base+s*N+k,p1=base+s*N+k2,p2=p0+N,p3=p1+N;m.i.push(p0,p1,p3,p0,p3,p2);}
 for(let k=0;k<N;k++){const k2=(k+1)%N;m.i.push(ca,base+k2,base+k,cb,base+(n-1)*N+k,base+(n-1)*N+k2);}
 m.end();
 const V=j=>[m.v[j*3],m.v[j*3+1],m.v[j*3+2]];
 for(let s=0;s<n;s++)for(let k=0;k<N;k++)ed.push(...V(base+s*N+k),...V(base+s*N+(k+1)%N));
 for(let s=0;s+1<n;s++)for(let k=0;k<N;k+=5)ed.push(...V(base+s*N+k),...V(base+(s+1)*N+k));}
function ball(m,c,r){const N=20,M=10,base=m.v.length/3;
 for(let j=0;j<=M;j++){const el=-Math.PI/2+Math.PI*j/M;for(let k=0;k<N;k++){const az=k/N*2*Math.PI,ce=(j===0||j===M)?0:Math.cos(el);m.v.push(c[0]+r*ce*Math.cos(az),c[1]+r*ce*Math.sin(az),c[2]+r*Math.sin(el));}}
 for(let j=0;j<M;j++)for(let k=0;k<N;k++){const k2=(k+1)%N,p0=base+j*N+k,p1=base+j*N+k2,p2=p0+N,p3=p1+N;if(j>0)m.i.push(p0,p1,p3);if(j<M-1)m.i.push(p0,p3,p2);}
 m.end();}
// joints: rounded cap only where two straight pieces meet with a very small deflection (< 5°, no elbow)
const J={};for(const p of pipes)for(const [j,pt] of [[p.j1,p.a],[p.j2,p.b]]){const e=J[j]||(J[j]={n:0,p:null,pt});e.n++;if(!e.p||p.od>e.p.od)e.p=p;}
for(const p of pipes){const m=mesh(),ed=[],r=p.od/2;tube(m,p.a,p.b,r,ed);
 for(const j of [p.j1,p.j2])if(J[j].n>1&&J[j].p===p)ball(m,J[j].pt,r*0.995);
 p.segs=[[p.a,p.b,p.od]];addElement(p,m,ed,[...p.a,...p.b],p.tag+' · '+p.mat+' '+p.size+' · '+p.id);}
function addElement(p,m,ed,ce,name){
 const chk=p.fit&&p.fit.status.indexOf('CHECK')===0;
 const key='p|'+p.mat+'|'+SRV.indexOf(p.srv)+'|'+p.lv+(p.fit?'|f'+(chk?'c':''):'');
 layers[key]=layers[key]||{name:p.mat+' · '+p.srv,color:A.materials[p.mat],visible:true,pipe:{mat:p.mat,srv:p.srv,lv:p.lv,fit:!!p.fit,check:!!chk}};
 elements.push({n:name,l:key,v:new Float32Array(m.v),i:new Uint16Array(m.i),pr:m.pr,ed:new Float32Array(ed),ce:new Float32Array(ce),pipe:p});}
// elbows, reducers and tees
for(const f of (PI.fit||[])){const m=mesh(),ed=[],ce=[],r=f.od/2000;let segs=[];
 if(f.kind==='tee'){for(const l of f.legs){tube(m,l.a,l.b,l.od/2000*1.035,ed);segs.push([l.a,l.b,l.od/1000]);ce.push(...l.a,...l.b);}
  ball(m,f.node,Math.min(...f.legs.map(l=>l.od))/2000*1.02);}
 else{const P=f.path,rad=f.kind==='reducer'?[r,f.od2/2000]:P.map(()=>r*1.006);
  const t0=f.kind==='elbow'?sub(f.pi,P[0]):sub(P[1],P[0]),t1=f.kind==='elbow'?sub(P[P.length-1],f.pi):t0;
  sweep(m,P,rad,ed,t0,t1);
  for(let k=0;k+1<P.length;k++){segs.push([P[k],P[k+1],f.od/1000]);ce.push(...P[k],...P[k+1]);}}
 const q={id:f.id,tag:f.tag,mat:f.mat,size:f.size,od:f.od/1000,srv:f.srv,lv:f.lv,segs,a:segs[0][0],b:segs[segs.length-1][1],fit:f};
 addElement(q,m,ed,ce,f.name);}
for(const b of (window.BUILDINGS||[])){const c=A.buildings[b.id]||{color:'#aaaaaa'};layers[b.id]={name:b.name,color:c.color,visible:true,building:true,link:c.link};for(const e of b.elements)elements.push(e);}
// quick "go to" places = centre of each modelled building
const points=(window.BUILDINGS||[]).map(b=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const els=elements.filter(e=>e.l===b.id);
 for(const e of els){const bin=atob(e.v),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);const f=new Float32Array(u.buffer);
  for(let k=0;k<f.length;k+=3){x0=Math.min(x0,f[k]);x1=Math.max(x1,f[k]);y0=Math.min(y0,f[k+1]);y1=Math.max(y1,f[k+1]);}}
 const x=(x0+x1)/2,y=(y0+y1)/2;return{name:b.name,full:b.name,x,y,E:x+O[0],N:y+O[1],dist:Math.hypot(x1-x0,y1-y0)*1.2};});
const T={s:1,theta_deg:0,cs:[0,0],cd:O};
window.TANK_DATA={georef:{similarity:T,rigid:T,points},grids:[],elements};
window.TANK_CONFIG={team:A.team,title:A.title,subtitle:A.subtitle,refZ:A.ground,secColor:'#ff7a00',layers,
 grids:{visible:false,color:'#d8334a'},control:{visible:true,color:'#ffd400'},defaults:{zExag:1,ortho:false,cutOn:false},decimals:{en:3,z:3,ll:7}};
window.SCENE={pipes,LV};
})();
