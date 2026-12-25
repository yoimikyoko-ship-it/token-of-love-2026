import bpy as b
from pathlib import Path
p=Path(__file__).resolve().parent
b.ops.wm.open_mainfile(filepath=str(p/'park_hub.blend'))
S=b.context.scene
for o in S.objects:
 if o.type not in ('LIGHT','CAMERA') and not o.users_collection[0].name.startswith('91'):o.hide_render=True
S.camera.data.lens=46; S.camera.data.dof.aperture_fstop=.14
S.render.resolution_x=1920;S.render.resolution_y=1200;S.cycles.samples=8
S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=94;S.render.filepath=str(p.parent/'public'/'sky.jpg')
b.ops.render.render(write_still=True)
