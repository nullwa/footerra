from parts import *
GROUND=(.32,.38,.05); BZ=lambda x:-60-.30*x; DECK=11.6
def scene():
    w=World(23); xc=lambda d:1.5+5.5*np.sin(d*.075+.4)
    def T(x,z):
        x=np.asarray(x,float); z=np.asarray(z,float); d=-z-12.4; a=x-xc(d); h=8.6*ss(7,38,np.abs(a))*ss(4,46,d)+4.5*np.exp(-((x-36)/12)**2-((z+44)/11)**2)+(ss(52,100,d)*7)*ss(3,26,np.abs(a)); v=-3.6*ss(5,17,d)*np.exp(-(a/8.5)**2); return -.04+h+v+.45*noise(np.c_[x*.13,z*0,z*.13])*ss(1,9,d)
    TT=lambda x,z:float(np.ravel(T([x],[z]))[0])
    seeds=A([[w.u(-75,75),w.u(-100,-24)] for _ in range(90)]); pal=[lin(c) for c in('#e3b93f','#efcf62','#d9a93a','#a5b83c','#86a63a','#c98f4e','#e8c653')]; pick=w.r.randint(0,len(pal),90)
    def col(P,n):
        q=P[:,[0,2]]+2.2*np.c_[noise(P,.12),noise(P+9,.12)]; i=((q[:,None]-seeds[None])**2*A([1,1.7])).sum(2).argsort(1)[:,:2]; C=A(pal)[pick[i[:,0]]]; dd=np.sqrt(((q-seeds[i[:,1]])**2*A([1,1.7])).sum(1))-np.sqrt(((q-seeds[i[:,0]])**2*A([1,1.7])).sum(1)); e=ss(1.1,.2,dd)[:,None]; C=C*(1-e)+lin('#6b8a2e')*e; g=ss(16,8,-P[:,2]-12.4+4*noise(P,.2))[:,None]; g=np.maximum(g,ss(9,4,np.abs(P[:,0]-xc(-P[:,2]-12.4)))[:,None]); return (C*(1-g)+lin('#a7bb3e')*g)*(1+.18*fbm(P,.6)[:,None])
    def g(u,v): x=-85+170*u; z=-12.4-92*v**1.4; return np.c_[x,T(x,z),z]
    w.grid(g,150,86,col,FIELD,0,[0,1,0],lambda P,u,v:np.c_[(P[:,0]*.35+P[:,2])*.10,v])
    riv=[(xc(d),-12.4-d) for d in np.linspace(9,86,14)]; ribbon(w,riv,4.6,'#1f8fb0',SEA,lambda x,z:T(x,z),.45,90,.3); w.parts[-1][4][:,1:3]=0
    path=[(-6.5,-12),(-7.6,-17),(-11.4,-22.5),(-13.5,-29),(-12,-36)]; ribbon(w,path,3.2,'#e6cf98',COBBLE,T,.06)
    gg=lambda x,c,a,h:h*np.exp(-((x-c)/a)**2); mountain(w,lambda x:12+gg(x,-60,40,14)+gg(x,30,46,10)+gg(x,95,30,16)+2.2*np.sin(x*.07),-185,-190,190,'#7f9fbe',.50,150); mountain(w,lambda x:9+gg(x,-90,34,9)+gg(x,70,40,8)+1.8*np.sin(x*.11+1),-140,-160,160,lambda P,n:np.where((fbm(P*A([1,2.2,1]),.09)>.02)[:,None],lin('#c9bd62'),lin('#7d9f52'))*np.where((fbm(P*A([1,2.2,1])+40,.13)>.13)[:,None],.62,1.),.30,240)
    # hero: the railway bridge, striding across the valley at an angle
    n=12; span=7.8; ry=math.atan(.30); L=n*span
    with w.at(2,0,BZ(2),ry):
        def f(p):
            q=p.copy(); d=rbox(p,[0,(DECK-14)/2,0],[L+26,DECK+14,3.0],.12); m=np.mod(p[:,0]+span*500,span)-span/2; o=np.c_[m,p[:,1],p[:,2]]; inn=np.abs(p[:,0])<L/2; h=arch(o,0,-16,span-1.7,DECK+16-1.7,-4,4); d=np.where(inn|(h>0),cut(d,np.where(inn,h,1),.08),d); pil=np.mod(p[:,0]+span*500+span/2,span)-span/2; b=rbox(np.c_[pil,p[:,1],p[:,2]],[0,-4,0],[1.5,2*(DECK-1.0),3.9],.12); d=np.where(np.abs(p[:,0])<L/2+1,smin(d,b,.10),d); return smin(d,rbox(p,[0,DECK+.05,0],[L+26.6,.5,3.7],.08),.05)+.05*fbm(p,.4)
        stonework(w,f,[-L/2-13.5,-6.5,-2.4],[L/2+13.5,DECK+.8,2.4],'#e4b07a',.20,15000,'#b0764a')
        for s_ in(-1,1): w.box(0,DECK+.3,s_*1.65,L+26,.62,.22,'#dba56e',STONE,.05); 
        for s_ in(-1,1): w.box(0,DECK+.3,s_*.55,L+26,.12,.10,'#6a5a52',PLAIN,.01,0)
        for i in range(n):  # voussoirs
            x=(i+.5)*span-L/2; r=(span-1.7)/2; y=DECK-1.7-r
            for a in np.linspace(.12,pi-.12,13)[::2]: q=lambda t,R_:[x+math.cos(t)*R_,y+math.sin(t)*R_,1.60]; b=.10; w.poly([q(a-b,r+.02),q(a-b,r+.62),q(a+b,r+.62),q(a+b,r+.02)],'#f3cf98',PLAIN,None,0,[0,0,1])
    # red roofs on the left bank
    wl=['#f3dcae','#e9b988','#f7ead0','#e2a274','#f0e0b8']; s4=lambda H,b=1.6:[('f',-b,H*.55,.9,1.35,'shut'),('f',b,H*.55,.9,1.35,'shut'),('r',0,H*.55,.9,1.35,'shut'),('l',0,H*.55,.9,1.35,'shut')]
    def VH(x,z,ry,W,D,H,c,rf='#d2562f',door=True,dy=-.3): 
        with w.at(x,TT(x,z)+dy,z,ry): village_house(w,W,D,H,c,rf,s4(H,W*.29)+([('f',0,.25,1.2,2.3,'gdoor')] if door else []),tris=2400,h=.10)
    VH(-15.6,-20.8,.42,7.6,6,5.6,wl[0]); VH(-24.4,-19.6,.22,7.4,6,5.2,wl[1],'#c94c2a'); VH(-20.4,-28.8,.35,7,5.6,5.8,wl[2]); VH(-28.6,-29.5,.3,7,5.6,5.6,wl[4],'#c94c2a'); VH(-34,-21,.1,8,6,6.0,wl[3]); VH(-18.5,-37.5,.5,6.4,5.4,5.2,wl[3]); VH(-27,-39,.3,6.6,5.4,5.8,wl[0],'#c94c2a'); VH(-36,-36,.2,7,6,5.6,wl[2]); VH(-13.2,-31.0,.6,5.4,4.8,4.6,wl[1])
    # minaret with its stork nest
    with w.at(-24.5,TT(-24,-44)-3.4,-45,.3):
        f=lambda p:cut(smin(smin(rbox(p,[0,6,0],[3.3,14,3.3],.12),rbox(p,[0,13,0],[3.8,.45,3.8],.1),.05),rbox(p,[0,14.6,0],[1.9,3.4,1.9],.1),.05),arch(p-A([0,0,1.65]),0,8.6,1.2,2.4,-.35,1),.05)+.04*fbm(p,.6); stonework(w,f,[-2.4,-1,-2.4],[2.4,17.0,2.4],'#c9603f',.12,3000,'#9c4a30'); crenel(w,-1.6,1.6,13.2,1.6,'#f0dcb0',.8,.3,.55); w.lathe([[1.15,0],[1.1,.3],[.75,.85],[.1,1.25],[.05,1.9],[.01,2.3]],0,16.2,0,'#3f9a66',PLAIN,12)
        with w.at(0,8.6,1.65): archface(w,1.2,2.4,-.30,'#5a2c28',LATTICE); frame(w,1.2,2.4,.02,.22,.1,'#f0dcb0')
        for y in(3.4,): frame_=w.at(0,y,1.65); frame_.__enter__(); archface(w,1.0,1.8,.03,'#8a3a28',PLAIN); frame(w,1.0,1.8,.04,.18,.1,'#f0dcb0'); frame_.__exit__()
    # right bank: two farmhouses and the kasbah on its hill
    VH(18.6,-22.0,-.48,8,6.2,5.4,wl[4]); VH(28.4,-21.4,-.28,7.4,6,5.2,wl[1],'#c94c2a'); VH(25.6,-31,-.4,6.8,5.6,5.0,wl[2])
    with w.at(37,TT(37,-50)-3.6,-51,-.35):
        f=lambda p:smin(smin(smin(rbox(p,[0,1,0],[17,8,9],.2),rbox(p,[-7.4,2,3.6],[4.2,12,4.2],.2),.1),rbox(p,[7.4,1.6,3.6],[4.2,11,4.2],.2),.1),rbox(p,[-1,4,-1.5],[5.4,13,5.4],.2),.1)+.08*fbm(p,.4); stonework(w,f,[-10.4,-3,-5.4],[10.4,11.6,6.4],'#dba868',.2,4200); crenel(w,-5.2,5.2,4.95,4.1,'#dba868',.95); crenel(w,-9.4,-5.4,7.95,5.3,'#dba868',.95); crenel(w,5.4,9.4,7.05,5.3,'#dba868',.95); crenel(w,-3.6,1.6,10.45,.8,'#dba868',.95)
    # frames: a big old tree on the right, olives and cypresses in rows
    round_tree(w,16.4,TT(16.4,-14.8),-14.8,1.7,'#86ad36',None,(-.5,0),.15,44); olive(w,-18.4,TT(-18.4,-14.0),-14.0,1.25,(.5,0))
    for x,z,h in((-9.2,-26,6.6),(-10.4,-29,7.2),(12.6,-24.5,6.8),(13.6,-27.5,7.4),(33.2,-26,7.6),(-31,-24.8,7.2)): cypress(w,x,TT(x,z),z,h)
    for r_ in range(3):
        for i in range(6): x=17+i*4.4+r_*1.6; z=-37-r_*4.0-i*.8; (x<48) and w.crown([[x+w.u(-.5,.5),TT(x,z)+1.2+w.u(-.1,.5),z+w.u(-.3,.3),w.u(.55,.8)] for _ in range(4)],'#93a86c',.2,.8,'#3d4f35')
    for i,(x,z,c) in enumerate([(9.6,-15.6,1.0),(11.6,-17.2,.95),(7.4,-19.2,.9)]):   # straw bales
        with w.at(x,TT(x,z)+.75*c,z,.5+i*.7,c): t=np.linspace(-.6,.6,3); w.tube([[q,0,0] for q in t],[.78,.82,.78],'#e6bd4c',BARK,16); [w.lathe([[.0,0],[.4,.012],[.78,0]],0,0,0,'#d3a33a',BARK,14,0) for _ in()]; [w.poly([[s_*.6,.78*math.sin(a),.78*math.cos(a)] for a in np.linspace(0,6.283,17)[:-1]],'#f0cf6a',BARK,None,0,[s_,0,0]) for s_ in(-1,1)]
    for i in range(9): # sheep in the meadow by the river
        x=xc(12)+w.u(5,10)*(1 if i%3 else -1.0); z=w.u(-27,-20); y=TT(x,z)
        with w.at(x,y,z,w.u(0,6.28),1.1): c='#5a4a42' if i==4 else '#fbf3df'; [w.ball(a,.62+b,q,.30,.27,.28,c,PLAIN,8,1) for a,b,q in((-.22,0,0),(.2,.03,0),(0,.08,.08),(0,.06,-.1))]; w.ball(.55,.72,0,.20,.13,.12,'#4a3a34',PLAIN,8); [w.tube([[a,0,q],[a,.5,q]],.035,'#4a3a34',PLAIN,5,0) for a in(-.25,.25) for q in(-.12,.12)]
    for x,z in((-3.6,-15.6),(5.4,-14.6),(-12.6,-16.4)): lamp(w,x,TT(x,z),z,3.4)
    for x,z,s_ in((-11.6,-13.8,1.0),(-1.0,-13.8,1.0),(8.2,-13.6,1.0),(21.6,-14.6,1.1),(-23,-14.4,1.1),(1.5,-16.5,1.1)): bush(w,x,TT(x,z),z,s_,w.pick(['#6a9634','#7fa53c']),w.pick(['#e8412f','#e8412f','#fff6e2']))
    # wheat along the edge, with poppies
    verge(w,T,-40,42,['#e3bd44','#efd06a','#d2a236','#a9bd3e'],900,(.45,.85),-11.8,3.0,lambda x,z:abs(x+6.6)<1.7); w.flowers([[x,TT(x,z)+w.u(.3,.6),z] for x,z in((w.u(-36,38),w.u(-14.6,-11.7)) for _ in range(420)) if noise(A([[x*.3,1.,z*.3]]))[0]>-.02],'#e8412f',.13); kerb(w,['#f7ead0','#d2562f']); bench(w,-9.0,-10.75,0,2.6,'#f3dcae','#2f6a56'); bench(w,5.6,-10.75,0,1.9,'#f3dcae','#2f6a56')
    # the train: a red diesel and three coaches
    v=World(5)
    def car(x,L_,c,c2,loco=False):
        f=lambda p:smin(rbox(p,[x,1.55,0],[L_,2.3,2.5],.28),rbox(p,[x+(L_*.18 if loco else 0),2.75,0],[L_*(.42 if loco else .94),.7,2.1],.25),.12); V,F,N=sculpt(f,[x-L_/2-.3,.2,-1.6],[x+L_/2+.3,3.4,1.6],.12,900); C=np.where(((V[:,1]>1.5)&(V[:,1]<2.35))[:,None],lin(c2),lin(c)); C=np.where((V[:,1]>2.75)[:,None],lin('#d8d2c4'),C); v.add(V,F,N,C)
        for i in range(2 if loco else 6): X=x+(L_*.12+i*L_*.17 if loco else (i-2.5)*L_*.15); v.poly([[X-.42,1.72,1.29],[X+.42,1.72,1.29],[X+.42,2.4,1.29],[X-.42,2.4,1.29]],'#4a4a55',GLASS,A([[0,0],[1,0],[1,1],[0,1]]),0,[0,0,1])
        for i in(-.34,-.22,.22,.34): v.tube([[x+i*L_,.32,1.0],[x+i*L_,.32,1.25]],.34,'#2c2a30',PLAIN,12)
    car(0,7.4,'#d23b2a','#fff3dc',True); [car(-8.6-i*8.4,7.9,'#fff3dc','#d23b2a') for i in range(3)]; w.movers['train']=v
    return w
