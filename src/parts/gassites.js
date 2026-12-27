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
