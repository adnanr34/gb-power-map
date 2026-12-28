/* ---------- illustrated art style: banded light, soft light shadows, flat colour, cool shade, cartoon steam ---------- */
// lighting: every built-in material gets a CEL branch, switched on by a define (so each style compiles its own programs)
{const C=THREE.ShaderChunk;const sw=(k,a,b)=>{if(!C[k].includes(a))throw new Error('cel chunk '+k);C[k]=C[k].replace(a,b)};
 sw('lights_physical_pars_fragment','void RE_Direct_Physical(',`#ifdef CEL
 #define CEL_SH(x) (.34+.66*smoothstep(.05,.95,x))
#else
 #define CEL_SH(x) (x)
#endif
void RE_Direct_Physical(`);
 // three flat bands of direct light: shade, half-lit, lit
 sw('lights_physical_pars_fragment','float dotNL = saturate( dot( geometry.normal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;',
  `float dotNL = saturate( dot( geometry.normal, directLight.direction ) );
	#ifdef CEL
	dotNL = .22 + smoothstep( .0, .07, dotNL ) * .43 + smoothstep( .4, .47, dotNL ) * .35;
	#endif
	vec3 irradiance = dotNL * directLight.color;`);
 // flatter texture detail: read maps a little blurred
 sw('map_fragment','vec4 texelColor = texture2D( map, vUv );','#ifdef CEL\n\tvec4 texelColor = texture2D( map, vUv, 1.5 );\n\t#else\n\tvec4 texelColor = texture2D( map, vUv );\n\t#endif');
 // highlights become small hard glints instead of soft plastic sheen
 sw('lights_physical_pars_fragment','reflectedLight.directSpecular += ( 1.0 - clearcoatDHR ) * irradiance * BRDF_Specular_GGX( directLight, geometry.viewDir, geometry.normal, material.specularColor, material.specularRoughness);',
  `#ifdef CEL
		vec3 celSp = irradiance * BRDF_Specular_GGX( directLight, geometry.viewDir, geometry.normal, material.specularColor, material.specularRoughness);
		reflectedLight.directSpecular += ( 1.0 - clearcoatDHR ) * step( .55, dot( celSp, vec3( .333 ) ) ) * irradiance * .22;
		#else
		reflectedLight.directSpecular += ( 1.0 - clearcoatDHR ) * irradiance * BRDF_Specular_GGX( directLight, geometry.viewDir, geometry.normal, material.specularColor, material.specularRoughness);
		#endif`);
 // sky and ground light in two flat steps
 sw('lights_pars_begin','float hemiDiffuseWeight = 0.5 * dotNL + 0.5;','float hemiDiffuseWeight = 0.5 * dotNL + 0.5;\n\t\t#ifdef CEL\n\t\themiDiffuseWeight = .35 + .5 * smoothstep( -.25, .05, dotNL );\n\t\t#endif');
 // shadows: softened edge and lighter, so cloud shadows stay gentle
 sw('lights_fragment_begin','? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;',
  '? CEL_SH( getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) ) : 1.0;');
 // softer environment reflections, so surfaces read as flat colour
 sw('lights_fragment_maps','radiance += getLightProbeIndirectRadiance( geometry.viewDir, geometry.normal, material.specularRoughness, maxMipLevel );',
  `#ifdef CEL
	radiance += getLightProbeIndirectRadiance( geometry.viewDir, geometry.normal, material.specularRoughness, maxMipLevel ) * .3;
	#else
	radiance += getLightProbeIndirectRadiance( geometry.viewDir, geometry.normal, material.specularRoughness, maxMipLevel );
	#endif`)}
// colour pass: a touch more saturation and contrast, gently stepped tones, cool blue shade
// depth+stencil keeps a 24-bit depth buffer (a plain target can fall back to 16-bit, which makes water and ground flicker)
const rtC=new THREE.WebGLRenderTarget(2,2,{stencilBuffer:true});
const celMat=new THREE.ShaderMaterial({uniforms:{tC:{value:null},night:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D tC;uniform float night;varying vec2 vUv;
 void main(){vec3 c=texture2D(tC,vUv).rgb;float l=dot(c,vec3(.299,.587,.114));
  vec3 g=mix(vec3(l),c,1.04);float q=floor(l*6.+.5)/6.;g*=mix(1.,q/max(l,.001),.25*(1.-smoothstep(.04,.16,c.b-c.r)));// the sea keeps its smooth tones: stepping them drew hard edges on open water
  
  g=mix(g,g*vec3(.74,.84,1.08)+vec3(.0,.015,.05),smoothstep(.42,.12,l)*(1.-night));g=(g-.5)*1.05+.52;
  gl_FragColor=vec4(g,1.);}`,depthTest:false,depthWrite:false});
const celScene=new THREE.Scene();celScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),celMat));
const CEL={on:false,t:0,def:null,seaC:0};
// older links may name styles that have since been merged or retired
const STYLES={mini:{},cel:{def:'CEL',sea:0x1d5fae,seaA:.6},low:{lp:1}},STYLE_ALIAS={flat:'cel'};
function celSize(){const v=renderer.getDrawingBufferSize(new THREE.Vector2());rtC.setSize(v.x,v.y)}
function celRender(){celMat.uniforms.tC.value=rtC.texture;celMat.uniforms.night.value=typeof U_NIGHT!=='undefined'?U_NIGHT.value:0;
 renderer.setRenderTarget(rtC);crowdsPick();renderer.render(scene,camera);bandsWhole();renderer.setRenderTarget(null);renderer.render(celScene,postCam)}
// switch styles: flag every material in the scene with the style's define, which recompiles each once
function celFlag(){const want=CEL.def,seen=new Set();scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){if(seen.has(m)||m.isShaderMaterial)continue;seen.add(m);const d=m.defines||(m.defines={});
  const has='CEL' in d;if(has!==(want==='CEL')){if(has)delete d.CEL;else d.CEL='';m.needsUpdate=true}}})}
function setStyle(s,quiet){s=STYLE_ALIAS[s]||s;if(!STYLES[s]||NOGL)s='mini';state.style=s;const S=STYLES[s],cel=s==='cel';CEL.on=cel;CEL.def=S.def||null;CEL.seaC=S.sea||0;celFlag();if(typeof lowPoly==='function'&&(S.lp||LP.on))lowPoly(!!S.lp);
 if(typeof STEAM!=='undefined'&&STEAM)STEAM.material.uniforms.uCel.value=cel?1:0;if(M.sea){if(CEL.sea===undefined)CEL.sea=M.sea.opacity;M.sea.opacity=S.seaA||CEL.sea}if(WX.mat)WX.mat.depthWrite=!cel;if(typeof applyTod==='function'&&todCur.set)applyTod(todCur.el,todCur.az);renderer.shadowMap.needsUpdate=true;if(cel)celSize();
 const sel=$('styleMode');if(sel){sel.value=s;sel.disabled=NOGL}const tt=$('tilt');if(tt){tt.disabled=cel||!!S.lp;tt.closest('label').classList.toggle('off',cel||!!S.lp)}
 if(!quiet){if(typeof linkSync==='function')linkSync();snap()}}
addEventListener('resize',()=>{if(CEL.on)celSize()});
