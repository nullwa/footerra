"""Sculpting kit for the Footerra towns: rounded forms from signed distance fields, light baked with Blender Cycles."""
import numpy as np, json, struct
from skimage.measure import marching_cubes
import fast_simplification as fs
A=np.array
def ss(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1); return t*t*(3-2*t)
def lin(h): h=h.lstrip('#'); c=A([int(h[i:i+2],16)/255 for i in(0,2,4)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
# ---- smooth noise
_r=np.random.RandomState(5); _P=_r.rand(64,64,64)
def noise(p,f=1.0):
    q=np.asarray(p)*f; i=np.floor(q).astype(int); t=q-i; t=t*t*(3-2*t); o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1): o=o+_P[(i[:,0]+a)%64,(i[:,1]+b)%64,(i[:,2]+c)%64]*np.where(a,t[:,0],1-t[:,0])*np.where(b,t[:,1],1-t[:,1])*np.where(c,t[:,2],1-t[:,2])
    return o-.5
def fbm(p,f=1.0): return noise(p,f)*.6+noise(p+7.3,f*2.1)*.28+noise(p+3.1,f*4.3)*.12
# ---- distance functions
def rbox(p,c,s,r=.12):
    q=np.abs(p-A(c,float))-A(s,float)/2+r; return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
def ell(p,c,r): q=p-A(c,float); r=A(r,float); k=np.linalg.norm(q/r,axis=1); return k*(k-1)/np.maximum(np.linalg.norm(q/r**2,axis=1),1e-6)
def cyl(p,c,r,h,rd=.06,r1=None):  # upright, c = centre of the base
    q=p-A(c,float); t=np.clip(q[:,1]/h,0,1); R=r if r1 is None else r+(r1-r)*t; a=np.hypot(q[:,0],q[:,2])-R+rd; b=np.abs(q[:,1]-h/2)-h/2+rd; return np.hypot(np.maximum(a,0),np.maximum(b,0))+np.minimum(np.maximum(a,b),0)-rd
def arch(p,x,y,w,h,z0,z1,rd=.04): # doorway-shaped prism along z
    q=p-A([x,y,(z0+z1)/2]); r=w/2; a=np.abs(q[:,0])-r; top=h-r; d2=np.where(q[:,1]>top,np.hypot(q[:,0],q[:,1]-top)-r,np.maximum(a,-q[:,1])); return np.maximum(d2,np.abs(q[:,2])-abs(z1-z0)/2)
def smin(a,b,k=.15): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def cut(a,b,k=.05): return -smin(-a,b,k)
def grad(f,p,e=.01):
    g=np.stack([f(p+e*np.eye(3)[i])-f(p-e*np.eye(3)[i]) for i in range(3)],1); return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
def sculpt(f,lo,hi,h=.1,tris=4000):
    ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); s=G.shape[:3]; v=np.concatenate([f(q) for q in np.array_split(G.reshape(-1,3),max(1,G.size//3000000))]).reshape(s)
    V,F,_,_=marching_cubes(v,0,spacing=(h,)*3); V=V+A(lo); F=F[:,::-1]
    if len(F)>tris: V,F=fs.simplify(V.astype('f4'),F.astype('i4'),1-tris/len(F),agg=4)
    V=V.astype(float)
    for _ in range(2): V-=np.clip(f(V),-.05,.05)[:,None]*grad(f,V)
    N=grad(f,V,.02); n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    if (n*N[F[:,0]]).sum()<0: F=F[:,::-1]
    return V,F,N
# ---- scene container
PLAIN,TILE,STONE,COBBLE,GLASS,AWN,LATTICE,DOOR,SEA,BARK,FROND,FIELD,LAMP,FAR,SAND,GRASS,CORE,CLOTH,WALL=range(19)
class World:
    def __init__(s,seed=1): s.parts=[]; s.leaves=[]; s.glow=[]; s.lamps=[]; s.M=np.eye(4); s.r=np.random.RandomState(seed); s.movers={}
    def u(s,a=0,b=1): return a+(b-a)*s.r.rand()
    def pick(s,l): return l[s.r.randint(len(l))]
    def at(s,x,y,z,ry=0,sc=1):
        w=s
        class C:
            def __enter__(c): c.o=w.M; k,n=np.cos(ry)*sc,np.sin(ry)*sc; w.M=w.M@A([[k,0,n,x],[0,sc,0,y],[-n,0,k,z],[0,0,0,1.]]); return w
            def __exit__(c,*a): w.M=c.o
        return C()
    def pt(s,p): return (s.M@A([*p,1.]))[:3]
    def add(s,V,F,N,col,kind=PLAIN,uv=None,line=1,seed=None):
        V=np.asarray(V,float); N=np.asarray(N,float); R=s.M[:3,:3]; W=V@R.T+s.M[:3,3]; Nn=N@np.linalg.inv(R); Nn/=np.maximum(np.linalg.norm(Nn,axis=1,keepdims=True),1e-9)
        C=np.tile(lin(col),(len(V),1)) if isinstance(col,str) else np.asarray(col,float); D=np.zeros((len(V),4)); D[:,0]=kind
        if uv is None: uv=np.c_[np.where(np.abs(N[:,2])>=np.abs(N[:,0]),V[:,0],V[:,2]),np.where(np.abs(N[:,1])>.8,V[:,2],V[:,1])]
        D[:,1:3]=uv; D[:,3]=s.u() if seed is None else seed; s.parts.append((W,np.asarray(F,int),Nn,C,D,line))
    # small crisp parts
    def box(s,x,y,z,w,h,d,col,kind=PLAIN,r=.02,line=1):
        r=min(r,w*.3,h*.3,d*.3); P=[];F=[];N=[]
        for ax in range(3):
            for sg in(-1,1):
                a,b=[i for i in range(3) if i!=ax]; e=A([w,h,d])/2; k=len(P)
                for i,j in((-1,-1),(1,-1),(1,1),(-1,1)): v=np.zeros(3); v[ax]=sg*e[ax]; v[a]=i*(e[a]-r); v[b]=j*(e[b]-r); P.append(v); m=np.zeros(3); m[ax]=sg; N.append(m+.25*np.sign(v)*(np.arange(3)!=ax))
                f=[[k,k+1,k+2],[k,k+2,k+3]]; F+=f if (np.cross(P[k+1]-P[k],P[k+2]-P[k])[ax]*sg>0) else [q[::-1] for q in f]
        # bevel strips
        def idx(ax,sg,i,j): return (ax*2+(sg>0))*4+{(-1,-1):0,(1,-1):1,(1,1):2,(-1,1):3}[(i,j)]
        E=[]
        for ax in range(3):
            o=[i for i in range(3) if i!=ax]
            for s1 in(-1,1):
                for s2 in(-1,1):
                    def g(face,sf,other,so,end):
                        a,b=[i for i in range(3) if i!=face]; v={other:so,ax:end}; return idx(face,sf,v[a],v[b])
                    q=[g(o[0],s1,o[1],s2,-1),g(o[0],s1,o[1],s2,1),g(o[1],s2,o[0],s1,1),g(o[1],s2,o[0],s1,-1)]; n=np.cross(P[q[1]]-P[q[0]],P[q[2]]-P[q[0]]); c=np.zeros(3); c[o[0]]=s1; c[o[1]]=s2
                    if n@c<0: q=q[::-1]
                    E+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
        V=A(P)+A([x,y+h/2,z]); s.add(V,A(F+E),A(N),col,kind,None,line)
    def tube(s,pts,r,col,kind=PLAIN,n=7,line=1,uvl=1):
        pts=A(pts,float); R=np.broadcast_to(np.asarray(r,float),(len(pts),)); T=np.gradient(pts,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; a=np.cross(T,[.13,.3,1.]); a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-9; b=np.cross(T,a); t=np.linspace(0,2*np.pi,n,endpoint=False); V=[];N=[]
        for i in range(len(pts)):
            d=np.cos(t)[:,None]*a[i]+np.sin(t)[:,None]*b[i]; V.append(pts[i]+d*R[i]); N.append(d)
        F=[]; 
        for i in range(len(pts)-1):
            for j in range(n): p,q=i*n+j,i*n+(j+1)%n; F+=[[p,p+n,q],[q,p+n,q+n]]
        V=np.concatenate(V);N=np.concatenate(N);F=A(F); c=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
        if (c*N[F[:,0]]).sum()<0: F=F[:,::-1]
        s.add(V,F,N,col,kind,None,line)
    def lathe(s,prof,x,y,z,col,kind=PLAIN,n=18,line=1,sx=1,sz=1):
        prof=A(prof,float); t=np.linspace(0,2*np.pi,n,endpoint=False); T=np.gradient(prof,axis=0); m=len(prof); V=np.stack([np.outer(prof[:,0],np.cos(t)),np.repeat(prof[:,1:2],n,1),np.outer(prof[:,0],np.sin(t))],-1).reshape(-1,3); nr=np.c_[T[:,1],-T[:,0]]; nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9; N=np.stack([np.outer(nr[:,0],np.cos(t)),np.repeat(nr[:,1:2],n,1),np.outer(nr[:,0],np.sin(t))],-1).reshape(-1,3); F=[]
        for i in range(m-1):
            for j in range(n): p,q=i*n+j,i*n+(j+1)%n; F+=[[p,p+n,q],[q,p+n,q+n]]
        F=A(F); c=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
        if (c*N[F[:,0]]).sum()<0: F=F[:,::-1]
        s.add(V*A([sx,1,sz])+A([x,y,z]),F,N,col,kind,None,line)
    def ball(s,x,y,z,rx,ry,rz,col,kind=PLAIN,n=12,line=1): a=np.linspace(-np.pi/2,np.pi/2,max(5,n//2+1)); s.lathe(np.c_[np.cos(a)*1,np.sin(a)*ry],x,y,z,col,kind,n,line,rx,rz)
    def grid(s,f,nu,nv,col,kind=PLAIN,line=0,up=None,uv=None):  # surface from a function of (u,v) in 0..1
        U,Vv=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv),indexing='ij'); P=f(U.ravel(),Vv.ravel()); Q=P.reshape(nu,nv,3); n=np.cross(np.gradient(Q,axis=0),np.gradient(Q,axis=1)).reshape(-1,3); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); F=[]
        for i in range(nu-1):
            for j in range(nv-1): a=i*nv+j; F+=[[a,a+nv,a+1],[a+1,a+nv,a+nv+1]]
        F=A(F)
        if up is not None and (n@A(up,float)).sum()<0: n=-n; F=F[:,::-1]
        s.add(P,F,n,col(P,n) if callable(col) else col,kind,np.c_[U.ravel(),Vv.ravel()] if uv is None else uv(P,U.ravel(),Vv.ravel()),line)
    def poly(s,pts,col,kind=PLAIN,uv=None,line=0,nrm=None): pts=A(pts,float); n=np.cross(pts[1]-pts[0],pts[2]-pts[0]); n/=np.linalg.norm(n)+1e-9; n=n if nrm is None else A(nrm,float); s.add(pts,A([[0,i,i+1] for i in range(1,len(pts)-1)]),np.tile(n,(len(pts),1)),col,kind,uv,line)
    # foliage: clumps of small leaves around dark cores; each leaf knows how much sun and sky reaches it
    def crown(s,clumps,col,size=.16,dens=1.0,core='#2c4a22',sun=(-.594,.735,.325)):
        C=A([[*s.pt(c[:3]),c[3]*np.linalg.norm(s.M[0,:3])] for c in clumps]); L=A(sun)
        for c in clumps: s.ball(c[0],c[1],c[2],c[3]*.80,c[3]*.72,c[3]*.80,core,CORE,8,0)
        base=lin(col); cc0=C[:,:3].mean(0)-A([0,.25,0])*np.ptp(C[:,1]); sp=np.maximum(np.ptp(C[:,:3],axis=0),.4)
        for x,y,z,r in C:
            n=int(100*r*r*dens*(.16/size)**1.6)+8; u=s.r.uniform(-1,1,n); a=s.r.uniform(0,6.283,n); q=np.sqrt(1-u*u); d=np.c_[q*np.cos(a),u,q*np.sin(a)]; e=r*s.r.uniform(.72,1.14,n); P=A([x,y,z])+d*e[:,None]*A([1,.88,1]); keep=d[:,2]>-.55
            sunv=np.ones(n); sky=np.ones(n)
            for X,Y,Z,Rr in C:
                o=A([X,Y,Z])-P; t=o@L; m=np.linalg.norm(o-t[:,None]*L,axis=1); sunv*=np.where((t>.05),ss(Rr*.62,Rr*1.02,m)*.92+.08,1); h=o[:,1]; w=np.hypot(o[:,0],o[:,2]); sky*=np.where(h>Rr*.3,1-.55*ss(Rr*1.3,Rr*.3,w),1)
            hue=s.r.uniform(.84,1.18,(n,1)); big=(P-cc0)/sp; big/=np.linalg.norm(big,axis=1,keepdims=True)+1e-6; d=d*.62+big*.62; d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-6; cc=base*hue*A([1,1,.9+.2*s.r.rand()]); s.leaves.append(np.c_[P,d,cc,size*s.r.uniform(.6,1.4,n),s.r.uniform(0,6.283,n),sunv,sky][keep])
    def flowers(s,P,col,size=.12): P=A([s.pt(p) for p in P]); n=len(P); s.leaves.append(np.c_[P,np.tile([-.3,.7,.6],(n,1)),np.tile(lin(col),(n,1))*s.r.uniform(.85,1.15,(n,1)),size*s.r.uniform(.7,1.3,n),s.r.uniform(0,6.283,n),np.ones(n),np.ones(n)])
    def light(s,x,y,z,r=4,col='#ffb850',power=60,pool=True):
        p=s.pt((x,y,z)); s.glow.append([*p,r,*lin(col)]); 
        if pool: s.lamps.append([*p,power])
# ---- Blender: ambient light with real bounces, and the lamps for night
def bake(w,samples=48,ground=None,extra=None):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=samples; sc.cycles.max_bounces=4; sc.cycles.diffuse_bounces=4; sc.cycles.use_denoising=False; sc.render.bake.target='VERTEX_COLORS'; sc.render.bake.margin=0
    V=np.concatenate([p[0] for p in w.parts]); o=np.cumsum([0]+[len(p[0]) for p in w.parts]); F=np.concatenate([p[1]+o[i] for i,p in enumerate(w.parts)]); N=np.concatenate([p[2] for p in w.parts]); C=np.concatenate([p[3] for p in w.parts])
    b=lambda a:np.c_[a[:,0],-a[:,2],a[:,1]]   # y-up to z-up
    me=bpy.data.meshes.new('w'); me.from_pydata(b(V).tolist(),[],F.tolist()); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.normals_split_custom_set_from_vertices(b(N).tolist())
    ob=bpy.data.objects.new('w',me); sc.collection.objects.link(ob); a=me.color_attributes.new('Alb','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[np.clip(C,0,.9),np.ones(len(C))].ravel()); out=me.color_attributes.new('Out','FLOAT_COLOR','POINT'); me.color_attributes.active_color=out
    def mat(attr=None,col=None):
        m=bpy.data.materials.new('m'); m.use_nodes=True; n=m.node_tree.nodes; bs=[q for q in n if q.type=='BSDF_PRINCIPLED'][0]; bs.inputs['Roughness'].default_value=1; bs.inputs['Specular IOR Level'].default_value=0
        if attr: t=n.new('ShaderNodeVertexColor'); t.layer_name=attr; m.node_tree.links.new(t.outputs[0],bs.inputs['Base Color'])
        else: bs.inputs['Base Color'].default_value=(*col,1)
        return m
    me.materials.append(mat('Alb'))
    g=bpy.data.meshes.new('g'); g.from_pydata([(-90,-60,-.02),(90,-60,-.02),(90,11.8,-.02),(-90,11.8,-.02)],[],[[0,1,2,3]]); go=bpy.data.objects.new('g',g); sc.collection.objects.link(go); g.materials.append(mat(col=ground or (.30,.40,.06)))
    # foliage blocks light too, through its cores
    wd=bpy.data.worlds.new('sky'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=[q for q in nt.nodes if q.type=='BACKGROUND'][0]; geo=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(geo.outputs['Generated'],sep.inputs[0]); nt.links.new(sep.outputs['Z'],rp.inputs[0]); nt.links.new(rp.outputs[0],bg.inputs[0]); rp.color_ramp.elements[0].color=(1.0,.90,.74,1); rp.color_ramp.elements[1].color=(.62,.80,1.12,1)
    sd=bpy.data.lights.new('sun','SUN'); sd.angle=.02; so=bpy.data.objects.new('sun',sd); sc.collection.objects.link(so); from mathutils import Vector; so.rotation_euler=Vector((.594,.325,-.735)).to_track_quat('-Z','Y').to_euler(); sd.color=(1,.93,.78)
    lo=[]
    for x,y,z,pw in w.lamps: l=bpy.data.lights.new('l','POINT'); l.energy=pw; l.shadow_soft_size=.25; l.color=(1,.72,.38); q=bpy.data.objects.new('l',l); q.location=(x,-z,y); sc.collection.objects.link(q); lo.append(q)
    bpy.context.view_layer.objects.active=ob; ob.select_set(True)
    def go_(flt): bpy.ops.object.bake(type='DIFFUSE',pass_filter=flt,target='VERTEX_COLORS',use_clear=True); a=np.zeros(len(V)*4,'f4'); me.color_attributes['Out'].data.foreach_get('color',a); return a.reshape(-1,4)[:,:3].copy()
    for q in lo: q.hide_render=True
    bg.inputs[1].default_value=1; sd.energy=0; so.hide_render=True; amb=go_({'DIRECT','INDIRECT'})
    bg.inputs[1].default_value=0; so.hide_render=False; sd.energy=3.14; bnc=go_({'INDIRECT'})
    so.hide_render=True; lmp=np.zeros_like(amb)
    if lo:
        for q in lo: q.hide_render=False
        lmp=go_({'DIRECT','INDIRECT'})
    return dict(V=V,F=F,N=N,C=C,D=np.concatenate([p[4] for p in w.parts]),line=np.concatenate([np.full(len(p[1]),p[5]) for p in w.parts]),amb=amb,bnc=bnc,lamp=lmp)
