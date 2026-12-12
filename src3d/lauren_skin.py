from mkskin import *
import numpy as np
S='skins/skater-feminine.png'
skin=(240,196,160)
im=base(S,skin)
a=np.array(im).astype(int)
# hair recolor dark -> brunette
hair=(a[...,0]<60)&(a[...,1]<30)&(a[...,2]<30)
hair[490:,:]=False; hair[:,639:]=False
a[hair]=(92,58,36)
# teal fringe streak -> blonde highlight
teal=(a[...,1]>150)&(a[...,0]<120)&(a[...,2]>100); teal[490:,:]=False
a[teal]=(226,188,110)
im=Image.fromarray(a.astype('uint8'))
d=ImageDraw.Draw(im,'RGBA')
import random;random.seed(5)
for i in range(26):
    x=random.randint(0,639);d.line([x,0,x+random.randint(-40,40),random.randint(120,300)],fill=(226,190,120,170),width=random.randint(6,12))
# clear face then draw
d.rectangle([250,196,395,300],fill=skin)
im=face(im,skin,brows='#5a3a24',lashes=True,lips=(200,90,90),clear_fringe=False)
d=ImageDraw.Draw(im,'RGBA')
for x in (287,355): d.line([x-12,210,x-18,203],fill='#1a1210',width=4);d.line([x+12,210,x+18,203],fill='#1a1210',width=4)
d.ellipse([262,242,282,254],fill=(230,120,110,70));d.ellipse([362,242,382,254],fill=(230,120,110,70))
# police shirt
navy=(36,52,92);dk=(22,32,60)
d.rectangle([0,490,639,1024],fill=navy);d.rectangle([160,490,483,1024],fill=(44,62,108))
d.polygon([(285,740),(322,800),(359,740)],fill=(250,250,252));d.polygon([(312,755),(332,755),(328,800),(322,808),(316,800)],fill=(20,24,36))
d.line([322,808,322,1000],fill=dk,width=4)
for y in (840,880,920,960): d.ellipse([317,y,327,y+10],fill=(200,206,220))
d.polygon([(214,830),(236,812),(258,830),(254,860),(218,860)],fill=(255,212,90),outline=(140,100,20))   # badge
d.rounded_rectangle([370,820,420,870],radius=6,fill=dk);d.rectangle([392,800,398,822],fill=(20,20,26))  # radio
d.rectangle([160,985,483,1024],fill=(18,18,22));d.rectangle([306,988,338,1020],fill=(200,200,210))   # belt
for x in (0,600): d.rectangle([x,490,x+39,1024],fill=dk)
im=pants(im,(30,36,58),(14,18,30),stitch='#3a4466')
a=np.array(im).astype(int);sh=a[134:524,639:824]
red=(sh[...,0]>180)&(sh[...,1]<90);wh=sh.sum(-1)>700;bg=(sh[...,2]>200)&(sh[...,0]>190)&~wh
sh[red]=(24,24,28);sh[wh]=(40,40,46);sh[bg]=(60,60,70);a[134:524,639:824]=sh
Image.fromarray(a.astype('uint8')).save('skins/lauren.png')
