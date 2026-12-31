"""Assemble index.html from template.html (data + logic) and the style parts in parts/."""
import os
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
t = open('template.html').read()
part = lambda n: open('parts/' + n).read()


def rep(x, y, cnt=1):
    global t
    assert t.count(x) == cnt, (x[:70], t.count(x))
    t = t.replace(x, y)


def swap(start, end, new):
    global t
    a = t.index(start); b = t.index(end)
    t = t[:a] + new + t[b:]


import re
for pat in [r"const pip=\(x,z,poly\).*\n", r"const onLand=.*\n", r"const elev=.*\n"]:
    t, n = re.subn(pat, '', t, count=1)
t = t.replace('/*DATA*/', part('hmap.js') + part('data.js') + part('placenames.js')).replace('/*LIVE*/', part('bmu.js') + part('live.js') + part('replay.js') + part('carbon.js') + part('share.js') + part('textview.js') + part('lite.js'))
t = part('head.html').replace('</style>', part('explore.css') + part('opening.css') + part('controls.css') + part('journey.css') + '</style>',1) + t[t.index('<script src="https://cdnjs'):]
swap('/* ---------- renderer', '/* ---------- hex terrain', part('render.js') + part('cel.js') + part('lowpoly.js') + part('sky.js'))
swap('/* ---------- hex terrain', '/* ---------- station models', part('terrain.js'))

# station models: rounded boxes, smooth lathes, hex bases with a coloured lip
a = t.index('/* ---------- station models'); b = t.index('/* ---------- cities')
sm = t[a:b].replace('new THREE.BoxGeometry(', 'rb(')
sm = sm.replace("new THREE.LatheGeometry([[.42,0],[.35,.3],[.3,.6],[.3,.8],[.32,1]].map(([a,b])=>new THREE.Vector2(a,b)),10)",
                "new THREE.LatheGeometry([[.42,0],[.36,.25],[.31,.55],[.3,.8],[.33,1]].map(([a,b])=>new THREE.Vector2(a,b)),28)")
sm = sm.replace("new THREE.SphereGeometry(.4*sc,10,6,0,Math.PI*2,0,Math.PI/2)", "new THREE.SphereGeometry(.4*sc,28,14,0,Math.PI*2,0,Math.PI/2)")
old_base = sm[sm.index('function nearestTile('):sm.index('function buildSite(')]
sm = sm.replace(old_base, '''function base(g,x,z,r,t){let y=groundY(x,z);for(let a=0;a<6;a++)y=Math.max(y,groundY(x+Math.cos(a)*r*.8,z+Math.sin(a)*r*.8));
 g.position.y=y+.02;
 g.add(mesh(hexCap(r,.06,.04,40),M.slab,0,.1,0,false),mesh(hexCap(r*1.06,.05,.04,40),TM[t],0,.01,0,false));
 g.add(mesh(new THREE.CylinderGeometry(r,r*1.02,2,40).translate(0,-1.05,0),M.earth,0,0,0,false))}
const rb=(w,h,d)=>rbox(w,h,d,Math.min(.07,w/4,h/4,d/4)).translate(0,-h/2,0);
''')
for x, y in [
    ("g.add(mesh(new THREE.CylinderGeometry(.06*sc,.08*sc,1.2*sc,6),M.grey,sx*sc,.6*sc+.1,-.4*sc));",
     "g.add(mesh(new THREE.CylinderGeometry(.06*sc,.08*sc,1.2*sc,14),M.white,sx*sc,.6*sc+.1,-.4*sc),mesh(new THREE.CylinderGeometry(.066*sc,.066*sc,.18*sc,14),M.red,sx*sc,1.05*sc+.1,-.4*sc));"),
    ("new THREE.CylinderGeometry(.05,.05,.4,4)", "new THREE.CylinderGeometry(.05,.05,.4,10)"),
    ("const tG=new THREE.CylinderGeometry(.04,.06,1.25,4);", "const tG=new THREE.CylinderGeometry(.035,.06,1.25,10);"),
    ("const tm=std(0xffffff,{emissive:0x8a8a8a}),", "const tm=toy(0xffffff,{roughness:.25}),"),
    ("const b=new THREE.BoxGeometry(.06,.6,.02);", "const b=new THREE.CylinderGeometry(.015,.04,.6,6);"),
]:
    sm = sm.replace(x, y)
t = t[:a] + sm + t[b:]
a = t.index('const towerGeo='); b = t.index('const _m=new THREE.Matrix4()')
t = t[:a] + part('stations.js') + part('sitekit.js') + part('pembroke.js') + part('staythorpe.js') + part('gaskit.js') + part('marchwood.js') + part('gassites.js') + part('turbines.js') + part('wind.js') + part('batteries.js') + part('battery.js') + part('imex.js') + part('street.js') + part('home.js') + part('machine.js') + part('tour.js') + part('ride.js') + t[b:]
rep("else if(s.t==='ic')s.out=s.mw*ic/icCap;", "else if(s.t==='ic')s.out=s.mw*ic/icCap;else if(s.t==='bat')s.out=s.mw*(sc.bat||0);")
rep("if(S_.sub==='ps'&&out<0)outTxt=`${fmt(-out)} MW pumping uphill`;", "if(S_.sub==='ps'&&out<0)outTxt=`${fmt(-out)} MW pumping uphill`;if(S_.t==='bat'&&!noFig(S_))outTxt=Math.abs(out)<1?'Idle':out>0?`${fmt(out)} MW discharging`:`${fmt(-out)} MW charging`;")
t, n = re.subn(r"function spinTurbines\(time,speed\)\{.*\n.*\n", '', t, count=1); assert n == 1
rep("spinTurbines(time,(state.wind/100)*4.5)}else if(frame===1)spinTurbines(0,0);", "}spinTurbines(time,anim);")
rep("${S_.note?`<p>${esc(S_.note)}</p>`:''}", "${S_.t==='off'||S_.t==='on'?windCard(S_):''}${S_.note?`<p>${esc(S_.note)}</p>`:''}${S_.t==='bat'?batCard(S_):''}")
rep("<div><b>${windP.toFixed(0)}%</b>wind</div>", "<div><b>${windP.toFixed(0)}%</b>wind share</div>${batStat()}")
# step 8: imports and exports panel (button in the bottom bar); live text on the country labels
rep(" liveStatus();renderCard();", " icLabels();icPanel();tourText();menuWind();liveStatus();renderCard();")
# step 9: household comparison on station cards; rooftop solar note on the demand figure
rep('<div class="meter" style="--c:${T.c}"><i style="width:${pct.toFixed(0)}%"></i></div>', '<div class="meter" style="--c:${T.c}"><i style="width:${pct.toFixed(0)}%"></i></div>${out>=20&&S_.status!==\'closed\'&&S_.status!==\'build\'?`<div class="kv" title="Based on a typical home using 2,500 kWh a year (Ofgem)"><span>Average use of</span><b>about ${homes(out)} homes</b></div>`:\'\'}')
rep("<div><b>${gw(R.demand)} GW</b>demand</div>", "<div title=\"Power taken from the grid. Rooftop solar isn’t counted: homes using their own panels simply take less.\"><b>${gw(R.demand)} GW</b>demand</div>")
rep("for(const s of SITES.filter(s=>s.t==='ic'))addLabel(s.country,'country',new THREE.Vector3(s.cx,.5,s.cz),90,show(z=>state.f.ic&&z<170?1:0));", "for(const L of icByCountry())IMEX.lbl.push([L,addLabel(L[0].country,'country',new THREE.Vector3(L.reduce((a,s)=>a+s.cx,0)/L.length,.5,L.reduce((a,s)=>a+s.cz,0)/L.length),90,show(z=>state.f.ic&&z<170?1:0))]);icLabels();")
rep("const cand={...bt,wind:bt.off+bt.on};", "windChip();const cand={...bt,wind:bt.off+bt.on};")
rep("for(const k in turbMesh){turbMesh[k].tower.visible=turbMesh[k].rotor.visible=!!state.f[k]}", "turbVis();batVis();")
rep("/* ---------- station models: one hex base per site, rim in the source's colour ---------- */", "")
swap('/* ---------- cities', '/* ---------- cables', part('towns.js') + part('landmarks.js'))

# lines: soft shading, toy colours, rounder tubes
rep("attribute vec3 ctr;uniform float uR,uPix,uMin;varying vec2 vUv;", "attribute vec3 ctr;uniform float uR,uPix,uMin;varying vec2 vUv;varying vec3 vN;")
rep("vUv=uv;gl_Position=projectionMatrix", "vUv=uv;vN=normal;gl_Position=projectionMatrix")
rep("uniform vec3 uCol;uniform float uRep,uOff,uDash,uFlow,uDim;varying vec2 vUv;", "uniform vec3 uCol;uniform float uRep,uOff,uDash,uFlow,uDim;varying vec2 vUv;varying vec3 vN;")
rep("gl_FragColor=vec4(uCol*(uDim+(1.-uDim)*p)+p*.12,1.);",
    "float l=.62+.38*max(dot(normalize(vN),normalize(vec3(-.4,.85,.5))),0.);gl_FragColor=vec4((uCol*(uDim+(1.-uDim)*p)+p*.18)*l+pow(max(vN.y,0.),8.)*.25,1.);")
rep("const STYLE={oh:{c:0xf4e7c1,dash:0},ug:{c:0xe08a4b,dash:1},ss:{c:0x4fd6e8,dash:1}};", "const STYLE={oh:{c:0xfff6dc,dash:0},ug:{c:0xf0843f,dash:1},ss:{c:0x18bcd6,dash:1}};")
rep("new THREE.TubeGeometry(curve,Math.max(6,Math.ceil(len*(style==='ug'?7:3))),1,4,false)", "new THREE.TubeGeometry(curve,Math.max(6,Math.ceil(len*(style==='ug'?7:3))),1,style==='ug'?5:8,false)")
rep("const pm=std(0x7c838b,{metalness:.3}),m=new THREE.Matrix4();", "const pm=toy(0x9aa3ab,{roughness:.5}),m=new THREE.Matrix4();")
rep("const sg=new THREE.CylinderGeometry(.3,.3,.14,6).translate(0,.07,0),sm=std(0xa7acb0),tg=new THREE.BoxGeometry(.2,.2,.2).translate(0,.24,0);",
    "const sg=hexCap(.3,.05,.04,24).translate(0,.13,0),sm=toy(0xd9dde0),tg=rbox(.22,.22,.22,.05).translate(0,.13,0);")

# lighting moods
a = t.index('const MOODS='); b = t.index('\n', a)
t = t[:a] + "const MOODS={day:{sky:0xcfe3ea,hemi:.34,sun:1.25,sc:0xffe0b0,sp:[-95,48,45],em:0,sea:0x3fb7dd},dusk:{sky:0xf4c6a5,hemi:.32,sun:.8,sc:0xffbf8a,sp:[-80,40,15],em:.6,sea:0x3a9fca},night:{sky:0x24386a,hemi:.3,sun:.4,sc:0xa9c2ff,sp:[40,70,-30],em:1.2,sea:0x2a5f9a}};" + t[b:]

# steam: soft round puffs
rep("const sc=document.createElement('canvas');sc.width=sc.height=16;{const g=sc.getContext('2d');g.fillStyle='#fff';g.fillRect(3,3,10,10);g.fillRect(1,5,14,6);g.fillRect(5,1,6,14)}",
    "const sc=document.createElement('canvas');sc.width=sc.height=64;{const g=sc.getContext('2d'),gr=g.createRadialGradient(32,32,4,32,32,30);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.6,'rgba(255,255,255,.8)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}")
rep("const steamTex=new THREE.CanvasTexture(sc);steamTex.magFilter=THREE.NearestFilter;", "const steamTex=new THREE.CanvasTexture(sc);")

# state: collapsible panels + tilt-shift toggle
rep("labels:'key',flow:true,heat:false};", "labels:'key',flow:true,heat:false,tilt:true,ui:{hud:hudStart(),bar:true}};")
rep(" $('layersBtn').onclick=()=>toggle('layers');",
    " $('tilt').onchange=e=>{state.tilt=e.target.checked;snap()};\n $('hudMin').onclick=()=>{state.ui.hud=!state.ui.hud;syncUI();snap()};$('barMin').onclick=()=>{state.ui.bar=!state.ui.bar;syncUI();snap()};\n $('cardMin').onclick=()=>{const m=$('card').classList.toggle('min');$('cardMin').textContent=m?'▾':'▴';$('cardMin').setAttribute('aria-expanded',!m)};\n $('layersBtn').onclick=()=>toggle('layers');")
rep(" $('lblMode').value=state.labels;",
    " $('hudBody').hidden=!state.ui.hud;$('hudMin').textContent=state.ui.hud?'▴':'▾';$('hudMin').setAttribute('aria-expanded',state.ui.hud);$('hudMin').setAttribute('aria-label',state.ui.hud?'Collapse panel':'Expand panel');\n $('bar').classList.toggle('min',!state.ui.bar);$('barMin').textContent=state.ui.bar?'▾':'▴ Stats';$('barMin').setAttribute('aria-expanded',state.ui.bar);$('tilt').checked=state.tilt;\n $('lblMode').value=state.labels;")
rep("if(typeof state.labels!=='string')state.labels='key';",
    "if(typeof state.labels!=='string')state.labels='key';if(!state.ui)state.ui={hud:hudStart(),bar:true};if(state.tilt===undefined)state.tilt=true;")

# boot: full-resolution sizing and the tilt-shift passes
a = t.index(" const resize=()=>{"); b = t.index("\n", a)
t = t[:a] + " const resize=()=>{const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);rtA.setSize(w*DPR,h*DPR);rtB.setSize(w*DPR,h*DPR);if(CEL.on)celSize();tilt.uniforms.res.value.set(w*DPR,h*DPR);camera.aspect=w/h;camera.updateProjectionMatrix();U_PIX.value=2*Math.tan(camera.fov*DEG/2)/h};" + t[b:]
rep("renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(postScene,postCam);",
    "if(state.tilt){renderer.setRenderTarget(rtA);renderer.render(scene,camera);tilt.uniforms.t.value=rtA.texture;tilt.uniforms.dir.value.set(1,0);tilt.uniforms.fin.value=0;renderer.setRenderTarget(rtB);renderer.render(postScene,postCam);\n   tilt.uniforms.t.value=rtB.texture;tilt.uniforms.dir.value.set(0,1);tilt.uniforms.fin.value=1;renderer.setRenderTarget(null);renderer.render(postScene,postCam)}else{renderer.setRenderTarget(null);renderer.render(scene,camera)}")
rep("sp.position.set(e.pos.x+t*.8*e.sz,e.pos.y+t*2.2*e.sz,e.pos.z-t*.4);const s=(.3+t*1.1)*e.sz;sp.scale.set(s,s,s);sp.material.opacity=a*(1-t)*.75;",
    "sp.position.set(e.pos.x+t*.7*e.sz,e.pos.y+t*2*e.sz,e.pos.z-t*.3);const s=(.35+t*1.2)*e.sz;sp.scale.set(s,s,s);sp.material.opacity=a*(1-t)*.9;")
rep("pylons.mesh.visible=!!state.lf.oh&&zoom<75;", "pylons.mesh.visible=!!state.lf.oh&&zoom<90;")
rep("else select({city:Object.assign(c,{foot:1.1,y:groundY(c.x,c.z)})});\n  }}",
    "else select({city:Object.assign(c,{foot:1.1,y:groundY(c.x,c.z)})});\n  }}\n for(const c of XTOWNS){const w=c[3];const L=addLabel(c[0],'city',new THREE.Vector3(c.x,c.top,c.z),100+w*10,z=>state.labels==='off'?0:w>=(z>120?2:z>80?1:z>50?.55:state.labels==='all'?0:.3)?1:0);L.el.onclick=()=>placeGo([c[0],c[1],c[2],c[0]==='Dublin'?2:1],false)}")
rep("if(mode==='oh'){const pts=resample(poly,2.4)", "if(mode==='oh'){const pts=ohPts(poly)")
rep(" buildCities();\n", " buildCities();plazaNodes();\n")
# grid equipment: fine silver conductors, lattice pylons, cables on the ground and sea floor, substation compounds
rep("uniform vec3 uCol;uniform float uRep,uOff,uDash,uFlow,uDim;varying vec2 vUv;varying vec3 vN;", "uniform vec3 uCol,uGlow;uniform float uRep,uOff,uDash,uFlow,uDim;varying vec2 vUv;varying vec3 vN;")
rep("gl_FragColor=vec4((uCol*(uDim+(1.-uDim)*p)+p*.18)*l+pow(max(vN.y,0.),8.)*.25,1.);", "gl_FragColor=vec4(uCol*l*(uDim+(1.-uDim)*p)+p*uGlow*.55+pow(max(vN.y,0.),8.)*.18*uCol,1.);")
rep("uFlow:{value:1},uDim:{value:.78}}", "uFlow:{value:1},uDim:{value:.85},uGlow:{value:new THREE.Color()}}")
rep("const STYLE={oh:{c:0xfff6dc,dash:0},ug:{c:0xf0843f,dash:1},ss:{c:0x18bcd6,dash:1}};", "const STYLE={oh:{c:0xd3d6d1,g:0xffffff,dash:0},ug:{c:0xff9434,g:0xffc27a,dash:1,edge:1},ss:{c:0xffe873,g:0xfff3c0,dash:0,edge:2}};")
# v0.13: sea cables thinner than land lines
rep("function tubePart(pts,style,r,minPx,owner){", "function tubePart(pts,style,r,minPx,owner){if(style==='ss'){r*=.6;minPx*=1.6}if(style==='ug')minPx*=1.5;")
rep("m.uniforms.uDash.value=STYLE[style].dash;", "m.uniforms.uDash.value=STYLE[style].dash;m.uniforms.uGlow.value=new THREE.Color(STYLE[style].g);")
rep("const pts=resample(poly,mode==='ug'?.15:.6),", "const pts=resample(poly,.15),")
rep("const y=(x,z,land)=>land?groundY(x,z)+.06:-.14;", "const y=(x,z,land)=>land?Math.max(0,groundY(x,z),groundY(x+.07,z),groundY(x-.07,z),groundY(x,z+.07),groundY(x,z-.07))+(gkUnder.some(f=>f(x,z))?-.08:.04):Math.min(groundY(x,z)+.03,-.06);")
rep("L.parts=route([[A.x,A.z],[B.x,B.z]],L.mode,kv===400?.11:.065,kv===400?2.2:1.2,{line:L});", "L.parts=route([[A.x,A.z],[B.x,B.z]],L.mode,kv===400?.062:.03,kv===400?2.4:1.1,{line:L});")
rep("L.parts=route(poly,'dc',.1,1.8,{line:L});", "L.parts=route(poly,'dc',.06,1.5,{line:L});")
rep("s.parts=route([[s.x,s.z],[n.x,n.z]],'dc',.06,1,{site:s})", "s.parts=route([[s.x,s.z],[n.x,n.z]],'dc',.04,.9,{site:s})")
rep("s.parts=[...route([[s.cx,s.cz],[s.x,s.z]],'dc',.08,1.5,{site:s}),...route([[s.x,s.z],[n.x,n.z]],'ug',.06,1,{site:s})]", "s.parts=[...route([[s.cx,s.cz],[s.x,s.z]],'dc',.05,1.2,{site:s}),...route([[s.x,s.z],[n.x,n.z]],'ug',.04,.9,{site:s})]")
rep("P3.push([(x+x2)/2,(ys[i]+ys[i+1])/2-.16,(z+z2)/2])", "P3.push([(x+x2)/2,(ys[i]+ys[i+1])/2-.22,(z+z2)/2])")
a = t.index(" const pg=merge([new THREE.CylinderGeometry(.02,.08,1,4)"); b = t.index("scene.add(pylons.mesh);", a) + len("scene.add(pylons.mesh);")
t = t[:a] + " const pg=pylonGeo(),pm=toy(0x8e959a,{roughness:.55,metalness:.3,envMapIntensity:.3}),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();\n pylonThin();pylons.mesh=new THREE.InstancedMesh(pg,pm,pylons.length);pylons.mesh.castShadow=true;pylons.forEach(([x,y,z,h,big,yaw],i)=>{const s=(big?1.25:1)*SIZE.pylon;m.compose(new THREE.Vector3(x,y,z),q.setFromEuler(e.set(0,yaw||0,0)),new THREE.Vector3(s,h,s));pylons.mesh.setMatrixAt(i,m)});scene.add(pylons.mesh);" + t[b:]
rep("if(isLand(x,z))pylons.push([x,groundY(x,z),z,ys[i]-groundY(x,z),r>.09]);", "if(isLand(x,z)&&!onPlot(x,z)){const[px,pz]=pts[Math.min(i+1,pts.length-1)],[qx,qz]=pts[Math.max(i-1,0)];pylons.push([x,groundY(x,z),z,ys[i]-groundY(x,z),r>.04,Math.atan2(px-qx,pz-qz)])}")
a = t.index(" const sg=hexCap(.3,.05,.04,24)"); b = t.index("n.y=y}", a)
t = t[:a] + """ const SG=subGeos(),grav=toy(0xb7b1a3,{roughness:1,envMapIntensity:.04}),sm=[toy(0xa59f92,{roughness:.95}),grav,toy(0xa59f92)],dk=toy(0x4a5157,{roughness:.7}),st=toy(0x9aa1a6,{roughness:.45,metalness:.35}),hut=toy(0xd9d4c8,{roughness:.85});
 const SMAT={slab:SM.conc2,lawn:SM.lawn,grav,fence:st,dark:dk,white:SM.white,steel:st,hut,win:SM.win,roof:SM.roof};
 const subs=SG.map(([k,g])=>[g,SMAT[k]]).map(([g,mt])=>{const im=new THREE.InstancedMesh(g,mt,nodeList.length);im.castShadow=im.receiveShadow=true;scene.add(im);return im});
 const sm4=new THREE.Matrix4(),sq=new THREE.Quaternion(),se=new THREE.Euler(),sv=new THREE.Vector3(1,1,1).multiplyScalar(SIZE.sub);
 for(const n of nodeList){const y=subY(n);
  sm4.compose(new THREE.Vector3(n.x,y,n.z),sq.setFromEuler(se.set(0,subRot(n),0)),sv);subs.forEach(im=>im.setMatrixAt(n.i,sm4));
  const h=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,1.1,6).translate(0,.35,0),hitMat);h.position.set(n.x,y,n.z);h.userData.node=n;scene.add(h);hits.push(h);""" + t[b:]
a = t.index('/* ---------- cables and lines ---------- */')
t = t[:a] + part('grid.js') + part('joins.js') + t[a:]
# night lighting: continuous time of day from the viewer's clock, night lights, dimmer lines at night
a = t.index('const MOODS='); b = t.index('\n', t.index('function setMood(', a))
t = t[:a] + part('night.js') + part('weather.js') + t[b:]
rep("const lineMat=new THREE.ShaderMaterial({uniforms:{", "const U_AMB={value:1},U_NIGHT={value:0};\nconst lineMat=new THREE.ShaderMaterial({uniforms:{uAmb:U_AMB,")
rep("const m=lineMat.clone();m.uniforms.uPix=U_PIX;", "const m=lineMat.clone();m.uniforms.uPix=U_PIX;m.uniforms.uAmb=U_AMB;")
rep("uniform vec3 uCol,uGlow;uniform float uRep,uOff,uDash,uFlow,uDim;", "uniform vec3 uCol,uGlow;uniform float uRep,uOff,uDash,uFlow,uDim,uAmb;")
rep("gl_FragColor=vec4(uCol*l*(uDim+(1.-uDim)*p)+p*uGlow*.55+pow(max(vN.y,0.),8.)*.18*uCol,1.);", "float nt=1.-uAmb;gl_FragColor=vec4(uCol*l*uAmb*(uDim+(1.-uDim)*p)+p*uGlow*(.55+nt)+uGlow*nt*.16+pow(max(vN.y,0.),8.)*.18*uCol*uAmb,1.);")
rep("  if(selected&&selected.kv!==undefined)", "  stepTod(dt);stepWeather();stepNight(time);\n  if(selected&&selected.kv!==undefined)")
rep(" buildUI();syncUI();applyFilters();setMood(SCEN[state.scen].mood);update();", " buildNight();buildSky();buildWeather();buildUI();buildReplay();buildCI();buildShare();buildTV();buildLite();syncUI();applyFilters();setMood();setWeather();update();setInterval(setMood,60e3);")
rep("heat:false,tilt:true,", "heat:false,tilt:true,tod:'auto',wx:'off',")
rep("if(state.tilt===undefined)state.tilt=true;", "if(state.tilt===undefined)state.tilt=true;if(!TOD_FIXED[state.tod])state.tod='auto';if(!WX_PRESETS[state.wx])state.wx='off';")
rep(" $('tilt').onchange=e=>{state.tilt=e.target.checked;snap()};", " $('tilt').onchange=e=>{state.tilt=e.target.checked;snap()};\n $('todMode').onchange=e=>{state.tod=e.target.value;setMood();snap()};$('wxMode').onchange=e=>{state.wx=e.target.value;setWeather();snap()};")
rep("$('tilt').checked=state.tilt;", "$('tilt').checked=state.tilt;$('todMode').value=state.tod;$('wxMode').value=state.wx;")
# performance: merge each station's static parts per material, skip drawing invisible hit targets and faded steam
rep("hitMat=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});", "hitMat=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,visible:false});")
rep("function buildSite(s){", part('perf.js')+part('smooth.js')+part('outline.js')+"function buildSite(s){")
rep("addEventListener('resize',resize);resize();", "addEventListener('resize',resize);resize();renderer.shadowMap.autoUpdate=false;")
rep("renderer.setAnimationLoop(()=>{const dt=Math.min(.05,clock.getDelta());time+=dt;frame++;", "renderer.setAnimationLoop(()=>{const dt=Math.min(.05,clock.getDelta());if(TV.open||LITE.on)return;time+=dt;frame++;shadeTick();")
rep("else if(S_.city){const c_=S_.city;", "else if(CITIES.includes(S_)){const c_=S_;")
# performance 2: batched lines, per-type station meshes, steam particles, adaptive quality
t=re.sub(r"const m=lineMat\.clone\(\);.*?\n const me=new THREE\.Mesh\(g,m\);me\.frustumCulled=false;scene\.add\(me\);\n", "", t, count=1, flags=re.S)
# v0.14: lines keep one thickness on screen at every zoom (only a hair's breadth of real size), overhead ones hang from the pylons' arms
rep("L.mode,kv===400?.062:.03,kv===400?2.4:1.1,{line:L});", "L.mode,kv===400?.062:.03,kv===400?2.8:1.7,{line:L});")
rep("return[tubePart(P3,'oh',r,minPx,owner)]}", "const T=tubePart(P3,'oh',r,minPx,owner);T.g.dispose();T.g=ohTube(pts,ys,r>.04);return[T]}")
rep("return{m:me,h,style,len}}", "return{g,h,style,len,r:.004,minPx,col:new THREE.Color(STYLE[style].c),off:0,flow:1,vis:true,xz:pts.map(p=>[p[0],p[2]])}}")
rep("p.m.material.uniforms.uCol.value.setHex(0x7d8a90);p.m.material.uniforms.uFlow.value=0", "p.col.setHex(0x7d8a90);p.flow=0")
rep("p.m.visible=p.h.visible=", "p.vis=p.h.visible=", 2)
rep("const u=p.m.material.uniforms;if(state.heat)loadColor(Math.abs(l.flow)/l.rating,u.uCol.value);else u.uCol.value.setHex(STYLE[p.style].c)", "if(state.heat)loadColor(Math.abs(l.flow)/l.rating,p.col);else p.col.setHex(STYLE[p.style].c)")
rep("for(const p of l.parts)p.m.material.uniforms.uOff.value+=v}", "for(const p of l.parts)p.off+=v}")
rep("for(const p of s.parts)p.m.material.uniforms.uOff.value+=s.t==='ic'?-v:v}", "for(const p of s.parts)p.off+=s.t==='ic'?-v:v}")
rep("buildTurbines();buildLines();buildNature(terr);", "buildTurbines();buildLines();buildNature(terr);buildBlobs(terr);buildLineBatches();mergeByType();")
rep(" for(const e of emitters)for(let i=0;i<4;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:steamTex,transparent:true,depthWrite:false,opacity:0}));sp.userData.ph=i/4;scene.add(sp);e.parts.push(sp)}", " STEAM=buildSteam(steamTex);")
t, n = re.subn(r"  for\(const e of emitters\)\{const a=state\.f\[e\.site\.t\].*?\n", "  stepSteam(anim,time);\n", t, count=1); assert n==1
rep("  stepTod(dt);stepWeather();stepNight(time);", "  syncLines();watchQuality();stepTod(dt);stepWeather();stepNight(time);")
rep("const DPR=Math.min(devicePixelRatio,2);", "let DPR=Math.min(devicePixelRatio,2);")
rep("  if(state.tilt){renderer.setRenderTarget(rtA)", "  if(state.tilt&&!Q.noTilt){renderer.setRenderTarget(rtA)")
rep("for(const s of SITES)s.group.visible=!!state.f[s.t];", "for(const s of SITES)s.group.visible=!!state.f[s.t];for(const k in TG)TG[k].visible=!!state.f[k];")
rep("heat:false,tilt:true,tod:'auto',wx:'off',", "heat:false,tilt:true,tod:'auto',wx:'off',quality:'auto',")
rep("setMood();setWeather();update();", "setMood();setWeather();setQuality(state.quality);update();")
# interface: lean top panel, search, sky chip, layers with key, bottom sheets, first-visit hint
swap('/* ---------- UI ---------- */', 'const allParts=', part('ui.js') + '\n' + part('explore.js'))
rep("b.innerHTML=h}", "b.innerHTML=h;cardDeco()}")
rep("if(e.key==='Escape'){select(null);toggle('layers',false);toggle('help',false)}", "if(e.key==='Escape')escUI()")
rep("el.className=fresh?'on':'';", "el.className=fresh?'on':'';$('liveDot').className=el.className;")
# live weather by default
rep("tod:'auto',wx:'off',", "tod:'auto',wx:'live',")
# station cards: say where live output comes from
rep("(S_.t==='ic'?'<p class=\"mute\">Live flow on this link from Elexon.</p>':`<p class=\"mute\">Live national ${esc(T.name.toLowerCase())} output, shared across sites by capacity.</p>`)",
 "(S_.t==='ic'?'<p class=\"mute\">Live flow on this link from Elexon.</p>':S_.units?`<div class=\"kv\"><span>Units running</span><b>${unitWords(S_)}</b></div><p class=\"mute\">Live from Elexon unit data: each unit's declared output for this half-hour, updated with any National Grid instruction in force.${VIEW&&VIEW.filled?' Here it’s worked out from the half-hourly figures either side.':''}</p>`:noFig(S_)?`<p class=\"mute\">Elexon’s figure for this site hasn’t arrived, so the map can’t say whether it’s running. It tries again every five minutes.</p>`:S_.miss?`<p class=\"mute\">Estimated: this station’s own figure hasn’t arrived from Elexon, so it gets a share of what the other ${esc(T.name.toLowerCase())} stations leave of the national total.</p>`:S_.status==='build'||S_.status==='closed'?'':`<p class=\"mute\">Estimated: no unit-level data for ${S_.cl||S_.t==='sol'?'these sites':'this station'}, so ${S_.t==='sol'?'it gets a share of the estimated national solar output by capacity':`it's shown running at the average rate of ${esc(T.name.toLowerCase())} stations that have it`}.</p>`)")
# full mix from the stats bar
rep(" const windP=(bt.off+bt.on)/gen*100,ic=R.ic;", " renderMix();const windP=(bt.off+bt.on)/gen*100,ic=R.ic;")
rep("if(state.scen!=='live'){el.hidden=true;return}", "if(state.scen!=='live'){el.hidden=true;$('liveDot').className='';return}")
rep('<div class="kv"><span>Output now</span>','<div class="kv"><span>${asOf(\'Output\',S_)}</span>')
rep("function syncUI(){","function syncUI(){if(typeof rpSync==='function')rpSync();")
rep("const ls=ray.intersectObjects(lineHits.filter(h=>h.visible),false);return ls.length?ls[0].object.userData:null}","const ls=ray.intersectObjects(lineHits.filter(h=>h.visible),false);return ls.length?ls[0].object.userData:ciPick()}")
rep("selected=p?(p.site||p.node||p.line||p.city):null","selected=p?(p.site||p.node||p.line||p.city||p.region):null")
rep("let h='';const S_=selected;\n if(S_.mw!==undefined&&S_.t){","let h='';const S_=selected;\n if(S_.ci)h=ciCard(S_);else if(S_.mw!==undefined&&S_.t){")
rep("${R.b6>=0?'Scotland → England':'England → Scotland'}</div>`;","${R.b6>=0?'Scotland → England':'England → Scotland'}</div>${ciStat()}`;")
rep("heat:false,tilt:true,tod:'auto',wx:'live',","heat:true,ci:false,tilt:true,tod:'auto',wx:'live',")
rep(" const terr=buildTerrain();"," const LINK=parseLink();linkSettings(LINK);if(!LINK&&['day','night'].includes(openingSky))state.tod=openingSky;\n const terr=buildTerrain();")
rep("controls.target.set(-1,0,-6);controls.update();\n homeView();","controls.target.set(-1,0,-6);controls.update();\n if(!linkView(LINK))openingView();")
# illustrated style: its own render path (no tilt blur), a setting, and a link parameter
rep("  if(state.tilt&&!Q.noTilt){renderer.setRenderTarget(rtA)", "  skyTick();zoomTick();if(CEL.on&&performance.now()-CEL.t>1e3){CEL.t=performance.now();celFlag()}\n  if(LP.on&&performance.now()-LP.t>1e3){LP.t=performance.now();lpFlat(true)}\n  if(CEL.on){celRender()}else if(state.tilt&&!Q.noTilt&&!LP.on){renderer.setRenderTarget(rtA)")
rep("heat:true,ci:false,tilt:true,", "heat:true,ci:false,style:'mini',tilt:true,")
rep("if(state.tilt===undefined)state.tilt=true;", "if(state.tilt===undefined)state.tilt=true;if(state.style==='flat')state.style='cel';if(state.style!=='cel')state.style='mini';")
rep("buildTV();buildLite();", "buildTV();buildLite();setStyle(state.style,true);")
rep(" $('tilt').onchange=e=>{state.tilt=e.target.checked;snap()};", " $('tilt').onchange=e=>{state.tilt=e.target.checked;snap()};$('styleMode').onchange=e=>setStyle(e.target.value);")
rep(" SITES.forEach(s=>{buildSite(s);"," declump();nodesOut();flattenSites();clearYards();SITES.forEach(s=>{buildSite(s);")
rep("if(!s.n)s.n=nearestNode(s.x,s.z).id});", "if(!s.n)s.n=nearestNode(s.x,s.z).id});TERG.computeVertexNormals();packNormals(TERG);")
assert 'tiles.' not in t, 'hex tiles left'
assert 'postScene' in t and 'PX=' not in t, 'leftover pixel code'
rep("buildLineBatches();mergeByType();", "buildLineBatches();mergeByType();buildBatteries();buildHome();")
# saved shadows, nothing drawn off screen and a steady pace while moving (smooth.js)
a = t.index("  if(CEL.on){celRender()}else if(state.tilt"); b = t.index("  updateLabels()});", a)
t = t[:a] + "  glide();if(CEL.on)celRender();else drawMap();outline();\n" + t[b:]
rep("renderer.setAnimationLoop(()=>{const dt=", "shadeSetup();bandsBuild();\n renderer.setAnimationLoop(SMOOTH.loop=()=>{if(glGone())return;const dt=")
open('../index.html', 'w').write(t)
print('ok', len(t))
