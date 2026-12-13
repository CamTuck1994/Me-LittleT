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

gp=open('/home/user/v2/gameplay.js').read()
rep("function newRun(){",gp+"\nfunction newRun(){")
rep("G={depth:1,maxD:1,gold:0,","G={keys:[],depth:1,maxD:1,gold:0,")
rep("const n=r.cols[i][j];$('mapui').hidden=true;\n if(","const n=r.cols[i][j];$('mapui').hidden=true;\n if(n.t!=='boss'&&n.t!=='showdown'&&i>0&&R(100)<(hasK('map')?36:26)){mode='enc';return encounter(()=>runNode(n))}runNode(n)}\nfunction runNode(n){\n if(")
rep("function showMap(){mode='map';","function showMap(){if(G.pending){const f=G.pending;G.pending=null;return f()}mode='map';")
rep("pick(['Rain on the high street','Back alleys','Under the railway arches','Market square','The docks','Old town','Neon strip'])","DNAME[G.depth]")
rep("say('Hot chocolate for Cam, a sausage roll for Thomas. Both feel much better.','good');","if(hasK('card')){G.cam.inv.push('treat');say('The butcher\\'s loyalty card gets Thomas a free bacon treat.','good')}say('Hot chocolate for Cam, a sausage roll for Thomas. Both feel much better.','good');")
rep("function mystery(){const r=R(100),d=G.depth;","function mystery(){const r=R(100),d=G.depth;if(R(100)<14){msg('Dark alley','Behind a loose brick, someone has hidden a little bundle.'+giveKey(),'mystery');return}")
rep("let gear='';","let gear='';if(kind==='showdown')gear+=giveKey();")
rep("if(kind==='elite')tg=Math.round(tg*1.3);G.gold+=tg;","if(kind==='elite')tg=Math.round(tg*1.3);if(hasK('dice'))tg=Math.round(tg*1.25);G.gold+=tg;")
rep("const h=16+G.depth*4;","const h=Math.round((16+G.depth*4)*(hasK('flask')?1.5:1));",2)
rep("if(w===G.tom)await tomBite(w,tg);else await sparkZap(w,tg);hurt(w,tg,dmgCalc(w,tg));","if(w===G.tom)await tomBite(w,tg);else await sparkZap(w,tg);hurt(w,tg,dmgCalc(w,tg));if(w===G.tom&&hasK('ball')&&tg.hp>0&&Math.random()<.3){await wait(220);hurt(w,tg,dmgCalc(w,tg));say('Thomas bounces back in for a second bite!','good')}")
rep("let d=Math.max(1,a.a+rr(-1,2)-(o.pierce?0:b.d))*mult;","let d=Math.max(1,a.a+rr(-1,2)-(o.pierce?0:b.d))*mult;if(!a.enemy&&(b.show||b.boss)&&hasK('photo'))d*=1.25;")
rep("busy:false,ambush};","busy:false,ambush};if(hasK('radio')&&(kind==='showdown'||kind==='boss')){for(const e of en)e.hp=Math.max(1,e.hp-Math.round(e.mhp*.12));say('Lauren radios in a patrol car. The siren rattles the crooks, and each one loses 12% of their health.','good')}")
rep("G.stock=makeStock();G.bg=null;","G.stock=makeStock();G.bg=null;if(hasK('pass'))G.cam.inv.push('scroll');")
rep('<h3>Pack</h3><div class="inv" id="inv"></div>','<h3>Pack</h3><div class="inv" id="inv"></div><h3>Key items</h3><div class="kit" id="kit"></div>')
rep("$('meta').innerHTML=","{const kk=G.keys||[],el=$('kit');if(el)el.innerHTML=kk.length?kk.map(k=>`<div>${kicon(k)}<span><b>${KEY[k].n}</b><em>${KEY[k].d}</em></span></div>`).join(''):'<p class=\"empty\">None yet. Explore Port Ellis to find them.</p>'}$('meta').innerHTML=")
rep("</style>",".kit div{display:flex;gap:.6em;align-items:center;padding:.4em .6em;border:1px solid #2a3350;border-radius:8px;margin:.3em 0;background:#141a2c}.kit b{font-size:.92em}.kit em{display:block;font-style:normal;font-size:.8em;color:#9aa4b8}.kit .empty{color:#7a8296;font-size:.9em;margin:.2em 0}.encb{display:flex;gap:.6em;justify-content:center;flex-wrap:wrap;margin-top:.4em}</style>")
rep("if(!$('ov').hidden){if(G&&G.offer){if(/^[123]$/.test(e.key)){e.preventDefault();takeBoon(+e.key-1)}return}","if(!$('ov').hidden){if(G&&G.offer){if(/^[123]$/.test(e.key)){e.preventDefault();takeBoon(+e.key-1)}return}\n  {const bs=$('ov').querySelectorAll('.encb button:not(:disabled)');if(bs.length){if(/^[12]$/.test(e.key)&&bs[+e.key-1]){e.preventDefault();bs[+e.key-1].click()}return}}")
rep("if(!D3&&!(B&&B.kind==='boss')){cx.globalCompositeOperation='lighter';","if(!D3&&G.bg&&G.bg.lamp){cx.globalCompositeOperation='lighter';")
rep("cx.lineWidth=1.1;cx.beginPath();for(const r of rain)","cx.lineWidth=1.1;cx.beginPath();if(!(G.bg&&G.bg.indoor))for(const r of rain)")


# ===== content expansion =====
g2=open('/home/user/v2/gameplay2.js').read()
rep("\nfunction newRun(){","\n"+g2+"\nfunction newRun(){")
# weapons: thrown weapon draws itself, swings can strike twice, burn and freeze
rep("draw:WDRAW.shieldP}","draw:(WDRAW[c.wpn.k+'P']||WDRAW.shieldP)}",3)
rep("if(sp==='drain'&&r&&r.d>2)","if(sp==='twice'&&tg.hp>0){await tween(c,{ang:-1.4,lean:-.06},110,'out');await tween(c,{ang:1.6,lean:.2},90,'in');hurt(c,tg,dmgCalc(c,tg,.75,o))}\n if(sp==='burn'&&r){B.poison=Math.max(B.poison||0,3);B.fire=1;const[x,y]=hitPt(tg);for(let i=0;i<20;i++){const an=Math.random()*6.28,v=50+Math.random()*140;P.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v-120,l:0,m:.6+Math.random()*.4,c:pick(['255,150,50','255,90,40','255,210,90']),s:6,g:0})}}\n if(sp==='drain'&&r&&r.d>2)")
rep("  hurt(c,tg,r);\n  if(sp==='twice'","  hurt(c,tg,r);if(sp==='freeze'&&r&&tg.hp>0&&Math.random()<.4)freeze(tg);\n  if(sp==='twice'")
rep("async function camAttack(tg){","function freeze(e){e.frozen=1;const[x,y]=hitPt(e);pop(e,'Frozen!','#9fe0ff');for(let i=0;i<16;i++){const an=Math.random()*6.28,v=40+Math.random()*120;P.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,l:0,m:.7,c:'170,230,255',s:5,g:0})}}\nasync function camAttack(tg){")
rep("if(cmd.t==='enemy'){","if(cmd.t==='enemy'){if(w.frozen){w.frozen=0;pop(w,'Stunned','#9fe0ff');say(`${cap(w.name)} is stunned and loses a turn.`,'dim');await wait(380);return}")
rep("B.poison=3;await tween(t,","B.poison=3;B.fire=0;await tween(t,")
rep("c:'140,220,60',s:9,g:0});e.hp-=pd;","c:B.fire?pick(['255,150,50','255,90,40']):'140,220,60',s:9,g:0});e.hp-=pd;")
rep("say(`The stink lingers. Every crook takes ${pd} poison damage.`,'good')","say(B.fire?`Flames lick at the crooks. Every crook takes ${pd} burn damage.`:`The stink lingers. Every crook takes ${pd} poison damage.`,'good')")
rep("${p.guard?' · guarding':''}","${p.guard?' · guarding':''}${p.id==='cam'&&B.rage?' · fizz '+B.rage:''}${p.id==='tom'&&B.bone?' · bone '+B.bone:''}")
rep("<span>${cap(e.name.replace(/^the /,''))}</span>","<span>${cap(e.name.replace(/^the /,''))}${e.frozen?' · stunned':''}</span>")
# items
rep("  if(k==='scroll'){say(","""  if(k==='medkit'){c.hp=c.mhp;t.ko=false;t.hp=t.mhp;pop(c,'Full!','#9ee6b0');pop(t,'Full!','#9ee6b0');FX.push({k:'ring',t:now(),e:c,c:'90,220,140'});FX.push({k:'ring',t:now(),e:t,c:'90,220,140'});say('Cam opens the trauma kit. Cam and Thomas are fully healed.','good')}
  if(k==='pepper'){const al=alive();if(al.length){const tg=al.reduce((a,b)=>b.hp>a.hp?b:a);A3(c,'attack',300);await tween(c,{ang:1.5,lean:.08},160);const[hx,hy]=handPos(),[tx,ty]=hitPt(tg);for(let i=0;i<30;i++){const f=Math.random();P.push({x:hx+(tx-hx)*f*.3,y:hy+(ty-hy)*f*.3,vx:(tx-hx)*1.6+(Math.random()-.5)*60,vy:(ty-hy)*1.6+(Math.random()-.5)*60,l:0,m:.45,c:'255,120,80',s:7,g:0})}await wait(300);hurt(c,tg,{d:8+G.depth*2,cr:false},'none');if(tg.hp>0)freeze(tg);say(`Pepper spray! ${cap(tg.name)} is coughing too hard to fight.`,'good');tween(c,{ang:0,lean:0},220)}}
  if(k==='cola'){B.rage=3;pop(c,'FIZZ!','#ffd34d',true);FX.push({k:'ring',t:now(),e:c,c:'255,210,80'});say('Cam downs a fizzy cola. He is buzzing! (Hits 40% harder for 3 rounds)','good')}
  if(k==='bone'){if(t.ko){t.ko=false;t.hp=Math.ceil(t.mhp*.3)}B.bone=3;pop(t,'CHOMP!','#ffd08a',true);FX.push({k:'ring',t:now(),e:t,c:'255,200,90'});say('Thomas crunches the giant bone and gets fired up. (Hits 50% harder for 3 rounds)','good')}
  if(k==='marbles'){let n=0;for(const e of alive()){if(e.fly)continue;tween(e,{lean:-.3,oy:-10},150).then(()=>tween(e,{lean:0,oy:0},300));if(Math.random()<.5){freeze(e);n++}}say(n?`Marbles everywhere! ${n} crook${n>1?'s go':' goes'} flying.`:'Marbles everywhere, but the crooks keep their footing.','good')}
  if(k==='scroll'){say(""")
rep("(k==='treat'&&G.tom.hp>=G.tom.mhp&&!G.tom.ko)","(k==='treat'&&G.tom.hp>=G.tom.mhp&&!G.tom.ko)||(k==='bone'&&B.bone>0)||(k==='cola'&&B.rage>0)")
rep("(k==='scroll'&&(B.kind==='showdown'||B.kind==='boss'))","(k==='scroll'&&(B.kind==='showdown'||B.kind==='boss'||B.kind==='rival'))")
rep("say('Thomas devours the bacon treat. Fully healed.','good')}else return;","say('Thomas devours the bacon treat. Fully healed.','good')}\n else if(k==='medkit'){if(c.hp>=c.mhp&&t.hp>=t.mhp&&!t.ko)return;c.hp=c.mhp;t.ko=false;t.hp=t.mhp;say('Trauma kit. Cam and Thomas are fully healed.','good')}else return;")
rep("!(k==='potion'||k==='treat')","!(k==='potion'||k==='treat'||k==='medkit')")
rep("const k=pick(['potion','potion','treat','bomb','scroll']);","const k=pick(DROPS);")
rep("const k=pick(['potion','treat','bomb','scroll']);","const k=pick(DROPS);")
rep(" {n:'Dog chew',d:'Thomas +1 attack',p:24+d*4,once:1,f:()=>{G.tom.a++}}];",
    " {n:'Dog chew',d:'Thomas +1 attack',p:24+d*4,once:1,f:()=>{G.tom.a++}},\n {n:'Trauma kit',d:'Fully heals Cam and Thomas',p:30+d*5,f:()=>c.inv.push('medkit')},\n {n:'Pepper spray',d:'Hurts and stuns the toughest crook',p:14+d*3,f:()=>c.inv.push('pepper')},\n {n:'Fizzy cola',d:'Cam hits 40% harder for 3 rounds',p:14+d*3,f:()=>c.inv.push('cola')},\n {n:'Giant bone',d:'Thomas hits 50% harder for 3 rounds',p:12+d*3,f:()=>c.inv.push('bone')},\n {n:'Bag of marbles',d:'Crooks may slip and lose a turn',p:16+d*3,f:()=>c.inv.push('marbles')},\n {n:'Protein bar',d:'Cam +1 defence',p:34+d*5,once:1,f:()=>{c.bd++;equip()}}];")
rep(".sort(()=>Math.random()-.5).slice(0,5))}",".sort(()=>Math.random()-.5).slice(0,6))}")
# damage modifiers and key items
rep("function dmgCalc(a,b,mult=1,o={}){if(Math.random()<.08)return 0;","function dmgCalc(a,b,mult=1,o={}){if(Math.random()<.08)return 0;if(b===G.cam&&hasK('trainers')&&Math.random()<.12)return 0;")
rep("if(b.def)d*=.5;return{","if(b.def)d*=.5;if(a===G.cam&&B.rage)d*=1.4;if(a===G.tom&&B.bone)d*=1.5;if(b===G.cam&&hasK('umbrella'))d=Math.max(1,d-2);return{")
rep("if(B.howl)B.howl--;","if(B.howl)B.howl--;if(B.rage)B.rage--;if(B.bone)B.bone--;")
rep(" b.hp-=r.d;b.fl=performance.now();"," b.hp-=r.d;b.fl=performance.now();if(b===G.cam&&b.hp<=0&&hasK('medal')&&!G.medalUsed){G.medalUsed=1;b.hp=1;pop(b,'Lucky medal!','#ffd34d',true);say('The lucky medal glints. Cam staggers, but stays on his feet!','good')}")
rep("if(G.perk.pack&&!B.revived)","if((G.perk.pack||hasK('bandana'))&&!B.revived)")
rep("c.hp=Math.min(c.mhp,c.hp+Math.ceil(c.mhp*.5));t.ko=false;t.hp=Math.min(t.mhp,Math.max(t.hp,0)+Math.ceil(t.mhp*.5));","{const f=hasK('cookbook')?1:.5;c.hp=Math.min(c.mhp,c.hp+Math.ceil(c.mhp*f));t.ko=false;t.hp=Math.min(t.mhp,Math.max(t.hp,0)+Math.ceil(t.mhp*f))}")
rep("'Hot chocolate for Cam and a sausage roll for Thomas. Both of you get back half your health.'","'Hot chocolate for Cam and a sausage roll for Thomas. '+(hasK('cookbook')?'Gran\\'s recipe book turns it into a proper feast, and both of you are fully healed.':'Both of you get back half your health.')")
rep("function gainXp(n){const c=G.cam,t=G.tom;c.xp+=n;","function gainXp(n){const c=G.cam,t=G.tom;if(hasK('badge'))n=Math.round(n*1.2);c.xp+=n;")
rep("else if(r<80){say('Ambush!'","else if(r<80&&!hasK('keyring')){say('Ambush!'")
rep("if(hasK('dice'))tg=Math.round(tg*1.25);","if(hasK('dice'))tg=Math.round(tg*1.25);if(kind==='rival')tg=Math.round(tg*1.6);if(G.perk.tings)tg=Math.round(tg*(1+G.perk.tings));")
rep("c.hp=Math.min(c.mhp,c.hp+Math.ceil(c.mhp*.3));t.hp=Math.min(t.mhp,t.hp+Math.ceil(t.mhp*.3));","{const hf=.3+(G.perk.heal||0);c.hp=Math.min(c.mhp,c.hp+Math.ceil(c.mhp*hf));t.hp=Math.min(t.mhp,t.hp+Math.ceil(t.mhp*hf))}")
rep("if(kind==='showdown')gear+=giveKey();","if(kind==='showdown'||kind==='rival')gear+=giveKey();")
rep("gear=` Picked up a ${c.arm.n.toLowerCase()}!`","gear+=` Picked up a ${c.arm.n.toLowerCase()}!`")
# crooks
rep("pool=MON.filter(e=>d>=e.min&&d<=e.max)","pool=MON.filter(e=>d>=e.min&&d<=e.max&&(!e.dz||e.dz.includes(d)))")
rep("mkEnemy(MON[6],1,0),mkEnemy(MON[6],2,0)","mkEnemy(MON.find(e=>e.s==='wraith'),1,0),mkEnemy(MON.find(e=>e.s==='wraith'),2,0)")
rep("if(s2==='rat')","if(s2==='rat'||s2==='cat'||s2==='goose'||s2==='brutus')")
rep("if(s2==='bat')","if(s2==='bat'||s2==='gull')")
rep("if(s2==='gob'){","if(s2==='gob'||s2==='bouncer'){")
rep("({rat:'claw',bat:'peck',slime:'splat',gob:'claw',orc:'whip'})","({rat:'claw',bat:'peck',slime:'splat',gob:'claw',orc:'whip',cat:'claw',goose:'peck',gull:'peck',brutus:'bite',bouncer:'smash'})")
rep("const sizeOf=e=>{const s=SP[spriteOf(e)];","const sizeOf=e=>{if(e.sz)return e.sz;const s=SP[spriteOf(e)];")
rep("'boss','doc','ivan'])mk(k,'tall'","'boss','doc','ivan','tagger','gaz','dock','dora','skater','frank','rita','dj','bouncer','scrapper','suit','penny'])mk(k,'tall'")
rep("for(const k of['rat','bat','slime','sparkit'])mk(k,'low'","mk('brutus','low',(g,Wd,Hd)=>{const s=2.75;VEC.draw(g,'brutus',VEC.pose('brutus',ID,Wd/2-16*s,Hd-10,s,false),{})});\n for(const k of['rat','bat','slime','sparkit','gull','goose','cat'])mk(k,'low'")
# rival dog uses the dog rig
rep("e.enemy&&VEC.L[e.s]?e.s:null","e.enemy&&(VEC.L[e.s]||e.s==='brutus')?e.s:null")
rep("function drawRigEnt(e,rg,x,y,now,flA){const dog=e.id==='tom';","function drawRigEnt(e,rg,x,y,now,flA){const dog=e.id==='tom'||e.s==='brutus';")
rep("s=dog?[1.55,2.0,2.4][age()]:U*","s=e.s==='brutus'?2.6:dog?[1.55,2.0,2.4][age()]:U*")
rep("function poseOf(e,now,rg){const dog=e.id==='tom',","function poseOf(e,now,rg){const dog=e.id==='tom'||e.s==='brutus',")
rep("y:e.id==='tom'?-34:-54","y:(e.id==='tom'||e.s==='brutus')?-34:-54")
# rival node on the map
rep("cols[1+R(2)][R(2)]={t:'shop'};","cols[1+R(2)][R(2)]={t:'shop'};\n if(RIV[G.depth]&&R(100)<75){const i=1+R(2),js=[0,1].filter(j=>cols[i][j].t!=='shop');if(js.length)cols[i][pick(js)]={t:'rival'}}")
rep("showdown:['Gang boss','orc','District showdown'],","showdown:['Gang boss','orc','District showdown'],rival:['Rival','gaz','Tough. Drops a key item'],")
rep("if(n.t==='showdown'&&STORY.bosses[G.depth]){nm=STORY.bosses[G.depth].n}","if(n.t==='showdown'&&STORY.bosses[G.depth]){nm=STORY.bosses[G.depth].n}if(n.t==='rival'&&RIV[G.depth]){nm=RIV[G.depth].n}")
rep("STORY.bosses[G.depth].s:NODE[n.t][1]}","STORY.bosses[G.depth].s:n.t==='rival'&&RIV[G.depth]?RIV[G.depth].s:NODE[n.t][1]}")
rep("if(n.t==='fight'||n.t==='elite'||","if(n.t==='fight'||n.t==='rival'||n.t==='elite'||")
rep(" if(kind==='boss'){en.push(mkEnemy(BOSS,0,0));"," if(kind==='rival'){const rv=RIV[d],low=rv.s==='brutus'||rv.s==='goose',sl=low?[2,0,1]:[0,1,2];en.push(mkEnemy(rv,sl[0],0));Object.assign(en[0],{name:rv.n+', '+rv.t,show:1,rival:1});const mp=MON.filter(e=>rv.m.includes(e.s)&&(!e.dz||e.dz.includes(d)));for(let i=1;i<=(d<=2?1:2);i++)en.push(mkEnemy(pick(mp.length?mp:pool),sl[i],0))}\n else if(kind==='boss'){en.push(mkEnemy(BOSS,0,0));")
rep("kind==='showdown'?`${cap(en[0].name)} blocks the road with his crew.`","kind==='showdown'||kind==='rival'?`${cap(en[0].name)} blocks the road.`")
rep("const pre=kind==='boss'?STORY.vanePre:","const pre=kind==='rival'?RIV[d].pre:kind==='boss'?STORY.vanePre:")
rep("const post=kind==='showdown'&&STORY.bosses[G.depth]?","const post=kind==='rival'?RIV[G.depth].post:kind==='showdown'&&STORY.bosses[G.depth]?")
rep("kind==='showdown'?bs2||'orc':","kind==='rival'?RIV[G.depth].s:kind==='showdown'?bs2||'orc':")
rep(".node.elite b,.node.showdown b,.node.boss b{color:var(--acc)}",".node.elite b,.node.showdown b,.node.boss b{color:var(--acc)}.node.rival b{color:#c77dff}.node.rival{border-color:#5a3a80}")

open(sys.argv[1] if len(sys.argv)>1 else '/home/user/v2/index.html','w').write(src)
print('ok',len(src))
