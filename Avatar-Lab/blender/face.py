for s in (-1,1):
 eye(s)
 start=len(verts)
 stroke(hair,[(s*12,-66,351,2.5),(s*18,-66.5,353,4),(s*34,-64,354,4.4),(s*46,-59,351,2.5)],4,5)
 if hijab:
  for i in range(start,len(verts)):
   x,y,z=verts[i]
   verts[i]=(x,y,355+(z-353)*.70-2*((abs(x)-29)/17)**2)
loft('b6633b' if hijab else 'a95631',[(317,0,-66,5,3),(319,0,-68,6,4),(327,0,-66,2,2)],7,.85)
if hijab:oval('572c22',49,-60,313,2,1.5,2,6,3)
# Paired lip edges with a shaded interior.
lip=[]
for i in range(13):
 u=(i-6)/6
 for edge in [-1,1]:
  lip.append((11*u,-66+1.4*u*u,307+4*u*u+edge*(1.45-.7*u*u)))
mesh(lip,[(i,i+2,i+3,i+1) for i in range(0,24,2)],'431c21')
part('02_DetailWajah',0,-64,330)
