# Run with blender -b --factory-startup --python blender/warga.py
import bpy, math, pathlib, sys
hijab='--hijab' in sys.argv
stem='Warga-A-Hijab' if hijab else 'Warga-A'
from math import cos,sin,pi
from mathutils import Vector
from mathutils.bvhtree import BVHTree
def conform(start,tree,side):
 for i in range(start,len(verts)):
  x,y,z=verts[i]
  hit=tree.ray_cast(Vector((x,100*side,z)),Vector((0,-side,0)))[0]
  if hit:verts[i]=(x,hit.y+side*((.85 if side>0 else .46)+.23*(y%1)),z)
base=pathlib.Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=30
mat=bpy.data.materials.new('Welum | Matte')
if not mat.node_tree:mat.use_nodes=True
nt=mat.node_tree
vc=nt.nodes.new('ShaderNodeVertexColor')
vc.layer_name='Pigmen'
p=nt.nodes.get('Principled BSDF')
nt.links.new(vc.outputs['Color'],p.inputs['Base Color'])
p.inputs['Base Color'].default_value=(1,1,1,1)
p.inputs['Roughness'].default_value=.91
p.inputs['Specular IOR Level'].default_value=.22
verts=[];faces=[];cols=[];sm=[]
def rgb(c):
 return tuple(((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
def mesh(v,f,c,soft=True):
 n=len(verts)
 verts.extend(v)
 faces.extend([tuple(n+i for i in face) for face in f])
 cols.extend([rgb(c)]*len(v));sm.extend([soft]*len(f))
def part(name,x=0,y=0,z=0):
 m=bpy.data.meshes.new(name)
 m.from_pydata([((a-x)/250,(b-y)/250,(d-z)/250) for a,b,d in verts],[],faces)
 m.update()
 attr=m.color_attributes.new(name='Pigmen',type='FLOAT_COLOR',domain='POINT')
 for t,col in zip(attr.data,cols):t.color=col
 for t,s in zip(m.polygons,sm):t.use_smooth=s
 m.materials.append(mat)
 ob=bpy.data.objects.new(name,m)
 scene.collection.objects.link(ob)
 ob.location=(x/250,y/250,(z-(15 if name.startswith(('01','02','03')) else 0))/250)
 verts.clear();faces.clear();cols.clear();sm.clear()
def sp(a,q):return math.copysign(abs(a)**q,a)
def stack(rings,c,soft=True):
 n=len(rings[0]);k=len(rings)
 f=[tuple(reversed(range(n))),tuple(range((k-1)*n,k*n))]
 for j in range(k-1):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n
   f.append((a,b,b+n,a+n))
 mesh(sum(rings,[]),f,c,soft)
def loft(c,rows,n=12,q=.8,soft=True,tilt=0):
 rings=[]
 for z,x,y,w,d in rows:
  ring=[]
  for i in range(n):
   a=2*pi*i/n
   dx=w*sp(cos(a),q)
   ring.append((x+dx,y+d*sp(sin(a),q),z+(tilt(z) if callable(tilt) else tilt)*dx))
  rings.append(ring)
 stack(rings,c,soft)
def oval(c,x,y,z,w,d,h,n=8,k=5,q=1,soft=True,tilt=0):
 rows=[]
 for j in range(k+1):
  t=(j/k-.5)*3.03
  rows.append((z+h*sp(sin(t),q),x,y,w*cos(t)**q,d*cos(t)**q))
 loft(c,rows,n,q,soft,tilt)
def stroke(c,points,r=1,n=5,soft=True):
 rings=[]
 for i,pt in enumerate(points):
  t=(Vector(points[min(i+1,len(points)-1)][:3])-Vector(points[max(i-1,0)][:3])).normalized()
  u=t.cross(Vector((0,1,0)))
  if u.length<.01:u=t.cross(Vector((1,0,0)))
  u.normalize();v=t.cross(u)
  rings.append([tuple(Vector(pt[:3])+u*(cos(j*2*pi/n)*(pt[3] if len(pt)>3 else r))+v*(sin(j*2*pi/n)*(pt[4] if len(pt)>4 else r))) for j in range(n)])
 stack(rings,c,soft)
skin='bd7447';hair='312322';ink='321e1c';red='b44d37';cream='ffebc4';jean='343448';green='21554a'
if hijab:skin,red,jean,green='db905d','f0b552','ac5032','e5c397'
# Soft squared face with a broad cheek line and shallow brow
loft(skin,[(261,0,0,19,18),(283,0,0,20,18)],10)
loft(skin,[(276,0,-6,39,38),(280,0,-5,59,51),(289,0,-3,72,59),(303,0,-1,78,64),(328,0,0,79,66),(360,0,1,78,66),(385,0,2,68,60),(401,0,3,46,45),(407,0,3,23,26)],16,.64)
for s in ([] if hijab else [-1,1]):
 oval(skin,s*80,0,325,16,13,22,7,4)
 oval('a85c38',s*84,-11,325,7,3,11,6,3)
face_surface=BVHTree.FromPolygons(verts,faces)
part('01_Wajah',0,0,276)
def eye(s):
 # Project the illustration onto the cheek rather than mounting spheres on it.
 def point(u,v,layer):
  x,z=s*(31+u),330+v
  hit=face_surface.ray_cast(Vector((x,-100,z)),Vector((0,1,0)))[0]
  return (x,hit.y-.38-layer*.18,z)
 def patch(c,outline,layer,center=(0,0)):
  ring=[point(u,v,layer) for u,v in outline]
  if s<0:ring.reverse()
  n=len(ring)
  mesh(ring+[point(*center,layer)],[(n,i,(i+1)%n) for i in range(n)],c)
 def disc(c,u,v,w,h,layer,n=12):
  patch(c,[(u+w*cos(i*2*pi/n),v+h*sin(i*2*pi/n)) for i in range(n)],layer,(u,v))
 shape=[(-13,0),(-11,-4),(-7,-7.5),(-2,-9),(4,-8.8),(9,-6.5),(12,-2),(13,3),(10,7),(5,9),(-2,9),(-8,7),(-12,3)]
 patch('703924',shape,0)
 patch('fff4de',[(u*.96,v*.94+.52) for u,v in shape],1)
 disc('321e19',-.7,.9,8.8,9.1,2,16)
 disc('98532b',-.7,.5,7.2,7.4,3,16)
 disc('251a1a',-.7,2,5.9,6.4,4)
 disc('fffdf3',-.7-s*3.2,4.2,2.4,2.4,5,9)
 disc('ffd390',-.7+s*3,-4,1.1,1.1,5,6)
 # Tapered upper eyelid with a slight lift at the outside corner.
 lid=[(-13,-.5,-.1),(-11,2.6,5.4),(-7,5.6,9),(-2,7,10.8),(5,6.9,10.7),(10,5.1,8.7),(13,2,6),(15,5.5,5.9)]
 strip=[point(u,v,6) for u,lo,hi in lid for v in (lo,hi)]
 quads=[(i,i+2,i+3,i+1) for i in range(0,len(strip)-2,2)]
 mesh(strip,[q if s>0 else q[::-1] for q in quads],ink)
exec((base/'blender'/'face.py').read_text())
exec((base/'blender'/'tailor.py').read_text(encoding='utf-8-sig'))
if hijab:
 exec((base/'blender'/'hijab.py').read_text())
else:
 # Hair shell follows the nape, with individually tapered swept locks
 rings=[]
 for j,(z,w,d) in enumerate([(312,77,69),(343,86,76),(381,90,79),(404,76,70),(417,43,44),(420,15,17)]):
  ring=[]
  for i in range(16):
   a=2*pi*i/16
   ring.append((w*sp(cos(a),.84),7+d*sp(sin(a),.84),z+max(0,-sin(a))**2*[78,53,20,5,0,0][j]))
  rings.append(ring)
 stack(rings,hair,False)
 for s in [-1,1]:
  def lock(c,pts):stroke(c,[(s*x,y,z,w,d) for x,y,z,w,d in pts],n=6,soft=False)
  lock('362625',[(67,-20,318,5,6),(76,-26,343,12,14),(72,-21,376,20,26),(58,-20,402,17,19)])
  lock('302120',[(84,-7,340,10,16),(84,0,374,18,32),(66,0,399,24,35),(31,3,413,19,25)])
  lock('3c2c29',[(7,-58,392,9,12),(33,-55,411,17,19),(57,-50,405,20,19),(80,-43,383,19,19),(87,-36,360,13,14),(80,-30,343,3,7)])
  lock('2f2221',[(2,-66,387,6,9),(30,-68,403,13,14),(52,-65,395,14,13),(68,-57,374,12,11),(80,-47,360,2,5)])
  lock('382825',[(4,41,405,20,19),(30,58,395,26,21),(57,53,377,24,22),(75,31,346,12,11),(68,29,324,4,4)])
  lock('322423',[(6,64,398,16,16),(21,68,375,27,19),(43,64,351,23,18),(43,57,308,9,9)])
  lock('3a2926',[(9,66,387,22,20),(23,72,360,24,15),(19,73,333,22,13),(7,72,304,8,5)])
  lock('342423',[(60,42,387,18,15),(74,40,356,13,16),(72,36,335,14,15),(60,43,305,6,7)])
 stroke('322221',[(11,-65,399,10,9),(0,-73,392,9,8),(-3,-77,375,6,6),(-11,-76,362,1,1)],n=6,soft=False)
 part('03_Rambut',0,0,365)
 tailor('Kaus')
for s,side in [(-1,'R'),(1,'L')]:
 loft(skin,[(125,s*87,0,15,15),(143,s*85,0,16,16),(183,s*73,0,18,18)],9)
 oval(skin,89*s,-1,125,19,18,24,8,4,.8)
 oval(skin,s*76,-13,124,8,9,13,6,3,.91,tilt=s*.23)
 part('07_Tangan.'+side,s*77,0,176)
 if hijab:
  loft(jean,[(35,s*37,0,35,35),(40,s*37,0,36,36),(75,s*35,0,34,34),(87,s*34,0,33,33),(99,s*33,0,32,32),(150,s*29,0,31,35)],10,.67,False)
 else:
  loft(jean,[(48,s*36,0,26,25),(59,s*36,0,31,30),(75,s*34,1,32,32),(87,s*34,0,32,33),(99,s*32,0,32,34),(117,s*30,0,31,34),(150,s*29,0,32,36)],10,.78)
  loft('686271',[(40,s*36,0,32,33),(44,s*36,0,34,34),(61,s*36,0,33,34),(63,s*36,0,30,31)],10,.7,True,s*.08)
  # A stitched cuff follows the shin without bridging the hip fold.
  loft('827981',[(57,s*36,0,33.6,34.6),(59,s*36,0,33.6,34.6)],10,.7,True,s*.08)
 part('08_Denim.'+side,s*32,0,135)
 x=s*36
 loft('e9d2aa',[(1,x,-9,28,44),(4,x,-9,32,47),(12,x,-9,32,47),(15,x,-9,31,46)],12,.66)
 loft(green,[(13,x,-9,31,46),(20,x,-9,30,45),(27,x,-7,27,41),(38,x,2,24,30),(47,x,3,22,25)],12,.75)
 loft(cream,[(12,x,-41,27,15),(19,x,-41,26,15),(24,x,-39,22,13),(26,x,-38,15,10)],10,.72)
 for j in range(2):
  stroke(cream,[(x-10,-41+j*6,27+j*5),(x,-43+j*6,29+j*5),(x+10,-41+j*6,27+j*5)],2.5,4)
 for k in [-1,1]:
  stroke(cream,[(x+k*29,-22,16),(x+k*27,-9,23),(x+k*24,1,34)],3,4)
 part('09_Sepatu.'+side,x,0,39)
loft(jean,[(117,0,0,26,17),(125,0,0,52,26),(146,0,0,57,31)],12,.76)
part('10_Pinggul',0,0,135)
if '--starter' in sys.argv:
 exec((base/'blender'/'starter.py').read_text())
for ob in scene.objects:
 ob.data.calc_loop_triangles()
print('TRIS',sum(len(o.data.loop_triangles) for o in scene.objects))
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   space=area.spaces.active
   space.shading.color_type='VERTEX'
   space.overlay.show_floor=False
   space.region_3d.view_location=(0,0,.82)
   space.region_3d.view_distance=3.3
   space.region_3d.view_rotation=(.707107,.707107,0,0)
   space.region_3d.view_perspective='ORTHO'
exec((base/'blender'/'motion.py').read_text())
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'blender'/(stem+'.blend')))
bpy.ops.export_scene.gltf(filepath=str(base/'models'/(stem+'.glb')),export_format='GLB',export_yup=True,export_vertex_color='MATERIAL',export_animation_mode='NLA_TRACKS',export_optimize_animation_size=True)
