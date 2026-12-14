#!/usr/bin/env python3
# Draws equipped armour and worn key items on Cam and Thomas.
# Usage: python3 src2d/build_gear.py index.html   (run once, after build_stats.py)
import sys,os
p=sys.argv[1] if len(sys.argv)>1 else 'index.html'
src=open(p).read()
here=os.path.dirname(os.path.abspath(__file__))
vec,main=open(os.path.join(here,'gear.js')).read().split('//@@MAIN\n')
assert 'function dress()' not in src,'already applied'
def rep(a,b,count=1):
    global src
    assert src.count(a)==count,('expected',count,'got',src.count(a),a[:90]);src=src.replace(a,b)

# --- drawing hooks inside VEC ---
rep(" if(t.hv){g.save();g.clip(P(T));"," if(t.k==='puffer')gearPuffer(g,o,T,a,b);\n if(o.vest||o.hivis)gearVest(g,o,T,a,b);\n if(t.hv){g.save();g.clip(P(T));")
rep("if(!WHITE)g.restore()}\n}\nfunction drawHand","if(!WHITE)g.restore()}\n if(o.radio)gearRadio(g);\n}\nfunction drawHand")
rep("t.k==='stripes'||t.k==='apron'?t.c:null;","t.k==='stripes'||t.k==='apron'||t.k==='puffer'?t.c:null;")
rep("band(g,lerp(el,wr,.84),wr,W2-.2,t.k==='suit'||t.k==='coat'?(t.shirt||t.s):t.s,back)}}",
    "band(g,lerp(el,wr,.84),wr,W2-.2,t.k==='suit'||t.k==='coat'?(t.shirt||t.s):t.s,back);\n  if(t.k==='puffer'){band(g,lerp(sh,el,.55),lerp(sh,el,.6),W1,dk(t.c,.72),back);band(g,lerp(el,wr,.38),lerp(el,wr,.43),W2,dk(t.c,.72),back)}}\n gearArm(g,o,sh,el,wr,W1,W2,back)}")
rep("band(g,lerp(kn,an,.88),an,12.4*w*(o.fem?.9:1),p.s,back)}","band(g,lerp(kn,an,.88),an,12.4*w*(o.fem?.9:1),p.s,back);\n if(o.pads)gearKnee(g,o,kn,w,back)}")
rep(" if(h.k==='cam'&&hat)fillD("," if(hat&&hat.k==='riot')gearHelm(g,hat.c);\n if(h.k==='cam'&&hat)fillD(")
rep("if(opt.pal)fillD(g,'M25.6,-33 l3.4,-4.6 l1.2,5.6Z M30.4,-26.4 l4.6,-2.6 l-.2,5.4Z M31.6,-19 l4.6,-.4 l-1.8,5Z','#c7ced8',0,1);",
    "if(opt.pal)fillD(g,'M25.6,-33 l3.4,-4.6 l1.2,5.6Z M30.4,-26.4 l4.6,-2.6 l-.2,5.4Z M31.6,-19 l4.6,-.4 l-1.8,5Z','#c7ced8',0,1);else dogGear(g,DGC);")
rep("flat(g,'M22,2.8 C24.6,4.4 28.6,4.4 31,2.8 C28,1.8 25,1.8 22,2.8Z','#d9606e');",
    "flat(g,'M22,2.8 C24.6,4.4 28.6,4.4 31,2.8 C28,1.8 25,1.8 22,2.8Z','#d9606e');if(!opt.pal)dogBall(g);")
rep("// ---------- public ----------",vec+"\n// ---------- public ----------")
rep("return{draw,pose,critter,L,SCALE,HUMV,DOGV,dk}})();","return{draw,pose,critter,L,SCALE,HUMV,DOGV,dk,camLook,TG}})();")

rep(" if(opt.angry||opt.big)line(g,'M7.6,-26 L15.6,-23.8 M24.6,-24.6 L31,-27','OL',1.8);\n g.restore()}"," if(opt.angry||opt.big)line(g,'M7.6,-26 L15.6,-23.8 M24.6,-24.6 L31,-27','OL',1.8);\n if(!opt.pal){at(M.body);dogSpikes(g)}\n g.restore()}")
# --- re-render the hero sprites when gear changes ---
rep("function vecSprites(){","function vecSprites(only){")
rep(" const mk=(k,kind,fn)=>{const Wd=360,"," const mk=(k,kind,fn)=>{if(only&&!only.includes(k))return;const Wd=360,")
rep("function equip(){const c=G.cam;c.a=c.ba+c.wpn.b;c.d=c.bd+c.arm.b}","function equip(){const c=G.cam;c.a=c.ba+c.wpn.b;c.d=c.bd+c.arm.b;dress()}")
rep("G.keys.push(k);","G.keys.push(k);dress();")
rep("// ---------- Lauren, shop, overlays ----------",main+"\n// ---------- Lauren, shop, overlays ----------")
open(p,'w').write(src)
print('ok',len(src))
