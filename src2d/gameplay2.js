// ---------- content expansion: weapons, items, upgrades, key items, crooks and rivals ----------
WPN.push(
 {n:'Brass Knuckles',b:2,k:'knucks',st:'punch',t:1,v:['socks','uppercuts','jabs'],fx:'smash',sp:'crit',sd:'Critical hits three times as likely'},
 {n:'Hockey Stick',b:3,k:'hockey',st:'swing',t:1,v:['slapshots','hooks'],fx:'smash',sp:'sweep',sd:'Sweeps every crook'},
 {n:'Boomerang',b:3,k:'boomer',st:'throw',t:1,v:['flings the boomerang at'],fx:'smash',sp:'bounce',sd:'Thrown. Curves into a second crook'},
 {n:'Nunchaku',b:3,k:'nunchaku',st:'swing',t:1,v:['whips','clatters'],fx:'smash',sp:'twice',sd:'Strikes twice'},
 {n:'Blazing Bat',b:6,k:'flamebat',st:'swing',t:2,v:['scorches','torches'],fx:'smash',sp:'burn',sd:'Sets every crook burning for 3 rounds'},
 {n:'Frost Knuckles',b:5,k:'frost',st:'punch',t:2,v:['freezes','frosts'],fx:'smash',sp:'freeze',sd:'Each punch has a 40% chance to freeze a crook for a turn'},
 {n:'Chain Whip',b:6,k:'whip',st:'swing',t:2,v:['lashes','cracks the whip at'],fx:'whip',sp:'sweep',sd:'Lashes every crook'},
 {n:'Phoenix Blade',b:10,k:'phoenix',st:'swing',t:3,v:['sears','slashes'],fx:'cut',fc:'255,150,60',sp:'burn',sd:'Huge hit, and every crook burns for 3 rounds'},
 {n:'Starfall Hammer',b:11,k:'starham',st:'swing',t:3,v:['brings the stars down on'],fx:'smash',sp:'chain',sd:'Starlight arcs into every other crook'});

Object.assign(ITEM,{
 medkit:{n:'Trauma kit',d:'Fully heals Cam and Thomas'},
 pepper:{n:'Pepper spray',d:'Hurts and stuns the toughest crook'},
 cola:{n:'Fizzy cola',d:'Cam hits 40% harder for 3 rounds'},
 bone:{n:'Giant bone',d:'Thomas hits 50% harder for 3 rounds'},
 marbles:{n:'Bag of marbles',d:'Each crook may slip and lose a turn'}});
ORDER.push('medkit','pepper','cola','bone','marbles');
const DROPS=['potion','potion','potion','treat','treat','bomb','scroll','pepper','cola','bone','marbles','medkit'];

BOOST.push(
 {id:'spd',n:'Speed boost',d:m=>`Cam and Thomas act sooner in every fight (+${Math.round(3*m)} speed)`,f:m=>{G.cam.spd=(G.cam.spd||10)+Math.round(3*m);G.tom.spd=(G.tom.spd||10)+Math.round(3*m)}},
 {id:'luck',n:'Lucky streak',d:m=>G.perk.luck?`Already lucky, so Cam +${Math.round(m)} attack instead`:'Cam lands critical hits three times as often',f:m=>{if(G.perk.luck){G.cam.ba+=Math.round(m);equip()}else G.perk.luck=1}},
 {id:'medic',n:'Field medic',d:m=>`After each fight, heal ${Math.round(10*m)}% more`,f:m=>{G.perk.heal=(G.perk.heal||0)+.1*m}},
 {id:'tings',n:'Tings magnet',d:m=>`${Math.round(15*m)}% more Tings from every fight`,f:m=>{G.perk.tings=(G.perk.tings||0)+.15*m}},
 {id:'train',n:'Thomas training',d:m=>`Thomas +${Math.round(2*m)} attack and +${Math.round(5*m)} max health`,f:m=>{const t=G.tom;t.a+=Math.round(2*m);t.mhp+=Math.round(5*m);t.hp=t.mhp;t.ko=false}},
 {id:'supply',n:'Supply drop',d:m=>`${Math.round(m)+1} random items for the pack, including a trauma kit`,f:m=>{G.cam.inv.push('medkit');for(let i=0;i<Math.round(m);i++)G.cam.inv.push(pick(DROPS))}});

Object.assign(KEY,{
 trainers:{n:'Lucky trainers',d:'Cam sometimes sidesteps a hit completely',c:'#f2f2f4'},
 cookbook:{n:"Gran's recipe book",d:'Cafés heal you completely',c:'#c0563a'},
 badge:{n:'Junior detective badge',d:'20% more XP from everything',c:'#d9b14e'},
 umbrella:{n:'Sturdy umbrella',d:'Cam takes 2 less damage from every hit',c:'#3d5fa8'},
 keyring:{n:'Torch keyring',d:'Dark alleys never end in an ambush',c:'#7ae0ff'},
 medal:{n:'Lucky medal',d:'Once per run, Cam survives a knockout with 1 health',c:'#e6b84a'},
 bandana:{n:'Red bandana',d:'Thomas gets back up once per fight',c:'#cf3b3b'}});
Object.assign(KICO,{
 trainers:'<path d="M2,15 Q3,9 8,10 L12,8 Q16,13 21,14 Q23,16 22,19 L3,19Z" fill="#f2f2f4"/><path d="M2,19 H22" stroke="#cf3b3b" stroke-width="2.4"/><path d="M8,12 L13,15 M10,11 L14,13" stroke="#3d5fa8" stroke-width="1.4"/>',
 cookbook:'<rect x="4" y="3" width="16" height="19" rx="2" fill="#c0563a"/><rect x="6" y="3" width="2" height="19" fill="#8a3520"/><circle cx="14" cy="11" r="4" fill="#f2efe6"/><path d="M14,7 V5 M12,8 L11,6 M16,8 L17,6" stroke="#f2efe6" stroke-width="1.2"/>',
 badge:'<path d="M12,2 L14.6,8.4 L21.5,8.9 L16.2,13.3 L17.9,20 L12,16.4 L6.1,20 L7.8,13.3 L2.5,8.9 L9.4,8.4Z" fill="#d9b14e"/><circle cx="12" cy="12" r="3" fill="#fff3c8"/>',
 umbrella:'<path d="M2,12 Q12,0 22,12 Q19,10 17,12 Q14.5,10 12,12 Q9.5,10 7,12 Q5,10 2,12Z" fill="#3d5fa8"/><path d="M12,12 V20 Q12,22 9.5,22" stroke="#2a2a32" stroke-width="1.8" fill="none"/>',
 keyring:'<circle cx="7" cy="7" r="4.5" fill="none" stroke="#c7ced8" stroke-width="2"/><rect x="10" y="10" width="11" height="6" rx="2" fill="#3a3c48" transform="rotate(35 15 13)"/><circle cx="19.5" cy="17.5" r="2.4" fill="#7ae0ff"/>',
 medal:'<path d="M7,1 L12,9 L17,1Z" fill="#3d5fa8"/><path d="M9,1 L12,6 L15,1Z" fill="#cf3b3b"/><circle cx="12" cy="15" r="7" fill="#e6b84a"/><circle cx="12" cy="15" r="4.4" fill="#f6d77a"/>',
 bandana:'<path d="M3,7 Q12,4 21,7 L12,21Z" fill="#cf3b3b"/><circle cx="10" cy="10" r="1.2" fill="#fff"/><circle cx="14" cy="10" r="1.2" fill="#fff"/><circle cx="12" cy="14" r="1.2" fill="#fff"/><path d="M3,7 L1,4 M21,7 L23,4" stroke="#cf3b3b" stroke-width="2"/>'});

// new crooks (sorted by toughness so each district's toughest still leads the showdown); dz limits a crook to certain districts
MON.push(
 {n:'alley cat',s:'cat',hp:10,a:4,d:0,xp:4,spd:16,min:1,max:3,v:'scratches',pet:1},
 {n:'graffiti tagger',s:'tagger',hp:15,a:5,d:0,xp:6,spd:13,min:1,max:4,v:'sprays paint at'},
 {n:'thieving gull',s:'gull',hp:9,a:4,d:0,xp:4,spd:18,min:1,max:8,dz:[2],v:'dive-bombs',pet:1,fly:1},
 {n:'dock heavy',s:'dock',hp:28,a:7,d:2,xp:10,spd:7,min:2,max:5,v:'swings a cargo hook at'},
 {n:'furious goose',s:'goose',hp:16,a:6,d:1,xp:6,spd:15,min:1,max:8,dz:[3],v:'honks and bites',pet:1},
 {n:'skate punk',s:'skater',hp:22,a:8,d:1,xp:10,spd:16,min:3,max:6,v:'swings a skateboard at'},
 {n:'nightclub bouncer',s:'bouncer',hp:46,a:10,d:3,xp:18,spd:6,min:5,max:8,v:'shoves'},
 {n:'scrapyard scrapper',s:'scrapper',hp:38,a:10,d:2,xp:16,spd:9,min:6,max:8,v:'swings a wrench at'},
 {n:'corporate fixer',s:'suit',hp:36,a:11,d:3,xp:18,spd:12,min:7,max:8,v:'jabs a stun baton at'});
MON.sort((a,b)=>a.hp-b.hp);
Object.assign(HWP,{tagger:'spray',dock:'hook',skater:'board',scrapper:'wrench',suit:'stun',gaz:'spray',dora:'hook',frank:'fish',rita:'board',dj:'boombox',penny:'briefcase'});

// one rival per district: an optional stop on the map, tougher than a street fight, always drops a key item
const RIV=[null,
 {n:'Gaz the Tagger',t:'king of the walls',s:'gaz',hp:34,a:5,d:0,spd:14,v:'sprays',m:['tagger','cat'],
  pre:[['Gaz the Tagger','Oi! That\'s MY wall you\'re standing next to. And that\'s a very shiny necklace.'],['Cam','We\'re just walking the dog.'],['Gaz the Tagger','Then I\'ll tag the dog. Hold still, pup!'],['Thomas','GRRRR.']],
  post:[['Gaz the Tagger','Alright, alright! I\'ll paint something nice next time. Like a dog. A big scary dog.']]},
 {n:'Dockside Dora',t:'the smuggler',s:'dora',hp:48,a:6,d:1,spd:11,v:'hooks',m:['dock','gull'],
  pre:[['Dockside Dora','Every crate on this quay goes through me, sweetheart. Now so does that necklace.'],['Cam','It\'s not cargo.'],['Dockside Dora','Everything\'s cargo if you\'re brave enough.']],
  post:[['Dockside Dora','Fine. Keep it. I\'ve got a boat to catch. Several boats, actually.']]},
 {n:'The Goose King',t:'terror of the park',s:'goose',hp:58,a:7,d:1,spd:15,v:'honks furiously at',pet:1,sz:300,m:['goose','gull'],
  pre:[['','An enormous goose waddles out of the reeds. The other geese bow. Somehow, it has the necklace in its sights.'],['Cam','Thomas... is that the biggest goose you\'ve ever seen?'],['Thomas','Woof. (Translation: I am not scared. I am a little scared.)'],['','HONK.']],
  post:[['','The Goose King flaps off into the sunset, honking something that sounds a lot like a threat.']]},
 {n:'Fishy Frank',t:'the market racketeer',s:'frank',hp:70,a:8,d:1,spd:9,v:'slaps',m:['tagger','skater','dock'],
  pre:[['Fishy Frank','Protection money, kid. Every stall in the market pays Frank. Even the fishmonger. ESPECIALLY the fishmonger.'],['Cam','Is that a fish in your hand?'],['Fishy Frank','It\'s a halibut. And it hurts.']],
  post:[['Fishy Frank','My halibut... ruined. You\'ll pay for this. Actually, no, I\'ll pay you. Please go.']]},
 {n:'Rail Rita',t:'queen of the tunnels',s:'rita',hp:84,a:9,d:2,spd:17,v:'grinds into',m:['skater','bouncer'],
  pre:[['Rail Rita','Nobody rides my rails without paying the toll. And the toll is shiny.'],['Cam','You can\'t skate on train tracks!'],['Rail Rita','Watch me.']],
  post:[['Rail Rita','Nice moves, old man. Fine, the tunnel\'s yours.'],['Cam','Old man?!']]},
 {n:'DJ Volume',t:'the noise boss',s:'dj',hp:96,a:10,d:2,spd:12,v:'blasts a bass drop at',m:['bouncer','skater'],
  pre:[['DJ Volume','Welcome to the Strip! Tonight\'s set is called "Hand Over The Necklace". It\'s a banger.'],['Thomas','*ears flat*'],['DJ Volume','Drop the BASS!']],
  post:[['DJ Volume','Okay... okay. Everyone go home. The party\'s over. My ears are ringing.']]},
 {n:'Brutus',t:'the junkyard mastiff',s:'brutus',hp:110,a:12,d:2,spd:13,v:'savages',pet:1,m:['scrapper'],
  pre:[['','Something huge growls from behind a pile of crushed cars. A mastiff in a spiked collar steps out, guarding the yard.'],['Thomas','WOOF! (Translation: this is MY human.)'],['Cam','Easy, big fella... easy...'],['','Brutus does not do easy.']],
  post:[['','Brutus flops over and lets Thomas sniff him. The two of them seem to have come to an understanding.']]},
 {n:'Penny Platinum',t:'Vane\'s accountant',s:'penny',hp:122,a:13,d:3,spd:11,v:'swings her briefcase at',m:['suit','bouncer'],
  pre:[['Penny Platinum','I run the numbers for Mr Vane. And by my maths, you\'re a rounding error.'],['Cam','What\'s in the briefcase?'],['Penny Platinum','Receipts. Heavy ones.']],
  post:[['Penny Platinum','This doesn\'t add up... You\'ll find the Kingpin in the warehouse. Tell him I quit.']]}];
for(const r of RIV)if(r){r.xp=12+RIV.indexOf(r)*8;r.min=RIV.indexOf(r);SPK[r.n]=[r.n+', '+r.t,r.s,'#c77dff']}

// more things that can happen on the way
ENC.push(
 {k:'skater',h:'A skater in trouble',t:'A kid has wiped out on the kerb and is clutching her ankle. Her trainers are still spinning on the board.',o:[
  ['Help her up',()=>({t:'You walk her home. She insists Cam keeps her spare trainers. "They\'re lucky. Mostly."'+giveKey('trainers')})],
  ['Call an ambulance',()=>{gainXp(5+G.depth*2);return{t:'The paramedics arrive fast. A good deed done (+XP).'}}]]},
 {k:'keeper',h:'A cosy kitchen window',d:[1,3,4],t:'The smell of stew drifts out of a kitchen window. A grandmother waves you in.',o:[
  ['Go in',()=>{const c=G.cam,t=G.tom;c.hp=c.mhp;t.ko=false;t.hp=t.mhp;return{t:'Two bowls of stew later you are both fully healed.'+(R(100)<60?giveKey('cookbook').replace(' New',' She presses her old recipe book into Cam\'s hands. New'):'')}}],
  ['Politely decline',()=>({t:'Thomas looks back at the window all the way down the street.'})]]},
 {k:'cat',h:'Cat up a lamppost',t:'A scruffy cat is stuck halfway up a lamppost, yowling. Thomas is very interested.',o:[
  ['Climb up',()=>{if(R(100)<60){const t=10*G.depth;G.gold+=t;return{t:`Cam gets the cat down. Its grateful owner hands over ${t} Tings.`+(R(100)<40?giveKey('bandana').replace(' New',' And a red bandana for Thomas. New'):'')}}const h=Math.min(G.cam.hp-1,3+G.depth);G.cam.hp-=h;return{t:`The cat scratches Cam and jumps down by itself (-${h} health).`}}],
  ['Let Thomas bark',()=>({t:'The cat hisses, and an alley full of very angry cats appears.',fight:1})]]},
 {k:'lauren',h:'Rainstorm',ok:()=>G.depth>=2,t:'The heavens open. Lauren\'s patrol car pulls up beside you. "Need a lift, or an umbrella?"',o:[
  ['Take the umbrella',()=>({t:'"It\'s police issue. Practically bulletproof." It feels sturdy.'+giveKey('umbrella')})],
  ['Ask for a tip-off',()=>{gainXp(8+G.depth*2);return{t:'Lauren tells you where Vane\'s crews hang out (+XP).'}}]]},
 {k:'gob',h:'Lost property',ok:()=>G.depth>=2,t:'A lost property box sits outside a closed police station. The lid is open.',o:[
  ['Have a rummage',()=>{const k=pick(['keyring','badge','medal']);return{t:'Most of it is odd gloves. But right at the bottom...'+giveKey(k)}}],
  ['Leave it be',()=>({t:'Honest to a fault. Lauren would be proud.'})]]});
