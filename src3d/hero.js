// Hand-built smooth characters on the Kenney skeleton (rigid parts per bone, realistic proportions)
import * as THREE from 'three';
import * as SU from 'three/addons/utils/SkeletonUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const BUILD={
 adult:{leg:1.62,foot:1.42,spine:1.05,chest:1.1,up:1.0,neck:.55,head:.62,uarm:1.36,farm:1.06,sh:1,hipW:1,head_s:1,w:1},
 slim:{leg:1.62,foot:1.42,spine:1.05,chest:1.1,up:1.0,neck:.55,head:.62,uarm:1.36,farm:1.06,sh:.95,hipW:.95,head_s:1,w:.9},
 teen:{leg:1.45,foot:1.3,spine:.98,chest:1.02,up:.95,neck:.55,head:.6,uarm:1.25,farm:1.0,sh:.9,hipW:.92,head_s:1.02,w:.84},
 kid:{leg:1.08,foot:1.0,spine:.85,chest:.88,up:.85,neck:.45,head:.55,uarm:.98,farm:.9,sh:.8,hipW:.85,head_s:1.12,w:.8},
 fem:{leg:1.56,foot:1.36,spine:1.0,chest:1.04,up:.95,neck:.55,head:.6,uarm:1.28,farm:1.02,sh:.86,hipW:1.08,head_s:.95,w:.86,fem:1},
 large:{leg:1.5,foot:1.36,spine:1.08,chest:1.15,up:1.05,neck:.45,head:.6,uarm:1.36,farm:1.08,sh:1.12,hipW:1.1,head_s:1.02,w:1.3}};

let toonF,OLF,addOLF;
export function heroInit(toon,addOL){toonF=toon;addOLF=addOL}
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
function wp(o){return o.getWorldPosition(V())}

// geometry helpers
function capsule(r1,r2,len,seg=18){const pts=[];const n=8;for(let i=0;i<=n;i++){const a=-Math.PI/2+i/n*Math.PI/2;pts.push(new THREE.Vector2(Math.cos(a)*r1,Math.sin(a)*r1))}
 for(let i=0;i<=n;i++){const a=i/n*Math.PI/2;pts.push(new THREE.Vector2(Math.cos(a)*r2,len+Math.sin(a)*r2))}return new THREE.LatheGeometry(pts,seg)}
function jawSphere(r,jaw=.3,chin=.04){const g=new THREE.SphereGeometry(r,40,28);const P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(y<0){const t=-y/r;x*=1-jaw*t;z*=1-jaw*.35*t;if(z>0)z+=chin*t*t*r*4*(z/r)}P.setXYZ(i,x,y,z)}g.computeVertexNormals();return g}
function shell(r,phi0,phiL,th0,thL,jaw=.3){const g=new THREE.SphereGeometry(r,40,24,phi0,phiL,th0,thL);const P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(y<0){const t=-y/r;x*=1-jaw*t;z*=1-jaw*.35*t}P.setXYZ(i,x,y,z)}g.computeVertexNormals();return g}
function stripeTex(c1,c2,n=10){const c=document.createElement('canvas');c.width=8;c.height=256;const g=c.getContext('2d');g.fillStyle=c1;g.fillRect(0,0,8,256);g.fillStyle=c2;for(let i=0;i<n;i++)g.fillRect(0,i*256/n,8,256/n/2);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}

export function buildHero(gltfMedium,clipsFor,S,spec){
 const bd=BUILD[spec.build||'adult'];
 const obj=SU.clone(gltfMedium.scene);const kill=[];obj.traverse(o=>{if(o.isMesh)kill.push(o)});kill.forEach(o=>o.parent.remove(o));
 const B={};obj.traverse(o=>{if(o.isBone||o.type==='Bone'||o.isObject3D)B[o.name]=o});
 const sc=(n,f)=>{if(B[n])B[n].position.multiplyScalar(f)};
 for(const s of['Left','Right']){sc(s+'Leg',bd.leg);sc(s+'Foot',bd.foot);sc(s+'ForeArm',bd.uarm);sc(s+'Hand',bd.farm);sc(s+'Arm',bd.sh);if(B[s+'UpLeg']){B[s+'UpLeg'].position.x*=bd.hipW}}
 sc('Spine',bd.spine);sc('Chest',bd.chest);sc('UpperChest',bd.up);sc('Neck',bd.neck);sc('Head',bd.head);
 const root=new THREE.Group(),inner=new THREE.Group();root.add(inner);inner.add(obj);S.add(root);
 obj.updateMatrixWorld(true);
 // ground the feet: shift HipsCtrl
 const toeY=Math.min(wp(B.LeftToes).y,wp(B.RightToes).y),dy=0.02-toeY;B.HipsCtrl.position.y+=dy;obj.updateMatrixWorld(true);
 const mats=[];const M=(c,o={})=>{const m=toonF(Object.assign({color:c},o));mats.push(m);return m};
 const put=(bone,geo,mat,pos,quat,ol=1.045)=>{const m=new THREE.Mesh(geo,mat);m.position.copy(pos);if(quat)m.quaternion.copy(quat);m.castShadow=true;S.add(m);if(ol)addOLF(m,ol);m.updateMatrixWorld(true);B[bone].attach(m);return m};
 const segQ=(a,b)=>new THREE.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());
 const seg=(bone,a,b,r1,r2,mat,ol)=>put(bone,capsule(r1,r2,a.distanceTo(b)),mat,a,segQ(a,b),ol);
 const ell=(bone,c,rx,ry,rz,mat,ol=1.04,rot)=>{const g=new THREE.SphereGeometry(1,32,20);g.scale(rx,ry,rz);const m=put(bone,g,mat,c,null,ol);if(rot)m.rotation.set(...rot);return m};
 const J={};for(const n of['Hips','Spine','Chest','UpperChest','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','LeftHandIndex1','RightShoulder','RightArm','RightForeArm','RightHand','RightHandIndex1','LeftUpLeg','LeftLeg','LeftFoot','LeftToes','RightUpLeg','RightLeg','RightFoot','RightToes'])J[n]=wp(B[n]);
 const w=bd.w,fem=!!bd.fem;
 const skin=M(spec.skin),top=spec.top||{},topC=M(top.color||0x777777,top.stripes?{map:stripeTex(top.stripes[0],top.stripes[1],12)}:{}),
  top2=M(top.color2||new THREE.Color(top.color||0x777777).multiplyScalar(.8).getHex()),legC=M(spec.legs||0x2a3a5a),shoeC=M(spec.shoes||0xf2f2f6),soleC=M(spec.sole||0xd23c34);
 const sleeveC=top.sleeve!=null?M(top.sleeve):topC;
 // ---- legs ----
 for(const s of['Left','Right']){const hip=J[s+'UpLeg'],kn=J[s+'Leg'],an=J[s+'Foot'],toe=J[s+'Toes'];
  seg(s+'UpLeg',hip,kn,.165*w*(fem?1.05:1),.125*w,legC);seg(s+'Leg',kn,an,.122*w,.088*w,legC);ell(s+'Leg',kn.clone().lerp(an,.3).add(V(0,0,-.03)),.11*w,.17,.11*w,legC,1.03);
  // shoe
  const fwd=V(toe.x-an.x,0,toe.z-an.z);const L=Math.max(.26,fwd.length()+.12);fwd.normalize();
  const c=an.clone().add(V(0,-an.y+.07,0)).add(fwd.clone().multiplyScalar(L*.32));const q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),fwd);
  put(s+'Foot',new RoundedBoxGeometry(.13*Math.max(.9,w*.9),.13,L,3,.05),shoeC,c,q);
  put(s+'Foot',new RoundedBoxGeometry(.14*Math.max(.9,w*.9),.035,L+.02,2,.015),soleC,c.clone().add(V(0,-.055,0)),q,0)}
 // ---- torso ----
 const hips=J.Hips,sp=J.Spine,ch=J.Chest,up=J.UpperChest,nk=J.Neck,hd=J.Head;
 const tl=top.type||'tee',bulk=tl==='hoodie'?1.1:tl==='coat'||tl==='suit'?1.06:1;
 const lathe=(bone,y0,prof,mat,dz=.72,ol=1.03,ph0=0,phL=Math.PI*2)=>{const pts=prof.map(([h,r])=>new THREE.Vector2(Math.max(.001,r),h));const g=new THREE.LatheGeometry(pts,36,ph0,phL);g.scale(1,1,dz);return put(bone,g,mat,V(hips.x,y0,hips.z-.01),null,ol)};
 const yH=hips.y-.12,yS=up.y+.16,Ht=yS-yH;
 const PW=fem?[.215,.2,.17,.2,.21,.2]:[.2,.2,.19,.23,.255,.25];const k=w*bulk;
 // pelvis (legs colour) and torso (top colour)
 lathe('Hips',yH,[[0,.001],[.02,PW[0]*w*.85],[.12,PW[0]*w],[.24,PW[1]*w],[.3,PW[1]*w*.98]],legC,.74);
 const baseC=tl==='suit'?M(0xf0f0f0):tl==='coat'?M(0x9ab0c8):topC;lathe('Chest',yH+.16,[[0,PW[1]*k*.98],[Ht*.25,PW[2]*k],[Ht*.55,PW[3]*k],[Ht*.78,PW[4]*k],[Ht*.88,PW[5]*k*.92],[Ht*.94,PW[5]*k*.6],[Ht*.97,.11*w]],baseC,.68);
 const jk=(mat,len=0,gap=.42,sc=1.05)=>{const pr=[[0,PW[1]*k*.98*sc],[Ht*.25,PW[2]*k*sc],[Ht*.55,PW[3]*k*sc],[Ht*.78,PW[4]*k*sc],[Ht*.88,PW[5]*k*.92*sc],[Ht*.93,PW[5]*k*.7*sc]];if(len)pr.unshift([-len*.5,PW[1]*k*1.12],[-len,PW[1]*k*1.25]);const m=lathe('Chest',yH+.16,pr,mat,.7,1.02,gap,Math.PI*2-gap*2);m.material.side=THREE.DoubleSide;return m};
 if(tl==='vest')jk(top2,0,.55,1.06);
 if(tl==='suit'){jk(topC,.12,.32,1.04);}
 if(tl==='coat')jk(topC,.72,.22,1.07);
 // waistband / belt
 ell('Hips',hips.clone().lerp(sp,.55),.2*w*bulk*(fem?1.05:1),.05,.145*w*bulk,tl==='hoodie'?top2:M(spec.belt||0x1a1a1e),1.03);
 if(spec.badge){const b=new THREE.Mesh(new THREE.CircleGeometry(.035,6),new THREE.MeshStandardMaterial({color:0xffd45a,metalness:.8,roughness:.3}));b.position.copy(ch.clone().lerp(up,.4).add(V(-.09,.02,.155*w*bulk+.012)));S.add(b);b.updateMatrixWorld(true);B.Chest.attach(b);
  const buckle=new THREE.Mesh(new THREE.BoxGeometry(.06,.04,.01),new THREE.MeshStandardMaterial({color:0xffd45a,metalness:.8,roughness:.3}));buckle.position.copy(hips.clone().lerp(sp,.55).add(V(0,0,.15*w*bulk)));S.add(buckle);buckle.updateMatrixWorld(true);B.Hips.attach(buckle);
  ell('Chest',ch.clone().lerp(up,.45).add(V(.1,.02,.15*w*bulk)),.025,.045,.02,M(0x16161a),1.05)}
 if(tl==='hoodie'){ // hood, drawstrings, pocket, pendant
  put('UpperChest',new THREE.TorusGeometry(.12*w,.055,12,24),topC,up.clone().add(V(0,.1,-.06)),new THREE.Quaternion().setFromEuler(new THREE.Euler(1.25,0,0)));
  ell('UpperChest',up.clone().add(V(0,.02,-.14*w)),.15*w,.14,.07,top2,1.03);
  for(const x of[-.04,.04])seg('Chest',up.clone().add(V(x,.06,.15*w*bulk)),up.clone().add(V(x*1.2,-.16,.16*w*bulk)),.007,.007,M(0xf2f2f2),0);
  ell('Spine',sp.clone().lerp(ch,.2).add(V(0,0,.13*w*bulk)),.13*w,.07,.03,top2,1.03)}
 if(tl==='suit'||top.tie){const sh=M(0xf2f2f2);ell('Chest',ch.clone().lerp(up,.7).add(V(0,.02,.13*w*bulk)),.05,.08,.03,sh,0);seg('Chest',up.clone().add(V(0,0,.155*w*bulk)),ch.clone().add(V(0,-.05,.165*w*bulk)),.018,.028,M(top.tie||0x8a1a2a),0)}
 if(spec.pendant){const pm=new THREE.MeshBasicMaterial({color:0x5ff0ff,toneMapped:false});pm.color.multiplyScalar(2.2);const g=new THREE.Mesh(new THREE.OctahedronGeometry(.03),pm);g.scale.set(.8,1.2,.5);g.position.copy(ch.clone().lerp(up,.35).add(V(0,0,.165*w*bulk)));S.add(g);g.updateMatrixWorld(true);B.Chest.attach(g)}
 // ---- arms ----
 {const sw=Math.abs(J.LeftArm.x-J.RightArm.x)/2;const yc=(J.LeftArm.y+J.RightArm.y)/2-.02;const sc=tl==='tee'||tl==='vest'?topC:sleeveC;
  ell('UpperChest',V(up.x,yc,up.z-.01),sw+.07*w*bulk,.13*bulk,PW[4]*k*.72,sc,1.03);
  for(const s of['Left','Right'])ell(s+'Arm',J[s+'Arm'].clone().lerp(up,.45).add(V(0,-.04,0)),.13*w*bulk,.16,.13*w*bulk,sc,1.03)}
 for(const s of['Left','Right']){const sh=J[s+'Arm'],el=J[s+'ForeArm'],wr=J[s+'Hand'],fi=J[s+'HandIndex1'];const sl=tl==='tee'||tl==='vest'?'short':'long';
  ell(s+'Arm',sh.clone().lerp(el,.08),.122*w*bulk,.122*w*bulk,.122*w*bulk,sl==='short'?topC:sleeveC);
  seg(s+'Arm',sh,el,.13*w*bulk,.105*w*bulk,sl==='short'?skin:sleeveC);
  if(sl==='short')seg(s+'Arm',sh,sh.clone().lerp(el,.45),.115*w*bulk,.105*w*bulk,topC);
  seg(s+'ForeArm',el,wr,.108*w*bulk,.08*w,sl==='short'?skin:sleeveC);
  if(sl!=='short'&&tl!=='shirt')seg(s+'ForeArm',el.clone().lerp(wr,.8),wr,.074*w,.074*w,top2,0);
  // hand: palm + fingers block + thumb
  const dir=fi.clone().sub(wr).normalize();const hc=wr.clone().add(dir.clone().multiplyScalar(.07));
  const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir);const hg=new THREE.SphereGeometry(1,20,14);hg.scale(.075,.105,.045);
  put(s+'Hand',hg,spec.gloves?M(spec.gloves):skin,hc,q);
  const side=s==='Left'?1:-1;seg(s+'Hand',wr.clone().add(V(0,-.01,.03)),wr.clone().add(dir.clone().multiplyScalar(.07)).add(V(0,-.02,.055)),.018,.016,skin,1.06)}
 // ---- neck + head ----
 seg('Neck',nk.clone().add(V(0,-.03,0)),hd.clone().add(V(0,.04,0)),.068*w*(fem?.85:1),.062*w*(fem?.85:1),skin);
 const hs=bd.head_s*1.48,R=.19*hs,c=hd.clone().add(V(0,.2*hs,.025));
 const HSY=1.28,HSZ=1.12;
 const headM=new THREE.Mesh(jawSphere(R,fem?.34:.28,.03),skin);headM.scale.set(1,HSY,HSZ);headM.position.copy(c);headM.castShadow=true;S.add(headM);addOLF(headM,1.03);headM.updateMatrixWorld(true);B.Head.attach(headM);
 const F=(x,y,z)=>c.clone().add(V(x*R,y*R*HSY,z*R*HSZ)); // face coords in head-radius units
 const hm=(geo,mat,pos,rot,scl,ol=0)=>{const m=new THREE.Mesh(geo,mat);m.position.copy(pos);if(rot)m.rotation.set(...rot);if(scl)m.scale.set(...scl);m.castShadow=false;S.add(m);if(ol)addOLF(m,ol);m.updateMatrixWorld(true);B.Head.attach(m);return m};
 const fc=spec.face||{},hairCol=(spec.hair&&spec.hair.color)||0x1a1412;
 // ears
 for(const x of[-1,1])hm(new THREE.SphereGeometry(R*.24,12,10),skin,F(x*.98,-.05,-.05),null,[.45,1,.75],1.06);
 // nose
 hm(new THREE.SphereGeometry(R*.14,14,10),skin,F(0,-.2,.93),[0,0,0],[.7,.9,.8],1.04);
 // eyes
 const ex=.36,ey=.02;const white=M(0xf8f6f2),iris=M(fc.eye||0x3a2414),pup=M(0x0a0808),hl=new THREE.MeshBasicMaterial({color:0xffffff});
 for(const x of[-1,1]){if(fc.mask!=='bala'||true){hm(new THREE.SphereGeometry(R*.17,16,12),white,F(x*ex,ey,.86),null,[1.05,.78,.45]);hm(new THREE.SphereGeometry(R*.11,14,10),iris,F(x*ex,ey,.93),null,[1,1,.4]);hm(new THREE.SphereGeometry(R*.055,10,8),pup,F(x*ex,ey,.965),null,[1,1,.4]);hm(new THREE.SphereGeometry(R*.03,8,6),hl,F(x*ex+.04,ey+.05,.99),null,[1,1,.4])}
  if(fc.lashes)hm(new RoundedBoxGeometry(R*.38,R*.05,R*.05,2,R*.02),M(0x1a1210),F(x*ex,ey+.12,.9),[0,0,x*-.12]);
  const brow=hm(new RoundedBoxGeometry(R*.38,R*.07,R*.08,2,R*.03),M(fc.brow||hairCol),F(x*ex,.26,.88),[0,x*.18,x*(fc.angry?.25:-.1)]);}
 // mouth
 const mouth=new THREE.TorusGeometry(R*.2,R*.03,8,16,Math.PI*.7);hm(mouth,M(fc.lips||0x6a2a22),F(0,-.5,.88),[0,0,Math.PI+Math.PI*.15],[1,fc.smile===0?.3:1,1]);
 if(fc.lips)hm(new THREE.SphereGeometry(R*.14,12,8),M(fc.lips),F(0,-.52,.86),null,[1.3,.5,.5]);
 // stubble / beard
 if(fc.beard){const bm=M(0x1e1410,{transparent:true,opacity:Math.min(.85,fc.beard)});bm.userData.tr=1;const g=shell(R*1.012,Math.PI*.15,Math.PI*.7,Math.PI*.6,Math.PI*.32,fem?.34:.28);hm(g,bm,c.clone(),[0,0,0],[1,HSY,HSZ]);
  if(fc.beard>.3){const mu=M(0x1e1410,{transparent:true,opacity:fc.beard*.9});hm(new THREE.SphereGeometry(R*.24,12,8),mu,F(0,-.36,.92),null,[1.2,.32,.4])}}
 if(fc.mustache)hm(new THREE.TorusGeometry(R*.22,R*.06,8,16,Math.PI),M(hairCol),F(0,-.36,.94),[0,0,0],[1.2,.6,.6]);
 if(fc.mask==='eye'){hm(new RoundedBoxGeometry(R*1.9,R*.34,R*.3,3,R*.1),M(0x101014),F(0,.03,.78))}
 if(fc.mask==='bala'){const bm=M(0x18181c);const g=new THREE.SphereGeometry(R*1.035,40,28);hm(g,bm,c.clone(),null,[1,HSY,HSZ],1.03);for(const x of[-1,1]){hm(new THREE.SphereGeometry(R*.17,16,12),white,F(x*ex,ey,1.0),null,[1.05,.78,.45]);hm(new THREE.SphereGeometry(R*.1,14,10),iris,F(x*ex,ey,1.05),null,[1,1,.4])}hm(new RoundedBoxGeometry(R*1.2,R*.3,R*.2,2,R*.08),skin,F(0,ey,.96))}
 // glasses
 if(fc.glasses){const fr=M(fc.glasses==='shades'?0x0c0c10:0x121214),lens=new THREE.MeshPhysicalMaterial({color:fc.glasses==='shades'?0x101014:0xcfe6ff,transparent:true,opacity:fc.glasses==='shades'?.92:.2,roughness:.05});
  for(const x of[-1,1]){const pts=[];const w2=R*(fc.glasses==='round'?.2:.24),h2=R*(fc.glasses==='round'?.2:.17),r2=R*.08;const cc=F(x*ex,ey,1.02);
   for(let i=0;i<32;i++){const a=i/32*Math.PI*2;let px=Math.cos(a),py=Math.sin(a);if(fc.glasses!=='round'){const sx=Math.sign(px),sy=Math.sign(py);px=sx*Math.pow(Math.abs(px),.35);py=sy*Math.pow(Math.abs(py),.35)}pts.push(V(cc.x+px*w2,cc.y+py*h2,cc.z))}
   const curve=new THREE.CatmullRomCurve3(pts,true);hm(new THREE.TubeGeometry(curve,48,R*.028,6,true),fr,V(),null);
   const ln=new THREE.Mesh(new THREE.CircleGeometry(1,24),lens);ln.scale.set(w2,h2,1);ln.position.copy(cc);S.add(ln);ln.updateMatrixWorld(true);B.Head.attach(ln);
   const t=new THREE.CatmullRomCurve3([F(x*(ex+.24),ey+.02,1.0),F(x*.98,ey+.05,.5),F(x*1.0,ey,-.05)]);hm(new THREE.TubeGeometry(t,12,R*.022,6),fr,V())}
  hm(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([F(-.12,ey+.03,1.04),F(0,ey+.07,1.06),F(.12,ey+.03,1.04)]),8,R*.025,6),fr,V())}
 // hair
 const H=spec.hair||{};const hc=M(hairCol);
 if(H.style&&H.style!=='bald'){
  const cap=(th)=>{const g=shell(R*1.06,0,Math.PI*2,0,th);return hm(g,hc,c.clone(),null,[1,HSY,HSZ],1.03)};
  if(H.style==='buzz'){const g=shell(R*1.02,0,Math.PI*2,0,Math.PI*.42);hm(g,hc,c.clone().add(V(0,0,-.005)),null,[1,HSY,HSZ])}
  else{cap(Math.PI*.42);
   // back of head down to nape
   const gb=shell(R*1.06,Math.PI+.25,Math.PI-.5,Math.PI*.3,Math.PI*.42);hm(gb,hc,c.clone(),null,[1,HSY,HSZ],1.03);
   if((H.style==='swept'||H.style==='slick')&&!spec.hat){for(let i=-2;i<=2;i++){const m=hm(new THREE.SphereGeometry(R*.32,16,12),hc,F(i*.3,.88-Math.abs(i)*.08,.1),[0,i*.2,0],[.9,.45,2.1],1.03)}
   }if(H.style==='swept'||H.style==='slick'){for(const x of[-1,1])hm(new THREE.SphereGeometry(R*.3,14,10),hc,F(x*.9,.3,-.2),null,[.35,.9,1.3],1.03);
    if(H.style==='swept')for(const x of[-.45,0,.45])hm(new THREE.SphereGeometry(R*.28,12,10),hc,F(x,-.1,-.98),null,[1.2,1.3,.6],1.03)}
   if(H.style==='messy')for(let i=0;i<9;i++){const a=i/9*Math.PI*2;hm(new THREE.SphereGeometry(R*.26,10,8),hc,F(Math.cos(a)*.75,.75+Math.sin(i*2.3)*.12,Math.sin(a)*.75),null,[1,.8,1],1.03)}
   if(H.style==='short')for(const x of[-1,1])hm(new THREE.SphereGeometry(R*.28,12,10),hc,F(x*.9,.35,-.15),null,[.3,.7,1.2],1.03);
   if(H.style==='pony'){for(const x of[-1,1]){hm(new THREE.SphereGeometry(R*.34,14,10),hc,F(x*.9,.05,-.1),null,[.34,1.35,1.3],1.03);hm(new THREE.SphereGeometry(R*.14,10,8),H.hl?M(H.hl):hc,F(x*1.0,.05,.25),[0,0,x*.15],[.5,2.2,.8])}
    for(let i=-2;i<=2;i++)hm(new THREE.SphereGeometry(R*.3,14,10),hc,F(i*.28,.86-Math.abs(i)*.06,.42),[0,0,i*.2],[.8,.36,1.4],1.03);
    const hlc=H.hl?M(H.hl):hc;for(const x of[-.35,.3])hm(new THREE.SphereGeometry(R*.16,10,8),hlc,F(x,.9,.35),[0,0,x],[1,.25,2.4]);
    let p=F(0,.25,-1.05);for(let i=0;i<6;i++){const r=R*(.34-i*.035);hm(new THREE.SphereGeometry(r,14,10),i%2&&H.hl?M(H.hl):hc,p.clone(),null,[1,1.3,1],1.03);p=p.add(V(0,-r*1.35,-r*.25))}
    hm(new THREE.TorusGeometry(R*.18,R*.05,8,14),M(0x111114),F(0,.25,-1.05),[Math.PI/2,0,0])}}}
 // hats
 const hat=spec.hat;
 if(hat){const hmC=M(hat.color);
  if(hat.type==='cap'){hm(shell(R*1.1,0,Math.PI*2,0,Math.PI*.38),hmC,c.clone().add(V(0,.012,-.01)),[-.1,0,0],[1.02,HSY*1.0,HSZ*1.02],1.03);
   const bs=new THREE.Shape();const bw=R*.95,bdp=R*.95;bs.moveTo(-bw,0);bs.quadraticCurveTo(-bw,bdp,0,bdp*1.05);bs.quadraticCurveTo(bw,bdp,bw,0);bs.quadraticCurveTo(0,bdp*.2,-bw,0);
   const bg=new THREE.ExtrudeGeometry(bs,{depth:R*.05,bevelEnabled:true,bevelThickness:R*.02,bevelSize:R*.025,bevelSegments:2,curveSegments:20});bg.rotateX(Math.PI/2);const P=bg.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i);P.setY(i,P.getY(i)-.25*R*(x/bw)*(x/bw))}bg.computeVertexNormals();
   hm(bg,hmC,F(0,.6,.72),[.22,0,0],null,1.04);hm(new THREE.SphereGeometry(R*.08,10,8),hmC,F(0,1.14,0))}
  if(hat.type==='beanie'){hm(shell(R*1.1,0,Math.PI*2,0,Math.PI*.47),hmC,c.clone().add(V(0,.02,0)),null,[1.02,HSY*1.1,HSZ*1.02],1.03);
   const cf=M(new THREE.Color(hat.color).multiplyScalar(.75).getHex());const g=new THREE.CylinderGeometry(R*1.13,R*1.13,R*.32,40,1,true);hm(g,cf,F(0,.22,0),[-.08,0,0],[1,1,HSZ],1.02)}
  if(hat.type==='police'){hm(new THREE.CylinderGeometry(R*1.06,R*1.06,R*.42,40),hmC,F(0,.62,-.02),[-.12,0,0],[1,1,HSZ],1.03);
   hm(new THREE.CylinderGeometry(R*1.22,R*1.1,R*.16,40),hmC,F(0,.82,-.06),[-.12,0,0],[1,1,HSZ*1.02],1.03);
   const ck=document.createElement('canvas');ck.width=64;ck.height=8;const g2=ck.getContext('2d');for(let i=0;i<16;i++){g2.fillStyle=i%2?'#f4f4f4':'#111';g2.fillRect(i*4,0,4,4);g2.fillStyle=i%2?'#111':'#f4f4f4';g2.fillRect(i*4,4,4,4)}const ct=new THREE.CanvasTexture(ck);ct.wrapS=THREE.RepeatWrapping;ct.repeat.set(4,1);ct.colorSpace=THREE.SRGBColorSpace;ct.magFilter=THREE.NearestFilter;
   hm(new THREE.CylinderGeometry(R*1.075,R*1.075,R*.16,40,1,true),M(0xffffff,{map:ct}),F(0,.5,-.01),[-.12,0,0],[1,1,HSZ]);
   const bs=new THREE.Shape();const bw=R*.9,bdp=R*.6;bs.moveTo(-bw,0);bs.quadraticCurveTo(-bw,bdp,0,bdp);bs.quadraticCurveTo(bw,bdp,bw,0);bs.quadraticCurveTo(0,bdp*.2,-bw,0);
   const bg=new THREE.ExtrudeGeometry(bs,{depth:R*.04,bevelEnabled:false,curveSegments:16});bg.rotateX(Math.PI/2);hm(bg,M(0x0c0c10),F(0,.42,.75),[.4,0,0],null,1.04);
   const bdg=new THREE.Mesh(new THREE.CircleGeometry(R*.14,6),new THREE.MeshStandardMaterial({color:0xffd45a,metalness:.8,roughness:.3}));bdg.position.copy(F(0,.74,1.0));bdg.rotation.x=-.12;S.add(bdg);bdg.updateMatrixWorld(true);B.Head.attach(bdg)}}
 // weapon socket (+Y along arm outward in bind pose)
 const hp=wp(B.RightHand);const sg=Math.sign(hp.x)||1;const sock=new THREE.Group();sock.position.set(hp.x+sg*.1,hp.y,hp.z);sock.rotation.z=-sg*Math.PI/2;S.add(sock);sock.updateMatrixWorld(true);B.RightHand.attach(sock);
 const mixer=new THREE.AnimationMixer(obj);const clips=clipsFor(dy);const acts={};for(const k in clips)acts[k]=mixer.clipAction(clips[k]);acts.idle.play();mixer.update(Math.random()*2);
 const top_=wp(B.Head).y+R*HSY*1.15+.08;
 return{root,inner,obj,mixer,acts,mats,B,sock,topY:top_}}

// retarget clips: drop per-bone translation/scale tracks, shift hips height
export function heroClips(clips,dy){const out={};for(const k in clips){const c=clips[k].clone();c.tracks=c.tracks.filter(t=>{const[n,p]=t.name.split('.');if(p==='scale')return false;if(p==='position')return n==='HipsCtrl';return true});
 for(const t of c.tracks)if(t.name==='HipsCtrl.position'){const v=t.values;for(let i=1;i<v.length;i+=3)v[i]+=dy}out[k]=c}return out}
