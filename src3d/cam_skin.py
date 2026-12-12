from mkskin import *
S='skins/criminal-masculine.png';SK='skins/skater-feminine.png'
skin=(194,136,94)
for name,stub,gl in (('cam2',.62,True),('cam1',.25,True),('cam0',0,True)):
    im=base(S,skin);im=face(im,skin,glasses=gl,stubble=stub)
    im=torso_hoodie(im,(112,117,128),(98,103,114),(62,66,76))
    im=pants(im,(84,124,182),(40,60,100))
    im=shoes(im,SK,(242,242,246),(214,70,70))
    im.save(f'skins/{name}.png')
