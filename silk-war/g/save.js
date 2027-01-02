// ---------- Save and load: 3 slots and an autosave, kept in this browser. The map is always the same, so only the battle is stored ----------
const SAVE={v:1,key:s=>'silkwar-save-'+s,slots:['auto','1','2','3'],mode:'load',last:0,arm:null};
{const LV={easy:'Easy',normal:'Normal',hard:'Hard'},NOU=new Set(['id','bld','pl','k','D','m','sc','mhp0','x','z','rot','lo','bu','cht','chase','vis','hw','hl','hc','hr','pr']);
 // units, buildings and supply piles point at each other: store a number instead of the object
 const enc=v=>{if(v==null)return null;if(typeof v=='number')return Number.isFinite(v)?Math.round(v*1000)/1000:null;if(typeof v=='string'||typeof v=='boolean')return v;if(typeof v!='object')return undefined;if(Array.isArray(v))return v.map(q=>enc(q)??null);const p=G.piles.indexOf(v);if(p>=0)return{$p:p};if(v.id&&v.m)return v.dead?null:{$u:v.id};const o={};for(const k in v){const e=enc(v[k]);if(e!==undefined)o[k]=e}return o};
 const dec=(v,map)=>{if(v==null||typeof v!='object')return v;if(Array.isArray(v))return v.map(q=>dec(q,map));if(v.$u)return map.get(v.$u)||null;if(v.$p!=null)return G.piles[v.$p];const o={};for(const k in v)o[k]=dec(v[k],map);return o};
 const props=e=>{const o={};for(const k in e)if(!NOU.has(k)){const q=enc(e[k]);if(q!==undefined&&q!==null)o[k]=q}return o};
 const packBits=a=>{let s='';for(let i=0;i<a.length;i+=8){let b=0;for(let j=0;j<8;j++)if(a[i+j])b|=1<<j;s+=String.fromCharCode(b)}return btoa(s)},openBits=(t,a)=>{const s=atob(t);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i>>3)>>(i&7)&1};
 SAVE.pack=()=>({v:SAVE.v,at:Date.now(),t:G.t,id:G.id,lvl:(G.players.find(p=>p.ai)||{ai:{l:SET.lvl}}).ai.l,pl:G.players.map(p=>enc(p)),
  b:G.blds.map(b=>({id:b.id,pl:b.pl,k:b.k,x:b.x,z:b.z,r:b.rot,p:props(b)})),u:G.units.map(u=>({id:u.id,pl:u.pl,k:u.k,x:enc(u.x),z:enc(u.z),r:enc(u.rot),p:props(u)})),
  s:G.piles.map(p=>p.amt),f:packBits(G.fog.exp),c:[CAM.tx,CAM.tz,CAM.td,CAM.yaw].map(enc),g:Object.fromEntries(Object.entries(GROUPS).map(([k,L])=>[k,L.filter(u=>!u.dead).map(u=>u.id)]))});
 SAVE.read=s=>{try{const d=JSON.parse(localStorage.getItem(SAVE.key(s)));return d&&d.v==SAVE.v&&d.pl&&d.u&&d.b?d:null}catch(e){return null}};
 SAVE.write=s=>{if(!G.on||G.over||SCREEN!='game')return false;try{localStorage.setItem(SAVE.key(s),JSON.stringify(SAVE.pack()));return true}catch(e){return false}};
 SAVE.any=()=>SAVE.slots.some(s=>SAVE.read(s));
 // put a stored battle onto the freshly built map
 SAVE.unpack=d=>{const map=new Map();d.pl.forEach(p=>G.players.push({...p}));
  d.s.forEach((a,i)=>{const p=G.piles[i];if(p&&a!=p.amt){p.amt=a;pileLook(p)}});
  for(const q of d.b){if(!BLD[q.k])continue;const b=addBld(q.pl,q.k,q.x,q.z,q.r,!(q.p.prog<1));b.id=q.id;map.set(q.id,b)}
  for(const q of d.u){if(!defOf(G.players[q.pl].fac,q.k))continue;const u=addUnit(q.pl,q.k,q.x,q.z,q.r);u.id=q.id;map.set(q.id,u)}
  for(const q of[...d.b,...d.u]){const e=map.get(q.id);if(!e)continue;for(const k in q.p)e[k]=dec(q.p[k],map);if(e.bld)continue;if(e.o&&(e.o.t=='attack'||e.o.t=='build')&&!e.o.e){e.o=null;e.path=[]}if(e.k=='truck')e.m.tur.visible=!!e.load;if(e.cd.length!=e.D.w.length)e.cd=e.D.w.map(()=>0)}
  G.players.forEach((p,i)=>{for(const k in p)delete p[k];const q=d.pl[i];for(const k in q)p[k]=dec(q[k],map)});
  for(const b of G.blds)if(b.slots)b.slots=b.slots.map(s=>s||0);
  G.id=d.id;G.t=d.t;openBits(d.f,G.fog.exp);[CAM.tx,CAM.tz,CAM.td,CAM.yaw]=d.c;CAM.x=CAM.tx;CAM.z=CAM.tz;CAM.d=CAM.td;for(const k in d.g)GROUPS[k]=d.g[k].map(i=>map.get(i)).filter(Boolean);SAVE.last=d.t};
 SAVE.load=s=>{const d=SAVE.read(s);if(!d){SAVE.msg('This save could not be opened.');return}SAVE.hide();if(SCREEN=='game'){SAVE.skip=1;toMenu();SAVE.skip=0}startGame(d)};
 // ----- panel -----
 SAVE.msg=t=>{$('svm').textContent=t||''};
 SAVE.hide=()=>{$('saves').hidden=true;SAVE.arm=null;if(SCREEN=='game'&&!SAVE.keep)setPause(false)};
 SAVE.open=m=>{SAVE.mode=m;SAVE.arm=null;SAVE.msg('');if(SCREEN=='game'){SAVE.keep=PAUSE;PAUSE=true;$('pause').hidden=true}else SAVE.keep=false;SAVE.draw();$('saves').hidden=false};
 SAVE.close=()=>{const k=SAVE.keep;SAVE.hide();if(SCREEN=='game'&&k)setPause(true)};
 SAVE.draw=()=>{const sv=SAVE.mode=='save';$('svh').textContent=sv?'Save game':'Load game';$('svl').innerHTML=SAVE.slots.filter(s=>!sv||s!='auto').map(s=>{const d=SAVE.read(s),n=s=='auto'?'Autosave':'Slot '+s,A=SAVE.arm;let i='Empty';if(d){const w=new Date(d.at),foes=d.pl.slice(1).map(p=>FAC[p.fac].n).join(' and ');i=`${FAC[d.pl[0].fac].n} against ${foes}, ${LV[d.lvl]||''}<br>Battle time ${clock(d.t)}. Saved ${w.toLocaleDateString([],{day:'numeric',month:'short'})}, ${w.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}`}
   return `<li><div><b>${n}</b><p>${i}</p></div>${sv?`<button class="bt" data-a="save" data-s="${s}">${d?A=='save'+s?'Replace it?':'Replace':'Save here'}</button>`:d?`<button class="bt" data-a="load" data-s="${s}">Load</button>`:''}${d?`<button class="bt g" data-a="del" data-s="${s}" aria-label="Delete ${n}">${A=='del'+s?'Sure?':'Delete'}</button>`:''}</li>`}).join('')};
 SAVE.menu=()=>{$('ld').hidden=!SAVE.any()};
 $('svl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{a,s}=b.dataset;SND.start();SND.play('click');if(a=='load')return SAVE.load(s);if((a=='del'||SAVE.read(s))&&SAVE.arm!=a+s){SAVE.arm=a+s;SAVE.msg(a=='del'?'Press again to delete this save.':'Press again to replace this save.');SAVE.draw();return}SAVE.arm=null;
  if(a=='del'){try{localStorage.removeItem(SAVE.key(s))}catch(e){}SAVE.msg('Save deleted.')}else SAVE.msg(SAVE.write(s)?'Game saved.':'Could not save. This browser is blocking storage or it is full.');SAVE.draw();SAVE.menu()};
 $('svx').onclick=SAVE.close;$('ld').onclick=()=>{SND.start();SAVE.open('load')};$('sg').onclick=()=>SAVE.open('save');$('lg').onclick=()=>SAVE.open('load');$('sv').onclick=()=>SAVE.open('save');
 // Escape closes the panel before the game sees the key
 addEventListener('keydown',e=>{if(!$('saves').hidden){e.stopImmediatePropagation();if(e.key=='Escape')SAVE.close()}},true);
 // autosave every two minutes of battle, when leaving to the menu and when the page is hidden
 SAVE.tick=()=>{if(G.t<SAVE.last)SAVE.last=G.t;if(G.t-SAVE.last>120){SAVE.last=G.t;SAVE.write('auto')}};
 addEventListener('visibilitychange',()=>{if(document.hidden&&G.t>20)SAVE.write('auto')});
 SAVE.menu()}
