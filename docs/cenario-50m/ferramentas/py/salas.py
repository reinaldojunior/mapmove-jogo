# salas atrás das janelas: móveis do Poly Haven (CC0) fotografados de frente (caixa 4 x 3 x 4 m, câmera a 4 m do vão)
import bpy,sys,math,os,random
from mathutils import Vector,Matrix
B='./trabalho/'; os.makedirs(B+'salas',exist_ok=True); C=bpy.context
def novo():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=C.scene; sc.render.engine='CYCLES'; sc.cycles.samples=56; sc.cycles.use_denoising=True; sc.cycles.max_bounces=5; sc.render.resolution_x=512; sc.render.resolution_y=384; sc.view_settings.view_transform='AgX'; sc.view_settings.exposure=.35
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
    c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); co.location=(0,-4,1.5); co.rotation_euler=(math.pi/2,0,0); c.sensor_fit='HORIZONTAL'; c.angle=2*math.atan(2/4); sc.camera=co
def mat(nome,cor,tex=None,esc=1,rug=.7):
    m=bpy.data.materials.new(nome); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rug; b.inputs['Base Color'].default_value=(*cor,1)
    return m
def caixa(x0,x1,y0,y1,z0,z1,m):
    me=bpy.data.meshes.new('b'); v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]; me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); o=bpy.data.objects.new('b',me); C.scene.collection.objects.link(o); me.materials.append(m); return o
def sala(parede,piso,fundo=None,teto=(.86,.85,.82)):
    p=mat('p',parede); f=mat('f',fundo or parede); caixa(-2.1,-2,0,4,0,3,p); caixa(2,2.1,0,4,0,3,p); caixa(-2,2,4,4.1,0,3,f); caixa(-2,2,0,4,-.1,0,mat('ch',piso,rug=.35)); caixa(-2,2,0,4,3,3.1,mat('t',teto)); r=mat('rd',(.9,.9,.88)); caixa(-2,2,3.97,4,0,.09,r)
def luz(x,y,z,e,cor=(1,.86,.68),t=.7):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=t; l.color=cor; o=bpy.data.objects.new('l',l); o.location=(x,y,z); C.scene.collection.objects.link(o)
def poe(k,x,y,z=0,giro=0,alt=None,larg=None,filtro=None,teto=False):
    a=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=B+f'mod/{k}/{k}.gltf'); n=[o for o in bpy.data.objects if o not in a]; 
    if filtro:
        for o in list(n):
            if o.type=='MESH' and not filtro(o.name): n.remove(o); bpy.data.objects.remove(o)
    C.view_layer.update(); R=Matrix.Rotation(math.radians(giro),4,'Z'); ms=[o for o in n if o.type=='MESH']; P=[R@o.matrix_world@Vector(c) for o in ms for c in o.bound_box]; mn=Vector([min(p[i] for p in P) for i in range(3)]); mx=Vector([max(p[i] for p in P) for i in range(3)]); d=mx-mn
    s=alt/d.z if alt else larg/d.x if larg else 1; ce=(mn+mx)/2; T=Matrix.Translation((x,y,z))@Matrix.Scale(s,4)@Matrix.Translation((-ce.x,-ce.y,-(mx.z if teto else mn.z)))@R
    for o in n:
        if o.parent is None: o.matrix_world=T@o.matrix_world
    C.view_layer.update(); return d*s
def tira(k,x,y,z,n,dx,**a):
    for i in range(n): poe(k,x+i*dx+random.uniform(-.02,.02),y,z,giro=random.uniform(-25,25),**a)
def S0(): sala((.80,.66,.46),(.36,.21,.11)); poe('sofa_02',-.15,3.35,giro=0); poe('modern_coffee_table_01',0,2.0); poe('hanging_picture_frame_01',.05,3.93,1.65,alt=.62); poe('ArmChair_01',1.45,2.3,giro=-65); poe('potted_plant_02',-1.6,3.45,alt=1.15); poe('modern_ceiling_lamp_01',0,2,3,teto=True); luz(0,2,2.3,60); luz(0,.6,2.6,45,(.85,.92,1),1.6)
def S1(): sala((.55,.66,.72),(.42,.27,.16)); poe('vintage_day_bed',-.3,2.9); poe('ClassicNightstand_01',1.45,3.5); poe('ceramic_vase_01',1.45,3.5,.62,alt=.32); poe('fancy_picture_frame_01',-.3,3.93,1.7,alt=.6); luz(1.45,3.2,1.5,16); luz(0,1.6,2.8,60)
def S2(): sala((.88,.84,.70),(.50,.47,.42),(.45,.58,.50)); poe('painted_wooden_table',0,1.9,larg=1.5); poe('painted_wooden_chair_01',-1.05,1.9,giro=90); poe('painted_wooden_chair_01',1.05,1.9,giro=-90); poe('painted_wooden_cabinet',-1.2,3.6,alt=1.9); poe('wooden_bowl_02',0,1.9,.76,larg=.36); poe('food_apple_01',.05,1.9,.8); poe('wall_clock',.6,3.93,1.9); poe('hanging_industrial_lamp',0,1.9,3,teto=True); luz(0,1.9,1.75,42); luz(0,.7,2.8,50,(.9,.95,1),1.6)
def S3(): sala((.84,.84,.82),(.22,.23,.25),(.30,.42,.52)); poe('metal_office_desk',.2,2.4,larg=1.7); poe('classic_laptop',.2,2.35,.76,giro=180,larg=.36); poe('steel_frame_shelves_01',-1.35,3.55,alt=2.0); poe('drawer_cabinet',1.4,3.5,alt=1.0); poe('hanging_picture_frame_02' if os.path.exists(B+'mod/hanging_picture_frame_02') else 'hanging_picture_frame_01',.5,3.93,1.7,alt=.55); luz(-.8,2,2.9,55,(1,.97,.92),1.2); luz(.9,2,2.9,55,(1,.97,.92),1.2)
def S4(): # padaria
    sala((.92,.80,.58),(.56,.50,.44),(.62,.33,.18)); m=mat('balcao',(.33,.17,.08),rug=.4); caixa(-1.7,1.2,1.7,2.2,0,.95,m); caixa(-1.75,1.25,1.65,2.25,.95,1.0,mat('tampo',(.85,.83,.78),rug=.2))
    for z in (1.15,1.6,2.05): caixa(-1.8,1.8,3.65,3.98,z,z+.04,mat('pr'+str(z),(.42,.24,.12)))
    for z in (1.19,1.64,2.09):
        for i in range(8): poe('croissant' if (i+int(z*10))%3 else 'wicker_basket_02',-1.55+i*.44,3.8,z,giro=random.uniform(0,180),larg=.30 if (i+int(z*10))%3 else .36)
    poe('CashRegister_01',.8,1.95,1.0,larg=.42); poe('carrot_cake',-.4,1.95,1.0,larg=.42); poe('wicker_basket_02',-1.2,1.95,1.0,larg=.5); tira('croissant',-1.3,1.95,1.1,3,.12,larg=.17); luz(0,2.6,2.9,85,(1,.82,.58),1.6); luz(0,.8,2.9,45,(1,.86,.66),1.2)
def S5(): # bar
    sala((.24,.42,.36),(.60,.57,.52),(.80,.76,.66)); caixa(-1.9,1.9,2.4,2.9,0,1.05,mat('b',(.45,.10,.07),rug=.35)); caixa(-1.95,1.95,2.35,2.95,1.05,1.1,mat('t2',(.78,.77,.75),rug=.18))
    for x in (-1.3,-.45,.4,1.25): poe('metal_stool_02',x,1.85,alt=.74)
    for z in (1.45,1.95): caixa(-1.5,1.5,3.7,3.98,z,z+.04,mat('q'+str(z),(.20,.12,.07)))
    cs=[(.05,.28,.08),(.32,.13,.03),(.55,.5,.38),(.45,.06,.05),(.05,.16,.32)]
    for z in (1.49,1.99):
        for i in range(22):
            x=-1.42+i*.135; bpy.ops.mesh.primitive_cylinder_add(radius=.036,depth=.2,location=(x,3.83,z+.1)); o=C.object; o.data.materials.append(mat('g',random.choice(cs),rug=.12)); bpy.ops.mesh.primitive_cylinder_add(radius=.014,depth=.1,location=(x,3.83,z+.25)); C.object.data.materials.append(o.data.materials[0])
    poe('standing_chalkboard_01',1.55,1.1,alt=1.0); luz(0,2.5,2.9,90,(1,.8,.55),1.8); luz(0,.8,2.8,35,(1,.9,.75),1.2)
def S6(): # empório
    sala((.86,.82,.76),(.40,.27,.17),(.20,.33,.30)); poe('wooden_display_shelves_01',-1.0,3.5,alt=1.9); poe('wooden_display_shelves_01',1.0,3.5,alt=1.9); poe('round_wooden_table_02',0,1.9); poe('ceramic_vase_01',.12,1.9,.75,alt=.34); poe('wooden_bowl_02',-.18,1.85,.75,larg=.26); poe('lemon',-.18,1.85,.80); poe('wicker_basket_02',-1.5,1.5,larg=.5); poe('potted_plant_02',1.55,1.6,alt=.95)
    for x in(-1.35,-.95,-.6,.65,1.0,1.35):
        for z in (.55,1.0,1.45): poe(random.choice(['ceramic_vase_01','long_life_food','russian_food_cans_01']),x,3.45,z,alt=.22)
    luz(-.8,2.2,2.9,60,(1,.88,.7),.8); luz(.8,2.2,2.9,60,(1,.88,.7),.8)
def S7(): sala((.72,.52,.42),(.26,.16,.10)); poe('wooden_bookshelf_worn',-.9,3.65,alt=2.1); poe('Sofa_01',.8,3.1); poe('round_wooden_table_02',-.9,1.9,alt=.5); poe('ceramic_vase_01',-.9,1.9,.5,alt=.34); poe('fancy_picture_frame_01',.9,3.93,1.75,alt=.6); luz(0,2.1,2.85,70); luz(0,.6,2.7,30,(.85,.92,1),1.6)
for i in map(int,sys.argv[sys.argv.index('--')+1:]):
    random.seed(i); novo(); globals()[f'S{i}'](); C.scene.render.filepath=B+f'salas/s{i}.png'; bpy.ops.render.render(write_still=True); print('sala',i)
