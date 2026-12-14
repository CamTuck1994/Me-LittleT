// ---------- gear you can see (armour and key items drawn on Cam and Thomas) ----------
const TG={}; // Thomas's worn key items: spikes, bandana, ball
const circ=(x,y,r)=>`M${x+r},${y} A${r},${r} 0 1,1 ${x-r},${y} A${r},${r} 0 1,1 ${x+r},${y}Z`;
function gearPuffer(g,o,T,a,b){const t=o.top;
 g.save();g.clip(P(T));for(let y=-50;y<2;y+=9.5)line(g,`M${-b-2},${y} Q0,${y+2.4} ${b+2},${y}`,dk(t.c,.72),1.5);g.restore();
 line(g,'M6.4,-60 L5.4,3','#c8ccd4',1.2);
 fillD(g,'M-6,-59 L-5,-67 C2,-69 10,-69 15,-66 L14,-59 Q4,-55 -6,-59Z',t.s,0,1.6)}
function gearVest(g,o,T,a,b){const v=o.vest,hv=o.hivis,c=hv?'#e8dc3a':v.c,s=hv?'#c4b522':v.s,riot=v&&v.k==='riot';
 const V=`M${-b-1},-55 C${-b+3},-59 ${-b+7},-60.5 -3,-60.5 Q4,-49 11,-60.5 L${b-6},-60.5 C${b-3},-59 ${b+1},-57 ${b+1},-53 L${a+1.6},${riot?6:2} Q0,${riot?10:6} ${-a-1.6},${riot?6:2}Z`;
 fillD(g,V,c,0,1.9);
 shadeIn(g,V,`M${-b-3},-62 L${-b*.25},-62 C${-b*.45},-40 ${-b*.45},-15 ${-a*.5},10 L${-b-3},10Z`,s);
 if(hv){g.save();g.clip(P(V));g.fillStyle=col('#d9dee6');g.fillRect(-b-3,-34,b*2+6,4);g.fillRect(-b-3,-20,b*2+6,4);g.restore()}
 if(v){if(riot){g.save();g.clip(P(V));for(let y=-44;y<4;y+=11)line(g,`M${-b},${y} Q2,${y+3} ${b},${y}`,dk(c,.6),1.3);g.restore();
   fillD(g,'M-7,-61 C-8,-67 -2,-69.5 4,-69.5 C10,-69.5 15,-67 15,-61 Q4,-56 -7,-61Z',dk(c,1.25),0,1.6)}
  else{fillD(g,'M-14,-34 h8 v4.6 h-8Z',hv?'#1a2a50':'#aab2c0',0,1);line(g,`M${-b+4},-6 L${b-2},-6`,dk(c,.6),1.2)}}}
function gearRadio(g){fillD(g,'M-3.4,-50 h6 a1,1 0 0 1 1,1 v9.6 a1,1 0 0 1 -1,1 h-6 a1,1 0 0 1 -1,-1 v-9.6 a1,1 0 0 1 1,-1Z','#2a2c36',0,1.3);
 line(g,'M1.4,-50 L2,-57','OL',1.8);flat(g,'M-2.6,-48.6 h4.4 v3 h-4.4Z',WHITE?'#fff':'#7fd8ff');flat(g,circ(-.4,-42,1),'#cf3b3b')}
function gearArm(g,o,sh,el,wr,W1,W2,back){
 if(o.pads){const c=lerp(sh,el,.2),ang=Math.atan2(el.y-sh.y,el.x-sh.x),r=W1*.72;g.save();g.translate(c.x,c.y);g.rotate(ang);
  fillD(g,`M${-r*.9},${-r} C${r*.4},${-r*1.3} ${r*1.4},${-r*.6} ${r*1.2},0 C${r*1.4},${r*.6} ${r*.4},${r*1.3} ${-r*.9},${r} C${-r*1.4},${r*.4} ${-r*1.4},${-r*.4} ${-r*.9},${-r}Z`,o.pads,back,1.8);
  line(g,`M${-r*.2},${-r*.8} C${r*.4},${-r*.4} ${r*.4},${r*.4} ${-r*.2},${r*.8}`,dk(o.pads,.65),1.2,back);g.restore();
  const e=lerp(el,wr,.05);fillD(g,circ(e.x,e.y,W2*.55),o.pads,back,1.6)}
 if(o.watch&&!back){const a=lerp(el,wr,.7),b=lerp(el,wr,.82),m=lerp(el,wr,.76);g.lineCap='butt';g.strokeStyle=ol();g.lineWidth=W2+3;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
  band(g,a,b,W2+1,'#6a4426');fillD(g,circ(m.x,m.y,3.4),'#d9b14e',0,1.3);flat(g,circ(m.x,m.y,2.1),WHITE?'#fff':'#fff8e6')}}
function gearKnee(g,o,kn,w,back){fillD(g,circ(kn.x+1.5,kn.y,7.6*w),o.pads,back,1.8);line(g,`M${kn.x-2},${kn.y-4} L${kn.x+5},${kn.y-4}`,dk(o.pads,.65),1.1,back)}
function gearHelm(g,hc){const H='M-17,-24 C-19.5,-46 -7,-57 4,-57 C17,-57 23.4,-47 22.6,-33 L22,-29 C14,-33 2,-32 -6,-28 C-9,-26 -12,-24 -17,-24Z';
 fillD(g,H,hc);shadeIn(g,H,'M-20,-60 L-6,-60 C-9,-46 -8,-34 -4,-22 L-20,-22Z',dk(hc,.7));line(g,'M-10,-49 C-3,-54 7,-55 14,-51','#4a5262',1.6);
 fillD(g,'M3,-40 C10,-41 17,-40.4 23.4,-38 L24.6,-12 C18,-9.6 10,-10 4,-11.4Z',WHITE?'#fff':'rgba(150,200,235,.30)',0,1.6);
 line(g,'M8,-37 L9.6,-16','rgba(255,255,255,.55)',1.2);fillD(g,'M1.4,-41.4 C10,-43 18,-42.4 24,-39.6 L23.4,-36.4 C17,-38.6 10,-39 2,-38Z','#2a2f3a',0,1.3)}
function dogGear(g,DGC){
 if(TG.bandana){fillD(g,'M22,-31 C26,-26 30,-19 31.6,-11 C33,-4 32,2 29,8 C25,3 21,-4 19,-12 C18,-19 19,-26 22,-31Z','#cf3b3b',0,1.6);
  for(const[x,y]of[[24,-20],[27.6,-9],[25.4,-2],[28.6,1.6],[22.6,-11]])flat(g,circ(x,y,1.2),'#fff');line(g,'M23,-32 L19,-36 M23,-32 L18.6,-30','#cf3b3b',2)}
}
function dogSpikes(g){if(TG.spikes)fillD(g,'M24.6,-13.6 l-1,6.4 l4.6,-4.4Z M29.6,-11.6 l1.4,6.2 l3,-5.4Z M34,-14.6 l5,3.8 l-.2,-6Z','#d8dee8',0,1.2)}
function dogBall(g){if(!TG.ball)return;const B=circ(25,4.6,6.4);fillD(g,B,'#c8e04a',0,1.5);shadeIn(g,B,'M16,6 C22,12 30,12 34,6 L34,14 L16,14Z','#9ab22e');
 g.save();g.clip(P(B));line(g,'M19.4,1 Q25,5 21,10.4 M30.6,0.6 Q25,4.6 29,10.6','#f4f4f6',1.3);g.restore();fillD(g,'M19.6,-.6 l1.2,-3.6 l1.9,3.2Z M31.4,-1 l1,-3.6 l1.8,3Z','#ffffff',0,1)}
//@@MAIN
// ---------- gear you can see: dress Cam and Thomas in what they've picked up ----------
const GEAR_LOOK={ // armour name -> changes to Cam's look (the grey hoodie stays underneath)
 'Padded jacket':{top:{k:'puffer',c:'#2f4a6e',s:'#22374f'}},
 'Stab vest':{vest:{k:'stab',c:'#36404f',s:'#262e3a'}},
 'Riot gear':{vest:{k:'riot',c:'#232833',s:'#161a22'},pads:'#2c323e',gloves:'#18181e',hat:{k:'riot',c:'#262b36'}}};
let dressed='';
function dress(){if(!G)return;const c=G.cam,ks=G.keys||[],sig=c.arm.n+'|'+ks.join(',');if(sig===dressed)return;dressed=sig;
 for(let a=0;a<3;a++){const o=VEC.camLook(a),gl=GEAR_LOOK[c.arm.n];if(gl)Object.assign(o,JSON.parse(JSON.stringify(gl)));
  if(ks.includes('hivis'))o.hivis=1;if(ks.includes('watch'))o.watch=1;if(ks.includes('radio'))o.radio=1;VEC.L['cam'+a]=o}
 VEC.TG.spikes=ks.includes('collar');VEC.TG.bandana=ks.includes('bandana');VEC.TG.ball=ks.includes('ball');
 if(SP.cam0){vecSprites(['cam0','cam1','cam2','tom0','tom1','tom2']);for(const id of['pcam','ptom']){const el=$(id);if(el)delete el.dataset.k}}}
