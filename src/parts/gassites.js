/* ---------- ordinary gas stations, each a layout for gkStation (gaskit.js) ----------
 Lengths are in thousandths of a station's scale; 1000 stands for 70 m, so the chimneys are to scale with each other and with Marchwood's.
 North is up: x runs east, z south. The arrangements follow the site plans in the Environment Agency permits (schedule 7):
   Shoreham EPR/DP3433DM/V003, Great Yarmouth EPR/KP3531US/V008, Coryton EPR/EP3833LY/V003, Langage EPR/AP3633BL/V006,
   Seabank EPR/BV3006IN/V005, Didcot B EPR/YP3930LZ/V011, Saltend EPR/QP3539LE/V012, Little Barford EPR/AP3630LG/V006 (chimney height from a photograph).
 The last four are measured in design/gas-group-2/README.md.
 Which building is which is our reading of the plans at Shoreham and Coryton. Building heights, roofs, colours, neighbours, boats and
 other small things are illustrative, and distances are squeezed to fit. */

// a quay wall along x at z (or along z at x): concrete edge on sheet piles
function gkQuay(K,lv,a,b,at,side,alongZ){K.turn(0,0,0,()=>{const m=(a+b)/2,L=b-a,B=(u,y,v,w,h,d,c)=>alongZ?K.bar(v,y,u,d,h,w,c):K.bar(u,y,v,w,h,d,c);
 if(!lv){B(m,-24,at,L,54,12,0x8a8275);B(m,1,at-side*18,L,8,42,0xb3aea0)}if(lv===1)for(let x=a+20;x<b;x+=44)B(x,-22,at+side*8,10,50,5,0x5f5a50)})}
// a boat afloat: length, hull colour, wheelhouse place, and what it carries
function gkBoat(K,lv,x,z,ry,L,hull,load){const y=-24;K.turn(x,z,ry,()=>{
 if(!lv){K.add(K.skin([[y-6,0,0,L*.95,41,38],[y+34,0,0,L,45,42],[y+43,0,0,L,45,42]]),hull);K.block(-L*.76,y+41,0,L*.3,58,72,0xf0ede2,0,5,3);load.forEach((c,i)=>K.block(-L*.36+i*L*.34,y+41,0,L*.3,20,62,c,0,4,2))}
 if(lv===1){K.panes(-L*.76+L*.15+.6,y+84,0,58,12,5,1,'x',3,.8);K.tube(-L*.84,y+98,0,10,8,36,0x3d8dbb,10)}})}

gkStation('shoreham','Shoreham',{
 col:{pale:0xd9e0e2,mid:0xb7c3c8,trim:0xeef0ec,cream:0xdfe4e2,blue:0x3f8fb8,blueD:0x2b6488,blueL:0x7ab7d2},
 // the real station stands on a spit, with a dock kept full by locks behind it and the beach in front
 Y:.14,pad:34,fade:460,shore:[715,1190,0],
 edge:[[-1080,-895],[1080,-895],[1080,730],[-1080,730]],yard:[[-790,-620],[790,-620],[800,270],[-700,270],[-790,150]],water:[[-1130,1130,-1170,-895]],box:[-1290,1290,-1340,1400],
 roads:[[52,[-1250,600],[1250,600]],[38,[-700,230],[-700,-530],[700,-530],[700,-40],[404,-40],[250,-40],[250,230],[-560,230],[-700,230]],[38,[404,-40],[404,600]],[34,[700,-530],[760,-760],[-900,-760]]],
 paint(c,b){const R=siteRnd;b.soft('rgba(222,198,146,1)',26,()=>c.fillRect(-1300,700,2600,800));for(let i=0;i<1800;i++){c.fillStyle=['rgba(242,226,186,.5)','rgba(150,124,86,.35)'][i%2];c.fillRect(-1200+2400*R(i),700+560*R(i+.5),7,5)}b.rect('#aaa596',0,-840,2150,100)},
 stacks:[[-600,-190,1430,46]],trees:[[-1000,60],[-960,130],[-1010,220],[560,130],[640,170],[600,220],[900,-700]],
 solids:[[-200,-190,470,250,300],[-555,-190,250,250,520],[540,-330,260,190,110,0xb7c3c8],[90,110,220,120,78],[-250,-40,330,60,96],[-336,150,84,84,92],[519,430,168,168,34],[290,430,168,168,34],[70,430,168,168,34],[-150,430,168,168,34]],
 lamps:[[-660,140,2],[-660,-340,2],[-100,-490,1],[300,-490,1],[200,40,0],[-600,550,1],[700,550,1],[0,550,1],[700,-140,0]],
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a);
  K.turn(-555,-190,Math.PI/2,()=>gkBoiler(K,lv,{w:250,d:250,h:520,H:1430,r:46,seed:4}));K.turn(-200,-190,0,()=>gkHall(K,lv,{w:470,d:250,h:300,rows:[[232,1,-215,215,14],[232,-1,-215,215,14]],seed:2}));K.turn(-290,-130,0,()=>gkIntake(K,lv,{w:180,d:150,y:302,h:140,n:3}));
  K.turn(110,-190,-Math.PI/2,()=>gkTrafo(K,lv,{w:100}));for(const z of[80,185])K.turn(-336,z,0,()=>gkTank(K,lv,{r:42,h:92}));
  L(-250,-40,330,62,98,C.mid,C.roof,0);L(540,-330,260,190,110,C.mid,C.blueD,2);gkOffice(K,lv,90,110,220,120,2,C.cream);L(-500,100,150,90,70);L(330,-340,90,110,64,C.cream);
  // next door: a treatment works, a timber yard, warehouses
  L(-430,410,240,100,80,C.brick);L(-900,390,200,150,90,0xb9b3a2);L(945,150,220,300,110,0xb9b3a2,0x8f9ba0,3);L(930,-330,240,240,90,0xc7c0ae,C.steel,3);
  for(const x of[519,290,70,-150]){if(!lv){K.tube(x,0,430,84,84,34,C.conc,30,0,true);K.add(new THREE.CircleGeometry(78,30).rotateX(-Math.PI/2).translate(x,28,430),0x5f7f78);K.ring(x,34,430,81,3,C.trim,30)}if(lv===1)K.bar(x,40,430,168,5,9,C.galv,0,.5+x)}
  if(!lv)for(let i=0;i<12;i++)K.block(-1010+(i%4)*62,0,-420+(i/4|0)*90,54,26+20*siteRnd(i),60,[0xb98a55,0xc99b63,0xa67a48][i%3],0,2,2);
  // the dock: sea water comes in through the pump house
  gkQuay(K,lv,-1100,1100,-899,-1);gkQuay(K,lv,-1140,1140,-1174,1);L(-250,-830,170,70,72,C.brick,C.cream,1);gkBoat(K,lv,-640,-985,0,230,0x2f4a5f,[0xb8613f,0xb8613f,0xb8613f]);gkBoat(K,lv,720,-985,Math.PI,150,0x3f6d91,[0xd9ab3a]);
  if(lv===1)for(const q of[-1,1])K.pipe([[-250+q*16,16,-790],[-250+q*16,16,-600],[60,16,-600+q*16],[60,16,-316]],11,0x7899a2,20);
  // beach: timber groynes
  if(!lv)for(let x=-840;x<860;x+=280)for(let j=0;j<8;j++){const z=800+j*44,y=K.land(x,z);if(y>K.sea-20)K.bar(x,y+9,z,9,40,42,0x6d5a42)}
  if(!lv)for(let i=0;i<34;i++)K.bush(-1060+2120*siteRnd(i),672+26*siteRnd(i+.4),7+6*siteRnd(i+.6),i,[0x8b9a5a,0x9aa468,0x7d8f52]);
  gkCars(K,lv,90,230,8);gkCars(K,lv,560,-65,7);gkWood(K,lv,600,150,130,60,9,40,.7);gkWood(K,lv,-960,140,90,100,9,90,.7)}});

gkStation('yarmouth','Great Yarmouth',{
 col:{pale:0xe4dfcd,mid:0xc9c3ae,trim:0xf2eee0,cream:0xe8e1cc,blue:0x4c7f9e,blueD:0x31556f,blueL:0x86abc0},
 // between the River Yare and the beach
 Y:.14,pad:34,fade:460,shore:[1040,1420,1],
 edge:[[-1090,-900],[1060,-900],[1060,930],[-1090,930]],yard:[[-960,250],[-500,140],[520,120],[560,-490],[900,-500],[930,730],[-800,730],[-930,560]],water:[[-1360,-1090,-1600,1600]],box:[-1500,1620,-1240,1240],lawn:[[40,-170,960,520]],
 roads:[[50,[985,-1000],[985,1000]],[44,[-1020,-1000],[-1020,1000]],[46,[-1020,800],[985,800]],[36,[-1020,-330],[-800,-330],[-720,-250],[-600,130],[-420,160],[770,160],[800,190],[800,660],[720,680],[-300,680],[-420,520],[-470,160]],[36,[770,160],[800,-60],[800,-470]]],
 paint(c,b){const R=siteRnd;b.soft('rgba(232,208,152,1)',26,()=>c.fillRect(1040,-1200,620,2400));for(let i=0;i<1400;i++){c.fillStyle=['rgba(250,236,196,.5)','rgba(176,148,100,.35)'][i%2];c.fillRect(1045+430*R(i),-1050+2100*R(i+.5),7,5)}b.rect('#aaa596',-1070,0,60,1830)},
 stacks:[[422,427,1000,44]],trees:[[-960,-500],[-720,-510],[-480,-420],[-200,-380],[100,-380],[380,-380],[-600,-200]],
 solids:[[15,427,550,228,270],[395,427,210,228,440],[633,-340,130,190,78],[633,-90,140,280,96,0xc9c3ae],[-756,413,190,115,100,0xc9c3ae],[318,268,170,90,130],[-30,570,440,58,86],[350,585,250,86,110],[588,590,92,92,96]],
 lamps:[[-250,205,3],[80,205,3],[840,60,0],[840,480,0],[-60,640,3],[250,640,3],[-650,30,2],[945,-500,2],[945,300,2]],
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a);
  K.turn(395,427,-Math.PI/2,()=>gkBoiler(K,lv,{w:228,d:210,h:440,H:1000,r:44,s:-1,seed:7}));K.turn(15,427,0,()=>gkHall(K,lv,{w:550,d:228,h:270,rows:[[206,1,-250,250,16],[206,-1,-250,250,16]],seed:3}));K.turn(120,395,Math.PI,()=>gkIntake(K,lv,{w:170,d:150,y:272,h:130,n:3}));
  K.turn(-345,430,-Math.PI/2,()=>gkTrafo(K,lv,{w:92}));K.turn(-126,255,0,()=>gkTank(K,lv,{r:38,h:92}));K.turn(588,590,0,()=>gkTank(K,lv,{r:46,h:96}));
  L(318,268,170,90,130,C.mid,C.roof,1,-1);L(-30,570,440,58,90,C.mid,C.blueD,0);L(350,585,250,86,110,C.pale,C.blueD,2);gkOffice(K,lv,633,-340,130,190,2,C.cream);L(633,-90,140,280,96,C.mid,C.blueD,1);
  L(-756,413,190,115,100,C.mid,C.blueD,1);L(-478,625,80,60,70,C.brick,C.cream,1);L(-590,560,86,66,56,C.cream);L(700,600,70,60,60,C.cream,C.roof,1);
  // open basin for storm water, and the well the cooling water leaves by
  if(!lv){K.bar(661,5,355,150,10,262,C.conc);K.bar(661,11,355,128,2,240,0x3f7f96);K.tube(889,0,-238,36,36,26,C.conc,22);K.block(-889,0,-400,90,42,60,C.cream,0,4,3)}if(lv===2)K.rail([[588,10,226],[734,10,226],[734,10,484],[588,10,484],[588,10,226]],16,C.yellow,44);
  if(lv===1)for(const q of[-1,1])K.pipe([[-1085,14,640+q*15],[-560,14,640+q*15],[-480,14,640+q*15]],10,0x7899a2,16);
  // both banks of the river, the bridge upstream, a supply boat for the gas platforms and wind farms
  gkQuay(K,lv,-900,930,-1094,-1,1);gkQuay(K,lv,-1250,1250,-1364,1,1);gkBoat(K,lv,-1210,-180,Math.PI/2,190,0xc5542f,[0x3d8dbb,0xd9ab3a,0xe2e0d4]);gkBoat(K,lv,-1255,480,-Math.PI/2,110,0x2f6d62,[0xe2e0d4]);if(!lv){K.bar(-1225,14,-1130,300,14,70,C.conc);for(const q of[-1,1])K.bar(-1225,26,-1130+q*33,300,12,4,C.trim)}
  // neighbours, beach huts
  L(-880,-640,120,170,90,0xb9b3a2,0x8f9ba0,1);L(-300,-690,520,170,110,0xc7c0ae,0x8f9ba0,4);L(300,-700,260,150,80,0xb9b3a2,C.steel,2);if(!lv)for(let i=0;i<16;i++)K.block(1045,K.land(1045,-620+i*80),-620+i*80,30,28,34,[0xe9503f,0x3d8dbb,0xffcf3a,0xf2f0e8][i%4],0,2,2);
  gkCars(K,lv,500,-330,6);gkCars(K,lv,880,-430,3,2);gkRow(K,lv,[[-960,-500],[-560,-520],[-480,-400],[480,-380]],1.4,40,300,.7);gkWood(K,lv,-250,-130,420,170,9,500,.55)}});

// Coryton's buildings stand at an angle to the map, all the same way
const CORA=-.62;
gkStation('coryton','Coryton',{
 col:{pale:0xd5d8d2,mid:0xb4bab4,trim:0xebece4,cream:0xdcddd2,blue:0x4f9a86,blueD:0x2f6b5e,blueL:0x8bc2b2,hood:0x5fae99},
 Y:.44,box:[-1250,1250,-1130,1000],
 edge:[[-133,-646],[184,-338],[400,-236],[646,-185],[785,-190],[840,287],[918,307],[933,574],[389,584],[-348,662],[-471,650],[-820,563],[-918,225],[-748,164],[-564,-164]],
 roads:[[42,[-300,-960],[100,-620],[330,-420],[640,-340],[1150,-330]],[36,[1040,-330],[1010,60],[1040,680],[-300,760],[-900,700],[-1010,420]],[34,[690,-330],[650,-170],[640,-71]],[34,[706,-25],[-141,-611],[-486,-145],[-307,-11],[-610,424],[-329,625],[-33,210]]],
 paint(c,b){b.soft('rgba(150,148,100,.7)',60,()=>{c.fillRect(-1150,-960,330,1800);c.fillRect(-1150,760,2300,150)});b.line([[-1010,-1000],[-1070,-300],[-1090,240],[-1130,900]],200);b.stroke('#8b8a5a',44);b.line([[-1010,-1000],[-1070,-300],[-1090,240],[-1130,900]],200);b.stroke('#3f7f96',26)},
 stacks:[[590,74,786,38],[483,224,786,38]],trees:[[-120,-760],[210,-440],[-860,640],[-460,720],[390,650],[900,640],[-960,140]],
 solids:[[-321,312,280,460,300,0,CORA],[493,118,250,350,400,0,CORA],[285,-30,230,400,190,0,CORA],[262,390,200,260,240,0,CORA],[-61,461,108,108,110],[779,470,116,116,110],[865,365,80,80,92],[698,270,170,200,120,0xb4bab4,CORA]],
 lamps:[[690,-200,1],[100,-160,3],[-200,40,1],[-590,420,2],[-150,560,-1],[200,560,-1],[300,240,1],[1000,200,0]],
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a);
  K.turn(0,0,CORA,()=>{for(const s of[-1,1]){K.turn(470,-190+s*92,-Math.PI/2,()=>gkBoiler(K,lv,{w:158,d:250,h:400,H:786,r:38,s,seed:s*9+20}));K.turn(230,-190+s*96,0,()=>gkIntake(K,lv,{w:150,d:150,y:192,h:130,n:3}));K.turn(38,-190+s*110,-Math.PI/2,()=>gkTrafo(K,lv,{w:84}))}
   K.turn(215,-190,Math.PI/2,()=>gkHall(K,lv,{w:400,d:230,h:190,rows:[[150,-1,-180,180,14]],seed:3}));K.turn(440,165,Math.PI/2,()=>gkHall(K,lv,{w:260,d:200,h:240,rows:[[186,1,-110,110,8],[186,-1,-110,110,8]],seed:6}));K.turn(275,120,-Math.PI/2,()=>gkTrafo(K,lv,{w:84}));
   K.turn(-80,440,0,()=>gkCooler(K,lv,{w:280,d:460,h:210,nx:4,nz:6}));
   // the great pipe that takes spent steam from the turbine to the cooler
   if(!lv)K.pipe([[345,120,190],[225,120,190],[225,120,330],[225,250,330],[40,250,330]],30,C.metal,60,12);
   gkYard(K,lv,-251,-100,400,470,4,3);L(-440,330,90,210,70,C.cream);L(725,-185,170,200,120,C.mid,C.blueD,2);gkOffice(K,lv,670,-345,120,80,2,C.cream);L(115,70,80,110,60,C.cream,C.blueD,1);if(lv===1)K.pipe([[60,34,90],[60,34,-20],[330,34,-20],[330,34,60]],8,C.yellow,18)});
  for(const[x,z,r,h]of[[-61,461,54,110],[36,500,28,70],[779,470,58,110],[865,365,40,92]])K.turn(x,z,0,()=>gkTank(K,lv,{r,h}));
  // balancing pond with reeds
  if(!lv){const P=[[553,425],[440,545],[700,545]];K.add(new THREE.ShapeGeometry(new THREE.Shape(P.map(([a,b])=>new THREE.Vector2(a,-b)))).rotateX(-Math.PI/2).translate(0,6,0),0x3f7f96);for(let i=0;i<24;i++){const a=P[i%3],b=P[(i+1)%3],t=siteRnd(i);K.bush(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,8,i,[0x8b9a4a,0x7d9246])}
   for(let i=0;i<60;i++)K.bush(-1140+260*siteRnd(i),-850+1600*siteRnd(i+.4),6+6*siteRnd(i+.7),i,[0x9a9a58,0x8b9a4a,0xa8a066])}
  // over the road, tanks left from the oil refinery
  for(const[x,z,r]of[[-800,-560,95],[-560,-720,85]])K.turn(x,z,0,()=>gkTank(K,lv,{r,h:86,col:0xd8d2c2}));L(560,-620,320,170,100,0xc7c0ae,0x8f9ba0,4);L(930,-560,220,200,90,0xb9b3a2,C.steel,3);gkCars(K,lv,960,-60,3,6,46);
  gkRow(K,lv,[[-120,-700],[210,-400],[400,-300]],1.7,30,700,.65);gkRow(K,lv,[[-860,620],[-460,700],[-320,705],[390,640],[900,625]],2,40,800,.7);gkRow(K,lv,[[-960,220],[-790,140],[-610,-170],[-200,-640]],1.7,40,900,.65)}});

gkStation('langage','Langage',{
 col:{pale:0xcfd6c8,mid:0xa9b5a2,trim:0xe6e8dc,cream:0xdadccb,blue:0x5d8f6a,blueD:0x3f6a4c,blueL:0x95ba9a,roof:0x9fb08c,hood:0x74a680},
 // it sits low behind a planted bank
 Y:.73,box:[-1250,1290,-1180,1100],fine:66,rise:(x,z,i,d)=>84*(z>400?.45:1)*gkEase(clamp(1-(i?d-20:d)/(i?110:190),0,1)),
 edge:[[-891,-418],[230,-869],[337,-864],[513,-540],[1012,405],[1012,837],[-634,823],[-756,189]],yard:[[-700,-370],[230,-730],[400,-470],[850,420],[860,700],[-500,700],[-610,170]],
 roads:[[36,[-650,-270],[-560,120],[-545,690],[-520,738],[-150,738],[-115,660],[-115,60],[-40,-60],[-40,-170],[330,-190],[480,-60],[640,100],[710,125]],[36,[330,-190],[440,-330],[640,-440],[900,-600],[1150,-680]],[34,[380,-400],[250,-690],[120,-560],[330,-330]]],
 stacks:[[800,405,930,74,2]],trees:[[-900,-300],[-820,60],[-640,-560],[-300,-720],[620,-420],[800,-60],[-700,600]],
 solids:[[-337,-256,370,450,280,0,.35],[125,432,190,510,240],[330,405,190,540,290],[565,283,270,176,380],[565,527,270,176,380],[150,-300,210,90,80],[-20,-560,190,100,78],[730,405,110,250,150,0xa9b5a2]],
 lamps:[[-150,200,2],[-150,500,2],[700,120,1],[500,650,-1],[-90,700,-1],[60,-240,1],[430,-240,0],[-470,500,2],[250,-460,1]],
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a);
  K.turn(125,432,Math.PI/2,()=>gkHall(K,lv,{w:510,d:190,h:240,rows:[[180,-1,-230,230,16]],seed:3}));K.turn(330,405,Math.PI/2,()=>gkHall(K,lv,{w:540,d:190,h:290,rows:[[236,1,-90,90,6]],seed:5}));for(const z of[283,527])K.turn(325,z,Math.PI/2,()=>gkIntake(K,lv,{w:160,d:140,y:292,h:96,n:2}));
  for(const x of[50,216])K.turn(x,-54,0,()=>gkTank(K,lv,{r:50,h:96,col:0xdfe2d4}));for(const z of[260,430,600])K.turn(-20,z,-Math.PI/2,()=>gkTrafo(K,lv,{w:84}));
  // two boiler houses with rounded roofs, joined to the one chimney
  for(const s of[-1,1])K.turn(565,405+s*122,Math.PI/2,()=>{if(!lv){K.wall(0,0,176,270,16,0,[[28,C.foot],[110,C.mid],[330,C.pale]]);K.barrel(0,330,-140,140,90,56,6,C.blueD,C.pale)}
   if(lv===1){for(const y of[60,72,84,96])K.bar(-s*89,y,30,3,3.4,130,C.steel);for(const q of[-1,1])K.panes(0,250,q*136,110,24,5,1,'z',s*7+30,q*.75);K.bar(50,40,136,44,72,4,C.trim);for(let j=0;j<5;j++)K.bar(50,12+j*12.6,139,38,11,2,0xced1ca);K.wash(0,60,142,150,190)}});
  if(!lv)K.block(730,0,405,110,150,250,C.mid,1,26,5);K.turn(800,405,0,()=>gkTwin(K,lv,74,930));if(lv===1)K.wash(800,40,483,150,320);
  K.turn(-337,-256,.35,()=>gkCooler(K,lv,{w:370,d:450,h:190,nx:5,nz:6}));if(!lv)K.pipe([[125,110,170],[125,110,40],[-60,110,-110],[-60,230,-110],[-170,230,-160]],32,C.metal,60,12);
  gkYard(K,lv,-330,415,320,560,3,4);gkOffice(K,lv,-20,-560,190,100,2,C.cream);gkCars(K,lv,230,-600,7,2);L(150,-300,210,90,80,C.cream,C.roof,1);L(400,715,170,56,60,C.mid,C.blueD,1);if(lv===1)K.pipe([[400,30,130],[470,30,130],[470,30,60],[380,30,60]],8,C.yellow,16);
  const E=this.edge;gkRow(K,lv,[E[7],E[0],E[1],E[2],E[3],E[4]],3.6,90,1000,.9);gkRow(K,lv,[E[4],E[5],E[6],E[7]],2.4,60,1400,.65);
  // sheep on the hill outside
  if(!lv)for(let i=0;i<12;i++){const x=i%2?-1130+130*siteRnd(i):1050+80*siteRnd(i),z=i%2?-560+700*siteRnd(i+.3):-260+450*siteRnd(i+.3),y=K.land(x,z);K.add(new THREE.IcosahedronGeometry(9,0).scale(1.5,1,1).translate(x,y+10,z),0xf0ede2);K.bar(x+13,y+13,z,7,7,6,0x3a3a38)}}});

const gkBands=(a,b,c,t)=>h=>[[t||h*.1,a],[h*.55,b],[h-3,c]];

// Seabank: the plan is turned about 28 degrees so that its rows run straight across the plot
const SEAB=gkBands(0x7f8b90,0xd3d7d7,0xe0e3e2),SEAS=0x4f8f9c;
gkStation('seabank','Seabank',{
 col:{pale:0xdde0df,mid:0xc4cacb,trim:0xb9c3c5,cream:0xe2e2da,blue:0x5b9aa8,blueD:0x3b7482,blueL:0x9cc3ca,roof:0xaeb8ba},
 Y:.5,box:[-1290,1290,-1180,1140],
 edge:[[-960,-900],[-520,-900],[1010,-560],[1010,900],[430,900],[-960,760]],
 roads:[[44,[-1290,-300],[640,-300],[640,820]],[40,[-860,-300],[-860,-820],[-560,-840],[600,-690],[640,-620],[640,-300]],[40,[-860,-300],[-860,690],[640,820]],[34,[-860,-20],[-190,-20],[-190,330],[-190,480],[-860,480]]],
 stacks:[[-13,112,929,48],[-13,-82,929,48],[-25,-560,929,48]],trees:[[-930,-840],[-930,-560],[-930,60],[-930,620],[900,-540],[930,840],[200,840]],
 solids:[[110,112,300,160,430],[110,-82,300,160,430],[100,-560,300,160,430],[355,60,190,560,270],[350,-560,200,210,270],[-500,-420,580,110,125],[-520,114,580,110,125],[-330,600,580,110,125],[-420,-190,300,80,90],[-60,-203,160,62,80],[-20,340,150,90,90],[520,-440,90,150,80]],
 lamps:[[-700,-270,1],[-300,-270,1],[-60,-270,1],[600,60,0],[600,480,0],[-820,300,2],[-230,250,0],[300,-330,-1],[-500,510,1]],
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a);
  for(const[x,z,s]of[[110,112,1],[110,-82,2],[100,-560,3]])K.turn(x,z,Math.PI/2,()=>gkHouse(K,lv,{w:160,d:300,h:420,T:505,H:929,r:48,cz:-123+(s>2?-2:0),bands:SEAB,top:'front',kind:'bright',strip:SEAS,seed:s}));
  // turbine halls with curved roofs
  const hall=(x,z,w,d,h)=>K.turn(x,z,0,()=>{if(!lv){K.wall(0,0,w,d,6,0,SEAB(h-30));K.barrel(0,h-34,-d/2-4,d/2+4,w/2,38,7,C.trim,0xd3d7d7)}if(lv===1){for(let j=0;j<8;j++)for(const s of[-1,1])K.bar(s*(w/2+1),h*.45,((j+.5)/8-.5)*d,3,h*.72,6,SEAS);for(let j=0;j<4;j++)K.tube(0,h+4,((j+.5)/4-.5)*d,9,9,12,C.steel,10)}});
  hall(355,60,190,560,270);hall(350,-560,200,210,270);if(!lv)K.block(210,0,15,110,300,40,0x8fa9af,1,4,3);
  for(const[x,z]of[[-500,-420],[-520,114],[-330,600]])K.turn(x,z,0,()=>gkFans(K,lv,{L:580,d:110,n:8,body:0x68706c,frame:0xc9c3ae,fan:0xb3ac94}));
  for(const z of[-130,60,250])K.turn(520,z,Math.PI/2,()=>gkTrafo(K,lv,{w:84}));gkYard(K,lv,830,120,220,560,2,4);
  L(-420,-190,300,80,90,C.pale,C.roof,2,-1);L(-60,-203,160,62,80,C.mid,C.blueD,1,-1);L(-20,340,150,90,90,C.mid,C.roof,1);gkOffice(K,lv,520,-440,90,150,2,C.cream);
  // the big covered water tank, and two small ones
  K.turn(-600,-690,0,()=>{gkTank(K,lv,{r:92,h:64,col:0xd5dad6});if(!lv)K.add(new THREE.SphereGeometry(118,24,5,0,6.283,0,.9).translate(0,-10,0),C.trim)});for(const[x,z]of[[-110,-85],[-110,10]])K.turn(x-20,z+25,0,()=>gkTank(K,lv,{r:30,h:80}));
  if(!lv){K.bar(-330,5,-660,80,10,150,C.conc);K.bar(-330,11,-660,64,2,134,0x3f7f96)}
  gkCars(K,lv,-200,-600,5,2);gkCars(K,lv,-95,420,5);if(lv===1)K.pipe([[-210,26,114],[-110,26,170],[180,26,215],[250,26,215]],9,C.blueL,20);
  gkRow(K,lv,[[-930,-300],[-930,700],[-200,830],[420,870]],1.7,50,2100,.7);gkRow(K,lv,[[-880,-880],[-520,-870],[980,-530]],1.3,40,2400,.65);gkWood(K,lv,300,560,120,110,8,2600,.6)}});

// Didcot B: the main block and the two cooling rows really do stand at different angles
const DIDA=-.245,DIDR=.47,DIDB=gkBands(0x8b7f66,0xdcc48c,0xe6d09a),dAt=(u,v)=>[130+u*Math.cos(DIDA)+v*Math.sin(DIDA),-190-u*Math.sin(DIDA)+v*Math.cos(DIDA)].map(Math.round);
gkStation('didcot','Didcot B',{
 col:{pale:0xe3cd97,mid:0xd2b97f,trim:0xefdcae,cream:0xeadbb4,roof:0xd9c493,blue:0x5b7fa8,blueD:0x3c5f8c,blueL:0x8fadc9,foot:0x8b7f66,hood:0xe0c78c},
 Y:.5,box:[-1290,1290,-1180,1140],
 edge:[[-560,-900],[1090,-900],[1090,150],[640,420],[420,880],[-560,900],[-1080,420],[-1080,120],[-640,-120]],lawn:[[-250,330,260,130]],
 roads:[[42,[1290,20],[700,40],[300,150],[-120,-60],[-560,-160],[-490,-820]],[38,[700,40],[790,-160],[822,-560],[822,-850]],[32,[-120,-60],[-180,130],[-700,400],[-960,540]],[32,[300,150],[420,350],[300,480],[-300,790]]],
 stacks:[[...dAt(-380,0),1214,104,2],[...dAt(380,0),1214,104,2]],trees:[[-980,180],[-600,-60],[-600,860],[200,860],[1000,100],[560,430],[-520,-860]],
 solids:[[...dAt(-380,-250),270,250,390,0,DIDA],[...dAt(390,-250),320,250,390,0,DIDA],[...dAt(0,-465),1080,140,270,0,DIDA],[...dAt(0,-90),170,110,110,0,DIDA],[-620,190,800,125,125,0x5d6b60,DIDR],[-60,530,800,125,125,0x5d6b60,DIDR],[960,-330,52,52,1443,0xb1a896],[960,-150,170,170,130],[970,-790,200,76,90,0xa77f52],[970,-690,200,76,90],[970,-590,200,76,90]],
 lamps:[[-150,-130,2],[250,60,1],[620,-20,1],[-400,-170,1],[740,-400,0],[-560,-400,2],[620,-560,2],[-420,330,1],[180,590,1]],
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a);
  K.turn(130,-190,DIDA,()=>{
   for(const s of[-1,1]){K.turn(s*380,0,0,()=>gkShaft(K,lv,104,1214));const w=s<0?270:320,x=s<0?-380:390;
    // boiler blocks: two curved roofs side by side
    K.turn(x,-250,0,()=>{if(!lv){K.wall(0,0,w,250,6,0,DIDB(360));for(const q of[-1,1])K.barrel(q*w/4,354,-126,126,w/4-3,34,6,C.trim,C.pale);K.block(0,350,40,w*.3,46,90,C.mid,0,4,3)}
     if(lv===1){for(const q of[-1,1]){K.bar(q*(w/2+.6),190,0,3,4,230,C.mid);K.bar(q*w*.26,60,126,52,96,4,C.blueD);for(let j=0;j<3;j++)K.tube(q*w*.25,392,-80+j*60,7,7,24,C.steel,8);K.panes(0,250,q*125.8,w*.7,22,8,1,'z',s*7+30,q*.7)}K.wash(0,40,131,w*.9,200)}});
    if(!lv)K.block(s*380,150,-100,120,110,60,C.low,0,8,4)}
   K.turn(0,-465,0,()=>{gkHall(K,lv,{w:1080,d:140,h:236,rows:[[196,-1,-500,500,30]],seed:4});if(!lv)for(const q of[-1,0,1])K.turn(q*330,0,Math.PI/2,()=>K.barrel(0,238,-120,120,62,32,6,C.trim,C.pale))});
   for(const x of[-450,-270,-90,90,270,450])K.turn(x,-590,0,()=>gkTrafo(K,lv,{w:76}));
   L(0,-90,170,110,110,C.mid,C.roof,2);for(const[x,z]of[[-120,-230],[-40,-250],[60,-240]])K.turn(x,z,0,()=>gkTank(K,lv,{r:30,h:90}));if(lv===1)K.pipe([[-240,120,-300],[-120,120,-300],[-120,120,-340],[220,120,-340]],11,C.metal,26)});
  for(const[x,z]of[[-620,190],[-60,530]])K.turn(x,z,DIDR,()=>gkFans(K,lv,{L:800,d:125,n:12,body:0x3f4c44,frame:0xd8d6c8,fan:0x5d6b60}));
  // the older jet-engine sets: one thin chimney with a blue top
  K.turn(960,-330,0,()=>{if(!lv){K.tube(0,0,0,40,28,1380,0xb1a896,20,0,true);K.tube(0,1330,0,30,29,113,0x4a86ad,20,0,true);K.add(new THREE.CircleGeometry(27,18).rotateX(-Math.PI/2).translate(0,1436,0),0x171b1e)}if(lv===2)for(let j=0;j<50;j++)K.bar(38,20+j*27,0,3,2,10,C.steel)});
  L(960,-150,170,170,130,0x8f9a98,C.steel,2);for(const[z,c]of[[-790,0xa77f52],[-690,C.pale],[-590,C.pale]])L(970,z,200,76,90,c,c,0);
  gkOffice(K,lv,520,250,150,80,2,C.cream);gkCars(K,lv,600,130,7);
  gkRow(K,lv,[[-1050,140],[-660,-90],[-590,-860]],1.8,60,3100,.7);gkRow(K,lv,[[-1040,450],[-560,860],[380,850],[620,440],[1040,170]],1.9,60,3400,.7);gkWood(K,lv,-790,500,130,60,7,3700,.6)}});

// Saltend: three blue boiler houses against one long hall, beside Hedon Haven where it meets the Humber.
// The map's coast cuts across the north-east, so the wall, fence and road step in there
const SALB=gkBands(0x2f5f86,0x6fa9d6,0x7db4de),SALR=-1.344;
gkStation('saltend','Saltend',{
 col:{pale:0x7db4de,mid:0x6fa9d6,trim:0x9cc6e4,cream:0xdfe3e0,roof:0xc9cdc6,foot:0x2f5f86,blue:0x4f8fc0,blueD:0x2f5f86,blueL:0x9cc6e4},
 Y:.3,pad:26,box:[-1290,1420,-1180,1180],shore:[790,1240,1,z=>244*clamp((-90-z)/200,0,1)],water:[[-905,-715,-1500,1010]],
 edge:[[-640,-960],[546,-960],[546,-290],[790,-90],[790,890],[-270,900],[-620,-260]],
 roads:[[40,[-520,-905],[-520,-200],[-470,20],[-280,840],[735,820],[735,0],[600,-140],[476,-140],[476,-905],[-520,-905]],[32,[476,-140],[-500,-140]]],
 paint(c,b){const R=siteRnd;b.soft('rgba(150,140,112,1)',40,()=>c.fillRect(-735,-1180,90,2360));for(let i=0;i<500;i++){c.fillStyle=['rgba(196,186,150,.5)','rgba(110,100,78,.35)'][i%2];c.fillRect(-715+70*R(i),-1150+2300*R(i+.5),9,5)}b.soft('rgba(168,152,118,1)',26,()=>{c.beginPath();for(const p of[[546,-1200],[546,-290],[790,-90],[790,1200],[1490,1200],[1490,-1200]])c.lineTo(...p);c.fill()})},
 stacks:[[-248,-292,929,62],[32,-292,929,62],[312,-292,929,62]],trees:[[-560,-300],[-480,300],[-400,700]],
 solids:[[-10,-560,860,330,365],[-248,-280,206,230,515],[32,-280,206,230,515],[312,-280,206,230,515],[-215,370,870,125,125,0xb3ab95,SALR],[260,350,870,125,125,0xb3ab95,SALR],[470,30,170,150,120,0xdfe3e0],[590,280,90,170,90,0x8fa79c],[650,630,120,160,90,0xdfe3e0],[-165,-88,130,60,80,0xb8c0c2]],
 lamps:[[-480,-600,2],[-480,-100,2],[438,-500,0],[660,0,0],[100,-100,-1],[-330,560,2],[560,770,-1],[60,770,-1],[330,-110,-1]],
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a);
  K.turn(-10,-560,0,()=>{if(!lv){K.wall(0,0,860,330,6,0,SALB(360));K.add(K.skin([[352,0,0,433,168,8],[366,0,0,433,168,8],[366,0,0,425,160,7],[358,0,0,424,159,7]]),C.roof);for(const x of[-287,0,287])K.block(x,356,-20,30,16,230,C.low,0,4,3)}
   if(lv===1){for(const x of[-344,-143,143,344])for(const s of[-1,1])K.bar(x,205,s*165.6,3,300,3,C.blueD);for(const x of[-300,0,300]){K.panes(x,250,-165.8,110,22,5,1,'z',x+400,-.7);K.bar(x+90,46,-166,60,80,4,C.blueD)}for(const s of[-1,1])K.panes(s*430.8,250,0,70,24,4,1,'x',s*9+20,s*.7);K.wash(0,40,-170,700,170,Math.PI)}
   if(lv===2)K.rail([[-424,366,-160],[424,366,-160],[424,366,160],[-424,366,160],[-424,366,-160]],14,C.yellow,70)});
  [-248,32,312].forEach((x,i)=>{K.turn(x,-280,0,()=>gkHouse(K,lv,{w:206,d:230,h:505,H:929,r:62,cz:-12,bands:SALB,trim:C.roof,seed:i*5}));
   // pipework on the hall roof beside each boiler house
   if(!lv)K.block(x+142,366,-440,70,60,80,C.low,0,4,3);if(lv===1)for(let j=0;j<3;j++)K.pipe([[x+120+j*18,380,-440],[x+120+j*18,455-j*12,-440],[x+104,455-j*12,-380+j*20]],5,C.pipe,12);K.turn(x+20,-810,0,()=>gkTrafo(K,lv,{w:84}))});
  for(const[x,z]of[[-215,370],[260,350]])K.turn(x,z,SALR,()=>gkFans(K,lv,{L:870,d:125,n:15,body:0x7d7a6c,frame:0xcfc8b2,fan:0xb9b29b}));
  if(!lv)K.turn(25,420,SALR,()=>{K.bar(0,5,0,470,10,86,C.conc);K.bar(0,11,0,452,2,68,0x3f7f96)});
  // two small steam boilers with thin chimneys, and tanks
  L(-165,-88,130,60,80,0xb8c0c2,C.steel,1,-1);if(!lv)for(const x of[-205,-135]){K.tube(x,0,-88,17,14,x<-150?657:643,C.metal,14,0,true);K.tube(x,500,-88,20,20,6,C.shade,14)}
  for(const x of[-38,52])K.turn(x,-70,0,()=>gkTank(K,lv,{r:38,h:115}));K.turn(610,120,0,()=>gkTank(K,lv,{r:42,h:95}));
  L(470,30,170,150,120,C.cream,C.roof,2);L(590,280,90,170,90,0x8fa79c,0x8fa79c,1);L(650,630,120,160,90,C.cream,C.roof,1);gkYard(K,lv,500,560,120,300,2,3);
  gkQuay(K,lv,-1180,1000,-711,-1,1);
  // reeds on the bank, and a small boat in the haven
  if(!lv)for(let i=0;i<50;i++)K.bush(-690+40*siteRnd(i),-1050+2100*siteRnd(i+.4),7+6*siteRnd(i+.7),i,[0xb0a468,0x9a9a58,0xa8a066]);gkBoat(K,lv,-812,-420,Math.PI/2,90,0x2f4a5f,[0xe2e0d4]);
  gkCars(K,lv,675,330,2,4,46);if(!lv)for(let i=0;i<22;i++){const z=-850+1700*siteRnd(i+.5);K.bush(556+244*clamp((z+290)/200,0,1)+40*siteRnd(i+.2),z,7+6*siteRnd(i+.8),i,[0x8b9a5a,0x9a9a58,0x7d8f52])}
  gkQuay(K,lv,-955,-284,540,1,1);K.turn(662,-186,.884,()=>gkQuay(K,lv,-160,160,0,1,1));gkQuay(K,lv,-88,880,784,1,1);
  if(!lv){K.bar(540,-105,-620,11,120,670,0x8a8275);K.bar(522,-70,-952,42,190,8,0x8a8275);K.turn(662,-186,.884,()=>K.bar(0,-105,0,11,120,320,0x8a8275))}}});

// Little Barford: between the River Great Ouse and the East Coast Main Line
const BARB=gkBands(0x7d8b93,0xa9b9c2,0xb4c2c9);
gkStation('barford','Little Barford',{
 col:{pale:0xc9c1b4,mid:0xbab1a3,trim:0xd6d0c4,cream:0xd9bd76,roof:0xcfc9bd,blue:0xd9b45e,blueD:0x8a6f38,blueL:0xe5cc8c,hood:0xd9b45e},
 Y:.42,box:[-1290,1290,-1180,1180],water:[[-1290,-1070,-1500,1500]],
 edge:[[-800,-870],[760,-900],[760,900],[-800,900]],yard:[[-760,-840],[700,-880],[700,860],[-330,860],[-330,620],[-760,560]],
 roads:[[42,[-880,-1180],[-880,1180]],[38,[-880,0],[-690,0],[-690,-790],[620,-830],[620,860],[250,870],[250,0],[250,-20],[-690,0]],[32,[-880,620],[-90,600],[-90,120],[-90,0]]],
 paint(c,b){b.rect('#8d8a6a',945,0,210,2360);b.soft('rgba(128,150,78,.9)',40,()=>c.fillRect(-1080,-1180,120,2360))},
 stacks:[[442,-630,917,56],[442,-350,917,56]],trees:[[-980,-600],[-970,-200],[-980,300],[-960,760],[720,-500],[730,300],[720,760]],
 solids:[[400,-630,330,190,480,0xa9b9c2],[400,-350,330,190,480,0xa9b9c2],[0,-430,170,640,340],[-150,-630,130,120,200],[-150,-350,130,120,200],[160,-630,150,110,190],[160,-350,150,110,190],[80,430,800,115,130,0x59646a,Math.PI/2],[440,430,800,115,130,0x59646a,Math.PI/2],[-250,140,110,120,80],[-230,370,150,130,90],[-560,720,330,86,84,0xc9a878]],
 lamps:[[-650,-500,2],[-650,-200,2],[-300,-30,-1],[180,-60,-1],[580,-100,0],[290,300,2],[580,640,0],[-130,400,0],[-400,640,1]],
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a);
  for(const z of[-630,-350]){K.turn(400,z,-Math.PI/2,()=>gkHouse(K,lv,{w:190,d:330,h:473,T:614,H:917,r:52,cz:-42,bands:BARB,top:'funnel',kind:'frame',trim:0xb7c3c9,seed:z}));
   // the gas turbine in its own lower hall, breathing in through a mustard-coloured box
   K.turn(-150,z,0,()=>gkHall(K,lv,{w:130,d:120,h:130,seed:z}));K.turn(-215,z,-Math.PI/2,()=>gkIntake(K,lv,{w:140,d:120,y:96,h:130,n:4}));K.turn(160,z,0,()=>gkHall(K,lv,{w:160,d:110,h:190,seed:z+5}));K.turn(-400,z,-Math.PI/2,()=>gkTrafo(K,lv,{w:84}))}
  K.turn(0,-430,Math.PI/2,()=>gkHall(K,lv,{w:640,d:170,h:340,rows:[[250,1,-280,280,14]],seed:8}));if(!lv){K.block(400,0,-490,200,130,90,0xb4c2c9,1,4,3)}
  if(lv===1){for(let j=0;j<4;j++)K.pipe([[250,60+j*34,-490+j*8],[300,60+j*34,-490+j*8],[300,200+j*22,-490+j*8],[330,200+j*22,-490+j*8]],7,C.pipe,14);for(const x of[330,390,450])K.bar(x,300,-490,5,8,88,C.steel)}
  K.turn(-400,-190,Math.PI/2,()=>gkTrafo(K,lv,{w:84}));for(const x of[80,440])K.turn(x,430,Math.PI/2,()=>gkFans(K,lv,{L:800,d:115,h:130,n:12,body:0x4a5458,frame:0x8c9492,fan:0x76827a}));
  for(const[x,z,r,h]of[[-540,120,78,80],[-400,110,42,90]])K.turn(x,z,0,()=>gkTank(K,lv,{r,h,col:0xd6d6cc}));
  // the gas arrives here: valves and pipes behind a fence
  if(!lv)K.bar(-560,3,370,250,6,260,0xa7a294);if(lv===1)for(let j=0;j<4;j++)K.pipe([[-660,6,290+j*50],[-660,30,290+j*50],[-470,30,290+j*50],[-470,6,290+j*50]],8,C.yellow,18);
  L(-250,140,110,120,80,C.mid,C.roof,1);L(-230,370,150,130,90,C.pale,C.roof,2);
  // gatehouse and offices under a pitched roof
  if(!lv){K.wall(-560,720,330,86,4,0,[[60,0xc9a878]]);K.add(K.skin([[56,-560,720,174,52,3],[62,-560,720,174,52,3],[96,-560,720,160,3,1]]),0xe6dfcf)}if(lv===1)for(const s of[-1,1])K.panes(-560,34,720+s*43.6,300,22,12,1,'z',s*4+50,s*.75);
  gkCars(K,lv,-560,800,8);gkTracks(K,lv,945,-1100,1100,3);
  gkRow(K,lv,[[790,-880],[790,880]],2.6,60,5200,.75);gkRow(K,lv,[[-990,-1000],[-1010,1000]],2.2,90,5600,.8);gkRow(K,lv,[[-760,860],[700,880]],1.6,40,5900,.7)}});

// ---------- third group: measured in design/gas-group-3/README.md ----------
const gkBetween=(P,v)=>{let i=1;while(i<P.length-1&&v>P[i][0])i++;const[a,b]=[P[i-1],P[i]];return a[1]+(b[1]-a[1])*clamp((v-a[0])/(b[0]-a[0]),0,1)};
// tufts of reed: a few thin blades each, tapering up from the ground (or the water)
const gkReeds=(K,n,x0,x1,z0,z1,cols,wet)=>{for(let i=0;i<n;i++){const R=siteRnd,x=x0+(x1-x0)*R(i+.13),z=z0+(z1-z0)*R(i+.57),y=wet?-26:Math.max(K.land(x,z),-30);for(let j=0;j<3;j++){const h=20+16*R(i+j*.31+.7),g=new THREE.ConeGeometry(6+3*R(i+j),h,4,1,true).rotateX((R(i+j*.7)-.5)*.35);K.add(g.translate(x+(j-1)*9,y+h*.45,z+(j%2)*8),cols[(i+j)%cols.length],-1)}}};
// a point in a layout that stands at angle a round X, Z
const gkSpin=(X,Z,a)=>(u,v)=>[X+u*Math.cos(a)+v*Math.sin(a),Z-u*Math.sin(a)+v*Math.cos(a)].map(Math.round);

// Peterhead: on a grassy cliff over Sandford Bay. The tall chimney belonged to the first station and is no longer used; the gas turbines share the short one
const PETC=[[-1130,300],[-640,210],[-320,110],[0,0],[320,10],[640,190],[960,400],[1130,520]],PETB=gkBands(0x8b8f8c,0xb3b4ab,0xc6c6bb);
gkStation('peterhead','Peterhead',{
 col:{pale:0xd2d2c8,mid:0xbcbdb4,trim:0xdedcd0,cream:0xddd8c4,roof:0xb9bab2,blue:0x7d8f98,blueD:0x55666f,blueL:0xa6b4ba,hood:0x9aa5a8},
 Y:.48,pad:30,fade:460,shore:[880,1450,1,z=>gkBetween(PETC,z)],box:[-1290,1560,-1180,1140],fine:60,
 edge:[[-960,-760],[520,-800],[640,-620],[850,-80],[850,320],[700,640],[440,820],[-960,800]],yard:[[-900,-700],[500,-740],[590,-600],[810,-70],[810,310],[670,620],[-900,740]],lawn:[[-820,-140,120,420]],
 roads:[[44,[-1290,650],[-760,650],[640,650]],[38,[-740,650],[-740,-640],[520,-650],[770,-100],[770,330],[640,640]],[32,[-740,290],[150,290],[150,650]]],
 paint(c,b){b.soft('rgba(122,150,74,.95)',30,()=>c.fillRect(880,-1100,330,2200));const R=siteRnd;for(let i=0;i<900;i++){const z=-1100+2200*R(i),x=1450-gkBetween(PETC,z)-20-150*R(i+.5);c.fillStyle=['rgba(214,176,150,.75)','rgba(176,142,122,.7)','rgba(226,200,170,.7)'][i%3];c.fillRect(x,z,16,12)}},
 tall:[[-560,-60,108,64,2429,285]],stacks:[[400,345,1286,125,2]],trees:[[-930,-560],[-920,-240],[-930,120],[-930,500],[-560,730],[-200,740],[300,730]],
 solids:[[-20,-420,820,250,340,0xc2c2b8],[-60,-100,560,340,320,0xbcbdb4],[440,60,390,220,250,0xc2c2b8],[630,330,130,170,225,0xc2c2b8],[-470,470,210,110,110],[-120,470,180,90,80]],
 lamps:[[-700,-420,2],[-700,170,2],[-300,250,-1],[250,250,-1],[730,120,0],[-420,610,-1],[420,610,-1],[200,-690,3],[-500,-690,3]],
 far(K){K.tube(400,0,345,125,125,820,0xaaa9a1,12,0,true);K.tube(400,820,345,125,125,410,0x303336,12);for(const s of[-1,1])K.tube(400,1230,345+s*57,52,52,56,0x303336,8);K.bar(-60,503,-100,430,375,270,0xc6c6bb);K.bar(156,502,-100,6,350,262,0xc9a348)},
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a);
  K.turn(-560,-60,0,()=>gkTaper(K,lv,108,64,2429,285));K.turn(400,345,0,()=>gkShaft(K,lv,125,1286,410,56,[0xaaa9a1,0xa3a29a]));
  K.turn(-20,-420,0,()=>gkHall(K,lv,{w:820,d:250,h:340,rows:[[280,-1,-380,380,22],[120,-1,-380,380,22]],seed:3}));
  // boiler house: a lower skirt, the great block, long vents on its roof and a mustard end wall
  K.turn(-60,-100,0,()=>{if(!lv){K.wall(0,0,560,340,6,0,PETB(320));K.block(0,316,0,566,8,346,C.trim,2,6,3);K.wall(0,0,430,270,6,316,[[683,0xc6c6bb]]);K.block(0,679,0,436,11,276,C.trim,2,6,3);for(const x of[-108,108])K.block(x,688,0,180,34,120,C.low,0,4,3);
    K.bar(216.5,502,0,5,350,262,0xc9a348,1);K.block(286,0,0,24,250,150,C.low,0,4,3);K.tube(0,722,0,5,3,150,C.steel,6)}
   if(lv===1){for(const s of[-1,1]){for(const y of[440,565])K.bar(0,y,s*136,420,4,3,C.shade);for(const x of[-130,130])K.bar(x,398,s*137,90,52,4,C.ink);K.panes(0,240,s*170.6,500,22,18,1,'z',s*5+20,s*.65)}K.bar(-216,500,0,3,4,250,C.shade);K.bar(219.6,500,0,2,4,252,0xa98634);K.wash(0,40,176,500,240)}
   if(lv===2)K.rail([[-210,690,-130],[210,690,-130],[210,690,130],[-210,690,130],[-210,690,-130]],14,C.yellow,60)});
  if(!lv)K.block(-410,150,-60,150,110,90,C.low,0,8,4);
  // three gas turbines and their boilers in one low hall, breathing in along the north side
  K.turn(440,60,0,()=>{gkHall(K,lv,{w:390,d:220,h:250,rows:[[200,1,-180,-110,3]],seed:9});if(!lv)for(const x of[-120,0,120])K.block(x,246,10,84,50,130,C.low,0,5,3)});
  for(const x of[320,440,560])K.turn(x,-105,Math.PI,()=>gkIntake(K,lv,{w:96,d:110,y:60,h:120,n:3}));
  L(630,330,130,170,225,0xc2c2b8,C.roof,1);if(!lv)K.block(400,60,190,130,130,60,C.low,0,6,4);
  for(const x of[-300,-60,180])K.turn(x,-592,0,()=>gkTrafo(K,lv,{w:80}));
  for(const z of[250,420])K.turn(-835,z,0,()=>gkTank(K,lv,{r:58,h:66,col:0x8fb0bd}));
  L(-470,470,210,110,110,C.pale,C.roof,3);gkOffice(K,lv,-120,470,180,90,2,C.cream);gkCars(K,lv,-120,570,9);gkCars(K,lv,330,570,6);
  // the cooling water runs back into the bay
  if(!lv){for(let i=0;i<9;i++){const x=900+i*62,z=-420,y=Math.max(K.land(x,z),K.sea);K.bar(x,y+6,z,64,14,44,C.conc);if(i>5)K.bar(x,K.sea+4,z,7,40,50,0x5b5349)}
   for(let i=0;i<64;i++){const z=-900+1800*(i+siteRnd(i))/64,x=1420-gkBetween(PETC,z)-70*siteRnd(i+.4);K.bush(x,z,13+13*siteRnd(i+.7),i,[0xb59a8c,0x9d8b80,0xc4ab99])}}
  if(!lv)for(let i=0;i<40;i++){const z=-800+1550*siteRnd(i),x=885-gkBetween(PETC,z)+190*siteRnd(i+.3);K.bush(x,z,8+8*siteRnd(i+.6),i,[0x7b9a48,0x8f8b5c,0xa0739a])}
  gkRow(K,lv,[[-940,-700],[-940,560]],1.2,40,6100,.6);gkWood(K,lv,-620,740,240,40,8,6300,.55)}});

// Grain: three units in a row on the marsh beside the Medway. The gas terminal next door takes some of their warmth
gkStation('grain','Grain',{
 col:{pale:0xe3e6e4,mid:0xc6cdcd,trim:0xeef0ed,cream:0xe6e4da,roof:0xc3c9c8,blue:0x9db3c1,blueD:0x6a8496,blueL:0xc3d2da,hood:0xb4c5cf},
 Y:.5,box:[-1290,1290,-1180,1180],water:[[-1290,1290,900,1120]],
 edge:[[-1165,-750],[-200,-750],[100,-660],[940,-660],[960,680],[-740,680],[-760,40],[-1165,40]],yard:[[-700,-660],[900,-660],[910,640],[-700,640]],lawn:[[-460,-420,150,180],[720,240,170,120]],
 roads:[[44,[-1290,520],[-600,520],[860,520]],[38,[-620,520],[-620,-590],[590,-590],[590,520]],[32,[590,-590],[860,-590],[860,520]]],
 paint(c,b){b.soft('rgba(150,136,98,.95)',30,()=>c.fillRect(-1290,800,2580,110));b.soft('rgba(176,158,96,.6)',60,()=>c.fillRect(-1250,-1100,480,300));b.rect('#b3ad9d',-985,-370,370,790)},
 stacks:[[-250,-480,1329,60],[50,-480,1329,60],[350,-480,1329,60]],trees:[[-1200,300],[-1180,640],[-820,220],[-640,-690],[-250,-700],[1040,-100],[1080,300]],
 solids:[[50,60,900,270,315],[-250,-260,170,270,410],[50,-260,170,270,410],[350,-260,170,270,410],[-985,-570,300,300,230,0xe9e4d4],[-985,-190,300,300,230,0xe9e4d4],[-460,390,170,90,90],[720,400,170,90,78],[720,-380,110,110,90]],
 lamps:[[-570,-300,2],[-570,150,2],[-150,470,-1],[250,470,-1],[540,-100,0],[540,-420,0],[-100,-640,3],[820,60,0],[250,-640,3]],
 far(K){K.bar(-250,40,770,130,80,70,0xa5583f);for(const x of[-250,50,350]){K.tube(x,0,-480,60,60,1329,0xd2d7d6,10,0,true);for(const y of[520,1290])K.tube(x,y,-480,78,78,9,0x8d989d,10)}},
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a),B=gkBands(C.foot,0xcfd5d4,0xe6e9e6);
  K.turn(50,60,0,()=>gkHall(K,lv,{w:900,d:270,h:315,rows:[[262,1,-420,420,24],[262,-1,-420,420,24]],seed:6}));
  for(const x of[-250,50,350]){
   K.turn(x,-260,0,()=>{if(!lv){K.wall(0,0,170,270,6,0,B(404));K.block(0,400,0,176,10,276,C.trim,2,6,3);K.block(-20,408,50,90,26,110,C.low,0,4,3);K.block(100,0,-60,34,360,70,C.mid,1,4,3);K.block(0,60,-150,96,210,60,C.low,0,6,4)}
    if(lv===1){for(const y of[140,275])for(const s of[-1,1])K.bar(s*85.6,y,0,3,4,250,C.shade);for(let j=0;j<4;j++)K.tube(-60+j*36,410,-60,6,6,36,C.pipe,8);for(let j=0;j<6;j++)K.bar(117.6,40+j*55,-60,3,22,20,0x41606c,5.3+.1*(j%3));K.pipe([[-92,300,60],[-112,300,60],[-112,60,60],[-112,60,170]],8,C.pipe,18);K.wash(0,40,-140,150,170,Math.PI)}
    if(lv===2)K.rail([[-82,410,-130],[82,410,-130],[82,410,130],[-82,410,130],[-82,410,-130]],14,C.yellow,46)});
   K.turn(x,-480,0,()=>{gkStack(K,lv,0,0,60,1329,0);if(!lv)K.block(84,0,0,50,170,70,C.trim,1,4,3)});
   K.turn(x,-20,0,()=>gkIntake(K,lv,{w:150,d:130,y:317,h:110,n:3}));K.turn(x,262,Math.PI,()=>gkTrafo(K,lv,{w:92}))}
  if(!lv)for(const x of[-250,50,350])K.block(x,150,-105,90,110,50,C.low,0,6,4);
  // two of the gas terminal's domed tanks
  for(const z of[-570,-190])K.turn(-985,z,0,()=>{if(!lv){K.tube(0,0,0,152,152,34,0xb0534a,30,0,true);K.tube(0,34,0,152,152,110,0xe6e3d6,30,0,true);K.tube(0,140,0,155,155,7,0x5c6467,30,0,true);K.tube(0,0,0,150,150,146,0xd8d2c0,30);K.tube(0,146,0,122,122,70,0xd9c79e,28,0,true);K.add(new THREE.SphereGeometry(168,28,5,0,6.283,0,.812).translate(0,100,0),0xe8e3d2);K.block(0,262,0,46,20,30,C.steel,0,3,2)}
   if(lv===1){K.pipe([[30,276,0],[90,276,0],[138,220,0],[165,150,0],[165,14,0]],7,C.pipe,14);for(let j=0;j<20;j++)K.bar(155*Math.cos(j*.314),70,155*Math.sin(j*.314),4,140,4,0xcfcabb,0,-j*.314)}if(lv===2)K.ring(0,160,0,150,1.6,C.yellow,30)});
  if(lv===1)K.pipe([[-800,24,-380],[-660,24,-380],[-660,24,200],[-420,24,200]],10,C.metal,24);
  // switchgear, stores, and the pump house by the channel
  gkYard(K,lv,725,-60,180,330,2,3);L(-460,390,170,90,90,C.pale,C.roof,2);gkOffice(K,lv,720,400,170,90,2,C.cream);L(720,-380,110,110,90,C.mid,C.blueD,1);for(const[x,z]of[[675,-510],[780,-510]])K.turn(x,z,0,()=>gkTank(K,lv,{r:40,h:104}));
  L(-250,770,130,70,80,C.brick,C.cream,1,-1);if(!lv){K.bar(-250,-10,770,150,32,90,C.conc);K.bar(-250,-10,868,90,30,100,C.conc)}
  gkCars(K,lv,720,310,5);gkCars(K,lv,-460,470,5);if(!lv){gkReeds(K,70,-1200,1200,800,890,[0xb9a463,0x9c9a58,0xa8a066]);gkReeds(K,40,-1200,1200,1105,1165,[0xb9a463,0x9c9a58,0xa8a066]);gkReeds(K,24,-1200,-820,60,480,[0xb9a463,0x9c9a58,0xa8a066])}
  gkRow(K,lv,[[1010,-560],[1030,560]],1,50,7100,.6);gkRow(K,lv,[[-680,-700],[-120,-720]],1,40,7300,.55)}});

// Connah's Quay: four white towers on a pale green hall, four cooling rows behind, all at an angle to the River Dee
const CONA=.6,CON=gkSpin(-30,-70,CONA),CONU=[-285,-95,95,285];
gkStation('connah',"Connah's Quay",{
 col:{pale:0xc3cfae,mid:0xa9b894,trim:0xeceeea,cream:0xe8e8de,roof:0xd9ddd6,blue:0x7fa08a,blueD:0x52705e,blueL:0xb4c9ba,foot:0x7a8a6e,hood:0xdfe3de},
 Y:.55,wires:1,box:[-1290,1290,-1180,1140],water:[[-1290,1290,-1180,-960]],
 edge:[[-900,-300],[-760,-480],[-160,-880],[560,-880],[860,-300],[900,460],[420,880],[-420,880],[-900,560]],
 roads:[[44,[-1290,740],[-300,740],CON(-480,620)],[40,CON(-480,620),CON(470,620),CON(470,-600),CON(-480,-600),CON(-480,620)],[30,CON(470,40),CON(-420,40)]],
 paint(c,b){b.soft('rgba(196,172,124,.95)',26,()=>c.fillRect(-1290,-960,2580,66));b.soft('rgba(134,152,96,.9)',40,()=>c.fillRect(-1290,-890,2580,60))},
 stacks:CONU.map(u=>[...CON(u,270),1143,36]),trees:[[-1000,600],[-960,-40],[-560,800],[60,850],[760,620],[880,-120],[1060,300]],
 solids:[[...CON(0,300),770,390,320,0xc3cfae,CONA],...[-275,-125,25,175].map(u=>[...CON(u,-265),112,540,130,0xa7a99e,CONA]),[...CON(350,-250),110,150,90,0,CONA],[...CON(350,-450),110,120,80,0,CONA],[-640,440,220,110,96],[-560,620,170,80,78],[470,-790,120,80,84]],
 lamps:[[...CON(-430,300),2],[...CON(-150,575),-1],[...CON(180,575),-1],[...CON(425,350),0],[...CON(425,-120),0],[...CON(-100,20),-1],[-500,530,-1],[...CON(-430,-420),2],[...CON(200,-560),1]],
 far(K){for(const u of CONU){const[x,z]=CON(u,270);K.turn(x,z,CONA,()=>{K.bar(0,640,0,100,640,100,0xeceeea);K.bar(0,380,0,155,130,150,0xeceeea)});K.tube(x,960,z,36,36,183,0xb9c1c2,10)}for(const u of[-275,-125,25,175])for(let i=0;i<9;i++){const[x,z]=CON(u,-265+(i-4)*60);K.tube(x,130,z,20,25,44,0xc6c4b8,8)}},
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a);
  K.turn(-30,-70,CONA,()=>{
   // four bays under low curved roofs, a white tower on each
   K.turn(0,300,0,()=>{if(!lv){K.wall(0,0,770,390,6,0,[[30,C.foot],[285,C.pale],[318,C.trim]]);K.block(0,316,0,776,8,396,C.trim,2,6,3)}
    for(const u of CONU){if(!lv){K.barrel(u,320,-190,190,90,30,6,C.roof,C.trim);K.block(u,335,120,130,34,70,C.low,0,6,4)}K.turn(u,-30,0,()=>gkSquare(K,lv,100,330,1143));
     if(lv===1){for(const s of[-1,1]){K.panes(u,236,s*195.8,150,20,6,1,'z',u+s,s*.7);K.bar(u-50,56,s*196,54,100,4,C.trim);for(let j=0;j<5;j++)K.bar(u-50,16+j*20,s*198.6,48,2.4,2,C.shade)}for(let j=0;j<4;j++)K.tube(u-60+j*40,372,120,6,6,26,C.pipe,8)}}
    if(lv===1){for(const s of[-1,1]){K.panes(s*385.8,236,0,340,20,12,1,'x',s*9+40,s*.7);for(const u of[-190,0,190])K.bar(u,150,s*196,4,270,4,C.mid)}K.wash(0,40,201,720,240);K.wash(0,40,-201,720,200,Math.PI)}});
   for(const u of CONU)K.turn(u,545,Math.PI,()=>gkTrafo(K,lv,{w:88}));
   for(const u of[-275,-125,25,175])K.turn(u,-265,Math.PI/2,()=>gkFans(K,lv,{L:540,d:112,h:130,n:9,tub:48,body:0x5a5f58,frame:0xc6c4b8,fan:0xb0aea2}));
   L(350,-250,110,150,90,C.pale,C.roof,1);L(350,-450,110,120,80,C.pale,C.roof,1);for(const v of[-100,0])K.turn(350,v-20,0,()=>gkTank(K,lv,{r:36,h:100}));
   gkYard(K,lv,30,750,520,150,4,2);if(lv===1)for(const u of[-200,-50,100])K.pipe([[u,22,-20],[u,22,60],[u,22,104]],11,0x8fa39a,20)});
  L(-640,440,220,110,96,C.pale,C.roof,2);gkOffice(K,lv,-560,620,170,80,2,C.cream);gkCars(K,lv,-650,540,6);L(470,-790,120,80,84,C.brick,C.cream,1);if(!lv)K.bar(470,-6,-900,70,26,150,C.conc);
  if(!lv){gkReeds(K,56,-1200,1200,-930,-890,[0x9aa468,0xb0a468,0x7d8f52]);gkWood(K,lv,-800,120,80,200,8,8100,.6)}
  gkRow(K,lv,[[-880,680],[-420,850],[380,850]],1.5,40,8300,.65);gkRow(K,lv,[[960,-200],[960,500]],1.2,40,8500,.65)}});

// Severn Power: two sage-green units and a big raised cooler with five steam pipes, among the reedbeds of the Newport Wetlands
const SEVA=.4,SEV=gkSpin(-12,-118,SEVA),SEVB=gkBands(0x5d6a5c,0x7f8f7c,0x8b9b87);
gkStation('severn','Severn Power',{
 col:{pale:0x8b9b87,mid:0x7f8f7c,trim:0xc9d0c6,cream:0xdfe2da,roof:0xaab5a8,blue:0x9db0a8,blueD:0x596b5e,blueL:0xc4d0c8,foot:0x5d6a5c,hood:0xe4e8e4},
 Y:.8,bank:1,wires:1,box:[-1290,1290,-1180,1180],water:[[-1290,1290,905,1065]],
 edge:[[-900,-260],[-760,-420],[380,-885],[540,-850],[900,30],[860,300],[-300,690],[-540,670]],
 roads:[[42,[1290,430],[1000,330],SEV(610,440)],[38,SEV(610,440),SEV(610,-410),SEV(-710,-410),SEV(-710,440),SEV(600,440)],[30,SEV(-710,0),SEV(88,0),SEV(88,440)]],
 paint(c,b){b.soft('rgba(196,164,96,.9)',34,()=>c.fillRect(-1290,770,2580,120));b.soft('rgba(186,158,96,.6)',60,()=>c.fillRect(-1230,300,420,500))},
 stacks:[-195,195].map(v=>[...SEV(-565,v),857,56]),trees:[[-1040,0],[-980,-500],[-300,-820],[700,-760],[1000,-300],[1010,120],[-1000,560]],
 solids:[...[-195,195].flatMap(v=>[[...SEV(-500,v),260,190,390,0x8b9b87,SEVA],[...SEV(-310,v),120,170,300,0x7f8f7c,SEVA],[...SEV(-95,v),300,160,205,0x8b9b87,SEVA]]),[...SEV(330,-40),420,560,340,0x82927e,SEVA],[...SEV(-420,-345),230,64,80,0,SEVA],[...SEV(430,365),170,70,76,0,SEVA],[...SEV(-330,520),160,84,78,0xdfe2da,SEVA]],
 lamps:[[...SEV(-660,-100),2],[...SEV(-660,300),2],[...SEV(-300,395),-1],[...SEV(0,395),-1],[...SEV(565,100),0],[...SEV(565,-250),0],[...SEV(-200,45),1],[...SEV(-250,-365),1],[...SEV(300,395),-1]],
 far(K){for(const v of[-195,195]){const[x,z]=SEV(-565,v);K.tube(x,380,z,56,56,477,0xd2d7d6,10,0,true);for(const y of[600,820])K.tube(x,y,z,74,74,8,0x8d989d,10)}for(let i=0;i<5;i++){const[x,z]=SEV(162+i*84,268);K.tube(x,0,z,25,25,345,0xd2d7d6,8)}},
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a);
  K.turn(-12,-118,SEVA,()=>{
   for(const v of[-195,195]){
    // boiler house, with the chimney at its far end
    K.turn(-500,v,-Math.PI/2,()=>gkHouse(K,lv,{w:190,d:260,h:385,H:857,r:56,cz:65,bands:SEVB,trim:0x9dab99,seed:v}));
    K.turn(-310,v,0,()=>{if(!lv){K.wall(0,0,120,170,5,0,SEVB(294));K.block(0,290,0,126,10,176,0x9dab99,2,5,3);K.block(0,298,-30,60,26,70,C.low,0,4,3)}if(lv===1)for(let j=0;j<3;j++)K.tube(-30+j*30,298,40,6,6,34,C.pipe,8)});
    K.turn(-95,v,0,()=>{gkHall(K,lv,{w:300,d:160,h:200,rows:[[160,1,-130,130,9]],seed:v+9,rail:0});if(!lv)K.barrel(0,200,-70,70,140,16,5,C.roof,C.pale)});
    // white air intake standing in front of the hall
    K.turn(-190,v+(v>0?104:-104),v>0?0:Math.PI,()=>gkIntake(K,lv,{w:130,d:90,y:30,h:110,n:3}));K.turn(-20,v+(v>0?135:-135),v>0?Math.PI:0,()=>gkTrafo(K,lv,{w:84}))}
   K.turn(330,-40,0,()=>gkCooler(K,lv,{w:420,d:560,h:190,nx:5,nz:8,wall:135,col:0x82927e,duct:25}));
   if(!lv){for(const v of[-195,195])K.add(new THREE.CylinderGeometry(24,24,72,14,1,true).rotateZ(Math.PI/2).translate(86,150,v),C.metal);K.add(new THREE.CylinderGeometry(30,30,440,14).rotateZ(Math.PI/2).translate(330,44,298),C.metal)}
   // white water tanks, stores
   for(const[u,q,r]of[[190,372,42],[290,372,42]])K.turn(u,q,0,()=>gkTank(K,lv,{r,h:128,col:0xeeeee8}));L(430,365,170,70,76,C.mid,C.roof,2);L(-420,-345,230,64,80,C.mid,C.roof,3,-1);
   if(lv===1)for(let j=0;j<3;j++)K.pipe([[-360,60+j*22,-60+j*10],[-120,60+j*22,-60+j*10],[96,60+j*22,-60+j*10]],7,C.pipe,14);
   gkCars(K,lv,-450,372,8);gkOffice(K,lv,-330,520,160,84,2,C.cream);gkCars(K,lv,-160,520,5)});

  if(!lv){gkReeds(K,96,-1220,1220,800,890,[0xc4a35f,0xb08f50,0xd0b272]);gkReeds(K,36,-1220,150,1075,1130,[0xc4a35f,0xb08f50,0xd0b272]);gkReeds(K,26,-700,-420,940,1010,[0xc4a35f,0xb08f50,0xd0b272],1);gkReeds(K,22,520,780,925,985,[0xc4a35f,0xb08f50,0xd0b272],1);gkReeds(K,40,-1220,-880,320,780,[0xc4a35f,0xb08f50,0x9c9a58])}
  gkWood(K,lv,-960,-60,90,240,9,9100,.7);gkRow(K,lv,[[-860,-460],[340,-900]],1.4,50,9300,.65);gkRow(K,lv,[[640,-800],[980,0]],1.3,50,9500,.65)}});


// ---------- places where the map's one station stands for two or more: the best-known parts of each, side by side ----------
// Keadby: the old station east with its steel-framed chimneys, Keadby 2 west with one silver chimney, long cooling rows, and the canal in front
gkStation('keadby','Keadby 1 & 2',{
 col:{pale:0xe4e4dc,mid:0xd6d7cf,trim:0xf0efe6,cream:0xe9e6d8,roof:0xc6cac8,blue:0x9fb0b8,blueD:0x5e6f78,blueL:0xc6d0d4,hood:0xb7c2c7},
 Y:.362,bank:1,wires:1,facets:[-1000,1000,-900,880],box:[-1290,1290,-1180,1180],water:[[-1020,1290,890,1050]],
 edge:[[-960,-480],[-250,-520],[0,-810],[640,-810],[870,-560],[870,235],[700,262],[680,610],[-960,640]],
 roads:[[42,[-1290,560],[-840,560],[610,560]],[36,[-640,560],[-640,-400],[610,-400],[610,560]],[30,[-90,-400],[-90,560]]],
 paint(c,b){b.soft('rgba(120,140,72,.95)',30,()=>c.fillRect(-1290,770,2580,110));b.soft('rgba(150,136,96,.7)',50,()=>c.fillRect(-1250,-1120,2500,170))},
 stacks:[[-250,100,1071,50],[330,35,857,47],[470,35,857,47],[170,-190,671,47]],trees:[[-1060,300],[-1060,-300],[-300,720],[300,720],[1060,200],[760,-880],[-760,-880]],
 solids:[[-250,20,170,310,620,0xe4e4dc],[-460,0,220,270,370,0xe4e4dc],[-370,250,190,110,130],[110,120,260,260,330,0xdadbd6],[400,0,290,260,480,0xdadbd6],[170,-140,150,200,210,0xc9ccc8],[400,215,300,120,140,0xc9ccc8],[-800,10,130,840,170,0xc9ccc6],[770,-60,120,540,130,0xb9bbb4],[-460,-270,150,90,90],[-420,440,150,76,78]],
 lamps:[[-590,-300,0],[-590,150,0],[-140,-250,2],[-140,300,2],[-40,300,0],[565,-300,2],[565,300,2],[-300,510,-1],[250,510,-1]],
 far(K){K.tube(-250,600,100,50,50,471,0xd2d7d6,10,0,true);for(const x of[330,470]){K.tube(x,470,35,45,45,210,0xa9aaa4,10,0,true);K.tube(x,670,35,47,47,187,0x8f8a82,10,0,true)}K.tube(170,200,-190,42,42,290,0x9b8f84,10,0,true);K.tube(170,470,-190,47,47,201,0x7b5548,10,0,true)},
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a),B=h=>[[24,C.foot],[h*.55,0xdedfd7],[h-8,0xe6e6de]],G=h=>[[26,0x7d868a],[h*.42,0xc9ccc9],[h*.74,0xd6d8d5],[h*.78,0x7a4a66],[h-6,0xdadbd8]];
  // Keadby 2: tall white boiler house, turbine hall beside it
  K.turn(-250,20,0,()=>gkHouse(K,lv,{w:170,d:310,h:620,H:1071,r:50,cz:80,bands:B,seed:4}));
  K.turn(-460,0,0,()=>gkHall(K,lv,{w:220,d:270,h:370,rows:[[300,1,-90,90,7],[90,1,-90,90,7]],seed:12}));L(-370,250,190,110,130,C.pale,C.roof,2);
  if(!lv){K.block(-150,0,60,30,560,70,C.mid,1,4,3);K.block(-355,0,-60,30,300,120,C.low,0,4,3)}
  if(lv===1){for(let j=0;j<8;j++)K.bar(-133,50+j*62,60,3,24,40,0x41606c,5.3+.1*(j%4));gkVents(K,1,-250,480,175.4,120,70)}
  K.turn(-460,-172,Math.PI,()=>gkIntake(K,lv,{w:130,d:90,y:210,h:110,n:3}));
  // Keadby 1: grey blocks with a plum stripe, chimneys whose wide tops stand on steel legs
  K.turn(110,120,0,()=>{if(!lv){K.wall(0,0,260,260,6,0,G(330));K.block(0,326,0,266,9,266,C.trim,2,6,3)}if(lv===1){K.panes(0,80,130.6,220,24,9,1,'z',31,.7);K.wash(0,30,136,230,220)}if(lv===2)K.rail([[-124,336,-124],[124,336,-124],[124,336,124],[-124,336,124],[-124,336,-124]],13,C.yellow,58)});
  for(const x of[330,470])K.turn(x,0,0,()=>gkHouse(K,lv,{w:138,d:260,h:480,H:857,r:42,cz:35,bands:G,kind:'frame',tone:[0xa9aaa4,0x8f8a82],seed:x}));
  if(!lv){K.block(170,0,-140,150,210,200,0xc9ccc8,1,6,4);K.block(400,0,215,300,140,120,0xc9ccc8,1,6,4);K.tube(170,205,-190,42,42,270,0x9b8f84,22,0,true);K.tube(170,470,-190,47,47,201,0x7b5548,22,0,true);K.add(new THREE.CircleGeometry(45,22).rotateX(-Math.PI/2).translate(170,664,-190),0x171b1e);K.block(170,458,-190,128,8,128,C.steel,0,14,2);for(const a of[-1,1])for(const b of[-1,1])K.bar(170+a*56,336,-190+b*56,6,260,6,C.steel)}
  if(lv===1)for(const a of[-1,1])for(const b of[-1,1])K.rod([170+a*56,215,-190+b*56],[170-a*56,455,-190+b*56],2.2,C.steel,4);
  if(lv===2)K.rail([[108,466,-252],[232,466,-252],[232,466,-128],[108,466,-128],[108,466,-252]],14,C.yellow,30);
  for(const x of[330,470])K.turn(x,310,Math.PI,()=>gkTrafo(K,lv,{w:80}));
  // cooling: a long white block with louvred sides, and the older low row
  K.turn(-800,10,Math.PI/2,()=>gkFans(K,lv,{L:840,d:130,h:170,n:11,tub:52,body:0x8b9294,frame:0xe2e3dd,fan:0xcfd4d2}));K.turn(770,-60,Math.PI/2,()=>gkFans(K,lv,{L:540,d:120,h:130,n:7,body:0x6a7376,frame:0xb9bbb4,fan:0x9b9e98}));
  gkYard(K,lv,300,-610,560,230,4,2);L(-460,-270,150,90,90,C.pale,C.roof,1,-1);gkOffice(K,lv,-420,440,150,76,2,C.cream);gkCars(K,lv,-250,470,5);gkCars(K,lv,60,470,7);
  for(const x of[-300,-220])K.turn(x,-260,0,()=>gkTank(K,lv,{r:32,h:96}));
  // the canal: a pump house, moorings and reeds
  L(520,810,110,66,66,C.brick,C.cream,1);if(!lv){gkReeds(K,60,-1200,440,835,885,[0x8f9b58,0xa8a066,0x7d8f52]);gkReeds(K,40,-1200,1200,1055,1110,[0x8f9b58,0xa8a066,0x7d8f52]);for(const[x,q]of[[-120,0x2f5d50],[120,0x7b3a34]]){K.block(x,-6,970,170,20,30,q,0,8,4);K.block(x-12,20,970,120,16,22,0xe3dcc6,0,5,3)}}
  gkRow(K,lv,[[-900,720],[380,720]],1.3,60,12100,.65);gkRow(K,lv,[[1040,-420],[1040,560]],1.3,50,12300,.65);gkRow(K,lv,[[-1050,-560],[-1050,480]],1.1,50,12500,.65)}});

// The Humber bank: South Humber Bank's three white chimneys in blue frames, and Immingham's fat chimney with a black top behind its cooling rows
const HUMW=[[-330,-500],[-330,-250],[-330,230]];
gkStation('humber','South Humber, Immingham & Killingholme',{
 col:{pale:0xdcdde2,mid:0xcfd2d9,trim:0xeeeef0,cream:0xe6e4da,roof:0xd3d6da,blue:0x5f8fc0,blueD:0x35608f,blueL:0x9dbcd8,hood:0x86a9cc,foot:0x67737f},
 Y:.4,wires:1,box:[-1290,1290,-1180,1140],
 edge:[[-960,-820],[860,-820],[960,-640],[960,700],[-960,700]],lawn:[[-70,-40,120,1180],[-560,520,560,110]],
 roads:[[42,[-1290,630],[-900,630],[900,630]],[34,[-880,630],[-880,-730],[-180,-730],[-180,630]],[34,[40,630],[40,-730],[890,-730],[890,630]]],
 paint(c,b){b.soft('rgba(150,136,98,.7)',60,()=>c.fillRect(-1250,-1100,2500,170))},
 stacks:[...HUMW.map(([x,z])=>[x+20,z,1000,48]),[430,-430,1286,122,2],[790,-430,1286,46]],trees:[[-1060,-300],[-1060,400],[-70,-600],[-70,300],[1060,-100],[1060,420],[-70,560]],
 solids:[[-640,-375,340,430,330,0xdcdde2],[-640,220,340,280,330,0xdcdde2],...HUMW.map(([x,z])=>[x,z,180,190,400,0xb9c6d6]),[190,-430,170,220,300,0x9fb2c8],[640,-430,150,220,300,0x9fb2c8],[460,130,740,130,160,0xc4bfb0],[460,340,740,130,160,0xc4bfb0],[430,-180,560,130,170,0xc9cdd2],[740,520,200,90,84,0x3f5fa0],[250,520,170,80,78]],
 lamps:[[-830,-500,0],[-830,100,0],[-500,580,-1],[-230,0,2],[90,-600,0],[90,0,0],[840,-200,2],[600,580,-1],[840,300,2]],
 far(K){for(const[x,z]of HUMW)K.tube(x+20,390,z,48,48,610,0xeceeee,10,0,true);K.tube(430,0,-430,122,122,800,0xb3ad9f,12,0,true);K.tube(430,800,-430,122,122,416,0x26292f,12);K.tube(430,1216,-430,80,80,70,0xb9c1c2,10);K.tube(790,0,-430,46,46,1286,0xd2d7d6,10,0,true)},
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a),W=[0xeceeee,0xe6e9ea,0xf1f2f1],B=[[26,C.foot],[110,0xc9ced8],[322,0xdedfe5]];
  // South Humber Bank
  for(const[z,d]of[[-375,430],[220,280]])K.turn(-640,z,0,()=>{if(!lv){K.wall(0,0,340,d,6,0,B);K.barrel(0,322,-d/2,d/2,172,40,6,C.roof,C.pale);K.block(0,0,-d*.1-d/2+30,210,250,60,C.mid,1,5,3)}
    if(lv===1){for(const s of[-1,1])K.panes(s*170.6,240,0,d-60,24,Math.round(d/34),1,'x',z+s*7+500,s*.7);K.panes(0,80,d/2+.6,280,24,11,1,'z',z+510,.7);for(let i=0;i<4;i++)K.tube(-110+i*74,356,d*.2,9,9,18,C.steel,10);K.wash(0,30,d/2+6,300,230);gkVents(K,1,70,130,d/2+1,110,120)}});
  for(const[x,z]of HUMW)K.turn(x,z,0,()=>{gkFrame(K,lv,{w:180,d:190,h:400,col:0x3f78b4,core:0xc3ccd6,nz:2,ny:5});gkStack(K,lv,20,0,48,1000,396,W);if(!lv)for(const a of[-1,1])for(const b of[-1,1])K.rod([20+a*66,404,b*66],[20+a*50,560,b*50],4,0x3f78b4,5);if(!lv)K.bar(20,560,0,112,8,112,0x3f78b4);if(!lv)K.block(-120,60,0,70,190,110,C.pale,1,5,3)});
  L(-640,470,170,90,90,C.pale,C.roof,2);gkOffice(K,lv,-400,470,170,80,2,C.cream);gkCars(K,lv,-520,560,8);for(const z of[-60,10])K.turn(-560,z,0,()=>gkTank(K,lv,{r:34,h:86}));if(lv===1)K.pipe([[-330,40,-140],[-330,40,-40],[-250,40,-40],[-250,40,120]],10,0x4f86bd,24);
  // Immingham: four flues in one concrete chimney, between two boiler frames, a slim silver chimney for the third turbine
  K.turn(430,-430,0,()=>gkShaft(K,lv,122,1286,420,70,[0xb3ad9f,0xaaa496],1));
  for(const[x,w]of[[190,170],[640,150]])K.turn(x,-430,0,()=>gkFrame(K,lv,{w,d:220,h:300,col:0x44587c,core:0xb5bec8,nz:2,ny:4}));
  if(!lv)for(const s of[-1,1])K.block(424+s*140,110,-430,70,120,90,C.metal,0,8,3);
  gkStack(K,lv,790,-430,46,1286,0);
  K.turn(430,-180,0,()=>gkHall(K,lv,{w:560,d:130,h:170,rows:[[120,1,-250,250,16]],seed:44}));
  if(lv===1){for(let j=0;j<4;j++)K.pipe([[110,190+j*22,-300+j*8],[430,190+j*22,-300+j*8],[720,190+j*22,-300+j*8]],8,[0xd8dcd9,0x8fa3a8,0xd8dcd9,0xc9a45a][j],16);for(let j=0;j<7;j++)K.bar(120+j*98,95,-300,6,190,40,0x44587c)}
  for(const z of[130,340])K.turn(460,z,0,()=>gkFans(K,lv,{L:740,d:130,h:160,n:9,tub:56,body:0x5a5d5a,frame:0xc4bfb0,fan:0xb9b4a6}));
  L(740,520,200,90,84,0x3f5fa0,0x4f70b0,2);gkOffice(K,lv,250,520,170,80,2,C.cream);gkCars(K,lv,440,520,6);for(const x of[300,560])K.turn(x,-610,0,()=>gkTrafo(K,lv,{w:88}));
  gkRow(K,lv,[[-85,-690],[-85,540]],1.9,60,13100,.7);gkRow(K,lv,[[-1050,-640],[-1050,520]],1.2,50,13300,.65);gkRow(K,lv,[[1050,-560],[1050,560]],1.2,50,13500,.65)}});

// West Burton B's three white units, each with its own cooling block, and Cottam's blue-grey boiler house, on the bank of the Trent
const WBU=[-770,-480,-190];
gkStation('westburton','West Burton & Cottam',{
 col:{pale:0xe2e5e4,mid:0xd2d7d7,trim:0xf0f1ee,cream:0xe6e4da,roof:0xc9cecd,blue:0x9fb6c2,blueD:0x5b7584,blueL:0xc4d2d9,hood:0xb2c3cc},
 Y:.5,bank:1,wires:1,facets:[-1000,1000,-900,930],box:[-1290,1290,-1180,1180],water:[[-1290,1290,950,1120]],
 edge:[[-980,-720],[900,-720],[980,-560],[980,600],[-980,600]],lawn:[[60,-30,110,1080]],
 roads:[[42,[-1290,545],[-940,545],[920,545]],[34,[-930,545],[-930,-640],[-30,-640],[-30,545]],[34,[150,545],[150,-640],[910,-640],[910,545]]],
 paint(c,b){b.soft('rgba(118,144,72,.95)',30,()=>c.fillRect(-1290,810,2580,130));b.soft('rgba(206,186,84,.75)',50,()=>c.fillRect(-1250,-1130,1500,250))},
 stacks:[...WBU.map(x=>[x+30,-20,1000,46]),[520,130,1071,50],[330,30,571,60]],trees:[[-1070,-300],[-1070,300],[60,-500],[60,300],[1070,0],[-500,740],[300,740]],
 solids:[...WBU.flatMap(x=>[[x+30,-60,150,220,420,0xe2e5e4],[x,-330,220,280,300,0xe2e5e4],[x,270,220,300,190,0x8f9695]]),[690,60,240,300,540,0x9fb4bd],[690,-260,250,280,330,0xe0e4e4],[400,-230,200,260,250,0xa9bcc4],[560,370,620,130,190,0xb5b2a6],[240,-440,130,110,90,0xa5553f],[820,-520,130,110,84]],
 lamps:[[-880,-400,0],[-880,120,0],[-630,-100,1],[-340,-100,1],[-80,300,2],[200,100,0],[860,250,2],[-500,495,-1],[500,495,-1]],
 far(K){for(const x of WBU)K.tube(x+30,410,-20,46,46,590,0xcfd6d8,10,0,true);K.tube(520,0,130,50,50,1071,0xd2d7d6,10,0,true);K.tube(330,0,30,60,60,571,0xd2d7d6,10,0,true)},
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a),B=h=>[[24,C.foot],[h*.4,0xd6dbdb],[h-8,0xe6e8e6]],S=h=>[[26,0x6d7f88],[h*.35,0x8ea5b0],[h*.7,0x9bb0b9],[h-8,0xa8bbc2]];
  for(const x of WBU){
   K.turn(x+30,-60,0,()=>{gkHouse(K,lv,{w:150,d:220,h:420,H:1000,r:46,cz:40,bands:B,seed:x+900})});if(!lv)K.block(x-72,0,-60,54,250,150,C.low,0,5,3);
   K.turn(x,-330,0,()=>gkHall(K,lv,{w:220,d:280,h:300,rows:[[250,-1,-90,90,7],[90,-1,-90,90,7]],seed:x+950}));if(lv===1)for(const s of[-1,1])K.panes(x+s*110.6,220,-330,240,22,9,1,'x',x+s+990,s*.7);
   K.turn(x-60,-505,0,()=>gkTrafo(K,lv,{w:84}));
   // two short rows of big round fans on one block
   for(const z of[195,345])K.turn(x,z,0,()=>gkFans(K,lv,{L:220,d:148,h:190,n:2,tub:62,body:0x737b7c,frame:0x9ba2a1,fan:0x7f8787}));
   if(lv===1)K.pipe([[x-90,30,60],[x-90,30,90],[x-90,30,118]],14,0x9fb6c2,20)}
  // Cottam: a stepped blue-grey house, silver chimneys of two heights
  K.turn(690,60,0,()=>{if(!lv){K.wall(0,0,240,300,10,0,S(470));K.add(K.skin([[462,0,0,123,153,10],[474,0,0,123,153,10],[540,0,0,92,122,10],[546,0,0,88,118,9]]),0xb4c5cb);K.block(-140,0,40,50,330,120,0x8ea5b0,1,4,3)}
    if(lv===1){for(const s of[-1,1]){K.bar(s*120.6,235,0,3,4,280,C.shade);gkVents(K,1,0,330,s*150,180,60,s)}for(let j=0;j<5;j++)K.tube(-60+j*30,546,-40,6,6,34,C.pipe,8);K.bar(60,44,151,60,86,4,0x3b6aa5);K.panes(-30,120,150.6,110,22,5,1,'z',61,.7);K.wash(0,30,157,220,240)}
    if(lv===2)K.rail([[-86,547,-116],[86,547,-116],[86,547,116],[-86,547,116],[-86,547,-116]],14,C.yellow,46)});
  gkStack(K,lv,520,130,50,1071,0);if(!lv){K.block(560,220,130,60,120,70,C.metal,0,6,3);K.block(420,60,30,150,130,90,C.metal,0,8,3)}
  if(!lv){K.tube(330,0,30,66,70,90,C.steel,22);K.tube(330,90,30,70,60,40,C.metal,22,0,true);K.tube(330,130,30,60,60,441,C.metal,22,0,true);for(const y of[250,390,540])K.tube(330,y,30,63,63,6,C.shade,22,0,true);K.add(new THREE.CircleGeometry(58,22).rotateX(-Math.PI/2).translate(330,564,30),0x171b1e)}
  if(lv===2){const P=[];for(let j=0;j<=14;j++)P.push([330+78*Math.cos(j*.4488),250,30+78*Math.sin(j*.4488)]);K.rail(P,15,C.yellow,40)}
  K.turn(690,-260,0,()=>gkHall(K,lv,{w:250,d:280,h:330,rows:[[270,-1,-100,100,8]],seed:71}));K.turn(400,-230,0,()=>{if(!lv){K.wall(0,0,200,260,6,0,S(250));K.block(0,246,0,206,9,266,0xb4c5cb,2,6,3)}if(lv===1){K.panes(-100.6,180,0,210,22,8,1,'x',66,-.7);K.panes(0,190,-130.6,160,22,6,1,'z',67,-.7)}});
  K.turn(400,-425,0,()=>gkTrafo(K,lv,{w:88}));K.turn(560,370,0,()=>gkFans(K,lv,{L:620,d:130,h:190,n:8,body:0x5d5f58,frame:0xb5b2a6,fan:0xa7a497}));
  L(240,-440,130,110,90,C.brick,C.cream,1,-1);L(820,-520,130,110,84,0x4f7fa8,0x6b95b5,1);for(const z of[-60,20])K.turn(850,z,0,()=>gkTank(K,lv,{r:30,h:90}));
  gkCars(K,lv,-560,480,9);gkCars(K,lv,420,480,8);gkOffice(K,lv,-830,-560,120,80,2,C.cream);
  if(!lv){gkReeds(K,50,-1200,1200,900,945,[0x8f9b58,0xa8a066,0x7d8f52]);gkReeds(K,36,-1200,1200,1125,1165,[0x8f9b58,0xa8a066,0x7d8f52])}
  gkRow(K,lv,[[60,-600],[60,470]],1.8,50,14100,.7);gkRow(K,lv,[[-1070,-560],[-1070,460]],1.2,50,14300,.65);gkRow(K,lv,[[-900,700],[860,700]],1.2,60,14500,.6)}});

// Spalding's long white hall with two dark chimneys and a big raised cooler, and Sutton Bridge with its red-framed boilers beside the River Nene
gkStation('spalding','Spalding & Sutton Bridge',{
 col:{pale:0xdfe5e8,mid:0xc2d0d6,trim:0xf0f1ee,cream:0xe8e2cf,roof:0xd9dddb,blue:0x84b2c4,blueD:0x487c92,blueL:0xb4d2dc,hood:0x8fbccd},
 Y:.42,bank:1,wires:1,facets:[-1000,1000,-900,930],box:[-1290,1290,-1180,1180],water:[[-1290,1290,950,1115]],
 edge:[[-980,-800],[640,-800],[930,-520],[980,-300],[980,596],[-980,596]],lawn:[[-90,-60,110,1180]],
 roads:[[42,[-1290,545],[-940,545],[920,545]],[34,[-930,545],[-930,-740],[-180,-740],[-180,545]],[34,[0,545],[0,-740],[600,-740],[860,-500],[920,-260],[920,545]]],
 paint(c,b){b.soft('rgba(118,144,72,.95)',30,()=>c.fillRect(-1290,810,2580,130));b.soft('rgba(134,104,74,.75)',40,()=>c.fillRect(-1250,-1130,2500,190))},
 stacks:[[-660,-40,1114,46],[-430,-40,1114,46],[190,-330,1071,50],[190,-20,1071,50]],trees:[[-1070,-400],[-1070,200],[-90,-500],[-90,300],[1070,-200],[1070,400],[-500,740]],
 solids:[[-550,238,640,190,330,0xdfe5e8],[-640,30,170,200,300,0xb9c6cb],[-410,30,170,200,300,0xb9c6cb],[-550,-420,620,400,300,0xa3abad],[170,-300,200,230,330,0xd9d2c8],[170,10,200,230,330,0xd9d2c8],[470,-150,340,420,280,0xe8e2cf],[610,290,440,300,300,0xe9eae6],[740,-330,150,180,120,0xe8e2cf],[-520,440,170,80,78],[190,330,150,110,84]],
 lamps:[[-880,-400,0],[-880,200,0],[-230,-300,2],[-230,150,2],[50,-450,0],[50,150,0],[-700,495,-1],[300,495,-1],[870,-100,2]],
 far(K){for(const x of[-660,-430])K.tube(x,290,-40,46,46,824,0x6d777c,10,0,true);for(const z of[-330,-20])K.tube(190,320,z,50,50,751,0xe6e4da,10,0,true)},
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a),R=0xb23a34;
  // Spalding
  K.turn(-550,238,0,()=>{if(!lv){K.wall(0,0,640,190,6,0,[[60,0x7fa9b8],[150,0xc9d6dc],[322,0xe4e9ea]]);K.barrel(0,322,-95,95,322,34,6,C.roof,C.pale)}
    if(lv===1){K.panes(0,100,95.6,560,28,20,1,'z',81,.75);K.panes(0,270,95.6,560,20,20,1,'z',85,.5);for(let i=0;i<6;i++)K.bar(-260+i*104,170,97,5,280,4,C.mid);K.wash(0,30,101,600,240)}});
  for(const x of[-640,-410])K.turn(x,30,0,()=>{gkFrame(K,lv,{w:170,d:200,h:300,col:0x7d898e,core:0xb9c6cb,nz:2,ny:4});gkStack(K,lv,-20,-70,46,1114,296,[0x747e83,0x6b757a,0x7b858a]);if(!lv)K.block(100,0,20,40,230,90,0x9fc3d1,1,4,3)});
  K.turn(-550,-420,0,()=>gkCooler(K,lv,{w:620,d:400,h:170,nx:6,nz:5,wall:130,col:0xa3abad,duct:16}));
  for(const x of[-740,-550,-360])K.turn(x,393,Math.PI,()=>gkTrafo(K,lv,{w:80}));gkOffice(K,lv,-520,460,170,64,2,C.cream);gkCars(K,lv,-760,480,6);
  // Sutton Bridge
  for(const z of[-300,10])K.turn(170,z,0,()=>{gkFrame(K,lv,{w:200,d:230,h:330,col:R,core:0xddd6cc,nx:3,nz:3,ny:4});gkStack(K,lv,20,-30,50,1071,326,[0xe9e7de,0xe2e0d6,0xeeece4]);if(!lv)K.block(130,30,20,60,190,120,C.cream,1,5,3)});
  K.turn(470,-150,0,()=>{if(!lv){K.wall(0,0,340,420,6,0,[[26,C.foot],[90,0xd9d3c1],[262,0xebe6d6]]);K.barrel(0,262,-210,210,172,34,6,0xe6e4da,C.cream);for(const z of[-120,60])K.block(-150,150,z,70,90,110,0xd3cdbc,0,4,3)}
    if(lv===1){for(const s of[-1,1]){K.panes(0,200,s*210.6,280,22,10,1,'z',91+s,s*.7);K.panes(s*170.6,90,0,380,24,14,1,'x',95+s,s*.7)}K.wash(0,30,216,300,220)}});
  K.turn(610,290,0,()=>gkCooler(K,lv,{w:440,d:300,h:170,nx:5,nz:4,wall:130,col:0xe9eae6,duct:0}));if(!lv)K.add(new THREE.CylinderGeometry(24,24,150,12).rotateX(Math.PI/2).translate(520,310,80),C.metal);
  L(740,-330,150,180,120,C.cream,0xc58d5a,2);L(190,330,150,110,84,C.cream,0xc58d5a,2);for(const x of[330,450,570])K.turn(x,-470,0,()=>gkTrafo(K,lv,{w:80}));for(const x of[300,370])K.turn(x,190,0,()=>gkTank(K,lv,{r:30,h:104}));gkCars(K,lv,330,480,7);gkYard(K,lv,320,-640,500,130,4,1);
  if(!lv){gkReeds(K,50,-1200,1200,900,945,[0x8f9b58,0xb0a468,0x7d8f52]);gkReeds(K,36,-1200,1200,1120,1160,[0x8f9b58,0xb0a468,0x7d8f52])}
  gkRow(K,lv,[[-90,-690],[-90,470]],1.8,50,15100,.7);gkRow(K,lv,[[-1070,-660],[-1070,460]],1.2,50,15300,.65);gkRow(K,lv,[[1070,-560],[1070,520]],1.2,50,15500,.65);gkRow(K,lv,[[-880,700],[860,700]],1.1,60,15700,.55)}});

// Damhead Creek's long hall, two silver boilers and dark grey cooler on legs, and Medway's grey hall with a slate foot behind its switchyard. `half` turns this plot round, so the low parts, on the -z side, face south
gkStation('damhead','Damhead Creek & Medway',{
 col:{pale:0xd3d8d9,mid:0xbcc4c6,trim:0xe9ebea,cream:0xe6e4da,roof:0xc3c9ca,blue:0x8fa3b2,blueD:0x55697a,blueL:0xbccad4,hood:0xe6e9e8},
 Y:.48,half:1,bank:2,wires:1,box:[-1290,1290,-1180,1140],
 edge:[[-960,-700],[960,-700],[960,590],[-960,590]],lawn:[[0,-70,110,1100]],
 roads:[[42,[-1290,-630],[-900,-630],[900,-630]],[34,[-910,-630],[-910,535],[-90,535],[-90,-630]],[34,[90,-630],[90,535],[910,535],[910,-630]]],
 paint(c,b){b.soft('rgba(150,150,96,.7)',60,()=>c.fillRect(-1250,-1050,2500,190))},
 stacks:[[-640,50,1071,46],[-400,50,1071,46],[330,40,929,48],[620,40,929,48]],trees:[[-1050,-400],[-1050,200],[0,-450],[0,300],[1050,-300],[1050,300],[-500,-800]],
 solids:[[-510,300,680,200,300,0xd3d8d9],[-640,80,150,210,360,0xb9c2c5],[-400,80,150,210,360,0xb9c2c5],[-520,-330,500,400,330,0x5f676b],[480,310,640,200,340,0xd3d8d9],[330,70,170,220,330,0xe6e9e8],[620,70,170,220,330,0xe6e9e8],[820,-20,110,330,130,0xc9ccc6],[-190,-150,110,90,84],[190,-150,90,130,74]],
 lamps:[[-870,-300,0],[-870,200,0],[-130,-450,2],[-130,150,2],[130,-400,0],[130,200,0],[-600,-585,1],[500,-585,1],[870,-350,2]],
 far(K){for(const x of[-640,-400])K.tube(x,350,50,46,46,721,0xd2d7d6,10,0,true);for(const x of[330,620])K.tube(x,320,40,48,48,609,0xe4e7e6,10,0,true)},
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a),B=h=>[[24,C.foot],[h*.5,0xaeb8bc],[h-8,0xc3cbce]],M=h=>[[26,0x5b6b7a],[h*.32,0x71828f],[h-8,0xdde1e1]];
  // Damhead Creek
  K.turn(-510,300,0,()=>{if(!lv){K.wall(0,0,680,200,6,0,[[26,C.foot],[90,0xa9b3b8],[296,0xd9ddde]]);K.block(0,292,0,686,9,206,C.trim,2,6,3);for(const x of[-240,0,240])K.block(x,300,0,150,14,90,C.roof,0,4,3)}
    if(lv===1){for(const s of[-1,1])K.panes(0,200,s*100.6,600,24,20,1,'z',101+s,s*.7);K.panes(0,80,100.6,560,24,18,1,'z',104,.7);K.wash(0,30,106,620,220)}});
  for(const x of[-640,-400])K.turn(x,80,0,()=>gkHouse(K,lv,{w:150,d:210,h:360,H:1071,r:46,cz:-30,bands:B,seed:x+2000,top:'front'}));
  K.turn(-520,-330,0,()=>gkCooler(K,lv,{w:500,d:400,h:190,nx:5,nz:4,wall:140,col:0x5f676b,duct:0}));if(!lv)for(const x of[-640,-400]){K.tube(x,0,-95,24,24,220,C.metal,14)}
  L(-190,-150,110,90,84,C.pale,C.roof,1,-1);for(const x of[-760,-520,-280])K.turn(x,440,0,()=>gkTrafo(K,lv,{w:80}));gkCars(K,lv,-330,-580,7);
  // Medway
  K.turn(480,310,0,()=>{if(!lv){K.wall(0,0,640,200,6,0,[[26,0x4f5f6d],[120,0x71828f],[336,0xdde1e1]]);K.block(0,332,0,646,9,206,C.trim,2,6,3)}if(lv===1){for(const s of[-1,1])K.panes(0,230,s*100.6,560,24,18,1,'z',111+s,s*.7);K.wash(0,30,106,580,230)}});
  for(const x of[330,620])K.turn(x,70,0,()=>{gkHouse(K,lv,{w:170,d:220,h:330,H:929,r:48,cz:-30,bands:M,seed:x+2100,tone:[0xdadfde,0xe7eae9]});if(lv===1)for(let i=0;i<8;i++)for(const s of[-1,1])K.bar(0,130+i*22,s*112,150,9,8,0xf0f2f1)});
  K.turn(820,-20,Math.PI/2,()=>gkFans(K,lv,{L:330,d:110,h:130,n:4,body:0x5c6467,frame:0xc9ccc6,fan:0xb3b7b2}));gkYard(K,lv,480,-300,620,250,5,2);for(const x of[380,560])K.turn(x,-110,Math.PI,()=>gkTrafo(K,lv,{w:88}));
  gkOffice(K,lv,190,-150,90,130,2,C.cream);gkCars(K,lv,480,-560,8);for(const z of[-390,-310])K.turn(-190,z,0,()=>gkTank(K,lv,{r:30,h:90}));
  gkRow(K,lv,[[0,-590],[0,450]],1.8,50,16100,.7);gkRow(K,lv,[[-1050,-560],[-1050,460]],1.2,50,16300,.65);gkRow(K,lv,[[1050,-560],[1050,460]],1.2,50,16500,.65);gkRow(K,lv,[[-880,-790],[880,-790]],1.1,60,16700,.55)}});

// The Lea Valley: Rye House's three silver chimneys on yellow frames above a cream hall, a white cooler with blue pipes, and Enfield's single chimney beside a two-tone block
gkStation('ryehouse','Rye House & Enfield',{
 col:{pale:0xe9e2cd,mid:0xd6cdb4,trim:0xf3efe2,cream:0xf0ead8,roof:0xd8d5c8,blue:0x5fa0cf,blueD:0x2f6e9e,blueL:0x9cc4de,hood:0xe0dac6},
 Y:.48,bank:1,wires:1,box:[-1290,1290,-1180,1180],water:[[-1290,1290,950,1115]],
 edge:[[-960,-700],[960,-700],[960,600],[-960,600]],lawn:[[60,-60,110,1120]],
 roads:[[42,[-1290,545],[-900,545],[900,545]],[34,[-910,545],[-910,-640],[-30,-640],[-30,545]],[34,[150,545],[150,-640],[910,-640],[910,545]]],
 paint(c,b){b.soft('rgba(96,134,64,.95)',30,()=>c.fillRect(-1290,790,2580,150));b.soft('rgba(88,124,60,.7)',60,()=>c.fillRect(-1250,-1050,2500,200))},
 stacks:[[-730,250,829,46],[-500,250,829,46],[-270,250,829,46],[330,40,929,54]],trees:[[-1060,-300],[-1060,300],[60,-450],[60,250],[1060,0],[-500,740],[500,740]],
 solids:[[-500,260,700,230,330,0xe9e2cd],[-480,-330,600,400,330,0xf0ead8],[-810,0,90,90,130,0xd2d7d6],[-690,0,90,90,130,0xd2d7d6],[-570,0,90,90,130,0xd2d7d6],[560,60,280,300,430,0xcfc6a8],[660,340,380,150,220,0xe0d8bd],[640,-390,400,340,310,0xe4dcc4],[330,-250,110,130,84],[-350,430,150,64,70]],
 lamps:[[-870,-300,0],[-870,200,0],[-70,-400,2],[-70,100,2],[190,-450,0],[190,250,0],[-600,500,-1],[600,500,-1],[870,0,2]],
 far(K){for(const x of[-730,-500,-270]){K.tube(x,420,250,46,46,409,0xc9cfcf,10,0,true);K.bar(x,375,250,96,90,96,0xd9ae2c)}K.tube(330,0,40,54,54,929,0xdcdcd4,10,0,true)},
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a),Y=0xe3b42c,T=[[26,0x8d8262],[190,0xa89d7a],[422,0xe0d8bd]];
  // Rye House
  K.turn(-500,260,0,()=>{if(!lv){K.wall(0,0,700,230,6,0,[[26,0xc9bfa3],[110,0xded5bc],[326,0xeee7d3]]);K.block(0,322,0,706,9,236,C.trim,2,6,3);K.block(0,0,140,560,150,60,0xe6deca,1,4,3)}
    if(lv===1){K.panes(0,230,115.6,620,24,20,1,'z',121,.75);K.panes(0,100,170.6,500,22,16,1,'z',124,.7);K.wash(0,30,176,600,200);for(let i=0;i<4;i++)K.tube(-300+i*200,330,70,9,9,20,C.steel,10)}});
  for(const x of[-730,-500,-270]){gkStack(K,lv,x,250,46,829,420);if(!lv){for(const a of[-1,1])for(const b of[-1,1])K.rod([x+a*62,328,250+b*62],[x+a*46,424,250+b*46],5,Y,5);K.bar(x,424,250,112,9,112,Y);K.bar(x,372,250,122,6,122,Y);K.tube(x,326,250,40,46,100,C.metal,16)}
   if(lv===1)for(const b of[-1,1]){K.rod([x-60,332,250+b*62],[x+52,420,250+b*48],3,Y,4);K.rod([x+60,332,250+b*62],[x-52,420,250+b*48],3,Y,4)}}
  K.turn(-480,-330,0,()=>gkCooler(K,lv,{w:600,d:400,h:190,nx:6,nz:4,wall:140,col:0xf0ead8,duct:0}));
  if(!lv)for(let i=0;i<7;i++){const x=-720+i*80;K.tube(x,0,-104,20,20,250,C.blue,12);K.bar(x,250,-118,34,26,60,C.blueD)}
  for(const x of[-810,-690,-570])K.turn(x,0,0,()=>gkTank(K,lv,{r:44,h:130}));gkOffice(K,lv,-350,460,150,64,2,C.cream);gkCars(K,lv,-640,490,7);for(const x of[-370,-230])K.turn(x,60,0,()=>gkTrafo(K,lv,{w:84}));
  // Enfield
  K.turn(560,60,0,()=>{if(!lv){K.wall(0,0,280,300,8,0,T);K.block(0,418,0,288,10,308,C.trim,2,6,3);K.block(40,426,-40,120,34,120,0xcfc6a8,0,5,3);K.block(-120,0,60,70,330,120,0xcfc6a8,1,5,3)}
    if(lv===1){K.panes(0,300,150.6,220,24,8,1,'z',131,.7);gkVents(K,1,40,60,150.6,120,90);for(let j=0;j<4;j++)K.tube(-20+j*34,428,60,7,7,30,C.pipe,8);K.wash(0,30,157,240,230)}
    if(lv===2)K.rail([[-134,429,-144],[134,429,-144],[134,429,144],[-134,429,144],[-134,429,-144]],14,C.yellow,54)});
  gkStack(K,lv,330,40,54,929,0,[0xd6d6ce,0xdfdfd7,0xcfd0c9]);if(!lv)K.block(410,200,40,90,130,80,C.metal,0,6,3);
  K.turn(660,340,0,()=>gkHall(K,lv,{w:380,d:150,h:220,rows:[[150,1,-160,160,10]],seed:141}));K.turn(640,-390,0,()=>gkCooler(K,lv,{w:400,d:340,h:180,nx:4,nz:4,wall:130,col:0xe4dcc4,duct:0}));if(!lv)K.add(new THREE.CylinderGeometry(24,24,130,12).rotateX(Math.PI/2).translate(620,250,-155),C.metal);
  L(330,-250,110,130,84,0xb8ad8a,C.roof,1);for(const z of[-90,-20])K.turn(830,z,0,()=>gkTank(K,lv,{r:30,h:100}));K.turn(320,330,0,()=>gkTrafo(K,lv,{w:88}));gkCars(K,lv,460,480,7);
  if(!lv){gkReeds(K,60,-1200,1200,900,945,[0x8f9b58,0xa8a066,0x6f8a48]);gkReeds(K,36,-1200,1200,1120,1160,[0x8f9b58,0xa8a066,0x6f8a48])}
  gkRow(K,lv,[[60,-590],[60,470]],1.8,50,17100,.75);gkRow(K,lv,[[-1060,-560],[-1060,480]],1.7,60,17300,.8);gkRow(K,lv,[[1060,-560],[1060,480]],1.5,60,17500,.75);gkRow(K,lv,[[-900,720],[900,720]],2,70,17700,.75)}});

// Rocksavage's two chimneys wound with spiral ribs, open boilers and long row of white fans above the canal, and Carrington's two matching units
gkStation('rocksavage','Rocksavage & Carrington',{
 col:{pale:0xe2e5e3,mid:0xcdd3d2,trim:0xf1f2ef,cream:0xe8e4d8,roof:0xc6cccc,blue:0x8fb0c0,blueD:0x4d7487,blueL:0xbfd3db,hood:0xdfe4e3},
 Y:.42,bank:1,wires:1,box:[-1290,1290,-1180,1180],water:[[-1290,1290,950,1115]],
 edge:[[-980,-680],[960,-680],[960,600],[-980,600]],lawn:[[20,-50,110,1100]],
 roads:[[42,[-1290,545],[-940,545],[900,545]],[34,[-930,545],[-930,-620],[-70,-620],[-70,545]],[34,[110,545],[110,-620],[910,-620],[910,545]]],
 paint(c,b){b.soft('rgba(118,144,72,.95)',30,()=>c.fillRect(-1290,790,2580,150));b.soft('rgba(140,140,92,.7)',60,()=>c.fillRect(-1250,-1050,2500,200))},
 stacks:[[-700,-60,1000,48],[-300,-60,1000,48],[290,120,1071,48],[600,120,1071,48]],trees:[[-1070,-300],[-1070,300],[20,-450],[20,250],[1060,0],[-500,740],[500,740]],
 solids:[[-700,-90,170,230,320,0xc3cacb],[-300,-90,170,230,320,0xc3cacb],[-500,-430,640,170,210,0xd6dad8],[-500,330,770,170,190,0xe2e5e3],[290,70,180,260,400,0xb7c0c4],[600,70,180,260,400,0xb7c0c4],[290,-260,200,340,320,0xd3d8d8],[600,-260,200,340,320,0xd3d8d8],[810,-60,110,700,150,0xc2c6c3],[-500,-60,110,110,110,0xb9bfc0],[440,400,200,90,84]],
 lamps:[[-890,-350,0],[-890,150,0],[-110,-300,2],[-110,200,2],[150,-450,0],[150,250,0],[-500,490,-1],[600,490,-1],[445,-100,1]],
 far(K){for(const x of[-700,-300])K.tube(x,310,-60,48,48,690,0xe2e5e2,10,0,true);for(const x of[290,600])K.tube(x,390,120,48,48,681,0xcfd5d6,10,0,true)},
 draw(K,lv){const C=GKC,L=(...a)=>gkShed(K,lv,...a),W=[0xe2e5e2,0xeceeeb,0xd9dddb],B=h=>[[26,0x5f7077],[h*.3,0x9aa9af],[h-8,0xbcc5c8]];
  // Rocksavage
  for(const x of[-700,-300])K.turn(x,-90,0,()=>{gkFrame(K,lv,{w:170,d:230,h:320,col:0x8d979b,core:0xd5dad9,nz:3,ny:4});gkStack(K,lv,0,30,48,1000,316,W);
    if(!lv){for(let k=0;k<3;k++){const P=[];for(let i=0;i<=26;i++){const a=k*2.094+i*.42;P.push([50*Math.cos(a),500+i*13.4,30+50*Math.sin(a)])}K.pipe(P,4.5,0xf4f5f2,52)}K.block(-110,40,10,50,170,120,0xd5dad9,0,4,3)}});
  K.turn(-500,-430,0,()=>gkHall(K,lv,{w:640,d:170,h:210,rows:[[150,1,-290,290,18],[150,-1,-290,290,18]],seed:151}));
  K.turn(-500,330,0,()=>gkFans(K,lv,{L:770,d:170,h:190,n:12,tub:56,body:0x8a9293,frame:0xeff0ec,fan:0xe6e8e4}));
  if(!lv)for(const z of[60,130])K.add(new THREE.CylinderGeometry(24,24,160,14).rotateZ(Math.PI/2).translate(-500,40,z),0xf1f2ef);
  if(lv===1){for(let j=0;j<4;j++)K.pipe([[-840,130+j*20,-250+j*7],[-500,130+j*20,-250+j*7],[-160,130+j*20,-250+j*7]],8,[0xd8dcd9,0x8fb0c0,0xd8dcd9,0xc9a45a][j],16);for(let j=0;j<8;j++)K.bar(-830+j*95,65,-240,6,130,40,0x8d979b)}
  K.turn(-500,-60,0,()=>{gkTank(K,lv,{r:44,h:110})});for(const x of[-620,-420])K.turn(x,-540,Math.PI,()=>gkTrafo(K,lv,{w:80}));gkCars(K,lv,-300,480,8);
  // Carrington: two matching units side by side
  for(const x of[290,600]){K.turn(x,70,0,()=>gkHouse(K,lv,{w:180,d:260,h:400,H:1071,r:48,cz:50,bands:B,seed:x+2200}));
   K.turn(x,-260,0,()=>gkHall(K,lv,{w:200,d:340,h:320,rows:[[260,-1,-80,80,6],[90,-1,-80,80,6]],seed:x+2300}));if(lv===1)for(const s of[-1,1])K.panes(x+s*100.6,230,-260,290,22,11,1,'x',x+s+2400,s*.7);K.turn(x-40,-480,0,()=>gkTrafo(K,lv,{w:88}));
   if(!lv){K.block(x-108,0,60,36,220,150,0xd3d8d8,0,4,3)}}
  K.turn(810,-60,Math.PI/2,()=>gkFans(K,lv,{L:700,d:110,h:150,n:10,body:0x626a6c,frame:0xc2c6c3,fan:0xaeb3b0}));
  gkOffice(K,lv,440,400,200,90,2,C.cream);gkCars(K,lv,640,480,8);for(const z of[310,390])K.turn(760,z,0,()=>gkTank(K,lv,{r:32,h:96}));
  if(!lv){gkReeds(K,50,-1200,1200,900,945,[0x8f9b58,0xa8a066,0x7d8f52]);gkReeds(K,36,-1200,1200,1120,1160,[0x8f9b58,0xa8a066,0x7d8f52])}
  gkRow(K,lv,[[20,-560],[20,470]],1.8,50,18100,.7);gkRow(K,lv,[[-1070,-560],[-1070,480]],1.2,50,18300,.65);gkRow(K,lv,[[1060,-560],[1060,480]],1.2,50,18500,.65);gkRow(K,lv,[[-900,720],[900,720]],1.3,60,18700,.6)}});
