#!/usr/bin/env python3
# Builds the clean-2D version of the game from the current single-file game (3D bundle removed).
import re,sys
src=open('/home/user/t/cur_no3d.html').read()
vec=open('/home/user/v2/vec.js').read();wpn=open('/home/user/v2/wpn.js').read();bd=open('/home/user/v2/backdrop.js').read()
def rep(a,b,count=1):
    global src
    assert a in src,('missing',a[:80]);src=src.replace(a,b,count)
rep('<canvas id="gl3" aria-hidden="true"></canvas>','')
i=src.index('<script>',src.index('<body'))
src=src[:i]+'<script>/* Clean 2D character art and weapons: original, hand-written vector drawing code */\n'+vec+'\n'+wpn+'\n</script>\n'+src[i:]
# rigs: vector characters instead of image parts
rep("function loadRigs(){const jobs=[];","function loadRigs(){return Promise.resolve();const jobs=[];")
rep("function rigOf(e){if(e.id==='cam')return RIG['cam'+age()];if(e.id==='tom')return RIG['tom'+age()];if(e.enemy)return RIG[e.s];return null}",
    "function vkey(e){return e.id==='cam'?'cam'+age():e.id==='tom'?'tom'+age():e.enemy&&VEC.L[e.s]?e.s:null}\nfunction rigOf(e){const k=vkey(e);return k?{key:k}:null}")
rep("const wk=e.id==='cam'?camWk():HWP[e.s];const W=wk?WDRAW[wk]:null;","const wk=e.id==='cam'?camWk():HWP[e.s];const W=wk?(VW[wk]||WDRAW[wk]):null;")
rep("e._M=drawRig(g2,rg,poseOf(e,now,rg),x,y,{rootY:dog?-21:-88.5,flip:!!e.enemy,flash:flA,weapon:W});",
    "const k=rg.key,s=dog?[1.55,2.0,2.4][age()]:U*(VEC.SCALE[k]||1);const M=VEC.pose(k,poseOf(e,now,rg),x,y,s,!!e.enemy);VEC.draw(g2,k,M,{weapon:W,flash:flA,big:bg>0});e._M=M;")
# weapons everywhere (thrown shield etc.)
rep("function poseOf(e,now,rg){","Object.assign(WDRAW,VW,{shieldP:g=>{g.save();g.translate(-2,-14);VW.shield(g);g.restore()}});\nfunction poseOf(e,now,rg){")
# portraits / story sprites rendered from the same vector art
rep("function loadArt(){return loadRigs().then(()=>Promise.all(",
    "function vecSprites(){const IH={torso:.04,head:-.03,fsh:-.08,fel:-.35,fwr:.25,bsh:.12,bel:-.25,bwr:.1,fhip:-.14,fknee:.12,fankle:.02,bhip:.16,bknee:.08,bankle:-.24},ID={fleg1:.05,fleg2:-.05,bleg1:.08,bleg2:-.05,blow1:.1,blow2:.05};\n"
    " const mk=(k,kind,fn)=>{const Wd=360,Hd=kind==='low'?312:615;const c=document.createElement('canvas');c.width=Wd;c.height=Hd;const g=c.getContext('2d');g.__base=g.getTransform();fn(g,Wd,Hd);\n"
    "  const w=document.createElement('canvas');w.width=Wd;w.height=Hd;const wg=w.getContext('2d');wg.drawImage(c,0,0);wg.globalCompositeOperation='source-in';wg.fillStyle='#fff';wg.fillRect(0,0,Wd,Hd);\n"
    "  const a=g.getImageData(0,0,Wd,Hd).data;let top=0;f:for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++)if(a[(y*Wd+x)*4+3]>40){top=y;break f}c.white=w;c.kind=kind;c.top=top/Hd;SP[k]=c};\n"
    " for(const k of['cam0','cam1','cam2','lauren','keeper','gob','skel','orc','wraith','troll','boss','doc','ivan'])mk(k,'tall',(g,Wd,Hd)=>{const s=2.62*(VEC.SCALE[k]||1);VEC.draw(g,k,VEC.pose(k,IH,Wd/2-8,Hd-14,s,false),{})});\n"
    " for(let a=0;a<3;a++){const k='tom'+a;mk(k,'low',(g,Wd,Hd)=>{const s=[2.3,2.75,3.1][a];VEC.draw(g,k,VEC.pose(k,ID,Wd/2-16*s,Hd-10,s,false),{})})}\n"
    " for(const k of['rat','bat','slime','sparkit'])mk(k,'low',(g,Wd,Hd)=>{g.translate(Wd/2,Hd-12);g.scale(3,3);VEC.critter(g,k)})}\n"
    "function loadArt(){return loadRigs().then(()=>Promise.all(")
rep("img.onerror=()=>{console.error('art failed',k);res()};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}))))}",
    "img.onerror=()=>{console.error('art failed',k);res()};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})))).then(vecSprites)}")
# backdrop
a=src.index('function paintBackdrop(){');b=src.index('const TH={gob:',a)
src=src[:a]+bd+'\n'+src[b:]
# softer rain + lamp glow tuned to the new street
rep("cx.strokeStyle='rgba(170,190,230,.22)';cx.lineWidth=1.2;","cx.strokeStyle='rgba(200,215,245,.16)';cx.lineWidth=1.1;")
rep("if(mode==='battle'&&B){const list=","if(!D3&&!(mode==='battle'&&B)){for(const[e,k]of[[G.cam,'cam'],[G.tom,'tom']]){if(e.bx==null||mode!=='battle'){e.bx=PSLOT[k][0];e.by=PSLOT[k][1];e.ox=e.ox||0;e.oy=e.oy||0}drawEnt(e,now)}}\n if(mode==='battle'&&B){const list=")
open(sys.argv[1] if len(sys.argv)>1 else '/home/user/v2/index.html','w').write(src)
print('ok',len(src))
