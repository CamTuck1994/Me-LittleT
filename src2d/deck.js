// ---------- Deck-builder mode ----------
// A run started in deck mode keeps a deck of card ids in G.deck. In battle, the
// team draws a hand each turn and spends energy to play cards. Cards reuse the
// classic battle actions (doAct) so animations, weapon specials and damage maths
// stay in one place.
const DK={energy:3,draw:5,hand:10,hpx:1.25,atk:1};// hpx/atk: crooks are tougher in deck mode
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
const DK_GL={strike:'fist',defend:'shield',bite:'jaw',guard:'shield',bark:'sound',haymaker:'fist',charge:'speed',stance:'shield',flurry:'fist',coffee:'cup',wind:'heart',rush:'bolt',blade:'sword',hammer:'bolt',buddy:'star',wave:'orb',chomp:'jaw',sniff:'paw',goodboy:'heart',tug:'rope',t_howl:'sound',t_fart:'cloud',t_zoom:'speed',t_beast:'flame'};
const cname=id=>{const n=CARD[id].n;return typeof n==='function'?n():n};
const DK_POOL=Object.keys(CARD).filter(k=>CARD[k].r>0&&!k.startsWith('t_'));


// ---------- card look: frame, cost gem, name banner, art window, type plaque, text box ----------
const toe=(x,y)=>`M${x-2.1},${y}a2.1,2.6 0 1,0 4.2,0a2.1,2.6 0 1,0 -4.2,0z`;
const GLY={fist:'M5 10.5h11.5a3 3 0 013 3V16a5.5 5.5 0 01-5.5 5.5H10A5 5 0 015 16.5zM5 5.5a1.6 1.6 0 013.2 0V10H5zM8.9 4.6a1.6 1.6 0 013.2 0V10H8.9zM12.8 5a1.6 1.6 0 013.2 0V10h-3.2zM16.7 6.5a1.5 1.5 0 013 0V11h-3z',
 shield:'M12 1.8l8.6 3.2v6.4c0 5.4-3.7 9.6-8.6 11.6-4.9-2-8.6-6.2-8.6-11.6V5z',
 jaw:'M2.5 8.5Q12 .5 21.5 8.5l-2.2 3-2-2.4-2 3.2-1.9-3.3-1.4 3.3-1.4-3.3-1.9 3.3-2-3.2-2 2.4zM2.5 15.5q9.5 8 19 0l-2.2-3-2 2.4-2-3.2-1.9 3.3-1.4-3.3-1.4 3.3-1.9-3.3-2 3.2-2-2.4z',
 paw:'M12 12.5c3.4 0 6.6 3.6 6.6 6.6 0 2-1.6 2.4-3 2.4-1.3 0-2.2-.9-3.6-.9s-2.3.9-3.6.9c-1.4 0-3-.4-3-2.4 0-3 3.2-6.6 6.6-6.6z'+toe(5,10.5)+toe(9.3,6)+toe(14.7,6)+toe(19,10.5),
 bolt:'M13.5 1.5L3.5 14h7.2l-2 8.5L19.5 9.6h-7.3z',sword:'M20.5 2l1.5 1.5-10 10-2.6.9.9-2.6zM8.2 13l2.8 2.8-1.6 1.6-1-1-3 3 .9.9-1.4 1.4-3.3-3.3 1.4-1.4.9.9 3-3-1-1z',
 heart:'M12 21.3l-8.3-8.2a5.2 5.2 0 017.4-7.4l.9.9.9-.9a5.2 5.2 0 017.4 7.4z',cup:'M3.5 8h13v6.5a5.5 5.5 0 01-5.5 5.5H9a5.5 5.5 0 01-5.5-5.5zM16.5 9h1.7a3.3 3.3 0 010 6.6h-2v-2.2h2a1.1 1.1 0 000-2.2h-1.7zM7 2.5c1.6 1.5-.6 2.8.6 4.5H6c-1-1.7 1.2-3-.2-4.5zM11 2.5c1.6 1.5-.6 2.8.6 4.5H10c-1-1.7 1.2-3-.2-4.5z',
 star:'M12 1.8l3 6.9 7.4.7-5.6 4.9 1.7 7.3L12 17.8l-6.5 3.8 1.7-7.3L1.6 9.4 9 8.7z',orb:'M12 2a10 10 0 110 20 10 10 0 010-20zm0 4.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11z',
 cloud:'M6.5 19a4.5 4.5 0 01-.6-9A6.5 6.5 0 0118.3 8.6 5.2 5.2 0 0118 19z',sound:'M2.5 9h4l5.5-4.5v15L6.5 15h-4zM15 7.6q3.4 4.4 0 8.8l-1.4-1.2q2.4-3.2 0-6.4zM18.2 4.6q5.8 7.4 0 14.8l-1.4-1.2q4.8-6.2 0-12.4z',
 flame:'M12 1.5c1.2 4.3 6.8 6.3 6.8 12.6a6.8 6.8 0 01-13.6 0c0-3.3 2-5.4 3.2-6.6.1 2.1 1 3.4 2.2 3.6-.3-3.2-.8-6.4 1.4-9.6z',speed:'M1.5 6.5h10v2.2h-10zM3.5 10.9h11v2.2h-11zM1.5 15.3h10v2.2h-10zM14 5l8.5 7-8.5 7z',
 rope:'M4 17.5c3-1 5-4 8-5.5s5.5-.5 8-2.5M4 13c3-1 5-4 8-5.5s5.5-.5 8-2.5M4 22c3-1 5-4 8-5.5s5.5-.5 8-2.5'};
const DK_TC={atk:['#b8323f','#4a0f18'],skl:['#2f74b8','#0d2242'],pow:['#8a4fc9','#2a1145']};
const DK_ART={};
function cardArt(id){const c=CARD[id],who=c.own==='cam'?'cam'+age():'tom'+age(),key=id+who+(id==='strike'?G.cam.wpn.k:'');if(DK_ART[key])return DK_ART[key];
 const cv=document.createElement('canvas'),Wd=240,Ht=150;cv.width=Wd;cv.height=Ht;const g=cv.getContext('2d'),[c1,c2]=DK_TC[c.ty];
 const bg=g.createRadialGradient(Wd*.62,Ht*.35,10,Wd*.5,Ht*.5,Wd*.75);bg.addColorStop(0,c1);bg.addColorStop(1,c2);g.fillStyle=bg;g.fillRect(0,0,Wd,Ht);
 g.save();g.globalAlpha=.16;g.fillStyle='#fff';for(let i=0;i<9;i++){g.beginPath();g.moveTo(Wd*.62,Ht*.38);const a=i/9*6.283;g.lineTo(Wd*.62+Math.cos(a)*300,Ht*.38+Math.sin(a)*300);g.lineTo(Wd*.62+Math.cos(a+.2)*300,Ht*.38+Math.sin(a+.2)*300);g.fill()}g.restore();
 const gp=GLY[DK_GL[id]]||GLY.star,gs=5.2;g.save();g.translate(Wd*.62-12*gs,Ht*.4-12*gs);g.scale(gs,gs);g.globalAlpha=.9;
 if(DK_GL[id]==='rope'){g.strokeStyle='#ffe7a8';g.lineWidth=2.2;g.lineCap='round';g.stroke(new Path2D(gp))}else{g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=3;g.fillStyle='#ffe7a8';g.fill(new Path2D(gp));g.lineWidth=.7;g.strokeStyle='#3a2410';g.stroke(new Path2D(gp))}g.restore();
 const sp=SP[who];if(sp){let sx,sy,sw,sh;if(sp.kind==='tall'){sw=sp.width*.62;sh=sw*Ht/Wd*1.7;sx=(sp.width-sw)/2;sy=sp.top*sp.height-8}else{sw=sp.width*.82;sh=sw*Ht/Wd*1.7;sx=(sp.width-sw)/2;sy=Math.max(0,sp.height-sh)}
  const dh=Ht*1.15,dw=dh*sw/sh;g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=10;g.drawImage(sp,sx,sy,sw,sh,-dw*.04,Ht-dh*.9,dw,dh);g.restore()}
 const vg=g.createLinearGradient(0,0,0,Ht);vg.addColorStop(.6,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=vg;g.fillRect(0,0,Wd,Ht);
 return DK_ART[key]=cv.toDataURL()}
const dkTxt=s=>s.replace(/(\d+(?:\.\d+)?x?)/g,'<b>$1</b>').replace(/\b(block|Exhaust|poisons?|stunned|Draw \d+ cards?|draw \d+ cards?)/g,m=>`<u>${m}</u>`);
function cardHTML(id,i,o={}){const c=CARD[id],r=c.r,rc=['st','co','un','ra'][r];
 return`<button class="dcard ${c.own} ${c.ty} ${rc} ${o.cls||''}" ${o.attr||''} ${o.dis?'disabled':''} style="${o.style||''}"><span class="cbody"><span class="cost">${c.c}</span><span class="cname">${cname(id)}</span><span class="art"><img alt="" src="${cardArt(id)}"></span><span class="ctype">${DK_TY[c.ty]}</span><span class="ctext"><span>${dkTxt(c.d())}</span>${o.note?`<i>${o.note}</i>`:''}</span>${o.key?`<span class="ckey">${o.key}</span>`:''}<span class="cwho">${c.own==='cam'?'Cam':'Thomas'}</span></span></button>`}
function fanHand(hd){const cs=[...hd.querySelectorAll('.dcard')],n=cs.length;if(!n)return;const W0=hd.clientWidth||800,cw=cs[0].offsetWidth||150,ov=n>1?Math.min(8,(W0-56-cw*n)/(n-1)):0;
 cs.forEach((el,i)=>{const m=i-(n-1)/2;el.style.marginLeft=i?ov+'px':'0';el.style.setProperty('--rot',(m*Math.min(4,24/n)).toFixed(2)+'deg');el.style.setProperty('--dy',(Math.abs(m)**2*Math.min(3,12/n)).toFixed(1)+'px');el.style.zIndex=10+i})}

function dkTurn(){const k=B.dk||(B.dk={pile:dkShuf(G.deck),hand:[],disc:[],exh:[],en:0,turn:0});
 B.cd=B.cd||{};k.turn++;k.en=dkMaxEn();k.atk=0;B.busy=false;B.act=G.cam;B.menu='hand';B.pendCard=null;
 for(const p of party())p.blk=0;
 dkDraw(DK.draw);dkRelicTurn(k);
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
 try{await c.f(tg);if(B&&!B.over&&alive().length)await dkRelicPlayed(c)}catch(err){console.error('card',id,err)}
 if(!B||B.over)return;(c.x?k.exh:k.disc).push(id);
 if(G.cam.hp<=0){G.cam.hp=0;B.over=true;end(false,'his own recklessness');return}
 ui();if(await checkEnd())return;B.busy=false;renderBattleUI()}
function dkItem(key){if(!B||B.busy)return;B.busy=true;B.menu='hand';renderBattleUI();
 (async()=>{await doAct(G.cam,{t:'item',k:key});if(!B||B.over)return;ui();if(await checkEnd())return;B.busy=false;renderBattleUI()})()}
function dkEnd(){if(!B||B.busy||!B.dk)return;const k=B.dk;k.disc.push(...k.hand);k.hand=[];B.pendCard=null;B.menu='hand';
 dkRelicEnd();B.cmds={};if(B.beast&&!G.tom.ko&&alive().length)B.cmds.tom={t:'attack',target:pick(alive())};say('End of turn. The crooks make their move.','dim');resolve()}
function deckUI(cm){const k=B.dk,hd=$('hand');if(!k){cm.innerHTML='';return}
 const items=[];let html='';
 if(B.menu==='target'){const c=CARD[k.hand[B.pendCard]];html=`<p class="who">${cname(k.hand[B.pendCard])}: choose a crook</p>`;
  for(const e of alive())items.push({l:cap(e.name.replace(/^the /,'')),e:`${e.hp} HP`,f:()=>dkPlay(B.pendCard,e)});
  items.push({l:'Back',f:()=>{B.pendCard=null;B.menu='hand';renderBattleUI()}})}
 else if(B.menu==='items'){html=`<p class="who">Pack (free to use)</p>`;
  for(const key of ORDER.filter(x=>G.cam.inv.includes(x)))items.push({l:ITEM[key].n+' ×'+G.cam.inv.filter(x=>x===key).length,e:ITEM[key].d,dis:(key==='scroll'&&(B.kind==='showdown'||B.kind==='boss'||B.kind==='rival'))||(key==='treat'&&G.tom.hp>=G.tom.mhp&&!G.tom.ko)||(key==='bone'&&B.bone>0)||(key==='cola'&&B.rage>0),f:()=>dkItem(key)});
  items.push({l:'Back',f:()=>{B.menu='hand';renderBattleUI()}})}
 else{html=`<div class="en"><span class="orb">${k.en}<small>/${dkMaxEn()}</small></span><span>Energy</span></div><p class="piles">Draw pile <b>${k.pile.length}</b> · Discard <b>${k.disc.length}</b>${k.exh.length?` · Exhausted <b>${k.exh.length}</b>`:''}</p>`+((G.relics||[]).length?`<div class="rls">${G.relics.map(id=>`<span title="${RELIC[id].n}: ${RELIC[id].d}">${relicIcon(id,24)}</span>`).join('')}</div>`:'');
  if(B.busy)html+=`<p class="busy">${B.over?'':'Watch the fight…'}</p>`}
 cm.innerHTML=html+items.map((it,i)=>`<button data-i="${i}" ${it.dis?'disabled':''}><span>${i+1}. ${it.l}</span>${it.e?`<em>${it.e}</em>`:''}</button>`).join('')+(B.menu==='hand'?`<div class="dkb"><button id="dkItems" ${B.busy||!G.cam.inv.length?'disabled':''}>Items (${G.cam.inv.length})</button><button id="dkEnd" class="endt" ${B.busy?'disabled':''}>End turn (E)</button></div>`:'');
 cm.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>items[+b.dataset.i].f());
 if($('dkEnd'))$('dkEnd').onclick=dkEnd;if($('dkItems'))$('dkItems').onclick=()=>{B.menu='items';renderBattleUI()};
 hd.hidden=false;
 hd.innerHTML=k.hand.length?k.hand.map((id,i)=>{const c=CARD[id],ok=dkCan(id)&&B.menu==='hand';return cardHTML(id,i,{attr:`data-c="${i}"`,dis:!ok,cls:B.pendCard===i?'sel':'',key:i<9?i+1:'',note:c.own==='tom'&&G.tom.ko?'Thomas is knocked out':''})}).join(''):`<p class="empty">${B.busy?'':'No cards in hand.'}</p>`;fanHand(hd);
 hd.querySelectorAll('button[data-c]').forEach(b=>b.onclick=()=>dkPick(+b.dataset.c));
 B.items=B.menu==='hand'?k.hand.map((id,i)=>({l:cname(id),dis:!dkCan(id),f:()=>dkPick(i)})):items}
// Card reward after a won fight: pick one of three cards, or skip.
function dkOffer(kind){const w=kind==='fight'?[60,30,10]:[40,40,20],out=[],nc=hasR('map')?4:3;
 for(let n=0;n<60&&out.length<nc;n++){let r=R(100),t=1;if(r>=w[0])t=r<w[0]+w[1]?2:3;const pool=DK_POOL.filter(k=>CARD[k].r===t&&!out.includes(k));if(pool.length)out.push(pick(pool))}return out}
function cardReward(kind,after){const opts=dkOffer(kind);G.cr={opts,after};mode='reward';const o=$('ov');o.hidden=false;
 o.innerHTML=`<h2>Add a card</h2><p>Cam and Thomas learned something in that fight. Add one card to the deck, or skip to keep it lean.</p><div class="dkr">${opts.map((id,i)=>cardHTML(id,i,{attr:`data-i="${i}"`,key:i+1,note:['','Common','Uncommon','Rare'][CARD[id].r]})).join('')}</div><small>Deck: ${G.deck.length} cards. Press 1 to ${opts.length}, or S to skip.</small><button id="dkSkip">Skip</button>`;
 o.querySelectorAll('.dkr button').forEach(b=>b.onclick=()=>takeCard(+b.dataset.i));$('dkSkip').onclick=()=>takeCard(-1);o.querySelector('.dkr button').focus({preventScroll:true})}
function takeCard(i){const r=G.cr;if(!r)return;G.cr=null;const id=r.opts[i];if(id){G.deck.push(id);say(`Added ${cname(id)} to the deck.`,'lvl')}$('ov').hidden=true;ui();r.after()}
function deckSide(){if(!G.deck)return'';return relicSide()+deckList()}
function deckList(){const n={};for(const id of G.deck)n[id]=(n[id]||0)+1;
 return`<h3>Deck</h3><details class="dkl"><summary>${G.deck.length} cards</summary>${Object.keys(n).map(id=>`<div><span>${cname(id)}</span><span>×${n[id]}</span></div>`).join('')}</details>`}
addEventListener('resize',()=>{const h=$('hand');if(h&&!h.hidden)fanHand(h)});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||DLG)return;const k=e.key.toLowerCase();
 if(G&&G.cr&&!$('ov').hidden){if(/^[1-4]$/.test(k)&&G.cr.opts[+k-1]){e.preventDefault();takeCard(+k-1)}else if(k==='s'){e.preventDefault();takeCard(-1)}return}
 if(mode==='battle'&&G&&G.deck&&B&&B.dk&&!B.busy&&$('ov').hidden){if(k==='e'){e.preventDefault();dkEnd()}else if(k==='i'&&B.menu==='hand'&&G.cam.inv.length){e.preventDefault();B.menu='items';renderBattleUI()}}});
// ---------- Relics: passive boosts that last the whole deck run ----------
// t: 0 starter, 1 common, 2 uncommon, 3 boss (offered after a district showdown). g: icon glyph.
const RELIC={
 flask:{n:"Gran's Flask",t:0,g:'cup',d:'After each fight, Cam heals 6 and Thomas heals 4.'},
 hivis:{n:'Hi-Vis Vest',t:1,g:'shield',d:'Cam starts each fight with 6 block.'},
 chew:{n:'Chew Toy',t:1,g:'paw',d:'Thomas starts each fight with 6 block.'},
 toy:{n:'Squeaky Toy',t:1,g:'star',d:'Draw 2 extra cards on the first turn of each fight.'},
 tape:{n:'Knuckle Tape',t:1,g:'fist',d:'Cam +2 attack.',on:()=>{G.cam.ba+=2;equip()}},
 collar:{n:'Spiked Collar',t:1,g:'jaw',d:'Thomas +2 attack and +6 max health.',on:()=>{const t=G.tom;t.a+=2;t.mhp+=6;t.hp+=6}},
 gym:{n:'Gym Membership',t:1,g:'heart',d:'Cam +10 max health.',on:()=>{G.cam.mhp+=10;G.cam.hp+=10}},
 thermos:{n:'Thermos',t:2,g:'cup',d:'Every third turn, gain 1 extra energy.'},
 sock:{n:'Old Sock',t:2,g:'cloud',d:'At the start of each fight, every crook is poisoned for 2 turns.'},
 whistle:{n:'Dog Whistle',t:2,g:'sound',d:'When Cam and Thomas play their third attack in a turn, Thomas bites a random crook for free.'},
 rball:{n:'Tennis Ball',t:2,g:'orb',d:'Whenever a crook is knocked out, draw 1 card.'},
 pouch:{n:'Bacon Pouch',t:2,g:'heart',d:'At the end of each turn, Thomas heals 2. Once per fight, Thomas gets back up when knocked out.'},
 map:{n:'Street Map',t:2,g:'speed',d:'Card rewards offer 4 cards instead of 3.'},
 can:{n:'Energy Can',t:3,g:'bolt',d:'Gain 1 extra energy every turn.'},
 shades:{n:'Mirrored Shades',t:3,g:'star',d:'Draw 1 extra card every turn.'},
 riot:{n:'Riot Shield',t:3,g:'shield',d:'Cam starts every turn with 4 block.'}};
const hasR=id=>!!(G&&G.relics&&G.relics.includes(id));
const RT=['#e8c79a','#a9b1bd','#5fb0f0','#f0c24a'];
const relicIcon=(id,sz=34)=>{const r=RELIC[id];return`<svg class="relic" width="${sz}" height="${sz}" viewBox="-4 -4 32 32" aria-hidden="true"><circle cx="12" cy="12" r="15" fill="#151a28" stroke="${RT[r.t]}" stroke-width="2"/><path d="${GLY[r.g]||GLY.star}" fill="${r.g==='rope'?'none':RT[r.t]}" stroke="${r.g==='rope'?RT[r.t]:'#000'}" stroke-width="${r.g==='rope'?2:.6}" transform="translate(2.4 2.4) scale(.8)"/></svg>`};
const dkMaxEn=()=>DK.energy+(hasR('can')?1:0);
const rPop=(e,id,c='#ffd34d')=>pop(e,RELIC[id].n,c);
function giveRelic(id){G.relics=G.relics||[];if(!id||G.relics.includes(id))return;G.relics.push(id);const r=RELIC[id];if(r.on)r.on();say(`New relic: ${r.n}. ${r.d}`,'lvl');ui()}
function rollRelic(tier){const own=G.relics||[];let pool=Object.keys(RELIC).filter(k=>!own.includes(k)&&(tier===3?RELIC[k].t===3:RELIC[k].t===1||RELIC[k].t===2));
 if(tier!==3&&R(100)<35){const un=pool.filter(k=>RELIC[k].t===2);if(un.length)pool=un}
 if(!pool.length)pool=Object.keys(RELIC).filter(k=>!own.includes(k)&&RELIC[k].t>0);return pool.length?pick(pool):null}
// start of a deck turn: relics that fire on the first turn or every turn
function dkRelicTurn(k){const c=G.cam,t=G.tom;
 if(k.turn===1){
  if(hasR('hivis')){dkGain(c,6);rPop(c,'hivis')}
  if(hasR('chew')&&!t.ko){dkGain(t,6)}
  if(hasR('toy'))dkDraw(2);
  if(hasR('sock')){B.poison=Math.max(B.poison||0,2);B.fire=0;for(const e of alive())pop(e,'Stinky!','#a8ff60');say('The Old Sock stinks out the street. Every crook is poisoned.','good')}}
 if(hasR('riot'))dkGain(c,4);
 if(hasR('thermos')&&k.turn%3===0){k.en++;rPop(c,'thermos')}
 if(hasR('shades'))dkDraw(1)}
function dkRelicEnd(){const t=G.tom;if(hasR('pouch')&&!t.ko&&t.hp<t.mhp){t.hp=Math.min(t.mhp,t.hp+2);pop(t,'+2','#9ee6b0')}}
async function dkRelicPlayed(c){if(c.ty!=='atk')return;B.dk.atk=(B.dk.atk||0)+1;
 if(B.dk.atk===3&&hasR('whistle')&&!G.tom.ko&&alive().length){rPop(G.tom,'whistle');await doAct(G.tom,{t:'attack',target:pick(alive())})}}
function dkWin(){const c=G.cam,t=G.tom;if(hasR('flask')){c.hp=Math.min(c.mhp,c.hp+6);if(!t.ko)t.hp=Math.min(t.mhp,t.hp+4);say("A swig from Gran's Flask. Cam heals 6 and Thomas heals 4.",'good')}}
function relicReward(kind,after){const boss=kind==='showdown',opts=[];for(let i=0;i<(boss?3:1);i++){const id=rollRelic(boss?3:1);if(id&&!opts.includes(id)){opts.push(id);G.relics=G.relics||[];G.relics.push('__'+id)}}
 G.relics=(G.relics||[]).filter(x=>!x.startsWith('__'));if(!opts.length)return after();
 G.rr={opts,after};mode='reward';const o=$('ov');o.hidden=false;
 o.innerHTML=`<h2>${boss?'Choose a relic':'Relic found'}</h2><p>${boss?'The district boss dropped a stash. Pick one relic to keep for the rest of the run.':'Something shiny was left behind after the fight. It stays with you for the rest of the run.'}</p><div class="rlc">${opts.map((id,i)=>`<button data-i="${i}" style="--rc:${RT[RELIC[id].t]}">${relicIcon(id,64)}<b>${opts.length>1?i+1+'. ':''}${RELIC[id].n}</b><em>${RELIC[id].d}</em></button>`).join('')}</div><small>${opts.length>1?'Press 1, 2 or 3, or click.':'Press Enter or click to take it.'}</small>`;
 o.querySelectorAll('.rlc button').forEach(b=>b.onclick=()=>takeRelic(+b.dataset.i));o.querySelector('.rlc button').focus({preventScroll:true})}
function takeRelic(i){const r=G.rr;if(!r||!r.opts[i])return;G.rr=null;giveRelic(r.opts[i]);$('ov').hidden=true;ui();r.after()}
function relicSide(){if(!G.deck||!G.relics||!G.relics.length)return'';return`<h3>Relics</h3><div class="dkl">${G.relics.map(id=>`<div class="rl">${relicIcon(id,26)}<span><b>${RELIC[id].n}</b> ${RELIC[id].d}</span></div>`).join('')}</div>`}
addEventListener('keydown',e=>{if(!G||!G.rr||$('ov').hidden||DLG)return;if(/^[123]$/.test(e.key)&&G.rr.opts[+e.key-1]){e.preventDefault();takeRelic(+e.key-1)}});
