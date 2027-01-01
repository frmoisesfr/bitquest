"""BitQuest original hard-surface robot. Run in an empty Blender scene."""
import bpy, math, os
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
def mat(name,color,light=0,metal=0.25):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*color,1)
    m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=m.diffuse_color
    shader.inputs['Metallic'].default_value=metal
    shader.inputs['Roughness'].default_value=.28
    if light:
        shader.inputs['Emission Color'].default_value=m.diffuse_color
        shader.inputs['Emission Strength'].default_value=light
    return m
shell=mat('Porcelain',(.78,.89,1))
ink=mat('Carbon',(.012,.025,.085),0,.45)
lens=mat('Visor',(.004,.012,.026),0,.12)
mint=mat('Lumen',(.03,.94,.87),2)
blue=mat('Suit',(.099,.13,.95))
gold=mat('Copper',(1,.35,.035),.25)
def pivot(name,pos):
    o=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(o)
    o.location=pos
    return o
def box(name,xyz,size,material,bevel=.05,parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz)
    o=bpy.context.object
    o.name=name
    o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('Fillet','BEVEL')
    b.width=bevel
    b.segments=4 if bevel>.1 else 2
    o.modifiers.new('Normals','WEIGHTED_NORMAL')
    o.data.materials.append(material)
    if parent:
        o.parent=parent
        o.location=Vector(xyz)-parent.location
    return o
head=pivot('Look',(0,0,1.56))
box('Helmet',(0,0,1.61),(1.6,1.13,1.18),shell,.33,head)
box('Seal',(0,-.39,1.6),(1.46,.46,.99),ink,.22,head)
box('Display',(0,-.46,1.59),(1.355,.4,.87),lens,.19,head)
box('Antenna',(0,.1,2.29),(.075,.075,.29),ink,.026,head)
box('Beacon',(0,.1,2.46),(.215,.215,.215),mint,.1,head)
box('Smile',(0,-.666,1.425),(.135,.035,.044),mint,.022,head)
box('Neck',(0,0,1),(.5,.46,.3),ink)
box('Core',(0,0,.683),(.89,.71,.72),blue,.19)
box('Breastplate',(0,-.229,.755),(.835,.36,.49),shell,.135)
box('Battery',(0,-.4,.75),(.418,.07,.224),ink,.03)
for i in [-1,0,1]:
    box('Charge',(i*.105,-.44,.75),(.068,.04,.119),mint,.02)
for i,n in [(-1,'L'),(1,'R')]:
    arm=pivot('Arm'+n,(i*.56,0,.88))
    leg=pivot('Foot'+n,(i*.24,0,.44))
    box('Eye'+n,(i*.275,-.67,1.625),(.147,.045,.30),mint,.071,head)
    box('Reflection',(i*.275-.02,-.699,1.712),(.05,.022,.048),shell,.021,head)
    box('Cheek',(i*.42,-.661,1.425),(.12,.032,.048),gold,.02,head)
    box('Ear',(i*.793,.05,1.6),(.2,.52,.59),blue,.092,head)
    box('Receiver',(i*.88,.04,1.61),(.09,.31,.36),mint,.04,head)
    box('Joint',(i*.519,0,.802),(.29,.34,.316),ink,.104,arm)
    box('Glove',(i*.66,-.053,.62),(.344,.44,.468),shell,.156,arm).rotation_euler[1]=-i*.18
    box('Grip',(i*.689,-.084,.396),(.246,.27,.15),ink,.065,arm)
    box('Hip',(i*.236,0,.323),(.264,.297,.31),ink,.093,leg)
    box('Boot',(i*.25,-.08,.182),(.421,.599,.29),shell,.113,leg)
    box('Sole',(i*.25,-.08,.061),(.431,.593,.115),blue,.05,leg)
    box('Stripe',(i*.25,-.372,.164),(.202,.026,.057),gold,.01,leg)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/bitbot.glb'),export_format='GLB',export_apply=True,export_animations=False)
