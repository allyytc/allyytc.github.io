"""The living room straight from above with its ceiling lifted off, for the house map: blender -b -P scripts/rooms/plan.py -- <out.png> [width]"""
import sys, os
A = sys.argv[sys.argv.index('--') + 1:]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.argv = ['plan', '--', 'none']
import living as L
from kit import *
reset(); [f() for f in (L.shell, L.furniture, L.things)]; L.lights()
s = bpy.context.scene; c = bpy.data.cameras.new('Plan'); c.type = 'ORTHO'; wide = L.X1 - L.X0 + .9; deep = L.Z1 - L.Z0 + .9; c.ortho_scale = max(wide, deep); o = bpy.data.objects.new('Plan', c); s.collection.objects.link(o); s.camera = o
# Everything above head height is cut away for the eye only: the ceiling still holds the light in.
c.clip_start = 20 - 2.32; c.clip_end = 40; o.location = ((L.X0 + L.X1) / 2, -(L.Z0 + L.Z1) / 2, 20); o.rotation_euler = (0, 0, 0)
w = int(A[1]) if len(A) > 1 else 1100; s.render.resolution_x = w; s.render.resolution_y = round(w * deep / wide); s.render.resolution_percentage = 100
look(A[0], 40)
