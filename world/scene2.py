"""Second set of building blocks: painted-looking streets. Masses of foliage, real storeys, roads, wires, cars."""
from parts import *
SUN=A([-.594,.735,.325])
def mass(w,lobes,col='#7fa032',size=.13,dens=1.0,core='#16301c',per=9,squash=.82):
    """foliage built the way trees grow: big lobes, each made of many small clumps"""
    k=[]
    for x,y,z,R in lobes:
        n=max(5,int(per*R*R*1.1)+4)
        for i in range(n):
            g=2.39996*i+w.u(0,.6); v=1-(i+.5)/n*1.5; q=math.sqrt(max(0,1-min(1,abs(v))**2)); r=w.u(.30,.46)*min(1.25,R**.6); k.append([x+math.cos(g)*q*(R-r*.4),y+v*(R-r*.4)*squash,z+math.sin(g)*q*(R-r*.4)*.92,r])
    leafy(w,k,lobes,col,size,dens,core,squash)
def leafy(w,k,lobes,col,size,dens,core,squash=.82):
    s0=np.linalg.norm(w.M[0,:3]); C=A([[*w.pt(c[:3]),c[3]*s0] for c in k]); Lb=A([[*w.pt(c[:3]),c[3]*s0] for c in lobes]); base=lin(col); P=[];D=[];K=[]
    for x,y,z,r in lobes: w.ball(x,y,z,r*.80,r*.80*squash,r*.76,core,CORE,10,0)
    for x,y,z,r in C:
        n=int(150*r*r*dens*(.13/size)**1.7)+7; u=w.r.uniform(-1,1,n); a=w.r.uniform(0,6.283,n); q=np.sqrt(1-u*u); d=np.c_[q*np.cos(a),u,q*np.sin(a)]; e=r*w.r.uniform(.62,1.22,n); p=A([x,y,z])+d*e[:,None]*A([1,.85,1]); P.append(p); D.append(d)
    P=np.concatenate(P); D=np.concatenate(D); n=len(P)
    # which lobe a leaf hangs on gives the broad light; clumps in the way give the shade
    dl=np.stack([np.linalg.norm((P-l[:3])*A([1,1/squash,1]),axis=1)/l[3] for l in Lb],1); j=dl.argmin(1); N=(P-Lb[j,:3])/Lb[j,3:4]; keep=(N[:,2]>-.22)&(dl.min(1)>.62); P,D,N,j=P[keep],D[keep],N[keep],j[keep]; n=len(P)
    sun=np.ones(n)
    for X,Y,Z,R in np.r_[Lb,C[::2]]:
        o=A([X,Y,Z])-P; t=o@SUN; m=np.linalg.norm(o-t[:,None]*SUN,axis=1); sun*=np.where(t>R*.35,.12+.88*ss(R*.62,R*1.0,m),1)
    top=Lb[:,1]+Lb[:,3]*squash; sky=ss(top.max()-(np.ptp(Lb[:,1])+Lb[:,3].max()*1.7),top.max(),P[:,1])*.6+.4*(N[:,1]*.5+.5)
    nn=N*.75+D*.55; nn/=np.linalg.norm(nn,axis=1,keepdims=True); cc=base*w.r.uniform(.86,1.16,(n,1))*(1+.16*fbm(P,.35)[:,None]); w.leaves.append(np.c_[P,nn,cc,size*w.r.uniform(.65,1.4,n),w.r.uniform(0,6.283,n),sun,sky])
def sink(w,path,wd,i=0,street=True):   # keep the lawn from growing through the road
    V=w.parts[i][0]; P=A(path); Q=np.concatenate([P[a]+(P[a+1]-P[a])*np.linspace(0,1,20)[:,None] for a in range(len(P)-1)]); d=np.sqrt(((V[:,None,[0,2]]-Q[None])**2).sum(2)).min(1); V[:,1]-=.75*ss(wd/2+.5,wd/2-.4,d)
    if street: V[:,1]-=.6*ss(-13.5,-14.0,V[:,2])*ss(-18.9,-18.2,V[:,2])
def tree(w,x,y,z,h=3.4,R=2.6,lean=(0,0),col='#7fa032',size=.13,n=8,trunk='#5a4030',r=None,dens=1.0):
    r=r or .085*R+.06; c,b=branchy(w,x,y,z,h,r,lean,trunk,6,R*.62,R*.42); L=[[c[0],c[1]+R*.62,c[2],R*.62]]
    for i in range(n): a=i/n*6.283+w.u(-.3,.3); up=[.30,.72,.14][i%3]; L.append([c[0]+math.cos(a)*R*w.u(.52,.72),c[1]+R*(up+w.u(-.05,.12)),c[2]+math.sin(a)*R*w.u(.42,.6),R*w.u(.36,.50)])
    mass(w,L,col,size,dens)
def hedge(w,T,x0,x1,z,h=.9,col='#5f8a2c',fl=None,step=.75,size=.11):
    L=[]
    for x in np.arange(x0,x1,step):
        if noise(A([[x*.33,2.,z*.3]]))[0]<-.22: continue
        r=h*w.u(.42,.72); L.append([x+w.u(-.2,.2),float(np.ravel(T(A([x]),A([z])))[0])+r*.62,z+w.u(-.3,.3),r])
    if not L: return
    mass(w,L,col,size,.9,per=11)
    if fl: w.flowers([[l[0]+w.u(-1,1)*l[3],l[1]+w.u(-.1,.85)*l[3],l[2]+l[3]*w.u(.6,1.0)] for l in L if w.u()<.6 for _ in range(15)],fl,.062)
def road(w,path,wd,T,col='#b98f63',wall=True,kind=PLAIN,wallc='#d8bd8e',hw=.7,from_=0):
    C_=ribbon(w,path,wd,col,kind,T,.07,90,.05); D=np.gradient(C_,axis=0); D/=np.linalg.norm(D,axis=1,keepdims=True); S=np.c_[-D[:,1],D[:,0]]
    for s_ in(-1,1):
        P=C_+S*s_*(wd/2+.12); y=T(P[:,0],P[:,1]); hh=.18 if not wall else hw; i0=int(from_*90)
        def f(u,v,off=(.0,.0)): i=np.clip(np.round(i0+u*(89-i0)).astype(int),0,89); prof=np.interp(v,[0,.30,.5,.70,1],[-.2,-.2,0,.2,.2]); hy=np.interp(v,[0,.30,.5,.70,1],[-.4,hh-.04,hh,hh-.04,-.4]); return np.c_[P[i,0]+S[i,0]*prof,y[i]+hy,P[i,1]+S[i,1]*prof]
        w.grid(f,70,9,lambda P_,n:lin(wallc)*(1+.35*fbm(P_,.9)[:,None]),STONE,0,None,lambda P_,u,v:np.c_[u*len(path)*6,P_[:,1]]); V,F,N,*r_=w.parts[-1]; flip=N.reshape(70,9,3)[:,4,1].mean()<0; w.parts[-1]=(V,F[:,::-1],-N,*r_) if flip else w.parts[-1]
    return C_
def fixn(w): # make open strips face away from the ground
    pass
def pole2(w,x,y,z,h=7.2,ry=0):
    w.tube([[x,y-.4,z],[x,y+h,z]],[.15,.10],'#4f3626',BARK,9); k,n=math.cos(ry),math.sin(ry); out=[]
    for i,hh in enumerate((h-.35,h-1.05)):
        w.tube([[x-k*.95,y+hh,z+n*.95],[x+k*.95,y+hh,z-n*.95]],.06,'#4f3626',BARK,6)
        for t in(-.85,-.4,.4,.85): w.lathe([[.045,0],[.06,.05],[.04,.13]],x+k*t,y+hh+.05,z-n*t,'#d8e0d4',PLAIN,6,0); out.append([x+k*t,y+hh+.17,z-n*t])
    w.lathe([[.0,0],[.20,.02],[.22,.5],[.0,.55]],x+k*.28,y+h-2.0,z+.1,'#7f8a86',PLAIN,9); return out
def wires(w,a,b,sag=.7,idx=(0,3,4,7)):
    for i in idx: p,q=A(a[i]),A(b[i]); w.tube([p+(q-p)*t-A([0,1,0])*sag*4*t*(1-t) for t in np.linspace(0,1,12)],.018,'#2c2326',PLAIN,4,0)
def car(w,x,y,z,ry,c='#d9592c',c2='#f2ead8',s=1.0):
    """a little seventies hatchback"""
    with w.at(x,y,z,ry,s):
        body=lambda p:smin(rbox(p,[0,.62,0],[3.5,.62,1.46],.16),rbox(p,[.18,.70,0],[2.9,.52,1.40],.14),.08)
        def cab(p): q=p.copy(); t=np.clip((q[:,1]-.9)/.62,0,1); q[:,0]=(q[:,0]+.22)/(1-.22*t); q[:,2]/=(1-.12*t); return rbox(q,[0,1.16,0],[2.15,.66,1.36],.10)
        def arches(p): return np.minimum.reduce([np.hypot(p[:,0]-q,p[:,1]-.34)-.38 for q in(-1.10,1.12)])
        f=lambda p:np.maximum(smin(body(p),cab(p),.04),-np.maximum(arches(p),.52-np.abs(p[:,2]))); V,F,N=sculpt(f,[-2,.1,-.95],[2,1.7,.95],.06,2600); C=np.where((V[:,1]>1.42)[:,None],lin(c2),lin(c)); w.add(V,F,N,C,PLAIN)
        for q in(-1,1):
            for x0,x1,xt0,xt1 in((-1.12,-.30,-.95,-.30),(-.22,.72,-.22,.52)): zz=lambda yy:q*(.695-.055*(yy-.95)); P=[[x0,.96,zz(.96)],[x1,.96,zz(.96)],[xt1,1.40,zz(1.40)],[xt0,1.40,zz(1.40)]]; w.poly(P if q>0 else P[::-1],'#1c2430',PLAIN,None,0,[0,.1,q])
            for u in(-1.10,1.12):
                w.lathe([[0,0],[.30,.0],[.31,.09],[.31,.17],[0,.17]],0,0,0,'#1c1a1e',PLAIN,14,0); V_=w.parts[-1][0]; loc=(V_-w.M[:3,3])@np.linalg.inv(w.M[:3,:3]).T; loc=np.c_[loc[:,0]+u,loc[:,2]+.31,q*(.56+loc[:,1])]; pr=list(w.parts[-1]); pr[0]=loc@w.M[:3,:3].T+w.M[:3,3]; pr[2]=np.tile(w.M[:3,2]*q,(len(V_),1)); w.parts[-1]=tuple(pr); w.ball(u,.31,q*.735,.13,.13,.02,'#cfd2cc',PLAIN,9,0)
            w.lathe([[0,0],[.10,.02],[.11,.06],[0,.06]],0,-9,0,c2,PLAIN,8,0); w.parts.pop()
            w.ball(1.74,.70,q*.48,.05,.12,.12,'#fff3c8',LAMP,9,0); w.box(-1.76,.62,q*.52,.05,.16,.24,'#b8241c',PLAIN,.01,0)
        w.box(1.76,.38,0,.12,.13,1.5,'#d8d8d0',PLAIN,.04,0); w.box(-1.76,.38,0,.12,.13,1.5,'#d8d8d0',PLAIN,.04,0)
        w.poly([[.98,.98,.62],[.98,.98,-.62],[.70,1.40,-.56],[.70,1.40,.56]],'#243040',PLAIN,None,0,[.8,.5,0]); w.poly([[-1.38,.98,-.62],[-1.38,.98,.62],[-1.17,1.40,.56],[-1.17,1.40,-.56]],'#243040',PLAIN,None,0,[-.8,.4,0])
def tallwin(w,W,Hh,c='#23493c',tr='#efe2c4'):
    w.poly([[-W/2,0,-.2],[W/2,0,-.2],[W/2,Hh,-.2],[-W/2,Hh,-.2]],'#5a3a22',GLASS,A([[0,0],[1,0],[1,1],[0,1]]),0,[0,0,1]); w.box(0,-.15,.07,W+.36,.14,.28,tr,PLAIN,.02,0); w.box(0,Hh,.05,W+.40,.20,.18,tr,PLAIN,.02,0)
    for s in(-1,1):
        w.box(s*(W/2+.03),0,.02,.12,Hh,.10,tr,PLAIN,.01,0)
        with w.at(s*(W/2+.10),0,.06,-s*(.55 if w.u()<.3 else .10)):
            w.box(s*.27,-.02,0,.52,Hh+.04,.055,c,PLAIN,.012,0)
            for i in range(int(Hh/.17)): w.box(s*.27,.07+i*.17,.035,.40,.05,.035,c,PLAIN,.005,0)
def shopfront(w,W,Hh):   # big mullioned shop window
    w.poly([[-W/2,0,-.22],[W/2,0,-.22],[W/2,Hh,-.22],[-W/2,Hh,-.22]],'#4a2c1a',GLASS,A([[0,0],[W/1.1,0],[W/1.1,Hh/1.1],[0,Hh/1.1]]),0,[0,0,1]); w.parts[-1][4][:,3]=.5; w.box(0,-.05,.0,W+.1,.45,.2,'#5a3826',BARK,.02,0)
    for x in np.linspace(-W/2,W/2,max(3,int(W/.75)+1)): w.box(x,.35,-.12,.09,Hh-.35,.12,'#4f3020',BARK,.01,0)
    for y in(.42,Hh*.62,Hh-.08): w.box(0,y,-.12,W,.08,.12,'#4f3020',BARK,.01,0)
def shopdoor(w,W,Hh): shopfront(w,W,Hh); w.box(0,0,-.10,.10,Hh,.14,'#4f3020',BARK,.01,0); w.box(0,-.12,.3,W+.5,.14,.7,'#c9ae84',STONE,.03,0)
OPEN.update(tall=tallwin,shop=shopfront,sdoor=shopdoor)
def roofed(w,W,D,H,wall,roof='#d9552b',ops=(),rh=None,quoin='#e6cfa2',shop=False,aw=None,name=None,chim=2,tris=3400):
    house(w,W,D,H,wall,ops,parapet=0,roof=roof,rnd=.07,wob=.8,base='#b98f62',wk=WALL,tris=tris,h=.11); hip(w,W,D,H-.05,rh or min(W,D)*.27,roof,.62); w.box(0,H-.30,0,W+.34,.26,D+.34,'#ead7b0',PLAIN,.05,0); w.box(0,H-.52,0,W+.16,.14,D+.16,'#d9c090',PLAIN,.03,0)
    for sx in(-1,1):
        for i in range(int((H-.5)/.42)): L=.66 if i%2 else .42; w.box(sx*(W/2-L/2+.04),i*.42,D/2+.0,L,.40,.13,quoin,STONE,.02,0); w.box(sx*(W/2+.0),i*.42,D/2-(1.08-L)/2+.04,.13,.40,1.08-L,quoin,STONE,.02,0)
    for i in range(chim): cx=w.u(-.32,.32)*W; w.box(cx,H+.6,-D*.12+i*.3,.60,1.75,.55,'#e9d5b2',PLAIN,.03,0); w.box(cx,H+2.35,-D*.12+i*.3,.80,.14,.74,'#9a4a2c',PLAIN,.02,0); w.box(cx,H+2.5,-D*.12+i*.3,.5,.2,.44,'#7a3a26',PLAIN,.02,0)
    w.box(0,-.3,0,W+.10,1.0,D+.10,'#c2a172',STONE,.04,0)
    for face,u,y,a,b,kind in ops:
        if kind=='tall' and face=='f' and y>2:
            with onface(w,face,W,D):
                w.box(u,y-.50,.34,a+.5,.10,.44,'#3a2c28',PLAIN,.01,0); leafy2(w,[[u+q*a,y-.22+w.u(-.05,.08),.40,.24] for q in(-.5,-.2,.1,.4)],'#5f8a2c'); w.flowers([[u+w.u(-.7,.7)*a,y+w.u(-.38,.08),.50+w.u(0,.14)] for _ in range(46)],w.pick(['#e8412f','#e8412f','#e2518f','#f3e6d0']),.07)
    if aw:
        with onface(w,'f',W,D):
            awning(w,aw[0],aw[1],1.9,aw[2],'#f3e6cc')
            for x in np.linspace(-aw[0]*.42,aw[0]*.42,5): w.tube([[x,aw[1]-.2,1.2],[x,aw[1]-.45,1.2]],.01,'#2c2326',PLAIN,4,0); w.lathe([[.05,.0],[.12,.10],[.13,.24],[.04,.30]],x,aw[1]-.78,1.2,'#ffe6a8',LAMP,7,0); w.light(x,aw[1]-.6,1.25,1.6,power=22)
            w.light(0,1.6,2.4,3,power=70)
def leafy2(w,k,col,size=.11): leafy(w,k,[[c[0],c[1],c[2],c[3]] for c in k],col,size,1.0,'#16301c')
def cafe_set(w,x,y,z,ry=0,c='#f3e6cc'):
    with w.at(x,y,z,ry): table(w,0,0,0,c,'#6a4630')
def planter(w,x,y,z,s=1,fl='#e2518f'): w.lathe([[.18*s,0],[.30*s,.40*s],[.34*s,.46*s],[.28*s,.46*s]],x,y,z,'#b5623c',PLAIN,12,0); leafy2(w,[[x+w.u(-.15,.15)*s,y+w.u(.6,.95)*s,z+w.u(-.1,.12)*s,.27*s] for _ in range(4)],'#5f8a2c'); w.flowers([[x+w.u(-.4,.4)*s,y+w.u(.5,1.2)*s,z+w.u(.1,.4)*s] for _ in range(26)],fl,.065)
def bench2(w,x,z,ry=0,L=2.3,c='#b0563a',y=0):
    with w.at(x,y,z,ry):
        for i in range(4): w.box(0,.43,-.16+i*.13,L,.045,.10,c,BARK,.01,0)
        for i in range(3): w.box(0,.58+i*.13,-.27-i*.025,L,.10,.04,c,BARK,.01,0)
        for q in(-L*.42,L*.42): w.box(q,0,-.24,.07,.95,.07,'#2c3a36',PLAIN,.01,0); w.box(q,0,.22,.07,.44,.07,'#2c3a36',PLAIN,.01,0); w.box(q,.39,0,.06,.05,.52,'#2c3a36',PLAIN,.01,0)
def street(w,x0,x1,col='#c9ab82',kerb='#d9c39c',z0=-13.85,z1=-18.35,pave=True):
    f=lambda u,v:np.c_[x0+(x1-x0)*u,.03+.02*np.sin(v*3.14),z0+(z1-z0)*v]; w.grid(f,120,8,lambda P,n:lin(col)*(1+.35*fbm(P,.45)[:,None]),PLAIN,0,[0,1,0]); w.box((x0+x1)/2,-.1,z0+.08,x1-x0,.26,.30,kerb,STONE,.04,0)
def white(w,W,D,H,ops=(),wall='#f6ecd8',blue=BLUE,dome=None,cor=True,tris=3200,extra=None):
    house(w,W,D,H,wall,ops,parapet=.5,dome=dome,rnd=.13,wob=1.0,base='#cdb590',tris=tris,h=.11,trimmings=False,extra=extra)
    with onface(w,'f',W,D):
        if cor: w.box(0,H-.05,.03,W+.16,.16,.22,'#fbf3e2',PLAIN,.04,0)
        w.box(0,-.3,.03,W+.02,.95,.10,'#5f9bcb',PLAIN,.03,0)
def bluewin(w,W,Hh): tallwin(w,W,Hh,'#1f62a8','#fbf3e2')
OPEN.update(blue=bluewin)
def lamp2(w,x,y,z,h=3.7,c='#24493f'): lamp(w,x,y,z,h,c); w.lamps[-1][3]=150
def bike(w,x,y,z,ry,c='#3aa39a'):
    with w.at(x,y,z,ry):
        for u in(-.52,.52): w.tube([[u+math.cos(a)*.34,.34+math.sin(a)*.34,0] for a in np.linspace(0,6.283,17)],.022,'#22201f',PLAIN,5,0)
        for a,b in(((-.52,.34),(-.18,.78)),((-.18,.78),(.38,.80)),((-.18,.78),(-.02,.32)),((-.02,.32),(.38,.80)),((-.52,.34),(-.02,.32)),((.38,.80),(.52,.34)),((.38,.80),(.36,1.0))): w.tube([[a[0],a[1],0],[b[0],b[1],0]],.024,c,PLAIN,5,0)
        w.box(-.20,.84,0,.24,.05,.11,'#3a2a22'); w.tube([[.30,1.02,-.24],[.36,1.0,0],[.30,1.02,.24]],.018,'#3a2a22',PLAIN,5,0)
