/* ---------- battery storage: Blender battery yards on each site; roof light strips glow green while charging, amber while discharging ---------- */
const BATS={slots:[],meshes:[],led:null,ledSlots:[],state:null,err:null,lt:-9};
const batN=s=>clamp(Math.round(s.mw/60),2,9);
// where the substation and the battery blocks sit on a site's plot (local to the site group, before its scale)
function batPlace(s,g,L,sc){const{w,d,cols,rows}=L,cx=i=>-w/2+.27*sc+i*.46*sc,cz=j=>-d/2+.265*sc+j*.31*sc;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){if(i===0&&j===rows-1){BATS.slots.push({s,g,k:'sub',lx:cx(0),lz:cz(j),sc});g.add(mesh(box(.124*sc,.008*sc,.006*sc),SACC.bat,cx(0)+.06*sc,.031+.034*sc,cz(j)+.114*sc));continue}
  BATS.slots.push({s,g,k:'mod',lx:cx(i),lz:cz(j),sc,ph:hash(s.lon*7+i,s.lat+j)*6.28})}}
// simple stand-ins, swapped for the Blender models (parts/batteries.js) once unpacked
const BAT_SIMPLE={mod:[['cont',merge([-1,1].flatMap(r=>[-1,0,1].map(i=>rbox(.118,.034,.03,.006).clone().translate(i*.136,.017,r*.078))))],['skid',merge([-1,0,1].map(i=>new THREE.BoxGeometry(.046,.03,.026).translate(i*.136,.015,0)))],['led',merge([-1,1].flatMap(r=>[-1,0,1].map(i=>new THREE.BoxGeometry(.078,.002,.007).translate(i*.136,.035,r*.078))))]],
 sub:[['tx',new THREE.BoxGeometry(.07,.054,.046).translate(-.04,.027,-.02)],['build',new THREE.BoxGeometry(.12,.042,.056).translate(.06,.021,.085)]]};
function batMats(){const B=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 return{cont:toy(0xe8eae6,{roughness:.55,envMapIntensity:.25}),cdark:SM.dark,skid:SM.cladG,gravel:SM.gravel,conc:SM.conc,steel:SM.steel,tx:toy(0x5f6a73,{roughness:.6,metalness:.2,envMapIntensity:.2}),
  ins:toy(0x9b6b4b,{roughness:.5,envMapIntensity:.2}),wire:SM.dark,build:SM.conc,roof:SM.roof,win:SM.win,led:B}}
function batBuild(G){for(const m of BATS.meshes){scene.remove(m);m.dispose()}BATS.meshes=[];BATS.led=null;const mats=BATS.mats||(BATS.mats=batMats()),M=new THREE.Matrix4(),T=new THREE.Matrix4(),v=state.f.bat!==0;
 for(const k of['mod','sub']){const S=BATS.slots.filter(x=>x.k===k);if(!S.length)continue;
  for(const[mk,g]of G[k]){const m=new THREE.InstancedMesh(g,mats[mk]||SM.clad,S.length);m.frustumCulled=false;m.visible=v;m.userData.of={k:mk,S};
   if(mk!=='led'){m.castShadow=mk!=='gravel';m.receiveShadow=true}
   S.forEach((x,i)=>{x.g.updateMatrixWorld(true);T.makeTranslation(x.lx,.031,x.lz).multiply(M.makeScale(x.sc,x.sc,x.sc));m.setMatrixAt(i,M.multiplyMatrices(x.g.matrixWorld,T))});
   if(mk==='led'){BATS.led=m;BATS.ledSlots=S;S.forEach((x,i)=>m.setColorAt(i,new THREE.Color(0x4a545c)))}
   scene.add(m);BATS.meshes.push(m)}}
 BATS.lt=-9;if(CEL.on)celFlag()}
function buildBatteries(){if(!BATS.slots.length)return;batBuild(BAT_SIMPLE);batUpgrade()}
async function batUpgrade(){if(typeof BATT_GZ==='undefined')return;BATS.state='loading';
 try{const raw=Uint8Array.from(atob(BATT_GZ),c=>c.charCodeAt(0)),{G}=await lmGet(null,raw);batBuild(G);BATS.state='detailed'}
 catch(e){BATS.state='simple';BATS.err=String(e.message||e)}}
function batVis(){const v=!!state.f.bat;for(const m of BATS.meshes)m.visible=v}
// light strips: green and steady while charging, amber and pulsing while sending power to the grid (pulsing faster the harder it works), dim when idle.
// The steady/pulsing difference and the brightness gap (amber is much lighter) keep the two apart for red-green colour-blind visitors
const _bc=new THREE.Color(),BAT_DIS=new THREE.Color(0xffb02e),BAT_CH=new THREE.Color(0x1fa860),BAT_IDLE=new THREE.Color(0x4a545c);
function batTick(time,anim){const m=BATS.led;if(!m||!m.visible)return;if(!anim&&time-BATS.lt<1)return;BATS.lt=time;
 BATS.ledSlots.forEach((x,i)=>{const s=x.s,f=clamp((s.out||0)/(s.mw||1),-1,1),a=Math.abs(f);
  if(a<.02)_bc.copy(BAT_IDLE);else{const p=anim&&f>0?.55+.45*Math.sin(time*(1.6+4*a)+x.ph):1;_bc.copy(f>0?BAT_DIS:BAT_CH).multiplyScalar((.5+.5*Math.min(1,a*1.6))*p)}
  m.setColorAt(i,_bc)});m.instanceColor.needsUpdate=true}
// national figure: every battery unit Elexon lists (live), or the battery sites in a scenario
function batNational(){if(state.scen==='live'){if(!R.bat)return null;return R.bat.net}const B=SITES.filter(s=>s.t==='bat');return B.reduce((a,s)=>a+(s.out||0),0)}
function batStat(){const n=batNational();if(n==null)return'';const a=Math.abs(n);
 return`<div title="${state.scen==='live'?`Net output of ${R.bat.n} battery units listed by Elexon`:'Battery sites on the map, illustrative'}"><b>${gw(a)} GW</b>${a<50?'batteries idle':n>0?'batteries discharging':'batteries charging'}</div>`}
function batCard(s){const f=(s.out||0)/(s.mw||1);
 return`<p class="mute">${noFig(s)?`Elexon has no figure for this site ${isPast()?'at this time':'just now'}.`:Math.abs(f)<.02?isPast()?'Idle at this time.':'Idle right now.':f>0?'Sending stored power to the grid: the light strips pulse amber.':'Storing power from the grid: the light strips glow steady green.'} Batteries charge when power is plentiful, such as on windy or sunny spells and overnight, and send it back when demand is high, usually for an hour or two at full power.</p>`}
