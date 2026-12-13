// Flat, clean illustrated streets. One palette per district, getting later in the evening as the story goes on.
const DPAL=[null,
 {sky:['#ffb27a','#ffdca8'],far:'#e8a27c',b:['#c4675d','#d9935e','#8f6a8a','#6f86a6','#b27a5c'],walk:'#cfc5b4',road:'#6f6b78',sun:'#fff1c4',lit:.35,n:'Old Town'},
 {sky:['#ff8f86','#ffc6a0'],far:'#d9827a',b:['#b9545a','#e09a5f','#7f6a96','#5f8a9e','#c48a62'],walk:'#c9bfb0',road:'#66626f',sun:'#ffe6b8',lit:.45},
 {sky:['#9a7ad0','#f2a6a0'],far:'#a07aa8',b:['#8a5a7a','#c0705e','#5f6a9a','#4f7c8a','#a87a5a'],walk:'#b9b0b4',road:'#595766',sun:'#ffd6c0',lit:.55},
 {sky:['#4b4f98','#c98aa8'],far:'#6a5a90',b:['#6a4f74','#a35a58','#4a5a88','#3f6a78','#8a6248'],walk:'#a7a2ae',road:'#4e4d5c',moon:1,lit:.65},
 {sky:['#2f3f78','#7a76b0'],far:'#4a4f80',b:['#5a4a6e','#8a4f54','#3f4f7c','#356070','#74563f'],walk:'#9a97a6',road:'#454654',moon:1,lit:.72},
 {sky:['#2a2a5e','#6a4f96'],far:'#3f3a6e',b:['#4f3f66','#7a3f5a','#363f72','#2f5466','#6a4a3a'],walk:'#8f8b9e',road:'#3f3f4e',moon:1,lit:.78},
 {sky:['#3a1f3a','#a0485a'],far:'#5a2f48',b:['#5a3a44','#7a3a3a','#4a3a52','#3a4a52','#6a4232'],walk:'#8f8486',road:'#3e3a42',moon:1,lit:.7},
 {sky:['#14183a','#3a3a6a'],far:'#262a52',b:['#3a3452','#5a2f42','#2a3458','#26404e','#4a3a30'],walk:'#7f7d8e',road:'#33333f',moon:1,lit:.85}];
function paintBackdrop(){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),R2=rng(G.depth*977+(G.route?G.route.step:0)*31),wh=G.depth===LAST&&B&&B.kind==='boss';
 const OLc='#17171f';const box=(x,y,w,h,f,lw=3)=>{g.fillStyle=f;g.fillRect(x,y,w,h);if(lw){g.lineWidth=lw;g.strokeStyle=OLc;g.strokeRect(x,y,w,h)}};
 const rr=(x,y,w,h,r,f,lw=2.4)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill();if(lw){g.lineWidth=lw;g.strokeStyle=OLc;g.stroke()}};
 const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16);return`rgb(${(n>>16&255)*f|0},${(n>>8&255)*f|0},${(n&255)*f|0})`};
 if(wh){ // the Kingpin's warehouse
  g.fillStyle='#4a3a3c';g.fillRect(0,0,W,380);for(let x=0;x<W;x+=48){g.fillStyle=(x/48)%2?'#54423f':'#4a3a3c';g.fillRect(x,0,48,380)}
  g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;for(let y=30;y<380;y+=34){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  box(-4,0,W+8,26,'#2c2426');for(let x=40;x<W;x+=120)box(x,26,10,354,'#3a2f30',2);
  for(const lx of[200,480,760]){g.strokeStyle=OLc;g.lineWidth=2;g.beginPath();g.moveTo(lx,26);g.lineTo(lx,80);g.stroke();g.beginPath();g.moveTo(lx-26,96);g.lineTo(lx+26,96);g.lineTo(lx+12,80);g.lineTo(lx-12,80);g.closePath();g.fillStyle='#2e3a36';g.fill();g.stroke();
   g.fillStyle='rgba(255,214,140,.16)';g.beginPath();g.moveTo(lx-24,96);g.lineTo(lx+24,96);g.lineTo(lx+170,440);g.lineTo(lx-170,440);g.fill();rr(lx-8,94,16,6,3,'#ffe6a8',1.5)}
  for(let i=0;i<9;i++){const x=R2()*(W-80),y=270+R2()*70,s=52+R2()*46;box(x,y,s,s*.8,`hsl(30,${38+R2()*12}%,${36+R2()*10}%)`,3);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;g.strokeRect(x+6,y+6,s-12,s*.8-12);g.beginPath();g.moveTo(x+6,y+6);g.lineTo(x+s-6,y+s*.8-6);g.stroke()}
  g.fillStyle='#3b3436';g.fillRect(0,372,W,H-372);box(-4,366,W+8,8,'#2a2426',2);for(let i=0;i<14;i++){g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.ellipse(R2()*W,400+R2()*130,40+R2()*60,6+R2()*5,0,0,7);g.fill()}
  return c}
 const p=DPAL[Math.max(1,Math.min(8,G.depth))];
 const sky=g.createLinearGradient(0,0,0,330);sky.addColorStop(0,p.sky[0]);sky.addColorStop(1,p.sky[1]);g.fillStyle=sky;g.fillRect(0,0,W,H);
 if(p.moon){for(let i=0;i<40;i++){g.fillStyle=`rgba(255,255,255,${.3+R2()*.5})`;g.fillRect(R2()*W,R2()*150,2,2)}g.fillStyle='#f4f0dc';g.beginPath();g.arc(820,70,26,0,7);g.fill();g.fillStyle=p.sky[0];g.beginPath();g.arc(810,62,22,0,7);g.fill()}
 else{g.fillStyle=p.sun;g.beginPath();g.arc(760,210,46,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';for(const[x,y,w]of[[120,70,120],[420,110,90],[640,60,140]]){g.beginPath();g.roundRect(x,y,w,18,9);g.fill();g.beginPath();g.roundRect(x+20,y-10,w*.5,18,9);g.fill()}}
 // far skyline silhouette
 g.fillStyle=p.far;for(let x=-10;x<W;){const w=40+R2()*70,h=110+R2()*130;g.fillRect(x,330-h,w,h);if(R2()<.3)g.fillRect(x+w*.4,330-h-26,6,26);x+=w+R2()*8}
 // near buildings
 for(let x=-30;x<W;){const w=150+R2()*110,h=200+R2()*90,top=340-h,bc=p.b[(R2()*p.b.length)|0];
  box(x,top,w,h+4,bc);g.fillStyle=shade(bc,.82);g.fillRect(x+1.5,top+1.5,w*.12,h);box(x-6,top-10,w+12,12,shade(bc,.7),3);
  for(let wy=top+26;wy<262;wy+=48)for(let wx=x+16;wx<x+w-34;wx+=40){const lit=R2()<p.lit;rr(wx,wy,24,30,3,lit?'#ffe39a':shade(bc,.45),2.4);if(!lit){g.fillStyle='rgba(255,255,255,.15)';g.fillRect(wx+3,wy+3,4,22)}g.strokeStyle=OLc;g.lineWidth=1.6;g.beginPath();g.moveTo(wx+12,wy);g.lineTo(wx+12,wy+30);g.stroke()}
  // shopfront
  const sx=x+14,sw=Math.min(150,w-28);if(R2()<.75){const ac=['#d94a4a','#3a8fd8','#3fa86a','#e0a030','#8a5ad0'][(R2()*5)|0];
   box(sx,272,sw,68,shade(bc,.6),3);rr(sx+8,284,sw*.55,48,2,'#2a3550',2.4);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(sx+12,288,8,40);box(sx+sw*.68,288,sw*.22,52,'#3a2a22',2.4);
   g.save();g.beginPath();g.rect(sx-6,262,sw+12,16);g.clip();for(let i=0;i<sw+12;i+=18){g.fillStyle=(i/18)%2?'#f4f0e8':ac;g.fillRect(sx-6+i,262,18,16)}g.restore();g.lineWidth=3;g.strokeStyle=OLc;g.strokeRect(sx-6,262,sw+12,16);
   const txt=pick(['PIZZA','24/7','LAUNDRY','KEBAB','ARCADE','NOODLES','CAFE','BARBER','CHIPPY']);rr(sx+sw/2-46,236,92,24,4,'#1e1e28',2.4);g.font='700 15px Oswald,Arial,sans-serif';g.textAlign='center';g.fillStyle=ac==='#3a8fd8'?'#9fd8ff':'#ffe39a';g.fillText(txt,sx+sw/2,254)}
  x+=w+R2()*16}
 // pavement, kerb and road
 box(-4,336,W+8,38,p.walk);g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=2;for(let x=0;x<W;x+=64){g.beginPath();g.moveTo(x,338);g.lineTo(x-10,372);g.stroke()}
 box(-4,370,W+8,8,shade(p.walk.replace(/^#/,'#'),.75),3);
 const rd=g.createLinearGradient(0,378,0,H);rd.addColorStop(0,p.road);rd.addColorStop(1,shade(p.road,.72));g.fillStyle=rd;g.fillRect(0,378,W,H-378);
 for(let x=30;x<W;x+=150)rr(x,520,80,8,3,'#e8c84e',0);
 for(let i=0;i<5;i++){g.fillStyle='rgba(255,255,255,.07)';g.beginPath();g.ellipse(R2()*W,410+R2()*110,50+R2()*60,7+R2()*5,0,0,7);g.fill()}
 // street props: lamp (matches the glow drawn each frame), hydrant, bin
 const lx=500;box(lx-4,150,8,190,'#2a2c36',2.4);box(lx-4,150,62,7,'#2a2c36',2.4);g.beginPath();g.moveTo(lx+34,157);g.lineTo(lx+72,157);g.lineTo(lx+64,170);g.lineTo(lx+42,170);g.closePath();g.fillStyle='#2a2c36';g.fill();g.lineWidth=2.4;g.strokeStyle=OLc;g.stroke();rr(lx+44,168,18,5,2,'#ffe6a8',1.5);
 const hx=110+R2()*180;rr(hx,346,16,24,4,'#d23a36');rr(hx-4,352,24,6,3,'#b02a28',2);rr(hx+2,340,12,8,4,'#d23a36',2);
 const bx=640+R2()*200;rr(bx,334,30,38,3,'#3f6a5a');rr(bx-3,330,36,7,3,'#355a4c',2.4);
 return c}
