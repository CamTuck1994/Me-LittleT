// ===== Clean vector characters (original art for Me and Little T) =====
// Characters are drawn every frame from vector shapes on a bone skeleton.
// Limbs are smooth stroked curves (outline pass, then colour pass) so joints never show seams.
const VEC=(()=>{
const OLC='#17171f',OLW=2.1;
const PC={};const P=d=>PC[d]||(PC[d]=new Path2D(d));
let WHITE=0;
const hex=c=>{if(c[0]!=='#')return c.match(/[\d.]+/g).slice(0,3).map(Number);c=c.slice(1);return[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]};
const DK={};const dk=(c,f)=>{const k=c+f;if(DK[k])return DK[k];const[r,g,b]=hex(c);return DK[k]=`rgb(${r*f|0},${g*f|0},${b*f|0})`};
const col=(c,back)=>WHITE?'#ffffff':back?dk(c,.8):c;
const ol=()=>WHITE?'#ffffff':OLC;
function fillD(g,d,c,back,lw=OLW){const p=P(d);g.fillStyle=col(c,back);g.fill(p);if(lw){g.lineWidth=lw;g.strokeStyle=ol();g.lineJoin='round';g.stroke(p)}}
function flat(g,d,c,back){g.fillStyle=col(c,back);g.fill(P(d))}
function shadeIn(g,clip,d,c,back){g.save();g.clip(P(clip));g.fillStyle=col(c,back);g.fill(P(d));g.restore()}
function line(g,d,c,w,back){g.strokeStyle=c==='OL'?ol():col(c,back);g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(P(d))}
// stroke a chain of points with per-segment widths: outline pass then colour pass
function limb(g,pts,ws,c,back){g.lineCap='round';g.lineJoin='round';
 for(let pass=0;pass<2;pass++){g.strokeStyle=pass?col(c,back):ol();
  for(let i=0;i<pts.length-1;i++){g.lineWidth=ws[i]+(pass?0:OLW*2);g.beginPath();g.moveTo(pts[i].x,pts[i].y);g.lineTo(pts[i+1].x,pts[i+1].y);g.stroke()}}}
function band(g,a,b,w,c,back){g.lineCap='butt';g.strokeStyle=col(c,back);g.lineWidth=w;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});

// ---------- skeletons (same joint names the battle poses use) ----------
const HUMV=[['root',null,0,0,null,0],['bhip','root',-4,-1],['bknee','bhip',0,42],['bankle','bknee',0,37],
 ['torso','root',0,0],['bsh','torso',-9,-51],['bel','bsh',0,26],['bwr','bel',0,23],['head','torso',3,-60],
 ['fhip','root',4,-1],['fknee','fhip',0,42],['fankle','fknee',0,37],['fsh','torso',8,-52],['fel','fsh',0,26],['fwr','fel',0,23],['wpn','fwr',0,5]];
const DOGV=[['root',null,0,0],['bleg1','root',-20,-6],['blow1','bleg1',0,13],['fleg1','root',22,-4],['flow1','fleg1',0,13],
 ['tail','root',-29,-26],['body','root',0,0],['head','body',30,-28],['bleg2','root',-16,-5],['blow2','bleg2',0,13],['fleg2','root',26,-3],['flow2','fleg2',0,13]];
function FK(def,pose,x,y,s,flip,rootY,headScale){const J={};for(const d of def)J[d[0]]=d;const M={};
 const comp=n=>{if(M[n])return M[n];const j=J[n];let m;
  if(!j[1])m=new DOMMatrix().translate(x,y).scale(flip?-s:s,s).rotate((pose.root||0)*57.2958).translate(pose.rx||0,(pose.ry||0)+rootY);
  else m=comp(j[1]).translate(j[2],j[3]).rotate((pose[n]||0)*57.2958);
  if(n==='head'&&headScale!==1)m=m.scale(headScale);return M[n]=m};
 for(const d of def)comp(d[0]);return M}
// joint position in root space
function jp(M,n,ox=0,oy=0){if(!M._ri)M._ri=M.root.inverse();return M._ri.multiply(M[n]).transformPoint({x:ox,y:oy})}

// ---------- looks ----------
const CAM_SK=['#c98b5e','#a46c43'];
const L={};
function camLook(a){return{skin:CAM_SK,w:.96,top:{k:'hoodie',c:'#80858f',s:'#5f646e'},pants:{c:'#3f66a3',s:'#2c4a7a',jeans:1},shoe:{c:'#f5f5f7',sole:'#d23a36',lace:'#d23a36'},
 hair:{k:'cam',c:'#15151a'},hat:{k:'cap',c:'#1e1e25'},glasses:1,beard:[0,.35,.62][a],pendant:1,eye:'#3a2414'}}
L.cam0=camLook(0);L.cam1=camLook(1);L.cam2=camLook(2);
L.lauren={skin:['#f0c6a2','#d6a27e'],w:.9,fem:1,top:{k:'police',c:'#1f2b4d',s:'#162039'},pants:{c:'#1b2440',s:'#121a30'},shoe:{c:'#16161b',sole:'#0a0a0d'},
 hair:{k:'pony',c:'#5c3a22',hl:'#d9b273'},hat:{k:'police',c:'#1f2b4d'},lashes:1,lips:'#c8505c',eye:'#3e6a46'};
L.keeper={skin:['#a8704a','#87553a'],w:1.08,top:{k:'apron',c:'#ece7dc',s:'#c9c3b6',apron:'#2a8a52'},pants:{c:'#3a3a46',s:'#272731'},shoe:{c:'#3b2a1e',sole:'#1d140e'},
 hair:{k:'buzz',c:'#1b1b1f'},beard:.55,smile:1,eye:'#2a1a0e'};
L.gob={skin:['#e3b48c','#c08a62'],w:.9,top:{k:'hoodie',c:'#56704a',s:'#3e5536',hood:1},pants:{c:'#3c3c44',s:'#2a2a30'},shoe:{c:'#2c2c33',sole:'#16161a'},hair:{k:'none'},angry:1,eye:'#2a1a0e'};
L.skel={skin:['#eec29c','#cc9874'],w:1,top:{k:'stripes',c:'#26262e',s:'#1a1a20',st:'#e9e9ee'},pants:{c:'#26262c',s:'#1a1a1f'},shoe:{c:'#2c2c33',sole:'#16161a'},
 hair:{k:'none'},hat:{k:'beanie',c:'#22222a'},mask:'eye',gloves:'#1c1c22',sack:1,angry:1};
L.orc={skin:['#d6a074','#b07c52'],w:1.14,top:{k:'vest',c:'#3a2c24',s:'#271c16',under:'#d6a074'},bare:1,pants:{c:'#36476a',s:'#26324c',jeans:1},shoe:{c:'#2c2c33',sole:'#16161a'},
 hair:{k:'buzz',c:'#2a2018'},beard:.5,angry:1,band:'#b02a2a'};
L.wraith={skin:['#c48e6c','#a2704e'],w:1.06,top:{k:'jacket',c:'#2a2a33',s:'#1d1d24'},pants:{c:'#24242c',s:'#18181e'},shoe:{c:'#1e1e24',sole:'#0c0c10'},hair:{k:'none'},mask:'balaclava',gloves:'#18181e',angry:1};
L.troll={skin:['#b88060','#94603f'],w:1.32,top:{k:'tee',c:'#9a3434',s:'#782626'},bare:1,pants:{c:'#4a4a3c',s:'#34342a'},shoe:{c:'#3b2a1c',sole:'#1d140e'},hair:{k:'buzz',c:'#2a2018'},beard:.45,angry:1};
L.boss={skin:['#efc6a0','#cf9e78'],w:1.1,top:{k:'suit',c:'#3a3a48',s:'#2a2a35',tie:'#9a1d2b',shirt:'#f2f2f4'},pants:{c:'#33333f',s:'#25252f'},shoe:{c:'#5e3a22',sole:'#2e1b10'},
 hair:{k:'slick',c:'#2f2b33'},shades:1,gold:1,smirk:1};
L.doc={skin:['#efc6a0','#cf9e78'],w:.95,top:{k:'coat',c:'#f4f6f8',s:'#cfd6de',shirt:'#8fb0d0'},pants:{c:'#55555e',s:'#3e3e46'},shoe:{c:'#2c2c33',sole:'#16161a'},
 hair:{k:'wild',c:'#c9ccd4'},glasses:'round',smile:1,eye:'#2a3a5a'};
L.ivan={skin:['#e9c09a','#c99872'],w:1.26,top:{k:'suit',c:'#24242c',s:'#18181e',tie:'#18181e',shirt:'#e6e6ea'},pants:{c:'#1e1e25',s:'#141419'},shoe:{c:'#141418',sole:'#050507'},
 hair:{k:'bald'},shades:1,beard:.4,angry:1};
L.tagger={skin:['#d9a27a','#b8805a'],w:.9,top:{k:'hoodie',c:'#3a4a7a',s:'#2a3660',hood:1,splat:1},pants:{c:'#2c2c33',s:'#1e1e24'},shoe:{c:'#e8e8ee',sole:'#2a2a30'},hair:{k:'none'},mask:'eye',angry:1};
L.gaz={skin:['#e8b48c','#c8906a'],w:1,top:{k:'hoodie',c:'#e0a030',s:'#b87e1e',splat:1},pants:{c:'#3a4a6a',s:'#2a3650',jeans:1},shoe:{c:'#e8e8ee',sole:'#d23a36'},hair:{k:'none'},hat:{k:'capb',c:'#3fa86a'},beard:.3,angry:1,smirk:1};
L.dock={skin:['#d6a074','#b07c52'],w:1.1,top:{k:'jacket',c:'#ff8a2a',s:'#d86a14',hv:1},pants:{c:'#3a4458',s:'#2a3242'},shoe:{c:'#3a2a1c',sole:'#1d140e'},hair:{k:'none'},hat:{k:'beanie',c:'#2a3a5a'},beard:.55,angry:1};
L.dora={skin:['#efc6a2','#d6a27e'],w:.98,fem:1,top:{k:'jacket',c:'#f2c94c',s:'#d0a628'},pants:{c:'#2a3a5a',s:'#1e2a44'},shoe:{c:'#2a6a4a',sole:'#1a4a32'},hair:{k:'pony',c:'#8a3a1e',hl:'#c86a3a'},hat:{k:'beanie',c:'#c03838'},lashes:1,lips:'#b8404a',angry:1,eye:'#2a4a6a'};
L.skater={skin:['#c48e6c','#a2704e'],w:.92,top:{k:'tee',c:'#8a5ad0',s:'#6a42a8'},bare:1,pants:{c:'#6a6a50',s:'#50503a'},shoe:{c:'#2a2a30',sole:'#e8e8ee'},hair:{k:'none'},hat:{k:'capb',c:'#d94a4a'},angry:1};
L.frank={skin:['#efc6a0','#cf9e78'],w:1.22,top:{k:'apron',c:'#dfe8f2',s:'#b8c4d2',apron:'#e9f0f8'},pants:{c:'#3a3a46',s:'#272731'},shoe:{c:'#2f7a4a',sole:'#1d5432'},hair:{k:'bald'},beard:.7,smile:1,eye:'#2a3a5a'};
L.rita={skin:['#f0c6a2','#d6a27e'],w:.92,fem:1,top:{k:'jacket',c:'#26262e',s:'#18181e'},pants:{c:'#8a2a3a',s:'#6a1e2c'},shoe:{c:'#16161b',sole:'#0a0a0d'},hair:{k:'mohawk',c:'#ff5aa8'},lashes:1,lips:'#6a2a5a',smirk:1,eye:'#3a2a5a'};
L.dj={skin:['#a8704a','#87553a'],w:1.02,top:{k:'jacket',c:'#3ad0c8',s:'#22a8a0',hv:0,splat:1},pants:{c:'#1e1e28',s:'#141419'},shoe:{c:'#f2c94c',sole:'#d23a36'},hair:{k:'buzz',c:'#141418'},hat:{k:'phones',c:'#ff4d9a'},shades:1,smile:1};
L.bouncer={skin:['#8a5a3c','#6e4630'],w:1.3,top:{k:'tee',c:'#18181e',s:'#0e0e12'},bare:1,pants:{c:'#22222a',s:'#18181e'},shoe:{c:'#141418',sole:'#050507'},hair:{k:'bald'},shades:1,beard:.5,angry:1};
L.scrapper={skin:['#d6a074','#b07c52'],w:1.16,top:{k:'jacket',c:'#4a6a8a',s:'#36506a',hv:1},pants:{c:'#4a6a8a',s:'#36506a'},shoe:{c:'#3b2a1c',sole:'#1d140e'},hair:{k:'buzz',c:'#2a2018'},beard:.6,angry:1};
L.suit={skin:['#efc6a0','#cf9e78'],w:1.08,top:{k:'suit',c:'#5a5e6a',s:'#44474f',tie:'#1a1a22',shirt:'#f2f2f4'},pants:{c:'#4a4e58',s:'#383b43'},shoe:{c:'#141418',sole:'#050507'},hair:{k:'slick',c:'#2a2620'},shades:1,angry:1};
L.penny={skin:['#f4d2b2','#dcae8c'],w:.95,fem:1,top:{k:'suit',c:'#f2f0ea',s:'#d6d2c8',tie:0,shirt:'#d9b14e'},pants:{c:'#ece8e0',s:'#d2cec4'},shoe:{c:'#c03838',sole:'#7a1e1e'},hair:{k:'bob',c:'#f0d27a',hl:'#fff0b8'},lashes:1,lips:'#c03850',smirk:1,gold:1,eye:'#3a6a8a'};
const SCALE={tagger:.9,gaz:1.02,dock:1.04,dora:.98,skater:.92,frank:1.08,rita:.95,dj:1.02,bouncer:1.12,scrapper:1.05,suit:1.04,penny:.98,cam0:.74,cam1:.89,cam2:1,lauren:.95,keeper:1.02,gob:.86,skel:.93,orc:1.02,wraith:1,troll:1.1,boss:1.07,doc:.97,ivan:1.1};
const HEADS={cam0:1.3,cam1:1.1};

// ---------- body parts ----------
function torsoD(w,fem){const a=16.5*w,b=20.5*w,m=15.6*w;
 if(fem)return`M${-a+1},3 C${-a},-8 ${-m+1.6},-16 ${-m+1.4},-26 C${-m},-36 ${-b+1},-41 ${-b+1},-48 C${-b+1},-56 ${-b+7},-60 ${-b+13},-60.5 L${b-13},-60.5 C${b-7},-60 ${b-1},-56 ${b-1},-48 C${b-1},-41 ${m},-36 ${m-1.4},-26 C${m-1.6},-16 ${a},-8 ${a-1},3 Q0,7 ${-a+1},3Z`;
 return`M${-a},3 C${-a-.4},-10 ${-m},-18 ${-m},-27 C${-m},-37 ${-b},-42 ${-b},-49 C${-b},-56 ${-b+6},-60 ${-b+12},-60.5 L${b-12},-60.5 C${b-6},-60 ${b},-56 ${b},-49 C${b},-42 ${m},-37 ${m},-27 C${m},-18 ${a+.4},-10 ${a},3 Q0,7 ${-a},3Z`}
function drawTorso(g,o){const w=o.w||1,t=o.top,T=torsoD(w,o.fem),b=20.5*w,a=16.5*w;
 if(o.sack)fillD(g,`M${-b-4},-50 C${-b-22},-46 ${-b-24},-14 ${-b-8},-8 C${-b+2},-6 ${-b+4},-30 ${-b},-46Z`,'#8a6a42');
 if(t.k==='coat')fillD(g,`M${-a},-4 L${-a-3},40 Q0,44 ${a+3},40 L${a},-4Z`,t.c);
 fillD(g,T,t.c);
 // cel shadow on the back side + soft rim on the front
 shadeIn(g,T,`M${-b-2},-62 L${-b*.25},-62 C${-b*.45},-40 ${-b*.45},-15 ${-a*.5},8 L${-b-2},8Z`,t.s);
 if(t.k==='hoodie'){
  shadeIn(g,T,`M${-a-3},-5 Q0,0 ${a+3},-5 L${a+3},9 L${-a-3},9Z`,t.s);line(g,`M${-a+.5},-5 Q0,-1 ${a-.5},-5`,'OL',1.4);
  fillD(g,`M-3,-27 L${b-4},-27 L${b-2},-10 L-6,-10Z`,dk(t.c,.92),0,1.4);
  if(t.hood)fillD(g,`M${-b+4},-58 C${-b-4},-66 ${-b+2},-74 -4,-73 C6,-72 12,-66 12,-60Z`,t.s);
  else{fillD(g,`M${-b+5},-59 C${-b+1},-67 -6,-69 1,-68 C8,-67 12,-64 12,-60 Q0,-57 ${-b+5},-59Z`,t.s,0,1.6);
   line(g,'M5,-59 L4,-45','#f3f3f3',1.3);line(g,'M10,-59 L10.5,-47','#f3f3f3',1.3)}}
 if(t.k==='stripes'){g.save();g.clip(P(T));for(let y=-52;y<4;y+=10){g.fillStyle=col(t.st);g.fillRect(-b-2,y,b*2+4,4.2)}g.restore();fillD(g,T,'rgba(0,0,0,0)')}
 if(t.k==='vest'){fillD(g,`M${-b+3},-58 C${-b+1},-40 ${-a},-16 ${-a+1},2 L-1,4 L2,-58Z`,t.c);fillD(g,`M9,-58 C${b},-40 ${a+1},-16 ${a},2 L${a-7},4 L7,-56Z`,t.c);
  flat(g,`M2,-58 L9,-58 L7,-56 L${a-7},4 L-1,4Z`,o.skin[0]);line(g,`M2,-58 L-1,4 M9,-58 L${a-7},4`,'OL',1.3);fillD(g,'M-12,-44 a4,4 0 1,0 .1,0Z','#c03838',0,1.2)}
 if(t.k==='tee'){fillD(g,`M${-b+12},-60 Q4,-52 ${b-11},-60`,t.s,0,1.4)}
 if(t.k==='jacket'){line(g,'M6,-60 L5,3','OL',1.3);fillD(g,`M${-b+8},-60 L1,-60 L-2,-50Z`,t.s,0,1.2);flat(g,`M2,-60 L10,-60 L6,-52Z`,'#0e0e12')}
 if(t.k==='suit'||t.k==='coat'){fillD(g,'M0,-60 L6,-44 L13,-60Z',t.shirt,0,1.2);
  if(t.tie)fillD(g,'M4.4,-56 L8,-56 L8.6,-34 L6.2,-31 L3.8,-34Z',t.tie,0,1.2);
  fillD(g,`M-2,-60 L-4,-38 L5,-30 L1,-50Z`,t.s,0,1.3);fillD(g,`M14,-60 L16,-40 L9,-36 L12,-50Z`,t.s,0,1.3);
  if(t.k==='suit'){fillD(g,'M6,-24 a1.6,1.6 0 1,0 .1,0Z','#c8ccd4',0,.8);fillD(g,'M6.6,-13 a1.6,1.6 0 1,0 .1,0Z','#c8ccd4',0,.8)}
  if(t.k==='coat')fillD(g,`M${-b+5},-34 h8 v6 h-8Z`,t.s,0,1)}
 if(t.k==='police'){fillD(g,'M1,-60 L7,-50 L13,-60Z','#e9eef6',0,1.2);fillD(g,'M5.2,-55 L8.4,-55 L9,-36 L6.8,-33 L4.6,-36Z','#121218',0,1);
  fillD(g,`M${-b+3},-60 l9,0 l-1,4 l-9,0Z`,'#121a30',0,1);fillD(g,'M11,-46 l3,-2.6 l3,2.6 l-.8,4 l-4.4,0Z','#f2c94c',0,1);
  fillD(g,`M${-a+1},-6 L${a-1},-6 L${a-1},1 L${-a+1},1Z`,'#121216',0,1.2);fillD(g,'M3,-6 h6 v7 h-6Z','#f2c94c',0,1);
  }
 if(t.k==='apron'){fillD(g,`M-6,-48 L${a-1},-48 L${a+2},6 L-9,6Z`,t.apron,0,1.6);line(g,`M-6,-48 L-3,-60 M${a-1},-48 L${a-4},-60`,t.apron,2.4);line(g,'M-2,-26 h12','#1d6a3e',1.4)}
 if(t.hv){g.save();g.clip(P(T));g.fillStyle=col('#e8eef6');g.fillRect(-b-2,-36,b*2+4,4);g.fillRect(-b-2,-20,b*2+4,4);g.restore()}
 if(t.splat){for(const[x,y,r,c]of[[-8,-40,2.6,'#ff4d9a'],[6,-30,2,'#4dd0ff'],[-2,-18,2.4,'#7dffb0'],[10,-48,1.8,'#ffd34d'],[-12,-26,1.6,'#4dd0ff']])flat(g,`M${x+r},${y} A${r},${r} 0 1,1 ${x-r},${y} A${r},${r} 0 1,1 ${x+r},${y}Z`,c)}
 if(o.gold)line(g,'M0,-60 Q7,-47 14,-60','#f2c94c',2.4);
 if(o.pendant){line(g,'M1,-60 Q7,-52 13,-60','#c8d0da',.8);if(!WHITE){g.save();g.shadowColor='#5ff0ff';g.shadowBlur=8}fillD(g,'M7.5,-55.5 L10.2,-51.5 L7.5,-47.5 L4.8,-51.5Z','#6ff2ff',0,1);if(!WHITE)g.restore()}
}
function drawHand(g,o,back){const c=o.gloves||o.skin[0];fillD(g,'M-5.6,-1.5 C-6.6,4 -5.6,9 -2,10.4 C2,11.6 5.8,9.6 6,5 C6.2,1.6 5.4,-.8 4.6,-1.6Z',c,back,1.8);
 if(!o.gloves)line(g,'M-1.5,5.5 Q1.5,7 4.5,5',dk(o.skin[1],.9),.9,back)}
function drawShoe(g,o,back){const s=o.shoe;fillD(g,'M-6.5,-3 L5.5,-3 C7,1 12,2 15.5,3.4 C19,4.8 19.6,7 19,9.6 L-7.5,9.6 C-8.6,5 -8.2,0 -6.5,-3Z',s.c,back,1.8);
 flat(g,'M-7.4,7 L19.3,7 L19,9.6 L-7.5,9.6Z',s.sole);if(s.lace)line(g,'M1,0.5 L6,2.4 M3.5,-.6 L8,1.6',s.lace,1,back);
 line(g,'M-7.5,9.6 L19,9.6','OL',1.4)}
function drawArm(g,o,M,side,front){const back=!front,w=o.w||1,sh=jp(M,side+'sh'),el=jp(M,side+'el'),wr=jp(M,side+'wr'),t=o.top;
 const slv=t.k==='coat'||t.k==='suit'||t.k==='hoodie'||t.k==='jacket'||t.k==='police'||t.k==='stripes'||t.k==='apron'?t.c:null;const W1=13*w,W2=11.2*w;
 if(o.bare||!slv){limb(g,[sh,el,wr],[W1*.92,W2*.92],o.skin[0],back);
  if(t.k==='tee'){limb(g,[sh,lerp(sh,el,.5)],[W1+1.4],t.c,back)}
  if(t.k==='vest'){if(o.band)band(g,lerp(sh,el,.42),lerp(sh,el,.58),W1*.92,o.band,back)}}
 else{limb(g,[sh,el,wr],[W1,W2],t.k==='apron'?'#ece7dc':slv,back);
  if(t.k==='stripes'){band(g,lerp(sh,el,.3),lerp(sh,el,.45),W1,t.st,back);band(g,lerp(el,wr,.15),lerp(el,wr,.3),W2,t.st,back);band(g,lerp(el,wr,.6),lerp(el,wr,.75),W2,t.st,back)}
  band(g,lerp(el,wr,.84),wr,W2-.2,t.k==='suit'||t.k==='coat'?(t.shirt||t.s):t.s,back)}}
function drawLeg(g,o,M,side,front){const back=!front,w=o.w||1,hp=jp(M,side+'hip'),kn=jp(M,side+'knee'),an=jp(M,side+'ankle'),p=o.pants;
 limb(g,[hp,kn,an],[15.5*w*(o.fem?.92:1),12.6*w*(o.fem?.9:1)],p.c,back);
 band(g,lerp(kn,an,.88),an,12.4*w*(o.fem?.9:1),p.s,back)}
function drawHead(g,o,key){const sk=o.skin,h=o.hair||{},hat=o.hat;
 // neck
 fillD(g,'M-5,4 L-5.5,-9 L7,-9 L6.5,4Z',sk[1]);
 // back hair
 if(h.k==='pony'){fillD(g,'M-10,-36 C-24,-34 -26,-16 -22,-2 C-20,4 -15,4 -14,0 C-17,-10 -15,-22 -7,-30Z',h.c);line(g,'M-20,-24 C-21,-14 -20,-6 -17,-1',h.hl,1.8);
  fillD(g,'M-12.5,-33 a3.2,3.2 0 1,0 .1,0Z','#121216',0,1)}
 if(h.k==='cam')fillD(g,'M-12,-36 C-17,-30 -16,-19 -11,-14 C-8,-16 -6,-22 -5,-30Z',h.c);
 const head='M-12.5,-29 C-13,-41 -5,-47.5 3,-47.5 C12,-47.5 17.5,-41.5 17.6,-32 C17.8,-28 18.4,-25.6 19.6,-23 C20.4,-21.2 19.6,-19.6 17.8,-19.2 C17.8,-15 16.4,-10.4 12.6,-7.2 C9.6,-4.8 6.2,-4 3,-4.2 C-3,-4.6 -8.6,-8.8 -11.2,-15 C-12.6,-19 -12.6,-24 -12.5,-29Z';
 fillD(g,head,sk[0]);
 shadeIn(g,head,'M-14,-50 L-4,-50 C-6,-36 -5,-20 4,-3 L-14,-3Z',sk[1]);
 // ear
 fillD(g,'M-4.5,-28 C-9,-30.5 -11.5,-25 -10,-21 C-9,-18 -6,-17.6 -4.2,-19Z',sk[0],0,1.6);line(g,'M-6.4,-26 C-8.6,-24.6 -8.2,-21.6 -6,-20.6',sk[1],1.1);
 // beard / stubble (smooth shape, no dots)
 if(o.beard){g.save();g.globalAlpha*=o.beard;flat(g,'M-6.6,-21 C-7.6,-13 -3,-6 3,-5 C10,-4.4 16,-9 17.4,-16.6 C15,-14.4 12.6,-15 10.6,-14.2 C8,-13.4 5.4,-13.4 3.4,-15 C0,-17.6 -3,-19.6 -6.6,-21Z','#24191300'.slice(0,7));
  if(o.beard>.5)flat(g,'M6.4,-15.6 C9,-17.6 13,-17.8 16.6,-16.2 C14,-14.4 10,-14 6.4,-15.6Z','#1a120e');g.restore()}
 // eyes
 const ey=o.eye||'#3a2414';
 if(o.mask==='balaclava'){fillD(g,head,'#18181e');fillD(g,'M1,-30 C8,-31.6 14,-31.6 18.4,-29.4 L18.6,-21.4 C13,-19.6 7,-19.6 1,-21.4Z',sk[0],0,1.4)}
 fillD(g,'M4.6,-29.4 C7.6,-29.4 8.6,-27 8.6,-25 C8.6,-22.6 7,-21.2 4.8,-21.4 C2.4,-21.6 1.6,-23.6 1.8,-25.6 C2,-27.8 3,-29.4 4.6,-29.4Z','#fbf7f2',0,1);
 fillD(g,'M13.8,-28.8 C15.6,-28.8 16.4,-27 16.3,-25 C16.2,-23 15.2,-21.6 13.8,-21.8 C12.2,-22 11.6,-23.8 11.7,-25.4 C11.8,-27.4 12.6,-28.8 13.8,-28.8Z','#fbf7f2',0,1);
 flat(g,'M5.8,-27.6 a2.3,2.6 0 1,0 .1,0Z',ey);flat(g,'M14.3,-27.3 a1.8,2.4 0 1,0 .1,0Z',ey);
 flat(g,'M6.1,-26.6 a1.25,1.5 0 1,0 .1,0Z','#0b0b0e');flat(g,'M14.5,-26.3 a1,1.3 0 1,0 .1,0Z','#0b0b0e');
 flat(g,'M6.9,-27.4 a.7,.7 0 1,0 .1,0Z','#ffffff');
 if(o.lashes)line(g,'M1.6,-26.8 L-.4,-28.6 M2.6,-28.6 L1.4,-30.6 M16.4,-27.4 L17.8,-28.8','OL',1.2);
 // brows
 const bc=o.mask==='balaclava'?'#0a0a0d':h.k==='wild'?'#9ea2aa':h.k==='pony'?'#4a2e1a':'#18120e';
 if(o.angry)line(g,'M1.4,-32.4 L8.6,-30.2 M11.4,-30.4 L16.8,-32.6',bc,2);else line(g,'M1.6,-31.6 C3.6,-33.4 6.6,-33.4 8.6,-32 M11.6,-32.2 C13.4,-33.2 15.4,-33 16.8,-31.6',bc,1.7);
 if(o.mask==='eye'){flat(g,'M-.4,-30.4 C6,-32.6 12,-32.6 18.8,-30.2 L18.8,-22.6 C12,-21 6,-21 -.4,-22.8Z','#15151b');
  flat(g,'M4.8,-28.6 a3,3.2 0 1,0 .1,0Z','#fff');flat(g,'M13.8,-28.2 a2.2,3 0 1,0 .1,0Z','#fff');flat(g,'M5.6,-26.6 a1.4,1.4 0 1,0 .1,0Z','#000');flat(g,'M14.2,-26.4 a1.1,1.2 0 1,0 .1,0Z','#000')}
 // nose & mouth
 if(o.mask!=='balaclava'){line(g,'M18.4,-24 C20.6,-21.6 20,-19.6 17.6,-19.2',sk[1],1.4);
  if(o.lips)fillD(g,'M8,-12.6 C10.4,-11 13.2,-11 15,-12.8 C13,-13.8 10.2,-13.8 8,-12.6Z',o.lips,0,.9);
  else if(o.smile)fillD(g,'M8.2,-13.2 C10.6,-9.6 14,-9.8 15.6,-13.4 C13,-12.4 10.6,-12.4 8.2,-13.2Z','#fff',0,1.1);
  else if(o.smirk)line(g,'M8.6,-12 C11,-11.6 13.4,-12.4 15.4,-14','OL',1.3);
  else line(g,o.angry?'M8.6,-11.4 C11,-12.4 13.4,-12.4 15.4,-11.6':'M8.6,-12 C11,-10.8 13.4,-11 15.4,-12.6','OL',1.3)}
 if(o.lips)flat(g,'M12.6,-16.8 a3.2,2 0 1,0 .1,0Z','rgba(235,120,120,.28)');
 // glasses / shades
 if(o.glasses==='round'){line(g,'M4.8,-29.8 a4.6,4.6 0 1,0 .1,0Z M14,-29.4 a3.4,4.2 0 1,0 .1,0Z','OL',1.3);line(g,'M9.5,-25.6 L10.6,-25.6 M.2,-25.8 L-5,-25','OL',1.2)}
 else if(o.glasses){g.fillStyle=WHITE?'#fff':'rgba(190,225,255,.12)';g.fill(P('M1.2,-30.4 h9 a2.6,2.6 0 0 1 2.6,2.6 v3.6 a2.6,2.6 0 0 1 -2.6,2.6 h-6.4 a2.6,2.6 0 0 1 -2.6,-2.6Z'));
  line(g,'M2.6,-30.6 h6.4 a2.6,2.6 0 0 1 2.6,2.6 v3.4 a2.6,2.6 0 0 1 -2.6,2.6 h-6.4 a2.6,2.6 0 0 1 -2.6,-2.6 v-3.4 a2.6,2.6 0 0 1 2.6,-2.6Z','OL',1.7);
  line(g,'M13.4,-30.4 h3.2 a1.8,1.8 0 0 1 1.8,1.8 v4.4 a1.8,1.8 0 0 1 -1.8,1.8 h-3.2 a1.8,1.8 0 0 1 -1.8,-1.8 v-4.4 a1.8,1.8 0 0 1 1.8,-1.8Z','OL',1.5);
  line(g,'M11.6,-26.8 L11.8,-26.8 M0,-27 L-5.6,-26.4','OL',1.5);line(g,'M2.6,-24.6 L4.6,-27.6','rgba(255,255,255,.7)',.7)}
 if(o.shades){fillD(g,'M-.4,-30.6 L18.8,-30.6 L18.4,-25.6 C16,-22.4 13,-22.6 11.4,-25.4 L9.4,-25.4 C7.6,-22.2 2,-22 .2,-25.4Z','#0c0c10',0,1.2);line(g,'M2.4,-29.2 L6.4,-29.2','#5a6a8a',1);line(g,'M-.4,-29.6 L-5.6,-28.6','OL',1.5)}
 // front hair / hats
 if(h.k==='cam'&&!hat)fillD(g,'M-12.8,-30 C-14,-44 -4,-49 4,-49 C12,-49 17.6,-44 17.4,-36 C12,-41 3,-41 -6,-38 C-9,-36 -11,-33 -12.8,-30Z',h.c);
 if(h.k==='buzz')shadeIn(g,head,'M-14,-50 L20,-50 L20,-38.4 C10,-42.6 0,-42 -8,-36 C-10,-32 -11,-28 -14,-26Z',h.c);
 if(h.k==='slick'){fillD(g,'M-13,-27 C-15.6,-42 -6,-49.6 4,-49.6 C12.6,-49.6 17.6,-44.4 17.6,-37.6 C11,-43 2,-43 -5,-40 C-9,-37.6 -11.6,-32 -13,-27Z',h.c);line(g,'M-6,-45 C0,-48 8,-47.6 13,-44.6','#6a6672',1)}
 if(h.k==='wild'){fillD(g,'M-13.4,-24 C-19,-30 -17,-40 -12,-42 C-13,-49 -4,-53 0,-49 C3,-55 13,-54 13.4,-48 C18,-50 22,-44 18,-39 C14,-42 8,-43 2,-42 C-5,-41 -10,-36 -13.4,-24Z',h.c)}
 if(h.k==='pony'){fillD(g,'M-13,-27 C-15,-42 -6,-49.6 3.6,-49.6 C13,-49.6 18.4,-43 18,-35 C14,-39.6 10,-41 6,-40.6 C5,-37.6 1,-36 -3,-36.6 C-7,-37 -10,-33 -13,-27Z',h.c);
  line(g,'M-6,-44.6 C0,-47.6 8,-47.4 13.6,-43.6 M-9.6,-38 C-6,-42 0,-44 6,-44',h.hl,1.6);
  fillD(g,'M17.4,-36 C19.4,-30 19,-24 17.6,-20 C17,-26 16,-31 14.6,-34Z',h.c,0,1.3)}
 if(h.k==='bob'){fillD(g,'M-14,-22 C-17,-42 -6,-50.6 3.6,-50.6 C14,-50.6 19.6,-43 19,-33 C19,-28 18.6,-24 17.6,-21 C16,-27 15,-33 12,-38 C6,-38 0,-38 -5,-36 C-8,-31 -9,-22 -8,-12 C-11,-14 -13,-18 -14,-22Z',h.c);line(g,'M-6,-45 C0,-48 8,-48 14,-44',h.hl,1.5)}
 if(h.k==='mohawk'){shadeIn(g,head,'M-14,-50 L20,-50 L20,-38.4 C10,-42.6 0,-42 -8,-36 C-10,-32 -11,-28 -14,-26Z','#2a2a30');fillD(g,'M-8,-44 C-6,-56 0,-62 4,-64 C6,-58 10,-56 14,-58 C14,-52 12,-46 10,-43 C4,-46 -2,-46 -8,-44Z',h.c)}
 if(hat){const hc=hat.c;
  if(hat.k==='capb'){fillD(g,'M-14,-30.4 C-15,-45 -6,-51.4 3.4,-51.4 C12.6,-51.4 18.4,-45.6 18.2,-35.4 C9,-38.6 -3,-37.4 -14,-30.4Z',hc);fillD(g,'M-8,-36 C-14,-37 -21,-36 -25,-33 C-23,-31 -17,-31 -12,-32Z',dk(hc,.8),0,1.8);fillD(g,'M3.4,-52 a1.6,1.2 0 1,0 .1,0Z',hc,0,1)}
  if(hat.k==='phones'){line(g,'M-9,-30 C-12,-50 12,-56 16,-34','OL',5.4);line(g,'M-9,-30 C-12,-50 12,-56 16,-34',hc,3.2);fillD(g,'M-12,-30 C-12,-34 -4,-34 -4,-30 L-4,-20 C-4,-16 -12,-16 -12,-20Z',hc,0,1.8)}
  if(hat.k==='cap'){fillD(g,'M-14,-30.4 C-15,-45 -6,-51.4 3.4,-51.4 C12.6,-51.4 18.4,-45.6 18.2,-35.4 C9,-38.6 -3,-37.4 -14,-30.4Z',hc);
   line(g,'M-8.6,-46 C-3.6,-49.4 4,-50 9,-47.6','#3e3e4a',1.6);line(g,'M3.4,-51.2 C2.6,-46 2,-41 1.6,-37.4','#33333d',1);
   fillD(g,'M11,-36.2 C17,-37.6 24.6,-37.4 29,-34.6 C27.4,-32 21,-31.4 15,-32.2 C13,-32.6 11.6,-33.6 11,-36.2Z',dk(hc,.85),0,1.8);fillD(g,'M3.4,-52 a1.6,1.2 0 1,0 .1,0Z',hc,0,1)}
  if(hat.k==='beanie'){fillD(g,'M-14.6,-28.6 C-16.4,-47 -6,-54 3,-54 C13,-54 19.4,-46 18.6,-33 Z',hc);fillD(g,'M-15.4,-33.4 C-4,-37.4 8,-37.6 19,-34.6 L19,-29 C8,-32 -4,-32 -15.2,-28Z',dk(hc,1.25),0,1.6)}
  if(hat.k==='police'){fillD(g,'M-15,-33 C-17,-46 -6,-53 4,-53 C15,-53 21,-46 19.4,-36 Z',hc);
   g.save();g.clip(P('M-15.4,-37.6 L19.8,-39.4 L19.8,-33.4 L-15.4,-31.6Z'));for(let i=0;i<9;i++)for(let r=0;r<2;r++){g.fillStyle=WHITE?'#fff':((i+r)%2?'#141418':'#f4f4f6');g.fillRect(-15.4+i*4,-39.6+r*3.4,4,3.4)}g.restore();
   line(g,'M-15.4,-37.6 L19.8,-39.4 M-15.4,-31.6 L19.8,-33.4','OL',1.3);
   fillD(g,'M9,-34.4 C16,-35 23,-34 27,-31.6 C24,-29.4 17,-29.4 11,-30.4Z','#0d0d12',0,1.6);fillD(g,'M1.6,-48 l2.2,-2 l2.2,2 l-.6,2.8 l-3.2,0Z','#f2c94c',0,.9)}}
 if(h.k==='cam'&&hat)fillD(g,'M-14,-31 C-15.4,-26 -14.6,-21.4 -12,-18.6 C-11,-22 -10.6,-26.6 -9.6,-30Z',h.c,0,1.4);
 if(h.k==='none'&&o.top.hood)fillD(g,'M-17,-4 C-22,-44 -8,-55 3,-55 C15,-55 21,-46 20,-34 C15,-44 8,-46 1,-46 C-10,-45 -12,-30 -11,-16 C-11,-10 -9,-5 -7,-2Z',o.top.c);
}
function human(g,key,M,opt){const o=L[key];if(!o)return;const b0=g.__base;
 const R=b0.multiply(M.root);g.save();
 const at=m=>g.setTransform(b0.multiply(m));
 g.setTransform(R);drawArm(g,o,M,'b',0);
 at(M.bwr);drawHand(g,o,1);
 g.setTransform(R);drawLeg(g,o,M,'b',0);at(M.bankle);drawShoe(g,o,1);
 g.setTransform(R);drawLeg(g,o,M,'f',1);at(M.fankle);drawShoe(g,o,0);
 at(M.torso);drawTorso(g,o);
 at(M.head);drawHead(g,o,key);
 g.setTransform(R);drawArm(g,o,M,'f',1);
 if(opt.weapon){at(M.wpn);opt.weapon(g)}
 at(M.fwr);drawHand(g,o,0);
 g.restore()}

// ---------- Thomas: black and tan English bulldog ----------
const DG0={fur:'#26252d',furS:'#18171d',furH:'#3c3b48',tan:'#c98b4a',tanS:'#a76d32',coll:'#cf3b3b'};
const BRUT={fur:'#7b6a5e',furS:'#5c4f46',furH:'#9a8a7e',tan:'#e2cfae',tanS:'#bfa784',coll:'#2a2a30'};
function dog(g,M,opt){const DGC=opt.pal||DG0;const b0=g.__base,R=b0.multiply(M.root),at=m=>g.setTransform(b0.multiply(m));g.save();
 const leg=(up,low,back)=>{g.setTransform(R);const a=jp(M,up),b=jp(M,low),c=jp(M,low,0,11);limb(g,[a,b,c],[12,10],DGC.fur,back);
  at(M[low]);fillD(g,'M-5.6,8 C-6.4,13 -4,15 1,15 C6,15 8.4,13.4 8,10.4 C7.4,8 5,7.2 3,7.4 L-4.6,7.4Z',DGC.tan,back,1.7);line(g,'M0,12 L0,14.6 M3.4,12 L3.6,14.6','OL',.9)};
 leg('bleg1','blow1',1);leg('fleg1','flow1',1);
 at(M.tail);fillD(g,'M1,1 C-5,0 -8.6,-5 -6.6,-9.4 C-3.6,-9.6 0,-6 2.6,-2Z',DGC.fur);
 at(M.body);const body='M-31,-9 C-34,-25 -24,-37 -9,-38.6 C9,-40.4 25,-38 32,-28.6 C37.6,-20.6 37.4,-6.6 30,0 C20,6.4 -18,6.4 -26,2.4 C-29.4,.4 -30.8,-4.4 -31,-9Z';
 fillD(g,body,DGC.fur);shadeIn(g,body,'M-40,-6 C-20,4 10,6 40,-2 L40,12 L-40,12Z',DGC.furS);
 shadeIn(g,body,'M20,-32 C33,-28 39,-12 31,0 C27,4.4 21,4.6 18.6,2.6 C24.6,-8 24.4,-20 20,-32Z',DGC.tan);
 line(g,'M-24,-30 C-12,-37 6,-38.6 18,-35','#4a4958',2.2);
 if(opt.big)line(g,'M-10,-20 C-4,-26 6,-26 12,-20 M-18,-14 C-14,-18 -8,-18 -4,-14','#4a4958',1.6);
 leg('bleg2','blow2',0);leg('fleg2','flow2',0);
 at(M.body);fillD(g,'M23.6,-35 C30,-30 33.6,-22 33,-13 L27.6,-13.4 C28,-21 25.6,-27.6 20.6,-32Z',DGC.coll,0,1.6);fillD(g,'M30.4,-12.8 a3.2,3.2 0 1,0 .1,0Z','#f2c94c',0,1.3);if(opt.pal)fillD(g,'M25.6,-33 l3.4,-4.6 l1.2,5.6Z M30.4,-26.4 l4.6,-2.6 l-.2,5.4Z M31.6,-19 l4.6,-.4 l-1.8,5Z','#c7ced8',0,1);
 at(M.head);
 fillD(g,'M-3,-25.6 C-8.6,-33.6 -15,-30 -13.4,-22.4 C-10.6,-21.6 -6.4,-22.4 -3,-25.6Z',DGC.fur);
 const head='M-9,-9 C-11,-25 0,-32.6 13,-32.6 C27,-32.6 36,-23 36.2,-9 C36.4,3 30,11.6 18,12.8 C5,13.8 -7.4,7 -9,-9Z';
 fillD(g,head,DGC.fur);shadeIn(g,head,'M-12,0 C0,10 14,14 40,4 L40,20 L-12,20Z',DGC.furS);line(g,'M-2,-26 C4,-31 14,-32 22,-30','#4a4958',2);
 fillD(g,'M23,-29.4 C29.4,-36.4 36.6,-33 35.4,-25.4 C32,-26.2 27.6,-27.6 23,-29.4Z',DGC.fur,0,1.8);
 // tan brow spots
 flat(g,'M10.8,-25.4 a3.4,2.2 0 1,0 .1,0Z',DGC.tan);flat(g,'M26.6,-26.4 a2.8,1.9 0 1,0 .1,0Z',DGC.tan);
 // muzzle and jowls
 const muz='M9.4,-5 C9,-13.6 16.4,-16.6 24.4,-16.4 C32.6,-16.2 38,-11 37.6,-2.4 C37.2,6.4 31.4,11.2 23.6,11.4 C15.4,11.6 9.8,5.6 9.4,-5Z';
 fillD(g,muz,DGC.tan);shadeIn(g,muz,'M5,2 C14,8 28,9 42,2 L42,16 L5,16Z',DGC.tanS);
 line(g,'M15,-11.6 C19,-14.4 24,-14.8 28.4,-13.4','#8a5428',1.2);
 // nose
 fillD(g,'M21.2,-13.2 C24.4,-17.2 32.4,-17 35,-12.4 C34.6,-8.6 30.6,-7.4 28,-8 C24.4,-8.4 21.4,-9.6 21.2,-13.2Z','#121216',0,1.4);flat(g,'M27,-14.2 a2.6,1.1 0 1,0 .1,0Z','#56566a');
 line(g,'M28.2,-7.8 L28.2,-2.6','OL',1.3);
 // underbite mouth with two little teeth
 fillD(g,'M17.4,-.6 C21,-2.4 24.6,-2 28.2,-1.6 C31.6,-2 34,-2.4 35.4,-1.4 C34.6,2.6 31,4.6 26.4,4.6 C22,4.6 18.6,3 17.4,-.6Z','#3a1418',0,1.4);
 fillD(g,'M19.6,-.6 l1.2,-3.6 l1.9,3.2Z M31.4,-1 l1,-3.6 l1.8,3Z','#ffffff',0,1);flat(g,'M22,2.8 C24.6,4.4 28.6,4.4 31,2.8 C28,1.8 25,1.8 22,2.8Z','#d9606e');
 // eyes
 fillD(g,'M11.6,-23.6 C15.2,-23.6 16.6,-21 16.4,-18.4 C16.2,-15.6 14.2,-14 11.8,-14.2 C9,-14.4 7.6,-16.6 7.8,-19 C8,-21.6 9.4,-23.6 11.6,-23.6Z','#fbf7f2',0,1.3);
 fillD(g,'M27.4,-24.4 C30,-24.4 31,-22.2 30.9,-20 C30.8,-17.8 29.4,-16.4 27.6,-16.6 C25.6,-16.8 24.6,-18.6 24.7,-20.6 C24.8,-22.8 25.8,-24.4 27.4,-24.4Z','#fbf7f2',0,1.2);
 flat(g,'M13.2,-22 a3,3.3 0 1,0 .1,0Z','#5a3314');flat(g,'M28.2,-22.6 a2.4,2.9 0 1,0 .1,0Z','#5a3314');
 flat(g,'M13.4,-20.6 a1.7,1.9 0 1,0 .1,0Z','#09090c');flat(g,'M28.4,-21.4 a1.3,1.6 0 1,0 .1,0Z','#09090c');
 flat(g,'M14.4,-21.8 a.9,.9 0 1,0 .1,0Z','#fff');flat(g,'M29.2,-22.4 a.7,.7 0 1,0 .1,0Z','#fff');
 if(opt.angry||opt.big)line(g,'M7.6,-26 L15.6,-23.8 M24.6,-24.6 L31,-27','OL',1.8);
 g.restore()}


// ---------- critters (drawn facing left, origin at feet, LOW box units) ----------
function critter(g,k){g.save();
 if(k==='rat'){line(g,'M28,-10 C44,-8 52,-20 50,-34 C49,-42 44,-46 40,-44','OL',5.6);line(g,'M28,-10 C44,-8 52,-20 50,-34 C49,-42 44,-46 40,-44','#d79aa0',3.2);
  fillD(g,'M-6,-6 a4.5,3 0 1,0 .1,0Z M16,-4 a5,3 0 1,0 .1,0Z','#d79aa0',0,1.6);
  const b='M-16,-26 C-12,-36 4,-38 18,-34 C32,-30 38,-18 32,-8 C26,-2 6,0 -8,-4 C-16,-8 -19,-18 -16,-26Z';fillD(g,b,'#8f837b');shadeIn(g,b,'M-30,-10 C0,0 20,-2 40,-10 L40,4 L-30,4Z','#6f635c');
  fillD(g,'M-10,-30 C-24,-30 -38,-22 -47,-13 C-42,-7 -28,-4 -14,-8 C-8,-14 -6,-24 -10,-30Z','#8f837b');
  fillD(g,'M-12,-39 a7,7 0 1,0 .1,0Z','#8f837b');flat(g,'M-12,-36 a4,4 0 1,0 .1,0Z','#d79aa0');
  flat(g,'M-26,-23 a3,3 0 1,0 .1,0Z','#fff');flat(g,'M-26.6,-22 a1.8,1.9 0 1,0 .1,0Z','#c3262b');flat(g,'M-27.4,-22.6 a.6,.6 0 1,0 .1,0Z','#fff');line(g,'M-31,-26 L-23,-24','OL',1.6);
  fillD(g,'M-47,-15 a2.6,2.6 0 1,0 .1,0Z','#e7a0a8',0,1.2);line(g,'M-42,-13 L-54,-17 M-42,-11 L-54,-8','#e6e6e6',.8);fillD(g,'M-41,-9 h2.4 v3.6 h-2.4Z','#fff8e6',0,.8)}
 if(k==='bat'){fillD(g,'M26,-36 L50,-30 L46,-22 L26,-28Z','#5a5e6c');
  line(g,'M-2,-18 L-4,-4 L-9,-2 M-4,-4 L0,-2 M8,-18 L8,-4 L3,-2 M8,-4 L12,-2','#e46a6a',2.2);
  const b='M-18,-40 C-14,-50 8,-50 22,-42 C32,-36 32,-22 20,-18 C8,-14 -10,-18 -16,-26 C-19,-30 -20,-36 -18,-40Z';fillD(g,b,'#a3a8b5');shadeIn(g,b,'M-30,-24 C0,-14 20,-16 40,-26 L40,0 L-30,0Z','#80858f');
  fillD(g,'M-4,-44 C8,-48 28,-46 34,-36 C24,-30 8,-30 -2,-34Z','#8a8f9c');line(g,'M6,-42 L26,-38 M8,-37 L24,-34','#4c505c',1.4);
  fillD(g,'M-18,-42 C-20,-52 -12,-58 -6,-50 C-2,-44 -4,-38 -10,-36Z','#5fbf96',0,0);shadeIn(g,'M-18,-42 C-20,-52 -12,-58 -6,-50 C-2,-44 -4,-38 -10,-36Z','M-12,-60 L0,-60 L0,-30 L-12,-30Z','#8a5ab8');
  fillD(g,'M-14,-63 a10,10 0 1,0 .1,0Z','#a3a8b5');
  fillD(g,'M-22,-55 L-31,-51 L-22,-49Z','#3a3030',0,1.2);flat(g,'M-21,-56 a2.2,1.3 0 1,0 .1,0Z','#eef0f4');
  fillD(g,'M-15,-58.6 a3,3 0 1,0 .1,0Z','#ff8a20',0,1);flat(g,'M-15.6,-57 a1.4,1.4 0 1,0 .1,0Z','#000');line(g,'M-21,-61 L-11,-58','OL',2)}
 if(k==='slime'){const b='M-36,-2 C-41,-28 -20,-48 0,-48 C20,-48 41,-28 36,-2 C24,4 -24,4 -36,-2Z';fillD(g,b,'#8ad33c');shadeIn(g,b,'M-44,-12 C-20,-4 20,-4 44,-12 L44,8 L-44,8Z','#62a52a');
  flat(g,'M-20,-37 C-14,-42 -6,-43 -2,-41 C-8,-38 -14,-35 -20,-37Z','rgba(255,255,255,.65)');
  fillD(g,'M-8,-27 a4,5.4 0 1,0 .1,0Z M10,-27 a4,5.4 0 1,0 .1,0Z','#fff',0,1.2);flat(g,'M-8.6,-25 a2.4,3 0 1,0 .1,0Z M9.4,-25 a2.4,3 0 1,0 .1,0Z','#12301a');
  line(g,'M-14,-34 L-4,-31 M4,-31 L14,-34','OL',1.8);fillD(g,'M-7,-12 C-3,-8 3,-8 7,-12 C3,-14 -3,-14 -7,-12Z','#2a4a18',0,1.2)}
 if(k==='sparkit'){g.save();g.shadowColor='#7ae0ff';g.shadowBlur=14;line(g,'M2,-52 L-4,-62 L4,-64 L-2,-76','OL',5);line(g,'M2,-52 L-4,-62 L4,-64 L-2,-76','#ffe14d',2.8);g.restore();
  fillD(g,'M-10,-4 a6,3.6 0 1,0 .1,0Z M10,-4 a6,3.6 0 1,0 .1,0Z','#3a8fd8',0,1.6);
  const b='M0,-56 C18,-56 26,-42 26,-28 C26,-12 14,-4 0,-4 C-14,-4 -26,-12 -26,-28 C-26,-42 -18,-56 0,-56Z';fillD(g,b,'#7fd8ff');shadeIn(g,b,'M-30,-14 C-10,-6 10,-6 30,-14 L30,0 L-30,0Z','#4fb0e8');
  flat(g,'M-12,-46 C-8,-51 -2,-52 2,-51 C-4,-48 -8,-46 -12,-46Z','rgba(255,255,255,.7)');
  fillD(g,'M-8,-34 a4.4,5.4 0 1,0 .1,0Z M8,-34 a4.4,5.4 0 1,0 .1,0Z','#fff',0,1.2);flat(g,'M-8,-32 a2.8,3.4 0 1,0 .1,0Z M8,-32 a2.8,3.4 0 1,0 .1,0Z','#1b2a4a');flat(g,'M-7,-34 a1,1 0 1,0 .1,0Z M9,-34 a1,1 0 1,0 .1,0Z','#fff');
  flat(g,'M-15,-25 a3.4,2.2 0 1,0 .1,0Z M15,-25 a3.4,2.2 0 1,0 .1,0Z','rgba(255,140,170,.55)');line(g,'M-3,-22 C-1,-19 1,-19 3,-22','OL',1.4)}

 if(k==='gull'){fillD(g,'M26,-36 L46,-32 L44,-24 L26,-28Z','#2a2c36');
  line(g,'M-2,-18 L-4,-4 L-9,-2 M-4,-4 L0,-2 M8,-18 L8,-4 L3,-2 M8,-4 L12,-2','#f2b84a',2.2);
  const b='M-18,-40 C-14,-50 8,-50 22,-42 C32,-36 32,-22 20,-18 C8,-14 -10,-18 -16,-26 C-19,-30 -20,-36 -18,-40Z';fillD(g,b,'#f4f4f6');shadeIn(g,b,'M-30,-24 C0,-14 20,-16 40,-26 L40,0 L-30,0Z','#d2d6de');
  fillD(g,'M-4,-44 C8,-48 28,-46 36,-36 C26,-30 8,-30 -2,-34Z','#9aa2b0');fillD(g,'M26,-40 L38,-36 L30,-32Z','#2a2c36',0,1.2);
  fillD(g,'M-14,-63 a10,10 0 1,0 .1,0Z','#f4f4f6');fillD(g,'M-22,-56 L-34,-53 L-22,-50Z','#f2b84a',0,1.2);flat(g,'M-30,-53 a1.6,1.6 0 1,0 .1,0Z','#d23a36');
  fillD(g,'M-15,-58.6 a2.6,2.6 0 1,0 .1,0Z','#f2d24a',0,1);flat(g,'M-15.4,-57.4 a1.2,1.2 0 1,0 .1,0Z','#000');line(g,'M-21,-61 L-11,-58','OL',2)}
 if(k==='goose'){line(g,'M-2,-14 L-4,-2 L-10,0 M-4,-2 L2,0 M10,-14 L10,-2 L4,0 M10,-2 L16,0','#f08a2a',2.6);
  const b='M-14,-30 C-12,-44 14,-46 30,-36 C40,-30 38,-14 24,-12 C8,-10 -8,-14 -12,-22Z';fillD(g,b,'#8a8478');shadeIn(g,b,'M-30,-18 C0,-8 20,-10 44,-20 L44,0 L-30,0Z','#f2efe6');
  fillD(g,'M4,-38 C16,-42 32,-38 38,-28 C28,-26 14,-28 6,-32Z','#6a645a');line(g,'M12,-36 L30,-32','#4a453e',1.4);
  line(g,'M-10,-30 C-16,-44 -14,-56 -16,-64','OL',8.4);line(g,'M-10,-30 C-16,-44 -14,-56 -16,-64','#2a2a30',5.6);flat(g,'M-14,-44 C-12,-46 -10,-44 -11,-40Z','#f2efe6');
  fillD(g,'M-17,-70 a7,7 0 1,0 .1,0Z','#2a2a30');fillD(g,'M-23,-66 L-34,-63 L-23,-60Z','#f08a2a',0,1.4);flat(g,'M-19,-67 a1.6,1.6 0 1,0 .1,0Z','#fff');flat(g,'M-19.4,-66.6 a.9,.9 0 1,0 .1,0Z','#000');line(g,'M-23,-71 L-15,-69','#f2efe6',1.6)}
 if(k==='cat'){line(g,'M24,-16 C38,-16 42,-30 36,-44','OL',6.4);line(g,'M24,-16 C38,-16 42,-30 36,-44','#e08a3a',4);
  fillD(g,'M-6,-4 a4.5,3 0 1,0 .1,0Z M18,-4 a4.5,3 0 1,0 .1,0Z','#e08a3a',0,1.6);
  const b='M-14,-24 C-12,-34 6,-36 20,-32 C30,-28 32,-14 26,-8 C16,-2 -4,-2 -10,-8 C-14,-12 -16,-18 -14,-24Z';fillD(g,b,'#e08a3a');shadeIn(g,b,'M-30,-10 C0,0 20,0 40,-10 L40,4 L-30,4Z','#c06a24');
  line(g,'M0,-32 L2,-24 M8,-33 L9,-25 M16,-31 L16,-24','#b85a1a',2);
  const hd='M-26,-30 C-28,-42 -18,-48 -10,-46 C-2,-44 2,-38 0,-30 C-2,-22 -10,-20 -16,-20 C-22,-20 -26,-24 -26,-30Z';fillD(g,hd,'#e08a3a');
  fillD(g,'M-24,-40 L-26,-52 L-17,-45Z M-8,-45 L-2,-54 L0,-42Z','#e08a3a',0,1.8);flat(g,'M-23,-42 L-24,-48 L-19,-44Z M-6,-44 L-3,-49 L-2,-43Z','#f2a8b0');
  fillD(g,'M-19,-34 a2.6,3 0 1,0 .1,0Z M-9,-34 a2.6,3 0 1,0 .1,0Z','#d8f070',0,1);flat(g,'M-19.6,-34 a.8,2.4 0 1,0 .1,0Z M-9.6,-34 a.8,2.4 0 1,0 .1,0Z','#000');
  fillD(g,'M-15,-28 l2,1.6 l2,-1.6Z','#f2a8b0',0,.8);line(g,'M-24,-27 L-34,-29 M-24,-25 L-34,-24 M-4,-27 L6,-29 M-4,-25 L6,-24','#f4f4f6',.8);line(g,'M-21,-38 L-16,-36 M-7,-36 L-3,-38','OL',1.6)}
 g.restore()}

// ---------- public ----------
function draw(g,key,M,opt={}){const d=key.startsWith('tom')||key==='brutus';if(key==='brutus'){opt=Object.assign({},opt,{pal:BRUT,angry:1})}const f=d?()=>dog(g,M,opt):()=>human(g,key,M,opt);
 f();if(opt.flash>0){const a=g.globalAlpha;g.globalAlpha=a*opt.flash;WHITE=1;f();WHITE=0;g.globalAlpha=a}}
function pose(key,P,x,y,s,flip){const d=key.startsWith('tom')||key==='brutus';return FK(d?DOGV:HUMV,P,x,y,s,flip,d?-21:-88.5,key==='brutus'?1.08:d?[1.35,1.2,1.1][+key[3]]:(HEADS[key]||1))}
return{draw,pose,critter,L,SCALE,HUMV,DOGV,dk}})();
