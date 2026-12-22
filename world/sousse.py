from parts import *
GROUND=(.72,.55,.30); S='#e2b877'; S2='#d3a363'
def scene():
    w=World(11); shore=lambda x:15.5+13*ss(-17,4,x)+26*ss(4,26,x)
    def T(x,z):
        x=np.asarray(x,float); z=np.asarray(z,float); d=-z-12.4; return -.05-2.6*ss(-1.2,7,-z-shore(x))+.9*ss(4,22,d)*ss(4,20,x)+.16*noise(np.c_[x*.25,z*0,z*.25])*ss(1,6,d)
    TT=lambda x,z:float(np.ravel(T([x],[z]))[0])
    def col(P,n): wet=ss(-3.2,-.3,-P[:,2]-shore(P[:,0]))[:,None]; return (lin('#f3dda6')*(1-wet)+lin('#c79f68')*wet)*(1+.12*fbm(P,.5)[:,None])
    terrain(w,T,col,-60,70,-12.4,-80,96,60,SAND)
    w.grid(lambda u,v:np.c_[-150+300*u,-.16+0*u,-13-210*v**2],90,24,'#1f8fb0',SEA,0,[0,1,0],lambda P,u,v:np.c_[shore(P[:,0]),np.ones(len(u))])
    # the coast curls round the bay
    g=lambda x,c,a,h:h*np.exp(-((x-c)/a)**2); mountain(w,lambda x:g(x,-95,34,10)+g(x,-40,30,6.5)+g(x,-10,16,3)-1.2,-170,-190,20,'#8fa3b8',.45); mountain(w,lambda x:g(x,-108,30,6)+g(x,-70,22,3.5)-.6,-140,-170,-40,'#b7b592',.30)
    for i in range(16):
        x=-100+i*3.6+w.u(-1,1); h=w.u(2,5); w.box(x,1.2,-134-w.u(0,3),w.u(2.4,4.6),h,3,'#fff6e6',PLAIN,.1)
    # hero: the ribat, seen on its corner, with the round watch tower
    with w.at(18.2,TT(16,-27)-.4,-34.5,-.62):
        W=15; H=7.2; c=[(-W/2,W/2),(W/2,W/2),(W/2,-W/2),(-W/2,-W/2)]
        def f(p):
            d=rbox(p,[0,H/2-1,0],[W,H+2,W],.22); q=p.copy()
            for x,z in c: d=smin(d,cyl(p,[x*.985,-2,z*.985],1.75,H+2.0,.15,1.45),.18)
            for x in(-3.6,3.6): d=smin(d,cyl(p,[x,-2,W/2],1.0,H+1.4,.12,.85),.14)
            for z in(-3.4,0,3.4): d=smin(d,cyl(p,[-W/2,-2,z],1.0,H+1.4,.12,.85),.14)
            d=smin(d,rbox(p,[0,2.2,W/2+.4],[4.6,8.6,2.2],.14),.08); d=cut(d,rbox(p,[0,H+1.2,0],[W-1.8,3.0,W-1.8],.1),.05); d=cut(d,arch(p-A([0,0,W/2+1.5]),0,-.4,2.5,4.6,-.9,1),.06); d=cut(d,arch(p-A([0,0,W/2+1.5]),0,5.1,.7,.95,-.3,.5),.04)
            return d+.07*fbm(p,.45)+.02*noise(p,2.2)
        stonework(w,f,[-W/2-2.4,-1.4,-W/2-2.4],[W/2+2.4,9.4,W/2+2.6],S,.17,9000)
        for s_ in(-1,1): 
            crenel(w,1.9 if s_>0 else -W/2+1.4,W/2-1.4 if s_>0 else -1.9,H-.02,W/2-.45,S,.95)
        crenel(w,-W/2+1.2,W/2-1.2,H-.02,-W/2+.45,S2,.95); crenel(w,-2.1,2.1,6.45,W/2+1.2,S,.9)
        with w.at(-W/2+.45,0,0,pi/2): crenel(w,-W/2+1.4,W/2-1.4,H-.02,0,S,.95)
        with w.at(W/2-.45,0,0,pi/2): crenel(w,-W/2+1.2,W/2-1.2,H-.02,0,S,.95)
        with w.at(0,-.4,W/2+1.5-.9): archface(w,2.5,4.6,.03,'#6b4426',DOOR); studs(w,[(x,y) for x in(-.95,-.35,.35,.95) for y in np.arange(.4,3.6,.45)],.05,z=.06)
        w.light(0,3.0,W/2+2.6,5,power=170)
        with w.at(W/2-2.2,0,-W/2+2.6):
            f=lambda p:cut(smin(smin(smin(rbox(p,[0,3.6,0],[4.6,9,4.6],.16),cyl(p,[0,6,0],1.78,8.2,.08,1.62),.10),cyl(p,[0,13.6,0],1.98,.5,.08),.06),smin(cyl(p,[0,14,0],1.0,1.9,.08),ell(p,[0,15.9,0],[1.0,.95,1.0]),.05),.05),smin(arch(p,0,11.4,.55,1.2,-3,3),arch(np.c_[p[:,2],p[:,1],p[:,0]],0,9.4,.45,1.0,-3,3),.02),.04)+.05*fbm(p,.5)
            stonework(w,f,[-2.8,-1,-2.8],[2.8,17.4,2.8],'#ebc588',.14,5000)
            for i in range(11):
                a=i/11*6.283
                with w.at(math.cos(a)*1.72,14.05,-math.sin(a)*1.72,a+pi/2): crenel(w,-.36,.36,0,0,S,.72,.4,.7)
    # ramparts run off to the right, then to the back
    with w.at(33.5,TT(30,-26)-.2,-27.5,-.16):
        def f(p):
            d=rbox(p,[2,1.7,0],[26,8,1.7],.2)
            for x in(-4,7): d=smin(d,rbox(p,[x,2.3,.3],[3.7,9.2,3.4],.22),.12)
            return d+.07*fbm(p,.45)+.02*noise(p,2.2)
        stonework(w,f,[-9,-1.4,-2.2],[15.4,7.6,2.6],S2,.17,4500)
        for a,b,y,z in((-9,-6,5.65,.5),(-2,5,5.65,.5),(9,15,5.65,.5),(-5.7,-2.3,6.85,1.6),(5.3,8.7,6.85,1.6)): crenel(w,a,b,y,z,S,.95)
    # the white medina climbs behind the walls, with the Khalef tower on top
    for x,z,W,D,H,dm in((27,-42,7,6,9.5,1.6),(35,-40,7,6,8.6,0),(43,-44,8,6,10,0),(33,-52,7,6,12.5,1.5),(24,-54,6.5,6,12,0),(42,-56,8,6,13,1.7),(50,-50,8,7,11,0)):
        with w.at(x,0,z,w.u(-.45,-.1)): house(w,W,D,H,w.pick(['#fbf1dc','#fff8ea','#f2dfb8']),[('f',-1.5,H-2.4,.8,1.1,'grille'),('f',1.4,H-2.4,.8,1.1,'mash' if dm else 'grille')],dome=(0,0,dm) if dm else None,tris=1500,h=.15)
    with w.at(30.5,5.6,-64,.2):
        f=lambda p:smin(rbox(p,[0,3,0],[4.4,14,4.4],.12),rbox(p,[0,11,0],[2.7,5,2.7],.12),.05)+.05*fbm(p,.5); stonework(w,f,[-2.6,-3.6,-2.6],[2.6,14,2.6],S,.17,1600); crenel(w,-2.2,2.2,9.95,2.0,S,.9); crenel(w,-1.35,1.35,13.45,1.15,S,.9)
        with w.at(-2.0,0,0,pi/2): crenel(w,-2.2,2.2,9.95,0,S,.9)
    # beach life, in two groups
    CC=['#e0523a','#f0b437','#2b8fb8']
    for i,(x,z,c,h) in enumerate([(-10.6,-16.4,CC[0],2.35),(-6.9,-18.0,CC[1],2.45),(-3.6,-16.2,CC[2],2.3)]):
        y=TT(x,z); umbrella(w,x,y,z,c,'#fff6e2',h,1.65,w.u(-.16,.16))
        for s_ in(-1,1):   # sun beds
            with w.at(x+s_*.85+.1,y,z+.35,w.u(-.12,.12)):
                f=lambda p:smin(rbox(p,[0,.32,.35],[.62,.10,1.35],.05),rbox(np.c_[p[:,0],p[:,1]*.86-p[:,2]*.5,p[:,2]*.86+p[:,1]*.5],[0,.62,-.34],[.62,.10,.85],.05),.06); V,F,N=sculpt(f,[-.5,.1,-1.3],[.5,1.2,1.3],.05,360); w.add(V,F,N,c if s_>0 else '#fff6e2')
                for a in(-.25,.25):
                    for b in(-.2,.85): w.tube([[a,-.05,b],[a,.32,b]],.03,'#a5784a',BARK,5,0)
    with w.at(3.6,TT(3.6,-19)-.22,-19.2,.55): boat(w,1.35,'#2b8fb8','#fff6e2'); w.tube([[1.2,.6,.7],[-1.6,.95,.9],[-2.6,.9,.95]],.035,'#b98a54',BARK,5)
    with w.at(-15.8,TT(-15.8,-15)-.10,-14.9,-.42): boat(w,1.05,'#fff6e2','#e0523a')
    # palms: one tall clump on the left as a frame, one on the right
    for x,z,h,l,s_ in((-18.6,-14.6,8.2,1.6,1.15),(-20.6,-15.6,6.4,-1.0,1.1),(-17.0,-17.2,5.4,1.3,1.0),(23.2,-15.8,7.6,-1.5,1.15),(25.0,-17.0,5.9,1.0,1.05),(10.4,-21.8,6.2,.9,1.0),(34,-19,7.2,-.9,1.1)): palm(w,x,TT(x,z),z,h,l,s_)
    for x,z,s_ in((-19.2,-13.6,1.1),(22.8,-14.4,1.2),(25.4,-14.8,1.0),(12.4,-21,1.1),(29.5,-22.5,1.3),(9.6,-20.8,.9)): bush(w,x,TT(x,z),z,s_,'#8a9f45',w.pick(['#e2518f','#fff6e2']))
    rocks(w,-26,TT(-26,-16),-16,1.5,'#d9b98a',4); rocks(w,-1.0,TT(-1,-24)-.2,-26.0,1.1,'#d9b98a',3); lamp(w,20.0,TT(20,-19),-19.6,3.5,'#4a4038'); lamp(w,-13.2,0,-15.4,3.5,'#4a4038')
    verge(w,T,-30,40,['#b9b45a','#9aa84a','#cfc070'],240,(.3,.62)); kerb(w,['#fff6e2','#e0523a']); w.light(-7,1.8,-15.4,4,power=70)
    v=World(4); boat(v,1.25,'#e0523a','#fff6e2','#fff3dc'); w.movers['sail']=v
    return w
