// ---------- Balance. Change numbers here ----------
// weapon: k kind, d damage, r range (m), cd reload (s), n shots per burst, bi time between shots, g hits ground, a hits air, mz muzzle numbers
const W={
 rifle:{k:'mg',d:7,r:30,cd:1.5,n:5,bi:.1,g:1,a:1,mz:[0]},
 coax:{k:'mg',d:6,r:30,cd:1.4,n:5,bi:.09,g:1,mz:[0]},
 tank:(d=78,cd=3.4)=>({k:'shell',d,r:46,cd,n:1,g:1,mz:[0]}),
 ac:(d=13,n=5,r=40,cd=2.1)=>({k:'cannon',d,r,cd,n,bi:.15,g:1,a:1,mz:[0]}),
 atgm:(d=95,r=52,cd=10,mz=[0],n=1)=>({k:'atgm',d,r,cd,n,bi:.45,g:1,mz}),
 aagun:(d=10,n=12,r=50,cd=1.6,mz=[0])=>({k:'cannon',d,r,cd,n,bi:.06,g:1,a:1,mz,aa:1}),
 sam:(d=70,r=66,cd=4,mz=[1],n=1)=>({k:'sam',d,r,cd,n,bi:.4,a:1,mz}),
 chain:(d=12,n=8,r=40,cd=2,mz=[0])=>({k:'cannon',d,r,cd,n,bi:.09,g:1,a:1,mz}),
 rocket:(d=26,n=6,r=42,cd=8,mz=[3,4])=>({k:'rocket',d,r,cd,n,bi:.13,g:1,mz}),
 bomb:(d=230)=>({k:'bomb',d,r:78,cd:.55,n:1,g:1,mz:[0,1]}),
 aam:(d=120)=>({k:'sam',d,r:100,cd:.9,n:1,a:1,mz:[0,1]})};
// damage multiplier: weapon kind against armour class
const VS={mg:{inf:1,light:.3,heavy:.06,air:.4,bld:.1},cannon:{inf:.8,light:.85,heavy:.24,air:1,bld:.32},shell:{inf:.45,light:1.15,heavy:1,air:0,bld:.75},atgm:{inf:.3,light:1.2,heavy:1.25,air:.5,bld:.8},rocket:{inf:1,light:.9,heavy:.55,air:0,bld:.85},sam:{inf:0,light:0,heavy:0,air:1,bld:0},bomb:{inf:1,light:1,heavy:.95,air:0,bld:1.25}};
const tank=(n,o)=>({n,cost:1100,t:13,hp:560,sp:10,turn:1.7,tt:1.5,r:2.7,cat:'heavy',track:1,vis:56,role:'Main battle tank',w:[W.tank(),W.coax],...o});
const ifv=(n,o)=>({n,cost:850,t:10,hp:330,sp:12,turn:2,tt:2.4,r:2.4,cat:'light',track:1,vis:58,role:'Infantry fighting vehicle',w:[W.ac(),W.atgm()],...o});
const aaV=(n,o)=>({n,cost:900,t:10,hp:270,sp:12.5,turn:2,tt:3.4,r:2.4,cat:'light',vis:70,role:'Anti-air vehicle',w:[W.aagun(),W.sam()],...o});
const heli=(n,o)=>({n,cost:1400,t:15,hp:290,sp:26,turn:2.2,r:4,cat:'air',fly:'heli',alt:15,vis:64,role:'Attack helicopter',w:[W.chain(),W.atgm(85,56,7,[1,2],2),W.rocket()],...o});
const jet=(n,o)=>({n,cost:1700,t:18,hp:270,sp:66,turn:1.35,r:5,cat:'air',fly:'jet',alt:34,vis:80,ammo:4,role:'Stealth fighter. Bombs ground targets, then returns to rearm',w:[W.bomb(),W.aam()],...o});
const inf=(n,g)=>({n,cost:200,t:4,hp:120,sp:7.5,turn:9,r:1.15,cat:'inf',vis:50,role:'Rifleman with '+g,sc:1.3,w:[W.rifle]});
const UD={
 abrams:tank('M1A2 Abrams',{hp:610,cost:1200,w:[W.tank(82,3.5),W.coax]}),
 bradley:ifv('M2 Bradley',{w:[W.ac(13,6),W.atgm(105,54,9)]}),
 lav25:ifv('LAV-25',{cost:650,t:8,hp:240,sp:16,track:0,w:[W.ac(13,6,40,1.8)],role:'Fast wheeled fighting vehicle'}),
 lavad:aaV('LAV-AD',{sp:15,w:[W.aagun(10,14),W.sam(65,64,3.6,[1],2)]}),
 viper:heli('AH-1Z Viper',{cost:1250,hp:250,sp:30,w:[W.chain(11,9),W.atgm(80,54,7,[1,2],2)],role:'Fast attack helicopter'}),
 apache:heli('AH-64 Apache',{cost:1550,hp:320,w:[W.chain(15,7),W.atgm(92,60,7,[1,2],2),W.rocket(26,6)]}),
 f22:jet('F-22 Raptor',{sp:70}),
 t90:tank('T-90',{w:[W.tank(80,3.6),W.coax,W.atgm(90,54,14)],hp:570}),
 bmp2:ifv('BMP-2',{cost:750,hp:290,w:[W.ac(14,6,42),W.atgm(95,54,11)]}),
 btr90:ifv('BTR-90',{cost:700,t:8,hp:270,sp:16,track:0,r:2.7,w:[W.ac(14,6,42,2),W.atgm(80,50,14)],role:'Fast wheeled fighting vehicle'}),
 tunguska:aaV('Tunguska',{track:1,cost:1000,hp:310,w:[W.aagun(11,14,50,1.6,[0,1]),W.sam(85,72,4.5,[2,3])]}),
 ka50:heli('Ka-50',{cost:1450,sp:28,w:[W.chain(16,6),W.atgm(105,62,7,[1,2],2),W.rocket(26,4)]}),
 mi28:heli('Mi-28',{cost:1600,hp:370,sp:25,w:[W.chain(16,7),W.atgm(92,58,7,[1,2],2),W.rocket(28,8)]}),
 su57:jet('Su-57',{w:[W.bomb(250),W.aam()]}),
 type99:tank('Type 99A',{w:[W.tank(84,3.6),W.coax],hp:590,cost:1150}),
 zbd09:ifv('ZBD-09',{cost:750,hp:290,sp:15,track:0,r:2.7,w:[W.ac(14,6,42),W.atgm(85,52,11)],role:'Wheeled fighting vehicle'}),
 pgz95:aaV('PGZ-95',{track:1,w:[W.aagun(9,16,50,1.5,[0,1]),W.sam(68,62,4,[2,3],2)]}),
 z10:heli('Z-10',{cost:1400,w:[W.chain(13,8),W.atgm(92,60,7,[1,2],2)],hp:280}),
 z19:heli('Z-19',{cost:1150,hp:220,sp:31,r:3.6,w:[W.rocket(24,8,44,5,[0,1]),W.atgm(78,56,8,[2,3])],role:'Light scout-attack helicopter'}),
 j20:jet('J-20',{sp:68,w:[W.bomb(240),W.aam(130)]}),
 tractor:{n:'Tractor',cost:900,t:10,hp:300,sp:9,turn:2,r:2.6,cat:'light',track:1,vis:44,role:'Builds and repairs',w:[]},
 truck:{n:'Supply truck',cost:500,t:7,hp:260,sp:13,turn:2.2,r:2.6,cat:'light',vis:40,role:'Collects supplies for money',w:[]}};
const BLD={
 hq:{n:'Command Center',cost:4000,t:45,hp:3600,w:36,d:36,vis:70,role:'Your base. Makes builders and supply trucks'},
 barracks:{n:'Barracks',cost:600,t:14,hp:1500,w:28,d:24,vis:50,role:'Trains countryball riflemen'},
 factory:{n:'War Factory',cost:2000,t:26,hp:2400,w:36,d:36,vis:50,need:'barracks',role:'Makes tanks and armoured vehicles'},
 helipad:{n:'Helicopter Platform',cost:1500,t:20,hp:1500,w:32,d:32,vis:56,need:'factory',role:'Makes attack helicopters'},
 airfield:{n:'Airfield',cost:2200,t:28,hp:2200,w:76,d:52,vis:60,need:'factory',role:'Makes fighters. Holds 4 jets'}};
const FAC={
 us:{n:'USA',full:'United States',sol:inf('US Rifleman','M416'),make:{hq:['tractor','truck'],barracks:['soldier'],factory:['abrams','bradley','lav25','lavad'],helipad:['viper','apache'],airfield:['f22']},ln:'Heaviest tank armour and the fastest jet',css:{a:'#2f63c4',b:'#8d969c',c:'#25d8d0',p:'#1b232b',q:'#2a343d'}},
 ru:{n:'Russia',full:'Russian Federation',sol:inf('Russian Rifleman','AK-74'),make:{hq:['tractor','truck'],barracks:['soldier'],factory:['t90','bmp2','btr90','tunguska'],helipad:['ka50','mi28'],airfield:['su57']},ln:'Missile-firing armour and the toughest gunships',css:{a:'#c21c22',b:'#e2e2df',c:'#ff5140',p:'#131416',q:'#222428'}},
 cn:{n:'China',full:"People's Republic of China",sol:inf('Chinese Rifleman','QBZ-191'),make:{hq:['tractor','truck'],barracks:['soldier'],factory:['type99','zbd09','pgz95'],helipad:['z10','z19'],airfield:['j20']},ln:'Hard-hitting tanks and cheap fast helicopters',css:{a:'#bb1d20',b:'#d3a550',c:'#ffc256',p:'#1b1716',q:'#2d2623'}}};
const defOf=(f,k)=>k=='soldier'?FAC[f].sol:k=='tractor'?FAC[f].eng:UD[k];
const allUnits=f=>Object.values(FAC[f].make).flat();

// vehicles are drawn a little larger than life so they read well from above
for(const k in UD){const D=UD[k];D.sc=D.fly=='jet'?1.15:D.fly?1.35:1.5;if(D.fly!='jet')D.r*=D.fly?1.35:1.5}for(const k of['lav25','lavad']){UD[k].sc=1.78;UD[k].r*=1.78/1.5}UD.mi28.sc=1.66;UD.mi28.r*=1.22;for(const f in FAC){FAC[f].sol.sc=1.5;FAC[f].sol.r=1.4}
// each country has its own builder
FAC.us.eng={...UD.tractor,n:'Tractor',track:0,sp:11};FAC.ru.eng={...UD.tractor,n:'Crane truck',track:0,sp:11};FAC.cn.eng={...UD.tractor,n:'Bulldozer'};
