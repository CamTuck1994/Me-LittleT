// ---------- key items: unique finds, one of each per run ----------
const KEY={
 ball:{n:'Lucky tennis ball',d:'Thomas sometimes bites twice',c:'#c8e04a'},
 collar:{n:'Spiked collar',d:'Thomas +1 attack, +2 defence',c:'#cf3b3b',get:()=>{G.tom.a+=1;G.tom.d+=2}},
 watch:{n:"Grandad's watch",d:'Cam and Thomas act sooner in a fight',c:'#d9b14e',get:()=>{G.cam.spd+=4;G.tom.spd+=3}},
 flask:{n:"Old sailor's flask",d:'First aid kits heal 50% more',c:'#7f8a9b'},
 dice:{n:'Lucky dice',d:'25% more Tings from fights',c:'#f4f4f6'},
 map:{n:'Battered street map',d:'More encounters, and no ambushes on the way',c:'#e8d6a0'},
 radio:{n:"Lauren's spare radio",d:'Lauren softens up every district boss before the fight',c:'#3a3c48'},
 photo:{n:'Photo of the Kingpin',d:'Cam and Thomas hit bosses 25% harder',c:'#9fd8ff'},
 card:{n:"Butcher's loyalty card",d:'Every café visit gives a free bacon treat',c:'#3fa86a'},
 hivis:{n:'Hi-vis jacket',d:'Cam +2 defence and +10 max health',c:'#f2e04a',get:()=>{G.cam.bd+=2;G.cam.mhp+=10;G.cam.hp+=10;equip()}},
 pass:{n:'Gold bus pass',d:'A free subway pass in every new district',c:'#f2c94c'}};
const KICO={ // small original icons, 24x24
 ball:'<circle cx="12" cy="12" r="8" fill="#c8e04a"/><path d="M5,9 Q12,12 5,16 M19,8 Q12,12 19,16" stroke="#fff" stroke-width="1.6" fill="none"/>',
 collar:'<ellipse cx="12" cy="13" rx="9" ry="6" fill="none" stroke="#cf3b3b" stroke-width="4"/><path d="M4,10 l-2,-3 M9,7 l0,-4 M15,7 l0,-4 M20,10 l2,-3" stroke="#c7ced8" stroke-width="2"/><circle cx="12" cy="19" r="2.6" fill="#f2c94c"/>',
 watch:'<rect x="9" y="1" width="6" height="22" rx="2" fill="#6a4426"/><circle cx="12" cy="12" r="7" fill="#d9b14e"/><circle cx="12" cy="12" r="5" fill="#fff8e6"/><path d="M12,12 V8 M12,12 h3" stroke="#17171f" stroke-width="1.4"/>',
 flask:'<rect x="5" y="7" width="14" height="15" rx="3" fill="#7f8a9b"/><rect x="9" y="2" width="6" height="6" rx="1" fill="#4b5462"/><rect x="7" y="11" width="10" height="5" fill="#d9b14e"/>',
 dice:'<rect x="3" y="3" width="18" height="18" rx="4" fill="#f4f4f6"/><circle cx="8" cy="8" r="1.8" fill="#cf3b3b"/><circle cx="12" cy="12" r="1.8" fill="#17171f"/><circle cx="16" cy="16" r="1.8" fill="#17171f"/>',
 map:'<path d="M3,5 L9,3 L15,5 L21,3 V19 L15,21 L9,19 L3,21Z" fill="#e8d6a0"/><path d="M9,3 V19 M15,5 V21" stroke="#b39a5a" stroke-width="1.2"/><path d="M5,14 Q10,8 18,11" stroke="#cf3b3b" stroke-width="1.6" stroke-dasharray="2 1.6" fill="none"/>',
 radio:'<rect x="6" y="6" width="12" height="16" rx="2" fill="#3a3c48"/><rect x="14" y="1" width="2.4" height="6" fill="#3a3c48"/><rect x="8" y="9" width="8" height="5" rx="1" fill="#7fd8ff"/><circle cx="12" cy="18" r="2" fill="#cf3b3b"/>',
 photo:'<rect x="3" y="3" width="18" height="19" rx="1" fill="#fff"/><rect x="5" y="5" width="14" height="12" fill="#3a3c48"/><circle cx="12" cy="10" r="3" fill="#efc6a0"/><path d="M7,17 Q12,12 17,17Z" fill="#24242c"/><path d="M9,9 h6" stroke="#0c0c10" stroke-width="1.6"/>',
 card:'<rect x="2" y="5" width="20" height="14" rx="2" fill="#3fa86a"/><rect x="2" y="8" width="20" height="3" fill="#1d6a3e"/><circle cx="7" cy="15" r="1.6" fill="#fff"/><circle cx="12" cy="15" r="1.6" fill="#fff"/><circle cx="17" cy="15" r="1.6" fill="#1d6a3e"/>',
 hivis:'<path d="M6,3 L10,3 L12,6 L14,3 L18,3 L21,8 L18,10 L18,21 L6,21 L6,10 L3,8Z" fill="#f2e04a"/><path d="M6,14 H18 M6,17 H18" stroke="#c7ced8" stroke-width="2"/>',
 pass:'<rect x="2" y="5" width="20" height="14" rx="2" fill="#f2c94c"/><rect x="4" y="8" width="7" height="8" rx="1" fill="#fff8e0"/><path d="M13,9 h7 M13,12 h5 M13,15 h6" stroke="#8a5a18" stroke-width="1.4"/>'};
const kicon=k=>`<svg viewBox="0 0 24 24" width="22" height="22" style="flex:none" stroke-linejoin="round"><g stroke="#17171f" stroke-width=".9">${KICO[k]}</g></svg>`;
const hasK=k=>!!(G&&G.keys&&G.keys.includes(k));
function giveKey(pref){G.keys=G.keys||[];const left=Object.keys(KEY).filter(k=>!G.keys.includes(k));if(!left.length||(pref&&!left.includes(pref))){const t=20*G.depth;G.gold+=t;return` You already have ${pref&&left.length?'one of those':'every key item'}, so you get ${t} Tings instead.`}
 const k=pref&&left.includes(pref)?pref:pick(left);G.keys.push(k);if(KEY[k].get)KEY[k].get();say(`New key item: ${KEY[k].n}. ${KEY[k].d}.`,'lvl');return` New key item: ${KEY[k].n}. ${KEY[k].d}.`}

// ---------- random encounters on the way between stops ----------
// Each one: where it can happen (d = district list, empty = anywhere), the scene, and two choices.
const ENC=[
 {k:'tom',h:'Lost puppy',t:'A soggy little terrier is shivering by a bin. There is a phone number on its tag.',o:[
  ['Call the owner',()=>{const t=8*G.depth;G.gold+=t;return{t:`The owner sprints over in her slippers and hugs the pup. She presses ${t} Tings into Cam's hand.`+(R(100)<45?giveKey('ball').replace(' New',' She also gives Thomas the pup\'s favourite toy. New'):'')}}],
  ['Share a snack',()=>{G.tom.a+=1;return{t:'Thomas shares his biscuit and makes a new friend. He walks a little taller (+1 attack).'}}]]},
 {k:'gob',h:'A lookout',t:'A gang lookout on a corner spots the necklace and reaches for his phone.',o:[
  ['Charge him',()=>({t:'Cam and Thomas rush him, but his mates come running.',fight:1})],
  ['Sneak past',()=>R(100)<60?(gainXp(6+G.depth*2),{t:'Thomas keeps low and quiet. You slip past unseen (+XP).'}):{t:'A bin lid clatters. So much for sneaking!',fight:1}]]},
 {k:'keeper',h:'Broken vending machine',t:'A battered vending machine flickers. Something is stuck behind the glass.',o:[
  ['Give it a kick',()=>{if(R(100)<55){const a=pick(['potion','treat','bomb']),b=pick(['potion','treat','scroll']);G.cam.inv.push(a,b);return{t:`Clunk! Out drop a ${ITEM[a].n.toLowerCase()} and a ${ITEM[b].n.toLowerCase()}.`}}const h=Math.min(G.cam.hp-1,4+G.depth);G.cam.hp-=h;return{t:`Ouch. The machine wins. Cam hops about holding his foot (-${h} health).`}}],
  ['Leave it',()=>({t:'Probably for the best.'})]]},
 {k:'tom',h:'Thomas smells something',t:'Thomas\'s nose twitches and he starts digging furiously at a patch of dirt.',o:[
  ['Let him dig',()=>{const r=R(100);if(r<30)return{t:'Under the dirt is an old tin box.'+giveKey()};if(r<70){const t=rr(8,16)*G.depth;G.gold+=t;return{t:`He digs up a muddy wallet with ${t} Tings and no ID. Finders keepers.`}}return{t:'It was a rat nest. The rats are not happy.',fight:1,rats:1}}],
  ['Pull him away',()=>({t:'Thomas sulks for a whole block.'})]]},
 {k:'cam',h:'Dice on the kerb',t:'A street gambler shakes two dice. "Double or nothing, kid. Fifteen Tings."',ok:()=>G.gold>=15,o:[
  ['Roll (15 Tings)',()=>{if(R(100)<50){G.gold+=15;return{t:'Double six! You win 15 Tings.'+(R(100)<40?giveKey('dice').replace(' New',' The gambler throws his lucky dice at you in disgust. New'):'')}}G.gold-=15;return{t:'Snake eyes. The gambler pockets your 15 Tings.'}}],
  ['Walk on',()=>({t:'"Your loss," he mutters.'})]]},
 {k:'lauren',h:'A nervous journalist',t:'A journalist is clutching an envelope. "I have photos of the Kingpin. His men are right behind me!"',ok:()=>G.depth>=3,o:[
  ['Protect her',()=>({t:'"Take these, they\'ll help you!"'+giveKey('photo')+' Then the Kingpin\'s men round the corner.',fight:1})],
  ['Not our problem',()=>({t:'She runs off into the rain.'})]]},
 {k:'keeper',h:'Heavy shopping',d:[1,4],t:'An old lady is struggling with six bags of shopping and a very large marrow.',o:[
  ['Carry it home',()=>{const c=G.cam,t=G.tom;c.hp=c.mhp;t.ko=false;t.hp=t.mhp;return{t:'She feeds you both until you can\'t move. Fully healed.'+(R(100)<55?giveKey('card').replace(' New',' Her son runs the butcher\'s. New'):'')}}],
  ['Wave and smile',()=>({t:'She waves the marrow back at you.'})]]},
 {k:'keeper',h:'The old fisherman',d:[2],t:'An old fisherman is struggling to haul a heavy net up onto the quay.',o:[
  ['Help him haul',()=>({t:'Together you land a huge catch. He grins and hands Cam his flask.'+giveKey('flask')})],
  ['Keep moving',()=>({t:'The gulls laugh at you. Probably.'})]]},
 {k:'gob',h:'Trouble at the pond',d:[3],t:'Some teenage crooks are throwing stones at the ducks.',o:[
  ['Stand up for the ducks',()=>({t:'A dog walker cheers you on and tosses Thomas a spiked collar.'+giveKey('collar')+' The teens turn on you!',fight:1})],
  ['Feed the ducks instead',()=>{G.tom.hp=G.tom.mhp;return{t:'Thomas makes friends with a goose. He feels much better (Thomas fully healed).'}}]]},
 {k:'keeper',h:'Mystery box',d:[4],t:'A stallholder taps a taped-up box. "Mystery box! Twenty Tings. Could be anything."',ok:()=>G.gold>=20,o:[
  ['Buy it (20 Tings)',()=>{G.gold-=20;if(R(100)<35)return{t:'Inside, wrapped in newspaper:'+giveKey()};const a=pick(ORDER),b=pick(ORDER);G.cam.inv.push(a,b);return{t:`Inside: a ${ITEM[a].n.toLowerCase()} and a ${ITEM[b].n.toLowerCase()}.`}}],
  ['Haggle',()=>R(100)<50?(G.cam.inv.push('potion'),{t:'He gives up and throws in a free first aid kit just to get rid of you.'}):{t:'"Twenty Tings or nothing!" He turns his back.'}]]},
 {k:'lauren',h:'Lost on the platform',d:[5],t:'A little kid is crying on the platform. They have lost their dad in the rush hour crowd.',o:[
  ['Help find him',()=>({t:'You find him by the ticket barriers. He works for the transport company and gives you a gold bus pass.'+giveKey('pass')})],
  ['Tell a guard',()=>{gainXp(5+G.depth);return{t:'The guard takes it from there (+XP).'}}]]},
 {k:'cam',h:'Claw machine',d:[6],t:'A glowing claw machine outside the arcade. Something shiny is dangling right by the chute.',ok:()=>G.gold>=15,o:[
  ['Play (15 Tings)',()=>{G.gold-=15;return R(100)<45?{t:'The claw grabs it!'+giveKey()}:{t:'It slips at the last second. Classic.'}}],
  ['Shake the machine',()=>({t:'The arcade owner and his bouncers do not like that.',fight:1})]]},
 {k:'troll',h:'Junk pile',d:[7],t:'Something glints near the top of a pile of scrap.',o:[
  ['Climb up',()=>R(100)<60?{t:'Wedged under a car door you find something useful.'+giveKey(pick(['hivis','watch']))}:{t:'The pile shifts and wakes up the scrapyard guards!',fight:1}],
  ['Stay on the ground',()=>{const t=6*G.depth;G.gold+=t;return{t:`You find ${t} Tings worth of copper wire instead.`}}]]},
 {k:'boss',h:'A fat wallet',d:[6,8],t:'A designer wallet sits on a bench, stuffed with cash.',o:[
  ['Hand it to Lauren',()=>({t:'Lauren is touched. "Keep this, so you can always reach me."'+giveKey('radio')})],
  ['Keep the cash',()=>{const t=18*G.depth;G.gold+=t;return{t:`You pocket ${t} Tings. Thomas gives Cam a very disappointed look.`}}]]},
 {k:'cam',h:'Old street map',t:'A soggy map is stuck to a lamppost, covered in someone\'s scribbled notes about the gangs.',o:[
  ['Take it',()=>({t:'You peel it off carefully.'+giveKey('map')})],
  ['Leave it',()=>({t:'You leave it for someone else.'})]]}];
const encIc=k=>k==='tom'||k==='cam'?k+age():k;
function encounter(after){const pool=ENC.filter(e=>(!e.d||e.d.includes(G.depth))&&(!e.ok||e.ok()));const local=pool.filter(e=>e.d);const e=local.length&&R(100)<55?pick(local):pick(pool);
 const o=$('ov');o.hidden=false;o.innerHTML=`<div class="duo"><canvas class="ic"></canvas></div><h2></h2><p></p><div class="encb"></div>`;
 const c=o.querySelector('canvas');icon(c,encIc(e.k));c.style.height='110px';o.querySelector('h2').textContent='On the way: '+e.h;o.querySelector('p').textContent=e.t;
 const bx=o.querySelector('.encb');e.o.forEach(([l,f],i)=>{const b=document.createElement('button');b.className='big';b.textContent=`${i+1}. ${l}`;b.onclick=()=>{bx.querySelectorAll('button').forEach(x=>x.disabled=true);
  const r=f();ui();if(r.fight&&hasK('map')&&!r.rats){r.fight=0;r.t+=' Your street map shows a shortcut, and you lose them.'}
  msg(e.h,r.t,encIc(e.k),r.fight?()=>{G.pending=after;startBattle('fight',true);if(r.rats){/* keep the fight */}}:after)};bx.appendChild(b)});
 G.enc=e;bx.querySelector('button').focus({preventScroll:true});ui()}
