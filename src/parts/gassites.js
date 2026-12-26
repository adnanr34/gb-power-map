/* ---------- four gas stations, each a layout for gkStation (gaskit.js) ----------
 Lengths are in thousandths of a station's scale; 1000 stands for 70 m, so the chimneys are to scale with each other and with Marchwood's.
 North is up: x runs east, z south. The arrangements follow the site plans in the Environment Agency permits (schedule 7):
   Shoreham EPR/DP3433DM/V003, Great Yarmouth EPR/KP3531US/V008, Coryton EPR/EP3833LY/V003, Langage EPR/AP3633BL/V006.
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
