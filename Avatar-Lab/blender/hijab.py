# Open-front head wrap. Cross-sections taper from nape towards the face.
teal='214e4d'
rings=[]
for y,w,h,z in [(88,30,29,342),(75,66,64,341),(43,88,83,342),(0,94,88,341),(-38,87,82,337),(-61,76,69,334),(-69,68,57,332),(-67,64,51,332),(-42,60,48,331)]:
 ring=[]
 for i in range(20):
  a=i*pi/10
  c=sp(cos(a),.82);v=sp(sin(a),.8)
  ring.append((w*c*(1-.10*v),y+max(0,-y)*.16*c*c,z+h*v-6*abs(c)*max(0,v)))
 rings.append(ring)
stack(rings,teal,False)
del faces[1],sm[1]
part('03_Hijab',0,0,345)
# Draped scarf on the chest bone, separate from the turning head
loft('193d40',[(224,3,5,59,55),(242,0,3,70,66),(265,0,2,65,64),(268,0,4,54,45)],14,.88,False,-.27)
loft('275653',[(232,0,-1,69,64),(242,0,-1,72,66),(257,0,0,68,65),(259,0,3,60,55)],16,.85,False,-.33)
loft('204645',[(228,0,6,59,61),(239,0,6,68,64),(255,0,4,66,58)],14,.86,False,.27)
part('05_Selendang',0,0,235)
tailor('Jaket')
