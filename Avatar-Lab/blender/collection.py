# Everyday cuts
cap(322)
for j in range(4):
 stroke('392726' if j%2 else hair,[(-67,-41,359+j*4,3),(-42,-59,370+j*6,11),(-5,-70,382+j*5,13),(34,-57,399+j*3,14),(53,-16,405,6)],n=8,soft=False)
stroke(hair,[(41,-54,391,13),(66,-43,371,15),(73,-30,345,4)],n=7,soft=False)
part('03_Samping')
cap(343)
oval(hair,0,-12,382,87,70,38,14,6,.78,False)
for i in range(-3,4):
 stroke('392726' if i%2==0 else hair,[(i*19,-62+i*i*1.7,361+abs(i)*2,10,6),(i*20,-63+i*i*2,380,16,16),(i*17,-38,401,17,13)],n=7,soft=False)
part('03_Crop')
def lock3(start,mid,end,size):
 stroke('392726',[(*start,size*.65,size*.45),(*mid,size,size*.52),(*end,1,1)],n=6,soft=False)
cap(312)
for s in [-1,1]:
 for i in range(3):
  lock3((s*46,0,396-i*15),(s*77,-10,400-i*23),(s*(116-i*4),-8,425-i*36),21)
for j in range(-2,3):
 lock3((j*16,-35,404),(j*21,-64,383-abs(j)*2),(j*26-13,-72+abs(j)*6,342+abs(j)*9),18)
lock3((0,-6,401),(12,4,425),(49,8,450),13)
part('03_Badai')
cap(310)
for j in range(-2,3):
 lock3((j*20-16,-35,407),(j*19,-60,390),(j*18+22,-74+abs(j)*5,351+j*5),21)
for s in [-1,1]:
 lock3((s*67,-20,381),(s*78,-39,340),(s*96,-34,309),15)
lock3((-20,0,409),(-32,3,428),(-60,2,430),7)
part('03_Sapu')
cap(298)
for j in range(-2,3):
 lock3((j*13,-42,407),(j*21,-65,388),(j*24,-72+abs(j)*6,351+abs(j)*5),17)
for s in [-1,1]:
 oval('d98d39',s*83,23,378,17,22,22)
 stroke(hair,[(s*80,29,378,15,14),(s*108,32,382,27,24),(s*124,41,348,31,28),(s*110,48,284,24,21),(s*95,45,236,16,13),(s*96,49,205,2,2)],n=9,soft=False)
 lock3((s*60,-38,388),(s*75,-45,344),(s*66,-49,289),14)
part('03_Kembar')
cap(276)
for s in [-1,1]:
 stroke(hair,[(s*61,-28,391,19),(s*79,-18,351,24),(s*84,-21,306,26),(s*100,-13,275,17),(s*123,-7,292,2)],n=7,soft=False)
 lock3((s*5,-55,403),(s*45,-61,382),(s*75,-43,337),22)
 oval(hair,s*65,15,411,32,33,30,10,5,.9,False)
 loft('d98d39',[(394,s*64,15,30,32),(400,s*64,15,32,33)],10)
part('03_Onde')
# Long skirt and one-piece ensembles
tailor('Dress')
tailor('Jas')
for s,side in [(-1,'R'),(1,'L')]:
 loft(jean,[(38,s*36,0,27,28),(48,s*36,0,28,29),(85,s*34,0,30,31),(115,s*32,0,32,34),(149,s*30,0,30,33)],12,.72)
 part('08_Formal.'+side)
 loft(skin,[(36,s*36,0,17,17),(57,s*36,0,18,18)],9)
 part('08_Betis.'+side)
for gown in (False,True):
 rings=[]
 for z,w,d in [(45,85,51),(50,85,51),(56,84,50),(78,80,47),(91,77,44),(111,69,41),(126,64,37),(149,56,31)]:
  ring=[]
  for j in range(32):
   a=j*pi/16
   pleat=1-(.025 if gown else .065)*(j%2)
   ring.append((w*pleat*sp(cos(a),.84),d*pleat*sp(sin(a),.84),z))
  rings.append(ring)
 stack(rings,jean,gown)
 if gown:
  for j in range(32,64):cols[j]=rgb(cream)
 part('11_Gaun' if gown else '11_Maksi')
