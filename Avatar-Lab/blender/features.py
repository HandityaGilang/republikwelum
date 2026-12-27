# Static facial parts fitted to the cheek mesh. Iris strips are clipped to eyelid contours.
for thin in (False,True):
 for s in (-1,1):
  stroke(hair,[(s*12,-66,351,2),(s*18,-66.5,353,3 if thin else 4),(s*34,-64,354,3 if thin else 4.5),(s*46,-59,351,1.5 if thin else 3)],4,5)
 if thin:oval('572c22',49,-60,313,2,1.5,2,6,3)
 part('02_Brow'+str(int(thin)),0,-64,330)

for side in [-1,1]:eye(side)
part('02_Eye0',0,-64,330)
# Upper and lower boundaries, half width, iris radius, pupil shift, eye corner accent
styles=[
 ([0,7,11,12,11,7,0],[0,-7,-10,-11,-10,-7,0],12,10,0,False),
 ([-2,2,4,5,5,5,3],[-2,-5,-6,-6,-5,-2,3],15,7,0,False),
 ([-3,2,5,7,8,9,10],[-3,-6,-8,-8,-6,0,10],15,9,0,True),
 ([1,7,9,9,7,4,-4],[1,-4,-7,-9,-10,-9,-4],14,8,-1,True),
 ([1,4,4,4,4,4,3],[1,-6,-9,-10,-9,-6,3],13,8,0,False),
 ([-4,5,11,13,13,10,2],[-4,-9,-12,-13,-12,-7,2],15,11,0,True),
 ([-4,-1,2,5,7,8,8],[-4,-6,-7,-6,-3,2,8],16,7,1,False),
 ([0,5,7,7,6,4,0],[0,-5,-7,-7,-6,-4,0],15,6,0,False),
 ([-3,6,10,11,10,6,-3],[-3,-6,-8,-9,-8,-6,-3],14,9,0,True)]
for idx,(top,low,w,r,shift,wing) in enumerate(styles,1):
 for s in (-1,1):
  def point(u,v,layer):
   x,z=s*(31+u),330+v
   hit=face_surface.ray_cast(Vector((x,-100,z)),Vector((0,1,0)))[0]
   return (x,hit.y-.6-layer*.24,z)
  def sample(edge,x):
   t=min(5.99999,max(0,(x/w+1)*3))
   i=int(t)
   return edge[i]+(edge[i+1]-edge[i])*(t-i)
  def band(color,layer,pairs):
   pts=[point(x,y,layer) for x,lo,hi in pairs for y in (lo,hi)]
   qs=[(j,j+2,j+3,j+1) for j in range(0,len(pts)-2,2)]
   mesh(pts,[q if s==1 else q[::-1] for q in qs],color)
  band('fff4de',0,[(w*(j/3-1),low[j],top[j]) for j in range(7)])
  for layer,(c,size) in enumerate([('321e19',r),('98532b',r-.95),('251a1a',r*.52)],1):
   curve=[]
   for j in range(13):
    x=shift-size*cos(pi*j/12)
    h=size*sin(pi*j/12)
    curve.append((x,max(sample(low,x),-h),min(sample(top,x),h)))
   band(c,layer,curve)
  band(ink,4,[(w*(j/3-1),top[j]-1,top[j]+(.1 if j==0 else 2.4)) for j in range(7)])
  band('703924',1,[(w*(j/3-1),low[j]-1.2,low[j]+.2) for j in range(7)])
  if wing:band(ink,5,[(w-3,top[6]-3,top[6]),(w+1,top[6]-1,top[6]+2),(w+5,top[6]+4,top[6]+4.4)])
  if idx in (6,9):
   for u in [w-5,w-2]:
    v=sample(top,u)
    band(ink,5,[(u,v,v+2),(u+2,v+1,v+4),(u+4,v+6,v+6.5)])
   if idx==6:
    band('fff4de',6,[(-3,-6,-6),(0,-8,-4),(3,-6,-6)])
  for xx,yy,rr in [(shift-s*2.9,1.5 if idx in (2,5,7) else 3,1.8),(shift+s*3,-3,.8)]:
   band('fffdf3',6,[(xx-rr*cos(a*pi/6),yy-rr*sin(a*pi/6),yy+rr*sin(a*pi/6)) for a in range(7)])
 part('02_Eye'+str(idx),0,-64,330)
loft('a95631',[(317,0,-66,5,3),(319,0,-68,6,4),(327,0,-66,2,2)],7,.85)
part('02_Nose0',0,-64,322)
oval('a95631',0,-66,321,6.3,5,4.4,10,5)
part('02_Nose1',0,-64,322)
stroke('a95631',[(-3,-67,320),(0,-68,319),(3,-67,320)],1.2,5)
part('02_Nose2',0,-64,322)
loft('a95631',[(317,0,-65,4.6,4),(320,0,-70,4.8,6),(332,0,-65,1,2)],6)
part('02_Nose3',0,-64,322)
for idx in range(6):
 lip=[]
 for i in range(15):
  u=(i-7)/7
  x=[11,10,12,10,8,6][idx]*u
  y=-66.1+.011*x*x
  z=[307+4*u*u,308,308+3*u*u+2.5*u,310-4*u*u,307+3*u*u,307][idx]
  h=[1.4-.6*u*u,1.3,1.3,1.35,5.4*(1-u*u)+.7,5*math.sqrt(1-u*u)][idx]
  lip.extend([(x,y,z-h),(x,y,z+h)])
 mesh(lip,[(j,j+2,j+3,j+1) for j in range(0,28,2)],'431c21')
 if idx==4:stroke('fff4de',[(-6,-66.6,311), (0,-67,311),(6,-66.6,311)],1.3,5)
 part('02_Lip'+str(idx),0,-64,308)

