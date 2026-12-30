// ---------- how every site joins the grid ----------
// Gas, nuclear, biomass and hydro stations go overhead; wind, solar and batteries by buried cable. The routes are illustrative.
const JOIN_OH=new Set(['gas','nuc','bio','hyd']),SUB_H=.29*SIZE.sub,JOIN_Y=new Map(),jKey=(x,z)=>x.toFixed(3)+','+z.toFixed(3);
const subY=n=>{let y=groundY(n.x,n.z);for(const[a,b]of[[.3,0],[-.3,0],[0,.25],[0,-.25]])y=Math.max(y,groundY(n.x+a,n.z+b));return Math.max(y,.1)};
const subRot=n=>hash(n.x,n.z)*Math.PI;
// a substation that would be hidden inside a station moves to the nearest clear ground beside it. The place used for
// distances stays (hx, hz), so moving the model never changes the power-flow figures or which town a substation feeds
function nodesOut(){const S=SITES.filter(s=>s.x0!==undefined).map(s=>({s,L:siteLayout(s,s.sc0),a:siteRot(s)})).filter(q=>q.L),m=.3*SIZE.sub+.12;
 const inside=(x,z,k)=>S.find(({s,L,a})=>{const c=Math.cos(a),n=Math.sin(a),dx=x-s.x0,dz=z-s.z0;return Math.abs(dx*c-dz*n)<(L.round||L.w/2)+k&&Math.abs(dx*n+dz*c)<(L.round||L.d/2)+k});
 const dry=(x,z)=>[[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].every(([a,b])=>groundY(x+a,z+b)>.1);
 for(const n of nodeList){n.hx=n.x;n.hz=n.z}
 for(const n of nodeList){if(!inside(n.x,n.z,m*.8))continue;
  for(let i=1;i<1600;i++){const r=.075*Math.sqrt(i),x=n.hx+r*Math.cos(i*2.39996),z=n.hz+r*Math.sin(i*2.39996);
   if(inside(x,z,m)||!dry(x,z)||PLAZAS.some(p=>Math.hypot(p.x-x,p.z-z)<p.R+.35)||nodeList.some(o=>o!==n&&Math.hypot(o.x-x,o.z-z)<.75))continue;n.x=x;n.z=z;break}}}
const nodeLen=(A,B)=>Math.hypot(A.hx-B.hx,A.hz-B.hz);
// where a site's link starts: the plot's edge facing the substation, the nearest turbine, or the nearest row of panels
function joinStart(s,n){const near=L=>L.reduce((b,p)=>Math.hypot(p[0]-n.x,p[1]-n.z)<Math.hypot(b[0]-n.x,b[1]-n.z)?p:b);
 if(s.t==='on'){const T=turb.on.filter(t=>t.site===s).map(t=>[t.x,t.z]);return T.length?near(T):[s.x,s.z]}
 if(s.t==='sol')return near(s.rows.map(([u,v])=>[s.x+u,s.z+v]));
 const L=siteLayout(s,s.sc),a=s.group.rotation.y,c=Math.cos(a),q=Math.sin(a),dx=n.x-s.x,dz=n.z-s.z,u=dx*c-dz*q,v=dx*q+dz*c,w=(L.round||L.w/2)*.93,d=(L.round||L.d/2)*.93,k=1/Math.max(Math.abs(u)/w,Math.abs(v)/d,1);
 return[s.x+dx*k,s.z+dz*k]}
function joinGantry(s,x,z,yaw){const y=Math.max(groundY(x,z),s.group.position.y+.02),P=[],k=SIZE.sub;
 for(const u of[-.13,.13])P.push(new THREE.BoxGeometry(.018,.3,.018).translate(u,.14,0),new THREE.BoxGeometry(.03,.02,.03).translate(u,.01,0));
 P.push(new THREE.BoxGeometry(.3,.018,.018).translate(0,.29,0),new THREE.BoxGeometry(.28,.008,.008).translate(0,.25,0));
 const g=merge(P);s.group.updateMatrixWorld(true);const o=mesh(g,SM.steel,0,0,0);o.position.copy(s.group.worldToLocal(new THREE.Vector3(x,y,z)));o.rotation.y=yaw-s.group.rotation.y;o.scale.setScalar(k);o.name='gantry';s.group.add(o);
 JOIN_Y.set(jKey(x,z),y+SUB_H)}
function joinSites(){for(const s of SITES){if(s.parts||s.status==='closed')continue;const n=NI[s.n],[x,z]=joinStart(s,n),own={site:s,join:1};
 if(JOIN_OH.has(s.t)){joinGantry(s,x,z,Math.atan2(n.x-x,n.z-z));s.parts=route([[x,z],[n.x,n.z]],'oh',.03,2,own);s.parts.forEach(p=>p.col.setHex(0xfff0c8))}
 else s.parts=route([[x,z],[n.x,n.z]],'ug',.05,1.6,own);
 for(const p of s.parts)p.jc=[s.x,s.z];   // the 2D map draws a site as one dot, so its link starts there
 cables.push({site:s,dir:1})}}
// the ends of an overhead line come down to a gantry: a bay of the substation's, picked by the side the line arrives from, or the station's own
function lineEnd(p,q){const h=JOIN_Y.get(jKey(p[0],p[1]));if(h!==undefined)return[p[0],p[1],h];
 const n=nodeList.find(n=>Math.hypot(n.x-p[0],n.z-p[1])<.002);if(!n)return null;
 const a=subRot(n),c=Math.cos(a),s=Math.sin(a),dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz)||1,u=clamp((dx*c-dz*s)/L,-1,1)*.2*SIZE.sub,v=-.11*SIZE.sub;
 return[n.x+u*c+v*s,n.z-u*s+v*c,subY(n)+SUB_H]}
