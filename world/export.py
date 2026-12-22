"""bake one town and write towns/<id>.glb:  python3 export.py sidi [samples]"""
import sys,time,importlib; from kit import *
def q8(a): return np.clip(np.round(np.asarray(a)*255),0,255).astype('u1')
def s8(a): return np.clip(np.round(np.asarray(a)*127),-127,127).astype('i1')
def smooth(F,A_,V,N,it=2):
    from scipy.sparse import coo_matrix,diags
    key=np.round(np.c_[V*200,N*3]).astype(int); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); n=inv.max()+1; f=inv[F]; i=np.r_[f[:,0],f[:,1],f[:,2],f[:,1],f[:,2],f[:,0]]; j=np.r_[f[:,1],f[:,2],f[:,0],f[:,0],f[:,1],f[:,2]]; d=np.zeros(n); B=np.zeros((n,A_.shape[1])); np.add.at(B,inv,A_); np.add.at(d,inv,1); B/=d[:,None]; W=coo_matrix((np.ones(len(i)),(i,j)),(n,n)).tocsr(); W.data[:]=1; g=np.maximum(np.asarray(W.sum(1)).ravel(),1)
    for _ in range(it): B=B*.5+.5*(W@B)/g[:,None]
    return B[inv]
def pack(w,path,samples=64,ground=None,sub=None):
    t=time.time(); b=bake(w,samples,ground); print('baked',round(time.time()-t),'s'); arrs={}
    X=smooth(b['F'],np.c_[b['amb'],b['bnc'],b['lamp']],b['V'],b['N']); amb,bnc,lmp=X[:,:3],X[:,3:6],X[:,6:9]
    day=amb+bnc*1.15; print('amb',np.percentile(amb.mean(1),[5,50,95]).round(2),'lamp',np.percentile(lmp.mean(1),[50,90,99]).round(2))
    arrs['V']=b['V'].astype('f4'); arrs['N']=s8(np.c_[b['N'],b['N'][:,0]*0]); arrs['C']=q8(np.c_[np.sqrt(np.clip(b['C'],0,1)),b['D'][:,0]*8/255]); arrs['U']=b['D'][:,1:3].astype('f4'); arrs['A']=q8(np.c_[np.sqrt(np.clip(day/1.3,0,1)),np.sqrt(np.clip(amb.mean(1),0,1))]); arrs['B']=q8(np.c_[np.sqrt(np.clip(lmp/1.5,0,1)),b['D'][:,3]])
    F=b['F']; ln=b['line']>0; arrs['I']=np.concatenate([F[ln],F[~ln]]).astype('u4').ravel(); meta={'lined':int(ln.sum()*3)}
    if w.leaves: L=np.concatenate(w.leaves); L=L[np.argsort(-L[:,2])]; arrs['L']=L[:,:3].astype('f4'); arrs['LN']=s8(np.c_[L[:,3:6]/np.linalg.norm(L[:,3:6],axis=1,keepdims=True),(L[:,10]/np.pi-1)]); arrs['LC']=q8(np.c_[np.sqrt(np.clip(L[:,6:9],0,1)),L[:,9]]); arrs['LS']=q8(np.c_[L[:,11],L[:,12],L[:,12],L[:,12]])
    if w.glow: arrs['G']=A(w.glow,'f4')
    meta['lamps']=[[round(float(q),2) for q in l] for l in w.lamps]
    TY={'f4':5126,'i1':5120,'u1':5121,'u4':5125}; bv=[];ac=[];o=0;blob=b''; tab={}
    for k,a in arrs.items():
        a=np.ascontiguousarray(a); s=a.tobytes(); bv.append(dict(buffer=0,byteOffset=o,byteLength=len(s))); d=1 if a.ndim==1 else a.shape[1]; ty={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'}.get(d,'SCALAR'); ac.append(dict(bufferView=len(bv)-1,componentType=TY[a.dtype.str[1:]],count=int(a.size if ty=='SCALAR' else a.shape[0]),type=ty)); tab[k]=[o,int(a.size),a.dtype.str[1:]]; blob+=s; o+=len(s)
        if k=='V': ac[-1].update(min=a.min(0).tolist(),max=a.max(0).tolist())
        pad=-len(blob)%4; blob+=b'\0'*pad; o+=pad
    J=dict(asset=dict(version='2.0',generator='Footerra towns'),buffers=[dict(byteLength=len(blob))],bufferViews=bv,accessors=ac,meshes=[dict(primitives=[dict(attributes=dict(POSITION=0),indices=list(arrs).index('I'))])],nodes=[dict(mesh=0)],scenes=[dict(nodes=[0])],scene=0,extras=dict(table=tab,**meta)); js=json.dumps(J,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
    open(path,'wb').write(struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(blob))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+blob); print(path,round((28+len(js)+len(blob))/1e6,2),'MB','tris',len(F),'leaves',len(arrs.get('L',[])))
if __name__=='__main__':
    import os; id=sys.argv[1]; S=int(sys.argv[2]) if len(sys.argv)>2 else 64; m=importlib.import_module(id); w=m.scene(); out='/home/claude/game/towns/'; os.makedirs(out,exist_ok=True); pack(w,out+id+'.glb',S,getattr(m,'GROUND',None))
    for k,v in w.movers.items(): pack(v,out+id+'-'+k+'.glb',32,(.05,.2,.25))
