"""Build and export the portfolio workstation using Blender's Python API."""
import bpy, math
from pathlib import Path
from mathutils import Vector
root = Path(__file__).resolve().parents[1]
out = root / "public/models"
bpy.ops.wm.read_factory_settings(use_empty=True)
def material(name, color, metal=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    node=m.node_tree.nodes.get("Principled BSDF")
    node.inputs["Base Color"].default_value=(*color,1)
    node.inputs["Roughness"].default_value=.38
    node.inputs["Metallic"].default_value=metal
    return m
cream=material("Porcelain",(.8,.79,.72)); dark=material("Graphite",(.035,.049,.047))
glass=material("CRT glass",(.024,.058,.052),.18); key=material("Warm ivory",(.72,.71,.65))
orange=material("Vermilion",(.98,.14,.032)); phosphor=material("Phosphor",(.47,.95,.63))
def box(name,pos,dim,mat,r=.04):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    obj=bpy.context.object;obj.name=name;obj.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.data.materials.append(mat)
    mod=obj.modifiers.new("Machined edges","BEVEL");mod.width=r;mod.segments=4
    obj.modifiers.new("Face normals","WEIGHTED_NORMAL")
    return obj
box("Monitor housing",(0,0,2.1),(3.28,1.87,2.62),cream,.20)
box("Inset bezel",(0,-.927,2.20),(2.91,.22,2.12),dark,.15)
box("Glass",(0,-1.04,2.20),(2.68,.12,1.91),glass,.12)
def text(body,pos,size,mat):
    bpy.ops.object.text_add(location=pos,rotation=(math.pi/2,0,0))
    o=bpy.context.object;o.data.body=body;o.data.size=size;o.data.extrude=.002;o.data.materials.append(mat)
    bpy.ops.object.convert(target='MESH')
text("> hello, world_",(-1.12,-1.11,2.50),.31,phosphor)
text("YM / SYSTEM READY",(-1.11,-1.11,1.55),.14,phosphor)
for i,w in enumerate([1.47,1.04,1.68,.75]):
    box("Console trace",(-1.08+w/2,-1.108,2.24-i*.105),(w,.015,.027),phosphor,.005)
for i in range(12):box("Side vent",(1.64,-.47+i*.09,2.6),(.02,.046,.53),dark,.018)
box("Monitor foot",(0,.02,.77),(1.63,1.18,.35),dark)
box("Desktop chassis",(0,-.06,.37),(3.9,2.36,.68),cream,.12)
box("Disk slot",(.88,-1.25,.41),(1.04,.03,.12),dark)
box("Power lamp",(-1.5,-1.25,.39),(.18,.04,.12),orange)
box("Keyboard tray",(0,-2.13,.16),(3.88,1.27,.26),cream,.09)
for r in range(4):
    for c in range(12):
        if r==3 and 2<=c<=8:continue
        box("Keycap",(-1.66+c*.30,-1.69-r*.28,.33),(.255,.225,.12),orange if c==11 else key,.026)
box("Space bar",(-.16,-2.53,.33),(2.06,.225,.12),key,.036)
bpy.ops.wm.save_as_mainfile(filepath=str(root/"tools/workstation.blend"),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/"workstation.glb"),export_apply=True)
scene=bpy.context.scene
scene.render.engine="CYCLES";scene.cycles.samples=12;scene.cycles.use_denoising=True
def aim(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(5,-9,5.1));cam=bpy.context.object;aim(cam,(0,-.6,1.55));cam.data.type='ORTHO';cam.data.ortho_scale=6.0;scene.camera=cam
scene.world=bpy.data.worlds.new("Studio");scene.world.color=(.55,.55,.55)
for loc,power,size in [((-4,-5,7),650,5),((4,-2,6),450,4),((2,5,6),600,4)]:
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,1))
scene.render.resolution_x=820;scene.render.resolution_y=660;scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.render.filepath=str(out/"workstation.png")
bpy.ops.render.render(write_still=True)
# A companion archive disk for the career timeline.
for obj in list(scene.objects):
    if obj.type == "MESH": bpy.data.objects.remove(obj, do_unlink=True)
box("Disk shell",(0,0,1.65),(3.15,.23,3.15),dark,.12)
box("Metal shutter",(.18,-.135,2.67),(1.85,.08,.96),cream,.045)
box("Shutter opening",(.64,-.19,2.69),(.28,.025,.65),glass,.018)
box("Paper label",(0,-.145,1.17),(2.60,.035,1.52),cream,.06)
box("Label stripe",(0,-.17,1.75),(2.52,.025,.18),orange,.025)
text("SOURCE / YM",(-1.10,-.19,1.40),.255,dark)
text("Engineering archive",(-1.10,-.19,.99),.155,dark)
for j in range(2):box("Ruled label",(0,-.172,.75-j*.16),(2.18,.018,.014),dark,.002)
box("Write protect",(-1.29,-.14,.40),(.20,.04,.22),cream,.025)
bpy.ops.object.select_all(action="DESELECT")
for obj in scene.objects:
    if obj.type=="MESH": obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/"archive-disk.glb"),use_selection=True,export_apply=True)
bpy.ops.wm.save_as_mainfile(filepath=str(root/"tools/archive-disk.blend"),compress=True)
scene.render.filepath=str(out/"archive-disk.png")
bpy.ops.render.render(write_still=True)
