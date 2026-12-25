import bpy,sys
P='./trabalho/rb/arq/'
for f in sys.argv[sys.argv.index('--')+1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=P+f, ignore_leaf_bones=False)
    print('==',f, 'fps',bpy.context.scene.render.fps)
    for o in bpy.data.objects:
        if o.type=='MESH':
            m=o.data; m.calc_loop_triangles(); print(' M',o.name,len(m.vertices),'v',len(m.loop_triangles),'t',[x.name for x in m.materials],'forma',len(m.shape_keys.key_blocks) if m.shape_keys else 0,'dim',[round(x,2) for x in o.dimensions])
            if m.shape_keys: print('   ',[k.name for k in m.shape_keys.key_blocks if any(w in k.name.lower() for w in ('smile','au12','au_12','au06','au_06','lip','cheek'))][:20])
        elif o.type=='ARMATURE':
            print(' A',o.name,len(o.data.bones),'esc',[round(x,3) for x in o.scale],[b.name for b in o.data.bones][:90] if '01.fbx' in f and 'facial' not in f and len(sys.argv)<12 else '')
    for a in bpy.data.actions: print(' AN',a.name,[round(x) for x in a.frame_range])
