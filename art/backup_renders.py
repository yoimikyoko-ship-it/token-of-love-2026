import bpy as b
from pathlib import Path
from mathutils import Vector
from math import radians
folder=Path(__file__).resolve().parent
dest=folder.parent/'public'/'postcards'
dest.mkdir(exist_ok=True)
for file,targets in [('park_hub',['Ferris_Base','Carousel_Base','Capsule_Base']),('rides',['Turnstile','Gauge','ClawMachine','Collection','Receiver','Oracle','Post','Printer'])]:
 b.ops.wm.open_mainfile(filepath=str(folder/(file+'.blend')))
 scene=b.context.scene
 scene.render.engine='CYCLES'
 scene.cycles.samples=12
 scene.cycles.use_denoising=True
 scene.cycles.device='GPU'
 try:
  p=b.context.preferences.addons['cycles'].preferences;p.compute_device_type='CUDA';p.refresh_devices()
  for d in p.devices:d.use=d.type=='CUDA'
 except:scene.cycles.device='CPU'
 scene.render.resolution_percentage=100;scene.render.resolution_x=580;scene.render.resolution_y=580
 scene.render.film_transparent=True
 scene.render.image_settings.file_format='WEBP';scene.render.image_settings.color_mode='RGBA';scene.render.image_settings.quality=92
 scene.use_nodes=False
 scene.render.use_compositing=False
 for ob in scene.objects:ob.hide_render=True
 cam=b.data.objects.new('PortraitCam',b.data.cameras.new('Lens'))
 scene.collection.objects.link(cam);cam.data.type='ORTHO';scene.camera=cam
 if not scene.world:scene.world=b.data.worlds.new('Sky')
 scene.world.use_nodes=True
 bg=scene.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.84,.87,1,1);bg.inputs[1].default_value=.65
 lights=[]
 for k,xyz,w,c in [('sun',(-1,-1.2,1.75),75,(1,.89,.8)),('sky',(1.4,-1,.85),42,(.77,.9,1)),('rim',(.2,.9,1.1),75,(1,.82,.91))]:
  ob=b.data.objects.new(k,b.data.lights.new(k,'AREA'));scene.collection.objects.link(ob);ob.data.color=c;lights.append((ob,Vector(xyz),w))
 for name in targets:
  root=b.data.objects.get(name)
  if not root:print('missing',name,flush=True);continue
  objects=[ob for ob in root.children_recursive if ob.type in ('MESH','CURVE','FONT','SURFACE')]
  points=[o.matrix_world@Vector(pt) for o in objects for pt in o.bound_box]
  if not points:print('empty',name,flush=True);continue
  def bound(f):return Vector([f(pt[i] for pt in points) for i in range(3)])
  center=(bound(min)+bound(max))/2
  scale=max(bound(max)-bound(min))
  for ob in objects:ob.hide_render=False
  cam.data.ortho_scale=scale*1.12
  cam.location=center+Vector((-.38,-2.4,.42))*scale;cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
  for ob,v,w in lights:
   ob.location=center+v*scale;ob.data.size=scale*1.4;ob.data.energy=w*scale*scale;ob.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler()
  scene.render.filepath=str(dest/(name+'.webp'))
  print('Backup view',name,len(objects),flush=True);b.ops.render.render(write_still=True)
  for ob in objects:ob.hide_render=True

