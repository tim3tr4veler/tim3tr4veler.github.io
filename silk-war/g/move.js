// ---------- Moving in order: real vehicle outlines, formations, steering round each other, parking, line of fire ----------
// half width, half length and middle of the hull, in metres on the map
function foot(u){const b=u.m.K.body.boundingBox,s=u.D.sc||1,inf=u.D.cat=='inf';u.hw=inf?1.65:(b.max.x-b.min.x)/2*s;u.hl=inf?1.65:(b.max.z-b.min.z)/2*s;u.hc=inf?0:(b.max.z+b.min.z)/2*s;const q=u.m.K.gun;if(q&&!u.m.K.tur&&!u.D.fly&&!inf){const z=(q.boundingBox.max.z+u.m.K.gp[2])*s,lo=b.min.z*s;if(z>b.max.z*s){u.hl=(z-lo)/2;u.hc=(z+lo)/2}u.hw=Math.max(u.hw,q.boundingBox.max.x*s)}if(u.D.fly=='heli'){u.hr=8.6}return u}
// an outline is covered with one to three circles; returns how deep two outlines overlap and in which direction
const circ=(o,h=o.rot)=>{const k=o.hl-o.hw;if(k<.4)return[[o.x,o.z]];const s=Math.sin(h),c=Math.cos(h);return[-k,0,k].map(d=>[o.x+s*(d+o.hc),o.z+c*(d+o.hc)])};
function overlap(a,b,gap=0){const r=a.hw+b.hw+gap,L=a.hl+b.hl+Math.abs(a.hc)+Math.abs(b.hc)+gap,X=b.x-a.x,Z=b.z-a.z;if(X*X+Z*Z>L*L)return null;let m=0,o=null;for(const p of circ(a))for(const q of circ(b)){const x=q[0]-p[0],z=q[1]-p[1],d=Math.hypot(x,z),e=r-d;if(e>m){m=e;o=d>.01?[x/d,z/d,e]:[1,0,e]}}return o}
// nearest place to x,z where this unit can stand without touching walls or the outlines in L
function spot(u,x,z,h,L){const me={hw:u.hw,hl:u.hl,hc:u.hc,rot:h};const ok=(X,Z)=>{me.x=X;me.z=Z;if(Math.abs(X)>HM-6||Math.abs(Z)>HM-6)return false;for(const p of circ(me))if(isB(p[0],p[1]))return false;for(const o of L)if(overlap(me,o,u.D.cat=='inf'?.2:.8))return false;return true};
  if(ok(x,z))return[x,z];const st=u.D.cat=='inf'?2.2:3.2;for(let r=1;r<22;r++){let b=null,bd=1e9;const n=Math.max(6,r*6);for(let i=0;i<n;i++){const a=i/n*TAU,X=x+Math.sin(a)*r*st,Z=z+Math.cos(a)*r*st;if(!ok(X,Z))continue;const d=Math.hypot(X-u.x,Z-u.z);if(d<bd){bd=d;b=[X,Z]}}if(b)return b}return[x,z]}
// where our other ground units stand, or are about to stand
const parked=(pl,skip)=>{const L=[];for(const v of G.units){if(v.pl!=pl||v.D.fly||skip.has(v))continue;const o=v.o,g=o&&(o.t=='move'||o.t=='amove')?o:v.exit&&v.after;if(g&&g.x!=null)L.push({x:g.x,z:g.z,rot:g.face??v.rot,hw:v.hw,hl:v.hl,hc:v.hc});else if(!v.exit&&!v.path.length)L.push(v)}return L};
const rankOf=u=>u.D.cat=='inf'?4:!u.D.w.length?5:u.D.cat=='heavy'?0:u.D.role=='Anti-air vehicle'?2:1;
// tanks in front, lighter vehicles behind them, then soldiers. Everyone keeps to the side he came from, so paths do not cross
function groupMove(us,x,z,t='move'){const out=[];us.filter(u=>u.D.fly=='jet').forEach(u=>order(u,{t,x,z}));
  for(const air of[0,1]){const g=us.filter(u=>!u.dead&&u.D.fly!='jet'&&!!u.D.fly==!!air);if(!g.length)continue;
    const mx=g.reduce((a,u)=>a+u.x,0)/g.length,mz=g.reduce((a,u)=>a+u.z,0)/g.length,far=Math.hypot(x-mx,z-mz);
    const a=far>14?Math.atan2(x-mx,z-mz):g.length>1?Math.atan2(g.reduce((q,u)=>q+Math.sin(u.rot),0),g.reduce((q,u)=>q+Math.cos(u.rot),0)):null;
    if(g.length==1){const u=g[0];let q=[x,z];if(!air){const h=Math.atan2(x-u.x,z-u.z);q=spot(u,x,z,h,parked(u.pl,new Set(g)))}order(u,{t,x:q[0],z:q[1]});out.push([u,...q]);continue}
    const s=Math.sin(a),c=Math.cos(a),fw=u=>(u.x-mx)*s+(u.z-mz)*c,sd=u=>(u.x-mx)*c-(u.z-mz)*s,W=u=>air?u.hr*2+1:u.hw*2+(u.D.cat=="inf"?.9:3.2),D=u=>air?u.hr*2+1:u.hl*2+(u.D.cat=='inf'?2:2.6);
    const Q=[...g].sort((p,q)=>(air?0:rankOf(p)-rankOf(q))||fw(q)-fw(p));const area=Q.reduce((q,u)=>q+W(u)*D(u),0),wm=Math.max(...Q.map(W),Math.sqrt(area*1.7))+.5;
    const rows=[],S=[];let r=null;for(const u of Q){const inf=rankOf(u)==4;if(!r||r.w+W(u)>wm||r.inf!=inf){r={w:0,d:0,L:[],inf};rows.push(r)}r.L.push(u);r.w+=W(u);r.d=Math.max(r.d,D(u))}
    // the last rows of one kind share their units evenly
    for(let i=1;i<rows.length;i++){const p=rows[i-1],q=rows[i];if(p.inf==q.inf&&i==rows.length-1)while(p.L.length>q.L.length+1&&q.w+W(p.L[p.L.length-1])<=wm&&rankOf(p.L[p.L.length-1])==rankOf(q.L[0])){const u=p.L.pop();q.L.unshift(u);p.w-=W(u);q.w+=W(u);q.d=Math.max(q.d,D(u))}}
    const deep=rows.reduce((q,r)=>q+r.d,0),L=air?[]:parked(g[0].pl,new Set(g)),sp=Math.min(...g.map(u=>u.D.sp))*1.15;let f=deep/2;
    for(const r of rows){r.L.sort((p,q)=>sd(p)-sd(q));let e=-r.w/2;for(const u of r.L){const o=e+W(u)/2,n=f-r.d/2;e+=W(u);let X=x+o*c+n*s,Z=z-o*s+n*c;if(!air){const q=spot(u,X,Z,a,L);X=q[0];Z=q[1];L.push({x:X,z:Z,rot:a,hw:u.hw,hl:u.hl,hc:u.hc})}else{X=Math.max(-HM+5,Math.min(HM-5,X));Z=Math.max(-HM+5,Math.min(HM-5,Z))}S.push([u,X,Z])}f-=r.d}
    // two of a kind trade places when that shortens the way
    for(let k=0;k<4;k++)for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const A=S[i],B=S[j];if(A[0].k!=B[0].k)continue;const q=(v,P)=>(v.x-P[1])**2+(v.z-P[2])**2;if(q(A[0],A)+q(B[0],B)>q(A[0],B)+q(B[0],A)+1){const v=A[0];A[0]=B[0];B[0]=v}}
    for(const[u,X,Z]of S){order(u,{t,x:X,z:Z,face:a,sp});out.push([u,X,Z])}}
  return out}
// look ahead: turn a little to pass what stands in the way, slow down behind what drives the same way
function steer(u,h,d,last){const D=u.D,inf=D.cat=='inf',look=u.hl+4+Math.abs(u.v)*.8,s=Math.sin(h),c=Math.cos(h);let bf=1e9,off=0,cap=1e9;
  for(const o of G.units){if(o==u||o.D.fly||o.exit||o.y>2)continue;const X=o.x-u.x,Z=o.z-u.z;if(X*X+Z*Z>(look+9)*(look+9))continue;if(o.D.cat=='inf')continue;if(o==u.tg&&o.pl!=u.pl&&0)continue;
    const a=angd(h,o.rot),sa=Math.abs(Math.sin(a)),ca=Math.abs(Math.cos(a)),wd=sa*o.hl+ca*o.hw,ln=ca*o.hl+sa*o.hw,f=X*s+Z*c,l=X*c-Z*s;if(f<=0||f-ln>look)continue;const need=u.hw+wd+.7;if(Math.abs(l)>need)continue;
    const mov=o.path.length&&Math.abs(o.v)>.4,same=Math.cos(a)>.45,gap=f-ln-u.hl;if(mov&&same){if(gap<3)cap=Math.min(cap,Math.max(.4,o.v+(gap-.8)*1.2));continue}
    if(last&&f-ln>d+u.hl*.6)continue;if(f<bf){bf=f;const sg=mov&&Math.cos(a)<-.45?-1:l>=0?1:-1;off=-sg*Math.min(1.15,Math.atan2(need+.5+(mov&&Math.cos(a)<-.45?l:-Math.abs(l)),Math.max(2.5,gap+1.5)));if(gap<1.2)cap=Math.min(cap,D.sp*.45)}}
  if(off){const q=h+off;if(isB(u.x+Math.sin(q)*(u.hl+3),u.z+Math.cos(q)*(u.hl+3))){const e=h-off;off=isB(u.x+Math.sin(e)*(u.hl+3),u.z+Math.cos(e)*(u.hl+3))?0:-off}}return[h+off,cap]}
function walk(u,dt){const D=u.D,inf=D.cat=='inf';if(u.gh>0)u.gh-=dt;if(u.exit){const dx=u.exit[0]-u.x,dz=u.exit[1]-u.z,d=Math.hypot(dx,dz),h=Math.atan2(dx,dz);u.rot=turnTo(u.rot,h,D.turn*2*dt);u.v=D.sp*.7;if(d<1.5){u.exit=null;const a=u.after;if(u.auto)u.o={t:'gather'};else if(a&&!u.o)order(u,{t:pal(u).ai?'amove':'move',x:a.x,z:a.z,face:a.face});else if(u.o&&u.o.x!=null)u.path=findPath(u.x,u.z,u.o.x,u.o.z);u.path=u.path||[]}else{u.x+=dx/d*u.v*dt;u.z+=dz/d*u.v*dt}return}
  if(u.rep&&u.path.length){u.rep=0;const l=u.path[u.path.length-1];u.path=findPath(u.x,u.z,l[0],l[1])}
  const wp=u.path[0],top=u.o&&u.o.sp&&u.o.sp<D.sp?u.o.sp:D.sp;let want=0,back=0;
  if(wp){const dx=wp[0]-u.x,dz=wp[1]-u.z,d=Math.hypot(dx,dz),last=u.path.length==1;if(d<(last?.7:3.2)){u.path.shift();u.stk=0}else{const h0=Math.atan2(dx,dz),wheeled=!D.track&&!inf;
      // a short way straight back is driven in reverse
      back=!inf&&last&&d<(u.bk?30:20)&&Math.abs(angd(u.rot,h0))>(u.bk?1.5:2.1);u.bk=back?1:0;
      let h=h0,cap=1e9;if(!back&&!(u.gh>0)&&!(last&&d<u.hl*.8)){const q=steer(u,h0,d,last);h=q[0];cap=q[1]}if(back)h=h0+Math.PI;
      const df=Math.abs(angd(u.rot,h)),tr=D.turn*(wheeled?Math.max(.55,Math.min(1,Math.abs(u.v)/6)):1);u.rot=turnTo(u.rot,h,tr*dt);
      want=top*(df>1.1?(wheeled?.35:0):df>.35?.55:1);if(last)want=Math.min(want,Math.max(1.2,d*1.6));if(df>.3)want=Math.min(want,Math.max(.8,tr*d*.45));want=Math.min(want,cap);if(back)want=-Math.min(want,D.sp*.5)}}
  else{u.bk=0;if(u.face!=null&&!u.tg&&Math.abs(u.v)<1){u.rot=turnTo(u.rot,u.face,D.turn*(inf?.6:.65)*dt)}}
  const ac=inf?40:9,dv=want-u.v,brk=want*u.v<0||Math.abs(want)<Math.abs(u.v)?22:ac;u.v+=Math.max(-brk*dt,Math.min(brk*dt,dv));if(Math.abs(u.v)<.05&&!want){u.v=0;if(!wp)return}
  const ox=u.x,oz=u.z,nx=u.x+Math.sin(u.rot)*u.v*dt,nz=u.z+Math.cos(u.rot)*u.v*dt,inb=isB(u.x,u.z);if(inb||!isB(nx,nz)){u.x=nx;u.z=nz}else if(!isB(nx,u.z))u.x=nx;else if(!isB(u.x,nz))u.z=nz;else u.v*=.5;
  if(wp){const l=u.path[u.path.length-1];
    // no progress: look for another way, and settle for a place close by
    const left=l?Math.hypot(l[0]-u.x,l[1]-u.z):0,p=u.pr;if(!p||p[1]!=(l&&l[0])||left<p[0]-1.2||u.path.length!=p[2]){u.pr=[left,l&&l[0],u.path.length];u.stk=0}else u.stk=(u.stk||0)+dt;
    if(l&&u.stk>(left<12?1.4:2.4)){u.stk=0;u.stn=(u.stn||0)+1;if(u.stn>9||u.stn>4&&left<4){u.stn=0;u.path=[]}else{if(u.stn>1||left<30)u.gh=2.4;u.path=findPath(u.x,u.z,l[0],l[1])}}}
  if(!inf&&u.v>.5){u.tm=(u.tm||0)+Math.hypot(u.x-ox,u.z-oz);if(u.tm>1.9){u.tm=0;if(seen(u.x,u.z))FX.tread(u.x-Math.sin(u.rot)*D.r*.8,u.z-Math.cos(u.rot)*D.r*.8,u.rot,D.r*1.5,2.1)}}
  if(!inf&&u.v>3&&G.players[u.pl].fac!='cn'&&Math.random()<dt*9&&seen(u.x,u.z))FX.dust(u.x-Math.sin(u.rot)*D.r*1.1,u.z-Math.cos(u.rot)*D.r*1.1,1)}
// a unit that was pushed aside, or that chased someone, goes back to its place
function keepPost(u,dt){if(u.D.fly||u.exit||pal(u).ai||u.k=='truck')return;if(u.o){const o=u.o,k=(o.t=='move'||o.t=='amove')&&o.face!=null;u.px=k?o.x:null;u.pz=o.z;u.pn=0;return}if(u.tg||u.path.length){u.hb=0;return}if(u.px==null){u.px=u.x;u.pz=u.z;u.pn=0;return}if(Math.hypot(u.px-u.x,u.pz-u.z)<2){u.hb=0;u.pn=0;return}
  if((u.hb=(u.hb||0)+dt)<1.4)return;u.hb=0;const me={x:u.px,z:u.pz,rot:u.face??u.rot,hw:u.hw,hl:u.hl,hc:u.hc};if(G.units.some(o=>o!=u&&!o.D.fly&&overlap(me,o,-.3))){if((u.pw=(u.pw||0)+1)>14){u.pw=0;u.px=null}return}u.pw=0;if((u.pn=(u.pn||0)+1)>4){u.px=null;return}u.path=findPath(u.x,u.z,u.px,u.pz)}
function separate(){const L=G.units;for(let i=0;i<L.length;i++){const a=L[i];if(a.exit||a.D.fly=='jet')continue;for(let j=i+1;j<L.length;j++){const b=L[j];if(b.exit||b.D.fly=='jet'||!!a.D.fly!=!!b.D.fly)continue;const dx=b.x-a.x,dz=b.z-a.z;if(dx*dx+dz*dz>900)continue;let n;
    if(a.D.fly){const d=Math.hypot(dx,dz)||.01,r=a.hr+b.hr;if(d>=r)continue;n=[dx/d,dz/d,r-d]}else{n=overlap(a,b);if(!n)continue}
    if(a.pl==b.pl&&(a.gh>0&&a.path.length||b.gh>0&&b.path.length))continue;const ia=a.D.cat=='inf',ib=b.D.cat=='inf';
    if(a.pl!=b.pl&&ia!=ib){const[t,f]=ia?[b,a]:[a,b];if(!t.D.fly&&Math.abs(t.v)>4){hurt(f,400,t,'mg');if(f.dead)return;continue}}
    const am=a.path.length>0,bm=b.path.length>0;let ka=.5;const own_=a.pl==b.pl;if(am&&!bm)ka=own_?.95:.6;else if(bm&&!am)ka=own_?.05:.4;if(ia&&!ib&&(bm||am||!own_))ka=.95;else if(ib&&!ia&&(bm||am||!own_))ka=.05;
    // where both drive, they are pushed sideways apart rather than stopped nose to nose
    const p=Math.min(n[2],.35),X=n[0]*p,Z=n[1]*p,mv=(u,x,z)=>{if(u.D.fly||!isB(u.x+x,u.z+z)){u.x+=x;u.z+=z}};mv(a,-X*ka,-Z*ka);mv(b,X*(1-ka),Z*(1-ka))}}}
// ----- shooting -----
// is the straight line free of rocks and buildings? The target building itself does not count
function clearShot(u,e){if(u.D.fly||airb(e))return true;const dx=e.x-u.x,dz=e.z-u.z,L=Math.hypot(dx,dz),n=Math.ceil(L/2);let w=0,d=0;if(e.bld){[w,d]=dim(e);w=w/2+2.5;d=d/2+2.5}for(let i=1;i<n;i++){const k=i*2;if(k<4.5||L-k<3.5)continue;const x=u.x+dx/L*k,z=u.z+dz/L*k;if(e.bld&&Math.abs(x-e.x)<w&&Math.abs(z-e.z)<d)break;if(blk[cx(z)*NC+cx(x)])return false}return true}
// a point on the side that faces the shooter, in the target's own directions
function skinPoint(u,e){const w=(e.hw||1.5)*.9,l=(e.hl||1.5)*.9;if(e.D.cat=='inf')return[0,1.6,0];const a=Math.atan2(u.x-e.x,u.z-e.z)-e.rot,s=Math.sin(a),c=Math.cos(a),k=Math.min(w/Math.max(.001,Math.abs(s)),l/Math.max(.001,Math.abs(c)));return[s*k+R(.5),1.9+R(.5),c*k+(e.hc||0)+R(.6)]}
const onSkin=(e,q)=>{const s=Math.sin(e.rot),c=Math.cos(e.rot);return[e.x+q[0]*c+q[2]*s,e.y+q[1],e.z-q[0]*s+q[2]*c]};
function aimAt(u,e){if(e.bld){const[w,d]=dim(e),tx=e.x+Math.max(-w*.32,Math.min(w*.32,u.x-e.x))+R(2.5),tz=e.z+Math.max(-d*.32,Math.min(d*.32,u.z-e.z))+R(2.5),dx=u.x-tx,dz=u.z-tz,k=Math.min((w/2-(tx-e.x)*Math.sign(dx))/Math.max(.001,Math.abs(dx)),(d/2-(tz-e.z)*Math.sign(dz))/Math.max(.001,Math.abs(dz)),1);
    const K=e.m.K.body.boundingBox,h=Math.min(e.k=='airfield'?1:7,(K.max.y)*.4);return[tx+dx*k*.92,1.4+Math.random()*h,tz+dz*k*.92]}
  if(e.y>3)return[e.x,e.y+2,e.z];return onSkin(e,skinPoint(u,e))}
