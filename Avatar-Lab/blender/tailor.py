# Continuous shoulder and sleeve topology shared by all cuts.
sleeveWeights={}
def tailor(mode):
 long=mode in ('Jaket','Varsity','Kardigan','Jas')
 puff=mode in ('Blus','Dress')
 name='04_'+mode
 weights=sleeveWeights[name]={}
 rows=[(136,70,46),(144,70,46),(157,66,44),(170,59 if puff else 65,40 if puff else 44),(185,62,43),
       (196,62,42),(220,62,40),(243,54,35),(249,39,29),(254,23,22)]
 for z,w,d in rows:
  for j in range(16):
   a=j*pi/8
   verts.append((w*sp(cos(a),.76),d*sp(sin(a),.76),z))
   cols.append(rgb('b44d37'))
 def face(q):
  faces.append(q);sm.append(True)
 for r in range(len(rows)-1):
  for j in range(16):
   if r in (5,6) and j%8 in (0,1,6,7):continue
   i=r*16+j;k=r*16+(j+1)%16
   face((i,k,k+16,i+16))
 face(tuple(reversed(range(16))))
 face(tuple(range(144,160)))
 bodyFaces=len(faces)
 for s in [-1,1]:
  def at(r,j):return r*16+((j if s==1 else 8-j)%16)
  loop=[at(5,j) for j in range(-2,3)]+[at(6,2)]+[at(7,j) for j in range(2,-3,-1)]+[at(6,-2)]
  loop=loop[2:]+loop[:2]
  for i in loop:
   weights[i]=.08 if i>=112 else .20
  # Rotate the sleeve section progressively from the armhole into the arm axis.
  rings=[(70,217,25,29,16,.46),(75,202,23 if not puff else 25,29 if not puff else 33,9,.9)]
  if long:rings.extend([(78,177,25,28,7,1),(83,155,24,26,5,1),(85,148,22,24,4,1),(87,137,22,24,4,1)])
  else:rings.extend([(76,187,25,28,9,1),(77,181,24,27,9,1),(79,175,24,27,9,1)])
  for r,(cx,cz,rx,ry,rise,weight) in enumerate(rings):
   nxt=[]
   for j in range(12):
    a=j*pi/6
    t=-cos(a)
    x=cx+rx*t
    z=cz+rise*t
    if not r:
     x=67+10*t+4*sin(a)**2
     z=216+22*t-3*max(0,-t)
    if r==1:z-=10*max(0,-t)
    nxt.append(len(verts))
    weights[len(verts)]=weight
    verts.append((s*x,ry*sin(a),z))
    cuff=r>=len(rings)-2
    col=('ffebc4' if mode in ('Blus','Garis','Dress') else '993b2e') if cuff else ('ffebc4' if mode=='Varsity' else 'b44d37')
    cols.append(rgb(col))
   for j in range(12):
    k=(j+1)%12
    q=(loop[j],loop[k],nxt[k],nxt[j])
    face(q if s==1 else q[::-1])
   loop=nxt
  face(tuple(loop if s==1 else loop[::-1]))
 loft(skin,[(252,0,0,19,18),(272,0,0,19,18)],12)
 part(name)
 m=bpy.data.objects[name].data
 uv=m.uv_layers.new(name='Print')
 for poly in m.polygons:
  for li in poly.loop_indices:
   x,y,z=m.vertices[m.loops[li].vertex_index].co*250
   # Back panel samples only the horizontal bands. Sleeves and neck use a white texel.
   uv.data[li].uv=((x+96)/192 if y<-.01 else .06,(z-128)/128) if poly.index<bodyFaces else ((.95,.96) if mode=='Varsity' and bodyFaces<=poly.index<bodyFaces+2*(12*len(rings)+1) and (poly.index-bodyFaces)%(12*len(rings)+1)<12 else (.99,.99))

