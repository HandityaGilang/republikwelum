# Additional options, all in Warga A's rest space.
for ob in list(scene.objects):
 bpy.data.objects.remove(ob,do_unlink=True)
stem='Starter'
hijab=True
def cap(bottom):
 rings=[]
 for z,w,d,rise in [(bottom,83,72,375-bottom),(353,88,77,35),(386,83,74,13),(408,65,58,5),(421,32,32,0)]:
  ring=[]
  for i in range(16):
   a=i*pi/8
   ring.append((w*sp(cos(a),.8),6+d*sp(sin(a),.8),z+max(0,-sin(a))**2*rise))
  rings.append(ring)
 stack(rings,hair,False)
cap(326)
for i in range(-3,4):
 oval('392926',i*18,-56+.23*i*i*10,386-abs(i)*4,18,21,20,7,4,1,False)
part('03_Cepak',0,0,355)
cap(279)
for s in [-1,1]:
 loft(hair,[(268,s*76,0,21,37),(295,s*81,0,22,51),(350,s*78,0,22,52),(395,s*58,0,20,37)],9,.82,False)
 stroke('3c2924',[(s*73,-36,388,16),(s*78,-48,346,16),(s*76,-47,306,14),(s*67,-48,273,5)],n=6,soft=False)
for j in range(-2,3):
 stroke('392726',[(j*21,-69+abs(j)*4,367-abs(j)*2,11,6),(j*20,-65+abs(j)*3,389,16,14),(j*13,-42,409,15,12)],n=6,soft=False)
part('03_Bob',0,0,345)
cap(315)
oval(hair,0,47,425,47,44,38,10,6,.85,False)
loft('d98d39',[(400,0,48,40,41),(408,0,48,43,42)],12)
for s in [-1,1]:
 stroke('3a2724',[(s*66,-39,339,3),(s*71,-39,364,10),(s*50,-56,388,17),(s*10,-61,403,13)],n=6,soft=False)
part('03_Cepol',0,0,350)
for idx in range(2):
 for s in [-1,1]:
  ring=[]
  for j in range(17):
   a=j*pi/8
   ring.append((s*31+23*sp(cos(a),.58 if idx else 1),-73,330+(16 if idx else 21)*sp(sin(a),.58 if idx else 1)))
  stroke('3a302e',ring,2.5,5)
  stroke('3a302e',[(s*53,-73,334),(s*65,-64,334),(s*82,-27,333),(s*82,1,332)],2,5)
 stroke('3a302e',[(-9,-73,333),(0,-74,335),(9,-73,333)],2.2,5)
 part('02_Kotak' if idx else '02_Bulat',0,-73,330)
for s in [-1,1]:
 oval('ffba45',s*81,-13,303,6,6,8)
part('02_Anting',0,0,305)
for s in [-1,1]:
 oval('ffc573',s*87,-7,325,20,27,29,9,5,.73)
 oval('354047',s*100,-7,325,11,22,22,8,4,.72)
 oval('fcda8c',s*109,-7,325,4,11,11,8,4)
stroke('384349',[(103*cos(i*pi/14),-6,328+100*sin(i*pi/14)) for i in range(15)],8,6)
part('02_Headphone',0,0,330)
for mode in ('Varsity','Garis'):
 tailor(mode)
for s,side in [(-1,'R'),(1,'L')]:
 x=s*36
 loft(skin,[(41,x,0,18,18),(73,x,0,19,19),(94,s*33,0,21,21),(112,s*32,0,24,24)],10)
 loft('476980',[(86,s*33,0,31,32),(94,s*33,0,32,33),(117,s*31,0,32,33),(150,s*30,0,31,35)],10,.8)
 loft(cream,[(40,x,0,21,22),(62,x,0,21,21)],9)
 part('08_Pendek.'+side,x,0,135)
 loft('767142',[(39,x,0,23,24),(54,x,0,25,26),(74,x,0,33,33),(87,s*34,0,32,34),(103,s*33,0,32,34),(148,s*30,0,32,35)],10,.75)
 loft('615d37',[(88,s*64,0,7,17),(116,s*62,0,8,18)],8,.5)
 loft('8b8855',[(108,s*65,0,8,19),(118,s*63,0,8,19)],8,.5)
 part('08_Kargo.'+side,x,0,135)
 for name,c in [('Bot','925231'),('Slip','34334a')]:
  loft('46312b' if name=='Bot' else cream,[(1,x,-9,30,45),(5,x,-9,33,48),(12,x,-9,33,48)],12,.65)
  loft(c,[(12,x,-9,32,47),(22,x,-9,31,46),(29,x,-6,30,41),(39,x,0,26,29),(49,x,0,25,28)],12,.76)
  if name=='Bot':
   loft('673720',[(31,x,0,27,31),(48,x,0,28,31)],10,.74)
   for j in range(3):
    stroke('e9b863',[(x-12,-34+j*2,30+5*j),(x,-38+j*3,31+5*j),(x+12,-34+j*2,30+5*j)],2,4)
  else:
   stroke(cream,[(x-25,-29,25),(x-16,-39,30),(x,-41,32),(x+16,-39,30),(x+25,-29,25)],2,5)
  part('09_'+name+'.'+side,x,0,39)

for module in ['options.py','features.py','collection.py']:
 exec((base/'blender'/module).read_text(encoding='utf-8-sig'))
