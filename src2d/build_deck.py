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
.hand{grid-column:1/-1;display:flex;justify-content:center;align-items:flex-end;padding:34px 12px 26px;min-height:0;--cw:150px}.hand[hidden]{display:none}.hand .empty{align-self:center}
.dcard{--cw:150px;position:relative;flex:none;width:var(--cw);height:calc(var(--cw)*1.42);padding:0;margin:0;border:0;border-radius:12px;background:none;min-height:0;font:600 calc(var(--cw)*.075)/1.25 "Nunito Sans",sans-serif;color:#f2f4f8;text-align:center;transform-origin:50% 120%;transform:translateY(var(--dy,0)) rotate(var(--rot,0));transition:transform .14s ease,filter .14s}
.hand .dcard{width:var(--cw);height:calc(var(--cw)*1.42)}
.cbody{position:absolute;inset:0;border-radius:12px;border:calc(var(--cw)*.028) solid var(--rim);background:linear-gradient(160deg,var(--c1),var(--c2));box-shadow:0 6px 16px rgba(0,0,0,.55),inset 0 0 0 2px rgba(0,0,0,.35),inset 0 0 22px rgba(0,0,0,.4)}
.cbody::before{content:"";position:absolute;inset:4px;border-radius:8px;border:1px solid rgba(255,255,255,.18);pointer-events:none}
.dcard.cam{--c1:#45689e;--c2:#1b2c4d}.dcard.tom{--c1:#9a6838;--c2:#4a2b12}
.dcard.st,.dcard.co{--rim:#a9b1bd;--rib1:#8d96a3;--rib2:#5a6270}.dcard.un{--rim:#5fb0f0;--rib1:#4a9be0;--rib2:#1f5a9c}.dcard.ra{--rim:#f0c24a;--rib1:#f0b93a;--rib2:#a8700e}
.cost{position:absolute;z-index:3;left:-9%;top:-6%;width:28%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font:700 calc(var(--cw)*.15)/1 Oswald,sans-serif;color:#fff;text-shadow:0 0 3px #000,0 2px 2px #000;background:radial-gradient(circle at 35% 30%,#fff3a6,#ffb21a 55%,#9a5c00);border:2px solid #2a1606;box-shadow:0 3px 6px rgba(0,0,0,.6),inset 0 -3px 5px rgba(0,0,0,.3)}
.cname{position:absolute;z-index:2;top:5%;left:-5%;right:-5%;height:14.5%;display:grid;place-items:center;padding:0 16%;font:600 calc(var(--cw)*.098)/1 Oswald,sans-serif;letter-spacing:.02em;color:#fff;text-shadow:0 1px 0 #000,0 0 4px rgba(0,0,0,.8);background:linear-gradient(var(--rib1),var(--rib2));clip-path:polygon(0 0,100% 0,94% 50%,100% 100%,0 100%,6% 50%);white-space:nowrap}
.art{position:absolute;top:20.5%;left:9%;right:9%;height:33%;overflow:hidden;background:#000;box-shadow:0 0 0 2px #120c08;border-radius:4px}.art img{width:100%;height:100%;object-fit:cover;display:block}
.dcard.atk .art{border-radius:4px 4px 0 0;clip-path:polygon(0 0,100% 0,100% 84%,50% 100%,0 84%)}.dcard.pow .art{border-radius:50%/42%}
.ctype{position:absolute;z-index:2;top:52%;left:50%;transform:translateX(-50%);padding:.15em .8em;border-radius:5px;font:700 .78em/1.2 "Nunito Sans",sans-serif;text-transform:uppercase;letter-spacing:.06em;background:#16131a;border:1px solid var(--rim);color:#dfe3ea}
.ctext{position:absolute;top:59%;bottom:8%;left:7%;right:7%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.15em;padding:.35em .4em .2em;border-radius:6px;background:rgba(8,10,18,.42);font-weight:600;line-height:1.22;overflow:hidden}
.ctext b{color:#fff;font-weight:800}.ctext u{text-decoration:none;color:#ffd34d}.ctext i{font-style:normal;font-size:.85em;color:#ffb3c0}.dkr .ctext i{color:var(--rim)}
.cwho{position:absolute;bottom:1.6%;left:0;right:0;font:700 .72em/1 Oswald,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.55)}
.ckey{position:absolute;right:5%;bottom:1.2%;font:700 .72em/1 Oswald,sans-serif;color:rgba(255,255,255,.55)}
.dcard:hover:not(:disabled),.dcard:focus-visible{z-index:60!important;transform:translateY(-34px) scale(1.14) rotate(0);outline:none;border:0}.dcard:hover:not(:disabled) .cbody,.dcard:focus-visible .cbody,.dcard.sel .cbody{box-shadow:0 0 0 3px #ffd34d,0 0 22px rgba(255,211,77,.55),0 10px 24px rgba(0,0,0,.6)}
.dcard.sel{z-index:55!important;transform:translateY(-38px) scale(1.12) rotate(0)}
.dcard:disabled{opacity:1;cursor:not-allowed}.dcard:disabled .cbody{filter:grayscale(.65) brightness(.62)}.dcard:disabled .cost{background:radial-gradient(circle at 35% 30%,#c9c9c9,#6a6a6a 60%,#333)}
.dkr{display:flex;flex-wrap:wrap;gap:22px;justify-content:center;padding:20px 0 2px}.dkr .dcard{--cw:min(165px,27vw)}.dkr .dcard:hover:not(:disabled),.dkr .dcard:focus-visible{transform:scale(1.04)}
.cmd .en{display:flex;align-items:center;gap:10px;font:600 15px Oswald,sans-serif;color:var(--mute)}.cmd .orb{display:flex;align-items:baseline;justify-content:center;padding-top:9px;box-sizing:border-box;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff2a8,#ffb820 60%,#a86a00);color:#1a1205;font:700 22px Oswald,sans-serif;box-shadow:0 0 14px rgba(255,200,60,.45)}.cmd .orb small{font-size:12px}
.cmd .piles{margin:0;color:var(--mute);font-size:13.5px}.cmd .piles b{color:var(--ink)}.dkb{display:flex;gap:6px;margin-top:auto}.dkb button{flex:1;justify-content:center}.cmd .endt{background:#3a1a24;border-color:var(--acc);font-weight:700}
.er .int{font-style:normal;color:#ffb3c0}.ov #go2{background:#2a1f45;border-color:#c77dff}
.rlc{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;width:min(100%,700px)}.rlc button{flex:1 1 180px;max-width:220px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 12px;border-color:var(--rc);box-shadow:inset 0 0 0 1px var(--rc)}.rlc em{font-style:normal;font-weight:400;color:var(--mute);font-size:13.5px}\n.dkl .rl{display:flex;gap:8px;align-items:flex-start;justify-content:flex-start;padding:3px 0}.dkl .rl b{color:var(--ink)}.relic{flex:none}.cmd .rls{display:flex;flex-wrap:wrap;gap:4px}\n.dkl{font-size:13.5px;color:var(--mute)}.dkl summary{cursor:pointer;color:var(--ink);font-weight:700}.dkl div{display:flex;justify-content:space-between;padding:1px 4px}
@media(max-width:640px){.hand{--cw:118px}.hand .dcard{--cw:118px}}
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
rep('const fin=()=>{B=null;msg(',"if(G.deck&&kind!=='boss'){const a0=after;after=()=>cardReward(kind,kind==='elite'||kind==='rival'||kind==='showdown'?()=>relicReward(kind,a0):a0)}const fin=()=>{B=null;msg(")
# mode choice on the title and game-over screens
rep('<button class="big" id="go"></button>','<button class="big" id="go"></button><button class="big" id="go2">Deck-builder mode</button><small>Deck-builder mode: every action is a card. Draw 5 a turn, spend 3 energy, and build your deck as you go.</small>')
rep('g.onclick=start;','g.onclick=()=>start(0);$(\'go2\').onclick=()=>start(1);')
rep('function start(){if(G&&G.over)newRun();','function start(dk){if(G&&G.over)newRun();if(!G.introDone){G.deck=dk?DK_START.slice():null;G.relics=dk?["flask"]:null}')
rep('<h3>Weapon</h3><div class="pw" id="pw"></div>','<div id="dks"></div><h3>Weapon</h3><div class="pw" id="pw"></div>')
rep("$('pw').innerHTML=`","{const ds=$('dks');if(ds)ds.innerHTML=deckSide()}$('pw').innerHTML=`")
# deck mode is harder: no free heal after fights (cafés and items still heal), and tougher crooks
rep("{const hf=.3+(G.perk.heal||0);","{if(G.deck)dkWin();const hf=(G.deck?0:.3)+(G.perk.heal||0);")
# relics
rep("G.kills++;","G.kills++;if(G.deck&&B&&B.dk&&hasR('rball')){dkDraw(1);rPop(G.cam,'rball')}")
rep("(G.perk.pack||hasK('bandana'))&&!B.revived","(G.perk.pack||hasK('bandana')||hasR('pouch'))&&!B.revived")
rep("hp=Math.round(e.hp*sc*(boost?1.4:1));","hp=Math.round(e.hp*sc*(boost?1.4:1)*(G.deck?DK.hpx:1));")
rep("return{...e,name:(boost?'the tough ':'the ')+e.n,hp,mhp:hp,a:e.a+","return{...e,name:(boost?'the tough ':'the ')+e.n,hp,mhp:hp,a:(G.deck?DK.atk+(d>=3?1:0):0)+e.a+")
# levelling up in deck mode raises max health but only heals the amount gained
rep("c.lvl++;c.mhp+=7;c.hp=c.mhp;","c.lvl++;c.mhp+=7;c.hp=G.deck?c.hp+7:c.mhp;")
rep("if(c.lvl%3===0)t.d++;t.hp=t.mhp;","if(c.lvl%3===0)t.d++;t.hp=G.deck?(t.ko?0:t.hp+5):t.mhp;")
open(p,'w').write(src)
print('ok',len(src))
