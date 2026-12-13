// ---------- Luck, Special and the character screen ----------
// Luck: each point adds 1% critical hit chance (on top of a 5% base). Crit weapons add 16% more.
// Special: each point makes weapon abilities (and Thomas's powers) hit 6% harder.
const critCh=(a,o={})=>a.enemy?.08:Math.min(.6,.05+.01*(a.lck||0)+(o.crit?.16:0));
const spM=a=>1+.06*((a&&a.spc)||0);
const frzCh=()=>Math.min(.7,.4+.01*(G.cam.spc||0));
const SPECIAL_NOTE={bounce:'the ricochet hit',twice:'the second strike',spark:'Black Spark hits',sweep:'the sweep on other crooks',chain:'the lightning arcs',pierce:'the defence-piercing blast',drain:'the healing and the hit',crit:'critical hits',all:'every crook hit',cleave:'the follow-up slashes',burn:'the burn damage',freeze:'the freeze chance and hit'};
const TOM_KEYS=['ball','collar','bandana','card'];
let CS=null;
function statRow(n,v,d,cls=''){return`<div class="csr ${cls}"><span class="csn">${n}</span><b>${v}</b><em>${d}</em></div>`}
function openChar(id){if(!G)return;if(DLG)return;CS={id,back:CS?CS.back:document.activeElement};const c=G.cam,t=G.tom,ag=age(),cam=id==='cam',e=cam?c:t,el=$('cs');
 const pct=x=>Math.round(x*100)+'%',sp=Math.round((spM(e)-1)*100);
 const stats=cam?
  statRow('Health',`${Math.max(0,c.hp)} / ${c.mhp}`,'Knocked out at 0, and the run ends')+
  statRow('Attack',c.a,`${c.ba} base + ${c.wpn.b} from the ${c.wpn.n.toLowerCase()}`)+
  statRow('Defence',c.d,`${c.bd} base + ${c.arm.b} from the ${c.arm.n.toLowerCase()}`)+
  statRow('Speed',c.spd||10,'Higher speed acts sooner in a fight')+
  statRow('Luck',c.lck,`${pct(critCh(c,wopt()))} critical hit chance${c.wpn.sp==='crit'?', with the weapon\'s bonus':''}`,'lk')+
  statRow('Special',c.spc,c.wpn.sp?`Weapon ability hits ${sp}% harder`:`+${sp}% to weapon abilities. Bare fists have none`,'sp')
 :statRow('Health',t.ko?'Knocked out':`${Math.max(0,t.hp)} / ${t.mhp}`,'Gets back up after the fight')+
  statRow('Attack',t.a,'Bite damage')+
  statRow('Defence',t.d,'Takes less from every hit')+
  statRow('Speed',t.spd||13,'Higher speed acts sooner in a fight')+
  statRow('Luck',t.lck,`${pct(critCh(t))} critical hit chance`,'lk')+
  statRow('Special',t.spc,`Toxic Fart and Zoomy Crash hit ${sp}% harder`,'sp');
 const kk=(G.keys||[]).filter(k=>cam?!TOM_KEYS.includes(k):TOM_KEYS.includes(k));
 const keyHtml=kk.length?kk.map(k=>`<div class="csi">${kicon(k)}<span><b>${KEY[k].n}</b><em>${KEY[k].d}</em></span></div>`).join(''):`<p class="empty">${cam?'No key items yet.':'Nothing for Thomas yet. Some key items are just for him.'}</p>`;
 let gear;
 if(cam){const w=c.wpn,ks=ORDER.filter(k=>c.inv.includes(k));
  gear=`<h4>Weapon</h4><div class="csw"><b>${w.n}</b><span class="pl">+${w.b} attack</span><em>${w.sd}${w.sp?`. Special boosts ${SPECIAL_NOTE[w.sp]||'its ability'} by ${sp}%`:''}</em></div>
  <h4>Armour</h4><div class="csw"><b>${c.arm.n}</b><span class="pl">+${c.arm.b} defence</span></div>
  <h4>Key items</h4>${keyHtml}
  <h4>Pack</h4><p class="cspk">${ks.length?ks.map(k=>`${ITEM[k].n} ×${c.inv.filter(x=>x===k).length}`).join(' · '):'Empty'}</p>`}
 else gear=`<h4>Powers</h4>${TPOW.map(q=>{const on=c.lvl>=q.lv,b=(q.id==='fart'||q.id==='zoom')&&on;return`<div class="csw ${on?'':'lock'}"><b>${q.n}</b><span class="pl">${on?(b?`+${sp}% from Special`:'Ready'):'Level '+q.lv}</span><em>${q.d}</em></div>`}).join('')}
  <h4>Gear</h4>${keyHtml}`;
 el.innerHTML=`<div class="csb"><div class="cst" role="tablist"><button role="tab" data-c="cam" aria-selected="${cam}">Cam</button><button role="tab" data-c="tom" aria-selected="${!cam}">Thomas</button></div><button class="csx" aria-label="Close character screen">✕</button>
  <div class="csg"><div class="csp"><canvas class="hero ${cam?'':'low'}" aria-hidden="true"></canvas><h2 id="csH">${cam?'Cam':'Thomas'}</h2><p>${cam?`Level ${c.lvl} · ${AGE[ag][0]}`:`Little T · ${AGE[ag][1]}`}</p>
   <div class="bar ${cam?'':'t'}"><i style="width:${Math.max(0,e.hp/e.mhp*100)}%"></i><b>${e.ko?'Knocked out':Math.max(0,e.hp)+' / '+e.mhp}</b></div>${cam?`<div class="bar x"><i style="width:${c.xp/need(c.lvl)*100}%"></i></div><small>${c.xp} / ${need(c.lvl)} XP to level ${c.lvl+1}</small>`:`<small>Levels up with Cam</small>`}</div>
  <div class="css"><h4>Stats</h4>${stats}</div><div class="cse">${gear}</div></div></div>`;
 hero(el.querySelector('canvas'),(cam?'cam':'tom')+ag);
 el.querySelectorAll('.cst button').forEach(b=>b.onclick=()=>openChar(b.dataset.c));el.querySelector('.csx').onclick=closeChar;
 el.onclick=ev=>{if(ev.target===el)closeChar()};
 el.hidden=false;el.querySelector(`.cst button[data-c="${id}"]`).focus({preventScroll:true})}
function closeChar(){const el=$('cs');if(el.hidden)return;el.hidden=true;const b=CS&&CS.back;CS=null;if(b&&b.focus&&document.contains(b))b.focus({preventScroll:true})}
