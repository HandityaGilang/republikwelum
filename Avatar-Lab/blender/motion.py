# Shared armature. Rest axes are parallel so the same pitch works for both sides.
from mathutils import Euler
from math import radians as rad
meshes=list(scene.objects)
data=bpy.data.armatures.new('Welum')
rig=bpy.data.objects.new('Warga',data)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
def joint(name,x,z,parent=None):
 b=data.edit_bones.new(name)
 b.head=(x/250,0,z/250);b.tail=(x/250,0,(z+24)/250)
 if parent:b.parent=data.edit_bones[parent]
joint('Hips',0,135)
joint('Chest',0,148,'Hips')
joint('Head',0,253,'Chest')
sides=[(-1,'_R'),(1,'_L')]
for s,k in sides:
 joint('Hem'+k,s*32,138,'Hips')
 joint('Arm'+k,s*52,226,'Chest')
 joint('Elbow'+k,s*76,173,'Arm'+k)
 joint('Thigh'+k,s*32,135,'Hips')
 joint('Knee'+k,s*32,87,'Thigh'+k)
 joint('Foot'+k,s*32,39,'Knee'+k)
bpy.ops.object.mode_set(mode='OBJECT')
def clamp(n):return min(1,max(0,n))
for ob in meshes:
 ob.parent=rig
 mod=ob.modifiers.new('Welum','ARMATURE');mod.object=rig
 k='_'+ob.name[-1]
 kind=int(ob.name[:2])
 groups={}
 for v in ob.data.vertices:
  z=(v.co.z+ob.location.z)*250
  weights={'Hips':1}
  if ob.name in ('03_Panjang','03_Kepang','03_Kembar','03_Kuncir'):
   neck=clamp((z-235)/60)
   weights={'Chest':1-neck,'Head':neck}
  elif kind<=3:weights={'Head':1}
  elif v.index in sleeveWeights.get(ob.name,{}):
   arm=sleeveWeights[ob.name][v.index]
   bend=arm*clamp((182-z)/23)
   side='_L' if v.co.x>0 else '_R'
   weights={'Chest':1-arm,'Arm'+side:arm-bend,'Elbow'+side:bend}
  elif kind in (4,5):
   a=clamp((z-138)/42)
   x=(v.co.x+ob.location.x)*250
   front=clamp((12-v.co.y*250)/34)
   if kind==5:front=0
   side=clamp(.5+x/55)
   weights={'Chest':a,'Hips':(1-a)*(1-front),'Hem_L':(1-a)*front*side,'Hem_R':(1-a)*front*(1-side)}
  elif kind==6:
   a=.62*clamp((z-212)/25)
   bend=clamp((182-z)/23) if hijab else 0
   weights={'Chest':a,'Arm'+k:1-a-bend,'Elbow'+k:bend}
  elif kind==7:
   a=clamp((182-z)/23)
   weights={'Arm'+k:1-a,'Elbow'+k:a}
  elif kind==8:
   a=clamp((99-z)/24);b=clamp((z-119)/31)
   weights={'Thigh'+k:1-a-b,'Knee'+k:a,'Hips':b}
  elif kind==9:weights={'Foot'+k:1}
  elif kind==11:
   x=(v.co.x+ob.location.x)*250
   side=clamp(.5+x/65)
   front=clamp(.5-(v.co.y+ob.location.y)*250/55)
   swing=(1-clamp((z-96)/42))*(.28+.47*front)
   fold=front*(1-swing)*clamp((146-z)/18)*clamp((z-88)/32)
   weights={'Hips':1-swing-fold,'Thigh_L':side*swing,'Thigh_R':(1-side)*swing,
            'Hem_L':side*fold,'Hem_R':(1-side)*fold}
   if ob.name!='11_Rok' and z<91:
    bend=clamp((91-z)/18)
    weights={key:value*(1-bend) for key,value in weights.items()}
    weights.update({'Knee_L':side*bend,'Knee_R':(1-side)*bend})
  for name,w in weights.items():
   if w<=0:continue
   if name not in groups:groups[name]=ob.vertex_groups.new(name=name)
   groups[name].add([v.index],w,'REPLACE')
rig.animation_data_create()
anim=rig.animation_data
def rot(name,x=0,y=0,z=0):
 # Map world XYZ into the bone frame X,Z,-Y.
 b=rig.pose.bones[name]
 b.rotation_quaternion=Euler((rad(x),rad(z),-rad(y)),'XYZ').to_quaternion()
 b.keyframe_insert(data_path='rotation_quaternion')
def pose(mode,t):
 run=mode=='Lari';sit=mode=='Duduk'
 breath=sin(t)
 walking=mode in ('Jalan','Lari')
 floor=[]
 for s,k in sides:
  phase=t+(pi if s==1 else 0)
  stride=cos(phase);swing=max(0,-sin(phase))**1.6
  if walking:
   thigh=-(38 if run else 25)*stride-(17 if run else 5)-swing*(28 if run else 16)
   knee=(20 if run else 8)+(68 if run else 34)*swing+(10 if run else 3)*max(0,sin(phase*2))**2
   toe=(32 if run else 20)*max(0,-stride)**2-8*max(0,stride)**3
   arm=(34 if run else 22)*cos(phase-.16)+(18 if run else 3)
   bend=-(55 if run else 10)+(14 if run else 6)*stride
  elif sit:
   thigh,knee,toe,arm,bend=-89,89,0,-14,-46
  else:
   thigh,knee,toe,arm,bend=0,0,0,1.8*breath,-3+breath
  rot('Thigh'+k,thigh);rot('Knee'+k,knee)
  hem=rig.pose.bones['Hem'+k]
  fold=clamp((-thigh-7)/82)
  hem.location=(s*fold*4/250,fold*25/250,fold*8/250)
  hem.keyframe_insert(data_path='location')
  rot('Foot'+k,toe-thigh-knee)
  rot('Arm'+k,arm,(-s*5 if run else 0))
  rot('Elbow'+k,bend)
  # Find the lower support point on the rotated shoe sole.
  pitch=rad(toe)
  floor.append(48*(cos(rad(thigh))+cos(rad(thigh+knee)))+38*cos(pitch)+max(53*sin(pitch),-35*sin(pitch)))
 lift=(sum(floor)+math.hypot(floor[0]-floor[1],3))/2-135.5
 if run:lift+=7*cos(t)**4
 hips=rig.pose.bones['Hips']
 hips.location=((3*sin(t) if walking else 0)/250,lift/250,0)
 hips.keyframe_insert(data_path='location')
 rot('Hips')
 lean=10 if run else 3 if walking else 1
 rot('Chest',lean+(1.2*sin(2*t) if walking else .8*breath),0,(-5*cos(t) if walking else 0))
 rot('Head',-lean*.75+1.6*sin(t+.5),1.1*cos(t),3*cos(t) if walking else 5*sin(t))
scene.render.fps=60
clips=[]
for name,frames in [('Diam',108),('Jalan',32),('Lari',22),('Duduk',96)]:
 frames*=2
 action=bpy.data.actions.new(name)
 anim.action=action
 for i in range(frames+1):
  scene.frame_set(i+1)
  pose(name,i*2*pi/frames)
 clips.append((action,anim.action_slot))
 anim.action=None
for action,slot in clips:
 track=anim.nla_tracks.new();track.name=action.name
 strip=track.strips.new(action.name,1,action)
 strip.action_slot=slot
 track.mute=action.name!='Diam'
scene.frame_start=1;scene.frame_end=217
scene.frame_set(1)
rig.select_set(False)
