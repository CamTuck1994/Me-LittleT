from mkskin import *
import numpy as np
from PIL import Image, ImageDraw
CR='skins/criminal-masculine.png';SK='skins/skater-masculine.png'
crim=np.array(Image.open(CR).convert('RGB')).astype(int)
hairmask=(crim[...,0]<70)&(crim[...,1]<40);hairmask[490:,:]=False;hairmask[:,639:]=False
hairmask[150:305,236:408]=False
def head(im,skin,hair=None,style='full'):
    d=ImageDraw.Draw(im);d.rectangle([0,0,639,490],fill=skin)
    a=np.array(im)
    if style=='bala':
        a[0:490,0:639]=(22,22,26);a[195:240,250:395]=skin
    elif hair:
        m=hairmask.copy()
        if style=='buzz': m[:, :]=m&(np.arange(1024)[:,None]<175)
        a[m]=hair
    return Image.fromarray(a.astype('uint8'))
def torso(im,front,sleeve,dark,kind='tee',acc=None):
    d=ImageDraw.Draw(im,'RGBA')
    d.rectangle([0,490,639,1024],fill=sleeve);d.rectangle([160,490,483,1024],fill=front)
    d.rectangle([160,1000,483,1024],fill=dark)
    for x in (160,483): d.line([x,490,x,1024],fill=dark,width=3)
    if kind=='stripes':
        for y in range(490,1000,46): d.rectangle([0,y,639,y+22],fill=acc)
    if kind=='vest':  # open leather vest over tee
        d.polygon([(160,700),(300,700),(322,1000),(160,1000)],fill=acc);d.polygon([(483,700),(344,700),(322,1000),(483,1000)],fill=acc)
        d.rectangle([160,490,483,700],fill=acc)
    if kind=='suit':
        d.polygon([(280,730),(364,730),(322,880)],fill='#f2f2f2');d.polygon([(314,745),(330,745),(334,870),(322,890),(310,870)],fill=acc)
        d.line([280,730,322,900],fill=dark,width=5);d.line([364,730,322,900],fill=dark,width=5)
        for y in (910,950): d.ellipse([316,y,328,y+12],fill=dark)
    if kind=='coat':
        d.line([322,740,322,1000],fill=dark,width=4);d.polygon([(280,730),(322,800),(300,860)],fill=acc);d.polygon([(364,730),(322,800),(344,860)],fill=acc)
        d.rectangle([190,900,270,960],outline=dark,width=4);d.rectangle([374,900,454,960],outline=dark,width=4)
        d.rectangle([380,800,420,808],fill='#4a8ad8')
    if kind=='tee':
        d.ellipse([280,735,364,775],fill=dark)
    return im
def make(name,skin,hair,style,fargs,top,pnt,sh=((40,40,46),(200,200,205)),src=CR):
    im=base(src,skin);im=head(im,skin,hair,style)
    if style!='bala': im=face(im,skin,**fargs)
    im=torso(im,*top);im=pants(im,*pnt);im=shoes(im,SK,*sh);im.save(f'skins/{name}.png')
make('f_gob',(232,186,150),(70,50,30),'full',{'mouth':None},((70,130,70),(60,110,60),(30,50,30),'tee'),((70,80,100),(40,46,60)))
make('f_skel',(236,196,160),(30,30,34),'full',{'mouth':None,'glasses':False},((30,30,34),(30,30,34),(12,12,14),'stripes',(235,235,235)),((28,28,32),(10,10,12)))
make('f_orc',(200,150,110),None,'full',{'stubble':.7,'mouth':None},((60,60,66),(60,60,66),(20,20,24),'vest',(70,46,30)),((50,66,100),(30,40,64)),((30,26,22),(80,70,60)))
make('f_wraith',(190,140,104),None,'bala',{},((26,26,32),(26,26,32),(8,8,10),'tee'),((26,26,32),(8,8,10)),((20,20,24),(60,60,66)))
make('f_troll',(184,128,96),(40,30,24),'buzz',{'stubble':.8,'mouth':None},((140,40,40),(120,34,34),(60,16,16),'tee'),((96,90,64),(60,56,40)))
make('f_doc',(240,204,170),(150,150,156),'full',{'glasses':True,'mouth':None},((240,242,246),(240,242,246),(150,156,168),'coat',(220,224,230)),((70,70,80),(30,30,36)))
make('f_ivan',(236,200,170),(214,190,120),'buzz',{'glasses':True,'mouth':None},((80,84,94),(80,84,94),(30,32,38),'suit',(140,20,30)),((70,74,84),(30,32,38)),((20,20,24),(40,40,44)))
make('f_keeper',(150,100,70),(22,20,24),'full',{'stubble':.45},((220,120,40),(220,120,40),(90,50,20),'tee'),((60,64,74),(30,32,38)))
# Vane: keep criminal face, purple velvet suit
im=Image.open(CR).convert('RGB');a=np.array(im).astype(int)
reg=a[490:,:639];wh=(reg.sum(-1)>700);gr=(reg[...,1]>130)&(reg[...,0]<60)
reg[wh]=(92,40,110);reg[gr]=(200,160,60);reg[:,:160][gr[:,:160]]=(70,28,86);reg[:,483:][gr[:,483:]]=(70,28,86);a[490:,:639]=reg
p=a[764:,611:];p[(p.sum(-1)>650)]=(70,30,86);a[764:,611:]=p
Image.fromarray(a.astype('uint8')).save('skins/f_boss.png')
print('ok')
