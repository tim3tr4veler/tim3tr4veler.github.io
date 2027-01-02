// ---------- Moving parts: wheels, track links, landing gear, tail planes, rifles and eyes. Parts are tagged while a model is built and moved in the vertex shader ----------
// kinds: 1 wheel, 2 track link, 3 landing gear, 4 steered wheel, 5 rifle, 6 eyes, 7 tail plane
{const plain=b=>Math.abs(Math.abs(b.m.elements[0])-1)<.01&&b.m.elements[5]>.99;
const wrap=(n,kf)=>{const o=globalThis[n];if(!o)throw Error('no '+n);globalThis[n]=(b,...a)=>plain(b)&&!b.tid?b.tag(kf(b,a),()=>o(b,...a)):o(b,...a)};
wrap('road',()=>1);wrap('btyre',(b,a)=>a[2]>.5?4:1);wrap('tyre',(b,a)=>a[2]>.5?4:1);
const wg=B.prototype.wing;B.prototype.wing=function(pts,y,...r){const z=pts.map(q=>q[1]),x=pts.map(q=>q[0]),z1=Math.max(...z),z0=Math.min(...z),x1=Math.max(...x),x0=Math.min(...x);
 if(this.tid||!this.jet||!(z1<-5||z0>.5&&x1>3))return wg.call(this,pts,y,...r);const t=this.twp,sm=t&&z1<=t[1]+.1&&z0>=t[0]-.1&&x1<=t[3]+.1&&x0>=t[2]-.1;if(!sm)this.twp=[z0,z1,x0,x1,z1-(z1-z0)*(z1-z0<1?0:.5)];const p=this.twp[4];return this.tag(7,()=>wg.call(this,pts,y,...r),{y,z:p})};
for(const k of['f22','su57','j20']){const o=M[k];M[k]=(f,P)=>{B.prototype.jet=1;try{return o(f,P)}finally{B.prototype.jet=0}}}
{const o=M.soldier;M.soldier=(f,P)=>{B.prototype.eye=1;const rf=rifle;rifle=(b,...a)=>b.tag(5,()=>rf(b,...a));try{return o(f,P)}finally{B.prototype.eye=0;rifle=rf}}}
}
const AMP={};
function animMat(k){const L=AMP[k]||(AMP[k]=[]),m=L.pop();if(m){m.userData.uni.uAn.value.set(0,0,0,0);return m}const s=SKIN[k]?skinMat(k).userData.uni:{};return paintMat({},{...s,uAn:{value:new THREE.Vector4(0,0,0,0)},uAp:{value:1}})}
const AV=u=>u.m.am&&u.m.am.userData.uni.uAn.value;
// speed of the running gear: true when slow, held back when fast so treads never seem to run backwards
const gearV=(v,c)=>Math.sign(v)*c*(1-Math.exp(-Math.abs(v)/c));
const clampA=(v,m)=>Math.max(-m,Math.min(m,v));
function animUnit(u,dt,vis){const D=u.D,g=u.m.g,w=dt>0?angd(u.ar==null?u.rot:u.ar,u.rot)/dt:0;u.ar=u.rot;const ga=u.gu==null?0:1;
 if(D.fly=='heli')return;const a=AV(u);if(!a)return;
 if(D.fly=='jet'){const up=u.js=='air'||u.js=='roll'&&u.y>2.5||u.js=='land'&&u.y>9?1:0;if(u.gu==null)u.gu=up;u.gu+=clampA(up-u.gu,dt*.8);a.z=u.gu;
  const rr=clampA((((u.rl||0)-(u.al||0))/Math.max(dt,.001))*.22,.32),pp=clampA((u.pt||0)*1.4-Math.abs(u.rl||0)*.16,.34);u.al=u.rl||0;const k=Math.min(1,dt*7);a.x+=(pp+rr-a.x)*k;a.y+=(pp-rr-a.y)*k;return}
 if(D.cat=='inf'){const run=Math.abs(u.v)>.5,aim=u.tg&&!run;u.fk=Math.max(0,(u.fk||0)-dt*9);const t=aim?-.02:run?-.42+Math.sin(u.bob*2)*.13:.30+Math.sin(G.t*1.1+u.id)*.05;a.x+=(t-a.x)*Math.min(1,dt*9);a.y=u.fk*.16;
  const bt=(G.t*.9+u.id*1.37)%3.4;a.z=bt<.16?Math.sin(bt/.16*Math.PI):0;
  // squash on landing, stretch at the top of the hop, breathe when standing
  const s=D.sc||1,q=run?(Math.abs(Math.sin(u.bob))-.5)*.16:Math.sin(G.t*2.2+u.id)*.018-u.fk*.03;g.scale.set(s*(1-q*.5),s*(1+q),s*(1-q*.5));if(!run&&!u.tg)g.rotation.y+=Math.sin(G.t*.5+u.id*2.1)*.22*Math.max(0,Math.sin(G.t*.23+u.id));return}
 const s=D.sc||1,v=u.v/s,x=u.hw/s*.8,tr=D.track,c=tr?3.4:4.6;a.x+=gearV(v-w*x,c)*dt;a.y+=gearV(v+w*x,c)*dt;
 if(!tr){const st=Math.abs(v)<.15&&Math.abs(w)<.05?0:clampA(w*3.4/Math.max(1.6,Math.abs(v)),.42)*(v<-.1?-1:1);a.w+=(st-a.w)*Math.min(1,dt*6)}
 // the hull leans back when it pulls away, dips when it brakes, leans out of turns and shakes a little over rough ground
 const ac=clampA((u.v-(u.av||0))/Math.max(dt,.001),14);u.av=u.v;u.lz=u.lz||0;u.lx=u.lx||0;u.lxv=u.lxv||0;const hv=D.cat=='heavy'?.6:1;u.lxv+=((-ac*.0042*hv-u.lx)*70-u.lxv*7)*dt;u.lx+=u.lxv*dt;u.lz+=(clampA(w*v*.0085*hv,.05)-u.lz)*Math.min(1,dt*4);
 const m=Math.min(1,Math.abs(v)/4),t=G.t*9+u.id*3;g.rotation.x+=u.lx+Math.sin(t*1.3)*.0045*m*hv;g.rotation.z+=u.lz+Math.sin(t)*.0055*m*hv;g.position.y+=(.5+.5*Math.sin(t*1.7))*.05*m;
 if(u.k=='truck'){const T=u.m.tur,q=u.gst=='load'?1-Math.max(0,u.gt)/2.4:u.load?1:0;if(u.gst=='load'){T.visible=q>.08}T.scale.set(1,Math.max(.05,q),1)}}
// the unit on the menu stage runs through its own movements
function animStage(o,k,dt,D){const m=o.am;o.st=(o.st||0)+dt;const t=o.st;if(o.gun&&!o.tur&&o.K.work){const w=o.K.work;o.gun.rotation.x+=(((t%9>4.5)?w[0]-w[1]*(.5+.5*Math.sin(t*w[2])):o.K.rest)-o.gun.rotation.x)*Math.min(1,dt*3)}else if(k=='tractor'&&o.gun)o.gun.rotation.x=o.K.rest-.3*(1-Math.cos(t*.6));
 if(!m)return;const a=m.userData.uni.uAn.value;if(D.fly=='jet'){a.z=0;a.x=Math.sin(t*1.3)*.25;a.y=Math.sin(t*1.3+(t%8>4?Math.PI:0))*.25;return}
 if(D.cat=='inf'){const q=t%9,b=t%3.1;a.x+=((q<4||q>=7?.30:-.02)-a.x)*Math.min(1,dt*8);a.z=b<.16?Math.sin(b/.16*Math.PI):0;const f=q>=4.6&&q<6.6?1-(t*8%1):0;a.y=f*.16;const s=D.sc||1,y=Math.sin(t*2.2)*.018;o.g.scale.set(s*(1-y*.5),s*(1+y),s*(1-y*.5));return}
 // parked: the engine idles, wheels and tracks stand still
 o.g.position.y=.006*Math.sin(t*31);o.g.rotation.z=.0012*Math.sin(t*27)}
