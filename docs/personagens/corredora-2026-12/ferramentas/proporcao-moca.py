# proporcao-moca.py entrada.glb saida.glb escala_cabeca : encolhe a cabeça a partir do pescoço (queixo inteiro junto) e recoloca o rabo de cavalo no elástico, afastado das costas
import bpy,sys,numpy as np
ent,sai,kc=sys.argv[-3],sys.argv[-2],float(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=ent)
o=[x for x in bpy.data.objects if x.type=='MESH'][0]; me=o.data; n=len(me.vertices); V=np.empty(n*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3)
z0,H=V[:,2].min(),np.ptp(V[:,2]); k=175/H; C=np.c_[V[:,0]*k,V[:,1]*k,(V[:,2]-z0)*k]; x,y,z=C.T; su=lambda a,b,q:(lambda u:u*u*(3-2*u))(np.clip((q-a)/(b-a),0,1))
r=np.maximum(su(145.2,150.8,z),su(3.8,5.6,-y)*(z>144.6))*(np.abs(x)<16)*(z>144.6)
piv=np.array([0,1.5,146.6]); cab=piv+(C-piv)*kc
# rabo de cavalo: tudo atrás do elástico (11,7 cm atrás do eixo, 157 cm do chão); gira para trás em volta dele
A=np.array([0,11.7,157.0]); A2=piv+(A-piv)*kc; ks,g=0.9,np.radians(9); d=(C-A)*ks; rabo=A2+np.c_[d[:,0],d[:,1]*np.cos(g)-d[:,2]*np.sin(g),d[:,1]*np.sin(g)+d[:,2]*np.cos(g)]
# acha o rabo pela ligação da malha: cresce a partir do meio dele e para no elástico (assim a gola das costas, que passa perto, não vem junto)
ch={}; id=np.array([ch.setdefault(tuple(q),len(ch)) for q in np.round(C,3)]); viz=[[] for _ in ch]
for e in me.edges: p,q=id[e.vertices[0]],id[e.vertices[1]]; viz[p].append(q); viz[q].append(p)
# só passa por cor de cabelo (a ponta encosta na camiseta e a malha é uma peça só)
im=bpy.data.images[0]; L,A_=im.size; px=np.empty(L*A_*4,np.float32); im.pixels.foreach_get(px); px=px.reshape(A_,L,4); uv=np.empty(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); lv=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',lv)
cor=np.zeros((len(ch),3)); cor[id[lv]]=px[np.clip((uv[:,1]*A_).astype(int),0,A_-1),np.clip((uv[:,0]*L).astype(int),0,L-1),:3]; escuro=cor.max(1)<0.42
P=np.zeros((len(ch),3)); P[id]=C; livre=lambda i:escuro[i] and P[i,1]>7 and P[i,2]>130 and P[i,2]<158.2 and not(P[i,2]>154.5 and P[i,1]<11.2); fila=[i for i in range(len(P)) if P[i,1]>14.5 and 138<P[i,2]<153 and abs(P[i,0])<7]; tem=set(fila)
while fila:
    for j in viz[fila.pop()]:
        if j not in tem and livre(j): tem.add(j); fila.append(j)
eh=np.array([i in tem for i in id]); print('rabo vai de',C[eh].min(0).round(1),'a',C[eh].max(0).round(1))
w=eh*np.maximum(1-su(155.0,158.5,z),su(12.3,13.4,y)*(1-su(157.5,160,z)))
N=C+(cab-C)*r[:,None]; N=N+(rabo-N)*w[:,None]
print('rabo',int(eh.sum()),'vértices; z',N[eh][:,2].min().round(1),N[eh][:,2].max().round(1),'y',N[eh][:,1].min().round(1),N[eh][:,1].max().round(1)); ee=[np.linalg.norm(N[a.vertices[0]]-N[a.vertices[1]])/max(.05,np.linalg.norm(C[a.vertices[0]]-C[a.vertices[1]])) for a in me.edges]; print('aresta mais esticada',round(max(ee),2))
V=np.c_[N[:,0]/k,N[:,1]/k,N[:,2]/k+z0]; me.vertices.foreach_set('co',V.ravel()); me.update()
# solta a ponta do cabelo da gola: tira os triângulos que ligam os dois e fecha os buracos de cada lado
import bmesh
bm=bmesh.new(); bm.from_mesh(me); t=bm.verts.layers.int.new('rabo'); bm.verts.ensure_lookup_table()
for v,q in zip(bm.verts,eh): v[t]=int(q)
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); zc=lambda v:(v.co.z-z0)*k
F=[f for f in bm.faces if 0<sum(v[t] for v in f.verts)<3 and max(zc(v) for v in f.verts)<149]; antes={e for e in bm.edges if e.is_boundary}; bmesh.ops.delete(bm,geom=F,context='FACES_ONLY'); bmesh.ops.delete(bm,geom=[e for e in bm.edges if not e.link_faces],context='EDGES')
bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); uv=bm.loops.layers.uv.active
r=bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary and e not in antes],sides=0)['faces']; r=bmesh.ops.triangulate(bm,faces=r)['faces']
for f in r:
    f.smooth=True
    for l in f.loops: l[uv].uv=next((q[uv].uv.copy() for q in l.vert.link_loops if q.face not in r),l[uv].uv)
# o bico que sobrou na gola (e no cabelo) volta para o plano dos vizinhos; a cor do remendo vem de um vizinho limpo
B={v for f in r for v in f.verts}; anel={q for v in B for e in v.link_edges for q in e.verts}
for it in range(14): bmesh.ops.smooth_vert(bm,verts=list(anel if it<10 else B),factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
rosa=lambda u:(lambda c:c[0]>.55 and c[1]<.35)(px[min(A_-1,int(u.y%1*A_)),min(L-1,int(u.x%1*L)),:3])
camisa=[f for f in bm.faces if all(not v[t] for v in f.verts) and any(v in anel for v in f.verts)]; limpa=next(l[uv].uv.copy() for f in camisa for l in f.loops if all(rosa(q[uv].uv) for q in f.loops))
for f in camisa:
    if not all(rosa(l[uv].uv) for l in f.loops):
        for l in f.loops: l[uv].uv=limpa
for f in bm.faces: f.smooth=True
import json; bm.verts.index_update(); alto=max(zc(v) for v in bm.verts); json.dump([[round(v.co.x*k*1.75/alto,4),round(zc(v)*1.75/alto,4),round(-v.co.y*k*1.75/alto,4)] for v in bm.verts if v[t]],open(sai.replace('.glb','-rabo.json'),'w'))
print('separou',len(F),'triângulos, fechou com',len(r),'bordas abertas',sum(e.is_boundary for e in bm.edges)); bm.verts.layers.int.remove(t); bm.to_mesh(me); me.update()
if 'custom_normal' in me.attributes: me.attributes.remove(me.attributes['custom_normal'])
me.update()
h=N[:,2].max(); f=175/h; m=(np.abs(N[:,2]*f-165)<1.2)&(N[:,1]<12); print('altura',h.round(1),'testa larg/prof (1,75 m)',(np.ptp(N[m],0)[:2]*f).round(1))
bpy.ops.export_scene.gltf(filepath=sai,export_format='GLB',export_image_format='AUTO',export_yup=True)
