import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SU from 'three/addons/utils/SkeletonUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import mMedium from './models/character-medium.glb';
import {buildHero,heroInit,heroClips} from './hero.js';
import mSmall from './models/character-small.glb';
import mLarge from './models/character-large.glb';
import mFem from './models/character-feminine.glb';
import aIdle from './anims/idle.glb';
import aRun from './anims/run.glb';
import aAttack from './anims/attack.glb';
import aPunch from './anims/punch.glb';
import aShoot from './anims/shoot.glb';
import aDeath from './anims/death.glb';
import aJump from './anims/jump.glb';
import aCrouch from './anims/crouch.glb';
import aKick from './anims/kick.glb';
import sCam0 from './skins/cam0.png';
import sCam1 from './skins/cam1.png';
import sCam2 from './skins/cam2.png';
import sLauren from './skins/lauren.png';
import sGob from './skins/f_gob.png';
import sSkel from './skins/f_skel.png';
import sOrc from './skins/f_orc.png';
import sWraith from './skins/f_wraith.png';
import sTroll from './skins/f_troll.png';
import sDoc from './skins/f_doc.png';
import sIvan from './skins/f_ivan.png';
import sBoss from './skins/f_boss.png';
import sKeeper from './skins/f_keeper.png';

import c_building_A_withoutBase from './city/building_A_withoutBase.glb';
import c_building_B_withoutBase from './city/building_B_withoutBase.glb';
import c_building_C_withoutBase from './city/building_C_withoutBase.glb';
import c_building_D_withoutBase from './city/building_D_withoutBase.glb';
import c_building_E_withoutBase from './city/building_E_withoutBase.glb';
import c_building_F_withoutBase from './city/building_F_withoutBase.glb';
import c_building_G_withoutBase from './city/building_G_withoutBase.glb';
import c_building_H_withoutBase from './city/building_H_withoutBase.glb';
import c_car_police from './city/car_police.glb';
import c_car_taxi from './city/car_taxi.glb';
import c_car_sedan from './city/car_sedan.glb';
import c_car_hatchback from './city/car_hatchback.glb';
import c_car_stationwagon from './city/car_stationwagon.glb';
import c_dumpster from './city/dumpster.glb';
import c_firehydrant from './city/firehydrant.glb';
import c_bench from './city/bench.glb';
import c_trash_A from './city/trash_A.glb';
import c_trash_B from './city/trash_B.glb';
import c_streetlight from './city/streetlight.glb';
import c_trafficlight_A from './city/trafficlight_A.glb';
import c_box_A from './city/box_A.glb';
import c_bush from './city/bush.glb';
const CITY={building_A_withoutBase:c_building_A_withoutBase,building_B_withoutBase:c_building_B_withoutBase,building_C_withoutBase:c_building_C_withoutBase,building_D_withoutBase:c_building_D_withoutBase,building_E_withoutBase:c_building_E_withoutBase,building_F_withoutBase:c_building_F_withoutBase,building_G_withoutBase:c_building_G_withoutBase,building_H_withoutBase:c_building_H_withoutBase,car_police:c_car_police,car_taxi:c_car_taxi,car_sedan:c_car_sedan,car_hatchback:c_car_hatchback,car_stationwagon:c_car_stationwagon,dumpster:c_dumpster,firehydrant:c_firehydrant,bench:c_bench,trash_A:c_trash_A,trash_B:c_trash_B,streetlight:c_streetlight,trafficlight_A:c_trafficlight_A,box_A:c_box_A,bush:c_bush};
const MODELS={medium:mMedium,small:mSmall,large:mLarge,fem:mFem};
const ANIMS={idle:aIdle,run:aRun,attack:aAttack,punch:aPunch,shoot:aShoot,death:aDeath,jump:aJump,crouch:aCrouch,kick:aKick};
const SKINS={cam0:sCam0,cam1:sCam1,cam2:sCam2,lauren:sLauren,gob:sGob,skel:sSkel,orc:sOrc,wraith:sWraith,troll:sTroll,doc:sDoc,ivan:sIvan,boss:sBoss,keeper:sKeeper};
const GW=960,GH=540;
const CAP_CAM={color:0x2c2d36};
// character specs
const SPEC={
 cam0:{model:'small',skin:'cam0',cap:CAP_CAM,s:.74},
 cam1:{model:'medium',skin:'cam1',cap:CAP_CAM,s:.84},
 cam2:{model:'medium',skin:'cam2',cap:CAP_CAM,s:.92},
 lauren:{model:'fem',skin:'lauren',cap:{color:0x1c2440,type:'police'},pony:{color:0x5c3a24,hl:0xd8b070},s:.9},
 keeper:{model:'medium',skin:'keeper',s:.92},
 gob:{model:'medium',skin:'gob',cap:{color:0x2a6a3a,type:'beanie'},s:.82},
 skel:{model:'medium',skin:'skel',cap:{color:0x1a1a20,type:'beanie'},w:'crowbar',s:.9},
 orc:{model:'large',skin:'orc',w:'chain',s:.92},
 wraith:{model:'medium',skin:'wraith',w:'pipe',s:.92},
 troll:{model:'large',skin:'troll',w:'pipe',s:1.04},
 doc:{model:'medium',skin:'doc',w:'wrench',s:.9},
 ivan:{model:'large',skin:'ivan',s:1.0},
 boss:{model:'medium',skin:'boss',w:'cane',s:.98}};
const DOGS=[.56,.72,.86],DOGHEAD=[1.25,1.1,1];

let R,S,cam,comp,bloom,TL,GL=new GLTFLoader(),on=false;
const gltf={},clips={},texs={};
const toonGrad=(()=>{const d=new Uint8Array([60,105,150,200,240,255]);const t=new THREE.DataTexture(d,6,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const RIM={value:new THREE.Color(0x8aa0e0)};
const toon=o=>{const m=new THREE.MeshToonMaterial(Object.assign({gradientMap:toonGrad},o));m.onBeforeCompile=sh=>{sh.uniforms.rimCol=RIM;sh.fragmentShader='uniform vec3 rimCol;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','{vec3 vv=normalize(vViewPosition);float rim=pow(1.0-clamp(dot(normalize(normal),vv),0.0,1.0),2.6);outgoingLight+=rimCol*rim*0.28;}\n#include <opaque_fragment>')};return m};
const OLM=()=>new THREE.MeshBasicMaterial({color:0x0a0810,side:THREE.BackSide});
const camBase=new THREE.Vector3(0.6,3.7,17.5),camLook=new THREE.Vector3(0.6,1.9,0);
let fogCol=new THREE.Color(0x241a3a),signMats=[],neonLights=[],skyTex,skyCtx;

function sky(top,mid,low,hor){const g=skyCtx;const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,top);gr.addColorStop(.55,mid);gr.addColorStop(.85,low);gr.addColorStop(1,hor);g.fillStyle=gr;g.fillRect(0,0,4,256);skyTex.needsUpdate=true}
function winTex(seed,cols,rows,base){const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,512);
 let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let y=0;y<512;y+=8){g.fillStyle=`rgba(0,0,0,${.06+rnd()*.05})`;g.fillRect(0,y,256,3)}
 const cw=256/cols,rh=512/rows;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const lit=rnd()<.55;g.fillStyle='#111018';g.fillRect(i*cw+cw*.18-3,j*rh+rh*.2-3,cw*.64+6,rh*.56+6);g.fillStyle=lit?(rnd()<.7?'#ffc878':'#9ad8ff'):'#1c2030';g.fillRect(i*cw+cw*.18,j*rh+rh*.2,cw*.64,rh*.56);if(lit){g.fillStyle='rgba(255,255,255,.25)';g.fillRect(i*cw+cw*.18,j*rh+rh*.2,cw*.64,4)}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function signTex(text,col){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#0a0a10';g.fillRect(0,0,512,128);g.font='bold 80px Arial Black, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=24;g.fillStyle=col;g.fillText(text,256,68);g.fillStyle='#fff';g.shadowBlur=0;g.globalAlpha=.55;g.fillText(text,256,68);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const SIGNS=['NOODLES','24/7','ARCADE','KEBAB','LAUNDRY','PIZZA','CAFE','PAWN','BARBER','CHIPPY','VIDEO','GYM'];
const NEON=['#ff3d8a','#40e0ff','#ffd040','#7dff8a','#c070ff','#ff8040'];

const cityG={};
function prop(name,x,y,z,sc,ry=0,dark=1){const o=cityG[name].scene.clone(true);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;if(dark!==1){m.material=m.material.clone();m.material.color.multiplyScalar(dark)}}});o.position.set(x,y,z);o.scale.setScalar(sc);o.rotation.y=ry;S.add(o);return o}
function bbox(name){return new THREE.Box3().setFromObject(cityG[name].scene)}
function buildStreet(lowQ){
 S.fog=new THREE.FogExp2(0x241a3a,0.018);
 {const c=document.createElement('canvas');c.width=4;c.height=256;skyCtx=c.getContext('2d');skyTex=new THREE.CanvasTexture(c);skyTex.colorSpace=THREE.SRGBColorSpace;S.background=skyTex;sky('#0b0d24','#3a2a5e','#a8507a','#e08a6a')}
 // city materials: lift windows a touch at night
 for(const k in cityG)cityG[k].scene.traverse(m=>{if(m.isMesh&&m.material&&m.material.map&&!m.material.userData.lit){m.material.emissiveMap=m.material.map;m.material.emissive=new THREE.Color(0xffffff);m.material.emissiveIntensity=.045;m.material.roughness=.75;m.material.userData.lit=1}});
 const road=new THREE.Mesh(new THREE.PlaneGeometry(120,60),new THREE.MeshStandardMaterial({color:0x1c1e28,roughness:.3,metalness:.2,transparent:!lowQ,opacity:.88}));road.rotation.x=-Math.PI/2;road.position.z=4;road.receiveShadow=true;S.add(road);
 if(!lowQ){const refl=new Reflector(new THREE.PlaneGeometry(120,60),{textureWidth:320,textureHeight:180,color:0x24242f});refl.rotation.x=-Math.PI/2;refl.position.set(0,-0.01,4);S.add(refl)}
 const lm=new THREE.MeshStandardMaterial({color:0xd8c060,emissive:0x302408,roughness:.5,transparent:true,opacity:.8});
 for(let x=-44;x<44;x+=5){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.16),lm);m.rotation.x=-Math.PI/2;m.position.set(x,.005,7.5);S.add(m)}
 const pmat=new THREE.MeshStandardMaterial({color:0x4a4c58,roughness:.55});
 const pave=new THREE.Mesh(new THREE.BoxGeometry(120,.3,9.6),pmat);pave.position.set(0,.15,-7.8);pave.receiveShadow=true;S.add(pave);
 for(let x=-60;x<60;x+=2.2){const t=new THREE.Mesh(new THREE.BoxGeometry(.04,.01,9.6),new THREE.MeshBasicMaterial({color:0x2a2c34}));t.position.set(x,.305,-7.8);S.add(t)}
 const curb=new THREE.Mesh(new THREE.BoxGeometry(120,.34,.35),new THREE.MeshStandardMaterial({color:0x7a7c86,roughness:.7}));curb.position.set(0,.17,-3);curb.receiveShadow=true;S.add(curb);
 // buildings
 const BL=['building_A_withoutBase','building_B_withoutBase','building_C_withoutBase','building_D_withoutBase','building_E_withoutBase','building_F_withoutBase','building_G_withoutBase','building_H_withoutBase'];
 const SC=7.6;let bx=-46,seed=3;
 while(bx<46){const n=BL[seed*5%BL.length];seed++;const bb=bbox(n),w=(bb.max.x-bb.min.x)*SC;const o=prop(n,bx+w/2-(bb.min.x+bb.max.x)/2*SC,.3,-12.5-bb.max.z*SC,SC);
  const front=-12.52,h=(bb.max.y)*SC;
  const sm=new THREE.MeshBasicMaterial({toneMapped:false,transparent:true});sm.color.setScalar(2.2);const sign=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(4.2,w*.6),1.05),sm);sign.position.set(bx+w/2,Math.min(h-1.5,5.3),front+.05);S.add(sign);signMats.push(sm);
  const pl=new THREE.PointLight(0xffffff,16,11,1.5);pl.position.set(bx+w/2,5,-11);if(Math.abs(bx+w/2)<20)S.add(pl);neonLights.push(pl);
  bx+=w+.2}
 // distant city
 for(let i=0;i<16;i++){const n=BL[(i*3)%BL.length];prop(n,-70+i*9.5,0,-46,15+((i*7)%4)*2.5,0,.35)}
 // props on pavement + parked cars
 const PS=9;
 prop('dumpster',-15.5,.3,-10,PS,0);prop('trash_A',-12.6,.3,-4.4,PS*.9,.4);prop('trash_B',9.2,.3,-4.2,PS*.9,0);prop('firehydrant',3.2,.3,-3.9,PS*1.1);
 prop('bench',13.5,.3,-10.5,PS);prop('box_A',-17.8,.3,-7.2,PS,.3);prop('box_A',-17.1,.3,-6.2,PS*.8,1.1);prop('bush',19,.3,-11,PS);prop('bush',-23,.3,-11,PS);
 const sl=x=>{prop('streetlight',x,.3,-3.6,PS,Math.PI/2);const bm=new THREE.MeshBasicMaterial({color:0xffe0a0,toneMapped:false});bm.color.multiplyScalar(3);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.28,12,8),bm);bulb.position.set(x,8.3,-1.6);S.add(bulb);
  const sp=new THREE.SpotLight(0xffc888,55,18,0.8,0.6,1.5);sp.position.set(x,8.1,-1.6);sp.target.position.set(x,0,1.5);sp.castShadow=!lowQ;sp.shadow.mapSize.set(1024,1024);S.add(sp);S.add(sp.target)};
 sl(-7.5);sl(8.5);
 prop('car_police',-20,0,-1.4,PS,Math.PI/2);prop('car_taxi',21,0,-1.5,PS,-Math.PI/2);prop('car_sedan',36,0,-1.5,PS,-Math.PI/2);prop('car_hatchback',-34,0,-1.5,PS,Math.PI/2);
 // police lights
 const pr=new THREE.PointLight(0xff2030,0,10,1.6),pb=new THREE.PointLight(0x2050ff,0,10,1.6);pr.position.set(-19.5,4,-1.4);pb.position.set(-20.5,4,-1.4);S.add(pr,pb);S.userData.police=[pr,pb];
 S.add(new THREE.HemisphereLight(0x7a80c8,0x1a1424,.75));
 const moon=new THREE.DirectionalLight(0xb0c0ff,1.0);moon.position.set(-6,14,8);moon.castShadow=true;moon.shadow.mapSize.set(lowQ?1024:2048,lowQ?1024:2048);Object.assign(moon.shadow.camera,{left:-24,right:24,top:14,bottom:-10});moon.shadow.bias=-.0005;S.add(moon);
 const key=new THREE.DirectionalLight(0xffe2c8,1.3);key.position.set(4,6,14);S.add(key);
 const rimL=new THREE.DirectionalLight(0x6a8cff,.9);rimL.position.set(0,14,-6);S.add(rimL);
 const n=lowQ?900:2400,pos=new Float32Array(n*6);for(let i=0;i<n;i++){const x=(Math.random()-.5)*44,y=Math.random()*14,z=-8+Math.random()*20;pos.set([x,y,z,x+.05,y-.45,z],i*6)}
 const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(pos,3));const rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0x9ab0e0,transparent:true,opacity:.3}));rain.frustumCulled=false;S.add(rain);S.userData.rain=rain}

const DIST=[null,
 {sky:['#0b0d24','#3a2a5e','#a8507a','#e08a6a'],fog:0x241a3a},
 {sky:['#071226','#16345a','#3a6a8a','#8ab0c0'],fog:0x14243a},
 {sky:['#0c0a1a','#2a1a3a','#7a3a5a','#d0705a'],fog:0x2a1830},
 {sky:['#05101a','#0e2a30','#1e5a5a','#60a090'],fog:0x0e2228},
 {sky:['#120a1e','#3a1a4a','#8a3a6a','#f09a6a'],fog:0x2a1436},
 {sky:['#0a0c18','#1a2040','#3a4070','#8080b0'],fog:0x181a30},
 {sky:['#100808','#301414','#6a2a2a','#c0603a'],fog:0x2a1210},
 {sky:['#060608','#1a0a10','#4a1018','#a02a20'],fog:0x1e0a0c}];
function setDistrict(d){const D=DIST[Math.max(1,Math.min(8,d|0))]||DIST[1];sky(...D.sky);S.fog.color.setHex(D.fog);
 let s=d*977+13;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 signMats.forEach((m,i)=>{const col=NEON[Math.floor(rnd()*NEON.length)];if(m.map)m.map.dispose();m.map=signTex(SIGNS[Math.floor(rnd()*SIGNS.length)],col);m.needsUpdate=true;neonLights[i].color.set(col)})}

// ---------- characters ----------
function outline(mesh,th=0.035){const m=OLM();m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`transformed += normalize(objectNormal) * ${th.toFixed(3)};\n#include <project_vertex>`)};
 const o=new THREE.SkinnedMesh(mesh.geometry,m);o.bind(mesh.skeleton,mesh.bindMatrix);o.frustumCulled=false;mesh.parent.add(o);return o}
function addOL(mesh,k=1.06){const o=new THREE.Mesh(mesh.geometry,OLM());o.scale.setScalar(k);mesh.add(o);return o}
const std=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5},o));
function weaponMesh(k){const g=new THREE.Group(),add=(geo,mat,y=0,x=0,z=0,ol=1.08)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;if(ol)addOL(m,ol);g.add(m);return m};
 const glow=(c,i=3)=>{const m=new THREE.MeshBasicMaterial({color:c,toneMapped:false});m.color.multiplyScalar(i);return m};
 switch(k){
 case'shield':{const d=add(new THREE.CylinderGeometry(.5,.5,.06,32),toon({color:0x1f5a5e}),.1,0,0,1.05);d.rotation.x=Math.PI/2;
  for(const[r,c]of[[.4,0xd6a640],[.3,0x1f5a5e],[.2,0xe8eef4]]){const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.07,32),toon({color:c}));q.rotation.x=Math.PI/2;q.position.set(0,.1,.005);g.add(q)}
  const st=new THREE.Mesh(new THREE.CircleGeometry(.12,5),new THREE.MeshStandardMaterial({color:0xffd45a,metalness:.6,roughness:.3}));st.position.set(0,.1,.045);g.add(st);g.position.z=.15;break}
 case'claws':for(const x of[-.08,0,.08])add(new THREE.BoxGeometry(.025,.75,.05),std(0xe8eef6,{metalness:.9,roughness:.2}),.45,x,0,1.15);break;
 case'wraps':{const s=new THREE.Mesh(new THREE.SphereGeometry(.24,16,12),new THREE.MeshBasicMaterial({color:0x8a30ff,transparent:true,opacity:.45,toneMapped:false}));s.material.color.multiplyScalar(2.5);s.position.y=.05;g.add(s);add(new THREE.CylinderGeometry(.13,.13,.3,12),toon({color:0xe8e0d0}),-.1,0,0,1.05);break}
 case'staff':{const m=toon({color:0xc02c2c});add(new THREE.CylinderGeometry(.05,.05,.9,10),m,-.15);add(new THREE.CylinderGeometry(.05,.05,.9,10),m,.85);for(const y of[-.6,.3,.4,1.3])add(new THREE.CylinderGeometry(.06,.06,.06,10),toon({color:0xd8b050}),y,0,0,0);break}
 case'hammer':{add(new THREE.CylinderGeometry(.05,.05,1.0,10),toon({color:0x5a3a22}),.45);const h=add(new THREE.BoxGeometry(.55,.32,.32),std(0xdce2ee,{metalness:.8,roughness:.25,emissive:0x2030a0,emissiveIntensity:.6}),1.0);break}
 case'glove':{add(new THREE.BoxGeometry(.3,.3,.3),std(0x4a5160,{metalness:.7,roughness:.3}),.02,0,0,1.08);const c=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),glow(0x5ff0ff,4));c.position.set(0,.18,0);g.add(c);break}
 case'spear':{add(new THREE.CylinderGeometry(.04,.04,1.5,8),toon({color:0x3a1a4a}),.5);const b=add(new THREE.ConeGeometry(.1,.45,5),glow(0xb070ff,2.2),1.45,0,0,1.1);break}
 case'katana':{add(new THREE.CylinderGeometry(.045,.045,.4,8),toon({color:0x14141a}),0);add(new THREE.CylinderGeometry(.12,.12,.03,16),std(0xd8b050,{metalness:.8}),.22,0,0,0);add(new THREE.BoxGeometry(.06,1.4,.015),std(0xf4f8fc,{metalness:1,roughness:.12}),.95,0,0,1.06);break}
 case'gauntlet':{add(new THREE.BoxGeometry(.34,.36,.34),std(0xd6a640,{metalness:.85,roughness:.25}),0,0,0,1.08);const c=new THREE.Mesh(new THREE.SphereGeometry(.08,12,10),glow(0xfff0c0,4));c.position.set(0,0,.18);g.add(c);[0xff5a6a,0x5aa0ff,0x5ff09a,0xc77dff].forEach((col,i)=>{const s=new THREE.Mesh(new THREE.SphereGeometry(.04,8,6),glow(col,2.5));s.position.set(-.12+i*.08,.17,.12);g.add(s)});break}
 case'cleaver':{add(new THREE.CylinderGeometry(.05,.05,.5,8),toon({color:0xe8dcc0}),.05);add(new THREE.BoxGeometry(.42,.9,.04),toon({color:0x2a1a1e}),.75,.14);const e=new THREE.Mesh(new THREE.BoxGeometry(.03,.9,.05),glow(0xff3040,2.5));e.position.set(.35,.75,0);g.add(e);break}
 case'crowbar':{add(new THREE.CylinderGeometry(.04,.04,1.3,8),toon({color:0x8a1a1a}),.45);break}
 case'pipe':{add(new THREE.CylinderGeometry(.06,.06,1.4,10),std(0xb8c2d0,{metalness:.8,roughness:.3}),.55);break}
 case'wrench':{add(new THREE.BoxGeometry(.08,.9,.05),std(0x9aa4b4,{metalness:.8,roughness:.3}),.35);add(new THREE.TorusGeometry(.12,.04,8,16),std(0x9aa4b4,{metalness:.8}),.85,0,0,0);break}
 case'chain':{for(let i=0;i<9;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.06,.018,6,10),std(0xb8c0cc,{metalness:.9,roughness:.3}));t.position.set(Math.sin(i*.7)*.06,.1+i*.13,0);t.rotation.y=i%2?Math.PI/2:0;g.add(t)}break}
 case'cane':{add(new THREE.CylinderGeometry(.035,.035,1.5,8),toon({color:0x1a1012}),.5);const k2=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),std(0xffd45a,{metalness:.9,roughness:.2}));k2.position.y=-.25;g.add(k2);break}
 }return g}

function sqf(x,z,n){const r=Math.hypot(x,z);if(r<1e-6)return[0,0];const c=x/r,s2=z/r,f=1/Math.pow(Math.pow(Math.abs(c),n)+Math.pow(Math.abs(s2),n),1/n);return[c*f*r,s2*f*r]}
function superDome(rx,ry,rz,n,flat=1){const g=new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2);const P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const[a,b]=sqf(x,z,n);const yy=flat<1?Math.min(y,flat)/flat:y;P.setXYZ(i,a*rx,yy*ry,b*rz)}g.computeVertexNormals();return g}
function superBand(rx,rz,h,n){const g=new THREE.CylinderGeometry(1,1,h,48,2,false);const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(Math.hypot(x,z)<1e-6){P.setXYZ(i,0,y,0);continue}const[a,b]=sqf(x,z,n);P.setXYZ(i,a*rx,y+h/2,b*rz)}g.computeVertexNormals();return g}
function brimGeo(w,d,t,curve){const sh=new THREE.Shape();sh.moveTo(-w/2,0);sh.quadraticCurveTo(-w/2,d*1.05,0,d);sh.quadraticCurveTo(w/2,d*1.05,w/2,0);sh.quadraticCurveTo(0,d*.12,-w/2,0);
 const g=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:true,bevelThickness:t*.4,bevelSize:t*.5,bevelSegments:3,curveSegments:24});g.rotateX(Math.PI/2);g.translate(0,t,0);
 const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);P.setY(i,P.getY(i)-curve*d*Math.pow(x/(w/2),2)*0.9-curve*.3*z)}g.computeVertexNormals();return g}
function headBox(meshes,head){const box=new THREE.Box3(),v=new THREE.Vector3();
 for(const m of meshes){const sk=m.skeleton,hi=sk.bones.indexOf(head);if(hi<0)continue;const P=m.geometry.attributes.position,SI=m.geometry.attributes.skinIndex,SW=m.geometry.attributes.skinWeight;m.updateMatrixWorld(true);
  for(let i=0;i<P.count;i++){let best=0,bi=-1;for(let k=0;k<4;k++){const w=SW.getComponent(i,k);if(w>best){best=w;bi=SI.getComponent(i,k)}}if(bi===hi&&best>.5){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);box.expandByPoint(v)}}}
 return box}

const HSPEC={
 cam0:{build:'kid',skin:0xc48a5e,top:{type:'hoodie',color:0x70757f,color2:0x50545e},legs:0x3e5f92,shoes:0xf4f4f6,sole:0xd23c34,hair:{style:'swept',color:0x141012},hat:{type:'cap',color:0x1c1c22},face:{glasses:'rect',beard:0},pendant:1},
 cam1:{build:'teen',skin:0xc48a5e,top:{type:'hoodie',color:0x70757f,color2:0x50545e},legs:0x3e5f92,shoes:0xf4f4f6,sole:0xd23c34,hair:{style:'swept',color:0x141012},hat:{type:'cap',color:0x1c1c22},face:{glasses:'rect',beard:.22},pendant:1},
 cam2:{build:'slim',skin:0xc48a5e,top:{type:'hoodie',color:0x70757f,color2:0x50545e},legs:0x3e5f92,shoes:0xf4f4f6,sole:0xd23c34,hair:{style:'swept',color:0x141012},hat:{type:'cap',color:0x1c1c22},face:{glasses:'rect',beard:.5},pendant:1},
 lauren:{build:'fem',skin:0xf0c8a8,top:{type:'shirt',color:0x1c2a4a,color2:0x141e36,tie:0x101018},legs:0x161c2c,shoes:0x141416,sole:0x141416,belt:0x111114,badge:1,hair:{style:'pony',color:0x5c3a24,hl:0xd8b070},hat:{type:'police',color:0x1a2238},face:{lashes:1,lips:0xc0606a,eye:0x3a5a3a}},
 keeper:{build:'adult',skin:0x9a6a48,top:{type:'tee',color:0xe08030},legs:0x3a3e48,shoes:0x5a3a22,sole:0x2a1a10,hair:{style:'short',color:0x141012},face:{beard:.45}},
 gob:{build:'slim',skin:0xe8b896,top:{type:'hoodie',color:0x3f7a46,color2:0x2c5a32},legs:0x3a4458,shoes:0x2fae9a,sole:0xeeeeee,hair:{style:'short',color:0x4a3220},hat:{type:'beanie',color:0x2a6a3a},face:{angry:1}},
 skel:{build:'adult',skin:0xecc4a0,top:{type:'shirt',color:0xffffff,stripes:['#f0f0f0','#18181c']},legs:0x1a1a1e,shoes:0x2fae9a,sole:0xeeeeee,hat:{type:'beanie',color:0x18181c},hair:{style:'short',color:0x18181c},face:{mask:'eye',angry:1}},
 orc:{build:'large',skin:0xc89870,top:{type:'vest',color:0x6a6a72,color2:0x3a2618},legs:0x2e4470,shoes:0x2a2018,sole:0x111111,hair:{style:'bald'},face:{beard:.7,angry:1}},
 wraith:{build:'adult',skin:0xc09070,top:{type:'shirt',color:0x1c1c22,color2:0x121216},legs:0x1c1c22,shoes:0x141416,sole:0x141416,gloves:0x141416,face:{mask:'bala'}},
 troll:{build:'large',skin:0xb88060,top:{type:'tee',color:0x8a2a2a},legs:0x6a6448,shoes:0x2a2018,sole:0x111111,hair:{style:'buzz',color:0x2a1e16},face:{beard:.8,angry:1}},
 doc:{build:'slim',skin:0xf0cca8,top:{type:'coat',color:0xf0f2f6,color2:0xc8ccd6},legs:0x4a4a52,shoes:0x2a2a30,sole:0x111111,hair:{style:'messy',color:0x9a9aa2},face:{glasses:'round',brow:0x8a8a92}},
 ivan:{build:'large',skin:0xf0c8a0,top:{type:'suit',sleeve:0x50545e,color:0x50545e,color2:0x3a3d46,tie:0x9a1a2a},legs:0x3a3d46,shoes:0x111114,sole:0x111114,hair:{style:'buzz',color:0xd0b070},face:{glasses:'shades',angry:1}},
 boss:{build:'adult',skin:0xf0b890,top:{type:'suit',color:0x5a2470,color2:0x3a1448,tie:0xd8a830},legs:0x4a1a5a,shoes:0x111114,sole:0x111114,hair:{style:'slick',color:0x16100e},face:{mustache:1,angry:1}}};
const HSCALE={cam0:.98,cam1:.98,cam2:1.0,lauren:.97,keeper:.96,gob:.92,skel:.96,orc:1.0,wraith:.98,troll:1.06,doc:.95,ivan:1.04,boss:1.0};
const clipCache={};const clipsFor=dy=>{const k=dy.toFixed(3);return clipCache[k]||(clipCache[k]=heroClips(clips,dy))};
function heroActor(key){const h=buildHero(gltf.medium,clipsFor,S,HSPEC[key]);h.inner.scale.setScalar(HSCALE[key]||1);const a={kind:'human',hero:1,key,root:h.root,inner:h.inner,obj:h.obj,mixer:h.mixer,acts:h.acts,cur:'idle',mats:h.mats,B:h.B,sock:h.sock,wk:null,yaw:0};const sp=SPEC[key];if(sp&&sp.w)setWeapon(a,sp.w);return a}
function human(key){if(HSPEC[key])return heroActor(key);const sp=SPEC[key];const g=gltf[sp.model];const obj=SU.clone(g.scene);const tex=texs[sp.skin];
 const mats=[],meshes=[];obj.traverse(o=>{if(o.isMesh){const m=toon({map:tex});o.material=m;mats.push(m);o.castShadow=true;o.frustumCulled=false;meshes.push(o)}});meshes.forEach(m=>outline(m));
 const root=new THREE.Group(),inner=new THREE.Group();root.add(inner);inner.add(obj);S.add(root);root.updateMatrixWorld(true);
 const B={};obj.traverse(o=>{if(o.isBone)B[o.name]=o});const HP=new THREE.Vector3();B.Head.getWorldPosition(HP);const TOP=new THREE.Box3().setFromObject(obj,true).max.y,HK=(TOP-HP.y)/1.19;
 if(sp.cap){const c=sp.cap,hb=headBox(meshes,B.Head),W=hb.max.x-hb.min.x,Hh=hb.max.y-hb.min.y,D=hb.max.z-hb.min.z,cx=(hb.max.x+hb.min.x)/2,cz=(hb.max.z+hb.min.z)/2,top=hb.max.y;
  const m=toon({color:c.color});mats.push(m);const gr=new THREE.Group();const part=(geo,mat,y,ol=1.035)=>{const o=new THREE.Mesh(geo,mat);o.position.y=y;o.castShadow=true;if(ol)addOL(o,ol);gr.add(o);return o};
  const Rx=W*.555,Rz=D*.555;
  if(c.type==='beanie'){const base=top-Hh*.3;part(superDome(Rx,Hh*.42,Rz,3.2),m,base);
   const cuff=toon({color:new THREE.Color(c.color).multiplyScalar(.72)});mats.push(cuff);part(superBand(Rx*1.04,Rz*1.04,Hh*.13,3.2),cuff,base+Hh*.02,1.03);
   for(let k=-3;k<=3;k++){}}
  else if(c.type==='police'){const base=top-Hh*.26;part(superDome(Rx,Hh*.3,Rz,3.4),m,base);
   const crown=part(superDome(Rx*1.14,Hh*.1,Rz*1.14,3.6,.25),m,top+Hh*.02);
   const bk=toon({color:0x111114});mats.push(bk);part(superBand(Rx*1.02,Rz*1.02,Hh*.11,3.4),bk,base+Hh*.005,1.03);
   const br=part(brimGeo(W*.82,D*.42,Hh*.03,.06),bk,base-Hh*.01);br.position.z=Rz*.82;br.rotation.x=.25;
   const bd=new THREE.Mesh(new THREE.CircleGeometry(W*.09,16),new THREE.MeshStandardMaterial({color:0xffd45a,metalness:.8,roughness:.3}));bd.position.set(0,base+Hh*.19,Rz*1.0);bd.rotation.x=-.25;gr.add(bd)}
  else{const base=top-Hh*.27;part(superDome(Rx,Hh*.37,Rz,3.0),m,base);
   const br=part(brimGeo(W*.86,D*.5,Hh*.032,.12),m,base+Hh*.06);br.position.z=Rz*.8;br.rotation.x=-.04;
   const bt=new THREE.Mesh(new THREE.SphereGeometry(W*.05,12,8),m);bt.position.y=base+Hh*.38;gr.add(bt);
   const seam=new THREE.Mesh(superBand(Rx*1.005,Rz*1.005,Hh*.012,3.0),toon({color:new THREE.Color(c.color).multiplyScalar(.6)}));seam.position.y=base+Hh*.02;gr.add(seam)}
  gr.position.set(cx,0,cz);S.add(gr);gr.updateMatrixWorld(true);B.Head.attach(gr)}
 if(sp.pony){const m=toon({color:sp.pony.color});mats.push(m);const p=new THREE.Mesh(new THREE.SphereGeometry(0.28,12,10),m);p.scale.set(.8,1.6,.8).multiplyScalar(HK);p.position.set(0,TOP-0.75*HK,HP.z-0.95*HK);p.rotation.x=0.5;S.add(p);p.updateMatrixWorld(true);B.Head.attach(p);addOL(p,1.06);
  if(sp.pony.hl){const h=new THREE.Mesh(new THREE.SphereGeometry(0.29,12,10,0,Math.PI*0.6),toon({color:sp.pony.hl}));h.scale.copy(p.scale);h.position.copy(p.position);h.rotation.copy(p.rotation);S.add(h);h.updateMatrixWorld(true);B.Head.attach(h)}}
 // weapon socket: +Y along arm outward in bind pose
 const hp=new THREE.Vector3();B.RightHand.getWorldPosition(hp);const sg=Math.sign(hp.x)||1;const sock=new THREE.Group();sock.position.set(hp.x+sg*.12,hp.y,hp.z);sock.rotation.z=-sg*Math.PI/2;S.add(sock);sock.updateMatrixWorld(true);B.RightHand.attach(sock);
 const mixer=new THREE.AnimationMixer(obj);const acts={};for(const k in clips){acts[k]=mixer.clipAction(clips[k])}acts.idle.play();mixer.update(Math.random()*2);
 inner.scale.setScalar(sp.s);
 const a={kind:'human',key,root,inner,obj,mixer,acts,cur:'idle',mats,B,sock,wk:null,TOP,yaw:0};
 if(sp.w)setWeapon(a,sp.w);return a}
function setWeapon(a,k){if(a.wk===k)return;a.wk=k;a.sock.clear();if(k){const w=weaponMesh(k);a.sock.add(w);w.traverse(o=>{if(o.material&&!o.material.side)a.mats.push(o.material)})}}

function bulldog(age){const M=c=>toon({color:c});const BLK=M(0x2a2932),BLK2=M(0x17161c),TAN=M(0xc98a52),TAN2=M(0xe3ad74),WHITE=M(0xf6f2ea),RED=M(0xd23c34),EYE=M(0x120c08),IRIS=M(0x4a2a14),PINK=M(0xe0707a);
 const mats=[BLK,BLK2,TAN,TAN2,WHITE,RED,EYE,IRIS,PINK];
 const sph=(r,m,sx=1,sy=1,sz=1,ol=true)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),m);o.scale.set(sx,sy,sz);o.castShadow=true;if(ol)addOL(o,1.07);return o};
 const root=new THREE.Group(),inner=new THREE.Group();root.add(inner);S.add(root);const body=new THREE.Group();inner.add(body);body.position.y=.86;
 body.add(sph(.62,BLK,1.3,.95,1.2));const ch=sph(.55,TAN,.7,.9,1.0,false);ch.position.set(.6,-.16,0);body.add(ch);const ru=sph(.55,BLK,.9,.9,1);ru.position.set(-.55,.02,0);body.add(ru);
 const be=sph(.45,TAN2,1.2,.5,.8,false);be.position.set(.1,-.42,0);body.add(be);const tail=new THREE.Group();tail.position.set(-1.0,.22,0);body.add(tail);const tl=sph(.12,BLK,1.4,.9,.9);tl.position.x=-.08;tail.add(tl);tail.rotation.z=.6;
 const col=new THREE.Mesh(new THREE.TorusGeometry(.43,.07,8,24),RED);col.position.set(.82,.25,0);col.rotation.set(0,Math.PI/2,.35);body.add(col);
 const tag=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.03,12),new THREE.MeshStandardMaterial({color:0xffcf4a,metalness:.8,roughness:.3}));tag.rotation.z=Math.PI/2;tag.position.set(1.0,-.12,0);body.add(tag);
 const head=new THREE.Group();head.position.set(1.05,.42,0);head.scale.setScalar(DOGHEAD[age]);body.add(head);
 head.add(sph(.6,BLK,1,.84,1.25));const mz=sph(.42,TAN2,.5,.62,1.2);mz.position.set(.46,-.16,0);head.add(mz);for(let i=0;i<3;i++){const w=new THREE.Mesh(new THREE.TorusGeometry(.2-i*.03,.025,6,16,Math.PI),TAN);w.position.set(.6,.0+i*.07,0);w.rotation.set(0,Math.PI/2,0);head.add(w)}for(const z of[-.3,.3]){const jl=sph(.2,TAN2,.7,1.1,.8,false);jl.position.set(.5,-.38,z);head.add(jl)}
 for(const z of[-.22,.22]){const j=sph(.2,TAN,.8,1,.9,false);j.position.set(.42,-.3,z);head.add(j)}
 const jaw=new THREE.Group();jaw.position.set(.3,-.36,0);head.add(jaw);const jw=sph(.22,TAN,.9,.5,1,false);jw.position.set(.14,-.06,0);jaw.add(jw);const tg=sph(.12,PINK,1,.4,.8,false);tg.position.set(.14,.0,0);jaw.add(tg);
 jaw.position.x+=.08;for(const z of[-.16,-.05,.05,.16]){const t=new THREE.Mesh(new THREE.ConeGeometry(.035,.1,6),WHITE);t.position.set(.3,.08,z);jaw.add(t)}
 const nose=sph(.13,BLK2,.7,.6,1.1,false);nose.position.set(.62,.02,0);head.add(nose);
 for(const z of[-.2,.2]){const sc=sph(.115,WHITE,.55,1,1,false);sc.position.set(.53,.1,z*1.05);head.add(sc);const ir=sph(.085,IRIS,.5,1,1,false);ir.position.set(.585,.1,z*1.05);head.add(ir);const e=sph(.05,EYE,.5,1,1,false);e.position.set(.615,.1,z*1.05);head.add(e);const hl=sph(.022,WHITE,1,1,1,false);hl.position.set(.635,.13,z*1.05+.025);head.add(hl);const lid=sph(.125,BLK,.6,.55,1.05,false);lid.position.set(.53,.17,z*1.05);head.add(lid);const ts=sph(.05,TAN2,.6,.6,1,false);ts.position.set(.44,.23,z*1.1);head.add(ts);
  const ear=sph(.18,BLK2,.5,.8,1);ear.position.set(-.1,.44,z*2.2);ear.rotation.x=z>0?-.8:.8;ear.rotation.z=-.5;head.add(ear)}
 const legs=[[.55,.4],[.55,-.4],[-.55,.36],[-.55,-.36]].map(([x,z])=>{const g=new THREE.Group();g.position.set(x,-.35,z);body.add(g);
  const up=sph(.23,BLK,1,1.5,1);up.position.y=-.15;g.add(up);const lo=new THREE.Mesh(new THREE.CylinderGeometry(.16,.17,.34,10),TAN);lo.castShadow=true;lo.position.y=-.42;g.add(lo);const pw=sph(.16,TAN2,1.3,.6,1.1);pw.position.set(.06,-.62,0);g.add(pw);g.rotation.x=z>0?.12:-.12;return g});
 inner.scale.setScalar(DOGS[age]);
 return{kind:'dog',root,inner,body,head,jaw,tail,legs,mats,age,yaw:0}}

function critter(s){const root=new THREE.Group(),inner=new THREE.Group();root.add(inner);S.add(root);const mats=[];const M=c=>{const m=toon({color:c});mats.push(m);return m};
 const sph=(r,m,sx=1,sy=1,sz=1,ol=true)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),m);o.scale.set(sx,sy,sz);o.castShadow=true;if(ol)addOL(o,1.07);inner.add(o);return o};
 const parts={};
 if(s==='rat'){const G=M(0x6a6670),P=M(0xe0909a),W=M(0xffffff),E=M(0x200808);sph(.5,G,1.5,.8,.85).position.set(0,.45,0);sph(.3,G,1.2,.9,.9).position.set(.75,.52,0);sph(.08,P).position.set(1.1,.5,0);
  for(const z of[-.16,.16]){sph(.16,P,.4,1,1).position.set(.62,.82,z*1.4);const e=sph(.06,E,1,1,1,false);e.position.set(.98,.6,z*.9)}
  const tail=new THREE.Mesh(new THREE.TorusGeometry(.6,.04,6,20,Math.PI*.9),P);tail.position.set(-.9,.5,0);tail.rotation.z=Math.PI*.55;inner.add(tail);parts.tail=tail;
  for(const x of[.4,-.4])for(const z of[.25,-.25])sph(.1,P,1.2,.6,1,false).position.set(x,.06,z)}
 if(s==='bat'){const G=M(0x7a8496),Wn=M(0xd8dce4),B=M(0xffa030),E=M(0x200808),N=M(0x5a7a6a);sph(.42,G,1.3,.9,.9).position.set(0,0,0);sph(.28,N,1,1,1).position.set(.5,.28,0);sph(.07,B,2,.6,.6).position.set(.82,.24,0);
  for(const z of[-.14,.14]){const e=sph(.05,E,1,1,1,false);e.position.set(.7,.36,z)}
  parts.w1=new THREE.Group();parts.w2=new THREE.Group();for(const [w,z] of [[parts.w1,1],[parts.w2,-1]]){const m=new THREE.Mesh(new THREE.SphereGeometry(.4,14,10),Wn);m.scale.set(1.1,.15,1.2);m.position.set(0,0,z*.4);m.castShadow=true;addOL(m);w.add(m);w.position.set(-.05,.12,z*.25);inner.add(w)}
  sph(.2,G,1.2,.4,1).position.set(-.6,.05,0)}
 if(s==='slime'){const m=new THREE.MeshPhysicalMaterial({color:0x6adc4a,roughness:.15,transmission:.0,transparent:true,opacity:.88,emissive:0x1a5a10,emissiveIntensity:.6,clearcoat:1});mats.push(m);const b=sph(.9,m,1.25,.85,1.1);b.position.y=.7;parts.blob=b;
  const W=M(0xffffff),E=M(0x101010);for(const z of[-.28,.28]){sph(.17,W,1,1,1,false).position.set(.8,1.0,z);sph(.08,E,1,1,1,false).position.set(.95,1.0,z)}}
 return{kind:'critter',s,root,inner,mats,parts,yaw:0}}

// ---------- actor management ----------
const actors=new Map();
const keyOf=e=>e.id==='cam'?'cam'+(e._age|0):e.id==='tom'?'tom'+(e._age|0):e.enemy?e.s:e.id;
function actorFor(e){const k=keyOf(e);let a=actors.get(e);if(a&&a.k!==k){kill(a);a=null}
 if(!a){if(e.id==='tom')a=bulldog(e._age|0);else if(e.enemy&&(e.s==='rat'||e.s==='bat'||e.s==='slime'))a=critter(e.s);else a=human(e.id==='cam'?'cam'+(e._age|0):e.s);if(!a)return null;a.k=k;a.e=e;actors.set(e,a)}
 return a}
function kill(a){S.remove(a.root);a.root.traverse(o=>{if(o.geometry&&o.isMesh&&!o.isSkinnedMesh)0});actors.delete(a.e)}
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),tmp=new THREE.Vector3(),tmp2=new THREE.Vector3();
function ground(x,y,out=new THREE.Vector3()){ray.setFromCamera(new THREE.Vector2(x/GW*2-1,1-y/GH*2),cam);ray.ray.intersectPlane(plane,out);return out}
function project(v){tmp2.copy(v).project(cam);return[(tmp2.x+1)/2*GW,(1-tmp2.y)/2*GH]}
const tq=new THREE.Vector3();function pxPerUnit(z){const a=project(tq.set(0,0,z)),b=project(tq.set(0,1,z));return Math.abs(a[1]-b[1])}

function play(e,name,ms,opt={}){const a=actors.get(e);if(!a)return;
 if(a.kind==='human'){const act=a.acts[name];if(!act)return;const prev=a.acts[a.cur];act.reset();act.setLoop(THREE.LoopOnce,1);act.clampWhenFinished=true;act.timeScale=act.getClip().duration/Math.max(.05,ms/1000)*(opt.part||1);act.setEffectiveWeight(1);act.play();if(prev&&prev!==act)act.crossFadeFrom(prev,.08,false);a.cur=name;a.until=performance.now()+ms*(opt.hold?1e6:1)/(opt.part||1)}
 else{a.fx=name;a.fxT=performance.now();a.fxMs=ms}}
function loopTo(a,name,fade=.18){if(a.cur===name)return;const act=a.acts[name],prev=a.acts[a.cur];act.reset();act.setLoop(THREE.LoopRepeat,Infinity);act.timeScale=1;act.setEffectiveWeight(1);act.play();if(prev)act.crossFadeFrom(prev,fade,false);a.cur=name}

function update(a,e,now,dt){const[x0,y0]=[e.bx+(e.ox||0),e.by];const gp=ground(x0,y0,a.gp||(a.gp=new THREE.Vector3()));const ppu=pxPerUnit(gp.z);let h=-(e.oy||0)/ppu;
 const fly=a.kind==='critter'&&a.s==='bat';if(fly)h+=1.7+Math.sin(now/170+e.bx)*.12;
 a.root.position.set(gp.x+(e.rk||0)*.9*(e.enemy?-1:1),Math.max(0,h),gp.z);
 // facing
 const vx=a.px==null?0:(x0-a.px)/Math.max(dt,1e-3);a.px=x0;a.vx=(a.vx||0)*.7+vx*.3;
 const base=e.enemy?-1.2:1.2;let tgt=base;const moving=Math.abs(a.vx)>90&&(e.mv||0)>.2;if(moving)tgt=a.vx>0?1.35:-1.35;
 if(a.kind!=='human')tgt=tgt>0?(a.kind==='dog'?-.35+0:Math.PI/2-1.57):Math.PI;
 if(a.kind==='dog'){tgt=moving?(a.vx>0?-.3:Math.PI+.3):-.45}
 if(a.kind==='critter'){tgt=moving?(a.vx>0?-.2:Math.PI+.2):Math.PI+.35}
 a.yaw+=(tgt-a.yaw)*Math.min(1,dt*14);a.root.rotation.y=a.yaw;
 const dead=e.enemy?e.hp<=0:(e.id==='tom'?!!e.ko:e.hp<=0);
 const fw=e.enemy?-1:1,lean=dead&&e.enemy?0:(e.lean||0)*fw,sq=e.sq||0;
 const big=e.big||0;const sc=1+big*.55;a.root.scale.set(sc,sc*(1+big*.06),sc*(1+big*.15));
 a.inner.rotation.set(0,0,0);a.inner.position.set(0,0,0);
 // flash + alpha
 const fl=e.fl&&now-e.fl<160?1-(now-e.fl)/160:0,al=e.al??1;
 if(a._fl!==fl||a._al!==al||big||a._big){a._fl=fl;a._al=al;a._big=big;for(const m of a.mats){if(m.emissive){m.emissive.setRGB(fl*.9+big*.16,fl*.9+big*.03,fl*.9);}m.transparent=al<1||m.userData.tr;m.opacity=al;m.depthWrite=al>.5}}
 if(a.kind==='human'){
  a.inner.rotation.x=lean*.7;const bs=a.hero?(HSCALE[a.key]||1):1;a.inner.scale.set(bs*(1+sq*.4),bs*(1-sq*.6),bs*(1+sq*.4));
  const busy=a.until&&now<a.until;
  if(dead){if(a.cur!=='death'){play(e,'death',900);a.until=Infinity}}
  else if(!busy){a.until=0;if(e.def)loopTo(a,'crouch');else if(h>.35&&!fly)loopTo(a,'jump',.1);else if(moving)loopTo(a,'run',.1);else loopTo(a,'idle')}
  if(e.id==='cam'){const wk=window.camWk3?window.camWk3():null;setWeapon(a,wk)}
  else if(e.enemy&&e.hold==='none')a.sock.visible=false;else a.sock.visible=true;
  if(e.id==='cam')a.sock.visible=e.hold!=='none';
  a.mixer.update(dt)}
 else if(a.kind==='dog'){const sp=Math.min(1,Math.abs(a.vx)/300),t=now/1000;a.ph=(a.ph||0)+dt*(6+sp*14)*(moving?1:0);
  const sw=Math.sin(a.ph)*.75*(moving?1:0);a.legs[0].rotation.z=sw;a.legs[3].rotation.z=sw;a.legs[1].rotation.z=-sw;a.legs[2].rotation.z=-sw;
  a.body.position.y=.86+(moving?Math.abs(Math.cos(a.ph))*.12:Math.sin(t*2.2)*.015)-sq*.4;a.body.rotation.z=lean*.5+(moving?Math.sin(a.ph*2)*.04:0);
  a.inner.scale.set(DOGS[a.age]*(1+sq*.3),DOGS[a.age]*(1-sq*.5),DOGS[a.age]*(1+sq*.3));
  a.tail.rotation.y=Math.sin(t*(dead?2:14))*.6;a.tail.rotation.z=.6;
  let jaw=0,hz=Math.sin(t*1.4)*.04;const fp=a.fx?(now-a.fxT)/a.fxMs:2;
  if(fp<1){if(a.fx==='bite'){jaw=Math.sin(Math.min(1,fp*1.6)*Math.PI)*.7;hz-=Math.sin(fp*Math.PI)*.2}
   if(a.fx==='bark'||a.fx==='howl'){jaw=.55*Math.sin(Math.min(1,fp*1.3)*Math.PI);hz+=a.fx==='howl'?.7*Math.sin(fp*Math.PI):.2*Math.sin(fp*Math.PI)}
   if(a.fx==='fart'){a.body.rotation.z+=-.25*Math.sin(fp*Math.PI);a.tail.rotation.z=.6+1.2*Math.sin(fp*Math.PI)}}
  if(e.bark)jaw=Math.max(jaw,.5);
  a.jaw.rotation.z=-jaw;a.head.rotation.z=hz-(e.rk||0)*1.2;
  if(dead){a.body.rotation.x=1.35;a.body.position.y=.55;a.legs.forEach(l=>l.rotation.z=.2);a.head.rotation.z=-.2}else a.body.rotation.x=0}
 else{const t=now/1000,p=a.parts;a.inner.scale.setScalar(a.s==='slime'?1:a.s==='rat'?.55:.7);
  if(a.s==='slime'){const w=Math.sin(t*5);p.blob.scale.set(1.25*(1+w*.06+sq*.3),.85*(1-w*.08-sq*.5),1.1*(1+w*.06))}
  if(a.s==='bat'){const f=Math.sin(t*22)*.9;p.w1.rotation.x=f;p.w2.rotation.x=-f}
  if(a.s==='rat'){a.inner.position.y=moving?Math.abs(Math.sin(t*20))*.12:0;if(p.tail)p.tail.rotation.x=Math.sin(t*6)*.3}
  a.inner.rotation.z=-lean*.6;
  if(dead){a.inner.rotation.z=Math.PI*.5;a.inner.position.y=.2}}
}
function frame(now,dt,list,shake){if(!on)return;const seen=new Set();
 for(const e of list){if(!e)continue;const a=actorFor(e);if(!a)continue;seen.add(e);a.root.visible=(e.al??1)>.02;update(a,e,now,dt)}
 for(const[e,a]of[...actors])if(!seen.has(e))kill(a);
 if(S.userData.police){const f=Math.floor(now/180)%4;S.userData.police[0].intensity=f===0?30:0;S.userData.police[1].intensity=f===2?30:0}
 if(S.userData.rain){S.userData.rain.position.y=-((now/1000*22)%14)+7;S.userData.rain.position.x=((now/1000*1.5)%2)}
 cam.position.copy(camBase);if(shake>0){cam.position.x+=(Math.random()-.5)*shake*.012;cam.position.y+=(Math.random()-.5)*shake*.012}cam.lookAt(camLook);
 comp.render();cam.position.copy(camBase);cam.lookAt(camLook);cam.updateMatrixWorld()}
function pt(e,part){const a=actors.get(e);if(!a)return null;a.root.updateMatrixWorld(true);const v=new THREE.Vector3();
 if(a.kind==='human'){const b=part==='hand'?a.B.RightHand:part==='top'?a.B.Head:a.B.Chest;b.getWorldPosition(v);if(part==='top'){v.y+=(a.hero?.55:.75*SPEC[a.key].s)*a.root.scale.y}return project(v)}
 if(a.kind==='dog'){(part==='top'?a.head:a.body).getWorldPosition(v);if(part==='top')v.y+=.5*a.root.scale.y*DOGS[a.age];return project(v)}
 a.inner.getWorldPosition(v);v.y+=part==='top'?1.3:.5;return project(v)}
function resize(w,h,pr){R.setPixelRatio(pr);R.setSize(w,h,false);comp.setPixelRatio(pr);comp.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}

// ---------- portraits ----------
let PR=null;function snapshot(key,W,Hh){if(!PR){PR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});PR.toneMapping=THREE.ACESFilmicToneMapping;PR.toneMappingExposure=1.1;PR.setClearColor(0,0)}const pr=PR;pr.setSize(W,Hh,false);
 const old=S;const PS=new THREE.Scene();S=PS;PS.add(new THREE.HemisphereLight(0xb8c0ff,0x302838,1.6));const k=new THREE.DirectionalLight(0xfff0e0,2.2);k.position.set(2,4,6);PS.add(k);const r2=new THREE.DirectionalLight(0x80a0ff,1.2);r2.position.set(-4,3,-3);PS.add(r2);
 let a;const dog=key.startsWith('tom');if(dog)a=bulldog(+key[3]);else if(['rat','bat','slime'].includes(key))a=critter(key);else a=human(key);
 if(a.kind==='human'){a.root.rotation.y=key==='lauren'||key==='keeper'||key.startsWith('cam')?.35:-.35;a.mixer.setTime(.4)}else{a.root.rotation.y=dog?-.5:Math.PI+.5}
 const bx=new THREE.Box3().setFromObject(a.root,true),c=bx.getCenter(new THREE.Vector3()),sz=bx.getSize(new THREE.Vector3());
 const pc=new THREE.PerspectiveCamera(24,W/Hh,.1,100);const fitH=Math.max(sz.y,sz.x*Hh/W)*1.12;const dist=fitH/2/Math.tan(12*Math.PI/180);pc.position.set(c.x,c.y+sz.y*.04,c.z+dist);pc.lookAt(c.x,c.y,c.z);
 pr.render(PS,pc);const out=document.createElement('canvas');out.width=W;out.height=Hh;out.getContext('2d').drawImage(pr.domElement,0,0);S=old;return out}
function snapDone(){if(PR){PR.dispose();PR.forceContextLoss();PR=null}}

async function init(canvas,opt={}){const lowQ=!!opt.low;
 R=new THREE.WebGLRenderer({canvas,antialias:!lowQ,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
 S=new THREE.Scene();TL=new THREE.TextureLoader();heroInit(toon,addOL);
 await Promise.all([...Object.entries(MODELS).map(async([k,u])=>{gltf[k]=await GL.loadAsync(u)}),...Object.entries(ANIMS).map(async([k,u])=>{const g=await GL.loadAsync(u);clips[k]=g.animations.find(c=>c.name!=='0.Targeting Pose'&&c.duration>.01)||g.animations[0]}),
  ...Object.entries(SKINS).map(async([k,u])=>{const t=await TL.loadAsync(u);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;texs[k]=t})]);
 await Promise.all(Object.entries(CITY).map(async([k,u])=>{cityG[k]=await GL.loadAsync(u)}));
 buildStreet(lowQ);
 cam=new THREE.PerspectiveCamera(31,GW/GH,.1,200);cam.position.copy(camBase);cam.lookAt(camLook);cam.updateMatrixWorld();
 comp=new EffectComposer(R);comp.addPass(new RenderPass(S,cam));bloom=new UnrealBloomPass(new THREE.Vector2(GW,GH),.5,.6,.82);if(!lowQ){comp.addPass(new BokehPass(S,cam,{focus:16.5,aperture:.0009,maxblur:.0065}));comp.addPass(bloom)}
 comp.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float v=smoothstep(.95,.35,length(vUv-.5));c.rgb=mix(c.rgb*vec3(.85,.8,1.05),c.rgb,v);c.rgb*=mix(.6,1.,v);gl_FragColor=c;}'}));
 comp.addPass(new OutputPass());
 setDistrict(1);on=true;W3D.on=true}
const W3D={on:false,init,frame,play,pt,resize,setDistrict,snapshot,snapDone,ground:(x,y)=>ground(x,y).toArray()};
window.W3D=W3D;
