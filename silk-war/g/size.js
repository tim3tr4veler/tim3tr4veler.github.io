// ---------- True proportions: every model is fitted to the real machine's published measurements (metres) ----------
// q nose shortening [from z, factor, running gear left alone: x, y, z]
// b body x,y,z  t turret x,y,z  g gun length  r rotor  w axle positions kept round
const FIT={
 abrams:{b:[1,1.04,1.067],t:[1,1.1,1.0],g:.81,q:[3.25,.60,1.1,1.02,3.68]},          // hull 7.93, gun forward 9.77, width 3.66, roof 2.44
 bradley:{b:[1.055,.97,1.055],t:[1,.90,1.02],g:1},      // 6.55 x 3.60, turret roof 2.57
 lav25:{b:[.93,.97,1.03],t:[.95,.98,.97],g:1,q:[2.3,.60,.85,1.17,2.64],w:[[2.02,.92,-.78,-1.92],.60,1.18]},           // 6.39 x 2.50 x 2.69
 lavad:{b:[.93,.97,1.03],t:[.95,.98,.97],g:.92,q:[2.3,.60,.85,1.17,2.64],w:[[2.02,.92,-.78,-1.92],.60,1.18]},
 t90:{b:[1,1.02,1.0],t:[1,1.18,1.0],g:.85,q:[3.1,.58,1.12,1.02,3.42]},             // hull 6.86, gun forward 9.53, width 3.78, roof 2.22
 bmp2:{b:[.985,1.0,1.035],t:[1,1.08,1],g:1,q:[2.4,.60,1.08,.98,2.72]},              // 6.73 x 3.15 x 2.45
 btr90:{b:[1.025,.99,1.045],t:[1,1,1],g:1,q:[2.6,.55,.95,1.33,3.02],w:[[2.32,.94,-.98,-2.36],.68,1.34]},               // 7.64 x 3.20 x 2.98
 tunguska:{b:[.91,1.02,1.09],t:[1,1.0,1],g:1.12,q:[3.0,.50,1.13,1.08,3.52],w:[[2.4,1.5,.6,-.3,-1.2,-2.1],.41,.78]},     // 7.93 x 3.24 x 4.02 radar up
 type99:{b:[.985,1.02,1.0],t:[1,1.06,1],g:1.08},        // hull 7.6, gun forward 11.0, width 3.70, roof 2.35
 zbd09:{b:[1.0,1.02,1.13],t:[1,1.0,1.06],g:1.05,q:[2.5,.60,.99,1.25,2.88],w:[[2.25,.95,-.85,-2.15],.62,1.25]}, // 8.0 x 3.0 x 2.1 (hull)
 pgz95:{b:[.985,1.03,1.04],t:[1,1.16,1.03],g:1},        // 6.71 x 3.20, 4.8 radar up
 viper:{b:[1.03,1.09,1.107],r:1.043},                   // fuselage 13.66, rotor 14.6, height 4.37
 apache:{b:[1.0,1.03,1.12],r:1.03,w:1},                 // fuselage 14.68, rotor 14.63, height 4.95
 ka50:{b:[1.0,.915,1.013],r:1.007},                     // fuselage 15.0, rotor 14.5, height 4.93
 mi28:{b:[.90,1.07,1.21],r:1.049,w:1},                  // fuselage 17.0, rotor 17.2
 z10:{b:[.96,1.02,1.12],r:1.0,w:1},                     // fuselage 14.15, rotor 13.0, height 3.85
 z19:{b:[1.0,.88,1.04],r:1.002},                        // 12.0, rotor 11.93, height 4.01
 f22:{b:[1.0,1.012,1.028]},                             // 18.92 x 13.56 x 5.08
 su57:{b:[.986,1.07,1.0]},                              // 20.1 x 14.1 x 4.6
 j20:{b:[.943,1.02,1.02]}};                             // 21.2 x 13.01 x 4.69
function fitB(b,s,w,q){if(!b)return;const p=b.p,n=b.n,[X,Y,Z]=s;if(q)for(let i=0;i<p.length;i+=3){const z=p[i+2];if(z>q[0]&&!(Math.abs(p[i])>q[2]&&p[i+1]<q[3]&&z<q[4])){p[i+2]=q[0]+(z-q[0])*q[1];const e=n[i+2]/q[1],l=Math.hypot(n[i],n[i+1],e)||1;n[i]/=l;n[i+1]/=l;n[i+2]=e/l}}let C=null,R=0,lim=0;
 if(w===1){const q=[];for(let i=0;i<p.length;i+=3)if(b.f[(i/3)*4+1]==-7&&p[i+1]<1.2)q.push(p[i+2]);q.sort((a,c)=>a-c);C=[];let a=q[0],l=q[0];for(const v of q){if(v-l>.35){C.push([a,l]);a=v}l=v}C.push([a,l]);C=C.filter(c=>c[1]-c[0]<1.4).map(c=>[(c[0]+c[1])/2,(c[1]-c[0])/2])}else if(w){C=w[0].map(z=>[z,w[1]]);lim=w[2]}
 for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2];let z2=z*Z;if(C)for(const[c,r]of C)if(Math.abs(z-c)<=r+.01&&y<(lim||r*2+.06)&&(w===1||Math.abs(x)>1.0)){z2=c*Z+(z-c)*Y;break}p[i]=x*X;p[i+1]=y*Y;p[i+2]=z2;const a=n[i]/X,d=n[i+1]/Y,e=n[i+2]/Z,l=Math.hypot(a,d,e)||1;n[i]=a/l;n[i+1]=d/l;n[i+2]=e/l}}
for(const k in FIT){const o=M[k],F=FIT[k],m=(p,s)=>p&&p.map((v,i)=>v*s[i]);M[k]=(f,P)=>{const u=o(f,P),t=F.t||F.b,G=u.tur?[t[0],t[1],F.g||t[2]]:[1,F.b[1],1];fitB(u.body,F.b,F.w,F.q);fitB(u.tur,t);fitB(u.gun,G);u.tp=m(u.tp,F.b);u.gp=m(u.gp,u.tur?t:F.b);u.muz=u.muz.map(q=>m(q,u.tur?G:F.b));if(u.burn)u.burn=u.burn.map(q=>m(q,F.b));
 u.spin.forEach(q=>{q.p=m(q.p,q.t?t:F.b);const s=q.t?1:q.a=='y'?F.r||1:F.b[1];fitB(q.b,q.a=='y'?[s,1,s]:[1,s,s])});return u}}
