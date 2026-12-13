// Flat, clean illustrated environments: every district of Port Ellis has its own place and palette.
const DNAME=['','Old Town','The Docks','Riverside Park','Market Square','The Underground','Neon Strip','The Scrapyard','Uptown'];
const DPAL=[null,
 {sky:['#ffb27a','#ffdca8'],far:'#e8a27c',b:['#c4675d','#d9935e','#8f6a8a','#6f86a6','#b27a5c'],walk:'#cfc5b4',road:'#6f6b78',sun:'#fff1c4',lit:.35},
 {sky:['#ff9f80','#ffd2a8'],far:'#d98a7a',b:['#c4675d','#3a8fd8','#e0a030','#3fa86a','#8a5ad0'],walk:'#b9b2a6',road:'#7a746c',sun:'#ffe6b8',lit:.4},
 {sky:['#8fc8ff','#ffe0b8'],far:'#7fae8a',b:['#4f9a5a','#3f8a4f','#6ab060'],walk:'#d8c49a',road:'#cdb68a',sun:'#fff6d0',lit:.4},
 {sky:['#7a8ad8','#f6b0a0'],far:'#8a7aa8',b:['#a0605a','#c0805e','#6f7aa8','#5f8a8a','#b08a5c'],walk:'#b9b0b4',road:'#8a8290',moon:0,sun:'#ffe0c8',lit:.55},
 {indoor:1,b:[],walk:'#9a98a4',road:'#7c7a88',lit:.8},
 {sky:['#1e1d4a','#5a3f86'],far:'#2c2a5a',b:['#3a2f5a','#2a3458','#4a2a4a','#26404e'],walk:'#6f6b80',road:'#2e2d3c',moon:1,lit:.85},
 {sky:['#4a2438','#d0645a'],far:'#6a3444',b:['#5a4a44','#6a4a3a'],walk:'#8a7466',road:'#6a5648',moon:0,sun:'#ffb08a',lit:.4},
 {sky:['#14183a','#3a3a72'],far:'#262a52',b:['#2f4a6e','#3a5a7e','#2a3a5a','#46607e'],walk:'#8f90a0',road:'#3a3b48',moon:1,lit:.9}];
function paintBackdrop(){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),R2=rng(G.depth*977+(G.route?G.route.step:0)*31),wh=G.depth===LAST&&B&&B.kind==='boss';
 const OLc='#17171f';const box=(x,y,w,h,f,lw=3)=>{g.fillStyle=f;g.fillRect(x,y,w,h);if(lw){g.lineWidth=lw;g.strokeStyle=OLc;g.strokeRect(x,y,w,h)}};
 const rr=(x,y,w,h,r,f,lw=2.4)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill();if(lw){g.lineWidth=lw;g.strokeStyle=OLc;g.stroke()}};
 const poly=(pts,f,lw=2.6)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=f;g.fill();if(lw){g.lineWidth=lw;g.strokeStyle=OLc;g.stroke()}};
 const circ=(x,y,r,f,lw=2.4)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=f;g.fill();if(lw){g.lineWidth=lw;g.strokeStyle=OLc;g.stroke()}};
 const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16);return`rgb(${(n>>16&255)*f|0},${(n>>8&255)*f|0},${(n&255)*f|0})`};
 const txt=(s,x,y,sz,col,glow)=>{g.font=`700 ${sz}px Oswald,Arial,sans-serif`;g.textAlign='center';if(glow){g.save();g.shadowColor=col;g.shadowBlur=14;g.fillStyle=col;g.fillText(s,x,y);g.restore()}g.fillStyle=col;g.fillText(s,x,y)};
 const lamp=(lx)=>{box(lx-4,150,8,190,'#2a2c36',2.4);box(lx-4,150,62,7,'#2a2c36',2.4);poly([[lx+34,157],[lx+72,157],[lx+64,170],[lx+42,170]],'#2a2c36');rr(lx+44,168,18,5,2,'#ffe6a8',1.5);c.lamp=1};
 const skyFill=p=>{const sk=g.createLinearGradient(0,0,0,330);sk.addColorStop(0,p.sky[0]);sk.addColorStop(1,p.sky[1]);g.fillStyle=sk;g.fillRect(0,0,W,H);
  if(p.moon){for(let i=0;i<40;i++){g.fillStyle=`rgba(255,255,255,${.3+R2()*.5})`;g.fillRect(R2()*W,R2()*150,2,2)}g.fillStyle='#f4f0dc';g.beginPath();g.arc(820,70,26,0,7);g.fill();g.fillStyle=p.sky[0];g.beginPath();g.arc(810,62,22,0,7);g.fill()}
  else{g.fillStyle=p.sun;g.beginPath();g.arc(760,200,46,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';for(const[x,y,w]of[[120,70,120],[420,110,90],[640,60,140]]){g.beginPath();g.roundRect(x,y,w,18,9);g.fill();g.beginPath();g.roundRect(x+20,y-10,w*.5,18,9);g.fill()}}};
 const skyline=p=>{g.fillStyle=p.far;for(let x=-10;x<W;){const w=40+R2()*70,h=110+R2()*130;g.fillRect(x,330-h,w,h);if(R2()<.3)g.fillRect(x+w*.4,330-h-26,6,26);x+=w+R2()*8}};
 const windows=(x,top,w,bc,lit,bottom=262,gap=40)=>{for(let wy=top+26;wy<bottom;wy+=48)for(let wx=x+16;wx<x+w-34;wx+=gap){const L=R2()<lit;rr(wx,wy,24,30,3,L?'#ffe39a':shade(bc,.45),2.4);if(!L){g.fillStyle='rgba(255,255,255,.15)';g.fillRect(wx+3,wy+3,4,22)}g.strokeStyle=OLc;g.lineWidth=1.6;g.beginPath();g.moveTo(wx+12,wy);g.lineTo(wx+12,wy+30);g.stroke()}};
 const street=(p,shops=true,signs)=>{for(let x=-30;x<W;){const w=150+R2()*110,h=200+R2()*90,top=340-h,bc=p.b[(R2()*p.b.length)|0];
   box(x,top,w,h+4,bc);g.fillStyle=shade(bc,.82);g.fillRect(x+1.5,top+1.5,w*.12,h);box(x-6,top-10,w+12,12,shade(bc,.7),3);windows(x,top,w,bc,p.lit);
   const sx=x+14,sw=Math.min(150,w-28);if(shops&&R2()<.75){const ac=['#d94a4a','#3a8fd8','#3fa86a','#e0a030','#8a5ad0'][(R2()*5)|0];
    box(sx,272,sw,68,shade(bc,.6),3);rr(sx+8,284,sw*.55,48,2,'#2a3550',2.4);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(sx+12,288,8,40);box(sx+sw*.68,288,sw*.22,52,'#3a2a22',2.4);
    g.save();g.beginPath();g.rect(sx-6,262,sw+12,16);g.clip();for(let i=0;i<sw+12;i+=18){g.fillStyle=(i/18)%2?'#f4f0e8':ac;g.fillRect(sx-6+i,262,18,16)}g.restore();g.lineWidth=3;g.strokeStyle=OLc;g.strokeRect(sx-6,262,sw+12,16);
    const t=pick(signs||['PIZZA','24/7','LAUNDRY','KEBAB','ARCADE','NOODLES','CAFE','BARBER','CHIPPY']);rr(sx+sw/2-46,236,92,24,4,'#1e1e28',2.4);txt(t,sx+sw/2,254,15,ac==='#3a8fd8'?'#9fd8ff':'#ffe39a')}
   x+=w+R2()*16}};
 const pavement=(p)=>{box(-4,336,W+8,38,p.walk);g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=2;for(let x=0;x<W;x+=64){g.beginPath();g.moveTo(x,338);g.lineTo(x-10,372);g.stroke()}box(-4,370,W+8,8,shade(p.walk,.75),3)};
 const road=(p,lines=true)=>{const rd=g.createLinearGradient(0,378,0,H);rd.addColorStop(0,p.road);rd.addColorStop(1,shade(p.road,.72));g.fillStyle=rd;g.fillRect(0,378,W,H-378);
  if(lines)for(let x=30;x<W;x+=150)rr(x,520,80,8,3,'#e8c84e',0);for(let i=0;i<5;i++){g.fillStyle='rgba(255,255,255,.07)';g.beginPath();g.ellipse(R2()*W,410+R2()*110,50+R2()*60,7+R2()*5,0,0,7);g.fill()}};
 const tree=(x,base,s,col)=>{box(x-6*s,base-60*s,12*s,60*s,'#7a5232',2.4);for(const[dx,dy,r]of[[0,-96,40],[-30,-76,30],[30,-74,32],[-12,-120,28],[16,-118,26]])circ(x+dx*s,base+dy*s,r*s,col,2.6);g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.arc(x-10*s,base-112*s,14*s,0,7);g.fill()};
 if(wh){ // the Kingpin's warehouse
  g.fillStyle='#4a3a3c';g.fillRect(0,0,W,380);for(let x=0;x<W;x+=48){g.fillStyle=(x/48)%2?'#54423f':'#4a3a3c';g.fillRect(x,0,48,380)}
  g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;for(let y=30;y<380;y+=34){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  box(-4,0,W+8,26,'#2c2426');for(let x=40;x<W;x+=120)box(x,26,10,354,'#3a2f30',2);
  for(const lx of[200,480,760]){g.strokeStyle=OLc;g.lineWidth=2;g.beginPath();g.moveTo(lx,26);g.lineTo(lx,80);g.stroke();poly([[lx-26,96],[lx+26,96],[lx+12,80],[lx-12,80]],'#2e3a36',2);
   g.fillStyle='rgba(255,214,140,.16)';g.beginPath();g.moveTo(lx-24,96);g.lineTo(lx+24,96);g.lineTo(lx+170,440);g.lineTo(lx-170,440);g.fill();rr(lx-8,94,16,6,3,'#ffe6a8',1.5)}
  for(let i=0;i<9;i++){const x=R2()*(W-80),y=270+R2()*70,s=52+R2()*46;box(x,y,s,s*.8,`hsl(30,${38+R2()*12}%,${36+R2()*10}%)`,3);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;g.strokeRect(x+6,y+6,s-12,s*.8-12);g.beginPath();g.moveTo(x+6,y+6);g.lineTo(x+s-6,y+s*.8-6);g.stroke()}
  g.fillStyle='#3b3436';g.fillRect(0,372,W,H-372);box(-4,366,W+8,8,'#2a2426',2);for(let i=0;i<14;i++){g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.ellipse(R2()*W,400+R2()*130,40+R2()*60,6+R2()*5,0,0,7);g.fill()}
  c.indoor=1;return c}
 const d=Math.max(1,Math.min(8,G.depth)),p=DPAL[d];
 if(d===1){skyFill(p);skyline(p);street(p);pavement(p);road(p);lamp(500);
  const hx=110+R2()*180;rr(hx,346,16,24,4,'#d23a36');rr(hx-4,352,24,6,3,'#b02a28',2);rr(hx+2,340,12,8,4,'#d23a36',2);const bx=640+R2()*200;rr(bx,334,30,38,3,'#3f6a5a');rr(bx-3,330,36,7,3,'#355a4c',2.4)}
 if(d===2){skyFill(p);g.fillStyle=p.far;g.fillRect(0,236,W,20);
  const sea=g.createLinearGradient(0,250,0,340);sea.addColorStop(0,'#4f8fb8');sea.addColorStop(1,'#2f6a96');g.fillStyle=sea;g.fillRect(0,250,W,90);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;for(let i=0;i<26;i++){const x=R2()*W,y=262+R2()*70;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+8,y-4,x+16,y);g.stroke()}
  // a boat on the water and two dock cranes
  poly([[560,248],[700,248],[684,268],[574,268]],'#d94a4a');box(600,228,50,20,'#f2efe6',2.4);rr(608,232,10,8,2,'#2a3550',1.6);rr(626,232,10,8,2,'#2a3550',1.6);
  for(const cx0 of[150,800]){box(cx0-6,60,12,190,'#e0a030',2.6);box(cx0-60,60,150,12,'#e0a030',2.6);g.strokeStyle=OLc;g.lineWidth=2;for(let x=cx0-56;x<cx0+86;x+=14){g.beginPath();g.moveTo(x,62);g.lineTo(x+7,70);g.stroke()}g.beginPath();g.moveTo(cx0+70,72);g.lineTo(cx0+70,150);g.stroke();rr(cx0+60,150,20,10,2,'#555c6a',2)}
  // containers
  const cc=p.b;for(const[x,y,w,col]of[[-10,262,170,cc[0]],[150,282,150,cc[1]],[-10,302,140,cc[2]],[700,272,170,cc[3]],[840,300,140,cc[4]],[730,312,120,cc[1]]]){box(x,y,w,40,col,3);g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=2;for(let i=x+10;i<x+w-4;i+=10){g.beginPath();g.moveTo(i,y+4);g.lineTo(i,y+36);g.stroke()}}
  // quay
  box(-4,336,W+8,40,'#8a8278');g.fillStyle='rgba(0,0,0,.14)';for(let x=0;x<W;x+=48)g.fillRect(x,338,2,36);box(-4,372,W+8,8,'#e8c84e',3);
  const qd=g.createLinearGradient(0,380,0,H);qd.addColorStop(0,'#8a8278');qd.addColorStop(1,'#6a635b');g.fillStyle=qd;g.fillRect(0,380,W,H-380);g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=2;for(let y=410;y<H;y+=36){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  for(const bx of[90,460,880]){rr(bx-10,342,20,26,6,'#2a2c36',2.4);rr(bx-14,340,28,8,4,'#3a3c48',2)}g.strokeStyle='#c9a46a';g.lineWidth=3;g.beginPath();g.moveTo(100,354);g.quadraticCurveTo(280,376,450,354);g.stroke()}
 if(d===3){skyFill(p);g.fillStyle=p.far;for(let x=-20;x<W;x+=46){g.beginPath();g.arc(x,300-R2()*20,40+R2()*20,0,7);g.fill()}g.fillRect(0,296,W,44);
  for(const[x,s]of[[90,1.15],[300,.95],[700,1.2],[900,1]])tree(x,342,s,p.b[(R2()*3)|0]);
  // pond with ducks
  g.fillStyle='#6fb0d8';g.beginPath();g.ellipse(520,330,120,14,0,0,7);g.fill();g.strokeStyle=OLc;g.lineWidth=2.4;g.stroke();for(const dx of[480,560]){circ(dx,322,6,'#f2efe6',2);circ(dx+6,316,4,'#3f8a4f',1.6);poly([[dx+9,316],[dx+14,317],[dx+9,319]],'#e0a030',1)}
  // railings and grass verge
  box(-4,336,W+8,40,'#7fbf5a');g.strokeStyle=OLc;g.lineWidth=2.4;g.beginPath();g.moveTo(0,312);g.lineTo(W,312);g.moveTo(0,330);g.lineTo(W,330);g.stroke();for(let x=8;x<W;x+=18){g.beginPath();g.moveTo(x,306);g.lineTo(x,340);g.stroke()}
  const pth=g.createLinearGradient(0,376,0,H);pth.addColorStop(0,p.road);pth.addColorStop(1,shade(p.road,.8));g.fillStyle=pth;g.fillRect(0,376,W,H-376);box(-4,372,W+8,6,'#5f9a44',2.4);
  g.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<60;i++){g.beginPath();g.arc(R2()*W,390+R2()*150,2+R2()*3,0,7);g.fill()}
  rr(130,340,90,10,3,'#8a5a34',2.4);box(140,350,6,20,'#2a2c36',2);box(204,350,6,20,'#2a2c36',2);lamp(500)}
 if(d===4){skyFill(p);skyline(p);street(p,false);
  // bunting
  for(const[y0,y1]of[[40,90],[70,120]]){g.strokeStyle=OLc;g.lineWidth=1.6;g.beginPath();g.moveTo(0,y0);g.quadraticCurveTo(W/2,y1,W,y0);g.stroke();for(let i=0;i<24;i++){const t=i/24,x=t*W,y=(1-t)*(1-t)*y0+2*(1-t)*t*y1+t*t*y0;poly([[x,y],[x+20,y+1],[x+10,y+18]],['#d94a4a','#f2c94c','#3a8fd8','#3fa86a'][i%4],1.4)}}
  // market stalls
  for(let x=10;x<W;x+=190){const ac=['#d94a4a','#3fa86a','#3a8fd8','#e0a030','#8a5ad0'][((x/190)|0)%5];box(x,300,160,44,'#a87a4a',2.6);box(x+6,246,6,60,'#6a4a2a',2);box(x+148,246,6,60,'#6a4a2a',2);
   g.save();g.beginPath();g.rect(x-8,232,176,22);g.clip();for(let i=0;i<180;i+=22){g.fillStyle=(i/22)%2?'#f4f0e8':ac;g.fillRect(x-8+i,232,22,22)}g.restore();g.lineWidth=2.6;g.strokeStyle=OLc;g.strokeRect(x-8,232,176,22);for(let i=0;i<8;i++){g.beginPath();g.arc(x+3+i*22,254,11,0,Math.PI);g.fillStyle=i%2?'#f4f0e8':ac;g.fill();g.stroke()}
   const fr=[['#e8443a','#ffb020','#7cc04a'],['#ffd23a','#e86a2a','#9a4ac0']][((x/190)|0)%2];for(let i=0;i<9;i++)circ(x+18+i*16,302-(i%2)*4,7,fr[i%3],1.6)}
  box(-4,344,W+8,32,p.walk);box(-4,372,W+8,6,shade(p.walk,.75),2.4);g.fillStyle=p.road;g.fillRect(0,378,W,H-378);g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=1.6;
  for(let y=386,r=0;y<H;y+=18,r++)for(let x=(r%2)*14;x<W;x+=28){g.beginPath();g.roundRect(x+2,y+2,24,14,5);g.stroke()}}
 if(d===5){ // underground platform
  g.fillStyle='#e9e3d4';g.fillRect(0,0,W,380);g.strokeStyle='#cfc6b2';g.lineWidth=1.4;for(let y=0;y<380;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}for(let y=0,r=0;y<380;y+=16,r++)for(let x=(r%2)*16;x<W;x+=32){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+16);g.stroke()}
  box(-4,0,W+8,34,'#2a2c36',3);for(let x=40;x<W;x+=160)rr(x,34,90,8,3,'#fff6d8',2);box(-4,150,W+8,18,'#2e7a5a',2.6);
  // train in the tunnel behind the platform
  box(-4,186,W+8,150,'#3a3c48',3);rr(30,196,900,132,18,'#d94a4a',3);box(30,236,900,10,'#f2efe6',0);for(let x=60;x<900;x+=130){rr(x,206,90,46,6,'#2a3550',2.4);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x+6,210,10,38)}for(let x=180;x<900;x+=260)box(x,262,50,66,'#b83a3a',2.4);
  // station sign (original design) and posters
  rr(360,70,240,44,8,'#1d5d63',3);rr(370,78,220,28,5,'#f2c94c',2);txt('PORT ELLIS LINE',480,99,20,'#17171f');
  rr(80,62,110,72,4,'#3a8fd8',2.6);txt('SALE',135,108,26,'#fff');rr(760,62,110,72,4,'#f2c94c',2.6);txt('GIG',815,108,26,'#17171f');
  box(-4,336,W+8,46,'#8f8c98');box(-4,340,W+8,10,'#f2c94c',2.4);g.fillStyle=p.road;g.fillRect(0,382,W,H-382);g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=2;for(let x=0;x<W;x+=60){g.beginPath();g.moveTo(x,382);g.lineTo(x-30,H);g.stroke()}
  for(const bx of[220,700]){rr(bx,344,80,10,3,'#6a4a2a',2.4);box(bx+6,354,6,16,'#2a2c36',2);box(bx+68,354,6,16,'#2a2c36',2)}c.indoor=1}
 if(d===6){skyFill(p);skyline(p);
  for(let x=-30;x<W;){const w=150+R2()*110,h=220+R2()*80,top=340-h,bc=p.b[(R2()*p.b.length)|0];box(x,top,w,h+4,bc);box(x-6,top-10,w+12,12,shade(bc,.7),3);windows(x,top,w,bc,.5,200);
   const col=pick(['#ff4d9a','#4dd0ff','#7dffb0','#ffd34d','#c77dff']),s=pick(['ARCADE','KARAOKE','NOODLES','24/7','DISCO','RAMEN','PIZZA','CASINO']);rr(x+w/2-62,216,124,36,6,'#0e0e18',2.6);txt(s,x+w/2,244,22,col,1);
   box(x+14,272,w-28,68,'#14141e',3);rr(x+22,282,w-80,50,2,'#20204a',2.4);g.save();g.shadowColor=col;g.shadowBlur=12;g.strokeStyle=col;g.lineWidth=3;g.strokeRect(x+22,282,w-80,50);g.restore();x+=w+R2()*16}
  pavement(p);road(p);for(let i=0;i<50;i++){const x=R2()*W,col=pick(['255,77,154','77,208,255','125,255,176','255,211,77']);const rg=g.createLinearGradient(0,380,0,380+50+R2()*80);rg.addColorStop(0,`rgba(${col},.3)`);rg.addColorStop(1,`rgba(${col},0)`);g.fillStyle=rg;g.fillRect(x,380,3+R2()*5,130)}}
 if(d===7){skyFill(p);g.fillStyle=p.far;g.fillRect(60,150,180,190);g.fillRect(260,190,120,150);for(const[x,h]of[[100,120],[170,150],[300,110]]){g.fillRect(x,150-h+40,18,h);g.fillStyle='rgba(120,100,110,.45)';for(let i=0;i<4;i++){g.beginPath();g.arc(x+9+i*14,150-h+30-i*16,12+i*5,0,7);g.fill()}g.fillStyle=p.far}
  // chain-link fence
  g.strokeStyle='rgba(30,30,40,.45)';g.lineWidth=1.4;for(let x=-200;x<W;x+=14){g.beginPath();g.moveTo(x,200);g.lineTo(x+140,340);g.moveTo(x+140,200);g.lineTo(x,340);g.stroke()}box(-4,196,W+8,6,'#5a5a66',2.4);for(let x=40;x<W;x+=160)box(x,196,8,144,'#5a5a66',2.4);
  // junk piles: wrecked cars and tyres
  for(const[x,y,col]of[[30,286,'#3a8fd8'],[120,300,'#d94a4a'],[640,284,'#e0a030'],[760,298,'#3fa86a'],[690,262,'#8a5ad0']]){poly([[x,y+40],[x+8,y+14],[x+40,y],[x+100,y],[x+124,y+14],[x+130,y+40]],shade(col,.9));rr(x+44,y+6,40,14,3,'#2a3550',2);circ(x+28,y+40,10,'#2a2a30',2.4);circ(x+104,y+40,10,'#2a2a30',2.4)}
  for(const[x,y]of[[420,316],[450,316],[435,296],[880,318]]){circ(x,y,12,'#2a2a30',2.6);circ(x,y,5,'#55555f',1.6)}
  // magnet crane
  box(520,60,12,280,'#c0453a',2.6);box(470,60,190,12,'#c0453a',2.6);g.strokeStyle=OLc;g.lineWidth=2;g.beginPath();g.moveTo(640,72);g.lineTo(640,170);g.stroke();rr(612,170,56,18,6,'#3a3c48',2.6);
  box(-4,336,W+8,40,'#9a8676');const gd=g.createLinearGradient(0,376,0,H);gd.addColorStop(0,p.road);gd.addColorStop(1,shade(p.road,.75));g.fillStyle=gd;g.fillRect(0,376,W,H-376);box(-4,372,W+8,6,'#5a4a40',2.4);
  g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=6;g.setLineDash([10,8]);for(const y of[430,480]){g.beginPath();g.moveTo(0,y);g.lineTo(W,y+10);g.stroke()}g.setLineDash([]);for(let i=0;i<5;i++){g.fillStyle='rgba(120,150,190,.25)';g.beginPath();g.ellipse(R2()*W,420+R2()*100,40+R2()*40,6,0,0,7);g.fill()}}
 if(d===8){skyFill(p);skyline(p);
  for(let x=-20;x<W;){const w=120+R2()*80,h=260+R2()*80,top=340-h,bc=p.b[(R2()*p.b.length)|0];box(x,top,w,h+4,bc);g.fillStyle='rgba(255,255,255,.08)';g.beginPath();g.moveTo(x+w*.2,top);g.lineTo(x+w*.5,top);g.lineTo(x+w*.1,340);g.lineTo(x,340);g.lineTo(x,top+40);g.fill();
   for(let wy=top+16;wy<320;wy+=22)for(let wx=x+10;wx<x+w-14;wx+=20){g.fillStyle=R2()<.55?'#ffe9a8':'rgba(20,30,60,.55)';g.fillRect(wx,wy,12,14)}g.lineWidth=3;g.strokeStyle=OLc;g.strokeRect(x,top,w,h+4);if(R2()<.5){box(x+w/2-3,top-40,6,40,'#8a8aa0',2);g.fillStyle='#ff4040';g.beginPath();g.arc(x+w/2,top-42,4,0,7);g.fill()}x+=w+6+R2()*20}
  pavement(p);road(p);for(const px of[140,820]){rr(px-26,330,52,40,4,'#5a5a66');tree(px,334,.45,'#3f8a4f')}lamp(500)}
 return c}
