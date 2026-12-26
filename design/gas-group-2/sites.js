/* ---------- TRIAL, not part of the map: four layouts for gkStation, for gassites.js once approved ----------
 See README.md here for what was measured and what is illustrative. North is up: x runs east, z south. */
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
  gkCars(K,lv,-250,-600,5,2);gkCars(K,lv,-180,395,5);if(lv===1)K.pipe([[-210,26,114],[-110,26,170],[180,26,215],[250,26,215]],9,C.blueL,20);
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

// Saltend: three blue boiler houses against one long hall, beside Hedon Haven where it meets the Humber
const SALB=gkBands(0x2f5f86,0x6fa9d6,0x7db4de),SALR=-1.344;
gkStation('saltend','Saltend',{
 col:{pale:0x7db4de,mid:0x6fa9d6,trim:0x9cc6e4,cream:0xdfe3e0,roof:0xc9cdc6,foot:0x2f5f86,blue:0x4f8fc0,blueD:0x2f5f86,blueL:0x9cc6e4},
 Y:.3,pad:26,box:[-1290,1420,-1180,1180],shore:[790,1240,1],water:[[-905,-715,-1500,1010]],
 edge:[[-640,-880],[790,-900],[790,890],[-270,900],[-620,-260]],
 roads:[[40,[-520,-800],[-520,-200],[-470,20],[-280,840],[735,820],[735,60],[690,-140],[690,-800],[-520,-800]],[32,[690,-140],[560,-140],[-500,-140]]],
 paint(c,b){const R=siteRnd;b.soft('rgba(150,140,112,1)',40,()=>c.fillRect(-735,-1180,90,2360));for(let i=0;i<500;i++){c.fillStyle=['rgba(196,186,150,.5)','rgba(110,100,78,.35)'][i%2];c.fillRect(-715+70*R(i),-1150+2300*R(i+.5),9,5)}b.soft('rgba(168,152,118,1)',26,()=>c.fillRect(790,-1200,700,2400))},
 stacks:[[-248,-292,929,62],[32,-292,929,62],[312,-292,929,62]],trees:[[-560,-300],[-480,300],[-400,700]],
 solids:[[-10,-560,860,330,365],[-248,-280,206,230,515],[32,-280,206,230,515],[312,-280,206,230,515],[-215,370,870,125,125,0xb3ab95,SALR],[260,350,870,125,125,0xb3ab95,SALR],[470,30,170,150,120,0xdfe3e0],[590,280,90,170,90,0x8fa79c],[650,630,120,160,90,0xdfe3e0]],
 lamps:[[-480,-600,2],[-480,-100,2],[660,-500,0],[660,0,0],[100,-100,-1],[-330,560,2],[560,770,-1],[60,770,-1],[330,-110,-1]],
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
  L(-330,-70,130,60,80,0xb8c0c2,C.steel,1);if(!lv)for(const x of[-370,-300]){K.tube(x,0,-70,17,14,x<-350?657:643,C.metal,14,0,true);K.tube(x,500,-70,20,20,6,C.shade,14)}
  for(const x of[-20,70])K.turn(x,-70,0,()=>gkTank(K,lv,{r:38,h:115}));K.turn(610,120,0,()=>gkTank(K,lv,{r:42,h:95}));
  L(470,30,170,150,120,C.cream,C.roof,2);L(590,280,90,170,90,0x8fa79c,0x8fa79c,1);L(650,630,120,160,90,C.cream,C.roof,1);gkYard(K,lv,500,560,120,300,2,3);
  gkQuay(K,lv,-1180,1000,-711,-1,1);
  // reeds on the bank, and a small boat in the haven
  if(!lv)for(let i=0;i<50;i++)K.bush(-690+40*siteRnd(i),-1050+2100*siteRnd(i+.4),7+6*siteRnd(i+.7),i,[0xb0a468,0x9a9a58,0xa8a066]);gkBoat(K,lv,-812,-420,Math.PI/2,90,0x2f4a5f,[0xe2e0d4]);
  gkCars(K,lv,600,-300,3,4,46);if(!lv)for(let i=0;i<30;i++)K.bush(800+40*siteRnd(i+.2),-850+1700*siteRnd(i+.5),7+6*siteRnd(i+.8),i,[0x8b9a5a,0x9a9a58,0x7d8f52]);gkQuay(K,lv,-890,880,784,1,1)}});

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
