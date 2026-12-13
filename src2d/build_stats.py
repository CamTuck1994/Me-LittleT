#!/usr/bin/env python3
# Adds Luck and Special stats and the character screen to index.html.
# Usage: python3 src2d/build_stats.py index.html   (run once on the pre-stats build)
import sys,os
p=sys.argv[1] if len(sys.argv)>1 else 'index.html'
src=open(p).read()
here=os.path.dirname(os.path.abspath(__file__))
st=open(os.path.join(here,'stats.js')).read()
assert 'function openChar' not in src,'already applied'
def rep(a,b,count=1):
    global src
    assert src.count(a)>=1,('missing',a[:90]);src=src.replace(a,b,count)

# --- stats on the heroes ---
rep("inv:['potion','potion','treat'],spd:10},","inv:['potion','potion','treat'],spd:10,lck:3,spc:3},")
rep("tom:{id:'tom',name:'Thomas',hp:28,mhp:28,a:5,d:0,spd:13,ko:false}};","tom:{id:'tom',name:'Thomas',hp:28,mhp:28,a:5,d:0,spd:13,ko:false,lck:5,spc:2}};")
# level ups grow luck and special
rep("if(c.lvl%3===0)t.d++;t.hp=t.mhp;equip();","if(c.lvl%3===0)t.d++;if(c.lvl%2===0){c.lck++;t.spc++}else c.spc++;if(c.lvl%3===0)t.lck++;t.hp=t.mhp;equip();")

# --- combat math ---
rep("const cr=Math.random()<((G.perk.luck||o.crit)&&!a.enemy?.24:.08);if(cr)d*=2;",
    "const cr=Math.random()<critCh(a,o);if(cr)d*=2;if(!a.enemy&&(o.ab||(cr&&o.crit)))d*=spM(a);")
# Cam's weapon abilities scale with Special
rep("if(sp==='spark'&&r&&Math.random()<.25){r={d:Math.round(r.d*2.5),cr:true};","if(sp==='spark'&&r&&Math.random()<.25){r={d:Math.round(r.d*2.5*spM(c)),cr:true};")
rep("hurt(c,tg,r);if(sp==='freeze'&&r&&tg.hp>0&&Math.random()<.4)freeze(tg);","hurt(c,tg,r);if(sp==='freeze'&&r&&tg.hp>0&&Math.random()<frzCh())freeze(tg);")
rep("hurt(c,tg,dmgCalc(c,tg,.75,o))}","hurt(c,tg,dmgCalc(c,tg,.75,{...o,ab:1}))}",2)
rep("hurt(c,o2,dmgCalc(c,o2,.6,o))","hurt(c,o2,dmgCalc(c,o2,.6,{...o,ab:1}))")
rep("hurt(c,e,dmgCalc(c,e,1,o))}}","hurt(c,e,dmgCalc(c,e,1,{...o,ab:1}))}}")
rep("FX.push({k:'burst',t:T(),x:tx,y:ty});hurt(c,tg,dmgCalc(c,tg,1,o))}","FX.push({k:'burst',t:T(),x:tx,y:ty});hurt(c,tg,dmgCalc(c,tg,1,{...o,ab:sp==='pierce'}))}")
rep("if(sp==='burn'&&r){B.poison=Math.max(B.poison||0,3);B.fire=1;","if(sp==='burn'&&r){B.poison=Math.max(B.poison||0,3);B.fire=1;B.pm=spM(c);")
rep("if(sp==='drain'&&r&&r.d>2){const h=Math.ceil(r.d/3);","if(sp==='drain'&&r&&r.d>2){const h=Math.ceil(r.d/3*spM(c));")
rep("hurt(c,e,dmgCalc(c,e,.6,o),'none')}","hurt(c,e,dmgCalc(c,e,.6,{...o,ab:1}),'none')}")
rep("hurt(c,e,dmgCalc(c,e,.5,{pierce:1}),'none')","hurt(c,e,dmgCalc(c,e,.5,{pierce:1,ab:1}),'none')")
rep("hurt(c,e,dmgCalc(c,e,.7,o),'none')}}","hurt(c,e,dmgCalc(c,e,.7,{...o,ab:1}),'none')}}")
# a regular swing with an ability weapon whose ability is the hit itself
rep("await camSwing(tg,wp.fx==='cut'&&!wp.fc);let r=dmgCalc(c,tg,1,o);","await camSwing(tg,wp.fx==='cut'&&!wp.fc);let r=dmgCalc(c,tg,1,{...o,ab:sp==='drain'||sp==='burn'});")
rep("if(wp.st==='punch'){await camPunch(tg);let r=dmgCalc(c,tg,1,o);","if(wp.st==='punch'){await camPunch(tg);let r=dmgCalc(c,tg,1,{...o,ab:sp==='freeze'});")
# burn and poison ticks scale with whoever caused them
rep("B.poison=3;B.fire=0;","B.poison=3;B.fire=0;B.pm=spM(t);")
rep("const pd=3+G.depth*2;for(const e of alive()){const[x,y]=hitPt(e);","const pd=Math.round((3+G.depth*2)*(B.pm||1));for(const e of alive()){const[x,y]=hitPt(e);")
rep("await wait(500);const pd=3+G.depth*2;","await wait(500);const pd=Math.round((3+G.depth*2)*spM(t));")
# Thomas's Zoomy Crash is a special move
rep("hurt(t,e,dmgCalc(t,e,1.8,{pierce:1}),'none')","hurt(t,e,dmgCalc(t,e,1.8,{pierce:1,ab:1}),'none')")

# --- upgrades and shop ---
rep("{id:'luck',n:'Lucky streak',d:m=>G.perk.luck?`Already lucky, so Cam +${Math.round(m)} attack instead`:'Cam lands critical hits three times as often',f:m=>{if(G.perk.luck){G.cam.ba+=Math.round(m);equip()}else G.perk.luck=1}},",
    "{id:'luck',n:'Lucky streak',d:m=>`Cam and Thomas +${Math.round(4*m)} luck (more critical hits), permanently`,f:m=>{G.cam.lck+=Math.round(4*m);G.tom.lck+=Math.round(4*m)}},\n {id:'spc',n:'Necklace attunement',d:m=>`Cam and Thomas +${Math.round(3*m)} special (weapon abilities and powers hit harder), permanently`,f:m=>{G.cam.spc+=Math.round(3*m);G.tom.spc+=Math.round(3*m)}},")
rep(" {n:'Protein bar',d:'Cam +1 defence',p:34+d*5,once:1,f:()=>{c.bd++;equip()}}];",
    " {n:'Protein bar',d:'Cam +1 defence',p:34+d*5,once:1,f:()=>{c.bd++;equip()}},\n {n:'Four-leaf clover',d:'Cam +2 luck',p:26+d*4,once:1,f:()=>{c.lck+=2}},\n {n:'Comic book',d:'Cam +2 special',p:26+d*4,once:1,f:()=>{c.spc+=2}}];")

# --- sidebar ---
rep("$('cst').textContent=`Atk ${c.a} · Def ${c.d} · ${c.wpn.n}, ${c.arm.n}`;","$('cst').textContent=`Atk ${c.a} · Def ${c.d} · Luck ${c.lck} · Spc ${c.spc}`;")
rep("$('tst').textContent=`Atk ${t.a} · Def ${t.d}`+(tpUnl().length?` · ${tpUnl().map(q=>q.n).join(', ')}`:'');",
    "$('tst').textContent=`Atk ${t.a} · Def ${t.d} · Luck ${t.lck} · Spc ${t.spc}`;")
rep("<span>+${c.wpn.b}</span></div><p class=\"hint\"","<span>+${c.wpn.b}</span></div><div><span><b>${c.arm.n}</b> · armour</span><span>+${c.arm.b}</span></div><p class=\"hint\"")
rep('<div class="card" id="camCard">','<div class="card" id="camCard" role="button" tabindex="0" aria-label="Open Cam\'s character screen" title="Click for Cam\'s stats and gear">')
rep('<div class="card" id="tomCard">','<div class="card" id="tomCard" role="button" tabindex="0" aria-label="Open Thomas\'s character screen" title="Click for Thomas\'s stats and gear">')
rep('<div class="st" id="cst"></div></div></div>','<div class="st" id="cst"></div><div class="more">Stats and gear ▸</div></div></div>')
rep('<div class="st" id="tst"></div></div></div>','<div class="st" id="tst"></div><div class="more">Stats and powers ▸</div></div></div>')
rep('<button class="skip">Skip scene (Esc)</button></div></div>','<button class="skip">Skip scene (Esc)</button></div>\n   <div class="cs" id="cs" hidden role="dialog" aria-modal="true" aria-labelledby="csH"></div></div>')
rep('Pick commands with the mouse, or with','Click Cam or Thomas to see their stats and gear. Pick commands with the mouse, or with')

# --- input ---
rep("addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();",
    "addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();\n if(!$('cs').hidden){if(k==='escape'||k==='c'){e.preventDefault();closeChar()}else if(k==='arrowleft'||k==='arrowright'){e.preventDefault();openChar(CS&&CS.id==='cam'?'tom':'cam')}return}\n if((k==='enter'||k===' ')&&(document.activeElement===$('camCard')||document.activeElement===$('tomCard'))){e.preventDefault();openChar(document.activeElement.id==='camCard'?'cam':'tom');return}")
rep("cv.addEventListener('pointerdown',e=>{if(mode!=='battle'||!B||B.busy||B.menu!=='target')return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;",
    "cv.addEventListener('pointerdown',e=>{if(!G||DLG||!started)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;\n if(!(mode==='battle'&&B&&!B.busy&&B.menu==='target')){const h=[G.cam,G.tom].find(m=>m.hit&&x>=m.hit.x0&&x<=m.hit.x1&&y>=m.hit.y0&&y<=m.hit.y1);if(h)openChar(h.id);return}")
rep("$('inv').addEventListener('click',e=>{const b=e.target.closest('button');if(b)useOnMap(b.dataset.k)});",
    "$('inv').addEventListener('click',e=>{const b=e.target.closest('button');if(b)useOnMap(b.dataset.k)});\n$('camCard').addEventListener('click',()=>openChar('cam'));$('tomCard').addEventListener('click',()=>openChar('tom'));\n$('plist').addEventListener('click',e=>{const r=e.target.closest('.pr2');if(!r)return;const i=[...$('plist').querySelectorAll('.pr2')].indexOf(r);if(i===0)openChar('cam');else if(i===1)openChar('tom')});")

# --- code ---
rep("// ---------- Lauren, shop, overlays ----------",st+"\n// ---------- Lauren, shop, overlays ----------")

# --- styles ---
css=""".card[role=button]{cursor:pointer;transition:border-color .15s,transform .15s}.card[role=button]:hover{border-color:var(--mute)}.card[role=button]:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
.card .more{font-size:12px;color:var(--blue);margin-top:2px;font-weight:700}
.pr2{cursor:pointer}
.cs{position:absolute;inset:0;z-index:8;background:rgba(6,8,14,.9);display:flex;align-items:center;justify-content:center;padding:12px;overflow:auto}
.cs[hidden]{display:none}
.csb{position:relative;background:var(--panel);border:2px solid var(--line);border-radius:12px;width:min(920px,100%);max-height:100%;overflow:auto;padding:12px 14px 14px}
.cst{display:flex;gap:6px;margin:0 44px 10px 0}.cst button{min-height:36px;padding:4px 16px;font:600 16px Oswald,sans-serif;background:#121a2c}.cst button[aria-selected=true]{border-color:var(--acc);color:var(--acc)}
.csx{position:absolute;top:10px;right:12px;min-height:36px;width:40px;padding:0;font-size:18px}
.csg{display:grid;grid-template-columns:minmax(150px,.8fr) minmax(0,1.1fr) minmax(0,1.2fr);gap:14px;align-items:start}
.csp{text-align:center;display:flex;flex-direction:column;gap:5px}.csp canvas{width:auto;max-width:100%;max-height:250px;margin:0 auto;background:radial-gradient(circle at 50% 40%,#2a3448,#0c1018 75%);border-radius:10px}
.csp canvas.low{max-height:170px}
.csp h2{font:700 26px/1.05 Oswald,Impact,sans-serif;margin:4px 0 0;color:var(--acc)}.csp p{margin:0;color:var(--mute);font-size:14px}.csp small{color:var(--mute);font-size:12.5px}
.csb h4{font:600 13px Oswald,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);margin:8px 0 5px}.csb h4:first-child{margin-top:0}
.csr{display:grid;grid-template-columns:1fr auto;gap:0 8px;padding:3px 9px 4px;line-height:1.25;border:1px solid #2a3350;border-radius:8px;margin:0 0 4px;background:#141a2c}
.csr .csn{font-weight:700;font-size:14px}.csr b{font:700 16px Oswald,sans-serif;text-align:right}.csr em{grid-column:1/-1;font-style:normal;font-size:12.5px;color:#9aa4b8}
.csr.lk{border-color:#6a5a1e}.csr.lk b{color:#ffd34d}.csr.sp{border-color:#4d3570}.csr.sp b{color:#c77dff}
.csw{display:grid;grid-template-columns:1fr auto;gap:0 8px;padding:4px 9px;line-height:1.3;border:1px solid #2a3350;border-radius:8px;margin:0 0 5px;background:#141a2c}
.csw b{font-size:14.5px}.csw .pl{font-size:12.5px;color:var(--gold);font-weight:700;align-self:center}.csw em{grid-column:1/-1;font-style:normal;font-size:12.5px;color:#9aa4b8}.csw.lock{opacity:.5}.csw.lock .pl{color:var(--mute)}
.csi{display:flex;gap:.6em;align-items:center;padding:.35em .6em;border:1px solid #2a3350;border-radius:8px;margin:0 0 5px;background:#141a2c}.csi b{font-size:13.5px}.csi em{display:block;font-style:normal;font-size:12px;color:#9aa4b8}
.cspk{margin:0;font-size:13px;color:var(--ink)}.csb .empty{color:#7a8296;font-size:13px;margin:0}
@media (max-width:760px){.cs{position:fixed;padding:8px}.csg{grid-template-columns:1fr}.csp canvas,.csp canvas.low{max-height:150px}}
.bar b{display:block}
</style>"""
rep("</style>",css)
open(p,'w').write(src)
print('ok',len(src))
