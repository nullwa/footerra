"""Builds the park squad: four original kids, sculpted from signed distance fields, rigged and animated."""
import numpy as np, json, struct, sys
GAME='game' in sys.argv   # game: light meshes in players/, clips only in the first file
LITE=GAME or 'lite' in sys.argv   # python3 build.py lite -> *-lite.glb
from skimage.measure import marching_cubes
from scipy.spatial.transform import Rotation as R
import fast_simplification as fs
A=np.array; rad=np.radians
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def ell(p,c,r): q=(p-A(c)); k0=np.linalg.norm(q/A(r),axis=1); k1=np.linalg.norm(q/A(r)**2,axis=1); return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,ra,rb):
    a,b=A(a,float),A(b,float); ba=b-a; h=np.clip((p-a)@ba/(ba@ba),0,1)
    return np.linalg.norm(p-a-h[:,None]*ba,axis=1)-(ra+(rb-ra)*h)
def grad(f,p,e=4e-4):
    g=np.stack([f(p+e*np.eye(3)[i])-f(p-e*np.eye(3)[i]) for i in range(3)],1); return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
def sculpt(f,lo,hi,h,tris):
    if LITE: tris=max(120,int(tris*.24))
    ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); s=G.shape[:3]
    V,F,_,_=marching_cubes(f(G.reshape(-1,3)).reshape(s),0,spacing=(h,)*3); V=V+A(lo); F=F[:,::-1]
    if len(F)>tris: V,F=fs.simplify(V.astype('f4'),F.astype('i4'),1-tris/len(F),agg=3)
    V=V.astype(float)
    for _ in range(3): V-=np.clip(f(V),-.004,.004)[:,None]*grad(f,V)
    N=grad(f,V)
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    if (n*N[F[:,0]]).sum()<0: F=F[:,::-1]
    return V,F,N
def vnorm(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V)
    for i in range(3): np.add.at(N,F[:,i],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
MX=A([-1,1,1])
# ---------- skeleton (metres, rest = A-pose, faces +z, player's left = +x), about six heads tall
ARM=A([.64,-.768,0]); SH=A([.132,1.132,-.008]); EL=SH+ARM*.215; WR=EL+ARM*.20
HIP=A([.078,.74,0]); KN=A([.085,.39,.004]); AN=A([.088,.07,-.008]); C=A([0,1.345,-.008]); SK=A([.084,.090,.099])
B=[('root',None,[0,0,0]),('hips','root',[0,.76,0]),('spine','hips',[0,.87,0]),('chest','spine',[0,1.0,0]),('neck','chest',[0,1.17,-.01]),('head','neck',[0,1.235,0]),
 ('hair','head',[0,1.40,-.03]),('eye_L','head',[.034,1.315,.085]),('eye_R','head',[-.034,1.315,.085]),('lid_L','head',[.034,1.315,.085]),('lid_R','head',[-.034,1.315,.085]),('brows','head',[0,1.34,.09])]
for s,m in(('L',A([1,1,1])),('R',MX)):
    B+=[('arm_'+s,'chest',SH*m),('fore_'+s,'arm_'+s,EL*m),('hand_'+s,'fore_'+s,WR*m),('thigh_'+s,'hips',HIP*m),('shin_'+s,'thigh_'+s,KN*m),('foot_'+s,'shin_'+s,AN*m)]
B+=[('ball','root',[0,.105,.42])]
BI={b[0]:i for i,b in enumerate(B)}; BP=A([b[2] for b in B],float)
def W(n,**k):
    w=np.zeros((n,len(B)))
    for a,v in k.items(): w[:,BI[a]]=v
    return w
P={}
def add(mat,V,F,N,w): P.setdefault(mat,[]).append((V,F,N,w))
def both(mat,f,lo,hi,h,tris,wf):
    V,F,N=sculpt(f,lo,hi,h,tris); add(mat,V,F,N,wf(V,'L')); add(mat,V*MX,F[:,::-1],N*MX,wf(V*MX,'R'))
rig=lambda b:(lambda V,*a:W(len(V),**{b:1}))
# ---------- decals: ink and paint laid on a surface
def project(f,V,it=6):
    for _ in range(it): V=V-f(V)[:,None]*grad(f,V)
    return V
def front(f,xy,z0=.4,sg=1):
    V=np.c_[xy,np.full(len(xy),z0*sg)]
    for _ in range(60): V[:,2]-=np.clip(f(V),-.05,.05)*.8*sg
    return V
def lay(mat,f,V,F,off,wf):
    n=grad(f,V); V=V+n*off
    c=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); fl=(c*n[F[:,0]]).sum(1)<0; F=F.copy(); F[fl]=F[fl][:,::-1]
    add(mat,V,F,n,wf(V))
def blob(mat,f,poly,off,wf,sg=1,rings=5,c=None):
    if LITE: rings=2 if len(poly)<30 else 3; poly=poly[::2] if len(poly) in(16,20,36) else poly
    poly=A(poly,float); c=poly.mean(0) if c is None else A(c); n=len(poly)
    xy=np.concatenate([[c]]+[c+(poly-c)*i/rings for i in range(1,rings+1)]); F=[[0,1+i,1+(i+1)%n] for i in range(n)]
    for r in range(rings-1):
        for i in range(n): a,b=1+r*n+i,1+r*n+(i+1)%n; F+=[[a,a+n,b],[b,a+n,b+n]]
    lay(mat,f,front(f,xy,sg=sg),A(F),off,wf)
def curve(pts,n=16):
    pts=A(pts,float); q=np.concatenate([[2*pts[0]-pts[1]],pts,[2*pts[-1]-pts[-2]]]); out=[]
    for i in range(1,len(q)-2):
        for t in np.linspace(0,1,n,endpoint=False): a,b,c,d=q[i-1:i+3]; out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return A(out+[pts[-1]])
def stroke(mat,f,pts,w,off,wf,taper=1,sg=None,n=10,smooth=True):
    if LITE: n=max(3,n//2-1)
    """brush stroke; 2-D points are projected from the front (sg=1) or the back (sg=-1)"""
    c=curve(pts,n) if smooth else np.concatenate([np.linspace(a,b,n) for a,b in zip(A(pts,float)[:-1],A(pts,float)[1:])])
    c=front(f,c,sg=sg) if sg else project(f,c)
    T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; S=np.cross(grad(f,c),T); t=np.linspace(0,1,len(c))
    ww=w*(np.sin(np.pi*np.clip(t*.94+.03,0,1))**.6 if taper==1 else (1-t)**.7 if taper==2 else np.ones_like(t))
    k=A([-1,-.33,.33,1])/2; V=project(f,(c[:,None]+S[:,None]*(ww[:,None]*k)[:,:,None]).reshape(-1,3),3)
    F=[]; 
    for i in range(len(c)-1):
        for j in range(3): a=i*4+j; F+=[[a,a+4,a+1],[a+1,a+4,a+5]]
    lay(mat,f,V,A(F),off,wf)
def oval(cx,cy,rx,ry,n=36,p=2): a=np.linspace(0,2*np.pi,n,endpoint=False); c,s=np.cos(a),np.sin(a); return np.c_[cx+rx*np.sign(c)*abs(c)**(2/p),cy+ry*np.sign(s)*abs(s)**(2/p)]

def w_arm(V,s):
    t=(V*(MX if s=='R' else 1)-SH)@ARM; e=ss(.18,.25,t); h=ss(.39,.43,t)
    return W(len(V),**{'arm_'+s:1-e,'fore_'+s:e*(1-h),'hand_'+s:e*h})
def w_leg(V,s):
    y=V[:,1]; k=ss(.44,.34,y); f=ss(.105,.06,y); return W(len(V),**{'thigh_'+s:1-k,'shin_'+s:k*(1-f),'foot_'+s:k*f})
def w_torso(V):
    q=V.copy(); q[:,0]=np.abs(q[:,0]); y=q[:,1]; r=q-SH; t=r@ARM; d=np.linalg.norm(r-np.outer(t,ARM),axis=1)
    a=ss(.10,.175,q[:,0])*ss(.12,.075,d)*ss(-.06,.05,t); c=ss(.90,1.03,y); h=ss(.86,.74,y); s=(1-c)*(1-h); L=V[:,0]>0
    return W(len(V),arm_L=a*L,arm_R=a*~L,chest=(1-a)*c,hips=(1-a)*h*(1-c),spine=(1-a)*s)
def w_shorts(V):
    d=ss(.755,.61,V[:,1]); l=ss(-.025,.025,V[:,0]); return W(len(V),hips=1-d,thigh_L=d*l,thigh_R=d*(1-l))
rig2=lambda V,s:W(len(V),**{'foot_'+s:1}); hd=rig('head'); s_=lambda p:(p-SH)@ARM
INW=1 if np.cross(ARM,[0,0,1.])[0]>0 else -1
def absx(p): q=p.copy(); q[:,0]=np.abs(q[:,0]); return q
def head(p):
    q=absx(p); d=ell(p,C,SK); d=smin(d,ell(p,[0,1.283,.022],[.058,.066,.066]),.045); d=smin(d,ell(p,[0,1.2335,.057],[.024,.017,.024]),.036)
    d=smin(d,ell(q,[.034,1.288,.050],[.030,.026,.030]),.03); d=smin(d,cap(p,[0,1.318,.088],[0,1.290,.1015],.004,.0085),.012)
    e=ell(q,[.088,1.306,-.010],[.011,.026,.018]); e=np.maximum(e,-ell(q,[.098,1.309,-.004],[.008,.017,.011])); return smin(d,e,.008)
def face(mood,girl):
    V,F,N=sculpt(head,[-.12,1.19,-.13],[.12,1.46,.13],.0032,6000); add('skin',V,F,N,hd(V))
    V,F,N=sculpt(lambda p:cap(p,[0,1.10,-.018],[0,1.26,-.012],.040,.034),[-.06,1.05,-.08],[.06,1.31,.05],.005,420); y=ss(1.19,1.25,V[:,1]); add('skin',V,F,N,W(len(V),neck=1-y,head=y))
    for s,m in(('L',1),('R',-1)):
        x=.034*m; e,l=rig('eye_'+s),rig('lid_'+s); g=.0015 if girl else 0
        blob('white',head,oval(x,1.3145,.0140,.0095+g,28,2.4),.0008,e,rings=3)
        blob('iris',head,oval(x-.0010*m,1.3150,.0072,.0100+g,24),.0015,e,rings=3)
        blob('ink',head,oval(x-.0010*m,1.3155,.0040,.0066,16),.0021,e,rings=2)
        blob('white',head,oval(x-.0035,1.3190,.0022,.0026,12),.0027,e,rings=2)
        stroke('ink',head,[[x-.0165*m,1.3190],[x-.009*m,1.3262+g],[x+.003*m,1.3275+g],[x+.0125*m,1.3240+g],[x+(.0195 if girl else .0175)*m,1.3165]],.0062 if girl else .0054,.0032,l,sg=1,n=6)
        stroke('ink',head,[[x-.004*m,1.3035-g],[x+.010*m,1.3045-g]],.0018,.002,e,sg=1,n=6)
        a={'keen':(1.3375,1.3455,1.3425),'calm':(1.3400,1.3450,1.3385),'grin':(1.3415,1.3480,1.3410)}[mood]
        stroke('brow',head,[[x-.0165*m,a[0]],[x+.002*m,a[1]],[x+.021*m,a[2]]],.0058 if girl else .0076,.0022,rig('brows'),sg=1,n=8)
        stroke('ink',head,A([[.0985,1.318,-.004],[.0995,1.308,.002],[.0945,1.296,.001]])*A([m,1,1]),.0025,.0008,hd,n=6)
    stroke('ink',head,[[-.004,1.2820],[.002,1.2805],[.0065,1.2835]],.0024,.0008,hd,sg=1,n=6)
    if mood=='grin':
        up=curve([[-.021,1.2620],[0,1.2580],[.021,1.2620]],6); lo=curve([[.021,1.2620],[.012,1.2510],[0,1.2470],[-.012,1.2510],[-.021,1.2620]],5)[1:-1]
        blob('e0_mouth',head,np.r_[up,lo],.0008,hd,c=[0,1.2545],rings=3); te=np.r_[up[2:-2],(up[2:-2]-A([0,.0036]))[::-1]]; blob('e0_white',head,te,.0014,hd,c=[0,1.2572],rings=2)
        stroke('e0_ink',head,[[-.024,1.2632],[-.021,1.2620],[0,1.2580],[.021,1.2620],[.024,1.2632]],.0030,.0019,hd,sg=1,n=6)
    else: stroke('e0_ink',head,[[-.015,1.2572],[-.004,1.2555],[.009,1.2565],[.017,1.2600 if mood=='keen' else 1.2575]],.0034,.0014,hd,sg=1,n=6)
    up=curve([[-.0265,1.2645],[-.012,1.2622],[0,1.2616],[.012,1.2622],[.0265,1.2645]],4); lo=curve([[.0265,1.2645],[.0200,1.2480],[0,1.2405],[-.0200,1.2480],[-.0265,1.2645]],5)[1:-1]
    blob('e1_mouth',head,np.r_[up,lo],.0008,hd,c=[0,1.2530],rings=3); te=np.r_[up[2:-2],(up[2:-2]-A([0,.0050]))[::-1]]; blob('e1_white',head,te,.0014,hd,c=[0,1.2595],rings=2); blob('e1_tongue',head,oval(0,1.2455,.0110,.0040,14),.0014,hd,rings=2); stroke('e1_ink',head,np.r_[up,lo,up[:1]][::2],.0030,.0019,hd,sg=1,n=3,taper=0)
    stroke('e2_ink',head,[[-.0170,1.2500],[-.008,1.2560],[.002,1.2570],[.011,1.2550],[.0180,1.2490]],.0040,.0014,hd,sg=1,n=5)
    q=[[-.0190,1.2600],[0,1.2612],[.0190,1.2600],[.0185,1.2510],[0,1.2498],[-.0185,1.2510]]; blob('e3_white',head,q,.0010,hd,c=[0,1.2555],rings=2); stroke('e3_ink',head,q+q[:1],.0028,.0018,hd,sg=1,n=3,taper=0,smooth=False)
    for x in(-.0095,0,.0095): stroke('e3_ink',head,[[x,1.2604],[x,1.2506]],.0014,.0018,hd,sg=1,n=3,taper=0,smooth=False)
    stroke('e3_ink',head,[[-.0190,1.2555],[.0190,1.2555]],.0014,.0018,hd,sg=1,n=3,taper=0,smooth=False)
    stroke('ink',head,[[-.005,1.2435],[.006,1.2435]],.0018,.0010,hd,sg=1,n=6)
# ---------- hair
def pt(az,el,s): az,el=rad(az),rad(el); return C+s*SK*A([np.cos(el)*np.sin(az),np.sin(el),np.cos(el)*np.cos(az)])
def lock(az0,el0,az1,el1,wd,th=.034,lift=1.17,tip=1.12,flick=0,sway=0,n=13,m=10):
    if LITE: n,m=8,6
    k=[pt(az0,el0,1.02),pt(az0*.7+az1*.3+sway,el0*.68+el1*.32,lift),pt(az0*.25+az1*.75+sway,el0*.28+el1*.72,lift),pt(az1,el1,tip)+A([0,flick,0])]
    t=np.linspace(0,1,n)[:,None]; c=(1-t)**3*k[0]+3*t*(1-t)**2*k[1]+3*t*t*(1-t)*k[2]+t**3*k[3]
    T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); O=c-C; O/=np.linalg.norm(O,axis=1,keepdims=True); S=np.cross(T,O); S/=np.linalg.norm(S,axis=1,keepdims=True); O=np.cross(S,T)
    t=t[:,0]; pr=(1-t**2.4)*(.62+1.5*t*(1-t)); a=np.linspace(0,2*np.pi,m,endpoint=False)
    V=(c[:,None]+S[:,None]*(wd*pr[:,None]*np.cos(a))[:,:,None]+O[:,None]*(th*pr[:,None]*np.sin(a))[:,:,None]).reshape(-1,3); V=np.r_[V,[c[0]]]
    F=[]
    for i in range(n-1):
        for j in range(m): x,y=i*m+j,i*m+(j+1)%m; F+=[[x,y,x+m],[y,y+m,x+m]]
    F+=[[n*m,(j+1)%m,j] for j in range(m)]; F=A(F); N=vnorm(V,F); 
    if ((V[:n*m]-np.repeat(c,m,0))*N[:n*m]).sum()<0: F=F[:,::-1]; N=-N
    N[(n-1)*m:n*m]=T[-1]
    g=np.r_[np.repeat(t,m),0]**1.6*.75; add('hair',V,F,N,W(len(V),head=1-g,hair=g))

def scalp(t=1.05,line=-.004,lump=0,tris=1800,sc=(1,1,1),cz=-.003,up=.002):
    nH=A([0,.72,-.69])
    def f(p):
        d=ell(p,C+A([0,up,cz]),SK*A(sc)*t)
        if lump: d=d-lump*(np.sin(p[:,0]*170+p[:,1]*60)*np.sin(p[:,1]*150+p[:,2]*50)*np.sin(p[:,2]*160+p[:,0]*40)+.5*np.sin(p@A([330,210,120]))*np.sin(p@A([-110,250,310])))
        q=absx(p); return np.maximum(np.maximum(d,-((p-C)@nH-line)),.014-np.linalg.norm((q-A([.092,1.30,-.004]))*A([.5,.55,1]),axis=1))
    V,F,N=sculpt(f,C-.17,C+.17,.0036,tris); add('hair',V,F,N,hd(V))
def tuft(c,r,lump,bone=.8,tris=1500):
    c=A(c); f=lambda p:ell(p,c,r)-lump*(np.sin(p[:,0]*150+p[:,1]*50)*np.sin(p[:,1]*140+p[:,2]*60)*np.sin(p[:,2]*150+p[:,0]*40)*1.4+.5*np.sin(p@A([310,190,120]))*np.sin(p@A([-110,250,290])))
    V,F,N=sculpt(f,c-A(r)-.02,c+A(r)+.02,.0034,tris); add('hair',V,F,N,W(len(V),head=1-bone,hair=bone))
def h_shag():   # windswept mop, with a headband
    g=np.random.RandomState(4); scalp(1.07)
    for i,az in enumerate(np.linspace(100,260,9)): lock(az,34,az+8,-34+6*g.rand()-6*(i%2),.030,.022,1.24,1.20+.12*g.rand(),-.004,8)
    for i,az in enumerate(np.linspace(70,290,11)): lock(az*.96+8,62,az+16,-2+16*g.rand(),.031,.024,1.36,1.52+.16*g.rand(),.004+.010*g.rand(),10)
    for i,az in enumerate(np.linspace(20,340,10)): lock(az,80,az+24,34+14*g.rand(),.030,.024,1.45,1.70+.16*g.rand(),.016,14)
    for a,b,e,w,l in[(-58,-66,-4,.022,1.18),(60,72,-6,.022,1.18),(-40,-44,12,.025,1.26),(-22,-16,7,.026,1.30),(0,12,12,.025,1.33),(20,36,6,.026,1.30),(40,56,10,.024,1.24)]: lock(a,64,b,e,w,.019,l,l+.02,-.002,6)
    lock(-10,82,50,66,.024,.022,1.5,1.92,.012); lock(-60,80,-10,72,.022,.020,1.45,1.82,.012)
def h_puffs():  # hairline parted into two puffs
    scalp(1.045,-.002,.0012)
    for m in(1,-1): tuft([.082*m,1.436,-.045],[.054,.054,.052],.0055)
    for m in(1,-1):
        V,F,N=sculpt(lambda p:np.sqrt((np.linalg.norm((p-A([.060*m,1.408,-.034]))-((p-A([.060*m,1.408,-.034]))@nz0(m))[:,None]*nz0(m),axis=1)-.020)**2+((p-A([.060*m,1.408,-.034]))@nz0(m))**2)-.0075,[.060*m-.04,1.37,-.075],[.060*m+.04,1.45,.01],.003,420); add('band',V,F,N,hd(V))
    for a,b,e in[(-26,-50,28),(26,50,28)]: lock(a,62,b,e,.020,.010,1.09,1.05)
nz0=lambda m:A([.62*m,.76,-.2])/np.linalg.norm([.62,.76,.2])
def h_tail():   # long low ponytail, side-swept fringe
    g=np.random.RandomState(9); scalp(1.06)
    for az in np.linspace(95,265,9): lock(az*.9+18,70,180+(az-180)*.35,-22,.030,.016,1.15,1.16,0)
    for a,b,e,w,l in[(-20,-56,0,.032,1.27),(-34,-76,-30,.023,1.18),(4,30,8,.034,1.32),(24,58,-6,.030,1.27),(40,78,-34,.023,1.18),(-6,8,16,.028,1.32)]: lock(a,72,b,e,w,.022,l,l-.02,-.002,4)
    r=A([0,1.302,-.112]); tuft(r+A([0,.002,-.006]),[.024,.022,.022],.001,.6,400)
    for i in range(9):   # the tail itself
        a=i/9*6.283; o=A([np.cos(a)*.024,0,np.sin(a)*.018]); k=[r+o*.4,r+A([0,.012,-.055])+o*1.3,r+A([.010,-.085,-.085])+o*1.5,r+A([.016+.02*np.cos(a),-.215-.035*g.rand(),-.060+.012*np.sin(a)])]
        n,m=11,7; t=np.linspace(0,1,n)[:,None]; c=(1-t)**3*k[0]+3*t*(1-t)**2*k[1]+3*t*t*(1-t)*k[2]+t**3*k[3]; T=nz(np.gradient(c,axis=0)); S=nz(np.cross(T,[1,0,.01])); O=np.cross(S,T); t=t[:,0]; pr=.019*(1-t**2.6)*(.6+1.5*t*(1-t)); an=np.linspace(0,2*np.pi,m,endpoint=False)
        V=(c[:,None]+S[:,None]*(pr[:,None]*np.cos(an))[:,:,None]+O[:,None]*(pr[:,None]*np.sin(an))[:,:,None]).reshape(-1,3); F=A([f for q in range(n-1) for j in range(m) for f in([q*m+j,q*m+(j+1)%m,q*m+m+j],[q*m+(j+1)%m,q*m+m+(j+1)%m,q*m+m+j])]); N=vnorm(V,F)
        if ((V-np.repeat(c,m,0))*N).sum()<0: F=F[:,::-1]; N=-N
        N[-m:]=T[-1]; w=np.repeat(t,m)**.8; add('hair',V,F,N,W(len(V),head=1-w,hair=w))
def h_crop():   # short curly top, faded sides
    scalp(1.035,.004,.0006); g=np.random.RandomState(2)
    for i in range(26):
        az=i*137.5; el=36+50*np.sqrt((i%13)/13); c=pt(az,el,1.13); c[2]+=.004; tuft(c,[.024+.006*g.rand(),.022,.024],.0030,.25,170)
def h_spike():  # brushed up and back
    g=np.random.RandomState(6); scalp(1.05)
    for az in np.linspace(80,280,9): lock(az,30,az,-24,.028,.014,1.12,1.13,0)
    for i,az in enumerate(np.linspace(0,336,9)): lock(az,22+6*(i%2),az*.6 if az<180 else 360-(360-az)*.6,64,.031,.024,1.26,1.78+.16*g.rand(),.010)
    for az in(-40,0,42,170): lock(az,58,az*.5,84,.028,.024,1.4,1.95+.1*g.rand(),.012)
def h_afro():   # big round afro
    scalp(1.05,.0,.001); g=np.random.RandomState(3); tuft(C+A([0,.036,-.030]),[.122,.108,.110],.0060,.35,2600)
    for i in range(12): az=60+i*22; c=pt(az,8+14*(i%3),1.30); tuft(c,[.040,.038,.040],.0040,.3,240)
def h_bob():    # chin-length bob with a straight fringe
    scalp(1.06)
    for az in np.linspace(66,294,15): lock(az,66,az,-52,.030,.019,1.24,1.22 if 100<az<260 else 1.17,-.012)
    for a in(-46,-30,-14,2,18,34,48): lock(a,72,a*1.06,17,.021,.020,1.27,1.20,-.003)
    for az in range(0,360,40): lock(az,84,az+12,34,.034,.018,1.24,1.26,0)
def h_cap():    # baseball cap over short hair
    g=np.random.RandomState(8); scalp(1.05)
    for az in np.linspace(88,272,10): lock(az,24,az,-30+6*g.rand(),.026,.014,1.13,1.17,0)
    for m in(1,-1): lock(m*66,22,m*70,-8,.022,.013,1.10,1.10,0)
    n=nz(A([0,.985,-.17])); f=lambda p:ell(p,C+A([0,.004,-.002]),SK*A([1.17,1.20,1.16]))
    V,F,N=sculpt(lambda p:np.maximum(f(p),.030-(p-C)@n),C-.16,C+.16,.0042,1500); add('band',V,F,N,hd(V))
    def brim(p): q=p-(C+A([0,.040,.085])); y=q[:,1]+.22*q[:,2]+1.6*q[:,0]**2; r=np.sqrt((q[:,0]/.082)**2+((q[:,2]-.004)/.098)**2+1e-9); return np.maximum(np.maximum((r-1)*.082,np.abs(y)-.0045),-q[:,2]-.03)
    V,F,N=sculpt(brim,C+A([-.1,-.04,.03]),C+A([.1,.09,.21]),.0042,700); add('band',V,F,N,hd(V))
nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
# ---------- body
def shirt0(p):
    q=absx(p); x,y,z=p.T; t=np.clip((1.16-y)/.46,0,1); hx=.112+.032*t**1.3; hz=.076+.046*t
    r=np.sqrt((x/hx)**2+((z+.004-.006*t)/hz)**2+1e-9); d=(r-1)*np.minimum(hx,hz)*.9; d=np.maximum(d,(y-(1.196-.36*np.abs(x)-1.0*np.maximum(np.abs(x)-.09,0)))*.85)
    d=smin(d,cap(q,SH+A([-.035,-.006,0]),SH+ARM*.16,.052,.066),.040)
    w=ss(1.02,.78,y); return d+.0050*w*np.sin(y*62+q[:,0]*38+z*20)*np.cos(x*26+z*22+.6)+.0035*w*np.sin(x*70+y*18)+.0030*ss(.05,.13,s_(q))*np.sin(s_(q)*95+z*30)
def shorts0(p):
    q=absx(p); d=ell(p,[0,.735,-.004],[.112,.080,.092]); l=cap(q,[.055,.72,-.002],[.090,.43,.004],.064,.093); w=ss(.72,.52,p[:,1])
    return smin(d,l,.03)+.0045*w*np.sin(q[:,0]*46+p[:,1]*30+p[:,2]*34)
def clothes(num):
    def shirt(p):
        q=absx(p); d0=shirt0(p); hem=.690+.007*np.sin(p[:,0]*30+1); d=np.maximum(d0,hem-p[:,1]); d=np.maximum(d,np.where(q[:,0]>.15,s_(q)-.140-.004*np.sin(p[:,2]*60),-1))
        d=np.maximum(d,-np.maximum(d0+.008,p[:,1]-hem-.05)); d=np.maximum(d,-np.maximum(np.maximum(d0+.008,.095-s_(q)),.15-q[:,0])); return np.maximum(d,-(np.linalg.norm((p-A([0,1.212,.014]))*A([1,1,.95]),axis=1)-.056))
    V,F,N=sculpt(shirt,[-.31,.66,-.15],[.31,1.22,.15],.0052,7500); add('shirt',V,F,N,w_torso(V))
    def collar(p): x,y,z=p.T; yy=y-(1.178-.30*z); r=np.sqrt((x/.050)**2+((z+.004)/.051)**2); return np.sqrt(((r-1)*.05)**2+(yy*.8)**2)-.0068
    V,F,N=sculpt(collar,[-.075,1.13,-.08],[.075,1.22,.075],.0032,900); add('shirt',V,F,N,W(len(V),chest=.8,neck=.2))
    # cel folds: a wide wedge in shadow colour, with a thinner ink accent
    for sg,L in((1,[([[.150,1.045],[.108,1.020],[.055,1.012]],.020),([[-.150,1.040],[-.105,1.005],[-.045,.985]],.022),([[.118,.900],[.075,.872],[.020,.868]],.018),([[-.118,.850],[-.080,.815],[-.030,.800]],.022),([[.112,.790],[.060,.752],[.010,.745]],.018),([[-.060,.695],[-.052,.735],[-.030,.775]],.013)]),
                (-1,[([[.150,1.040],[.100,1.010],[.040,1.000]],.022),([[-.150,1.045],[-.108,1.015],[-.060,1.005]],.020),([[.118,.880],[.070,.850],[.005,.842]],.022),([[-.118,.820],[-.075,.790],[-.020,.782]],.020),([[.055,.695],[.050,.735],[.030,.770]],.014)])):
        for i,(q,w) in enumerate(L):
            stroke('shirt_fold',shirt0,q,w,.0016,w_torso,sg=sg,taper=2 if i<5-(sg<0) else 1,n=9)
            if i%2==0 or i==1: stroke('ink',shirt0,A(q)[:]*A([1,1])+A([0,w*.42]),.0050,.0030,w_torso,sg=sg,taper=2,n=7)
    def shorts(p):
        d0=shorts0(p); d=np.maximum(d0,.468-p[:,1]); d=np.maximum(d,-np.maximum(d0+.009,p[:,1]-.53)); return np.maximum(d,.004-np.abs(p[:,0])*np.where(p[:,1]<.655,1,9))
    V,F,N=sculpt(shorts,[-.21,.44,-.13],[.21,.85,.13],.0052,4600); add('shorts',V,F,N,w_shorts(V))
    for m in(1,-1):
        for sg in(1,-1):
            for q,w in[([[.030,.665],[.070,.640],[.125,.640]],.020),([[.060,.472],[.070,.520],[.090,.570]],.016),([[.135,.476],[.134,.515],[.140,.560]],.013)]: stroke('shorts_fold',shorts0,A(q)*A([m,1]),w,.0016,w_shorts,sg=sg,taper=2,n=8)
            stroke('ink',shorts0,A([[.022,.672],[.055,.652],[.095,.650]])*A([m,1]),.0055,.003,w_shorts,sg=sg,taper=2,n=6); stroke('ink',shorts0,A([[.104,.470],[.106,.505],[.114,.540]])*A([m,1]),.0055,.003,w_shorts,sg=sg,taper=2,n=6)
    if num=='7': 
        stroke('print',shirt0,[[.036,1.085],[-.036,1.085]],.018,.0040,w_torso,taper=0,sg=-1,smooth=False); stroke('print',shirt0,[[-.029,1.086],[-.012,1.045],[.008,.985]],.019,.0043,w_torso,taper=0,sg=-1)
def limbs(glove):
    arm0=lambda p:smin(smin(cap(p,SH,EL,.040,.028),cap(p,EL,WR+ARM*.01,.028,.0195),.02),ell_dir(p,EL+ARM*.055,.029),.02)
    both('skin',lambda p:np.maximum(arm0(p),.105-s_(p)),[.15,.78,-.07],[.45,1.12,.07],.005,1300,w_arm)
    S=A([0,0,1.]); NR=np.cross(ARM,S); H0=WR+ARM*.045; hs=1.32*(1.12 if glove else 1)
    def hnd(p):
        q=(p-H0)/hs; loc=np.stack([q@ARM,q@NR,q@S],1); d=ell(loc,[-.002,0,0],[.036,.0165,.029])
        for z,l in[(.0205,.036),(.0068,.043),(-.0072,.040),(-.0200,.031)]:
            a=A([.018,0,z]); b=a+A([l*.55,-.006*INW,z*.18]); e=b+A([l*.42,-.016*INW,0]); d=smin(d,cap(loc,a,b,.0088,.0082),.006); d=smin(d,cap(loc,b,e,.0082,.0068),.003)
        return smin(d,smin(cap(loc,[-.014,0,.020],[.010,-.008*INW,.040],.0105,.0085),cap(loc,[.010,-.008*INW,.040],[.028,-.016*INW,.043],.0085,.0070),.004),.010)*hs
    both('glove' if glove else 'skin',hnd,H0-.10,H0+.12,.0034,2000,w_arm)
    if glove: both('band',lambda p:np.maximum(arm0(p)-.007,np.abs(s_(p)-.402)-.017),WR-.07,WR+.07,.0038,320,w_arm)
    leg0=lambda p:smin(smin(cap(p,HIP,KN,.070,.043),cap(p,KN,AN,.040,.0275),.02),smin(ell(p,[.089,.285,-.018],[.043,.095,.044]),ell(p,KN+A([0,.004,.018]),[.029,.036,.026]),.02),.025)
    both('skin',lambda p:np.maximum(np.maximum(leg0(p),p[:,1]-.545),.10-p[:,1]),[.0,.08,-.09],[.18,.57,.09],.0055,1800,w_leg)
    for m,wf in((1,lambda V:w_leg(V,'L')),(-1,lambda V:w_leg(V,'R'))):
        f=lambda p,m=m:leg0(p*A([m,1,1])); stroke('ink',f,A([[.066,.372],[.084,.362],[.103,.371]])*A([m,1]),.0042,.0012,wf,sg=1,n=6); stroke('skin_fold',f,A([[.112,.375],[.106,.345],[.094,.300]])*A([m,1]),.014,.0010,wf,sg=1,taper=2,n=8)
        stroke('ink',f,A([[.066,.392],[.085,.386],[.104,.392]])*A([m,1]),.0040,.0012,wf,sg=-1,n=6)
    both('sock',lambda p:np.maximum(leg0(p)-.0055-.0020*np.sin(p[:,1]*190)*ss(.15,.11,p[:,1]),np.maximum(p[:,1]-.178,.055-p[:,1])),[.03,.04,-.07],[.15,.20,.06],.0042,900,w_leg)
    FT=A([.090,0,0])
    def shoe0(p):
        d=ell(p,FT+A([0,.043,.080]),[.043,.034,.072]); d=smin(d,ell(p,FT+A([0,.050,-.016]),[.037,.046,.046]),.04); d=smin(d,cap(p,FT+A([0,.050,.030]),FT+A([0,.082,-.004]),.034,.034),.02); return d
    both('shoe',lambda p:np.maximum(np.maximum(shoe0(p),.020-p[:,1]),p[:,1]-(.092-.10*np.clip(p[:,2],-.05,.08)*-.12)),[.02,0,-.09],[.16,.13,.17],.0042,1500,rig2)
    def sole(p): x,z=p[:,0]-FT[0],p[:,2]; w=.045-.007*np.exp(-((z-.015)/.03)**2); r=np.sqrt((x/w)**2+np.abs((z-.042)/.112)**2.6+1e-9); return np.maximum((r-1)*.042,np.abs(p[:,1]-.0145)-.0105)-.002
    both('sole',sole,[.02,-.005,-.1],[.16,.04,.18],.0042,800,rig2)
    for m,s in((1,'L'),(-1,'R')):
        f=lambda p,m=m:shoe0(p*A([m,1,1])); w=lambda V,s=s:rig2(V,s)
        for i in range(3): z=.034+i*.020; stroke('sole',f,A([[.068,.088-i*.007,z],[.090,.098-i*.008,z+.003],[.112,.088-i*.007,z]])*A([m,1,1]),.0075,.0022,w,taper=0,n=5)
        for sd in(1,-1): stroke('sole',f,A([[.090+sd*.045,.034,.055],[.090+sd*.045,.055,.030],[.090+sd*.040,.074,.002]])*A([m,1,1]),.011,.0016,w,taper=0,n=6)
def ell_dir(p,c,r): q=p-c; t=q@ARM; n=np.linalg.norm(q-np.outer(t,ARM),axis=1); return np.sqrt((t/2.4)**2+n**2)-r
def ball():
    BC,BR=A([0,.105,.42]),.105; ph=(1+5**.5)/2; I=nz(A([v for a in(1,-1) for b in(ph,-ph) for v in([0,a,b],[a,b,0],[b,0,a])])); bs=lambda p:np.linalg.norm(p-BC,axis=1)-BR; bw=rig('ball')
    u=np.linalg.norm(I[:,None]-I[None],axis=2); L=u[u>.01].min(); V,F,N=sculpt(bs,BC-.12,BC+.12,.006,1500); add('ball_white',V,F,N,bw(V))
    for i in range(12):
        c=[j for j in range(12) if .01<u[i,j]<L*1.05]; e1=nz(np.cross(I[i],[.3,.5,.8])); e2=np.cross(I[i],e1); c.sort(key=lambda j:np.arctan2(I[j]@e2,I[j]@e1)); co=[nz(I[i]*2/3+I[j]/3) for j in c]
        ring=A([nz(co[k]*(1-t)+co[(k+1)%5]*t) for k in range(5) for t in(0,.33,.67)]); n=len(ring); V=np.concatenate([[I[i]],nz(I[i]*.5+ring*.5),ring])*BR+BC
        F=[[0,1+a,1+(a+1)%n] for a in range(n)]
        for a in range(n): x,y=1+a,1+(a+1)%n; F+=[[x,x+n,y],[y,x+n,y+n]]
        lay('ball_patch',bs,V,A(F),.0014,bw)
    for i in range(12):
        for j in range(i):
            if u[i,j]<L*1.05: stroke('ball_patch',bs,[BC+BR*nz(I[i]*(1-t)+I[j]*t) for t in(.33,.5,.67)],.0045,.0014,bw,taper=0,n=4)
def band():
    f=lambda p:ell(p,C,SK*1.10); n=nz(A([0,.96,-.24])); V,F,N=sculpt(lambda p:np.maximum(np.maximum(f(p),-(f(p)+.012)),np.abs((p-C)@n-.022)-.0115),C-.13,C+.13,.0036,900); add('band',V,F,N,hd(V))
# ================= animation
I3=np.eye(3); rx=lambda a:R.from_euler('x',a,degrees=True); ry=lambda a:R.from_euler('y',a,degrees=True); rz=lambda a:R.from_euler('z',a,degrees=True); ID=R.identity()
L1=np.linalg.norm(HIP-KN); L2=np.linalg.norm(KN-AN)
class Pose:
    def __init__(s): s.r={}; s.t={}; s.s={}
    def body(s,pos=(0,0,0),hips=ID,spine=ID,chest=ID,neck=ID,head=ID): s.t['hips']=BP[BI['hips']]+A(pos,float); s.r.update(hips=hips,spine=spine,chest=chest,neck=neck,head=head)
    def leg(s,side,ank,foot=ID,knee_out=0):
        m=1 if side=='L' else -1; h=s.r['hips']; d=A(ank,float)-(s.t['hips']+h.apply(HIP*A([m,1,1])-BP[BI['hips']])); D=min(np.linalg.norm(d),(L1+L2)*.998)
        k=np.pi-np.arccos(np.clip((L1**2+L2**2-D*D)/(2*L1*L2),-1,1)); q=np.arccos(np.clip((L1**2+D*D-L2**2)/(2*L1*D),-1,1))
        dy=-d[1]; a=np.arctan2(d[2],dy)+q; T=R.from_euler('z',np.arctan2(d[0],np.hypot(dy,d[2])))*R.from_euler('x',-a)
        ax=nz(d); T=R.from_rotvec(-ax*rad(knee_out)*m)*T; K=R.from_euler('x',k)
        s.r['thigh_'+side]=h.inv()*T; s.r['shin_'+side]=K; s.r['foot_'+side]=(T*K).inv()*foot
    def arm(s,side,down=28,swing=0,elbow=20,twist=0,hand=ID,out=None):
        m=1 if side=='L' else -1; d=ARM*A([m,1,1]); ax=np.cross(d,[0,0,1.])
        s.r['arm_'+side]=rx(-swing)*rz(-down*m)*R.from_rotvec(d*rad(twist)*m); s.r['fore_'+side]=R.from_rotvec(ax*rad(elbow)); s.r['hand_'+side]=hand
    def aim(s,side,up,fo,palm=(0,0,1)):
        m=1 if side=='L' else -1; d=ARM*A([m,1,1]); ref=A([0,0,1.])
        def al(v,h): v=nz(A(v,float)); h=A(h,float); h=nz(h-(h@v)*v); return R.from_matrix(np.stack([v,h,np.cross(v,h)],1)@np.stack([d,ref,np.cross(d,ref)],1).T)
        a=al(up,palm); f=al(fo,palm); s.r['arm_'+side]=a; s.r['fore_'+side]=a.inv()*f; s.r['hand_'+side]=ID
    def blink(s,b):
        for q in'LR': s.s['eye_'+q]=[1,1-.93*b,1]; s.t['lid_'+q]=BP[BI['lid_'+q]]+A([0,-.040*b,.002*b])
    def ball(s,p,r=ID,sc=1): s.t['ball']=A(p,float); s.r['ball']=r; s.s['ball']=[sc]*3
sn=lambda x:np.sin(2*np.pi*x); cs=lambda x:np.cos(2*np.pi*x)
def bl(t,*at): return max([0]+[max(0,1-abs(t-a)/.085) for a in at])

def key(t,ks):
    for (a,x),(b,y) in zip(ks,ks[1:]):
        if t<=b: k=ss(a,b,t) if b>a else 1; return A(x,float)*(1-k)+A(y,float)*k
    return A(ks[-1][1],float)
bl=lambda t,*at:max([0]+[max(0,1-abs(t-a)/.085) for a in at])
_blink=Pose.blink
def blink(s,b):
    for q in'LR': s.s['eye_'+q]=[1,1-.93*b,1]; s.t['lid_'+q]=BP[BI['lid_'+q]]+A([0,-.0125*b,.0006*b])
Pose.blink=blink; brow=lambda p,y:p.t.__setitem__('brows',BP[BI['brows']]+A([0,y,0])); BALL=A([0,.105,.42])
def idle(t,T=2.4):   # loose ready stance: arms hanging, body tipped forward, weight rolling from foot to foot
    p=Pose(); u=t/T; b=cs(2*u); s=sn(u)
    p.body((.020*s,-.070-.008*b,.0),rx(11)*rz(2.0*s)*ry(-7),rx(10)*rz(-1.4*s),rx(8+1.2*b)*ry(-3+3*s),rx(-7),rx(-17-1.2*b)*ry(7-3*s))
    p.leg('L',[.135,.070,.120],ry(16),knee_out=5); p.leg('R',[-.140,.082+.006*max(0,s),-.130],ry(-20)*rx(8+4*max(0,s)),knee_out=5)
    p.arm('L',down=15+1.5*b,swing=2-4*s,elbow=26+2*b,hand=rx(6)); p.arm('R',down=13+1.5*b,swing=-6+4*s,elbow=30+2*b,hand=rx(6))
    p.r['hair']=rx(-5+3*sn(2*u+.15))*rz(4*sn(u+.1)); p.blink(bl(t,1.3)); brow(p,0); p.ball(BALL+A([.02,0,.0]),rx(20)*ry(10)); return p
GAIT=dict( # share of the cycle on the ground, foot in front / behind, lift, lean, hips, bounce, arm swing, arm set back, elbow, twist
 walk=(.60,.21,-.23,.06,6,-.030,.012,17,-2,22,6), jog=(.38,.23,-.33,.20,20,-.066,.026,44,-14,86,10), run=(.28,.24,-.46,.33,31,-.092,.040,62,-24,106,14), sprint=(.235,.26,-.50,.38,40,-.108,.046,72,-25,110,16))
def gait(kind):
    st,zf,zb,lift,lean,hy,bob,arm,ab,elb,tw=GAIT[kind]; hard=dict(walk=.25,jog=.6,run=1,sprint=1.15)[kind]; V=(zf-zb)/st*(1-st)
    def f(t,T=1):
        p=Pose(); u=t/T; b=-cs(2*(u-st/2)); r=cs(u-st*.3); w0=cs(u-st/2)
        p.body((.012*w0*(1.4-hard*.5),hy+bob*b,0),rx(lean*.62)*ry(tw*r)*rz(-3.0*w0),ry(-tw*.7*r)*rx(lean*.24),ry(-tw*1.05*r)*rx(lean*.2)*rz(1.8*w0),rx(-lean*.36),rx(-lean*.66-1.2*b)*ry(tw*.8*r))
        for s,o,x in(('L',0,.058),('R',.5,-.058)):
            q=(u+o)%1
            if q<st: k=q/st; z=zf+(zb-zf)*k; h=max(0,(k-.50)/.50); y=.070+.090*hard*h*h*(1-.22*h); a=-(13*(1-k)**2)*min(1,hard*1.1)+60*min(1,hard)*h**1.4
            else: # the foot leaves and lands at the speed of the ground, and folds up behind on the way through
                k=(q-st)/(1-st); k2,k3=k*k,k*k*k; m0,m1=-V*.42,-V*(.30+.22*min(1,hard)); z=(2*k3-3*k2+1)*zb+(k3-2*k2+k)*m0+(-2*k3+3*k2)*zf+(k3-k2)*m1
                y0=.070+.0702*hard; y=y0*(1-ss(0,1,k))+.070*ss(0,1,k)+lift*np.sin(np.pi*k**.72)**1.25+.15*max(0,hard-.3)*np.sin(np.pi*min(1,max(0,(k-.34)/.62)))**1.3; a=60*min(1,hard)*(1-k)**1.5+62*hard*np.sin(np.pi*min(1,k*1.12))**1.2*(1-.55*k)-13*min(1,hard*1.1)*k**3
            p.leg(s,[x*(1.25-.35*hard),y,z],rx(a)); w=-cs(q-st*.40); p.arm(s,down=19-13*hard-6*hard*max(0,-w),swing=ab+arm*w,elbow=elb-5*hard*w,hand=rx(4))
        p.r['hair']=rx(-3-9*hard+6*hard*cs(2*u+.3))*rz(3.5*hard*sn(u)); p.blink(0); brow(p,0); p.ball(BALL); return p
    return f
def ready(t,T=1.0):   # facing an attacker: low, side on, on the toes, arms wide to feel for him
    p=Pose(); u=t/T; b=cs(2*u); s=sn(u); p.body((.018*s,-.150-.012*b,-.01),rx(20)*ry(-16)*rz(2*s),rx(11),rx(8)*ry(6),rx(-10),rx(-24)*ry(12))
    p.leg('L',[.185,.078+.006*max(0,b),.13],ry(20)*rx(4),knee_out=7); p.leg('R',[-.185,.082+.006*max(0,-b),-.13],ry(-26)*rx(9),knee_out=7)
    p.arm('L',down=-8+2*b,swing=12-3*s,elbow=36); p.arm('R',down=-4+2*b,swing=-2+3*s,elbow=40); p.r['hair']=rx(-5+3*b); p.blink(0); brow(p,-.001); p.ball(BALL); return p
SID=dict(side=(.50,.15,.60),guard=(.50,.17,.68)) # share on the ground, half step, metres per cycle
def low(p,b,s,yaw=0): p.body((.0,-.135+.014*b,-.01),rx(19)*ry(yaw)*rz(2.2*s),rx(11),rx(8),rx(-10),rx(-24)*ry(-yaw*.8))
def side(t,T=1):   # quick side steps to his left; played backwards they go right
    p=Pose(); u=t/T; low(p,cs(2*u),sn(u))
    for s,o,x in(('L',0,.19),('R',.5,-.19)):
        q=(u+o)%1
        if q<.5: k=q/.5; dx=.15-.30*k; y=.074
        else: k=(q-.5)/.5; e=k*k*(3-2*k); dx=-.15+.30*e; y=.074+.085*np.sin(np.pi*k)
        p.leg(s,[x+dx,y,.05 if s=='L' else -.05],ry(16 if s=='L' else -16)*rx(6),knee_out=5); p.arm(s,down=-10+4*cs(q),swing=6,elbow=38)
    p.r['hair']=rx(-5)*rz(4*sn(u)); p.blink(0); brow(p,-.001); p.ball(BALL); return p
def guard(t,T=1):   # stepping in and backing off without turning round; backwards time backs off
    p=Pose(); u=t/T; low(p,cs(2*u),sn(u),-10)
    for s,o,x in(('L',0,.14),('R',.5,-.14)):
        q=(u+o)%1
        if q<.5: k=q/.5; z=.17-.34*k; y=.074+.03*max(0,k-.6)
        else: k=(q-.5)/.5; e=k*k*(3-2*k); z=-.17+.34*e; y=.086*(1-k)+.074*k+.085*np.sin(np.pi*k)
        p.leg(s,[x,y,z],ry(12 if s=='L' else -12)*rx(6+10*max(0,np.sin(np.pi*2*(q-.4)))),knee_out=4); p.arm(s,down=-6,swing=4-10*cs(q),elbow=40)
    p.r['hair']=rx(-5+3*cs(2*u)); p.blink(0); brow(p,-.001); p.ball(BALL); return p
def shot(t,T=.74):   # one long last step, arms thrown wide, then the whole body whips through the ball
    p=Pose(); K=lambda *k:float(key(t,k)); H=.17; ya=K((0,-14),(.09,-42),(H,2),(.28,38),(.44,24),(T,0)); le=K((0,20),(.09,2),(H,20),(.29,26),(.48,24),(T,24)); r=K((0,.5),(.08,1),(H,.45),(.28,-.9),(.46,-.5),(T,0)); w=K((0,.3),(.08,1),(H,.75),(.30,.55),(.50,.2),(T,0))
    p.body(key(t,[(0,[.02,-.09,-.02]),(.09,[.06,-.165,-.05]),(H,[.07,-.095,.06]),(.29,[.06,-.035,.13]),(.46,[.02,-.07,.07]),(T,[0,-.092,0])]),ry(ya*.55)*rx(le*.62)*rz(-7*max(0,r)),ry(-ya*.35)*rx(le*.34),ry(-ya*.75)*rx(le*.30),rx(-6),ry(ya*.40)*rx(K((0,-6),(.09,6),(H,14),(.30,0),(T,-14))))
    p.leg('L',key(t,[(0,[.11,.15,.30]),(.06,[.125,.07,.36]),(H,[.12,.07,.06]),(.28,[.11,.085,-.12]),(.38,[.10,.13,-.26]),(.52,[.09,.32,-.26]),(T,[.07,.30,.06])]),ry(8)*rx(K((0,-16),(.06,-4),(.22,8),(.38,46),(.52,72),(T,24))))
    p.leg('R',key(t,[(0,[-.12,.20,-.38]),(.09,[-.16,.40,-.52]),(.135,[-.13,.22,-.22]),(H,[-.075,.10,.12]),(.22,[-.02,.26,.46]),(.30,[.03,.46,.58]),(.40,[.0,.32,.50]),(.52,[-.05,.10,.32]),(.58,[-.06,.07,.24]),(T,[-.06,.07,-.06])]),rx(K((0,56),(.09,82),(H,34),(.24,6),(.32,-8),(.52,-10),(T,6)))*ry(-8))
    p.arm('L',down=14-74*w,swing=-6-16*r,elbow=34+18*(1-w)); p.arm('R',down=14-66*w,swing=-10+30*r,elbow=40+20*(1-w))
    p.r['hair']=rx(K((0,-8),(.09,-16),(.24,16),(.40,-8),(T,-6))); p.blink(0); brow(p,-.001); p.ball(BALL); return p
def skid(t,T=.6):   # planting hard to stop or cut back
    p=Pose(); b=sn(t/T); p.body((.02,-.20+.006*b,-.10),rx(-13)*ry(-24),rx(10)*ry(6),rx(12)*ry(10),rx(-2),rx(-4)*ry(10))
    p.leg('R',[-.12,.085,.36],ry(-34)*rx(-10)); p.leg('L',[.17,.10,-.16],ry(26)*rx(30),knee_out=10); p.arm('L',down=-30,swing=-26,elbow=46); p.arm('R',down=-24,swing=30,elbow=52)
    p.r['hair']=rx(14); p.blink(0); brow(p,-.002); p.ball(BALL); return p
def kick(t,T=2):
    p=Pose(); st=.72; K=lambda *k:float(key(t,k)); ya=K((0,0),(.5,-38),(st,8),(1.0,46),(1.35,30),(2,0)); le=K((0,0),(.5,8),(st,-9),(1,-18),(1.4,-4),(2,0)); cr=K((0,1),(.3,.3),(1.4,.3),(2,1))
    p.body(key(t,[(0,[0,-.06,0]),(.3,[.03,-.05,.04]),(.55,[.075,-.075,.06]),(st,[.085,-.045,.07]),(1,[.085,-.012,.09]),(1.4,[.03,-.04,.04]),(2,[0,-.06,0])]),ry(ya*.55)*rx(le*.7+9*cr),ry(-ya*.35)*rx(-le*.5+7*cr),ry(-ya*.75)*rx(-le*.9+7),rx(-2),ry(ya*.45)*rx(K((0,-12),(.5,8),(st,12),(1,-8),(2,-12))))
    p.leg('L',key(t,[(0,[.15,.07,.05]),(.16,[.14,.17,.08]),(.32,[.13,.07,.12]),(1.4,[.13,.07,.12]),(1.6,[.14,.12,.08]),(1.8,[.15,.07,.05]),(2,[.15,.07,.05])]),ry(12))
    p.leg('R',key(t,[(0,[-.15,.07,-.08]),(.25,[-.15,.15,-.26]),(.52,[-.17,.50,-.46]),(.64,[-.14,.22,-.16]),(st,[-.06,.085,.27]),(.82,[.02,.42,.56]),(1.0,[.09,.80,.56]),(1.3,[-.03,.42,.36]),(1.6,[-.15,.07,.0]),(2,[-.15,.07,-.08])]),rx(K((0,0),(.52,72),(st,32),(1,-34),(1.35,-5),(1.6,0),(2,0)))*ry(-10))
    k=K((0,0),(.5,1),(st,.55),(1,-1),(1.4,-.4),(2,0)); p.arm('L',down=14-46*abs(k),swing=4+38*k,elbow=34+14*abs(k)); p.arm('R',down=14-36*abs(k),swing=4-52*k,elbow=38+8*abs(k))
    p.r['hair']=rx(K((0,-4),(.5,-14),(.8,16),(1.1,-12),(1.5,5),(2,-4))); p.blink(bl(t,1.6)); brow(p,K((0,0),(.5,-.0025),(st,-.003),(1,.002),(2,0))); b=A([-.05,.105,.42])
    if t<st: p.ball(b)
    elif t<1.5: q=t-st; p.ball(b+A([.5*q,3.0*q-1.9*q*q,10*q]),rx(900*q))
    else: k=ss(1.62,1.86,t); p.ball(b+A([0,.35*(1-k),0]),ID,max(.001,k))
    return p
def cheer(t,T=1.2):
    p=Pose(); u=t/T; q=np.clip((u-.28)/.44,0,1); h=4*q*(1-q); j=.26*h; cr=-.15*(np.exp(-((u-.17)/.085)**2)+np.exp(-((u-.82)/.08)**2)); a=ss(.12,.36,u)*ss(1.0,.78,u)
    p.body((0,j+cr-.02,0),rx(-8*h+18*(1-a)),rx(-5*a+6*(1-a)),rx(-9*a+7*(1-a)),rx(-3),rx(-12*a-6*(1-a))*rz(5*sn(u)))
    p.leg('L',[.11+.05*h,.07+j+.05*h,.03-.04*h],rx(28*h)*ry(10),knee_out=6); p.leg('R',[-.11-.03*h,.07+j+.24*h,-.03-.20*h],rx(52*h)*ry(-10),knee_out=6)
    for s in'LR': p.arm(s,down=16-122*a,swing=-18*(1-a)+10*a,elbow=54-34*a)
    p.r['hair']=rx(-6+14*(h-.5)*a); p.blink(0); brow(p,.0025*a); p.ball([.34,.105,.12],ry(30)); return p
# ---- match moves
def at(p,side,off,foot=ID,ko=0): h=p.r['hips']; p.leg(side,p.t['hips']+h.apply(A(off,float)),h*foot,ko)
def mirror(p):
    q=Pose(); sw=lambda b:b[:-1]+{'L':'R','R':'L'}[b[-1]] if b[-2:] in('_L','_R') else b
    for b,r in p.r.items(): x,y,z,w=r.as_quat(); q.r[sw(b)]=R.from_quat([x,-y,-z,w])
    for b,t in p.t.items(): q.t[sw(b)]=A(t)*MX
    for b,v in p.s.items(): q.s[sw(b)]=v
    return q
def pass_(t,T=.5):   # side of the foot, short swing, eyes up
    p=Pose(); K=lambda *k:float(key(t,k)); w=K((0,0),(.09,1),(.17,-.4),(.27,-1),(T,0))
    p.body((.03,-.075,.03),ry(-12*w)*rx(11),ry(7*w)*rx(8),ry(12*w)*rx(7),rx(-6),rx(2)*ry(-5*w))
    p.leg('L',[.125,.07,.03],ry(12)); p.leg('R',key(t,[(0,[-.12,.08,-.10]),(.09,[-.15,.20,-.30]),(.17,[-.04,.09,.18]),(.27,[.03,.20,.36]),(.40,[-.05,.10,.16]),(T,[-.10,.07,.02])]),ry(K((0,-10),(.17,-55),(.3,-25),(T,-10)))*rx(K((0,0),(.09,34),(.17,2),(.27,-10),(T,0))))
    p.arm('L',down=12-12*abs(w),swing=-2+22*w,elbow=28); p.arm('R',down=12-12*abs(w),swing=-2-24*w,elbow=32); p.r['hair']=rx(-7*w); p.blink(0); brow(p,0); p.ball(BALL); return p
def slide(t,T=.95):
    p=Pose(); K=lambda *k:float(key(t,k)); d=K((0,0),(.16,1),(.60,1),(T,0))
    p.body((0,-.06-.53*d,-.02*d),rx(10-52*d)*rz(-14*d),rx(6+10*d),rx(5+14*d),rx(-2),rx(-10+22*d))
    y=p.t['hips'][1]; p.leg('R',A([-.15,.07,-.08])*(1-d)+A([-.05,.10,.62])*d,rx(-62*d)*ry(-10)); p.leg('L',A([.16,.07,.08])*(1-d)+A([.20,.09,.16])*d,ry(40*d)*rx(30*d),knee_out=52*d)
    p.arm('L',down=6-20*d,swing=-6-40*d,elbow=40-16*d); p.arm('R',down=4-44*d,swing=6+16*d,elbow=46-14*d); p.r['hair']=rx(-16*d); p.blink(0); brow(p,-.002*d); p.ball(BALL); return p
def diveL(t,T=1.15):
    p=Pose(); K=lambda *k:float(key(t,k)); d=K((0,0),(.10,.12),(.30,1),(.78,1),(T,0)); air=K((0,0),(.10,-.25),(.26,1),(.46,0),(T,0)); up=K((0,0),(.22,1),(.74,1),(T,0))
    p.body((.42*d,-.10+.26*max(air,0)+.3*min(air,0)-(.50*d if t>.26 else .50*d*ss(.12,.30,t)*.6),0),rz(-80*d)*rx(8*(1-d)),rz(-6*d)*rx(7*(1-d)),rz(-6*d)*rx(5*(1-d)),rz(8*d),rz(16*d)*rx(-10*(1-d)))
    k=1-d; h=p.t['hips']; 
    for s,g,o in(('L',[.17,.07,.06],[.10,-.60,.03]),('R',[-.17,.07,-.04],[-.16,-.50,-.14])):
        w=h+p.r['hips'].apply(A(o,float)); w[1]=max(w[1],.06); p.leg(s,A(g)*k+w*d,p.r['hips'] if d>.5 else ID,8)
    p.arm('L',down=6-128*up,swing=6*up,elbow=44-36*up); p.arm('R',down=6-112*up,swing=22*up,elbow=44-26*up); p.r['hair']=rz(20*d); p.blink(0); brow(p,.001); p.ball(BALL); return p
diveR=lambda t,T=1.15:mirror(diveL(t,T))
def hold(t,T=2.4):   # the ball hugged in front of the chest, a hand on each side of it
    p=Pose(); u=t/T; b=cs(2*u); s=sn(u); p.body((.014*s,-.065-.006*b,-.01),rx(8)*rz(1.5*s),rx(9),rx(9+b),rx(-4),rx(-12-b)*ry(6*s))
    p.leg('L',[.14,.07,.09],ry(16),knee_out=4); p.leg('R',[-.14,.075,-.10],ry(-18),knee_out=4)
    for m,s_ in((1,'L'),(-1,'R')): p.aim(s_,[.40*m,-.76,.40],[-.42*m,.42,.80],[-.95*m,.1,0])
    p.r['hair']=rx(-4+2*b); p.blink(bl(t,1.3)); brow(p,0); p.ball(BALL); return p
def grabL(t,T=1.15):   # the dive with the ball in both hands: reached out, pulled in, then up on his feet hugging it
    p=diveL(t,T); g=ss(.66,.90,t); k=ss(.88,1.12,t)
    for m,s_ in((1,'L'),(-1,'R')): # directions are read in the frame of his chest, so they follow him down and up
        p.aim(s_,A([.12*m,.66,.66])*(1-g)+A([.42*m,-.45,.62])*(g*(1-k))+A([.40*m,-.76,.40])*(g*k),A([-.26*m,.74,.60])*(1-g)+A([-.44*m,.40,.80])*(g*(1-k))+A([-.42*m,.42,.80])*(g*k),[-.95*m,.1,0])
    return p
grabR=lambda t,T=1.15:mirror(grabL(t,T))
def gkready(t,T=1.1):   # on the line: wide and low, hands hanging in front of the knees
    p=Pose(); u=t/T; b=cs(2*u); s=sn(u); p.body((.020*s,-.185-.014*b,-.03),rx(26)*rz(1.8*s),rx(12),rx(9),rx(-10),rx(-31)*ry(-2*s))
    p.leg('L',[.215,.074+.006*max(0,b),.03],ry(20)*rx(5),knee_out=8); p.leg('R',[-.215,.074+.006*max(0,-b),.03],ry(-20)*rx(5),knee_out=8)
    p.arm('L',down=4+2*b,swing=34-3*s,elbow=34,hand=rx(-8)); p.arm('R',down=4+2*b,swing=34+3*s,elbow=34,hand=rx(-8)); p.r['hair']=rx(-4+3*b); p.blink(0); brow(p,-.001); p.ball(BALL); return p
def throw(t,T=.6):
    p=Pose(); K=lambda *k:float(key(t,k)); w=K((0,0),(.18,1),(.32,-1),(T,0))
    p.body((0,-.06,.04-.05*w),ry(-20*w)*rx(8-6*w),ry(-8*w)*rx(6-6*w),ry(-16*w)*rx(5-8*w),rx(-2),ry(26*w)*rx(-6))
    p.leg('L',key(t,[(0,[.15,.07,.05]),(.14,[.14,.16,.16]),(.26,[.14,.07,.28]),(T,[.15,.07,.05])]),ry(8)); p.leg('R',[-.15,.07+.03*max(0,-w),-.14],ry(-26)*rx(18*max(0,-w)))
    p.arm('R',down=-34-20*abs(w),swing=20-95*w if w<0 else 20-60*w,elbow=26+50*max(w,0)); p.arm('L',down=-8,swing=30*w+12,elbow=40); p.r['hair']=rx(8*w); p.blink(0); brow(p,0); p.ball(BALL); return p
def overhead(t,T=1.25):
    p=Pose(); K=lambda *k:float(key(t,k)); th=K((0,10),(.12,14),(.40,-112),(.62,-98),(.90,-78),(T,8)); y=K((0,-.06),(.12,-.18),(.38,.34),(.62,-.56),(.90,-.56),(T,-.06)); tk=K((0,0),(.14,0),(.28,1),(.62,.9),(.9,.55),(T,0))
    p.body((0,y,-.12*tk),rx(th),rx(8*(1-tk)+10*tk),rx(6+8*tk),rx(6*tk),rx(-10+34*tk))
    k=1-tk; h=p.t['hips']; kr=K((0,0),(.26,0),(.42,1),(.62,.6),(1,0)); 
    for s,g,o in(('R',[-.15,.07,-.06],A([-.07,-.42,.28])*(1-kr)+A([-.05,-.10,.62])*kr),('L',[.15,.07,.08],A([.09,-.30,.42])*(1-kr)+A([.09,-.55,.16])*kr)):
        w=h+p.r['hips'].apply(A(o,float)); w[1]=max(w[1],.07); p.leg(s,A(g)*k+w*tk,p.r['hips']*rx(20) if tk>.5 else ID,6)
    p.arm('L',down=6-52*tk,swing=-20*tk,elbow=40-16*tk); p.arm('R',down=6-52*tk,swing=-20*tk,elbow=40-16*tk); p.r['hair']=rx(20*tk); p.blink(0); brow(p,-.002); p.ball(BALL); return p
def stumble(t,T=.8):
    p=Pose(); K=lambda *k:float(key(t,k)); d=K((0,0),(.18,1),(.42,.7),(T,0))
    p.body((.05*d,-.06-.20*d,.10*d),rx(12+30*d)*rz(-8*d),rx(8+14*d),rx(6+8*d),rx(-6),rx(-14-22*d))
    p.leg('L',key(t,[(0,[.14,.07,.05]),(.18,[.14,.16,.42]),(.30,[.14,.07,.46]),(.6,[.14,.10,.2]),(T,[.15,.07,.05])]),ry(8)); p.leg('R',[-.14,.07+.10*d,-.12-.22*d],rx(46*d)*ry(-10))
    p.arm('L',down=6-60*d,swing=16*d,elbow=36); p.arm('R',down=6-44*d,swing=-26*d,elbow=36); p.r['hair']=rx(18*d); p.blink(K((0,0),(.12,1),(.4,1),(.5,0),(T,0))); brow(p,0); p.ball(BALL); return p
def sad(t,T=2.8):
    p=Pose(); u=t/T; b=sn(u); p.body((0,-.075,-.02),rx(30+2*b),rx(16+2*b),rx(10),rx(6),rx(20+4*b)*ry(4*sn(u)))
    p.leg('L',[.13,.07,.04],ry(12)); p.leg('R',[-.13,.07,-.03],ry(-12))
    for m,s in((1,'L'),(-1,'R')): p.aim(s,[.34*m,-.93,.34],[-.20*m,-.88,.10],[.2*m,.2,1])
    p.r['hair']=rx(10); p.blink(ss(.1,.2,u)*ss(.6,.5,u)); brow(p,.002); p.ball(BALL); return p
def shuffle(t,T=.5):
    p=Pose(); u=t/T; b=cs(2*u); s=sn(u); p.body((.0,-.10+.02*b,0),rx(12)*rz(3*s),rx(8),rx(6),rx(-6),rx(-14))
    p.leg('L',[.20+.09*s,.07+.07*max(0,cs(u)),.04],ry(14)); p.leg('R',[-.20+.09*s,.07+.07*max(0,-cs(u)),.04],ry(-14))
    for m in'LR': p.arm(m,down=-4,swing=22,elbow=62)
    p.r['hair']=rx(-4+4*b); p.blink(0); brow(p,-.001); p.ball(BALL); return p
def sit(t,T=2.4):
    p=Pose(); u=t/T; b=sn(u); p.body((0,-.76+.08,0),rx(-4),rx(8+b),rx(8),rx(-4),rx(-4+2*b)*ry(8*sn(u+.2)))
    p.leg('L',[.12,-.37,.36],ry(10)); p.leg('R',[-.11,-.37,.32],ry(-8)); p.arm('L',down=20,swing=34,elbow=48); p.arm('R',down=20,swing=30,elbow=52); p.r['hair']=rx(-2); p.blink(0); brow(p,.001); p.ball(BALL); return p
def ground(t,T=2.4):
    p=Pose(); u=t/T; b=sn(u); p.body((0,-.76+.12,0),rx(-16),rx(14+b),rx(12),rx(-2),rx(4+2*b))
    p.leg('L',[.16,.07,.40],ry(14),knee_out=10); p.leg('R',[-.16,.07,.36],ry(-14),knee_out=10); p.arm('L',down=10,swing=52,elbow=44); p.arm('R',down=10,swing=50,elbow=46); p.r['hair']=rx(-2); p.blink(0); brow(p,.001); p.ball(BALL); return p
def feint(t,T=.42):   # step over, sell it with the shoulders
    p=Pose(); K=lambda *k:float(key(t,k)); w=K((0,0),(.13,1),(.27,-.8),(T,0)); d=K((0,0),(.1,1),(.32,1),(T,0))
    p.body((.11*w,-.09-.07*d,.0),rx(13)*rz(-9*w)*ry(-14*w),rx(9)*rz(-5*w),rx(7)*ry(-20*w)*rz(-7*w),rx(-6),rx(-14)*ry(22*w))
    p.leg('L',[.17+.06*w,.07,-.06],ry(18)); p.leg('R',key(t,[(0,[-.12,.08,0]),(.09,[-.02,.24,.34]),(.18,[.16,.18,.40]),(.27,[-.18,.10,.22]),(T,[-.15,.07,.02])]),ry(-14)*rx(8*d))
    p.arm('L',down=-12-16*w,swing=16*w,elbow=44); p.arm('R',down=-12+16*w,swing=-16*w,elbow=44); p.r['hair']=rz(9*w); p.blink(0); brow(p,.001); p.ball(BALL); return p
def rollL(t,T=.36):   # sole on the ball, drag it across
    p=Pose(); K=lambda *k:float(key(t,k)); d=K((0,0),(.12,1),(.24,.8),(T,0))
    p.body((.10*d,-.09-.05*d,0),rx(12)*rz(-8*d),rx(8),rx(7)*ry(10*d),rx(-6),rx(-14))
    p.leg('R',key(t,[(0,[-.12,.09,.04]),(.10,[-.02,.24,.30]),(.24,[.20,.22,.22]),(T,[.02,.08,.06])]),rx(-12*d)); p.leg('L',key(t,[(0,[.15,.07,.02]),(.18,[.17,.16,-.04]),(.30,[.30,.07,.02]),(T,[.18,.07,.02])]),ry(12))
    p.arm('L',down=-20*d,swing=4,elbow=40); p.arm('R',down=-6*d,swing=12,elbow=46); p.r['hair']=rz(10*d); p.blink(0); brow(p,0); p.ball(BALL); return p
rollR=lambda t,T=.36:mirror(rollL(t,T))
def drag(t,T=.40):    # stop it dead and turn away
    p=Pose(); K=lambda *k:float(key(t,k)); d=K((0,0),(.12,1),(.26,.7),(T,0))
    p.body((0,-.10-.12*d,-.08*d),rx(12-20*d)*ry(26*d),rx(9),rx(7)*ry(16*d),rx(-4),rx(-12+8*d))
    p.leg('R',key(t,[(0,[-.12,.08,.10]),(.10,[-.08,.24,.42]),(.26,[-.10,.20,.06]),(T,[-.14,.07,-.04])]),rx(-14*d)); p.leg('L',[.17,.07,-.05-.06*d],ry(24)); p.arm('L',down=-26*d,swing=-20*d,elbow=42); p.arm('R',down=-20*d,swing=24*d,elbow=46); p.r['hair']=rx(12*d); p.blink(0); brow(p,-.001); p.ball(BALL); return p
def poke(t,T=.42):    # standing tackle
    p=Pose(); K=lambda *k:float(key(t,k)); d=K((0,0),(.09,1),(.20,.9),(T,0))
    p.body((.02,-.09-.12*d,.10*d),rx(14+6*d)*ry(20*d),rx(8),rx(6)*ry(10*d),rx(-6),rx(-16))
    p.leg('R',key(t,[(0,[-.14,.08,-.06]),(.09,[-.02,.13,.60]),(.20,[.04,.12,.56]),(T,[-.14,.07,0])]),ry(-32*d)*rx(-8*d)); p.leg('L',[.16,.07,-.05],ry(18)*rx(14*d)); p.arm('L',down=-24*d,swing=34*d,elbow=40); p.arm('R',down=-18*d,swing=-30*d,elbow=46); p.r['hair']=rx(-8*d); p.blink(0); brow(p,-.002); p.ball(BALL); return p
def header(t,T=.72):
    p=Pose(); K=lambda *k:float(key(t,k)); j=K((0,0),(.08,-.4),(.24,1),(.32,1),(.50,0),(T,0)); w=K((0,0),(.16,-1),(.26,1),(.42,.6),(T,0)); a=max(j,0)
    p.body((0,-.05+.30*a+.22*min(j,0),0),rx(6+14*w),rx(6+16*w),rx(4+14*w),rx(8*w),rx(-8+18*w)); h=.27*a
    p.leg('L',[.12,.07+h,.02-.14*a],rx(34*a)*ry(8)); p.leg('R',[-.12,.07+h+.10*a,-.05-.18*a],rx(50*a)*ry(-8)); p.arm('L',down=-30*a+4,swing=-24*w,elbow=60); p.arm('R',down=-30*a+4,swing=-24*w,elbow=60); p.r['hair']=rx(-14*w); p.blink(K((0,0),(.22,1),(.30,1),(.4,0),(T,0))); brow(p,-.002); p.ball(BALL); return p
def shield(t,T=1.6):  # wide, low, arm across the defender
    p=Pose(); u=t/T; b=cs(2*u); s=sn(u); p.body((.03*s,-.16-.012*b,-.03),rx(16)*ry(18)*rz(2*s),rx(10),rx(8)*ry(6),rx(-6),rx(-16)*ry(-34))
    p.leg('L',[.21,.07,.10],ry(26),knee_out=8); p.leg('R',[-.20,.075,-.12],ry(-30)*rx(6),knee_out=8); p.arm('L',down=-18+2*b,swing=6,elbow=34); p.arm('R',down=-46+2*b,swing=-26,elbow=30); p.r['hair']=rx(-4+3*b); p.blink(0); brow(p,-.001); p.ball(BALL); return p
def wheel(t,T=1):    # running away with the arms out
    p=gait('run')(t,T); u=t/T; b=.5+.5*sn(u); a=rz(7*sn(u))
    p.arm('L',down=-44+5*b,swing=2,elbow=12); p.arm('R',down=-44+5*(1-b),swing=2,elbow=12); p.r['chest']=p.r['chest']*rx(-9)*a; p.r['head']=p.r['head']*rx(6); brow(p,.003); return p
def kneel(t,T=1.6):  # knee slide, chest out, fists clenched
    p=Pose(); u=t/T; b=sn(u); p.body((0,-.415+.006*b,0),rx(-14+1.5*b),rx(-8),rx(-12+2*b),rx(-4),rx(-10-3*b))
    p.leg('L',[.17,.055,-.36],rx(74)*rz(-6)); p.leg('R',[-.17,.055,-.36],rx(74)*rz(6))
    p.arm('L',down=-26+4*b,swing=-10,elbow=52+6*b); p.arm('R',down=-26+4*b,swing=-10,elbow=52+6*b); p.r['hair']=rx(-8+3*b); p.blink(.96); brow(p,.0025); p.ball(BALL); return p
def fist(t,T=1.1):   # bouncing on the toes, pumping a fist
    p=Pose(); u=t/T; b=abs(sn(u)); w=cs(2*u); j=.045*b
    p.body((.012*sn(u),-.045+j,0),rx(6),rx(3),rx(-2-3*b),rx(-3),rx(-9)*ry(6*sn(u)))
    p.leg('L',[.12,.07+j*.9,.05],ry(12)*rx(14*b)); p.leg('R',[-.12,.07+j*.9,-.04],ry(-12)*rx(14*b)); p.arm('R',down=-96+10*w,swing=10,elbow=66+20*w); p.arm('L',down=-12,swing=14+8*w,elbow=78); p.r['hair']=rx(-3+5*w); p.blink(0); brow(p,.002); p.ball(BALL); return p
def armsup(p,ux,uz,fx,fz,fy=.75,uy=.95):
    for m,q in((1,'L'),(-1,'R')): p.aim(q,[ux*m,uy,uz],[-fx*m,fy,fz],[-m,0,.2])
def tihold(t,T=2.4):  # waiting to throw in, ball behind the head
    p=Pose(); u=t/T; b=sn(u); p.body((0,-.04-.006*b,0),rx(-3),rx(-5+b),rx(-7),rx(-2),rx(8+b)); p.leg('L',[.12,.07,.10],ry(10)); p.leg('R',[-.12,.07,-.12],ry(-12)); armsup(p,.30,-.10,.42,-.55,.72); p.r['hair']=rx(-3+b); p.blink(bl(t,1.1)); brow(p,0); p.ball(BALL); return p
def throwin(t,T=.7):
    p=Pose(); K=lambda *k:float(key(t,k)); w=K((0,0),(.16,-1),(.32,1),(.46,1.15),(T,0)); f=max(w,0); b=max(-w,0)
    p.body((0,-.05-.03*b,.07*f-.03*b),rx(-3-7*b+16*f),rx(-5-9*b+14*f),rx(-7-10*b+16*f),rx(-2),rx(8+8*b-18*f)); p.leg('L',[.12,.07,.12],ry(8)); p.leg('R',[-.12,.07+.05*f,-.14],ry(-10)*rx(34*f))
    armsup(p,.30,-.10-.15*b+.62*f,.42-.3*f,-.55-.2*b+1.5*f,.72-.45*f,.95-.35*f); p.r['hair']=rx(-3-10*b+14*f); p.blink(0); brow(p,-.002); p.ball(BALL); return p
def jump(t,T,h,a=.18,z=.62):
    q=np.clip((t/T-a)/(z-a),0,1); return h*4*q*(1-q)
def punch(t,T=.8):    # keeper clears a cross with both fists
    p=Pose(); K=lambda *k:float(key(t,k)); j=jump(t,T,.30); a=K((0,0),(.16,.4),(.28,1),(.44,1),(T,0)); c=K((0,0),(.12,1),(.22,0),(.5,.0),(.58,.7),(T,0)); y=-.07-.13*c+j
    p.body((0,y,0),rx(8-10*a),rx(6-9*a),rx(5-10*a),rx(-3),rx(-10-8*a)); p.leg('L',[.12,.07+j*1.0,.04],ry(10)*rx(24*a)); p.leg('R',[-.10,.07+j*1.5+.10*a,-.03-.10*a],ry(-10)*rx(50*a),knee_out=6)
    e=K((0,0),(.20,0),(.29,1),(.42,.9),(T,0)); 
    for m,q in((1,'L'),(-1,'R')): p.aim(q,[.40*m*(1-.6*a),-.75*(1-a)+.72*a,.45+.25*e],[-.34*m*(1-.5*e),.35+.35*e,.55+.4*e],[-.5*m,.2,.5])
    p.r['hair']=rx(-10*a); p.blink(0); brow(p,-.002); p.ball(BALL); return p
def leap(t,T=1.0):    # full stretch to tip one over the bar
    p=Pose(); K=lambda *k:float(key(t,k)); j=jump(t,T,.46,.14,.60); a=K((0,0),(.14,.2),(.28,1),(.50,1),(T,0)); c=K((0,0),(.10,1),(.20,0),(.58,0),(.66,.9),(T,0)); y=-.07-.15*c+j
    p.body((0,y,-.05*a),rx(8-16*a)*rz(-6*a),rx(6-12*a)*rz(-5*a),rx(5-14*a)*rz(-6*a),rx(-3),rx(-12-16*a)); p.leg('L',[.10,.07+j*.95,.0],rx(38*a)); p.leg('R',[-.11,.07+j*1.25,-.08*a],rx(56*a),knee_out=5)
    p.aim('R',[-.14,-.8*(1-a)+.98*a,.25-.35*a],[.06,.1+.88*a,.6-.65*a],[.3,0,1]); p.aim('L',[.55,-.7*(1-a)+.35*a,.3],[.15,.3*a-.1,.75],[-.6,.2,0]); p.r['hair']=rx(-14*a); p.blink(0); brow(p,.002); p.ball(BALL); return p
def spread(t,T=.95):  # one on one: down on a knee, everything as wide as it goes
    p=Pose(); K=lambda *k:float(key(t,k)); d=K((0,0),(.14,1),(.62,1),(T,0)); k=1-d; p.body((-.04*d,-.07-.37*d,.05*d),rx(8+10*d),rx(6+4*d),rx(5+4*d),rx(-3),rx(-12-8*d))
    p.leg('L',A([.15,.07,.05])*k+A([.50,.09,.14])*d,ry(20+45*d)*rz(-20*d),knee_out=10); p.leg('R',A([-.15,.07,-.05])*k+A([-.20,.055,-.32])*d,rx(76*d),knee_out=24*d)
    for m,q in((1,'L'),(-1,'R')): p.aim(q,[(.35*k+.86*d)*m,-.8*k-.42*d,.3],[(.0*k+.90*d)*m,-.1*k-.32*d,.8*k+.34*d],[-.1*m,0,1])
    p.r['hair']=rx(-8*d); p.blink(0); brow(p,.003*d); p.ball(BALL); return p
def dhead(t,T=1.15):  # diving header
    p=Pose(); K=lambda *k:float(key(t,k)); d=K((0,.1),(.18,1),(.72,1),(T,0)); y=K((0,-.06),(.08,-.10),(.22,-.06),(.42,-.60),(.72,-.62),(T,-.06)); n=K((0,0),(.12,-1),(.22,1),(.40,0),(T,0))
    p.body((0,y,.10*d),rx(8+76*d),rx(6-10*d),rx(5-14*d+8*n),rx(-14*d+10*n),rx(-10-34*d+16*n)); h=p.t['hips']; k=1-d
    for q,g,o in(('L',[.14,.07,.05],[.08,-.60,-.05]),('R',[-.14,.07,-.06],[-.10,-.52,-.18])): w=h+p.r['hips'].apply(A(o,float)); w[1]=max(w[1],.07); p.leg(q,A(g)*k+w*d,p.r['hips']*rx(30) if d>.5 else ID,8)
    for m,q in((1,'L'),(-1,'R')): f=ss(.24,.40,t)*ss(T,.8,t); p.arm(q,down=6-36*d,swing=-10*d+96*f,elbow=36-10*d)
    p.r['hair']=rx(26*d); p.blink(0); brow(p,-.002); p.ball(BALL); return p
def volley(t,T=.75):  # side-on, leg swung level with the hip
    p=Pose(); K=lambda *k:float(key(t,k)); w=K((0,0),(.10,-1),(.20,.55),(.30,1),(.46,.5),(T,0)); d=K((0,0),(.12,.8),(.20,1),(.32,1),(T,0)); p.body((.10*d,-.05-.05*d,.02),ry(34*w)*rz(-32*d)*rx(6),ry(-10*w)*rz(-4*d)*rx(5),ry(-28*w)*rz(8*d)*rx(5),rz(8*d),rz(14*d)*rx(-6)); h=p.t['hips']; k=1-d
    p.leg('L',[.13,.07,.03],ry(16+20*w)); f=A(key(t,[(0,[-.14,-.60,-.05]),(.10,[-.46,-.34,-.30]),(.20,[-.34,-.16,.52]),(.30,[.10,-.10,.60]),(.46,[.04,-.40,.40]),(T,[-.14,-.62,.0])])); g=h+f; g[1]=max(g[1],.07); p.leg('R',g,rx(38*d)*ry(-50*d),knee_out=22*d)
    p.arm('L',down=10-52*d,swing=26*w,elbow=34); p.arm('R',down=8-60*d,swing=-40*w,elbow=30); p.r['hair']=rx(-8)*rz(-14*w); p.blink(0); brow(p,-.0025); p.ball(BALL); return p
def heel(t,T=.45):    # backheel
    p=Pose(); K=lambda *k:float(key(t,k)); w=K((0,0),(.09,1),(.19,-1),(.28,-.8),(T,0)); p.body((.03,-.08,.0),rx(10+4*w),rx(7),rx(6)*ry(8*w),rx(-4),rx(-6)*ry(-26*max(-w,0))); p.leg('L',[.12,.07,.04],ry(10)); p.leg('R',key(t,[(0,[-.12,.09,.0]),(.09,[-.09,.20,.30]),(.19,[-.08,.13,-.12]),(.28,[-.09,.30,-.40]),(T,[-.12,.08,-.05])]),rx(K((0,0),(.09,-16),(.19,16),(.28,54),(T,0)))); p.arm('L',down=4,swing=20*w,elbow=44); p.arm('R',down=2,swing=-22*w,elbow=48); p.r['hair']=rx(-5*w); p.blink(0); brow(p,.001); p.ball(BALL); return p
def chest(t,T=.42):
    p=Pose(); d=sn(min(.5,t/T*.5+.0)) if t<T else 0; d=np.sin(np.pi*np.clip(t/T,0,1)); p.body((0,-.09,-.02*d),rx(9-15*d),rx(7-13*d),rx(5-14*d),rx(-2+8*d),rx(-10+20*d)); p.leg('L',[.15,.07,.10],ry(14)); p.leg('R',[-.14,.07,-.10],ry(-14)*rx(12*d))
    for q in'LR': p.arm(q,down=4-34*d,swing=-14*d,elbow=46-10*d)
    p.r['hair']=rx(-8*d); p.blink(0); brow(p,.001); p.ball(BALL); return p
def thigh(t,T=.42):
    p=Pose(); d=np.sin(np.pi*np.clip(t/T,0,1)); p.body((.05*d,-.05,0),rx(6-5*d)*rz(-4*d),rx(6),rx(5),rx(-4),rx(2+8*d)); p.leg('L',[.12,.07,.0],ry(12)); p.leg('R',A([-.13,.07,-.04])*(1-d)+A([-.08,.40,.16])*d,rx(18*d)); p.arm('L',down=4-26*d,swing=16*d,elbow=44); p.arm('R',down=2-30*d,swing=-22*d,elbow=40); p.r['hair']=rx(-4); p.blink(0); brow(p,0); p.ball(BALL); return p
def kill(t,T=.36):    # cushion a firm pass
    p=Pose(); K=lambda *k:float(key(t,k)); d=K((0,.6),(.08,1),(.22,.3),(T,0)); p.body((.04,-.10-.02*d,-.02*d),rx(9),rx(8),rx(6)*ry(10*d),rx(-6),rx(8*d-6)); p.leg('L',[.14,.07,-.02],ry(16)); p.leg('R',A([-.13,.07,.02])*(1-d)+A([-.08,.17,.34])*d,ry(-34*d)*rx(-14*d)); p.arm('L',down=2-16*d,swing=10*d,elbow=46); p.arm('R',down=2-20*d,swing=-14*d,elbow=46); p.r['hair']=rx(-4+4*d); p.blink(0); brow(p,0); p.ball(BALL); return p
def fall(t,T=1.45):   # brought down: over the leg, along the grass, back up
    p=Pose(); K=lambda *k:float(key(t,k)); d=K((0,.15),(.20,.8),(.32,1),(.82,1),(1.12,.30),(T,0)); y=K((0,-.08),(.14,-.05),(.32,-.60),(.40,-.57),(.48,-.61),(.82,-.60),(1.12,-.34),(T,-.08)); r_=K((0,0),(.3,6),(.48,16),(.82,6),(T,0))
    p.body((0,y,.12*d),rx(10+74*d)*rz(r_*.4),rx(7-6*d),rx(6-10*d),rx(-10*d),rx(-10-24*d)*ry(r_)); h=p.t['hips']; k=1-d; kn=K((0,0),(.7,0),(1.0,1),(1.25,.6),(T,0)); fl=K((0,0),(.16,1),(.34,.5),(.6,0),(T,0))
    for q,g,o in(('L',[.15,.07,.05],A([.10,-.58,-.06-.20*fl])),('R',[-.15,.07,-.06],A([-.12,-.52,-.16-.34*fl]))): w=h+p.r['hips'].apply(o); w[1]=max(w[1],.07); w=w*(1-kn)+A([.16 if q=='L' else -.16,.07,.20 if q=='L' else -.30])*kn; p.leg(q,A(g)*k+w*d,rx(60*d*(1-kn)),8)
    f=K((0,0),(.12,.5),(.30,1),(.9,1),(1.15,.3),(T,0))
    for m,q in((1,'L'),(-1,'R')): p.arm(q,down=4-20*f,swing=112*f-8*m*fl,elbow=44-8*f)
    p.r['hair']=rx(24*d-10*fl); p.blink(K((0,0),(.18,1),(.6,1),(.75,0),(T,0))); brow(p,.002); p.ball(BALL); return p
def flip(t,T=1.5):    # crouch, back somersault, arms up
    p=Pose(); u=t/T; K=lambda *k:float(key(u,k)); a=K((0,0),(.18,0),(.24,-20),(.40,-190),(.54,-352),(.60,-360),(1,-360)); c=K((0,0),(.15,1),(.24,-.1),(.54,.0),(.61,1),(.76,0),(1,0)); q=np.clip((u-.22)/.36,0,1); j=.62*4*q*(1-q); tk=ss(.24,.34,u)*ss(.55,.47,u); up=ss(.70,.84,u); aa=ss(.10,.24,u)
    p.body((0,-.05-.24*max(c,0)+j,-.10*q),rx(a+22*max(c,0)),rx(8*max(c,0)+22*tk),rx(6*max(c,0)+18*tk),rx(8*tk),rx(-8*max(c,0)+14*tk-6*up)); h=p.t['hips']
    for s_,m in(('L',1),('R',-1)):
        g=A([.13*m,.07+j*.6,.03]); w=h+p.r['hips'].apply(A([.10*m,-.62*(1-tk)-.20*tk,.04*(1-tk)+.30*tk])); f=ss(.22,.27,u)*ss(.60,.55,u); p.leg(s_,g*(1-f)+w*f,p.r['hips']*rx(20*tk) if f>.5 else ID,4)
        p.arm(s_,down=10-116*aa*(1-tk)*(1-ss(.56,.62,u))-128*up,swing=-30*max(c,0)*(u<.2)+40*tk,elbow=34+50*tk-20*up)
    p.r['hair']=rx(-16*tk+6*c); p.blink(.9*up); brow(p,.003*up); p.ball(BALL); return p
def dance(t,T=1.2):   # side to side, one arm rolling, one pointing up
    p=Pose(); u=t/T; s_=sn(u); b=abs(cs(u)); p.body((.09*s_,-.10+.045*b,0),rx(8)*rz(-9*s_),rx(4)*rz(7*s_)*ry(10*s_),rx(2)*rz(8*s_)*ry(12*s_),rz(-6*s_),rx(-6)*rz(-10*s_)); p.leg('L',[.17,.07+.07*max(0,-s_),.04],ry(16)*rx(20*max(0,-s_)),knee_out=12); p.leg('R',[-.17,.07+.07*max(0,s_),.04],ry(-16)*rx(20*max(0,s_)),knee_out=12)
    p.arm('R',down=-58-46*s_,swing=14,elbow=40-24*s_); p.arm('L',down=-58+46*s_,swing=14,elbow=40+24*s_); p.r['hair']=rx(-4+8*b)*rz(14*s_); p.blink(.94); brow(p,.003); p.ball(BALL); return p
def flex(t,T=1.5):    # show the muscles
    p=Pose(); u=t/T; b=.5+.5*cs(2*u); p.body((0,-.07-.03*b,0),rx(2),rx(-3-3*b),rx(-7-3*b),rx(-2),rx(2+4*b)*ry(14*sn(u))); p.leg('L',[.19,.07,.04],ry(22),knee_out=8); p.leg('R',[-.19,.07,.02],ry(-22),knee_out=8)
    for m,q in((1,'L'),(-1,'R')): p.aim(q,[.98*m,.10+.10*b,.12],[-(.10+.25*b)*m,.95,.10],[-m,0,.2])
    p.r['hair']=rx(-4+3*b); p.blink(0); brow(p,-.001); p.ball(BALL); return p
def wave(t,T=1.0):
    p=Pose(); u=t/T; w=sn(2*u); p.body((.01*sn(u),-.02,0),rx(2)*rz(-2),rx(1)*rz(-2),rx(1)*rz(-3),ID,rx(-4)*rz(5)); p.leg('L',[.10,.07,.03],ry(10)); p.leg('R',[-.10,.07,.0],ry(-10)); p.aim('R',[-.52,.82,.12],[-.10+.40*w,.95,.10],[0,0,1]); p.arm('L',down=24,swing=4,elbow=18); p.r['hair']=rx(-2)*rz(3*w); p.blink(0); brow(p,.002); p.ball(BALL); return p
def clap(t,T=.5):
    p=Pose(); u=t/T; o=.5-.5*cs(u); p.body((0,-.03+.02*o,0),rx(4),rx(3),rx(2),rx(-2),rx(-6+3*o)); p.leg('L',[.11,.07,.04],ry(12)); p.leg('R',[-.11,.07,-.02],ry(-12))
    for m,q in((1,'L'),(-1,'R')): p.aim(q,[(.42+.22*o)*m,-.72,.44],[(-.52+.70*o)*m,.50,.70],[-m,0,.1])
    p.r['hair']=rx(-3+3*o); p.blink(0); brow(p,.0025); p.ball(BALL); return p
CL={'idle':(idle,2.4),'walk':(gait('walk'),1),'jog':(gait('jog'),1),'run':(gait('run'),1),'sprint':(gait('sprint'),1),'skid':(skid,.6),'kick':(kick,2),'cheer':(cheer,1.2),'pass':(pass_,.5),'slide':(slide,.95),'diveL':(diveL,1.15),'diveR':(diveR,1.15),'hold':(hold,2.4),'throw':(throw,.6),'overhead':(overhead,1.25),'stumble':(stumble,.8),'sad':(sad,2.8),'shuffle':(shuffle,.5),'wheel':(wheel,1),'kneel':(kneel,1.6),'fist':(fist,1.1),'feint':(feint,.42),'rollL':(rollL,.36),'rollR':(rollR,.36),'drag':(drag,.40),'poke':(poke,.42),'header':(header,.72),'shield':(shield,1.6),'sit':(sit,2.4),'ground':(ground,2.4),'tihold':(tihold,2.4),'throwin':(throwin,.7),'punch':(punch,.8),'leap':(leap,1.0),'spread':(spread,.95),'dhead':(dhead,1.15),'volley':(volley,.75),'heel':(heel,.45),'chest':(chest,.42),'thigh':(thigh,.42),'kill':(kill,.36),'fall':(fall,1.45),'flip':(flip,1.5),'dance':(dance,1.2),'flex':(flex,1.5),'wave':(wave,1.0),'clap':(clap,.5),'ready':(ready,1.0),'side':(side,1),'guard':(guard,1),'shot':(shot,.74),'gkready':(gkready,1.1),'grabL':(grabL,1.15),'grabR':(grabR,1.15)}
# ================= GLB
lin=lambda h:[((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(0,2,4)]
def export(COL,fname,size):
    bin_=bytearray(); bv=[]; ac=[]
    def acc(a,ct,ty,tgt=None,mm=False,norm=False):
        while len(bin_)%4: bin_.append(0)
        bv.append({k:v for k,v in dict(buffer=0,byteOffset=len(bin_),byteLength=a.nbytes,target=tgt).items() if v is not None}); bin_.extend(a.tobytes())
        d=dict(bufferView=len(bv)-1,componentType=ct,count=len(a),type=ty)
        if norm: d['normalized']=True
        if mm: x=a.reshape(len(a),-1); d.update(min=x.min(0).tolist(),max=x.max(0).tolist())
        ac.append(d); return len(ac)-1
    nodes=[]; par={b[0]:b[1] for b in B}
    for n,q,p in B: nodes.append(dict(name=n,translation=(A(p,float)-(BP[BI[q]] if q else 0)).tolist()))
    nodes[0]['scale']=[size]*3
    for i,(n,q,p) in enumerate(B):
        if q: nodes[BI[q]].setdefault('children',[]).append(i)
    mats=[];meshes=[];tot=0
    for m,parts in P.items():
        o=0;Vs=[];Fs=[];Ns=[];Ws=[]
        for V,F,N,w in parts: Vs.append(V);Fs.append(F+o);Ns.append(N);Ws.append(w);o+=len(V)
        V,F,N,w=map(np.concatenate,(Vs,Fs,Ns,Ws)); used=np.unique(F); mp=np.zeros(len(V),int); mp[used]=np.arange(len(used)); F=mp[F];V,N,w=V[used],N[used],w[used]
        j=np.argsort(-w,axis=1)[:,:4]; ww=np.take_along_axis(w,j,1); ww/=ww.sum(1,keepdims=True); j=np.where(ww>0,j,0); tot+=len(F)
        N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); assert np.isfinite(V).all() and np.isfinite(N).all(),m
        prim=dict(attributes=dict(POSITION=acc(V.astype('<f4'),5126,'VEC3',34962,True),NORMAL=acc(N.astype('<f4'),5126,'VEC3',34962),JOINTS_0=acc(j.astype('u1'),5121,'VEC4',34962),WEIGHTS_0=acc(ww.astype('<f4'),5126,'VEC4',34962)),indices=acc(F.astype('<u2' if len(V)<65535 else '<u4').reshape(-1),5123 if len(V)<65535 else 5125,'SCALAR',34963),material=len(mats))
        mats.append(dict(name=m,pbrMetallicRoughness=dict(baseColorFactor=lin(COL[m])+[1],metallicFactor=0,roughnessFactor=1))); meshes.append(dict(name=m,primitives=[prim])); nodes.append(dict(name='mesh_'+m,mesh=len(meshes)-1,skin=0))
    ibm=np.tile(np.eye(4,dtype='<f4'),(len(B),1,1)); ibm[:,3,:3]=-BP
    skin=dict(joints=list(range(len(B))),skeleton=0,inverseBindMatrices=acc(ibm.astype('<f4').reshape(-1,16),5126,'MAT4'))
    anims=[]
    for nme,(fn,T) in (CL.items() if not GAME or fname.endswith("striker.glb") else []):
        ts=np.linspace(0,T,int(round(T*(48 if nme in GAIT else 30)))+1); ps=[fn(min(t,T-1e-9) if nme!='kick' else t,T) for t in ts]; ti=acc(ts.astype('<f4'),5126,'SCALAR',None,True); sm=[];ch=[]
        def tr(b,path,a,ty): sm.append(dict(input=ti,output=acc(a.astype('<f4'),5126,ty),interpolation='LINEAR')); ch.append(dict(sampler=len(sm)-1,target=dict(node=BI[b],path=path)))
        for b in par:
            # every clip writes every animated channel, so cross-fades always return to rest
            q=A([p.r.get(b,ID).as_quat() for p in ps]) 
            for i in range(1,len(q)):
                if q[i]@q[i-1]<0: q[i]*=-1
            if b!='root': tr(b,'rotation',q,'VEC4')
            if b in('hips','ball','brows','lid_L','lid_R'): tr(b,'translation',A([p.t.get(b,BP[BI[b]]) for p in ps])-BP[BI[par[b]]],'VEC3')
            if b in('eye_L','eye_R','hair','ball'): tr(b,'scale',A([p.s.get(b,[1,1,1]) for p in ps],float),'VEC3')
        anims.append(dict(name=nme,samplers=sm,channels=ch))
    while len(bin_)%4: bin_.append(0)
    g=dict(**(dict(animations=anims) if anims else {}),asset=dict(version='2.0',generator='park squad build.py'),scene=0,scenes=[dict(nodes=[0]+list(range(len(B),len(nodes))))],nodes=nodes,meshes=meshes,materials=mats,skins=[skin],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bin_))])
    j=json.dumps(g,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
    open(fname,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(bin_))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(bin_),0x4E4942)+bytes(bin_)); print(fname,'tris',tot,'bytes',28+len(j)+len(bin_))

BASE=dict(white='f6efe0',ink='1d1512',mouth='6d2020',sock='f3ecdc',sole='f6efe0',ball_white='f8f3e6',ball_patch='20232b',print='f3ecdc',tongue='d8705e')
dk=lambda h,k=(.56,.50,.60):''.join('%02x'%int(int(h[i:i+2],16)*m) for i,m in zip((0,2,4),k))
CAST={ # name: hair, mood, girl, glove, number, size, colours
 'striker': (lambda:(h_shag(),band()),'keen',0,0,'7',1.0, dict(skin='dc9763',hair='3b2320',shirt='c9472f',shorts='3f4456',shoe='e6b23c',band='f3ecdc',iris='4a2a18')),
 'winger':  (h_puffs,'grin',1,0,'',.95, dict(skin='99583a',hair='241a1c',shirt='2a8a85',shorts='d8c29a',shoe='d9502f',band='f0b437',iris='2f1a12')),
 'defender':(h_tail,'calm',1,0,'',.99, dict(skin='efb58b',hair='a4502a',shirt='e0a02e',shorts='74533c',shoe='3a7fa0',band='2a8a85',iris='3d5a3a')),
 'keeper':  (h_crop,'keen',0,1,'',1.06, dict(skin='b9734a',hair='1f191c',shirt='6b78b4',shorts='4d5a44',shoe='f3ecdc',band='d9502f',glove='f0b437',iris='2f1a12')),
 'spark':   (h_spike,'grin',0,0,'',1.0, dict(skin='efbd93',hair='d8a24a',shirt='2a8a85',shorts='6a5a4a',shoe='c9472f',band='f3ecdc',iris='3a5f7a')),
 'cloud':   (h_afro,'calm',0,0,'',.97, dict(skin='7d472f',hair='2a1c1a',shirt='2a8a85',shorts='c9b48a',shoe='f3ecdc',band='f3ecdc',iris='2a1810')),
 'bobbie':  (h_bob,'keen',1,0,'',.96, dict(skin='f0c09a',hair='26232e',shirt='2a8a85',shorts='39404f',shoe='e6b23c',band='f3ecdc',iris='3a2a24')),
 'cap':     (h_cap,'keen',0,1,'',1.05, dict(skin='cf8f60',hair='5a3524',shirt='2a8a85',shorts='54483c',shoe='3f4456',band='e6b23c',glove='f3ecdc',iris='3a2418')),
}
for name,(hair,mood,girl,glove,num,size,col) in CAST.items():
    P.clear(); face(mood,girl); hair(); clothes(num); limbs(glove); ball()
    c={**BASE,**col}; c.update(brow=dk(c['hair'],(.8,.75,.8)),shirt_fold=dk(c['shirt']),shorts_fold=dk(c['shorts']),skin_fold=dk(c['skin'],(.70,.56,.54)))
    for m in list(P): c.setdefault(m,c.get(m[3:],''))
    export(c,('players/' if GAME else '')+name+('-lite' if LITE and not GAME else '')+'.glb',size)
