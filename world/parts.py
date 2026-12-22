from kit import *
import math
BLUE='#1f6fbe'; pi=math.pi
def toface(p,face,W,D):
    x,y,z=p.T; return np.c_[x,y,z-D/2] if face=='f' else np.c_[-z,y,x-W/2] if face=='r' else np.c_[z,y,-x-W/2]
def onface(w,face,W,D): return w.at(0,0,D/2,0) if face=='f' else w.at(W/2,0,0,pi/2) if face=='r' else w.at(-W/2,0,0,-pi/2)
def house(w,W,D,H,wall='#fbf5e8',ops=(),parapet=.42,dome=None,extra=None,tris=3600,h=.085,rnd=.17,wob=1.0,roof=None,base='#e9dcc2',band=None,wk=WALL,trimmings=True):
    """a thick-walled house with real openings. ops: (face,u,y,w,h,kind)"""
    sd=w.u(0,40)
    def f(p):
        q=p.copy(); fl=1-.045*np.exp(-np.maximum(q[:,1],0)/.55); q[:,0]*=fl; q[:,2]*=fl; d=rbox(q,[0,H/2-.5,0],[W,H+1,D],rnd)
        if extra: d=extra(p,d)
        if parapet and not roof: d=cut(d,rbox(p,[0,H+.05,0],[W-.62,parapet*2,D-.62],.06),.07)
        if dome: x,z,r=dome; d=smin(d,cyl(p,[x,H-.5,z],r*1.02,.95+parapet*.4,.08),.06); d=smin(d,ell(p,[x,H+.40+parapet*.4,z],[r*.97,r*.92,r*.97]),.05)
        for face,u,y,a,b,kind in ops:
            t=toface(p,face,W,D); d=cut(d,arch(t,u,y,a,b,-.30,.5) if kind in('door','arch','big','niche') else rbox(t,[u,y+b/2,.1],[a,b,.8],.04),.045)
        return d+wob*(.045*fbm(p+sd,.55)+.012*noise(p+sd,3.2))
    pad=.7; top=H+.8+(dome[2]*2+.5 if dome else 0); V,F,N=sculpt(f,[-W/2-pad,-.45,-D/2-pad],[W/2+pad,top,D/2+pad+(1.2 if extra else 0)],h,tris)
    c=lin(wall); y=V[:,1]; n=fbm(V+sd,.7); st=ss(1.5,-.1,y+n*1.6)[:,None]; C=c*(1+.10*n[:,None]); C=C*(1-st*.55)+lin(base)*st*.55; run=(ss(.12,.3,noise(V*A([1.6,.25,1.6])+sd,1.0))*ss(H-2.4,H-.2,y))[:,None]; C=C*(1-.10*run)
    if band: b=((y>H-.05)&(y<H+parapet+.3))[:,None]; C=np.where(b*0,lin(band),C)
    w.add(V,F,N,C,wk)
    for face,u,y,a,b,kind in ops:
        with onface(w,face,W,D):
            with w.at(u,y,0): OPEN[kind](w,a,b)
    if not roof and trimmings: whitehouse_trim(w,W,D,H,parapet,ops,dome)
def tiles(w,W,y,dep,rise,col='#2f8a5e',th=.10,brk=True):   # a short glazed-tile roof standing out from the wall of the current face
    c0=lin(col); f=lambda u,v:np.c_[(u-.5)*W,y+rise*(1-v)-.04*np.sin(np.pi*v),.02+dep*v]; w.grid(f,max(4,int(W/.4)),4,lambda P,n:c0*(1+.5*fbm(P*2.+w.r.rand()*9,1.)[:,None]),TILE,1,[0,1,.5],lambda P,u,v:np.c_[(u-.5)*W,v*math.hypot(dep,rise)]); n=int(W/.21)
    for i in range(n): x=(i+.5)/n*W-W/2; k=c0*w.u(.7,1.2); w.tube([[x,y+.16*rise/dep*.5,.02+dep-.10],[x,y-.02,.02+dep+.06]],.085,'#%02x%02x%02x'%tuple(int(255*min(1,q)**.4545) for q in k),PLAIN,6,0)
    w.box(0,y-.10,dep*.5,W-.06,.09,dep*.92,'#f7f0e0' if brk else '#7a5236',PLAIN,.02); w.tube([[-W/2,y+rise+.03,.05],[0,y+rise,.05],[W/2,y+rise+.03,.05]],.075,col,PLAIN,7)
    for x in np.linspace(-W/2+.3,W/2-.3,max(2,int(W/1.3))): w.tube([[x,y-.10,dep*.85],[x,y-.26,dep*.45],[x,y-.55,.02]],.055,'#1f6fbe' if brk else '#7a5236',PLAIN,6)
def birdcage(w,x,y,z,s=1):
    c='#fffaf0'; w.tube([[x,y+.95*s,z],[x,y+1.25*s,z]],.012,'#3a2c28',PLAIN,4,0)
    for i in range(12):
        a=i/12*6.283; w.tube([[x+math.cos(a)*.27*s,y,z+math.sin(a)*.27*s],[x+math.cos(a)*.28*s,y+.42*s,z+math.sin(a)*.28*s],[x+math.cos(a)*.20*s,y+.72*s,z+math.sin(a)*.20*s],[x,y+.92*s,z]],.013*s,c if i%2 else BLUE,PLAIN,4,0)
    for h,r in((0,.29),(.42,.30),(.70,.22)): w.lathe([[r*s,0],[(r+.02)*s,.03*s],[r*s,.06*s]],x,y+h*s,z,BLUE,PLAIN,14,1)
    w.ball(x,y+.97*s,z,.05*s,.07*s,.05*s,BLUE,PLAIN,7)
def jar(w,x,y,z,s=1,c='#b8653a'): w.lathe([[.12*s,0],[.30*s,.30*s],[.33*s,.52*s],[.22*s,.80*s],[.13*s,.90*s],[.17*s,1.0*s],[.12*s,1.0*s]],x,y,z,c,PLAIN,14); [w.tube([[x+q*.14*s,y+.93*s,z],[x+q*.30*s,y+.86*s,z],[x+q*.28*s,y+.66*s,z]],.03*s,c,PLAIN,5) for q in(-1,1)]
def lantern(w,x,y,z=.30,c='#1d4f86'):
    w.tube([[x,y+.42,.0],[x,y+.50,z*.6],[x,y+.40,z]],.025,c,PLAIN,5); w.lathe([[.05,0],[.13,.05],[.16,.30],[.10,.34]],x,y,z,'#fff0c0',LAMP,6,0); w.lathe([[.18,0],[.12,.08],[.03,.16]],x,y+.32,z,c,PLAIN,6); w.lathe([[.08,-.02],[.15,.04]],x,y,z,c,PLAIN,6); w.light(x,y+.2,z+.15,2.6,power=26)
def whitehouse_trim(w,W,D,H,par,ops,dome):
    top=H+par
    with onface(w,'f',W,D): tiles(w,W+.10,top-.40,.42,.22) if w.u()<.55 else w.tube([[-W/2+.1,top-.42,.05],[0,top-.42,.07],[W/2-.1,top-.42,.05]],.08,'#fffaf0',PLAIN,8)
    for face,u,y,a,b,kind in ops:
        with onface(w,face,W,D):
            if kind=='door':
                with w.at(u,0,0): tiles(w,a+1.0,y+b+.42,.60,.30)
                if w.u()<.6: lantern(w,u+a/2+.42,y+b*.66)
            if kind=='grille' and w.u()<.6: # window box in flower
                w.box(u,y-.34,.26,a+.15,.24,.34,'#1f6fbe',PLAIN,.03); w.crown([[u+q*a,y-.02+w.u(-.03,.06),.30,.17] for q in(-.42,-.15,.12,.4)],'#6a9634',.11); w.flowers([[u+w.u(-.55,.55)*a,y+w.u(-.10,.22),.36+w.u(0,.14)] for _ in range(20)],w.pick(['#e2518f','#e8412f','#fff6e2']),.11)
            if kind=='mash' and w.u()<.5:
                with w.at(u,0,0): tiles(w,a+.75,y+b+.62,.95,.26)
    for _ in range(3):  # life on the roof
        x,z=w.u(-.36,.36)*W,w.u(.05,.38)*D
        if dome and math.hypot(x-dome[0],z-dome[1])<dome[2]+.4: continue
        q=w.u(); y=H+.05
        if q<.45: pot(w,x,y,z,1.5,w.pick(['#c06a3e','#1f6fbe']),w.pick(['#e2518f','#e8412f']))
        elif q<.75: jar(w,x,y,z,.9)
        else: w.box(x,y,z,.7,.95,.6,'#fffaf0',PLAIN,.05); w.tube([[x-.2,y+.95,z],[x-.2,y+1.4,z],[x+.05,y+1.45,z]],.06,'#c06a3e',PLAIN,6)
def studs(w,pts,r=.045,c='#15151c',z=.0):
    for x,y in pts: w.ball(x,y,z,r,r,r*.7,c,PLAIN,6,0)
def archface(w,W,Hh,z,col,kind,inset=0,seed=.4):
    a=np.linspace(0,pi,13); r=W/2; t=Hh-r; P=[[-r,0],[r,0]]+[[math.cos(q)*r,t+math.sin(q)*r] for q in a]; P=A(P); uv=np.c_[(P[:,0]+r)/W,P[:,1]/Hh]; w.poly(np.c_[P,np.full(len(P),z)],col,kind,uv,0,[0,0,1])
def frame(w,W,Hh,z,th,dep,col,kind=PLAIN,arched=True,line=1):
    r=W/2+th/2; t=Hh-W/2; pts=[[-r,0,z],[-r,t*.5,z],[-r,t,z]]+[[math.cos(q)*r,t+math.sin(q)*r,z] for q in np.linspace(pi,0,12)[1:-1]]+[[r,t,z],[r,t*.5,z],[r,0,z]]; w.tube(pts,th/2,col,kind,6,line)
def blue_door(w,W,Hh,big=False):
    archface(w,W,Hh,-.17,'#1a66b4',DOOR); frame(w,W,Hh,.02,.20 if not big else .30,.1,'#dfc48c',STONE)
    r=W/2; t=Hh-r; ring=[(math.cos(a)*r*.62,t+math.sin(a)*r*.62) for a in np.linspace(.2,pi-.2,7 if not big else 11)]; col=[(x*r*.72,y) for x in(-1,-.18,.18,1) for y in np.arange(.3,t,.34 if not big else .3)]; studs(w,ring+col,.038 if not big else .05,z=-.16)
    w.box(0,-.02,.18,W+.7,.14,.6,'#d9cbb0',STONE,.04); w.box(0,-.16,.42,W+1.1,.16,.7,'#d1c2a4',STONE,.04)
def grille(w,W,Hh):
    w.poly([[-W/2,0,-.2],[W/2,0,-.2],[W/2,Hh,-.2],[-W/2,Hh,-.2]],BLUE,GLASS,A([[0,0],[1,0],[1,1],[0,1]]),0,[0,0,1]); n=5
    for i in range(n+1):
        x=-W/2+W*i/n; w.tube([[x,-.05,.04],[x,.12,.17],[x,Hh*.45,.20],[x,Hh*.8,.12],[x,Hh+.05,.04]],.017,BLUE,PLAIN,5,0)
    for y,z in((.12,.17),(Hh*.45,.20),(Hh*.8,.12)): w.tube([[-W/2,y,z],[0,y,z+.005],[W/2,y,z]],.017,BLUE,PLAIN,5,0)
    w.box(0,-.10,.08,W+.24,.09,.26,BLUE)
def mash(w,W,Hh):  # carved wooden bay with a little roof
    z=.30; w.box(0,-.06,z,W+.10,Hh+.10,.62,BLUE,LATTICE,.02); w.box(0,Hh+.02,z,W+.30,.11,.80,BLUE,PLAIN,.03); w.box(0,-.17,z,W+.24,.13,.74,BLUE,PLAIN,.03); w.lathe([[W*.5,0],[W*.42,.16],[W*.2,.30],[.02,.36]],0,Hh+.12,z,BLUE,PLAIN,4,1,1,.62)
    for s in(-1,0,1): w.box(s*W*.5,-.06,z+.315,.075,Hh+.1,.05,BLUE,PLAIN,.01,0)
    w.box(0,Hh*.45,z+.315,W,.07,.05,BLUE,PLAIN,.01,0)
    for s in(-1,1): w.tube([[s*W*.36,-.15,z+.22],[s*W*.36,-.42,.12],[s*W*.36,-.62,.0]],.045,BLUE,PLAIN,6)
def shutters(w,W,Hh,c='#2f6a56',tr='#f4e9d2'):
    w.poly([[-W/2,0,-.2],[W/2,0,-.2],[W/2,Hh,-.2],[-W/2,Hh,-.2]],'#4a3020',GLASS,A([[0,0],[1,0],[1,1],[0,1]]),0,[0,0,1]); w.box(0,-.13,.08,W+.34,.12,.26,tr)
    for s in(-1,1):
        with w.at(s*(W/2+.02),0,.03,-s*.38 if w.u()<.35 else -s*.12):
            w.box(s*.23,0,.03,.44,Hh,.05,c,PLAIN,.012)
            for i in range(6): w.box(s*.23,.12+i*(Hh-.16)/6,.065,.34,.045,.03,c,PLAIN,.005,0)
def tile_door(w,W,Hh): archface(w,W,Hh,-.17,'#2f6a56',DOOR); frame(w,W,Hh,.02,.2,.1,'#efe0bd',STONE); w.box(0,-.1,.3,W+.8,.14,.6,'#dccaa6',STONE,.04)
def dark(w,W,Hh): archface(w,W,Hh,-.27,'#3b2b26',PLAIN)
OPEN=dict(door=blue_door,big=lambda w,a,b:blue_door(w,a,b,True),grille=grille,mash=mash,shut=shutters,gdoor=tile_door,arch=dark,niche=dark)
# ---- roofs with a gentle sag and real eave tiles
def hip(w,W,D,H,rh,col,over=.45,pyr=False):
    a,b=W/2+over,D/2+over; r=max(0,(W-D)/2) if not pyr else 0; e=H-over*rh/b; T=H+rh; L=math.hypot(b,rh+over*rh/b); c0=lin(col)
    def face(p0,p1,q0,q1,wd):
        p0,p1,q0,q1=map(lambda v:A(v,float),(p0,p1,q0,q1))
        def f(u,v): P=(p0+(p1-p0)*u[:,None])*(1-v[:,None])+(q0+(q1-q0)*u[:,None])*v[:,None]; P[:,1]-=.10*np.sin(np.pi*v)*(.6+.4*np.sin(np.pi*u))+.03*np.sin(u*9+w0); return P
        w0=w.u(0,6); w.grid(f,max(5,int(wd/.5)),7,lambda P,n:c0*(1+.35*fbm(P+w0,.8)[:,None])*A([1,1-.05,1-.1]),TILE,1,[0,1,0],lambda P,u,v:np.c_[(u-.5)*wd,v*L])
        m=int(wd/.23); d=(p1-p0)/np.linalg.norm(p1-p0); up=(q0+q1)/2-(p0+p1)/2; up/=np.linalg.norm(up)
        for i in range(m): c=p0+(p1-p0)*(i+.5)/m; k=c0*w.u(.7,1.15); V=c+up*0; w.tube([c-up*.06,c+up*.26],.095,'#c8502e',PLAIN,5,0)
    face([-a,e,b],[a,e,b],[-r,T,0],[r,T,0],2*a); face([a,e,-b],[-a,e,-b],[r,T,0],[-r,T,0],2*a); face([a,e,b],[a,e,-b],[r,T,0],[r,T,0],2*b); face([-a,e,-b],[-a,e,b],[-r,T,0],[-r,T,0],2*b)
    w.tube([[-r-.02,T+.03,0],[0,T,0],[r+.02,T+.03,0]],.12,col,PLAIN,7)
    for sx in(-1,1):
        for sz in(-1,1): w.tube([[sx*r,T,0],[sx*(r+a)/2,(T+e)/2-.08,sz*b/2],[sx*a,e+.05,sz*b]],.10,col,PLAIN,6)
def chimney(w,x,y,z,wall='#efe0bd'): w.box(x,y,z,.62,1.3,.55,wall,PLAIN,.05); w.box(x,y+1.3,z,.80,.12,.72,'#b9542f'); w.tube([[x,y+1.4,z],[x,y+1.75,z]],.14,'#a5482b',PLAIN,8)
def flowerbox(w,u,y,a,fl): w.box(u,y-.36,.26,a+.2,.24,.34,'#7a5236',PLAIN,.02); w.crown([[u+q*a,y-.03+w.u(-.03,.06),.30,.18] for q in(-.5,-.2,.12,.42)],'#6a9634',.12); w.flowers([[u+w.u(-.6,.6)*a,y+w.u(-.12,.24),.38+w.u(0,.14)] for _ in range(24)],fl,.12)
def village_house(w,W,D,H,wall,roof='#cf5530',ops=(),rh=None,stone=False,balcony=False,**k):
    house(w,W,D,H,wall,ops,parapet=0,roof=roof,rnd=.10,base='#c9a878',wk=STONE if stone else WALL,**k); hip(w,W,D,H-.05,rh or min(W,D)*.36,roof); w.box(0,H-.22,0,W+.26,.2,D+.26,'#f4e8cf',PLAIN,.06); chimney(w,w.u(-.25,.25)*W,H+.5,-D*.14); q='#d9b98a' if not stone else '#f0dcb4'
    for sx in(-1,1):
        n=int((H-.3)/.36)
        for i in range(n): L=.62 if i%2 else .40; w.box(sx*(W/2-L/2+.05),i*.36,D/2+.01,L,.335,.16,q,PLAIN,.03); w.box(sx*(W/2+.01),i*.36,D/2-(1.02-L)/2+.05,.16,.335,1.02-L,q,PLAIN,.03)
    w.box(0,-.3,D/2+.03,W+.04,.95,.14,'#c7a06c',STONE,.04)
    for x in np.arange(-W/2+.4,W/2,.62): w.box(x,H-.42,D/2+.24,.13,.20,.50,'#6e4a30',BARK,.02,0)
    for face,u,y,a,b,kind in ops:
        with onface(w,face,W,D):
            if kind=='shut':
                w.box(u,y+b+.02,.06,a+.46,.20,.20,'#7a5236',BARK,.03)
                if face=='f' and w.u()<.75 and not(balcony and y>2): flowerbox(w,u,y,a,w.pick(['#e8412f','#e2518f','#fff6e2']))
            if kind=='gdoor' and not balcony:
                with w.at(u,0,0): tiles(w,a+1.1,y+b+.34,.85,.40,roof,brk=False)
    if balcony:
        y=H*.50
        with onface(w,'f',W,D):
            w.box(0,y,.62,W*.62,.13,1.24,'#8a5f3c',BARK,.03); L=W*.62/2-.06
            for x in np.linspace(-L,L,12): w.tube([[x,y+.1,1.18],[x,y+.9,1.18]],.028,'#2f6a56',PLAIN,5,0)
            for x in(-L,L):
                w.box(x,y+.1,1.18,.10,.95,.10,'#2f6a56'); w.tube([[x,y-.02,1.1],[x,y-.6,.45],[x,y-.95,.03]],.07,'#6e4a30',BARK,6)
                for z in(.4,.8): w.tube([[x,y+.1,z],[x,y+.9,z]],.028,'#2f6a56',PLAIN,5,0)
                w.box(x,y+.88,.6,.09,.08,1.2,'#2f6a56')
            w.box(0,y+.88,1.18,2*L+.1,.08,.10,'#2f6a56'); w.crown([[q,y+.55+w.u(-.1,.12),1.30,.2] for q in np.linspace(-L,L,11)],'#6a9634',.12); w.flowers([[w.u(-L,L),y+w.u(.3,.85),1.42+w.u(0,.12)] for _ in range(70)],'#e8412f',.13)
def barrel(w,x,y,z,s=1): w.lathe([[.26*s,0],[.34*s,.22*s],[.36*s,.42*s],[.34*s,.62*s],[.26*s,.86*s],[0,.85*s]],x,y,z,'#9a6a3e',BARK,14); [w.lathe([[.35*s,0],[.365*s,.03*s],[.355*s,.06*s]],x,y+h*s,z,'#4a4038',PLAIN,14) for h in(.16,.62)]
def woodpile(w,x,y,z,ry=0):
    with w.at(x,y,z,ry): [w.tube([[(i-(4-r_)/2+.0)*.27,.13+r_*.23,-.35],[(i-(4-r_)/2)*.27,.13+r_*.23,.35]],.13,w.pick(['#a5784a','#8f6238','#b98a54']),BARK,8) for r_ in range(4) for i in range(5-r_)]
def cart(w,x,y,z,ry=0):
    with w.at(x,y,z,ry):
        w.box(0,.72,0,2.0,.12,1.1,'#9a6a3e',BARK,.03); [w.box(0,.84,q*.52,2.0,.34,.07,'#a5784a',BARK,.02) for q in(-1,1)]; w.box(-1.0,.84,0,.07,.34,1.05,'#a5784a',BARK,.02)
        for q in(-1,1):
            w.tube([[.15+math.cos(a)*.62,.62+math.sin(a)*.62,q*.66] for a in np.linspace(0,6.283,19)],.05,'#7a4a2c',PLAIN,6); [w.tube([[.15,.62,q*.66],[.15+math.cos(a)*.6,.62+math.sin(a)*.6,q*.66]],.03,'#8f6238',PLAIN,5,0) for a in np.arange(0,6.2,.785)]; w.tube([[-1,.75,q*.42],[-2.0,.55,q*.36],[-2.7,.12,q*.32]],.05,'#8f6238',BARK,6)
        for i in range(16): c=w.pick(['#e8412f','#f0a030','#8fae34','#e0b030']); w.ball(w.u(-.85,.85),.98+w.u(0,.18),w.u(-.4,.4),.15,.14,.15,c,PLAIN,8)
# ---- trees
def branchy(w,x,y,z,h,r,lean=(0,0),col='#7b5539',n=5,sp=1.2,top=1.0):
    p=[A([x,y-.4,z]),A([x+lean[0]*.25,y+h*.35,z+lean[1]*.25]),A([x+lean[0]*.7,y+h*.72,z+lean[1]*.7]),A([x+lean[0],y+h,z+lean[1]])]; w.tube(p,[r*1.45,r*1.0,r*.86,r*.7],col,BARK,9)
    for i in range(3): a=i*2.1+w.u(); w.tube([p[0]+A([math.cos(a)*r*2.2,.38,math.sin(a)*r*2.2]),p[0]+A([math.cos(a)*r*.7,.75,math.sin(a)*r*.7])],[r*.25,r*.6],col,BARK,6)
    out=[]
    for i in range(n): a=i/n*6.283+w.u(-.3,.3); L=sp*w.u(.75,1.15); q=p[3]+A([math.cos(a)*L,top*w.u(.55,1.1),math.sin(a)*L*.8]); w.tube([p[2]*.4+p[3]*.6,(p[3]+q)/2+A([0,-.08,0]),q],[r*.55,r*.36,r*.18],col,BARK,6); out.append(q)
    return p[3],out
def round_tree(w,x,y,z,s=1,col='#6f9f2f',fruit=None,lean=(0,0),size=.15,n=26):
    c,b=branchy(w,x,y,z,2.0*s,.20*s,lean,sp=1.1*s,top=.8*s); k=[]
    for i in range(n): g=2.39996*i; v=1-(i+.5)/n*1.35; q=math.sqrt(max(0,1-min(1,abs(v))**2)); R=1.62*s; k.append([c[0]+math.cos(g)*q*R*w.u(.8,1.05),c[1]+.95*s+v*R*.78,c[2]+math.sin(g)*q*R*.85*w.u(.8,1.05),w.u(.42,.62)*s])
    w.crown(k,col,size,1.3,'#3a6226')
    if fruit: w.flowers([[*(A(q[:3])+A([w.u(-.3,.3),w.u(-.4,.1),q[3]*.95])*1)] for q in k if q[2]>c[2]-.3 for _ in range(2)],fruit,.17)
def pine(w,x,y,z,s=1,lean=(.8,0)):   # Aleppo / umbrella pine: bare leaning trunk, flat layered top
    c,b=branchy(w,x,y,z,5.2*s,.26*s,lean,'#8a5f43',7,2.0*s,1.0*s); k=[]
    for i in range(46): g=2.39996*i; q=math.sqrt((i+.5)/46); R=3.5*s; e=math.cos(q*1.45); k.append([c[0]+math.cos(g)*q*R,c[1]+(.75+.95*e)*s+w.u(-.15,.15),c[2]+math.sin(g)*q*R*.8,w.u(.55,.82)*s*(1-.25*q)])
    w.crown(k,'#4f8437',.15,1.05,'#223f1e')
def olive(w,x,y,z,s=1,lean=(.3,0)):
    c,b=branchy(w,x,y,z,1.7*s,.34*s,lean,'#86705a',6,1.4*s,1.1*s); k=[]
    for q in b+[c+A([0,1.2*s,0])]:
        for _ in range(6): k.append([q[0]+w.u(-.8,.8)*s,q[1]+w.u(-.15,.75)*s,q[2]+w.u(-.6,.6)*s,w.u(.36,.58)*s])
    w.crown(k,'#93a86c',.14,1.0,'#3d4f35')
def cypress(w,x,y,z,h):
    w.tube([[x,y-.3,z],[x,y+1,z]],.13,'#6b4a33',BARK,7); k=[]
    for i in range(22): t=(i+.4)/22; R=(.16+.62*math.sin(min(1,t*1.22+.16)*2.72))*h/7.5; a=i*2.4; k.append([x+math.cos(a)*R*.4,y+.5+t*(h-.7),z+math.sin(a)*R*.4,R*.98+.08])
    w.crown(k,'#467a36',.13,1.2,'#1c3420')
def palm(w,x,y,z,h,lean=.8,s=1):
    P=[[x+lean*t*t,y-.2+(h+.2)*t,z] for t in np.linspace(0,1,9)]; w.tube(P,np.linspace(.27,.17,9)*s,'#96704a',BARK,9)
    for i in range(int(h/.34)): t=(i+.5)/(h/.34); c=A([x+lean*t*t,y+h*t,z]); w.lathe([[.27*s*(1-.36*t)+.035,0],[.27*s*(1-.36*t)+.005,.17]],*c,'#86613f',BARK,9,0)
    c=A(P[-1]); w.ball(*c,.34*s,.36*s,.34*s,'#a07a3e',BARK,9)
    for f in range(19):
        a=f/19*6.283+w.u(-.14,.14); up=[1.25,.75,.2][f%3]; L=w.u(2.3,3.0)*s; col=['#8bb23c','#6f9c33','#57862f'][f%3]; g=lambda t:c+A([math.cos(a)*L*t*(1-.1*t),.18+up*1.4*t-2.2*t*t*(1.1-up*.35),math.sin(a)*L*t*.85]); w.tube([g(t) for t in np.linspace(0,1,7)],np.linspace(.035,.008,7),'#9aa545',PLAIN,4,0); V=[];F=[];N=[];D=[]
        for i in range(17):
            t=.10+i/17*.9; p,q=g(t),g(min(1,t+.045)); wd=.66*s*math.sin(min(1,t*1.04)*2.6+.38); sx,sz=-math.sin(a),math.cos(a)
            for sg in(-1,1): k=len(V); tip=p+A([sx*wd*sg+math.cos(a)*.36*s,-.20-wd*.45,sz*wd*sg+math.sin(a)*.36*s]); V+=[p,q,tip]; n=A([sx*sg*.35,1,sz*sg*.35]); N+=[n/np.linalg.norm(n)]*3; F.append([k,k+1,k+2]); D+=[[0,t],[0,t],[1,t+.2]]
        w.add(A(V),A(F),A(N),col,FROND,A(D),0)
def bougain(w,pts,col='#d63384',size=.13): k=[[*p] for p in pts]; w.crown(k,col,size,1.15,'#6d2450'); w.crown([[p[0]+w.u(-.3,.3),p[1]-.18,p[2]-.05,p[3]*.7] for p in pts[::3]],'#5f8f35',size)
def bush(w,x,y,z,s=1,col='#6a9634',fl=None):
    k=[[x+w.u(-.7,.7)*s,y+w.u(.12,.45)*s,z+w.u(-.3,.3)*s,w.u(.28,.48)*s] for _ in range(6)]; w.crown(k,col,.13)
    if fl: w.flowers([[x+w.u(-.95,.95)*s,y+w.u(.25,.9)*s,z+w.u(.2,.62)*s] for _ in range(int(26*s))],fl,.13)
def rocks(w,x,y,z,s,col='#cdb78c',n=3):
    for i in range(n):
        c=A([w.u(-1,1)*s,.1*s,w.u(-.5,.5)*s]); r=A([w.u(.4,.8),w.u(.28,.5),w.u(.35,.6)])*s*(1-.2*i); sd=w.u(0,30); f=lambda p:ell(p,c,r)+.16*s*fbm(p/s+sd,1.5); V,F,N=sculpt(f,c-r*1.5,c+r*1.5,.14*s,260)
        with w.at(x,y,z): w.add(V,F,N,lin(col)*(1+.4*fbm(V+sd,1.2)[:,None]),SAND)
def lamp(w,x,y,z,h=3.4,c='#23443c'):
    w.lathe([[.17,0],[.15,.12],[.07,.3],[.05,.6],[.045,h-.2],[.09,h-.12],[.03,h]],x,y,z,c,PLAIN,9); w.lathe([[.09,0],[.19,.36],[.17,.40]],x,y+h,z,'#fff0c0',LAMP,6,0); w.lathe([[.25,0],[.20,.09],[.05,.24],[.02,.36]],x,y+h+.40,z,c,PLAIN,6); w.light(x,y+h+.2,z,4.0,power=95)
def umbrella(w,x,y,z,c,c2='#fffaf0',h=2.3,r=1.35,tilt=.12):
    with w.at(x,y,z,w.u(0,6)):
        w.tube([[0,-.1,0],[tilt*h,h+.45,0]],.03,'#f7efdf',PLAIN,6,0); n=8
        for i in range(n):
            def f(u,v,i=i): a=(i+u)/n*6.283; R=r*v; sag=.10*np.sin(np.pi*u)*v; return np.c_[tilt*h+np.cos(a)*R*(1-.03*np.sin(np.pi*u)),h+.38-.42*v**1.7-sag*.6,np.sin(a)*R*(1-.03*np.sin(np.pi*u))]
            w.grid(f,5,5,c if i%2 else c2,PLAIN,1,[0,1,0])
            def g(u,v,i=i): a=(i+u)/n*6.283; return np.c_[tilt*h+np.cos(a)*r,h-.04-.06*np.sin(np.pi*u)-.17*v*(1+.4*np.abs(np.sin(u*6.28))),np.sin(a)*r]
            w.grid(g,5,2,c if i%2 else c2,PLAIN,0,[0,0,1])
        w.ball(tilt*h,h+.42,0,.05,.09,.05,c)
def awning(w,W,y,dep,c,c2='#fbf4e4'):  # on the current face, cloth that sags and scallops
    n=int(W/.42)
    for i in range(n):
        def f(u,v,i=i): x=-W/2+W*(i+u)/n; return np.c_[x,y+.75-.75*v-.16*np.sin(np.pi*v),.03+dep*v]
        w.grid(f,2,7,c if i%2 else c2,PLAIN,1,[0,1,.4])
        def g(u,v,i=i): x=-W/2+W*(i+u)/n; return np.c_[x,y-v*(.16+.12*np.sin(np.pi*u)),np.full(len(u),.03+dep)]
        w.grid(g,5,2,c if i%2 else c2,PLAIN,0,[0,0,1])
    for s in(-1,1): w.tube([[s*W*.48,y+.05,dep],[s*W*.48,y+.1,.05]],.025,'#4a4038',PLAIN,5,0)
def table(w,x,y,z,c='#fbf4e4',ch=BLUE):
    w.lathe([[.22,0],[.05,.05],[.04,.68],[.40,.70],[.41,.74],[0,.75]],x,y,z,c,PLAIN,12); w.lathe([[.04,0],[.06,.08],[.045,.14]],x+.1,y+.75,z,'#c0602c',PLAIN,7,0)
    for a in(.3,3.4):
        with w.at(x+math.cos(a)*.75,y,z+math.sin(a)*.3,a+pi/2):
            w.box(0,.40,0,.40,.05,.38,ch); w.box(0,.45,-.18,.40,.42,.05,ch,PLAIN,.02)
            for i in(-.16,.16):
                for j in(-.15,.15): w.tube([[i,0,j],[i*.9,.4,j*.9]],.022,ch,PLAIN,5,0)
def pot(w,x,y,z,s=1,c='#c06a3e',fl='#e2518f'): w.lathe([[.15*s,0],[.26*s,.34*s],[.29*s,.40*s],[.26*s,.44*s],[.22*s,.40*s]],x,y,z,c,PLAIN,12); w.crown([[x+w.u(-.12,.12)*s,y+w.u(.55,.78)*s,z+w.u(-.1,.1)*s,.22*s] for _ in range(4)],'#6a9634',.12); fl and w.flowers([[x+w.u(-.32,.32)*s,y+w.u(.5,1.0)*s,z+w.u(.08,.32)*s] for _ in range(14)],fl,.12)
def ribbon(w,path,wd,col,kind,T,lift=.05,n=70,ragged=.25,line=0):
    P=A(path,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; s_=np.linspace(0,t[-1],n); from scipy.interpolate import CubicSpline; cs=CubicSpline(t,P); C=cs(s_); D=cs(s_,1); D/=np.linalg.norm(D,axis=1,keepdims=True); S=np.c_[-D[:,1],D[:,0]]; m=9
    def f(u,v): i=np.round(u*(n-1)).astype(int); e=(v-.5)*2; k=wd/2*e*(1+ragged*noise(np.c_[C[i,0]*.6,e*3,C[i,1]*.6],1.0)*np.abs(e)); x=C[i,0]+S[i,0]*k; z=C[i,1]+S[i,1]*k; return np.c_[x,T(x,z)+lift,z]
    w.grid(f,n,m,lambda P,nn:lin(col)*(1+.3*fbm(P,.7)[:,None]),kind,line,[0,1,0],lambda P,u,v:np.c_[P[:,0],P[:,2]]); return C
def terrain(w,T,colf,x0,x1,z0,z1,nx,nz,kind=GRASS):
    def f(u,v): x=x0+(x1-x0)*u; z=z0+(z1-z0)*v**1.5; return np.c_[x,T(x,z),z]
    w.grid(f,nx,nz,lambda P,n:colf(P,n),kind,0,[0,1,0],lambda P,u,v:np.c_[P[:,0],P[:,2]])
def mountain(w,f,z,x0,x1,col,haze,n=110,m=12,depth=18):
    def g(u,v): x=x0+(x1-x0)*u; h=np.maximum(f(x),-3); k=1-v; rough=1+.22*fbm(np.c_[x*.07,v*3,v*0+z],1.0)*(1-k**6); return np.c_[x,-4+(h+4)*k**1.25*np.where(v<.02,1,rough),z+depth*v+3*noise(np.c_[x*.12,v*4,v*0],1.0)]
    w.grid(g,n,m,col,FAR,0,[0,1,.6],lambda P,u,v:np.c_[np.full(len(u),haze),v])
def boat(w,s,c,c2,sail=None,inside='#c79a63'):
    hw=lambda t:.80*np.maximum(0,np.sin(np.minimum(1,t*1.12+.14)*2.8))**.62; y0=lambda t:.05+.65*(t-.45)**2*2; y1=lambda t:.74+1.35*(t-.42)**2
    with w.at(0,0,0,0,s):
        for sg in(-1,1):
            def f(u,v,sg=sg): b=hw(u); k=np.sin(v*pi/2)**.7; return np.c_[(u-.5)*4.6,y0(u)+(y1(u)-y0(u))*v,sg*b*k]
            w.grid(f,20,8,lambda P,n:np.where(((P[:,1]-y0(P[:,0]/4.6+.5))/(y1(P[:,0]/4.6+.5)-y0(P[:,0]/4.6+.5))>.70)[:,None],lin(c2),lin(c)),PLAIN,1,[0,0,sg]); w.tube([[(t-.5)*4.6,y1(t)+.02,sg*hw(t)] for t in np.linspace(0,1,16)],.05,c2,PLAIN,6)
        def g(u,v): return np.c_[(u-.5)*4.4,y0(u)+.34,(v-.5)*2*hw(u)*.86]
        w.grid(g,14,5,inside,BARK,0,[0,1,0])
        for x in(-.9,.6): w.box(x,.55,0,.26,.06,1.3,inside,BARK)
        if sail: # lateen rig
            w.tube([[.2,.3,0],[.1,3.6,0]],.06,'#8a6440',BARK,7); w.tube([[2.3,1.2,.05],[.1,3.3,.05],[-1.7,5.4,.05]],.045,'#8a6440',BARK,6)
            def h(u,v): a=A([2.25,1.25,.08])*(1-u[:,None])+A([-1.65,5.3,.08])*u[:,None]; b=A([-1.9,1.1,.08]); P=a*(1-v[:,None])+b*v[:,None]; P[:,2]+=.55*np.sin(pi*v)*np.sin(pi*np.clip(u,.02,.98)); return P
            w.grid(h,9,9,sail,PLAIN,1,[0,0,1])
def verge(w,T,x0,x1,cols,n=650,h=(.22,.5),z0=-11.9,deep=2.6,skip=None):  # tall grass that hides where the meadow meets the town
    V=[];F=[];N=[];D=[];C=[]
    for i in range(n):
        x=w.u(x0,x1); z=z0-deep*w.u()**1.8-.5*math.sin(x*.7); 
        if noise(A([[x*.35,3.,z*.35]]))[0]<-.10 or (skip and skip(x,z)): continue
        y=float(np.ravel(T(A([x]),A([z])))[0])-.03; c=lin(w.pick(cols))*w.u(.8,1.15); H=w.u(*h)
        for b in range(5):
            a=w.u(-.5,.5); l=(b-2)*.09+w.u(-.04,.04); X=x+(b-2)*.035; q=H*w.u(.6,1.1); k=len(V); V+=[[X-.028,y,z],[X+.028,y,z],[X+l+a*.1,y+q,z+w.u(-.05,.12)]]; N+=[[-.3,.8,.5]]*3; D+=[[0,0],[0,0],[1,q]]; C+=[c*.55,c*.55,c*1.12]; F.append([k,k+1,k+2])
    N=A(N); w.add(A(V),A(F),N/np.linalg.norm(N,axis=1,keepdims=True),A(C),FROND,A(D),0)
def kerb(w,cols,r=.20,step=1.05):  # painted stones round the pitch: the ball comes back off them
    P=[(x,s*8.72) for s in(-1,1) for x in np.arange(-13.3,13.4,step)]+[(s*13.62,z) for s in(-1,1) for z in np.arange(-7.8,7.9,step) if abs(z)>2.6]
    for i,(x,z) in enumerate(P):
        with w.at(x+w.u(-.05,.05),0,z+w.u(-.04,.04),w.u(0,3)): a=r*w.u(.85,1.2); w.ball(0,.05,0,a*1.35,a*.95,a,cols[i%len(cols)],PLAIN,9)
def bench(w,x,z,ry=0,L=2.6,c='#fbf5e8',c2='#1f6fbe'):
    with w.at(x,0,z,ry): f=lambda p:smin(rbox(p,[0,.18,0],[L,.50,.62],.10),rbox(p,[0,.45,-.27],[L,.75,.18],.08),.08); V,F,N=sculpt(f,[-L/2-.2,-.2,-.6],[L/2+.2,1,.6],.06,700); w.add(V,F,N,c); w.box(0,.42,.05,L-.2,.05,.46,c2)
def crenel(w,x0,x1,y,z,c,step=1.0,th=.5,h=1.05):  # round-headed merlons, the Aghlabid way
    n=max(1,round((x1-x0)/step))
    for i in range(n):
        x=x0+(i+.5)*(x1-x0)/n; a=[[-.33,0],[.33,0],[.33,h*.68]]+[[.33*math.cos(t),h*.68+.33*math.sin(t)] for t in np.linspace(0.3,pi-.3,5)]+[[-.33,h*.68]]; m=len(a); V=[[x+p[0],y+p[1],z+s*th/2] for s in(1,-1) for p in a]; c0=A([x,y+h*.4,z]); F=[]
        for k in range(1,m-1): F+=[[0,k,k+1],[m,m+k+1,m+k]]
        for k in range(m): q=(k+1)%m; F+=[[k,k+m,q],[q,k+m,q+m]]
        V=A(V); N=(V-c0)*A([.9,.9,0])+A([[0,0,.9 if j<m else -.9] for j in range(2*m)]); N/=np.linalg.norm(N,axis=1,keepdims=True); w.add(V,A(F),N,lin(c)*w.u(.92,1.06)*np.ones((2*m,1)),PLAIN)
def stonework(w,f,lo,hi,c,h=.14,tris=6000,base='#a9814c'):
    V,F,N=sculpt(f,lo,hi,h,tris); n=fbm(V,.35); C=lin(c)*(1+.22*n[:,None]); s=ss(2.2,-.3,V[:,1]+n*2)[:,None]*.45; w.add(V,F,N,C*(1-s)+lin(base)*s,STONE)

def banner(w,x,y,W,L,c,c2='#f6d27a'):   # long cloth hung from the wall of the current face
    f=lambda u,v:np.c_[x+(u-.5)*W,y-v*L-(np.abs(u-.5)<.02)*0-(1-np.abs(u*2-1))*.45*(v>.99),.16+.05*np.sin(v*9+u*3)*v]; w.grid(f,9,14,lambda P,n:np.where((np.abs(np.abs(P[:,0]-x)-W*.40)<W*.045)[:,None],lin(c2),lin(c)),CLOTH,1,[0,0,1],lambda P,u,v:np.c_[u,v*.6]); w.tube([[x-W*.6,y+.03,.18],[x+W*.6,y+.03,.18]],.05,'#7a5236',BARK,6)
    w.lathe([[0,0],[W*.16,.012],[W*.20,.0]],0,0,0,c2,PLAIN,14,0) if False else None
def kiosk(w,x,y,z,ry=0,c='#e0523a'):
    with w.at(x,y,z,ry):
        w.box(0,0,0,3.4,1.05,1.9,'#2b8fb8',PLAIN,.05); [w.box(q,.06,.97,.05,.95,.05,'#fff6e2',PLAIN,.01,0) for q in np.arange(-1.6,1.7,.32)]; w.box(0,1.05,.12,3.7,.12,2.3,'#c79a63',BARK,.03); w.box(0,1.1,-.85,3.4,1.6,.12,'#f3e2bd',PLAIN,.03)
        for q in(-1.6,1.6):
            for d in(-.85,.95): w.box(q,1.1,d,.13,1.75,.13,'#fff6e2',PLAIN,.02)
        with w.at(0,0,-.95): awning(w,4.0,2.62,2.35,c)
        for i in range(9): w.lathe([[.05,0],[.055,.16],[.025,.24],[.025,.30]],-1.4+i*.33,1.95,-.72,w.pick(['#e0523a','#f0b437','#2a8a85','#8fae34']),PLAIN,7,0)
        w.box(0,1.88,-.72,3.0,.06,.28,'#a5784a',BARK,.01); [w.ball(-1.1+i*.24,1.27+.13*(i%2),.55,.13,.13,.13,'#f39a2a',PLAIN,8) for i in range(5)]; w.lathe([[.10,0],[.13,.30],[.12,.30]],.6,1.17,.55,'#fffaf0',PLAIN,10); w.lathe([[.10,0],[.13,.30],[.12,.30]],.95,1.17,.62,'#f7c9d4',PLAIN,10); w.light(0,2.2,.6,3.6,power=70)
def nets(w,x,y,z,ry=0):
    with w.at(x,y,z,ry):
        for q in(-1.4,1.4): w.tube([[q,-.2,0],[q,1.9,0]],.055,'#8f6238',BARK,6)
        P=lambda u,v:np.array([-1.4+2.8*u,1.75-1.45*v-.32*math.sin(u*pi)*(1-v*.4),.10*math.sin(u*9)*v])
        for i in range(13): w.tube([P(i/12,v) for v in np.linspace(0,1,7)],.012,'#4f8f8a',PLAIN,4,0)
        for i in range(8): w.tube([P(u,i/7) for u in np.linspace(0,1,13)],.012,'#4f8f8a',PLAIN,4,0)
        for i in range(8): w.ball(*P(i/7,0),.09,.09,.09,['#e0523a','#f0b437'][i%2],PLAIN,8)
def pots(w,x,y,z,n=3): [w.lathe([[.10,0],[.26,.18],[.28,.34],[.16,.50],[.18,.56]],x+i*.55,y,z+w.u(-.15,.15),'#c06a3e',PLAIN,12) for i in range(n)]
