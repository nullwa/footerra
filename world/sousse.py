from scene2 import *
GROUND=(.60,.46,.26); S='#d8ae72'; S2='#cda267'
def scene():
    w=World(11); shore=lambda x:29.5+9*ss(-14,4,x)+22*ss(2,16,x)
    def T(x,z): x=np.asarray(x,float); z=np.asarray(z,float); d=-z; return -.05-3.0*ss(-2.0,7,d-shore(x))-.35*ss(20.5,22,d)*ss(6,2,x)+.14*noise(np.c_[x*.25,z*0,z*.25])*ss(20,24,d)
    TT=lambda x,z:float(np.ravel(T([x],[z]))[0])
    def col(P,n): wet=ss(-3.2,-.3,-P[:,2]-shore(P[:,0]))[:,None]; return (lin('#ecd3a0')*(1-wet)+lin('#b99364')*wet)*(1+.14*fbm(P,.5)[:,None])
    terrain(w,T,col,-60,70,-12.4,-84,96,60,SAND); w.grid(lambda u,v:np.c_[-170+340*u,-.55+0*u,-24-215*v**2],90,24,'#1f8fb0',SEA,0,[0,1,0],lambda P,u,v:np.c_[shore(P[:,0]),np.ones(len(u))])
    g=lambda x,c,a,h:h*np.exp(-((x-c)/a)**2); mountain(w,lambda x:g(x,-95,34,11)+g(x,-40,30,7)+g(x,-6,18,3.4)-1.2,-180,-200,24,'#7f93b8',.50)
    for i in range(18): h=w.u(2,5.5); w.box(-112+i*3.9+w.u(-1,1),.6,-150-w.u(0,3),w.u(2.4,4.8),h,3,'#f3e6cc',PLAIN,.1,0)
    sink(w,[(0,-15),(1,-15.5)],.1); street(w,-50,50,'#d6bd94','#e6d3aa'); w.box(24.5,-.06,-18.9,44,.26,1.3,'#ddc8a0',STONE,.04,0); 
    f=lambda p:rbox(p,[0,.20,0],[51,1.0,.46],.10)+.02*noise(p,1.5)
    with w.at(-22.4,0,-19.2): V,F,N=sculpt(f,[-25.8,-.5,-.4],[25.8,.9,.4],.14,2600); w.add(V,F,N,'#ecd9b2',STONE)
    # the old avenue hotel and its cafe, then the ribat and the medina wall behind the trees
    tl=lambda u,y,f_='f':(f_,u,y,1.0,1.75,'tall'); sh=lambda w,a,b:tallwin(w,a,b,'#2f7f86','#fbf0d8'); OPEN['teal']=sh; te=lambda u,y,f_='f':(f_,u,y,1.0,1.75,'teal')
    with w.at(14.8,-.1,-24.8,-.38):
        W,D,H=12,8,7.8; house(w,W,D,H,'#f0dcb0',[te(-4.2,4.7),te(-1.4,4.7),te(1.4,4.7),te(4.2,4.7),('f',-3.9,.3,3.2,2.7,'shop'),('f',0,.2,1.7,2.8,'sdoor'),('f',3.7,.3,3.4,2.7,'shop'),te(-2.2,4.7,'l'),te(.2,4.7,'l'),te(2.5,4.7,'l'),('l',1.0,.3,2.6,2.6,'shop')],parapet=.6,rnd=.10,base='#b98f62',tris=4200,h=.11,trimmings=False)
        for face in('f','l'):
            with onface(w,face,W,D): L=W if face=='f' else D; w.box(0,H-.1,.05,L+.3,.24,.36,'#fbf0d8',PLAIN,.04,0); w.box(0,3.95,.04,L+.1,.18,.22,'#fbf0d8',PLAIN,.03,0); w.box(0,-.3,.03,L+.05,1.0,.12,'#b98f62',STONE,.03,0)
        with onface(w,'f',W,D):
            awning(w,11.6,3.62,2.0,'#d8432e','#f6e8cc'); w.box(0,4.42,.62,10.8,.12,1.2,'#f3e2bd',PLAIN,.03,0)
            for x in np.linspace(-5.3,5.3,34): w.tube([[x,4.5,1.15],[x,5.35,1.15]],.022,'#2a4a4c',PLAIN,4,0)
            w.box(0,5.33,1.15,10.8,.07,.08,'#2a4a4c',PLAIN,.01,0); leafy2(w,[[x,5.0+w.u(-.1,.15),1.28,.30] for x in np.linspace(-5,5,15) if w.u()<.75],'#5f8a2c'); w.flowers([[w.u(-5,5),w.u(4.7,5.4),1.5+w.u(0,.1)] for _ in range(170)],'#e2518f',.07)
            for x in(-4.6,-2.2,2.2,4.6): w.lathe([[.05,0],[.12,.10],[.13,.24],[.04,.30]],x,2.85,1.2,'#ffe6a8',LAMP,7,0); w.light(x,3.0,1.25,1.6,power=22)
            w.light(0,1.7,2.4,3,power=80)
        for x in(-4.6,-2.4,2.0,4.4): cafe_set(w,x,.0,6.1+w.u(-.2,.3),w.u(-.4,.4))
        for x in(-5.9,-1.4,1.4,5.9): planter(w,x,.0,4.8,1.0,w.pick(['#e2518f','#e8412f']))
    with w.at(12.0,-.3,-46,-.45):
        W=17; H=8.6; c=[(-W/2,W/2),(W/2,W/2),(W/2,-W/2),(-W/2,-W/2)]
        def f(p):
            d=rbox(p,[0,H/2-1,0],[W,H+2,W],.22)
            for x,z in c: d=smin(d,cyl(p,[x*.985,-2,z*.985],1.9,H+2.0,.15,1.6),.18)
            for x in(-4.2,0,4.2): d=smin(d,cyl(p,[x,-2,W/2],1.05,H+1.4,.12,.9),.14); d=smin(d,cyl(p,[-W/2,-2,x],1.05,H+1.4,.12,.9),.14)
            return cut(d,rbox(p,[0,H+1.2,0],[W-1.8,3.0,W-1.8],.1),.05)+.07*fbm(p,.45)+.02*noise(p,2.2)
        stonework(w,f,[-W/2-2.4,-1.4,-W/2-2.4],[W/2+2.4,10.6,W/2+2.4],S,.20,8000); crenel(w,-W/2+1.4,W/2-1.4,H-.02,W/2-.45,S,.95); crenel(w,-W/2+1.2,W/2-1.2,H-.02,-W/2+.45,S2,.95)
        for q in(-1,1):
            with w.at(q*(W/2-.45),0,0,pi/2): crenel(w,-W/2+1.3,W/2-1.3,H-.02,0,S,.95)
        with w.at(-W/2+3,0,-W/2+4):
            f=lambda p:cut(smin(smin(smin(rbox(p,[0,3.6,0],[4.6,11,4.6],.16),cyl(p,[0,6,0],1.9,10.2,.08,1.72),.10),cyl(p,[0,15.6,0],2.1,.5,.08),.06),smin(cyl(p,[0,16,0],1.0,1.9,.08),ell(p,[0,17.9,0],[1.0,.95,1.0]),.05),.05),smin(arch(p,0,13.0,.55,1.2,-3,3),arch(np.c_[p[:,2],p[:,1],p[:,0]],0,11.0,.45,1.0,-3,3),.02),.04)+.05*fbm(p,.5); stonework(w,f,[-2.8,-1,-2.8],[2.8,19.4,2.8],'#e0b67c',.16,4600)
            for i in range(11):
                a=i/11*6.283
                with w.at(math.cos(a)*1.85,16.05,-math.sin(a)*1.85,a+pi/2): crenel(w,-.36,.36,0,0,S,.72,.4,.8)
    with w.at(33,-.2,-40,-.12):
        def f(p):
            d=rbox(p,[2,2.2,0],[30,9,1.7],.2)
            for x in(-6,6): d=smin(d,rbox(p,[x,2.8,.3],[3.7,10.2,3.4],.22),.12)
            return d+.07*fbm(p,.45)
        stonework(w,f,[-13.5,-1.4,-2.2],[17.4,8.6,2.6],S2,.20,3600)
        for a,b,y,z in((-12.6,-8,6.65,.5),(-4,4,6.65,.5),(8,17,6.65,.5),(-7.7,-4.3,7.85,1.6),(4.3,7.7,7.85,1.6)): crenel(w,a,b,y,z,S,.95)
    for x,z,W,D,H,dm in((27,-52,7,6,11,1.6),(35,-50,7,6,10.4,0),(43,-54,8,6,12,0),(24,-62,7,6,12.5,1.5)):
        with w.at(x,0,z,w.u(-.3,-.1)): white(w,W,D,H,[('f',-1.5,H-2.8,.9,1.6,'blue'),('f',1.4,H-2.8,.9,1.6,'blue')],'#f3e6cc',dome=(0,0,dm) if dm else None,tris=1500)
    with w.at(28.6,-.15,-24.4,-.12): roofed(w,11,8,7.0,'#f3e2bd','#c4714a',[te(-3.6,4.1),te(-1.0,4.1),te(1.6,4.1),te(4.0,4.1),te(-3.6,1.0),te(1.6,1.0)])
    # beach life
    CC=['#cf4a34','#e2a836','#2b7fa8']
    for i,(x,z,c) in enumerate(((-13.0,-23.4,CC[0]),(-9.6,-25.4,CC[1]),(-6.0,-23.6,CC[2]),(-17.5,-25.6,CC[1]),(-2.4,-25.6,CC[0]),(-22,-23.8,CC[2]))): umbrella(w,x,TT(x,z),z,c,'#f3e6cc',2.4,1.6,w.u(-.16,.16)); [w.box(x+q,TT(x,z)+.22,z+.5,.62,.09,1.7,c if q>0 else '#f3e6cc',PLAIN,.03,0) for q in(-.8,.9)]
    with w.at(1.6,TT(1.6,-26)-.05,-26.0,.55): boat(w,1.45,'#2b7fa8','#f3e6cc')
    with w.at(-1.6,TT(-1.6,-30.5)-.05,-30.5,.35): boat(w,1.2,'#f3e6cc','#cf4a34')
    # green: ficus and palms
    tree(w,19.8,0,-14.9,4.8,5.6,(-1.0,.2),'#6f9438',.15,12,r=.62); tree(w,6.8,0,-20.8,3.0,2.7,(.1,0),'#6f9438',.13,8); tree(w,33.5,0,-17.5,3.2,3.6,(0,0),'#6a9034',.16,8)
    for x,z,h,R in((22.5,-32,3.2,3.4),(7.4,-31.5,2.6,2.6),(28.5,-33.5,2.8,3.0),(37,-31,3,3.6),(3.6,-38,2.0,2.2)): tree(w,x,TT(x,z),z,h,R,(0,0),w.pick(['#6d9434','#5f8a34']),.18,7,dens=.9)
    for x,z,h,l,s_ in((-16.4,-14.6,8.6,1.5,1.25),(-19.4,-15.2,6.8,-1.2,1.2),(-14.6,-16.2,5.6,1.4,1.05),(-4.2,-17.4,7.6,.9,1.15),(3.0,-17.0,6.6,-.8,1.1),(-27,-16,8,1,1.2),(13.4,-34,10.5,1.2,1.3),(18.2,-35.5,9.2,-1.0,1.25),(3.6,-33,8.2,1.0,1.2),(26,-29.5,10,.8,1.3)): palm(w,x,TT(x,z),z,h,l,s_)
    hedge(w,T,-46,-5.0,-14.5,.9,'#5f8a2e','#e2518f'); hedge(w,T,5.8,9.0,-14.6,.9,'#6a9430','#f3e6d0'); hedge(w,T,15.5,46,-14.7,1.1,'#5f8a2e','#e2518f'); hedge(w,T,-40,-6,-18.7,.6,'#547f2c'); hedge(w,T,4.6,7.6,-19.9,.9,'#547f2c','#e2518f')
    bike(w,-8.8,0,-14.0,.15,'#c9472f'); bench2(w,-9.1,-12.9,0,2.3,'#2b7f86'); bench2(w,5.5,-12.9,0,2.3,'#2b7f86')
    for x in(-12.0,-1.0,4.4,12.8): lamp2(w,x,0,-15.2,3.7,'#2f3f40')
    verge(w,T,-44,44,['#9aa04a','#b9b45a','#7f9440'],700,(.3,.62),-11.9,1.7); w.flowers([[w.u(-40,40),w.u(.2,.5),w.u(-13.5,-11.8)] for _ in range(420)],'#f3dce0',.055)
    v=World(4); boat(v,1.25,'#cf4a34','#f3e6cc','#f6ecd8'); w.movers['sail']=v; q=World(8); car(q,0,0,0,0,'#3f8f96','#f3e6cc',1.05); w.movers['car']=q; q=World(9); car(q,0,0,0,0,'#e0a836','#f3e6cc',1.05); w.movers['car2']=q; return w
