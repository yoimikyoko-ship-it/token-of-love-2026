"""Token of Love / 2026 • Memory Pier • Blender 5.3
blender -b --factory-startup -P park_hub.py -- white main side macro glb mobile
Generates new files next to this script. Run in a fresh Blender process only.
"""
import bpy as b, math, random, sys, json, os
from math import sin,cos,pi,sqrt,atan2,radians as rad
from mathutils import Vector,Quaternion
from pathlib import Path
flags=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['white','main','side','macro','glb','mobile']
assert b.app.background and not b.data.filepath, 'Start with -b --factory-startup'
out=Path(__file__).resolve().parent
out.mkdir(exist_ok=True)
random.seed(2026)
b.ops.wm.read_factory_settings(use_empty=True)
S=b.context.scene
S.unit_settings.system='METRIC'
S.render.engine='CYCLES'
S.cycles.samples=32;S.cycles.use_denoising=True
S.cycles.max_bounces=7;S.cycles.transparent_max_bounces=12;S.cycles.sample_clamp_indirect=4
S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.035
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB'
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast'
b.context.preferences.filepaths.save_version=0
try:
 p=b.context.preferences.addons['cycles'].preferences
 p.compute_device_type='CUDA';p.refresh_devices()
 for d in p.devices:d.use=d.type=='CUDA'
 if any(d.use for d in p.devices):S.cycles.device='GPU'
except Exception:pass
tau=2*pi; X=(pi/2,0,0);Y=(0,pi/2,0);Z=(0,0,0)
def color(h):
 return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
def material(n,c,r=.4,m=0,e=0,coat=0,grain=0,a=1):
 t=b.data.materials.new(n);t.use_nodes=True;t.diffuse_color=color(c)
 nt=t.node_tree;bs=nt.nodes.get('Principled BSDF');I=bs.inputs
 for k,v in [('Base Color',color(c)),('Roughness',r),('Metallic',m),('Emission Color',color(c)),('Emission Strength',e),('Coat Weight',coat),('Coat Roughness',.18),('Alpha',a)]:I[k].default_value=v
 if grain:
  noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=grain;noise.inputs['Detail'].default_value=3;noise.location=(-590,-110)
  bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.19;bump.inputs['Distance'].default_value=.007 if grain>60 else .026;bump.location=(-280,-100)
  nt.links.new(noise.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs[0],I['Normal'])
 if a<1:
  f=nt.nodes.new('ShaderNodeLayerWeight');f.location=(-600,0)
  q=nt.nodes.new('ShaderNodeValToRGB');q.location=(-350,0);q.color_ramp.elements[0].color=(a,a,a,1);q.color_ramp.elements[1].color=(.72,.72,.72,1)
  nt.links.new(f.outputs['Facing'],q.inputs[0]);nt.links.new(q.outputs[0],I['Alpha'])
 return t
iv=material('01 • Vanilla ABS','FFF1D9',.38,grain=220);milk=material('02 • Milk glaze','FFF7F2',.26,coat=.24)
pink=material('03 • Strawberry ABS','F7ABC3',.34,grain=185);blush=material('04 • Petal','F7C6D9',.3,coat=.21)
red=material('05 • Raspberry enamel','CD4869',.26,.14,coat=.36);berry=material('06 • Guava','F67894',.26,coat=.32)
blue=material('07 • Baby blue','A4D5EB',.28,coat=.26);mint=material('08 • Sorbet','92DECE',.27,.1,coat=.28)
teal=material('09 • Patina','458799',.31,.26);butter=material('10 • Vanilla','FFE099',.28,coat=.3)
plum=material('11 • Ink','452D44',.42);seam=material('12 • ABS seam','A46277',.39);lilac=material('13 • Wisteria','C9BCED',.33)
gold=material('14 • Champagne brass','FFCB82',.235,.78);chrome=material('15 • Pearl silver','E1F6FF',.21,.78)
lit=material('16 • Tungsten','FFDC91',.27,.08,4.2);bright=material('17 • Window','FFF2CF',.35,0,4.2)
led=material('18 • Standby','64FFEB',.19,.1,2);paper=material('19 • Stationery','FFF1E1',.61,grain=120)
glass=material('20 • Candy glass','B9E9FF',.095,.24,0,.8,a=.085)
bubble=material('21 • Soap film','DABDFB',.14,.36,0,.48,a=.065)
bubble.node_tree.nodes.get('Principled BSDF').inputs['Thin Film Thickness'].default_value=430
fur=material('22 • Sherpa','FFF3DF',.79,grain=52);fur.node_tree.nodes.get('Principled BSDF').inputs['Sheen Weight'].default_value=.55
cloud=material('23 • Mist','FFE8EE',.88,0,.245,grain=8);haze=material('24 • Peach fog','FFE2E6',.84,0,.23)
navy=material('25 • Night glass','30496E',.22,.27,.12,.45);honey=material('26 • Window trim','E8AB77',.32,.4)
cer=material('27 • Pool tile','8DC7CF',.26,.09);floor=material('28 • Almond tile','FFE9CD',.31,.06)
clay=material('White model • Porcelain','F5EFF0',.61);shade=material('White model • Recesses','ABACB6',.57)
pal=[pink,mint,butter,berry,blue,lilac]
def group(n):
 global C,P
 C=b.data.collections.new(n);S.collection.children.link(C);P=None
def link(o,loc,rot=Z):
 C.objects.link(o);o.location=loc;o.rotation_euler=rot;o.parent=P;return o
def root(n,loc=Z,rot=Z):
 global P
 P=link(b.data.objects.new(n,None),loc,rot);P.empty_display_size=.16;return P
def mesh(n,vs,fs,mat,loc=Z,rot=Z,smooth=True):
 d=b.data.meshes.new(n);d.from_pydata(vs,[],fs);d.update();o=link(b.data.objects.new(n,d),loc,rot)
 if mat:d.materials.append(mat)
 if smooth:
  for f in d.polygons:f.use_smooth=True
 return o
def bevel(o,r,seg=3):
 if r:
  md=o.modifiers.new('Soft tooling','BEVEL');md.width=r;md.segments=seg;md.harden_normals=True
  md=o.modifiers.new('Face weighting','WEIGHTED_NORMAL');md.keep_sharp=True
 return o
def box(n,loc,size,m,r=.025,rot=Z):
 x,y,z=[s/2 for s in size]
 vs=[(i*x,j*y,k*z) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
 return bevel(mesh(n,vs,[(3,1,0,2),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)],m,loc,rot,False),min(r,x*.97,y*.97,z*.97),5 if r>.07 else 3)
def strip(N,J,wrap=False):
 return [(j*N+i,j*N+(i+1)%N,((j+1)%J)*N+(i+1)%N,((j+1)%J)*N+i) for j in range(J if wrap else J-1) for i in range(N)]
def lathe(n,loc,prof,m,rot=Z,N=40,wrap=False):
 vs=[(r*cos(i*tau/N),r*sin(i*tau/N),z) for r,z in prof for i in range(N)]
 fs=strip(N,len(prof),wrap)
 if not wrap:fs+=[tuple(reversed(range(N))),tuple(range(len(vs)-N,len(vs)))]
 o=mesh(n,vs,fs,m,loc,rot)
 if not wrap:
  for f in o.data.polygons[-2:]:f.use_smooth=False
 return o
def cyl(n,loc,r,d,m,rot=Z,edge=.012,N=40):
 e=min(edge,d*.44,r*.48);u=d/2
 return lathe(n,loc,[(r-e,-u),(r-.28*e,-u+.28*e),(r,-u+e),(r,u-e),(r-.28*e,u-.28*e),(r-e,u)],m,rot,N)
def tor(n,loc,r,t,m,rot=Z,N=64,K=10):
 return lathe(n,loc,[(r+t*cos(j*tau/K),t*sin(j*tau/K)) for j in range(K)],m,rot,N,True)
balls={}
def ball(n,loc,sz,m,rot=Z,N=20):
 if isinstance(sz,(int,float)):sz=(sz,)*3
 key=(N,m)
 if key in balls:o=link(b.data.objects.new(n,balls[key]),loc,rot)
 else:
  o=lathe(n,loc,[(cos(t),sin(t)) for t in [-pi/2+.001+(pi-.002)*i/(N//2) for i in range(N//2+1)]],m,rot,N);balls[key]=o.data
 o.scale=sz;return o
def line(n,pts,r,m,loop=False,soft=False):
 d=b.data.curves.new(n,'CURVE');d.dimensions='3D';d.bevel_depth=r;d.bevel_resolution=3 if r>.02 else 2;d.resolution_u=12;d.use_fill_caps=True
 s=d.splines.new('BEZIER' if soft else 'POLY')
 if soft:
  s.bezier_points.add(len(pts)-1)
  for v,co in zip(s.bezier_points,pts):v.co=co;v.handle_left_type=v.handle_right_type='AUTO'
 else:
  s.points.add(len(pts)-1)
  for v,co in zip(s.points,pts):v.co=(*co,1)
 s.use_cyclic_u=loop;d.materials.append(m);return link(b.data.objects.new(n,d),Z)
def rod(n,a,b,r,m):return line(n,[a,b],r,m)
def rr(w,h,r,K=16):
 return [(i*(w/2-r)+r*cos(t),j*(h/2-r)+r*sin(t)) for l,(i,j) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for t in [(l+k/K)*pi/2 for k in range(K+1)]]
def frame(n,loc,layers,m,closed=True):
 vs=[(x,y,z) for w,h,r,y in layers for x,z in rr(w,h,r)]
 # Faces go from rear outline to front, then inward
 return mesh(n,vs,strip(68,len(layers),closed),m,loc)
def piping(n,loc,w,h,r,t,m):
 x,y,z=loc;return line(n,[(x+i,y,z+j) for i,j in rr(w,h,r)],t,m,True)
def shape(n,loc,coords,d,m,r=.012,rot=Z):
 if sum(x*v-z*u for (x,z),(u,v) in zip(coords,coords[1:]+coords[:1]))<0:coords=coords[::-1]
 N=len(coords);vs=[(x,y,z) for y in (d/2,-d/2) for x,z in coords]
 return bevel(mesh(n,vs,strip(N,2)+[tuple(reversed(range(N))),tuple(range(N,N*2))],m,loc,rot,False),r)
def heart(n,loc,s,m,rot=Z):
 return shape(n,loc,[(s*sin(t)**3,s*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)+2)/16) for t in [i*tau/64 for i in range(64)]],s*.45,m,s*.105,rot)
def star(n,loc,s,m,k=4,rot=Z):
 return shape(n,loc,[(s*(.28 if i%2 else 1)*sin(i*pi/k),s*(.28 if i%2 else 1)*cos(i*pi/k)) for i in range(k*2)],s*.3,m,.046*s,rot)
def text(n,st,loc,size,m,rot=X):
 d=b.data.curves.new(n,'FONT');d.body=st;d.size=size;d.align_x='CENTER';d.align_y='CENTER';d.extrude=.002;d.bevel_depth=.0015;d.space_character=1.14;d.materials.append(m)
 return link(b.data.objects.new(n,d),loc,rot)
def light(n,loc,c,power,size,target=None):
 d=b.data.lights.new(n,'AREA' if target else 'POINT');d.color=color(c)[:3];d.energy=power
 o=link(b.data.objects.new(n,d),loc)
 if target:d.shape='DISK';d.size=size;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
 else:d.shadow_soft_size=size
 return o
def arcpts(r,z,n=80,sy=1):return [(r*cos(i*tau/n),sy*r*sin(i*tau/n),z) for i in range(n)]
def bead(n,p,r=.04,m=lit):return ball(n,p,r,m,N=12)
def flower(loc,s):
 x,y,z=loc
 for j in range(5):
  a=j*tau/5;ball('Porcelain petal',(x+s*.61*sin(a),y,z+s*.61*cos(a)),(s*.37,s*.23,s*.51),milk,(0,a,0),12)
 ball('Honey centre',(x,y-.14*s,z),(.38*s,.28*s,.38*s),butter,N=16)

# An elliptical music-box plinth, with tiles clipped against the lip
group('01 / Island • Boardwalk');root('Hub_Island')
for r,z,d,m in [(6.38,-.615,.19,teal),(6.55,-.48,.16,gold),(6.65,-.265,.42,pink),(6.68,-.083,.115,iv),(6.61,-.01,.065,mint)]:
 ob=cyl('Oval moulding',(0,0,z),r,d,m,edge=.058,N=160);ob.scale.y=.655
for r,z,w,m in [(6.65,-.41,.024,milk),(6.65,-.145,.032,gold),(6.40,.042,.038,gold),(6.5,.042,.036,iv)]:
 line('Inlay',arcpts(r,z,180,.655),w,m,True)
for i in range(88):
 t=i*tau/88
 bead('Edge light',(6.65*cos(t),4.36*sin(t),-.276),.052,lit if i%2 else milk)
def clip(poly,j,edge,s):
 if not poly:return []
 q=[]
 for u,v in zip(poly,poly[1:]+poly[:1]):
  a=(u[j]-edge)*s>=0;d=(v[j]-edge)*s>=0
  if a:q.append(u)
  if a!=d:
   k=(edge-u[j])/(v[j]-u[j]);q.append(tuple(x+k*(y-x) for x,y in zip(u,v)))
 return q
oval=[p[:2] for p in arcpts(6.36,0,180,.655)]
for i in range(-10,10):
 for j in range(-6,6):
  f=oval
  for a,id in enumerate((i,j)):
   f=clip(clip(f,a,id*.71+.006,1),a,(id+1)*.71-.006,-1)
  if len(f)<3:continue
  N=len(f);mesh('Inlaid tile',[(x,y,z) for z in (.019,.052) for x,y in f],strip(N,2)+[tuple(reversed(range(N))),tuple(range(N,2*N))],floor if (i+j)%2 else cer,smooth=False)
# CRT shell and bezel
group('02 / Memory Terminal • 2026');root('CRT_Main')
box('Plinth.shadow',(0,.11,.185),(5.03,2.58,.26),seam,.13)
box('Plinth.cream',(0,.11,.36),(5.43,2.75,.43),iv,.18)
box('Floppy recess',(.92,-1.277,.358),(2.24,.07,.18),pink,.03)
box('Floppy slot',(.83,-1.32,.38),(1.75,.045,.066),plum,.021)
box('Eject',(1.88,-1.348,.345),(.17,.09,.109),milk,.028)
for i in range(12):box('Bass port',(-2.25+.119*i,-1.27,.366),(.065,.026,.155),seam,.012)
cz=3.14
frame('Rear.CRT tapered housing',(0,0,2.91),[(4.52,3.56,.45,2.31),(4.88,3.84,.51,2.16),(5.7,4.55,.53,.68),(5.78,4.67,.55,.43),(5.78,4.67,.55,.26),(5.67,4.59,.51,.2),(4.75,3.15,.31,.2),(3.8,2.93,.41,2.31)],pink)
# continuous asymmetric bezel bottom thicker than crown
def casing():
 layers=[(5.78,4.69,.55,.256,2.91),(5.88,4.8,.57,.19,2.91),(5.9,4.81,.57,-.85,2.91),(5.86,4.77,.56,-1.015,2.91),(5.74,4.65,.53,-1.12,2.91),(5.58,4.5,.48,-1.16,2.91),(5.03,3.68,.49,-1.16,cz),(4.95,3.6,.47,-1.127,cz),(4.88,3.53,.43,-1.05,cz),(4.86,3.51,.42,.256,cz)]
 return mesh('Shell • injection moulded',[(x,y,z+zc) for w,h,r,y,zc in layers for x,z in rr(w,h,r)],strip(68,len(layers),True),iv)
casing()
piping('Parting line',(0,.218,2.91),5.824,4.745,.562,.023,seam)
piping('Sugar piping',(0,-1.083,2.91),5.809,4.715,.54,.026,pink)
frame('Gasket.Pink',(0,0,cz),[(4.91,3.56,.45,-.86),(4.9,3.55,.45,-1.055),(4.8,3.45,.42,-1.099),(4.62,3.29,.38,-1.008),(4.6,3.28,.37,-.92)],berry)
piping('Metal reveal',(0,-1.076,cz),4.78,3.425,.42,.019,gold)
# curved corners close to a circular throat
frame('Screen • Midnight surround',(0,0,cz),[(4.73,3.38,.41,-.964),(4.63,3.31,.44,-1.001),(4.52,3.26,.5,-1.033),(3.32,3.2,1.58,-1.04),(2.46,2.46,1.23,-1.095),(2.46,2.46,1.23,-.79),(4.73,3.38,.41,-.79)],navy)
for sgn in [-1,1]:
 for i in range(11):
  box('Vent.side',(sgn*2.953,-.63+i*.071,3.8),(.021,.033,1.29),seam,.009)
  box('Vent.rear',(sgn*(2.87-i*.022),.73+i*.08,3.84),(.037,.042,1.22),seam,.009,(0,0,sgn*.27))
 for i in range(15):box('Heat sink',(sgn*(1.09+.085*i),-.24,5.315),(.039,.72,.02),seam,.009)
for j in range(3):
 for i in range(13):
  cyl('Speaker grille',(-2.43+.087*i+.034*(j%2),-1.165,.83+.084*j),.023,.018,plum,X,.005,12)
box('Label frame',(-.27,-1.165,.92),(1.94,.044,.39),gold,.02)
box('Label inset',(-.27,-1.196,.92),(1.85,.036,.32),blush,.014)
text('Wordmark','TOKEN OF LOVE',(-.27,-1.222,.92),.181,plum)
for i in range(3):
 x=1.04+i*.266
 cyl('Function socket',(x,-1.188,.91),.109,.06,seam,X)
 cyl(['CRT_Back','CRT_Select','CRT_Next'][i],(x,-1.232,.91),.087,.091,[mint,butter,pink][i],X,.023)
bead('LED',(1.862,-1.18,.92),.043,led)
cyl('Power bezel',(2.3,-1.18,.946),.268,.079,gold,X,.024)
cyl('CRT_Power',(2.3,-1.241,.946),.228,.109,berry,X,.04)
heart('Power emblem',(2.3,-1.312,.95),.121,milk)
text('Serial','M E M O R Y    /    2 0 2 6',(0,-1.168,5.026),.104,seam)
# Ears of starlight in the curved glass
for sgn in (-1,1):
 for x,z,r in [(1.86,.66,.13),(2.08,.22,.052),(1.95,-.33,.08),(1.68,-.78,.037),(2.09,.94,.046),(2.01,-.82,.16),(1.68,1.08,.035)]:
  star('Phosphor',(sgn*x,-1.071,cz+z*sgn),r,lit)
 line('Screen glint',[(sgn*2.12,-1.073,cz+.69),(sgn*2.11,-1.072,cz+1.09),(sgn*1.91,-1.073,cz+1.28),(sgn*1.68,-1.074,cz+1.31)],.017,chrome,soft=True)
# Ring and corridor
group('03 / Portal • Through the screen');root('Portal_Root',(0,0,cz))
for r,y,w,m in [(1.60,-1.07,.053,gold),(1.512,-1.11,.095,mint),(1.433,-1.142,.043,milk),(1.379,-1.14,.037,lit),(1.316,-1.11,.064,pink),(1.25,-1.06,.027,gold)]:
 tor('Portal rib',(0,y,0),r,w,m,X,128,14)
for i in range(48):
 a=tau*i/48;bead('Chase bulb',(1.516*cos(a),-1.201,1.516*sin(a)),.039 if i%3 else .056,lit if i%3==0 else milk)
for i in range(8):
 a=tau*i/8+pi/8
 star('Clock star',(1.619*cos(a),-1.159,1.619*sin(a)),.109,lit,4,(0,-a,0))
# inclined hall follows the main sightline, with a scaled vanishing point
root('Passage',(0,-1.01,0),(-.142,0,0))
def H(y):return 1-y*.068
def wall(n,a,d,axis,v,m):
 c=[(-1.32,a),(1.32,a),(1.32,d),(-1.32,d)]
 return mesh(n,[(v*H(y),y,x*H(y)) if axis else (x*H(y),y,v*H(y)) for x,y in c],[(0,1,2,3)],m,smooth=False)
wall('Ceiling',.33,9,0,1.29,blue)
for sign in (-1,1):wall('Wall',.33,9,1,1.28*sign,blush if sign<0 else blue)
for j in range(22):
 y=.36+8.64*(1-(1-j/22)**1.4);v=.36+8.64*(1-(1-(j+1)/22)**1.4)
 for i in range(-3,3):
  mesh('Hall tile',[(x*.445*H(t),t,-1.23*H(t)) for x,t in [(i,y),(i+1,y),(i+1,v),(i,v)]],[(0,1,2,3)],milk if (i+j)%2 else lilac,smooth=False)
for i,y in enumerate([.53,1.95,3.49,4.86,6.05,7.11,8.06,8.88]):
 h=H(y)
 for sign in (-1,1):
  box('Door jamb',(sign*1.077*h,y,-.045*h),(.16*h,.15*h,2.38*h),iv,.027*h)
  box('Wall reveal',(sign*1.19*h,y,0),(.172*h,.13*h,2.48*h),mint if i%2 else pink,.018)
  box('Portal light strip',(sign*.995*h,y-.086*h,-.035*h),(.025*h,.036*h,2.33*h),lit,.01)
  if i<5:
   bead('Sconce',(sign*.873*h,y+.32*h,.34*h),.078*h,lit)
   rod('Bracket',(sign*.875*h,y+.32*h,.32*h),(sign*1.24*h,y+.32*h,.20*h),.02*h,gold)
 box('Lintel',(0,y,1.095*h),(2.21*h,.17*h,.17*h),iv,.018)
 box('Ceiling light',(0,y+.38*h,1.04*h),(.56*h,.19*h,.07*h),bright,.012)
 light('Corridor pool',(0,y+.26,.51*h),['FFCF90','FFB592','8EC9FF'][i%3],4.6*h*h,.31*h)
for sgn in [-1,1]:
 old=P;root('Portal_Door_'+('L' if sgn<0 else 'R'),(sgn*1.02,.52,-.025),(0,0,-sgn*1.22))
 box('Raised panel door',(-sgn*.478,0,0),(.95,.069,2.31),pink if sgn<0 else mint,.023)
 for z,h in [(.457,1.06),(-.61,.72)]:
  for side in (-1,1):piping('Door panel',(-sgn*.475,side*.044,z),.7,h,.042,.024,iv)
 for side in (-1,1):bead('Door handle',(-sgn*.829,side*.104,-.13),.07,gold)
 P=old
box('Dawn',(0,9.07,0),(1.3,.05,1.23),bright)
light('Vanishing point',(0,8.34,0),'FFCC87',5,.21)

# Ferris wheel
group('04 / Landmark • Ferris');base=root('Ferris_Base',(-4.76,1.13,.052),(0,0,.25))
for i,(r,m) in enumerate([(1.37,teal),(1.31,iv),(1.22,mint)]):cyl('Turned base',(0,0,.08+.131*i),r,.16,m,edge=.038,N=72)
wc=3.58;R=1.776
for y in (-.41,.41):
 for s in (-1,1):
  rod('Trestle',(s*.912,y,.35),(0,y,wc),.103,milk)
  rod('Trestle stripe',(s*.912,y-.089,.35),(0,y-.089,wc),.029,berry)
  cyl('Socket',(s*.912,y,.483),.15,.35,gold,edge=.034)
 rod('Brace',(-.71,y,1.03),(.71,y,1.03),.071,mint)
root('Ferris_Wheel',(0,0,wc))
for y in (-.24,.24):
 for r,m,w in [(R,mint,.078),(R-.15,iv,.038),(1.15,pink,.046),(.49,gold,.032)]:
  tor('Enamel hoop',(0,y,0),r,w,m,X,96)
 for i in range(12):
  t=tau*i/12
  for off in (-.19,.19):
   rod('Spoke',(.18*cos(t+off),y,.18*sin(t+off)),(R*cos(t),y,R*sin(t)),.026,iv)
  for k in range(4):
   a=t+tau*k/48
   if y<0:bead('Wheel lamp',(R*cos(a),y-.077,R*sin(a)),.037,lit)
for i in range(12):
 a=tau*i/12;x,z=R*cos(a),R*sin(a)
 rod('Pivot',(x,-.49,z),(x,.26,z),.034,gold)
 old=P;root('Ferris_Cabin_%02d'%i,(x,-.52,z));m=[berry,butter,mint,pink,blue,blush][i%6]
 cyl('Pin',(0,-.055,0),.081,.12,gold,X)
 lathe('Pod',(0,0,-.39),[(.108,-.18),(.214,-.14),(.261,-.038),(.266,.046)],m,N=28)
 tor('Pod trim',(0,0,-.355),.262,.026,iv,N=32)
 for s in (-1,1):rod('Post',(s*.192,0,-.383),(s*.192,0,-.082),.022,gold)
 lathe('Cap',(0,0,-.118),[(.29,0),(.281,.039),(.194,.107),(.048,.138)],m,N=28)
 bead('Cabin jewel',(0,-.258,-.429),.046,milk);P=old
cyl('Axle',(0,0,0),.27,1.21,gold,X)
for j,(r,m) in enumerate([(.438,berry),(.381,iv),(.315,blue)]):cyl('Hub',(0,-.637-j*.042,0),r,.084,m,X,.024)
star('Sun',(0,-.742,0),.294,lit,5)
# Carousel
group('05 / Landmark • Carousel');root('Carousel_Base',(4.605,-.22,.052))
for i,(r,z,d,m) in enumerate([(1.74,.11,.212,pink),(1.77,.234,.058,gold),(1.711,.284,.088,iv)]):cyl('Stage',(0,0,z),r,d,m,N=100,edge=.035)
root('Carousel_Rotor',(0,0,.33))
cyl('Dance floor',Z,1.605,.089,blush,N=100)
tor('Floor rim',(0,0,.051),1.54,.03,gold,N=96)
lathe('Organ',Z,[(.599,.04),(.599,.178),(.5,.253),(.407,.445),(.407,1.675),(.57,1.831),(.59,1.97)],mint)
for i in range(12):
 a=tau*i/12;rod('Fluting',(.407*cos(a),.407*sin(a),.36),(.407*cos(a),.407*sin(a),1.79),.027,gold)
for i in range(7):
 t=tau*i/7-pi/2;x,y=1.203*cos(t),1.203*sin(t)
 rod('Brass pole',(x,y,.05),(x,y,2.18),.029,gold)
 for z in [.18,1.779]:ball('Finial',(x,y,z),(.066,.066,.09),gold,N=14)
 old=P;root('Pony_%02d'%i,(x,y,.90+.139*sin(i*3)),(0,0,t+pi/2))
 # Curved enamel silhouette, inset tack and swept mane
 horse=shape('Rocking horse',Z,[(-.424,.028),(-.372,.15),(-.255,.178),(-.057,.137),(.093,.153),(.179,.395),(.313,.55),(.346,.68),(.412,.543),(.491,.522),(.659,.321),(.625,.237),(.565,.22),(.401,.283),(.33,.082),(.374,-.044),(.545,-.085),(.585,-.31),(.495,-.329),(.422,-.186),(.223,-.182),(.128,-.14),(-.107,-.147),(-.253,-.205),(-.502,-.456),(-.59,-.437),(-.523,-.291),(-.39,-.119)],.209,iv,.046)
 line('Tail',[(-.302,.025,.099),(-.52,.018,.079),(-.674,0,-.136),(-.804,0,-.164)],.067,[berry,blue][i%2],soft=True)
 line('Mane',[(.344,0,.526),(.167,0,.427),(.071,0,.217),(-.03,0,.176)],.063,[berry,blue][i%2],soft=True)
 for s in [-1,1]:
  bead('Eye',(.442,s*.106,.425),.023,plum)
  ball('Saddle',(-.09,s*.089,.1),(.177,.058,.115),[pink,blue][i%2])
  bead('Saddle stud',(-.09,s*.149,.092),.035,gold)
  rod('Bridle',(.185,s*.115,.23),(.331,s*.115,.145),.019,gold)
 P=old
for z,r,m,w in [(1.96,1.644,gold,.054),(2.134,1.689,iv,.078),(2.19,1.69,gold,.036)]:tor('Frieze',(0,0,z),r,w,m,N=108)
cyl('Carousel cornice',(0,0,2.058),1.667,.218,pink,N=96,edge=.026)
for i in range(16):
 a=tau*i/16
 vs=[];fs=[];prof=[(1.737,2.15),(1.71,2.229),(1.43,2.326),(1.123,2.447),(.817,2.608),(.495,2.834),(.223,3.083),(.043,3.262)]
 for j,(r,z) in enumerate(prof):
  for k in range(11):
   t=a+tau*(k/10-.5)/16;v=sin(pi*k/10)
   vs.append(((r+.029*v)*cos(t),(r+.029*v)*sin(t),z+.048*v))
   if j*k:
    u=j*11+k;fs.append((u-12,u-11,u,u-1))
 mesh('Striped canopy',vs,fs,[berry,iv,pink,iv][i%4])
 line('Cording',[vs[j*11] for j in range(len(prof))],.015,gold,soft=True)
 ball('Scallop',(1.643*cos(a),1.643*sin(a),1.977),(.099,.33,.196),iv,(0,0,a))
 bead('Canopy light',(1.745*cos(a),1.745*sin(a),1.952),.061,lit)
 for j in (0,1,2):
  u=a+tau*j/48;bead('Footlight',(1.741*cos(u),1.741*sin(u),-.204),.036,lit)
 for j in range(5):
  u=a+(j-2)*.069;bead('Pearl trim',(1.727*cos(u),1.727*sin(u),1.829+.027*(j-2)**2),.029,gold)
rod('Flag pole',(0,0,3.12),(0,0,3.766),.032,gold)
ball('Crown',(0,0,3.197),.151,gold);star('North star',(0,0,3.818),.197,lit)
shape('Pennant',(0,0,3.534),[(.026,.14),(.289,.183),(.65,.072),(.486,-.018),(.538,-.143),(.268,-.064),(.026,-.101)],.047,berry)
light('Carousel glow',(0,-.666,1.626),'FFC579',24,.39)
# Candy machine
group('06 / Landmark • Lucky capsule');root('Capsule_Base',(-4.316,-1.906,.052),(0,0,.25))
lathe('Dispenser',Z,[(.702,0),(.745,.04),(.745,.141),(.71,.174),(.656,.22),(.581,.782),(.618,.881),(.699,.942),(.69,1.04)],berry,N=64)
for r,z,m in [(.735,.138,gold),(.696,.977,gold),(.643,1.035,iv),(.474,2.293,gold)]:tor('Trim',(0,0,z),r,.035,m)
cyl('Coin dial',(0,-.63,.628),.256,.14,iv,X,.024)
cyl('Coin rim',(0,-.713,.628),.209,.058,gold,X)
box('Capsule_Knob',(0,-.794,.628),(.372,.136,.103),chrome,.049,(0,-.29,0))
box('Pick up',(0,-.705,.239),(.451,.082,.19),plum,.04)
ball('Acrylic globe',(0,0,1.644),(.817,.817,.811),glass,N=56)
for k in range(4):
 for j in range([7,10,10,7][k]):
  t=tau*j/[7,10,10,7][k]+k*1.25;r=[.374,.548,.553,.4][k];x,y=r*cos(t),r*sin(t);z=1.247+k*.282+random.uniform(-.048,.047)
  m=random.choice(pal);ball('Capsule',(x,y,z),.173,m,N=16);tor('Seam',(x,y,z),.169,.013,milk,(random.random(),random.random(),0),24,6)
lathe('Lid',(0,0,2.266),[(.483,0),(.493,.074),(.415,.142),(.178,.203),(.05,.212)],pink)
heart('Candy finial',(0,0,2.589),.155,red)

# Console • stepped keys
group('07 / Input • Keepsakes');root('Keyboard',(0,-2.393,.245),(.099,0,-.042))
box('Base',Z,(4.336,1.477,.261),pink,.114)
box('Top plate',(0,0,.078),(4.298,1.43,.235),iv,.104)
box('Key well',(0,0,.186),(4.055,1.221,.04),seam,.019)
for j in range(4):
 for i in range(14):
  if j==0 and i in range(5,10):continue
  sp=(j==0 and i==4);x=.284*(i-6.5)+(.71 if sp else 0);y=.294*(j-1.5)
  m=pink if sp else [mint,butter,blue,berry][j] if i==0 or i==13 else (blush if j==3 else milk)
  w=1.67 if sp else .261
  box('Keycap',(x,y,.266),(w,.266,.155),m,.044)
  if not sp and j>0:
   char=['','ASDFGHJKLZXCVB','QWERTYUIOPNM01','1234567890+-*/'][j][i]
   text('Glyph',char,(x,y,.345),.106,seam,Z)
  if sp:heart('Space heart',(x,y,.347),.086,red,(pi/2,0,0))
P=None;root('Mouse',(2.883,-2.444,.061),(0,0,-.305))
ball('Mouse base',(0,0,.135),(.368,.541,.155),pink,N=36)
ball('Mouse shell',(0,0,.208),(.367,.54,.211),iv,N=36)
ball('Wheel',(0,.23,.397),(.043,.12,.044),berry)
line('Scroll',[(0,.26,.396),(0,.434,.335),(0,.533,.21)],.013,seam,soft=True)
line('Cable',[(0,.466,.169),(0,.863,.122),(-.564,1.105,.082),(-1.17,.926,.089),(-1.529,1.67,.148)],.035,pink,soft=True)
# Ambient sets
group('90 / Studio')
S.world=b.data.worlds.new('Ice cream sky');S.world.use_nodes=True
bg=S.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=color('CCD9FF');bg.inputs[1].default_value=.224
light('Softbox • apricot',(-6,-6,11),'FFE7CA',1350,4.1,(0,0,2))
light('Bounce • cool',(7,-3,6),'B5DFFF',590,5,(0,0,2.5))
light('Rim • pink',(1,4.2,8.3),'FF9DB4',2100,3.5,(0,0,2.8))
light('Front card',(-.5,-7.6,4),'FFE3ED',106,4,(0,0,2.5))
light('Portal spill',(0,-1.58,3.04),'FFBA91',8,.66)
def cam(n,loc,focus,lens,ap):
 d=b.data.cameras.new(n);o=link(b.data.objects.new(n,d),loc);o.rotation_euler=(Vector(focus)-Vector(loc)).to_track_quat('-Z','Y').to_euler();d.lens=lens;d.dof.use_dof=True;d.dof.focus_distance=(Vector(focus)-Vector(loc)).length-(.58 if lens==69 else .65);d.dof.aperture_fstop=ap;d.dof.aperture_blades=8
 return o
cams={'main':cam('01 • Entry',(0,-24.8,7.72),(0,-.12,2.32),53.15,.294),'side':cam('02 • West',(-11.9,-21.8,10.21),(0,0,2.22),51,.243),'macro':cam('03 • Toggle',(4.75,-6.39,2.91),(1.35,-1.29,1.19),69,.87)}
S.camera=cams['main']
# DECOR

# Bear • sewn velour, sitting on the case
group('08 / Sleepy mascot');root('Bear',(-1.727,-.575,5.265),(0,-.16,-.1))
cocoa=material('29 • Biscuit velvet','D99F79',.76,grain=55)
cocoa.node_tree.nodes.get('Principled BSDF').inputs['Sheen Weight'].default_value=.39
ball('Body',(0,0,.33),(.379,.29,.392),cocoa,N=32)
ball('Belly',(0,-.21,.306),(.267,.139,.273),fur)
for k in [-1,1]:
 ball('Paw',(k*.313,-.305,.099),(.188,.211,.19),cocoa,N=24)
 ball('Pad',(k*.313,-.478,.105),(.119,.047,.114),fur)
 ball('Arm',(k*.327,-.171,.414),(.127,.157,.224),cocoa,(0,-k*.47,0))
ball('Head',(0,-.086,.824),(.532,.429,.459),cocoa,N=36)
for k in [-1,1]:
 ball('Ear',(k*.382,-.055,1.133),(.202,.149,.19),cocoa,N=24)
 ball('Inner ear',(k*.392,-.165,1.133),(.132,.064,.126),blush)
 ball('Bead eye',(k*.213,-.473,.853),(.041,.037,.052),plum)
 bead('Eye sheen',(k*.213-.01,-.509,.873),.012,milk)
 ball('Rouge',(k*.317,-.431,.749),(.067,.019,.036),pink)
 ball('Bow loop',(k*.103,-.376,.453),(.115,.072,.081),red,(0,-k*.37,0))
ball('Bow tie',(0,-.42,.454),.068,berry)
ball('Muzzle',(0,-.482,.735),(.173,.085,.124),fur,N=24)
ball('Nose',(0,-.564,.773),(.065,.033,.042),plum)
for i in [-1,1]:line('Smile',[(0,-.566,.759),(0,-.568,.708),(.053*i,-.555,.689),(.084*i,-.551,.711)],.008,plum,soft=True)
# Helium bouquet
group('09 / Levitation • Balloon strings')
pearl=[]
for c in ['FF779F','FFE38F','6FD7E0','E4AEF3','FFB9C5']:
 t=material('Pearlescent latex',c,.29,.22,0,.36);pearl.append(t)
def balloon(loc,r,idx,angle,end):
 x,y,z=loc;d=.73*r
 o=lathe('Helium',loc,[(d*rr,r*zz) for rr,zz in [(.068,-1.09),(.103,-1.04),(.22,-.953),(.49,-.75),(.802,-.45),(.968,-.154),(1,.145),(.976,.358),(.883,.588),(.71,.784),(.49,.91),(.274,.974),(.084,1)]],pearl[idx],(0,angle,0),40)
 a=x-1.06*r*sin(angle);k=z-1.06*r*cos(angle)
 lathe('Knot',(a,y,k),[(.063,-.105),(.023,-.037),(.042,.016)],pearl[idx],N=18)
 tx,ty,tz=end
 line('Tether',[(a,y,k-.076),((a+tx)*.5+.16,y+.04,(k+tz)/2),end],.012,iv,soft=True)
 line('Curl',[(a+.062*sin(.61*i),y+.066*cos(.61*i),k-.092-.042*i) for i in range(19)],.014,gold)
for pos,r,idx,angle in [((3.387,1.59,5.778),.781,0,-.233),((4.635,2.18,5.306),.672,1,.226),((4.074,.936,4.906),.591,2,.134),((2.792,1.94,4.818),.572,3,-.33),((5.583,2.22,4.597),.44,4,.42)]:
 balloon(pos,r,idx,angle,(3.543,.932,.483))
# Postcards defying gravity
def letter(pos,size,rot):
 global P
 old=P;o=root('Floating mail',pos,rot);o.scale=(size,)*3
 box('Cotton paper',Z,(1.0,.084,.63),paper,.041)
 for k in [-1,1]:
  rod('Fold',(k*.47,-.047,-.278),(0,-.05,.054),.01,blush)
  rod('Edge',(k*.472,-.058,.277),(0,-.072,-.053),.013,honey)
 heart('Wax seal',(0,-.1,-.058),.113,red)
 P=old
letter((3.453,-1.248,3.736),.808,(.143,-.266,-.27))
letter((-3.408,-1.346,2.649),.61,(-.126,.346,.234))
letter((4.063,-2.834,.299),.695,(-1.23,.04,.257))
# Floating jelly lanterns
def jelly(loc,s):
 global P
 old=P;o=root('Jellyfish',loc,(.04,.176,-.07));o.scale=(s,)*3
 lathe('Opaline bell',Z,[(.643,0),(.64,.182),(.592,.341),(.478,.51),(.316,.62),(.124,.69),(.027,.694)],glass,N=40)
 ball('Bell light',(0,0,.124),(.568,.547,.424),blush,N=32)
 for k in range(12):
  a=tau*k/12
  ball('Ruffle',(.524*cos(a),.524*sin(a),.04),(.146,.139,.115),[pink,iv,blue][k%3],N=16)
  if k%2:continue
  line('Filament',[(.415*cos(a)+.089*sin(t*.37+a)-.00032*t*t,.415*sin(a)+.068*sin(t*.5),-.047*t*(1+.28*cos(a*2))) for t in range(28)],.021,[milk,gold,blush][(k//2)%3])
 for k in range(3):
  line('Ribbon',[(.2*(k-1)+.073*sin(t*.486+k*2)-.00034*t*t,-.131*cos(t*.42),-.049*t) for t in range(25-k*3)],.043,[mint,berry,milk][k],soft=True)
 P=old
jelly((-6.732,-.427,4.695),.681);jelly((6.921,-.37,3.881),.542)
# A little removable charm
group('10 / Trinkets')
for k in range(14):
 t=k/13
 bead('Ball chain',(2.525+.16*sin(t*pi),-1.128-.147*t,5.129-.766*t),.031,gold)
tor('Jump ring',(2.526,-1.294,4.366),.08,.021,gold,X,32)
heart('Charm • glass jam',(2.531,-1.337,4.116),.221,red,(0,.15,.22))
star('Sugar',(2.474,-1.403,4.169),.076,lit)
flower((-2.579,-1.145,1.49),.173)
flower((-2.692,-1.139,1.867),.106)
for x,y,z,r in [(-5.38,-1.929,.211,.164),(-3.254,-2.363,.217,.165),(-2.844,-2.645,.17,.118),(3.486,-2.91,.183,.132),(5.51,-1.647,.198,.151),(-2.655,-2.38,.218,.169),(3.496,-2.414,.258,.212)]:
 ball('Gumball',(x,y,z),r,random.choice(pal))
# Sky cyclorama, gently pearl shaded, invisible to bounce rays
group('91 / Sky • cotton sea')
sky=material('Cyclorama','BCD8F3')
nt=sky.node_tree;ns=nt.nodes
em=ns.new('ShaderNodeEmission');em.location=(0,300);em.inputs[1].default_value=1.19
cr=ns.new('ShaderNodeValToRGB');cr.location=(-310,300)
ram=cr.color_ramp;ram.interpolation='EASE';ram.elements[0].color=color('F9C4D9');ram.elements[1].color=color('409DD9')
for t,c in [(.31,'FFE7D3'),(.56,'FFD1EC'),(.84,'8ED5FD')]:ram.elements.new(t).color=color(c)
tex=ns.new('ShaderNodeNewGeometry');sep=ns.new('ShaderNodeSeparateXYZ');rng=ns.new('ShaderNodeMapRange')
rng.inputs[1].default_value=-21;rng.inputs[2].default_value=6
tex.location=(-1000,300);sep.location=(-800,300);rng.location=(-600,300)
for a,bp in [(tex.outputs['Position'],sep.inputs[0]),(sep.outputs[2],rng.inputs[0]),(rng.outputs[0],cr.inputs[0]),(cr.outputs[0],em.inputs[0]),(em.outputs[0],ns.get('Material Output').inputs[0])]:nt.links.new(a,bp)
o=ball('Gradient dome',(0,0,0),54,sky,N=64)
o.visible_shadow=False;o.visible_diffuse=False;o.visible_glossy=False
def puff(x,y,z,r,m):
 for k in range(7):
  t=k*tau/7
  ball('Cumulus',(x+r*.772*cos(t),y+sin(t)*r*.417,z+r*(.17*sin(t)+random.uniform(-.21,.18))),(r*random.uniform(.577,.865),r*.75,r*random.uniform(.38,.75)),m,N=24)
 ball('Cumulus',(x,y,z+.23*r),(r*.828,r*.83,r*.849),m,N=24)
for i in range(14):
 x=-17+i*2.66
 puff(x,random.uniform(6,10),random.uniform(-1.48,.2),random.uniform(1.73,2.601),cloud if i%2 else haze)
for pos in [(-8.6,4,.312,1.41),(8.09,4.47,.905,1.857),(-10.331,6.8,3.35,1.05),(9.928,6.02,3.17,1.25),(8.252,7.3,5.04,.786),(-5.74,8.62,5.85,.495),(-9.8,-.732,-1,1.95),(9.94,-.88,-.93,1.88)]:puff(*pos,cloud)
for x,y,z,r in [(-6.823,-1.744,2.813,.248),(-5.63,-.862,5.798,.252),(-3.58,.137,5.943,.14),(-.64,1,5.981,.22),(1.869,-.25,5.638,.136),(6.214,0,5.815,.201),(5.8,-1.738,3.928,.093),(6.667,-1.417,2.626,.249),(-5.83,-2.463,1.021,.142),(4.141,-1.928,3.492,.132),(2.748,-1.92,2.351,.096),(-2.091,-1.401,3.319,.07)]:
 star('Glint',(x,y,z),r,lit)
 bead('Dust',(x+r*.981,y,z+r*.862),r*.139,bright)
for x,y,z,r in [(-6.072,-2.094,1.658,.381),(-3.257,-1.042,4.725,.27),(-.164,.143,5.786,.229),(1.121,.728,6.114,.377),(6.154,-1.716,1.766,.463),(6.872,.16,5.118,.304),(-6.932,.53,5.992,.134),(2.973,-1.57,3.07,.135)]:
 ball('Bubble',(x,y,z),r,bubble,N=32)
 line('Bubble glint',[(x+r*.882*cos(t),y-.477*r,z+r*.882*sin(t)) for t in [1.866+i*.067 for i in range(10)]],r*.023,milk)
 bead('Bubble dot',(x-.797*r,y-.448*r,z+.389*r),.057*r,milk)

# Beyond the last pair of doors
group('11 / Afterglow • Threshold')
P=b.data.objects['Passage']
for i in range(5):
 box('Stair',(0,7.77+.191*i, -1.23*H(7.77+.191*i)+.034*i),(.881,.208,.089),iv,.012)
 box('Stair nosing',(0,7.67+.191*i,-1.23*H(7.77+.191*i)+.034*i+.028),(.856,.016,.018),gold,.004)
for i in range(3):
 r=.316+i*.039
 line('Arched sun gate',[(-r,8.649,-.379)]+[(r*cos(t),8.649,.012+r*sin(t)) for t in [pi-pi*j/40 for j in range(41)]]+[(r,8.649,-.379)],.031,[gold,pink,iv][i])
for sgn in (-1,1):
 shape('Spandrel',(0,8.74,0),[(sgn*.627,-.557),(sgn*.627,.6),(0,.6)]+[(sgn*.33*sin(t),.012+.33*cos(t)) for t in [pi*j/40 for j in range(21)]]+[(sgn*.33,-.557)],.045,mint,.003)
 for i,y in enumerate([.61,2.11,3.62,4.95,6.11]):
  h=H(y)
  for z in (-1.07,-.24,.942):
   line('Hall moulding',[(sgn*1.244*H(a),a,z*H(a)) for a in [y,y+1.32*h]],.026*h,iv)
 for j in range(3):
  bead('Door rivet',(sgn*1.046,.441,.04+j*.105),.015,gold)
b.data.objects['Dawn'].data.materials[0]=material('30 • Sunset','FFCA7B',.46,0,3.7)
for i in range(33):
 t=random.uniform(0,tau);r=random.uniform(.88,1.24);bead('Pollen',(r*cos(t),-.194+random.random()*.596,r*sin(t)),random.uniform(.007,.024),bright)
for i in range(10):
 t=tau*i/10+.14;star('Threshold sparkle',(1.17*cos(t),-.29,1.17*sin(t)),random.uniform(.031,.071),bright,4,(0,.18,0))
# The inside of the screen: star field on a curved tinted lens
P=None
for s in (-1,1):
 for i in range(33):
  x=random.uniform(1.29,2.196);z=random.uniform(-1.349,1.28)
  if x*x+z*z<2.84:continue
  bead('Scintilla',(s*x,-1.082,cz+z),random.uniform(.006,.017),random.choice([milk,lit,blue]))
 for i,(u,v,q) in enumerate([(1.47,1.879,.059),(1.786,1.969,.127),(2.142,1.92,.041)]):
  star('Twilight',(s*u,-1.091,v),q,lit,4)
shape('Glass catchlight',(-1.907,-1.09,4.034),[(-.219,.056),(-.184,.264),(.023,.39),(.325,.39),(.219,.351),(.072,.326),(-.04,.298),(-.168,.176)],.012,glass,.003)
light('Backlight • pool',(0,3.34,5.44),'73DFFF',195,2.33,(0,-.48,1.6))
light('Halo • side',(-4.633,-.71,2.986),'FFCCA5',19,.68)
light('Haze • horizon',(-2.7,2.18,3.1),'FFC9C1',288,7,(0,8,1))
light('Edge • glint',(7,-6,8),'FFF2E1',237,2.81,(1,0,2.2))
# Soft framing at the near focal plane
for s in (-1,1):
 puff(s*6.48,-6.48,-.164,1.024,haze)
for x,y,z,r in [(-5.192,-7.47,1.38,.45),(5.627,-6.16,1.268,.532),(-6.89,-3.83,4.55,.21)]:
 ball('Bokeh',(x,y,z),r,bubble,N=32)
# A subtle glow, in scene linear space
def bloom():
 nt=b.data.node_groups.new('Pearl bloom','CompositorNodeTree');S.compositing_node_group=nt
 nt.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
 src=nt.nodes.new('CompositorNodeRLayers');gl=nt.nodes.new('CompositorNodeGlare');outp=nt.nodes.new('NodeGroupOutput')
 src.location=(-360,0);outp.location=(260,0)
 gl.inputs['Type'].default_value='Fog Glow';gl.inputs['Quality'].default_value='High';gl.inputs['Threshold'].default_value=1.72;gl.inputs['Strength'].default_value=.355;gl.inputs['Size'].default_value=.269
 nt.links.new(src.outputs['Image'],gl.inputs['Image']);nt.links.new(gl.outputs['Image'],outp.inputs[0])
bloom()
def shot(key,path,width,samples):
 S.camera=cams[key];S.render.filepath=str(out/(path+'.png'));S.render.resolution_percentage=100
 S.render.resolution_x=width;S.render.resolution_y=int(width*9/16);S.cycles.samples=samples
 print('Rendering',path,width,samples,flush=True);b.ops.render.render(write_still=True)
if 'draft' in flags:
 shot('main','../work/test_main',960,6)
if 'sidecheck' in flags:
 shot('side','../work/test_side',800,5);shot('macro','../work/test_macro',800,5)

def setup(width=2560,samples=48):
 S.camera=cams['main'];S.render.filepath='//park_hub.png';S.render.resolution_percentage=100
 S.render.resolution_x=width;S.render.resolution_y=width*9//16;S.cycles.samples=samples
 S.render.use_file_extension=True
 for screen in b.data.screens:
  for area in screen.areas:
   if area.type=='VIEW_3D':
    sp=area.spaces.active;sp.overlay.show_overlays=False;sp.clip_end=500;sp.shading.color_type='MATERIAL';sp.shading.show_cavity=True;sp.shading.cavity_type='WORLD'
    sp.region_3d.view_perspective='CAMERA';sp.region_3d.view_camera_zoom=7.0
def save(name):
 b.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=True,copy=True)
if 'white' in flags:
 setup(1920,32)
 changes=[];sources=[];seen=set()
 for o in S.objects:
  if o.type=='LIGHT':
   sources.append((o.data,o.data.color[:]))
   o.data.color=(1,.973,.933)
  if o.type not in {'FONT','MESH','CURVE'} or o.data in seen:continue
  seen.add(o.data)
  for i,t in enumerate(o.data.materials):
   if t in [glass,bubble,bright,lit,led,sky]:continue
   changes.append((o.data,i,t));o.data.materials[i]=shade if t in [plum,seam,navy,teal] else clay
 bg.inputs[0].default_value=color('DADFF1');oldsky=[e.color[:] for e in ram.elements]
 for e in ram.elements:e.color=color('B9C3D1')
 S.render.filepath='//white_model.png'
 save('white_model')
 shot('main','white_model',1920,32)
 for d,i,t in changes:d.materials[i]=t
 for d,c in sources:d.color=c
 bg.inputs[0].default_value=color('CCD9FF')
 for e,c in zip(ram.elements,oldsky):e.color=c
if 'main' in flags:
 setup();save('park_hub')
 shot('main','park_hub',2560,52)
if 'side' in flags:shot('side','three_quarter',1920,40)
if 'macro' in flags:shot('macro','detail',1920,48)

if 'mobile' in flags:
 setup()
 S.camera.data.lens=79
 S.render.resolution_x=1080;S.render.resolution_y=1920;S.cycles.samples=32
 S.render.filepath=str(out/'mobile.png')
 b.ops.render.render(write_still=True)


# Optional review GLB. Merge only static children inside each motion group.
# All conversions below live in memory; they do not modify either saved project.
if 'glb' in flags:
 import numpy as np
 from mathutils import Matrix
 from collections import defaultdict
 setup()
 src=[o for o in S.objects if o.users_collection[0].name[:2] not in {'90','91'} and o.type in {'MESH','FONT','CURVE'}]
 moving={'CRT_Power','CRT_Select','CRT_Back','CRT_Next','Capsule_Knob'}
 pivots={o.name:o for o in S.objects if o.type=='EMPTY' or o.name in moving}
 def parent(o):
  if o.name in pivots:return o.name
  if o.name=='Power emblem':return 'CRT_Power'
  return o.parent.name if o.parent else 'Park_Details'
 def simplified(m):
  bs=m.node_tree.nodes.get('Principled BSDF')
  if bs:
   for inp in ('Normal','Alpha'):
    for link0 in list(bs.inputs[inp].links):m.node_tree.links.remove(link0)
   if m in (glass,bubble):bs.inputs['Alpha'].default_value=.235
  m.use_backface_culling=False
 for m in list(b.data.materials):
  if m.node_tree:simplified(m)
 unit={}
 for o in src:
  if o.type=='CURVE':
   d=o.data;d.bevel_resolution=0 if d.bevel_depth<.036 else 1;d.resolution_u=5
  elif o.type=='FONT':
   o.data.bevel_depth=0;o.data.resolution_u=3
  elif o.type=='MESH':
   for mod in o.modifiers:
    if mod.type=='BEVEL':mod.segments=min(3 if mod.width>.065 else 2,mod.segments)
   m=o.data.materials[0] if len(o.data.materials)>0 else None
   if o.data in balls.values():
    count=8 if max(o.scale)<.09 else (12 if max(o.scale)<.26 else 20)
    if (count,m) not in unit:
     unit[count,m]=ball('LODSource',Z,1,m,N=count).data
    o.data=unit[count,m]
 b.context.view_layer.update()
 dg=b.context.evaluated_depsgraph_get()
 mw={n:o.matrix_world.copy() for n,o in pivots.items()};mw['Park_Details']=Matrix.Identity(4)
 groups=defaultdict(list)
 for o in src:
  ev=o.evaluated_get(dg);d=ev.to_mesh()
  if not d or not d.polygons:ev.to_mesh_clear();continue
  name=parent(o);mat=d.materials[0]
  matx=np.array(mw[name].inverted()@ev.matrix_world,dtype=np.float32)
  pos=np.empty(len(d.vertices)*3,dtype=np.float32);d.vertices.foreach_get('co',pos)
  pos=pos.reshape(-1,3)@matx[:3,:3].T+matx[:3,3]
  d.calc_loop_triangles()
  tri=np.empty(len(d.loop_triangles)*3,dtype=np.int32);d.loop_triangles.foreach_get('vertices',tri)
  smooth=np.empty(len(d.loop_triangles),dtype=np.bool_);d.loop_triangles.foreach_get('use_smooth',smooth)
  groups[name,mat].append((pos,tri,smooth))
  ev.to_mesh_clear()
 print('Batches',len(groups),flush=True)
 # Collection built from the final evaluated surface, with original local pivots
 group('92 / GLB only')
 b.ops.object.select_all(action='DESELECT')
 nodes={}
 for name in mw:
  if name in pivots:pivots[name].name='Source.'+name
  nodes[name]=link(b.data.objects.new(name,None),Z);nodes[name].select_set(True)
 for name,orig in pivots.items():
  if orig.parent:
   par=orig.parent.name.removeprefix('Source.')
   nodes[name].parent=nodes[par];nodes[name].matrix_basis=mw[par].inverted()@mw[name]
  else:nodes[name].matrix_basis=mw[name]
 for (name,mat),data in groups.items():
  faces=[];start=0
  for pts,tri,smooth in data:faces.append(tri+start);start+=len(pts)
  r=mesh(name+'_'+mat.name,np.vstack([v[0] for v in data]).tolist(),np.concatenate(faces).reshape(-1,3).tolist(),mat,smooth=False)
  r.data.polygons.foreach_set('use_smooth',np.concatenate([v[2] for v in data]));r.data.update()
  r.parent=nodes[name];r.select_set(True)
 b.context.view_layer.update()
 b.ops.export_scene.gltf(filepath=str(out/'park_hub.glb'),export_format='GLB',use_selection=True,export_yup=True,export_cameras=False,export_lights=False,export_texcoords=False,export_animations=False)
 print('Exported review GLB',flush=True)

