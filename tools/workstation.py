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

def cylinder(name,pos,radius,depth,mat,axis="Z"):
    rotation={"Z":(0,0,0),"Y":(math.pi/2,0,0),"X":(0,math.pi/2,0)}[axis]
    bpy.ops.mesh.primitive_cylinder_add(vertices=36,radius=radius,depth=depth,location=pos,rotation=rotation)
    obj=bpy.context.object;obj.name=name;obj.data.materials.append(mat)
    bevel=obj.modifiers.new("Rim","BEVEL");bevel.width=min(.014,depth*.2,radius*.18);bevel.segments=2
    obj.modifiers.new("Normals","WEIGHTED_NORMAL")
    return obj

def cable(name,points,mat,r=.025):
    curve=bpy.data.curves.new(name,'CURVE');curve.dimensions='3D';curve.bevel_depth=r;curve.bevel_resolution=3
    path=curve.splines.new('BEZIER');path.bezier_points.add(len(points)-1)
    for node,point in zip(path.bezier_points,points):
        node.co=point;node.handle_left_type='AUTO';node.handle_right_type='AUTO'
    obj=bpy.data.objects.new(name,curve);bpy.context.collection.objects.link(obj);obj.data.materials.append(mat)
    bpy.context.view_layer.objects.active=obj;obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.select_all(action="DESELECT")

silver=material("Brushed aluminum",(.53,.57,.56),.65)
teal=material("Teal",(.04,.28,.24))
mint=material("Mint",(.22,.59,.39))
gold=material("Copper",(.92,.38,.11),.46)
rubber=material("Rubber",(.006,.01,.012))
clay=material("Terracotta",(.74,.22,.08))
box("Desktop",(.22,-.84,-.09),(6.95,4.48,.22),cream,.1)
box("Desk edge",(.22,-.84,-.21),(6.83,4.36,.09),dark,.04)
box("Mouse mat",(.46,-2.08,.04),(5.65,1.76,.035),dark,.017)
box("Mouse",(2.62,-2.12,.19),(.67,1.02,.33),cream,.16)
box("Mouse seam",(2.62,-1.92,.354),(.012,.33,.008),dark,.003)
box("Scroll wheel",(2.62,-1.95,.375),(.10,.23,.06),orange,.03)
cable("Mouse wire",[(2.62,-1.62,.2),(3.05,-1.18,.12),(3.33,-.8,.09),(3.12,.48,.07),(2.1,.85,.1),(1.8,.83,.28)],rubber)
cable("Braided cable",[(-1.82,-2.09,.16),(-2.72,-1.79,.13),(-2.9,-1.25,.08),(-2.7,-.99,.1),(-1.82,-.9,.22)],orange,.035)
for x in [-2.34,2.34]:
    box("Studio speaker",(x,-.02,.82),(.72,1.03,1.58),dark,.09)
    for z,r in [(.61,.29),(1.23,.16)]:
        for i,(scale,mat) in enumerate([(1,silver),(.89,rubber),(.69,dark),(.33,orange)]):
            cylinder("Speaker cone",(x,-.54-i*.018,z),r*scale,.04,mat,"Y")
    for dx in [-.26,.26]:
        for z in [.17,1.49]:cylinder("Screw",(x+dx,-.54,z),.025,.03,silver,"Y")
cylinder("Planter",(-2.35,0,1.81),.33,.43,clay)
cylinder("Planter rim",(-2.35,0,2.01),.37,.1,orange)
cylinder("Soil",(-2.35,0,2.06),.32,.04,dark)
for i in range(19):
    a=i*2.4;d=.14+.027*(i%9)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=7,location=(-2.35+math.cos(a)*d,math.sin(a)*d,2.52-d*.6))
    leaf=bpy.context.object;leaf.name="Succulent";leaf.scale=(.115,.052,.48);leaf.rotation_euler=(0,2.7*d,a)
    leaf.data.materials.append([teal,mint,phosphor][i%3])
cylinder("Mug",(2.33,.01,1.91),.27,.61,orange)
cylinder("Lip",(2.33,.01,2.218),.255,.027,cream)
cylinder("Coffee",(2.33,.01,2.235),.23,.01,dark)
cable("Handle",[(2.55,0,2.13),(2.81,0,2.1),(2.82,0,1.83),(2.56,0,1.76)],orange,.053)
box("Screen frame",(0,-1.106,2.20),(2.5,.016,1.74),rubber,.008)
for i,mat in enumerate([orange,gold,mint]):cylinder("Window control",(-1.04+i*.13,-1.124,2.91),.038,.018,mat,"Y")
text("yashodip@dev",(-.68,-1.125,2.87),.119,phosphor)
text("> hello, world",(-1.1,-1.125,2.43),.305,phosphor)
box("Cursor",(.78,-1.128,2.52),(.14,.014,.22),orange,.004)
for i in range(25):
    h=.055+.12*(1+math.sin(i*.82))+.15*(1+math.cos(i*1.55))
    box("Signal",(-1.08+.09*i,-1.127,1.74+h/2),(.063,.02,h),[teal,mint,orange,phosphor][i%4],.006)
text("main    +   open source",(-1.07,-1.125,1.49),.135,phosphor)
for i in range(12):box("Side vent",(1.64,-.47+i*.09,2.6),(.02,.046,.53),dark,.018)
for i in range(15):box("Top vent",(-.77+i*.11,.38,3.409),(.06,.53,.014),dark,.007)
for i in range(9):box("Drive vent",(-.96+i*.105,-1.245,.37),(.046,.03,.32),dark,.012)
for i in range(3):cylinder("Dial",(.56+i*.31,-.943,.998),.09,.082,[dark,orange,dark][i],"Y")
text("Y M",(-1.38,-.946,.96),.14,dark)
box("Monitor foot",(0,.02,.77),(1.63,1.18,.35),dark)
box("Desktop chassis",(0,-.06,.37),(3.9,2.36,.68),cream,.12)
box("Disk slot",(.88,-1.25,.41),(1.04,.03,.12),dark)
box("Power lamp",(-1.5,-1.25,.39),(.18,.04,.12),orange)
box("Keyboard tray",(0,-2.13,.16),(3.88,1.27,.26),cream,.09)
for r in range(4):
    for c in range(12):
        if r==3 and 2<=c<=8:continue
        box("Keycap",(-1.66+c*.30,-1.69-r*.28,.33),(.255,.225,.12),orange if c==11 else key,.026)
        if r<3:
            text("1234567890-=QWERTYUIOP[]ASDFGHJKL;<> "[r*12+c],(-1.7+c*.3,-1.74-r*.28,.396),.095,dark)
            bpy.context.object.rotation_euler=(0,0,0)
box("Space bar",(-.16,-2.53,.33),(2.06,.225,.12),key,.036)
bpy.ops.wm.save_as_mainfile(filepath=str(root/"tools/workstation.blend"),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/"workstation.glb"),export_apply=True)
scene=bpy.context.scene
scene.render.engine="CYCLES";scene.cycles.samples=8;scene.cycles.use_denoising=True
def aim(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(5,-9,5.1));cam=bpy.context.object;aim(cam,(0,-.6,1.55));cam.data.type='ORTHO';cam.data.ortho_scale=9.1;scene.camera=cam
scene.world=bpy.data.worlds.new("Studio");scene.world.color=(.55,.55,.55)
for loc,power,size in [((-4,-5,7),650,5),((4,-2,6),450,4),((2,5,6),600,4)]:
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,1))
scene.render.resolution_x=820;scene.render.resolution_y=660;scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.render.filepath=str(out/"workstation.png")
bpy.ops.render.render(write_still=True)
# A companion archive disk for the career timeline.
for obj in list(scene.objects):
    if obj.type == "MESH": bpy.data.objects.remove(obj, do_unlink=True)

# Separate named assemblies let the viewer lift each layer on scroll.
def assembly(name):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.object.empty_add(location=(0,0,0))
    parent=bpy.context.object;parent.name=name
    for obj in scene.objects:
        if obj.type=="MESH" and not obj.parent:obj.parent=parent
    return parent

box("Carrier",(0,0,.36),(3.66,2.96,.38),dark,.14)
box("Board",(0,0,.61),(3.5,2.8,.13),teal,.05)
for i in range(13):
    x=-1.54+i*.25
    box("Circuit trace",(x,.21,.69),(.023,2.15,.025),gold,.005)
    cylinder("Contact",(x,-1.06,.70),.058,.055,gold)
    box("Controller",(x,.97,.75),(.18,.49,.12),rubber,.03)
for x in [-1.55,1.55]:
    for y in [-1.15,1.15]:cylinder("Mount",(x,y,.86),.1,.56,silver)
assembly("BoardAssembly")
box("Frame",(0,0,1.24),(3.6,2.9,.25),silver,.1)
box("Inner casting",(0,0,1.38),(3.4,2.73,.08),dark,.038)
for i in range(3):
    cylinder("Platter",(-.42,0,1.53+i*.13),1.16,.078,silver)
for i in range(14):
    bpy.ops.mesh.primitive_torus_add(major_radius=.45+i*.05,minor_radius=.006,major_segments=64,minor_segments=5,location=(-.42,0,1.835))
    bpy.context.object.data.materials.append(dark)
for i,mat in enumerate([dark,gold,silver,rubber]):cylinder("Spindle",(-.42,0,1.87+i*.05),.39-i*.095,.08,mat)
for i in range(6):
    a=i*math.pi/3
    cylinder("Hub bolt",(-.42+.34*math.sin(a),.34*math.cos(a),1.92),.036,.04,silver)
cylinder("Actuator",(1.11,-.64,1.71),.41,.6,orange)
box("Head arm",(.73,-.24,2.04),(1.37,.19,.08),cream,.03).rotation_euler.z=-.77
cylinder("Bearing",(1.11,-.64,2.1),.17,.09,dark)
for i in range(6):box("Ribbon",(1.11+i*.072,.72,1.5),(.042,.82,.06),gold,.018)
assembly("MotorAssembly")
box("Cover",(0,0,2.37),(3.63,2.94,.18),cream,.09)
box("Badge",(0,0,2.47),(2.81,2.1,.055),dark,.026)
box("Stripe",(0,.68,2.51),(2.81,.34,.03),orange,.01)
for word,y,sz in [("YM / ARCHIVE",.6,.23),("OPEN SOURCE",-.04,.30),("ENGINEERING",-.42,.18)]:
    text(word,(-1.22,y,2.54),sz,cream);bpy.context.object.rotation_euler=(0,0,0)
for x in [-1.57,1.57]:
    for y in [-1.19,1.19]:cylinder("Bolt",(x,y,2.48),.087,.06,silver)
cover=assembly("CoverAssembly")
bpy.ops.export_scene.gltf(filepath=str(out/"archive-disk.glb"),export_apply=True)
cover.location.z=1.18
scene.objects['BoardAssembly'].location.z=-.75
cam.location=(5,-8,7);aim(cam,(0,0,1.6));cam.data.ortho_scale=7.5
bpy.ops.wm.save_as_mainfile(filepath=str(root/"tools/archive-disk.blend"),compress=True)
scene.render.filepath=str(out/"archive-disk.png")
bpy.ops.render.render(write_still=True)
