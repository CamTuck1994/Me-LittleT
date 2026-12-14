// ---------- Deck-builder mode ----------
// A run started in deck mode keeps a deck of card ids in G.deck. In battle, the
// team draws a hand each turn and spends energy to play cards. Cards reuse the
// classic battle actions (doAct) so animations, weapon specials and damage maths
// stay in one place.
const DK={energy:3,draw:5,hand:10};
const DK_START=['strike','strike','strike','strike','defend','defend','defend','defend','bite','bite','guard','bark'];
const DK_TY={atk:'Attack',skl:'Skill',pow:'Power'};
const dkBlk=n=>n+Math.floor(G.depth/2);
const dkGain=(e,n)=>{e.blk=(e.blk||0)+n;FX.push({k:'ring',t:performance.now(),e,c:'120,170,255'});pop(e,'+'+n+' block','#8fc4ff')};
const dkMult=async(m,f)=>{B.cm=m;try{await f()}finally{B.cm=0}};
const dkPow=async p=>{const q=POW.find(x=>x.id===p);G.charge+=q.cost;await doAct(G.cam,{t:'pow',p})};
const dkDraw=n=>{const k=B.dk;for(let i=0;i<n&&k.hand.length<DK.hand;i++){if(!k.pile.length){if(!k.disc.length)break;k.pile=dkShuf(k.disc);k.disc=[];say('Cam shuffles the discard pile back into the deck.','dim')}k.hand.push(k.pile.pop())}};
const dkShuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
// own: who plays it. r: rarity (0 starter, 1 common, 2 uncommon, 3 rare). tg: needs a target. x: exhaust (gone for the rest of the fight).
const CARD={
 strike:{n:()=>G.cam.wpn.k==='fists'?'Punch':'Strike',own:'cam',c:1,ty:'atk',r:0,tg:1,d:()=>`Attack with the ${G.cam.wpn.n.toLowerCase()} (${G.cam.a} attack).${G.cam.wpn.sp?' '+G.cam.wpn.sd.split('.')[0]+'.':''}`,f:tg=>doAct(G.cam,{t:'attack',target:tg})},
 defend:{n:'Defend',own:'cam',c:1,ty:'skl',r:0,d:()=>`Cam gains ${dkBlk(5+G.cam.arm.b)} block.`,f:async()=>{dkGain(G.cam,dkBlk(5+G.cam.arm.b));await wait(300)}},
 bite:{n:'Bite',own:'tom',c:1,ty:'atk',r:0,tg:1,d:()=>`Thomas bites a crook (${G.tom.a} attack).`,f:tg=>doAct(G.tom,{t:'attack',target:tg})},
 guard:{n:'Guard',own:'tom',c:1,ty:'skl',r:0,d:()=>`Thomas takes the hits meant for Cam this turn and gains ${dkBlk(4+G.tom.d)} block.`,f:async()=>{await doAct(G.tom,{t:'guard'});dkGain(G.tom,dkBlk(4+G.tom.d))}},
 bark:{n:'Bark',own:'tom',c:1,ty:'skl',r:0,d:()=>'Crooks hit 30% softer this turn and next.',f:()=>doAct(G.tom,{t:'bark'})},
 // Cam, rewards
 haymaker:{n:'Haymaker',own:'cam',c:2,ty:'atk',r:1,tg:1,d:()=>`A big wind-up hit with the ${G.cam.wpn.n.toLowerCase()} for 1.8x damage.`,f:tg=>dkMult(1.8,()=>doAct(G.cam,{t:'attack',target:tg}))},
 charge:{n:'Shoulder Charge',own:'cam',c:1,ty:'atk',r:1,tg:1,d:()=>`Attack for 0.7x damage, then Cam gains ${dkBlk(4)} block.`,f:async tg=>{await dkMult(.7,()=>doAct(G.cam,{t:'attack',target:tg}));dkGain(G.cam,dkBlk(4))}},
 stance:{n:'Iron Stance',own:'cam',c:2,ty:'skl',r:1,d:()=>`Cam gains ${dkBlk(11+G.cam.arm.b*2)} block.`,f:async()=>{dkGain(G.cam,dkBlk(11+G.cam.arm.b*2));await wait(300)}},
 flurry:{n:'Flurry',own:'cam',c:1,ty:'atk',r:2,tg:1,d:()=>'Attack twice for 0.6x damage each.',f:async tg=>{await dkMult(.6,()=>doAct(G.cam,{t:'attack',target:tg}));if(alive().length)await dkMult(.6,()=>doAct(G.cam,{t:'attack',target:tg.hp>0?tg:pick(alive())}))}},
 coffee:{n:'Coffee Break',own:'cam',c:0,ty:'skl',r:2,d:()=>'Draw 2 cards.',f:async()=>{pop(G.cam,'Sip','#e8c79a');dkDraw(2);await wait(250)}},
 wind:{n:'Second Wind',own:'cam',c:1,ty:'skl',r:2,x:1,d:()=>`Cam heals ${6+G.depth*2}. Exhaust.`,f:async()=>{const h=6+G.depth*2,c=G.cam;c.hp=Math.min(c.mhp,c.hp+h);pop(c,'+'+h,'#9ee6b0');FX.push({k:'ring',t:performance.now(),e:c,c:'90,220,140'});say(`Cam catches his breath (+${h}).`,'good');await wait(300)}},
 rush:{n:'Adrenaline',own:'cam',c:0,ty:'skl',r:3,x:1,d:()=>'Gain 1 energy and draw 2 cards. Exhaust.',f:async()=>{B.dk.en++;dkDraw(2);pop(G.cam,'Rush!','#ffd34d');await wait(250)}},
 blade:{n:'Plasma Blade',own:'cam',c:2,ty:'pow',r:3,x:1,d:()=>'Cam deals double damage for 3 turns. Exhaust.',f:()=>dkPow('blade')},
 hammer:{n:'Storm Hammer',own:'cam',c:2,ty:'atk',r:3,d:()=>`Lightning hits every crook for ${12+G.depth*3+G.cam.lvl*2}.`,f:()=>dkPow('hammer')},
 buddy:{n:'Pocket Buddy',own:'cam',c:2,ty:'pow',r:3,x:1,d:()=>'Sparkit joins the fight for 4 turns. Exhaust.',f:()=>dkPow('buddy')},
 wave:{n:'Spirit Wave',own:'cam',c:2,ty:'atk',r:3,tg:1,d:()=>`Massive blast for ${30+G.depth*5+G.cam.lvl*3} to one crook.`,f:async tg=>{G.charge+=55;await doAct(G.cam,{t:'pow',p:'blast',target:tg})}},
 // Thomas, rewards
 chomp:{n:'Double Chomp',own:'tom',c:2,ty:'atk',r:1,tg:1,d:()=>'Thomas bites twice.',f:async tg=>{await doAct(G.tom,{t:'attack',target:tg});if(alive().length)await doAct(G.tom,{t:'attack',target:tg.hp>0?tg:pick(alive())})}},
 sniff:{n:'Snuffle',own:'tom',c:1,ty:'skl',r:1,d:()=>`Thomas sniffs around. Draw 2 cards and Thomas gains ${dkBlk(3)} block.`,f:async()=>{pop(G.tom,'sniff sniff','#ffd08a');dkGain(G.tom,dkBlk(3));dkDraw(2);await wait(250)}},
 goodboy:{n:'Good Boy',own:'tom',c:0,ty:'skl',r:1,d:()=>`Thomas heals ${4+G.depth}. Draw 1 card.`,f:async()=>{const t=G.tom,h=4+G.depth;t.hp=Math.min(t.mhp,t.hp+h);pop(t,'+'+h,'#9ee6b0');dkDraw(1);await wait(250)}},
 tug:{n:'Tug of War',own:'tom',c:1,ty:'skl',r:2,tg:1,d:()=>'Thomas grabs a crook\'s sleeve. That crook loses its next turn.',f:async tg=>{const t=G.tom;await tomBite(t,tg);if(tg.hp>0)freeze(tg);say(`Thomas clamps onto ${tg.name}'s sleeve and won't let go.`,'good');await wait(200);await back(t)}},
 // Thomas's powers join the deck as he learns them
 t_howl:{n:'Howl',own:'tom',c:1,ty:'pow',r:2,x:1,d:()=>'Cam and Thomas hit 30% harder and take less damage for 3 turns. Exhaust.',f:()=>doAct(G.tom,{t:'tpow',p:'howl'})},
 t_fart:{n:'Toxic Fart',own:'tom',c:2,ty:'skl',r:2,d:()=>`Poisons every crook for ${3+G.depth*2} now and for 3 turns.`,f:()=>doAct(G.tom,{t:'tpow',p:'fart'})},
 t_zoom:{n:'Zoomy Crash',own:'tom',c:2,ty:'atk',r:2,d:()=>'Thomas crashes into every crook for 1.8x damage, ignoring defence. Hurts Thomas a little.',f:()=>doAct(G.tom,{t:'tpow',p:'zoom'})},
 t_beast:{n:'Beast Mode',own:'tom',c:3,ty:'pow',r:3,x:1,d:()=>'Thomas bulks up for 3 turns: huge damage, half damage taken, and a free bite each turn. Exhaust.',f:()=>doAct(G.tom,{t:'tpow',p:'beast'})}};
const cname=id=>{const n=CARD[id].n;return typeof n==='function'?n():n};
const DK_POOL=Object.keys(CARD).filter(k=>CARD[k].r>0&&!k.startsWith('t_'));

function dkTurn(){const k=B.dk||(B.dk={pile:dkShuf(G.deck),hand:[],disc:[],exh:[],en:0,turn:0});
 B.cd=B.cd||{};k.turn++;k.en=DK.energy;B.busy=false;B.act=G.cam;B.menu='hand';B.pendCard=null;
 for(const p of party())p.blk=0;
 dkDraw(DK.draw);
 const tgs=()=>[G.cam,G.cam,...(!G.tom.ko?[G.tom,G.tom]:[]),...(B.buddy?[B.buddy]:[])];
 for(const e of alive())e.itg=pick(tgs());
 renderBattleUI()}
function dkIntent(e){if(!G.deck||!B||!B.dk||e.hp<=0)return'';if(e.frozen)return' · <i class="int">stunned</i>';let t=e.itg;if(!t)return'';if(t===G.cam&&G.tom.guard&&!G.tom.ko)t=G.tom;
 let d=Math.max(1,e.a+.5-t.d);if(t.def)d*=.5;if(t===G.tom&&B.beast)d*=.5;if(B.shaken)d*=.7;if(B.howl)d*=.8;return` · <i class="int">hits ${t.id==='cam'?'Cam':t.id==='tom'?'Thomas':'Sparkit'} ~${Math.round(d)}</i>`}
function dkCan(id){const c=CARD[id];return B&&B.dk&&!B.busy&&c.c<=B.dk.en&&!(c.own==='tom'&&G.tom.ko)}
function dkPick(i){if(!dkCan(B.dk.hand[i]))return;const c=CARD[B.dk.hand[i]],al=alive();
 if(c.tg&&al.length>1){B.pendCard=i;B.menu='target';renderBattleUI();return}dkPlay(i,c.tg?al[0]:null)}
async function dkPlay(i,tg){const k=B.dk,id=k.hand[i],c=CARD[id];B.pendCard=null;B.menu='hand';if(!dkCan(id))return renderBattleUI();
 k.en-=c.c;k.hand.splice(i,1);B.busy=true;renderBattleUI();
 say(`${c.own==='cam'?'Cam':'Thomas'} plays ${cname(id)}.`,'dim');
 try{await c.f(tg)}catch(err){console.error('card',id,err)}
 if(!B||B.over)return;(c.x?k.exh:k.disc).push(id);
 if(G.cam.hp<=0){G.cam.hp=0;B.over=true;end(false,'his own recklessness');return}
 ui();if(await checkEnd())return;B.busy=false;renderBattleUI()}
function dkItem(key){if(!B||B.busy)return;B.busy=true;B.menu='hand';renderBattleUI();
 (async()=>{await doAct(G.cam,{t:'item',k:key});if(!B||B.over)return;ui();if(await checkEnd())return;B.busy=false;renderBattleUI()})()}
function dkEnd(){if(!B||B.busy||!B.dk)return;const k=B.dk;k.disc.push(...k.hand);k.hand=[];B.pendCard=null;B.menu='hand';
 B.cmds={};if(B.beast&&!G.tom.ko&&alive().length)B.cmds.tom={t:'attack',target:pick(alive())};say('End of turn. The crooks make their move.','dim');resolve()}
function deckUI(cm){const k=B.dk,hd=$('hand');if(!k){cm.innerHTML='';return}
 const items=[];let html='';
 if(B.menu==='target'){const c=CARD[k.hand[B.pendCard]];html=`<p class="who">${cname(k.hand[B.pendCard])}: choose a crook</p>`;
  for(const e of alive())items.push({l:cap(e.name.replace(/^the /,'')),e:`${e.hp} HP`,f:()=>dkPlay(B.pendCard,e)});
  items.push({l:'Back',f:()=>{B.pendCard=null;B.menu='hand';renderBattleUI()}})}
 else if(B.menu==='items'){html=`<p class="who">Pack (free to use)</p>`;
  for(const key of ORDER.filter(x=>G.cam.inv.includes(x)))items.push({l:ITEM[key].n+' ×'+G.cam.inv.filter(x=>x===key).length,e:ITEM[key].d,dis:(key==='scroll'&&(B.kind==='showdown'||B.kind==='boss'||B.kind==='rival'))||(key==='treat'&&G.tom.hp>=G.tom.mhp&&!G.tom.ko)||(key==='bone'&&B.bone>0)||(key==='cola'&&B.rage>0),f:()=>dkItem(key)});
  items.push({l:'Back',f:()=>{B.menu='hand';renderBattleUI()}})}
 else{html=`<div class="en"><span class="orb">${k.en}<small>/${DK.energy}</small></span><span>Energy</span></div><p class="piles">Draw pile <b>${k.pile.length}</b> · Discard <b>${k.disc.length}</b>${k.exh.length?` · Exhausted <b>${k.exh.length}</b>`:''}</p>`;
  if(B.busy)html+=`<p class="busy">${B.over?'':'Watch the fight…'}</p>`}
 cm.innerHTML=html+items.map((it,i)=>`<button data-i="${i}" ${it.dis?'disabled':''}><span>${i+1}. ${it.l}</span>${it.e?`<em>${it.e}</em>`:''}</button>`).join('')+(B.menu==='hand'?`<div class="dkb"><button id="dkItems" ${B.busy||!G.cam.inv.length?'disabled':''}>Items (${G.cam.inv.length})</button><button id="dkEnd" class="endt" ${B.busy?'disabled':''}>End turn (E)</button></div>`:'');
 cm.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>items[+b.dataset.i].f());
 if($('dkEnd'))$('dkEnd').onclick=dkEnd;if($('dkItems'))$('dkItems').onclick=()=>{B.menu='items';renderBattleUI()};
 hd.hidden=false;
 hd.innerHTML=k.hand.length?k.hand.map((id,i)=>{const c=CARD[id],ok=dkCan(id)&&B.menu==='hand';return`<button class="card ${c.own} ${c.ty} ${B.pendCard===i?'sel':''}" data-c="${i}" ${ok?'':'disabled'} style="--rc:${RAR[Math.max(0,c.r-1)].c}"><span class="cost">${c.c}</span><b>${i<9?i+1+'. ':''}${cname(id)}</b><span class="ty">${c.own==='cam'?'Cam':'Thomas'} · ${DK_TY[c.ty]}</span><em>${c.d()}</em>${c.own==='tom'&&G.tom.ko?'<span class="ko">Thomas is out</span>':''}</button>`}).join(''):`<p class="empty">${B.busy?'':'No cards in hand.'}</p>`;
 hd.querySelectorAll('button[data-c]').forEach(b=>b.onclick=()=>dkPick(+b.dataset.c));
 B.items=B.menu==='hand'?k.hand.map((id,i)=>({l:cname(id),dis:!dkCan(id),f:()=>dkPick(i)})):items}
// Card reward after a won fight: pick one of three cards, or skip.
function dkOffer(kind){const w=kind==='fight'?[60,30,10]:[40,40,20],out=[];
 for(let n=0;n<60&&out.length<3;n++){let r=R(100),t=1;if(r>=w[0])t=r<w[0]+w[1]?2:3;const pool=DK_POOL.filter(k=>CARD[k].r===t&&!out.includes(k));if(pool.length)out.push(pick(pool))}return out}
function cardReward(kind,after){const opts=dkOffer(kind);G.cr={opts,after};mode='reward';const o=$('ov');o.hidden=false;
 o.innerHTML=`<h2>Add a card</h2><p>Cam and Thomas learned something in that fight. Add one card to the deck, or skip to keep it lean.</p><div class="boons dkr">${opts.map((id,i)=>{const c=CARD[id];return`<button class="card ${c.own} ${c.ty}" data-i="${i}" style="--rc:${RAR[c.r-1].c}"><span class="cost">${c.c}</span><span class="rar">${['','Common','Uncommon','Rare'][c.r]}</span><b>${i+1}. ${cname(id)}</b><span class="ty">${c.own==='cam'?'Cam':'Thomas'} · ${DK_TY[c.ty]}</span><em>${c.d()}</em></button>`}).join('')}</div><small>Deck: ${G.deck.length} cards. Press 1, 2 or 3, or S to skip.</small><button id="dkSkip">Skip</button>`;
 o.querySelectorAll('.dkr button').forEach(b=>b.onclick=()=>takeCard(+b.dataset.i));$('dkSkip').onclick=()=>takeCard(-1);o.querySelector('.dkr button').focus({preventScroll:true})}
function takeCard(i){const r=G.cr;if(!r)return;G.cr=null;const id=r.opts[i];if(id){G.deck.push(id);say(`Added ${cname(id)} to the deck.`,'lvl')}$('ov').hidden=true;ui();r.after()}
function deckSide(){if(!G.deck)return'';const n={};for(const id of G.deck)n[id]=(n[id]||0)+1;
 return`<details class="dkl"><summary>Deck · ${G.deck.length} cards</summary>${Object.keys(n).map(id=>`<div><span>${cname(id)}</span><span>×${n[id]}</span></div>`).join('')}</details>`}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||DLG)return;const k=e.key.toLowerCase();
 if(G&&G.cr&&!$('ov').hidden){if(/^[123]$/.test(k)){e.preventDefault();takeCard(+k-1)}else if(k==='s'){e.preventDefault();takeCard(-1)}return}
 if(mode==='battle'&&G&&G.deck&&B&&B.dk&&!B.busy&&$('ov').hidden){if(k==='e'){e.preventDefault();dkEnd()}else if(k==='i'&&B.menu==='hand'&&G.cam.inv.length){e.preventDefault();B.menu='items';renderBattleUI()}}});
