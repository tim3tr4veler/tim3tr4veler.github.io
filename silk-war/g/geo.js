// ---------- Geometry builder: every model is built from bevelled parts with painted light edges ----------
const TAU=Math.PI*2, V3=THREE.Vector3;
const _cc={};
function lin(hex){return _cc[hex]||(_cc[hex]=new THREE.Color(hex).toArray())}
function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function edgeCol(c){return [c[0],c[1],c[2],1]}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]};
class B{
  constructor(pan=0,bev=.04){this.p=[];this.n=[];this.c=[];this.f=[];this.g=[];this.T=[0];this.tid=0;this.m=new THREE.Matrix4();this.flip=false;this.pan=pan;this.bev=bev;this.glow=0;this.wave=0}
  // run fn inside a moved / rotated / scaled frame
  at(x,y,z,rx,ry,rz,fn,s=1){const o=this.m;this.m=o.clone().multiply(new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(s,s,s)));fn(this);this.m=o;return this}
  // run fn on both sides (x mirrored)
  mir(fn){fn(1);const o=this.m;this.m=o.clone().multiply(new THREE.Matrix4().makeScale(-1,1,1));this.flip=!this.flip;fn(-1);this.m=o;this.flip=!this.flip;return this}
  v(a,n,c){const e=this.m.elements;
    this.p.push(e[0]*a[0]+e[4]*a[1]+e[8]*a[2]+e[12],e[1]*a[0]+e[5]*a[1]+e[9]*a[2]+e[13],e[2]*a[0]+e[6]*a[1]+e[10]*a[2]+e[14]);
    const q=norm([e[0]*n[0]+e[4]*n[1]+e[8]*n[2],e[1]*n[0]+e[5]*n[1]+e[9]*n[2],e[2]*n[0]+e[6]*n[1]+e[10]*n[2]]);
    this.n.push(q[0],q[1],q[2]);this.c.push(c[0],c[1],c[2]);this.f.push(this.glow,this.pan,this.wave,c[3]||0);this.g.push(this.tid)}
  // mark everything fn builds as one moving part; o: pivot y,z or track link number
  tag(k,fn,o={}){const old=this.tid,q={k,...o};if(o.z!=null){const e=this.m.elements;q.y=e[1]*0+e[5]*o.y+e[9]*o.z+e[13];q.z=e[6]*o.y+e[10]*o.z+e[14]}this.T.push(q);this.tid=this.T.length-1;fn();this.tid=old;return this}
  tri(a,b,c,col,out,na,nb,nc){
    let n=norm(cross(sub(b,a),sub(c,a)));let fl=out&&dot(n,out)<0;
    if(fl){[b,c]=[c,b];[nb,nc]=[nc,nb];n=[-n[0],-n[1],-n[2]]}
    if(this.flip){[b,c]=[c,b];[nb,nc]=[nc,nb]}
    this.v(a,na||n,col);this.v(b,nb||n,col);this.v(c,nc||n,col)}
  quad(a,b,c,d,col,out){this.tri(a,b,c,col,out);this.tri(a,c,d,col,out)}
  _o(o,fn){const g=this.glow,p=this.pan,w=this.wave;if(o){if(o.e!=null)this.glow=o.e;if(o.pan!=null)this.pan=o.pan;if(o.wave!=null)this.wave=o.wave}fn();this.glow=g;this.pan=p;this.wave=w}
  // box: x,z centre, y bottom. o: b bevel, tx/tz top scale, ox/oz top offset
  box(x,y,z,w,h,d,col,o={}){const c=lin(col),e=o.e?c:edgeCol(c),hx=w/2,hy=h/2,hz=d/2,b=o.b!=null?o.b:Math.min(this.bev,Math.min(w,h,d)*.22);
    const tx=o.tx==null?1:o.tx,tz=o.tz==null?1:o.tz,ox=o.ox||0,oz=o.oz||0;
    const M=q=>{const t=(q[1]+hy)/h;return [x+q[0]*(1+(tx-1)*t)+ox*t,y+q[1]+hy,z+q[2]*(1+(tz-1)*t)+oz*t]};
    this._o(o,()=>{const cr=(sx,sy,sz,k)=>M([sx*(k==0?hx:hx-b),sy*(k==1?hy:hy-b),sz*(k==2?hz:hz-b)]);
      for(const s of[1,-1]){
        this.quad(cr(s,1,1,0),cr(s,1,-1,0),cr(s,-1,-1,0),cr(s,-1,1,0),c,[s,0,0]);
        this.quad(cr(1,s,1,1),cr(1,s,-1,1),cr(-1,s,-1,1),cr(-1,s,1,1),c,[0,s,0]);
        this.quad(cr(1,1,s,2),cr(1,-1,s,2),cr(-1,-1,s,2),cr(-1,1,s,2),c,[0,0,s])}
      if(b>0){for(const s of[1,-1])for(const t of[1,-1]){
        this.quad(cr(s,t,1,0),cr(s,t,-1,0),cr(s,t,-1,1),cr(s,t,1,1),e,[s,t,0]);
        this.quad(cr(s,1,t,0),cr(s,-1,t,0),cr(s,-1,t,2),cr(s,1,t,2),e,[s,0,t]);
        this.quad(cr(1,s,t,1),cr(-1,s,t,1),cr(-1,s,t,2),cr(1,s,t,2),e,[0,s,t]);
        for(const r of[1,-1])this.tri(cr(s,t,r,0),cr(s,t,r,1),cr(s,t,r,2),e,[s,t,r])}}});return this}
  // prism: 2D outline pushed along an axis. axis x: outline=[z,y]; axis y: [x,z]; axis z: [x,y]
  prism(axis,poly,t0,t1,col,o={}){const c=lin(col),e=o.e?c:edgeCol(c);let P=poly.map(q=>[q[0],q[1]]);
    let A=0;for(let i=0;i<P.length;i++){const q=P[(i+1)%P.length];A+=P[i][0]*q[1]-q[0]*P[i][1]}if(A<0)P.reverse();
    if(t0>t1)[t0,t1]=[t1,t0];
    const bv=o.b!=null?o.b:Math.min(this.bev,(t1-t0)*.25),n=P.length;
    const M=axis=='x'?(u,v,t)=>[t,v,u]:axis=='y'?(u,v,t)=>[u,t,v]:(u,v,t)=>[u,v,t];
    const Q=[];for(let i=0;i<n;i++){const a=P[(i+n-1)%n],m=P[i],d=P[(i+1)%n];const l1=Math.hypot(a[0]-m[0],a[1]-m[1])||1,l2=Math.hypot(d[0]-m[0],d[1]-m[1])||1;
      const k1=Math.min(bv,l1*.3)/l1,k2=Math.min(bv,l2*.3)/l2;
      if(bv>0){Q.push([m[0]+(a[0]-m[0])*k1,m[1]+(a[1]-m[1])*k1,1],[m[0]+(d[0]-m[0])*k2,m[1]+(d[1]-m[1])*k2,0])}else Q.push([m[0],m[1],0])}
    const N=Q.length,I=Q.map((q,i)=>{const a=Q[(i+N-1)%N],d=Q[(i+1)%N];let nx=(d[1]-a[1]),ny=-(d[0]-a[0]);const l=Math.hypot(nx,ny)||1;return [q[0]-nx/l*bv,q[1]-ny/l*bv]});
    this._o(o,()=>{for(let i=0;i<N;i++){const j=(i+1)%N,a=Q[i],d=Q[j],ou=M(d[1]-a[1],-(d[0]-a[0]),0),cc=a[2]?e:c;
        this.quad(M(a[0],a[1],t0+bv),M(d[0],d[1],t0+bv),M(d[0],d[1],t1-bv),M(a[0],a[1],t1-bv),cc,ou);
        if(bv>0){this.quad(M(a[0],a[1],t1-bv),M(d[0],d[1],t1-bv),M(I[j][0],I[j][1],t1),M(I[i][0],I[i][1],t1),e,M(0,0,1));
          this.quad(M(a[0],a[1],t0+bv),M(d[0],d[1],t0+bv),M(I[j][0],I[j][1],t0),M(I[i][0],I[i][1],t0),e,M(0,0,-1))}}
      const F=THREE.ShapeUtils.triangulateShape(I.map(q=>new THREE.Vector2(q[0],q[1])),[]);
      for(const f of F){const g=k=>I[f[k]];this.tri(M(...g(0),t1),M(...g(1),t1),M(...g(2),t1),c,M(0,0,1));if(!o.open)this.tri(M(...g(0),t0),M(...g(1),t0),M(...g(2),t0),c,M(0,0,-1))}});return this}
  // cylinder starting at x,y,z going +len along axis
  cyl(axis,x,y,z,r,len,col,o={}){const c=lin(col),e=o.e?c:edgeCol(c),r2=o.r2==null?r:o.r2,S=o.s||12,k=o.b!=null?o.b:Math.min(this.bev,r*.2,len*.2);
    const M=(a,b,t)=>axis=='y'?[x+a,y+t,z+b]:axis=='x'?[x+t,y+a,z+b]:[x+a,y+b,z+t],ph=o.ph||0;
    this._o(o,()=>{for(let i=0;i<S;i++){const a=ph+i/S*TAU,b=ph+(i+1)/S*TAU,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
      const sl=(r-r2)/len,na=M(ca,sa,sl).map((v,q)=>v-M(0,0,0)[q]),nb=M(cb,sb,sl).map((v,q)=>v-M(0,0,0)[q]),ou=[na[0]+nb[0],na[1]+nb[1],na[2]+nb[2]];
      const fl=o.flat;
      const A=M(ca*r,sa*r,k),Bb=M(cb*r,sb*r,k),C=M(cb*r2,sb*r2,len-k),D=M(ca*r2,sa*r2,len-k);
      this.tri(A,Bb,C,c,ou,fl?0:na,fl?0:nb,fl?0:nb);this.tri(A,C,D,c,ou,fl?0:na,fl?0:nb,fl?0:na);
      const ax=sub(M(0,0,1),M(0,0,0)),nx=ax.map(v=>-v);
      if(k>0){this.quad(D,C,M(cb*(r2-k),sb*(r2-k),len),M(ca*(r2-k),sa*(r2-k),len),e,ax);this.quad(A,Bb,M(cb*(r-k),sb*(r-k),0),M(ca*(r-k),sa*(r-k),0),e,nx)}
      const cc=o.cap!=null?lin(o.cap):c;
      if(r2-k>.001)this.tri(M(0,0,len),M(ca*(r2-k),sa*(r2-k),len),M(cb*(r2-k),sb*(r2-k),len),cc,ax);
      if(!o.open)this.tri(M(0,0,0),M(ca*(r-k),sa*(r-k),0),M(cb*(r-k),sb*(r-k),0),cc,nx)}});return this}
  rod(a,b,r,col,s=5,o={}){const d=sub(b,a),L=Math.hypot(...d),q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),new V3(...d).normalize()),old=this.m;
    this.m=old.clone().multiply(new THREE.Matrix4().compose(new V3(...a),q,new V3(1,1,1)));this.cyl('y',0,0,0,r,L,col,{s,b:0,...o});this.m=old;return this}
  // ellipsoid (or slice of one). v0..v1 from top (0) to bottom (1)
  ball(x,y,z,rx,ry,rz,col,o={}){const c=typeof col=='function'?null:lin(col),U=o.u||14,W=o.w||8,v0=o.v0||0,v1=o.v1==null?1:o.v1;
    const P=(i,j)=>{const a=i/U*TAU,t=(v0+(v1-v0)*j/W)*Math.PI;return [Math.sin(t)*Math.sin(a),Math.cos(t),Math.sin(t)*Math.cos(a)]};
    const X=q=>[x+q[0]*rx,y+q[1]*ry,z+q[2]*rz],Nn=q=>norm([q[0]/rx,q[1]/ry,q[2]/rz]);
    this._o(o,()=>{for(let j=0;j<W;j++)for(let i=0;i<U;i++){const a=P(i,j),b=P(i+1,j),d=P(i+1,j+1),e=P(i,j+1),cc=c||col(i/U,(j+.5)/W),ou=[a[0]+d[0],a[1]+d[1],a[2]+d[2]];
      if(j>0||v0>0)this.tri(X(a),X(b),X(d),cc,ou,Nn(a),Nn(b),Nn(d));if(j<W-1||v1<1)this.tri(X(a),X(d),X(e),cc,ou,Nn(a),Nn(d),Nn(e))}});return this}
  // smooth body from cross-sections [z, yCentre, halfW, halfH, squareness(2 round..6 boxy)]
  loft(S,col,o={}){const U=o.u||16,cf=typeof col=='function'?col:null,c0=cf?null:lin(col);
    const G=S.map(s=>{const r=[];for(let i=0;i<U;i++){const a=(i+.5)/U*TAU,e=2/(s[4]||2.6),ca=Math.cos(a),sa=Math.sin(a);r.push([Math.sign(ca)*Math.pow(Math.abs(ca),e)*s[2],s[1]+Math.sign(sa)*Math.pow(Math.abs(sa),e)*s[3],s[0]])}return r});
    const N=G.map((r,k)=>r.map((_,i)=>{const a=G[Math.max(0,k-1)][i],b=G[Math.min(G.length-1,k+1)][i],l=r[(i+U-1)%U],m=r[(i+1)%U];let n=norm(cross(sub(m,l),sub(b,a)));const ou=[r[i][0],r[i][1]-S[k][1],0];return dot(n,ou)<0?n.map(v=>-v):n}));
    this._o(o,()=>{for(let k=0;k<G.length-1;k++)for(let i=0;i<U;i++){const j=(i+1)%U,a=G[k][i],b=G[k][j],c=G[k+1][j],d=G[k+1][i],cc=cf?lin(cf((S[k][0]+S[k+1][0])/2,(i+1)/U,k)):c0,ou=N[k][i];
        this.tri(a,b,c,cc,ou,N[k][i],N[k][j],N[k+1][j]);this.tri(a,c,d,cc,ou,N[k][i],N[k+1][j],N[k+1][i])}
      for(const[k,s]of[[0,-1],[G.length-1,1]])for(let i=0;i<U;i++){const r=G[k],cc=cf?lin(cf(S[k][0],.25,k)):c0;this.tri([0,S[k][1],S[k][0]],r[i],r[(i+1)%U],cc,[0,0,s*(S[k][0]>S[S.length-1-k][0]?1:-1)*(s)])}});return this}
  // painted patch: P(u,v)->[x,y,z]; u right, v down
  patch(P,cols,rows,cf,out,o){this._o(o,()=>{for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const u=i/cols,v=j/rows,U=(i+1)/cols,W=(j+1)/rows;this.quad(P(u,v),P(U,v),P(U,W),P(u,W),cf((u+U)/2,(v+W)/2),out)}})}
  star(P,u,v,r,asp,col,out,rot=0,o){const c=lin(col),q=[];for(let i=0;i<10;i++){const a=rot-Math.PI/2+i/10*TAU,k=i%2?r*.4:r;q.push(P(u+Math.cos(a)*k*asp,v+Math.sin(a)*k))}this._o(o,()=>{const m=P(u,v);for(let i=0;i<10;i++)this.tri(m,q[i],q[(i+1)%10],c,out)})}
  // copy another builder into this one
  merge(o,x,y,z,ry=0,s=1){this.at(x,y,z,0,ry,0,()=>{for(let i=0;i<o.p.length/3;i++){const j=i*3,k=i*4;this.glow=o.f[k];this.pan=o.f[k+1];this.wave=o.f[k+2];this.v([o.p[j],o.p[j+1],o.p[j+2]],[o.n[j],o.n[j+1],o.n[j+2]],[o.c[j],o.c[j+1],o.c[j+2],o.f[k+3]])}},s);this.glow=this.wave=0;return this}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('fx',new THREE.Float32BufferAttribute(this.f,4));if(this.T.length>1&&this.g.length*3==this.p.length)this.moving(g);g.computeBoundingSphere();g.computeBoundingBox();return g}
  // centre, radius and next place of every moving part, as short integers in millimetres
  moving(g){const T=this.T.map(t=>t&&{...t,n:0,sy:0,sz:0,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9}),p=this.p,G=this.g,A=new Int16Array(G.length*4),E=new Int16Array(G.length*2),mm=v=>Math.max(-32767,Math.min(32767,Math.round(v*1000)));
    G.forEach((t,i)=>{if(!t)return;const q=T[t],y=p[i*3+1],z=p[i*3+2];q.n++;q.sy+=y;q.sx=(q.sx||0)+Math.abs(p[i*3]);q.sz+=z;q.y0=Math.min(q.y0,y);q.y1=Math.max(q.y1,y);q.z0=Math.min(q.z0,z);q.z1=Math.max(q.z1,z)});let pl=0,pn=0;const by={};
    for(const q of T){if(!q||!q.n)continue;if(q.k==2){q.cy=q.sy/q.n;q.cz=q.sz/q.n;(by[q.s]||(by[q.s]=[]))[q.i]=q}else{q.cy=q.y!=null?q.y:q.k==3?q.y1:(q.y0+q.y1)/2;q.cz=q.z!=null?q.z:q.k==5?q.z0+(q.z1-q.z0)*.3:(q.z0+q.z1)/2;q.w=q.k==4?q.sx/q.n:0;q.ey=(q.y1-q.y0)/2;q.ez=0}}
    for(const s in by){const L=by[s];L.forEach((q,i)=>{const d=L[(i+1)%L.length];let w=(d.a-q.a)%TAU;if(w>Math.PI)w-=TAU;if(w<-Math.PI)w+=TAU;q.w=w;q.ey=d.cy;q.ez=d.cz;pl+=Math.hypot(d.cy-q.cy,d.cz-q.cz);pn++})}
    G.forEach((t,i)=>{if(!t)return;const q=T[t];A[i*4]=q.k;A[i*4+1]=mm(q.cy);A[i*4+2]=mm(q.cz);A[i*4+3]=mm(q.w);E[i*2]=mm(q.ey);E[i*2+1]=mm(q.ez)});g.setAttribute('an',new THREE.BufferAttribute(A,4));g.setAttribute('ae',new THREE.BufferAttribute(E,2));g.userData.pitch=pn?pl/pn:1}
}
// ---------- One shared painted-metal material (panel lines, grime, glow, fog of war) ----------
const SH={time:{value:0},fog:{value:null},fogOn:{value:0},map:{value:480},nt:{value:null}};
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fogAt(vec2 w,float on,float s,sampler2D t){return mix(1.,texture2D(t,w/s+.5).r,on);}`;
const SKN0=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1);SKN0.needsUpdate=true;
let _fk=0;function fogify(mat,extraV,extraF,fragColor){const key='tf'+(fragColor===PAINTC?'paint':fragColor===ROCKC?'rock':_fk++)+(mat.userData.glow||0);mat.customProgramCacheKey=()=>key;mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:SH.time,uFog:SH.fog,uFogOn:SH.fogOn,uMap:SH.map,uN:SH.nt,uKT:{value:SKN0},uKS:{value:SKN0},uKa:{value:new THREE.Vector4()},uKb:{value:new THREE.Vector4()},uAn:{value:new THREE.Vector4(0,0,0,0)},uAp:{value:1}},mat.userData.uni||{});
  s.vertexShader='uniform float uT;varying vec3 vW;\n'+(extraV?extraV[0]+'\n':'')+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+(extraV===PAINT?MOVN:'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(extraV?extraV[1]:'')).replace('#include <project_vertex>',`#include <project_vertex>
   vec4 wq=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   wq=instanceMatrix*wq;
   #endif
   vW=(modelMatrix*wq).xyz;`);
  s.fragmentShader='uniform float uT,uFogOn,uMap;uniform sampler2D uFog,uN,uKT,uKS;uniform vec4 uKa,uKb;varying vec3 vW;vec3 gN=vec3(0.);float gH=0.,gR=-1.,gM=-1.;\n'+NOISE+(extraF||'')+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(fragColor||''))
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(gR>=0.)roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nif(gM>=0.)metalnessFactor=gM;')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(gN!=vec3(0.))normal=normalize((viewMatrix*vec4(gN,0.)).xyz);
    {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec2 dh=vec2(dFdx(gH),dFdy(gH));if(abs(dt)>1e-9)normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2));}`)
   .replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+(mat.userData.glow?'gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb*(.7+.75*vFx.x),step(.05,vFx.x));':'')+'gl_FragColor.rgb*=fogAt(vW.xz,uFogOn,uMap,uFog);')};return mat}
// moving parts: turn about the x axis by mA round mC, steer by mS, then shift by mT
const MOVN=`float mA=0.,mS=0.,mQ=1.,mk=an.x;vec2 mC=an.yz*.001,mT=vec2(0.);
 if(mk>.5){float rl=position.x>0.?uAn.x:uAn.y;
  if(mk<1.5)mA=rl/max(ae.x*.001,.05);
  else if(mk<2.5){float f=fract(rl/uAp);mA=an.w*.001*f;mT=(ae*.001-mC)*f;}
  else if(mk<3.5){float g=uAn.z;mA=-1.5*g;mT.x=.38*g;mQ=1.-.25*g;if(g>.985)mQ=0.;}
  else if(mk<4.5){mA=rl/max(ae.x*.001,.05);mS=uAn.w;}
  else if(mk<5.5){mA=uAn.x;mT.y=-uAn.y;}
  else if(mk<6.5)mQ=1.-.88*uAn.z;
  else mA=rl;}
 float mc=cos(mA),ms=sin(mA);if(mA!=0.)objectNormal.yz=vec2(mc*objectNormal.y-ms*objectNormal.z,ms*objectNormal.y+mc*objectNormal.z);
 if(mS!=0.){float a=cos(mS),b=sin(mS);objectNormal.xz=vec2(a*objectNormal.x+b*objectNormal.z,-b*objectNormal.x+a*objectNormal.z);}`;
const MOVV=`if(mk>.5){vec2 q=transformed.yz-mC;if(mk>5.5&&mk<6.5)q.x*=mQ;else q*=mQ;q=vec2(mc*q.x-ms*q.y,ms*q.x+mc*q.y);transformed.yz=q+mC+mT;
 if(mS!=0.){float a=cos(mS),b=sin(mS);vec2 h=vec2(transformed.x-sign(position.x)*an.w*.001,transformed.z-mC.y);transformed.xz=vec2(a*h.x+b*h.y+sign(position.x)*an.w*.001,-b*h.x+a*h.y+mC.y);}}`;
const PAINT=[`attribute vec4 an;attribute vec2 ae;uniform vec4 uAn;uniform float uAp;attribute vec4 fx;varying vec4 vFx;varying vec3 vO,vN2;`,MOVV+`vFx=fx;vO=position;vN2=normal;if(fx.z>0.){float k=fx.z;transformed.z+=sin(uT*5.+position.x*2.2)*.22*k;}`];
const PAINTF=`varying vec4 vFx;varying vec3 vO,vN2;`;
// worn military paint: plates with grooves and rivets, chipped edges, rain streaks, rust, dust near the ground
const PAINTC=`{vec3 an=abs(vN2);vec2 q=an.y>an.x&&an.y>an.z?vO.xz:(an.x>an.z?vO.zy:vO.xy);float fw=length(fwidth(q));
 vec4 A=texture2D(uN,q*.09+vO.y*.013),Bq=texture2D(uN,q*.31+.37);float up=vN2.y,md=vFx.y,dk=step(-.5,vFx.z);
 if(vFx.x<.05){vec3 c0=diffuseColor.rgb;float lum=dot(c0,vec3(.3,.6,.1));
 if(md<-9.5){gM=0.; // soldiers: clean ball, woven cloth, cloth camouflage
  if(md>-10.5){gR=.40;c0*=.94+.12*Bq.r;}
  else{if(md<-11.5){vec2 p=vec2(atan(vO.x,vO.z)*.95,vO.y);if(md<-12.5)p=floor(p/.055)*.055;float a=texture2D(uN,p*.24,-4.).a,b=texture2D(uN,p*.21+.43,-4.).r,e=md<-12.5?.004:.02;float m1=smoothstep(.50-e,.50+e,a),m2=smoothstep(.53-e,.53+e,b)*(1.-m1);c0*=mix(mix(1.,.46,m1),1.42,m2);}
   float wv=sin(q.x*230.)*sin(q.y*230.)*clamp(1.-fw*330.,0.,1.);c0*=1.+.14*wv;gH+=wv*.0012+(Bq.g-.5)*.010;c0*=.84+.30*Bq.r;gR=.93;c0=mix(c0,vec3(.27,.2,.13),smoothstep(.45,.75,Bq.g)*smoothstep(1.3,.1,vW.y)*.09);}
  diffuseColor.rgb=c0;}
 else if(md<-8.5){gR=.09;gM=.55;c0=c0*.8+vec3(.045,.055,.065);gR+=.10*smoothstep(.5,.8,A.a);diffuseColor.rgb=c0;}
 else if(md<-7.5){gR=.36+.3*Bq.r;gM=.8;c0*=.75+.6*A.r;c0=mix(c0,vec3(.16,.09,.05),smoothstep(.62,.8,A.a)*.35*dk);c0+=vFx.w*.08;diffuseColor.rgb=c0;}
 else if(md<-6.5){gR=.95;gM=0.;c0*=.75+.5*Bq.r;c0=mix(c0,vec3(.27,.2,.13),smoothstep(.35,.75,A.r*.6+Bq.g*.4)*smoothstep(3.,.0,vW.y)*.55*dk);diffuseColor.rgb=c0;}
 else{bool veh=md<0.;if(dk<.5&&veh&&max(c0.r,max(c0.g,c0.b))-min(c0.r,min(c0.g,c0.b))<.06)c0=mix(c0,vec3(.94,.99,1.08)*dot(c0,vec3(.3,.6,.1)),.85);gR=(veh?.68:.62)+.3*(A.r-.5)+(veh?.34*(Bq.r-.5):0.);
  if(veh){vec2 p=vec2(vO.x+vO.y*.72,vO.z*.92+vO.y*.4);float sat=max(c0.r,max(c0.g,c0.b))-min(c0.r,min(c0.g,c0.b));float ok=1.-smoothstep(.03,.08,sat);
   float a=texture2D(uN,p*.052).a,b=texture2D(uN,p*.047+.43).r;
   if(md<-1.5&&md>-2.5){vec2 g=floor(p/.17)*.17;a=texture2D(uN,g*.075,-8.).a*.8+texture2D(uN,g*.21,-8.).a*.2;b=texture2D(uN,g*.068+.43,-8.).r*.8+texture2D(uN,g*.19+.2,-8.).r*.2;}
   float k=md<-2.5?.16:md<-1.5?.75:.5;float e=md<-1.5&&md>-2.5?.004:.018;float m1=smoothstep(.49-e,.49+e,a),m2=smoothstep(.52-e,.52+e,b)*(1.-m1);c0*=md<-2.5?.84:.74;
   c0=mix(c0,c0*vec3(.36,.37,.39),m1*ok*.9*k);c0=mix(c0,c0*mix(vec3(1.42,1.45,1.50),vec3(1.55,1.45,1.28),dk)+.008,m2*ok*.6*k);}
  c0*=.68+.42*A.r+.24*(Bq.g-.5);
  if(veh){vec4 F=texture2D(uN,q*1.1+.13);c0*=mix(.74,1.2,smoothstep(-.6,1.,up));c0*=.9+.2*F.r;float gr=smoothstep(.45,.75,A.g*.55+Bq.r*.45);c0=mix(c0,c0*vec3(.66,.64,.60),gr*(md<-2.5?.3:.55));
   float ang=1.1;vec2 sq=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*q;float sc=smoothstep(.70,.78,texture2D(uN,vec2(sq.x*.16,sq.y*3.1)).g)*smoothstep(.5,.68,Bq.g)*clamp(1.-fw*9.,0.,1.);sc*=.12+.88*smoothstep(.03,.12,dot(diffuseColor.rgb,vec3(.333)));c0=mix(c0,vec3(.40,.39,.36),sc*(md<-2.5?.0:.5));gH-=sc*(md<-2.5?0.:.004);
   vec2 pq=an.y>.6?vec2(vO.x,vO.z):vec2(an.x>an.z?vO.z:vO.x,vO.y);float hk=an.y>.6?1.15:.62;vec2 pc=vec2(pq.y/hk,pq.x/1.35);float rw=floor(pc.x);pc.y+=.37*mod(rw,3.);vec2 pd=min(fract(pc),1.-fract(pc))*vec2(hk,1.35);float pl=1.-smoothstep(.006,.016+fw*.7,min(pd.x,pd.y));float pv=md>-2.5?clamp(1.2-fw/.045,0.,1.):0.;c0*=1.-.42*pl*pv;gH-=pl*.012*pv;}
  if(md>0.){float s=md;vec2 c=q/s;c.x+=.5*mod(floor(c.y),2.);vec2 id=floor(c),f=fract(c);vec2 d=min(f,1.-f)*s;float w=.014+.011*s,m=min(d.x,d.y);float ln=1.-smoothstep(w*.3,w*1.2+fw*.6,m);float vis=clamp(1.4-fw/(w*3.),.25,1.);
   c0*=.86+.25*h21(id+7.);c0*=1.-.62*ln*vis;gH-=ln*.03*s*vis;vec2 rv=abs(d-w*4.);float rb=smoothstep(w*1.1,w*.5,length(rv))*vis;c0*=1.-.25*rb;gH+=rb*.012*s;}
  vec3 kE=vec3(0.);if(md<-2.5&&uKa.x>0.){ // hand-painted skin: seen from above on flat parts, from the side on upright ones
   vec2 tu=vec2(.5-vO.x/(2.*uKa.x),(uKa.y-vO.z)*uKa.z);float sv=clamp((uKb.x-vO.y)*uKb.y,.003,.997)*.5;vec3 a=texture2D(uKT,tu,-.6).rgb,b1=texture2D(uKS,vec2(tu.y,sv),-.6).rgb,b2=texture2D(uKS,vec2(1.-tu.y,sv+.5),-.6).rgb;
   vec3 k=an.y>.56?a:(vN2.x>0.?b1:b2);kE=k*2.-1.004;float lk=dot(k,vec3(.333));gH+=min(lk-.5,0.)*.022*clamp(1.6-fw*22.,0.,1.);gR-=.1;gR+=.25*max(.42-lk,0.);}
  else if(md<-2.5){float u=vO.z*.62,v=(an.y>.6?vO.x:vO.y)*.85;vec2 c=vec2(u+.13*sin(floor(v)*7.),v+.21*sin(floor(u)*5.));vec2 d=min(fract(c),1.-fract(c))/vec2(.62,.85);float w=.004;float ln=1.-smoothstep(w,w*2.+fw*.7,min(d.x,d.y));float vis=clamp(1.2-fw/.05,.0,1.);c0*=1.-.42*ln*vis;c0*=.90+.17*h21(floor(c));{vec2 c2=vec2(u*2.6+.37*floor(v*1.7),v*1.7);vec2 d2=min(fract(c2),1.-fract(c2))/vec2(1.61,1.45);float l2=1.-smoothstep(.004,.010+fw*.7,min(d2.x,d2.y));float on=step(.55,h21(floor(c2)+3.));c0*=1.-.34*l2*on*clamp(1.2-fw/.035,0.,1.);c0*=1.-.08*on*h21(floor(c2)+9.);}float rv=smoothstep(.016,.006,length(vec2(d.x-.05,mod(q.y+q.x,.16)-.08)))*vis;c0*=1.-.25*rv;gR-=.1;}
  float st=an.y<.6?texture2D(uN,vec2(q.x*.42,q.y*.035)).r:.5;c0*=1.-(md<-2.5?.12:veh?.34:.38)*smoothstep(.52,.8,st);
  float ru=smoothstep(.66,.86,A.a*.6+Bq.r*.45)*step(lum,.6);c0=mix(c0,vec3(.10,.055,.03),dk*ru*(md<-2.5?.03:.2)*smoothstep(.0,.12,lum));
  float ch=vFx.w*smoothstep(.40,.62,Bq.r*.5+Bq.g*.5+.03);c0=mix(c0,c0*1.3+.02,vFx.w*(veh?.2:.55));c0=mix(c0,vec3(.40,.385,.355),ch*(veh?.42:.42));gR=mix(gR,.42,ch);gM=mix(.18,.75,ch);
  float sp=smoothstep(.80,.9,Bq.g*.6+A.g*.4);c0=mix(c0,vec3(.33,.31,.28),sp*(md<-2.5?.06:.3));
  float ds=smoothstep(.45,.95,up)*(.03+.24*smoothstep(.5,.85,A.a*.7+Bq.r*.3));ds+=smoothstep(1.4,0.,vW.y)*.42*(.4+Bq.r)*(1.-smoothstep(.3,.8,up)*.88);if(md<-2.5)ds*=.12;
  if(veh&&md>-2.5)ds+=smoothstep(1.7,.35,vW.y)*smoothstep(.42,.6,Bq.r*.55+Bq.g*.45)*.6;
  c0=mix(c0,mix(vec3(.25,.18,.115),vec3(.13,.092,.06),veh?.55:0.),clamp(ds*=dk,0.,.7)*(.5+.5*smoothstep(.0,.15,lum)));gR=mix(gR,.95,clamp(ds*1.3,0.,1.));
  // black paint is glossy; aircraft skin is worn, polished metal
  if(veh&&md>-2.5){float bl=1.-smoothstep(.045,.11,lum);gR-=.26*bl*(1.-clamp(ds*1.3,0.,1.));gM=max(gM,.32*bl);}
  if(md<-2.5){float mt=smoothstep(.36,.66,texture2D(uN,q*.13+.21).r*.65+Bq.g*.35),sc2=smoothstep(.62,.74,texture2D(uN,q*vec2(.9,.22)+.4).g);gR=clamp(.21+.27*mt+.10*(Bq.r-.5),.14,.7);gM=.70-.22*mt;c0=c0*mix(1.62,1.02,mt)+.006;c0=mix(c0,vec3(.52,.53,.54),sc2*(1.-mt)*mix(.025,.20,smoothstep(.02,.12,lum)));gR=mix(gR,.24,ch);gM=mix(gM,.9,ch);{vec3 o0=diffuseColor.rgb;float bk=(1.-smoothstep(.05,.13,lum))*(1.-smoothstep(.02,.06,max(o0.r,max(o0.g,o0.b))-min(o0.r,min(o0.g,o0.b))));c0=mix(c0,vec3(.078,.081,.088)*mix(1.15,.82,mt)*(.8+.4*Bq.g),bk*.75);gM=mix(gM,.42,bk);gR=mix(gR,.25+.20*mt,bk);}gH+=(A.r-.5)*.004;if(uKa.x>0.){vec3 hi=max(kE-.25,0.);c0=c0*(1.+min(kE,0.)*1.08)*(1.+max(kE,0.)*.9)+max(kE,0.)*uKb.w+hi*hi*.42*uKb.z;c0=max(c0,0.);gR=max(gR,.33)+.22*max(-kE.g-.12,0.);}}
  gH+=(Bq.g-.5)*(md<-2.5?.0035:.012)*clamp(1.-fw*6.,0.,1.);diffuseColor.rgb=c0;}
 } }`;
// one material per painted aircraft
function paintMat(o,uni){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.18,...o});m.userData.glow=1;if(uni)m.userData.uni=uni;return fogify(m,PAINT,PAINTF,PAINTC)}
// layered desert sandstone
const ROCKC=`{vec3 an=abs(vN2);vec2 q=an.y>.6?vO.xz:(an.x>an.z?vO.zy:vO.xy);vec4 A=texture2D(uN,q*.045),Bq=texture2D(uN,q*.17+.3),C=texture2D(uN,q*.5);float s=texture2D(uN,vec2(.3+vO.x*.004,vO.y*.13+A.r*.09)).a;
 vec3 c=mix(vec3(.30,.185,.105),vec3(.56,.40,.25),A.r*.6+Bq.r*.45);if(an.y<.6)c=mix(c*.62,c*1.12,smoothstep(.3,.7,s));else c=mix(c,vec3(.60,.44,.28),.45);
 float k=1.-smoothstep(.0,.09,A.b);float k2=1.-smoothstep(.0,.12,Bq.b);c*=1.-.6*k;c*=1.-.3*k2;c*=.75+.5*C.g;c=mix(c,vec3(.64,.5,.34),vFx.w*.55*smoothstep(.3,.6,Bq.g));c*=.55+.45*smoothstep(-.5,2.2,vW.y);
 gH=-(k*.22+k2*.07)+Bq.r*.35+C.g*.05;gR=.95;gM=0.;diffuseColor.rgb=c*vec3(.62,.54,.47);}`;
function rockMat(){return fogify(new THREE.MeshStandardMaterial({roughness:.95,metalness:0}),PAINT,PAINTF,ROCKC)}
