#!/usr/bin/env python3
# Adds deck-builder mode (src2d/deck.js) to the game.
# Usage: python3 src2d/build_deck.py index.html   (run once; safe on top of build_stats.py and build_gear.py)
import sys,os
p=sys.argv[1] if len(sys.argv)>1 else 'index.html'
src=open(p).read()
here=os.path.dirname(os.path.abspath(__file__))
js=open(os.path.join(here,'deck.js')).read()
assert 'function dkTurn()' not in src,'already applied'
def rep(a,b,count=1):
    global src
    assert src.count(a)==count,('expected',count,'got',src.count(a),a[:90]);src=src.replace(a,b)

CSS='''
.hand{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;min-height:0}.hand[hidden]{display:none}
.card{position:relative;display:flex;flex-direction:column;gap:3px;width:150px;min-height:150px;padding:10px 10px 8px;text-align:left;border-radius:12px;border:2px solid var(--rc);box-shadow:inset 0 0 0 1px rgba(255,255,255,.04),0 4px 12px rgba(0,0,0,.4);background:linear-gradient(#22304d,#141c2e);font-size:14px;transition:transform .12s}
.card.tom{background:linear-gradient(#3a2b20,#1d1611)}.card b{font:600 16px Oswald,sans-serif;padding-left:26px;line-height:1.15}
.card .cost{position:absolute;left:-6px;top:-6px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:700 16px Oswald,sans-serif;color:#10131c;background:#ffd34d;border:2px solid #10131c}
.card .ty{font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--mute)}.card.atk .ty{color:#ff8a9a}.card.skl .ty{color:#8fc4ff}.card.pow .ty{color:#c9a0ff}
.card em{font-style:normal;font-weight:400;font-size:13px;color:#d6dbe6;line-height:1.3}.card .ko{color:#ff8a9a;font-size:12px}.card .rar{font-size:11px;color:var(--rc);padding-left:26px}
.hand .card:hover:not(:disabled),.hand .card:focus-visible{transform:translateY(-6px);border-color:#ffd34d;outline:none}.card.sel{transform:translateY(-8px);border-color:#ffd34d}
.cmd .en{display:flex;align-items:center;gap:10px;font:600 15px Oswald,sans-serif;color:var(--mute)}.cmd .orb{display:flex;align-items:baseline;justify-content:center;padding-top:9px;box-sizing:border-box;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff2a8,#ffb820 60%,#a86a00);color:#1a1205;font:700 22px Oswald,sans-serif;box-shadow:0 0 14px rgba(255,200,60,.45)}.cmd .orb small{font-size:12px}
.cmd .piles{margin:0;color:var(--mute);font-size:13.5px}.cmd .piles b{color:var(--ink)}.dkb{display:flex;gap:6px;margin-top:auto}.dkb button{flex:1;justify-content:center}.cmd .endt{background:#3a1a24;border-color:var(--acc);font-weight:700}
.er .int{font-style:normal;color:#ffb3c0}.dkr .card{width:auto;min-height:130px}.ov #go2{background:#2a1f45;border-color:#c77dff}
.dkl{font-size:13.5px;color:var(--mute)}.dkl summary{cursor:pointer;color:var(--ink);font-weight:700}.dkl div{display:flex;justify-content:space-between;padding:1px 4px}
@media(max-width:640px){.card{width:calc(50% - 4px);min-height:120px}}
'''
rep('</style></head><body>',CSS+'</style></head><body>')
rep('<div class="bp" id="plist"></div>','<div class="bp" id="plist"></div>\n   <div class="hand" id="hand" hidden></div>')
rep('// ---------- Lauren, shop, overlays ----------',js+'\n// ---------- Lauren, shop, overlays ----------')

# battle flow: a deck battle's player turn is dkTurn instead of the command menu
rep('function startInput(){','function startInput(){if(G.deck)return dkTurn();')
rep('add(G.cam,B.cmds.cam);','if(B.cmds.cam)add(G.cam,B.cmds.cam);')
rep('function pickTarget(e){','function pickTarget(e){if(G.deck&&B.pendCard!=null)return dkPlay(B.pendCard,e);')
rep("const cm=$('cmd');","const cm=$('cmd');if(G.deck){deckUI(cm);return}$('hand').hidden=true;")
# crooks commit to a target at the start of the turn so the intent shown is honest
rep('let tg=pick([G.cam,G.cam,','let tg=w.itg&&w.itg.hp>0&&!(w.itg===G.tom&&G.tom.ko)&&!(w.itg.id===\'spark\'&&!B.buddy)?w.itg:pick([G.cam,G.cam,')
rep("${e.frozen?' · stunned':''}","${e.frozen&&!G.deck?' · stunned':''}${dkIntent(e)}")
rep("${p.guard?' · guarding':''}","${p.guard?' · guarding':''}${p.blk>0?' · block '+p.blk:''}")
# block soaks damage before health
rep('b.hp-=r.d;',"if(b.blk>0&&r.d>0){const ab=Math.min(b.blk,r.d);b.blk-=ab;r={...r,d:r.d-ab};if(!r.d){pop(b,'Blocked','#8fc4ff');say(`${b.name} blocks the hit.`,'dim');return}}b.hp-=r.d;")
# card damage multipliers (Haymaker, Flurry, Shoulder Charge)
rep('if(a===G.cam&&B.rage)d*=1.4;','if(a===G.cam&&B.rage)d*=1.4;if(!a.enemy&&B.cm)d*=B.cm;')
# Thomas's powers become cards when he learns them
rep('if(nu)say(',"if(nu&&G.deck){G.deck.push('t_'+nu.id);say(`${nu.n} was added to the deck.`,'lvl')}if(nu)say(")
# card reward after a won fight
rep('const after=kind','let after=kind')
rep('const fin=()=>{B=null;msg(',"if(G.deck&&kind!=='boss'){const a0=after;after=()=>cardReward(kind,a0)}const fin=()=>{B=null;msg(")
# mode choice on the title and game-over screens
rep('<button class="big" id="go"></button>','<button class="big" id="go"></button><button class="big" id="go2">Deck-builder mode</button><small>Deck-builder mode: every action is a card. Draw 5 a turn, spend 3 energy, and build your deck as you go.</small>')
rep('g.onclick=start;','g.onclick=()=>start(0);$(\'go2\').onclick=()=>start(1);')
rep('function start(){if(G&&G.over)newRun();','function start(dk){if(G&&G.over)newRun();if(!G.introDone)G.deck=dk?DK_START.slice():null;')
rep("$('pw').innerHTML=`","$('pw').innerHTML=deckSide()+`")
open(p,'w').write(src)
print('ok',len(src))
