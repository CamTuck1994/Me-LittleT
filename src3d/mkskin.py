import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import random
def recolor_skin(a, target):
    r,g,b=a[...,0].astype(float),a[...,1].astype(float),a[...,2].astype(float)
    m=(r>200)&(g>100)&(g<190)&(b>70)&(b<160)&(r-b>60)
    lum=(0.3*r+0.59*g+0.11*b)/ (0.3*246+0.59*152+0.11*120)
    t=np.array(target,float)
    for c in range(3):
        a[...,c]=np.where(m,np.clip(t[c]*lum,0,255),a[...,c])
    return a
def base(src,skin):
    a=np.array(Image.open(src).convert('RGB'))
    a=recolor_skin(a,skin);return Image.fromarray(a.astype('uint8'))
def face(im,skin,hair=None,brows='#1a1210',glasses=False,stubble=0,lashes=False,lips=None,clear_fringe=True,mouth='smile'):
    d=ImageDraw.Draw(im,'RGBA')
    if clear_fringe: d.rectangle([236,150,408,305],fill=tuple(skin))
    # eyes
    for x in (287,355):
        d.ellipse([x-9,207,x+9,231],fill='#1a1210');d.ellipse([x-5,211,x,217],fill='#ffffff')
        if lashes: d.line([x-12,206,x-6,210],fill='#1a1210',width=4)
    if stubble:
        sh=Image.new('L',im.size,0);sd=ImageDraw.Draw(sh)
        sd.polygon([(238,215),(252,268),(285,300),(322,306),(359,300),(392,268),(406,215),(392,240),(370,250),(345,246),(322,250),(299,246),(274,250),(252,240)],fill=int(150*stubble))
        sd.ellipse([294,240,350,256],fill=int(150*stubble))
        sh=sh.filter(ImageFilter.GaussianBlur(3))
        col=Image.new('RGB',im.size,(40,28,22));im.paste(col,(0,0),sh)
        d=ImageDraw.Draw(im,'RGBA');random.seed(3)
        for i in range(int(900*stubble)):
            x=random.uniform(245,400);y=random.uniform(242,302)
            if (x-322)**2/80**2+(y-250)**2/58**2<1 and not (300<x<345 and 255<y<272): d.point((x,y),fill=(25,16,12,200))
    # brows
    d.line([270,196,298,192],fill=brows,width=7);d.line([344,192,372,196],fill=brows,width=7)
    # nose + mouth
    d.ellipse([314,236,330,246],fill=(0,0,0,40))
    if mouth=='smile': d.arc([302,250,342,276],20,160,fill='#4a2018',width=5)
    if lips: d.ellipse([306,262,338,274],fill=lips)
    if glasses:
        for x in (287,355):
            d.rounded_rectangle([x-26,198,x+26,238],radius=10,fill=(200,230,255,60),outline='#111111',width=6)
            d.line([x-18,232,x-6,204],fill=(255,255,255,120),width=3)
        d.line([313,214,329,214],fill='#111111',width=6);d.line([236,212,261,214],fill='#111111',width=6);d.line([381,214,408,212],fill='#111111',width=6)
    return im
def torso_hoodie(im,front,sleeve,dark):
    d=ImageDraw.Draw(im,'RGBA')
    d.rectangle([0,490,639,1024],fill=sleeve)
    d.rectangle([160,490,483,1024],fill=front)
    for x in (0,600): d.rectangle([x,990,x+39,1024],fill=dark)
    d.rectangle([160,1000,483,1024],fill=dark)   # waistband
    d.rectangle([0,1000,160,1024],fill=dark);d.rectangle([483,1000,639,1024],fill=dark)
    d.rounded_rectangle([200,905,443,995],radius=14,fill=dark+(0,)[:0] if False else None,outline=dark,width=5)  # pocket
    d.polygon([(206,995),(225,912),(418,912),(437,995)],fill=tuple(int(c*.9) for c in front))
    d.ellipse([280,735,364,775],fill=dark)   # neck hole
    d.line([306,770,300,860],fill='#f2f2f2',width=6);d.line([338,770,344,850],fill='#f2f2f2',width=6)
    d.ellipse([294,852,306,866],fill='#c8ccd4');d.ellipse([338,842,350,856],fill='#c8ccd4')
    # pendant
    d.line([300,768,322,800],fill='#c8d0da',width=3);d.line([344,768,322,800],fill='#c8d0da',width=3)
    d.polygon([(322,796),(332,812),(322,830),(312,812)],fill='#5ff0ff',outline='#e8feff')
    # hood on back (back panel top is near y 760)
    d.ellipse([210,640,434,770],fill=tuple(int(c*.8) for c in front),outline=dark,width=4)
    # seams
    for x in (160,483): d.line([x,490,x,1024],fill=dark,width=3)
    return im
def pants(im,c1,c2,stitch='#d8b070'):
    d=ImageDraw.Draw(im,'RGBA');d.rectangle([611,764,1024,1024],fill=c1)
    for x in range(611,1024,4): d.line([x,764,x,1024],fill=c2+(40,),width=1)
    for x in (700,740,900,940): d.line([x,770,x,1020],fill=stitch,width=2)
    d.rectangle([611,764,1024,790],fill=tuple(int(v*.75) for v in c1))
    return im
def shoes(im,src_skater,main,accent):
    sk=Image.open(src_skater).convert('RGB').crop((639,134,824,524))
    a=np.array(sk).astype(int);red=(a[...,0]>180)&(a[...,1]<90);white=(a.sum(-1)>700)
    a[red]=main;a[white]=accent
    im.paste(Image.fromarray(a.astype('uint8')),(639,134));return im
