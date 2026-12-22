from parts import *
def scene():
    w=World(7)
    def T(x,z):   # flat by the pitch, a hill to the right, a cliff to the sea on the left
        x=np.asarray(x,float); z=np.asarray(z,float); d=-z-12.5; r=ss(-6,17,x)*ss(0,44,d)*8.6+ss(4,24,x)*ss(1,12,d)*1.0; l=ss(-5,-15,x-(d-6)*.18)*ss(9,15,d)*9+ss(26,40,d)*ss(4,-10,x)*9; return -.04+r-l+.35*noise(np.c_[x*.16,z*0,z*.16])*ss(1,9,d)
    TT=lambda x,z:float(np.ravel(T([x],[z]))[0])
    path=[(-1.5,-12.0),(-1.0,-17),(1.2,-23),(5.4,-28.5),(11,-33),(15.5,-39),(16,-46)]
    def col(P,n):
        g=lin('#a9bb45'); d=lin('#d3bd70'); c=lin('#d9c69a'); a=ss(-.12,.25,fbm(P,.22))[:,None]; C=g*(1-a)+d*a; s=ss(.90,.70,n[:,1])[:,None]; C=C*(1-s)+c*s; return C*(1+.3*fbm(P+9,.9)[:,None])
    terrain(w,T,col,-46,56,-12.4,-74,84,54); ribbon(w,path,3.7,'#e0d0ab',COBBLE,T)
    # sea, and Boukornine's two horns over the gulf
    w.poly([[-190,-3.2,-20],[60,-3.2,-20],[260,-3.2,-230],[-330,-3.2,-230]],'#1f8fb0',SEA,A([[20,0]]*4)); g=lambda x,c,a,h:h*np.exp(-((x-c)/a)**2); mountain(w,lambda x:g(x,-72,17,25)+g(x,-42,13,20)+g(x,-58,30,11)+g(x,-112,38,8)+g(x,-10,30,5),-196,-190,40,'#7d8fc6',.40); mountain(w,lambda x:3+g(x,-120,40,8)+2*np.sin(x*.05),-182,-210,-40,'#7f9fb0',.34)
    def H(x,z,ry,W,D,Hh,**k):
        with w.at(x,TT(x,z)-.15,z,ry): house(w,W,D,Hh,**k)
    # hero: the great house at the foot of the street, turned towards the light
    with w.at(9.0,TT(9,-21)-.1,-21.5,-.42):
        W,D,h=8.6,7,6.4
        def ex(p,d): d=smin(d,rbox(p,[-5.2,1.6,-.4],[3.2,4.2,5.4],.16),.10); return smin(d,rbox(p,[2.3,7.0,-1.2],[3.6,3.0,3.8],.16),.08)
        house(w,W,D,h,ops=[('f',.2,.35,2.35,3.75,'big'),('f',-2.9,3.2,1.35,1.65,'mash'),('f',3.05,3.2,1.35,1.65,'mash'),('f',3.0,.95,1.05,1.3,'grille'),('f',-2.75,.95,1.0,1.25,'grille'),('l',1.6,3.5,.95,1.25,'grille'),('l',-1.4,3.5,.95,1.25,'grille')],extra=ex,dome=(-1.9,-1.0,1.65),tris=6500,h=.09)
        for i in range(13):  # black and white stones round the arch
            a=(i+.5)/13*pi; r=1.175; R=r+.52; b=pi/13*.49; q=lambda t,s:[.2+math.cos(t)*s,.35+3.75-r+math.sin(t)*s,3.64]; w.poly([q(a-b,r+.05),q(a-b,R),q(a+b,R),q(a+b,r+.05)],'#2a2a33' if i%2 else '#e6cf9c',PLAIN,None,0,[0,0,1])
        for i in range(5):
            for s in(-1,1): w.box(.2+s*1.46,.35+i*.51,3.60,.5,.49,.16,'#2a2a33' if i%2 else '#e6cf9c',PLAIN,.02,0)
        for x0 in(-3.9,1.9):
            for i in range(9):
                for j in range(2): w.box(x0+i*.26,.22+j*.26,3.655-.02*j,.245,.245,.07,['#2f86d2','#fffaf0','#f0b437','#2f86d2'][(i*3+j*2)%4],PLAIN,.01,0)
        w.light(.2,3.3,4.6,4.2,power=130); bougain(w,[[-4.4+w.u(-.7,.7),3.9-i*.17+w.u(-.1,.1),3.0+w.u(0,.25),w.u(.26,.44)] for i in range(17)])
    # houses climbing the street
    m=lambda u,y:('f',u,y,1.0,1.3,'mash'); gr=lambda f,u,y:(f,u,y,.85,1.1,'grille'); dr=lambda f,u:(f,u,.1,1.15,2.25,'door')
    H(-6.2,-21.2,.80,6.0,5.4,5.2,ops=[dr('f',.9),gr('f',-1.5,1.1),m(-1.4,3.2),gr('f',1.4,3.3),gr('r',.6,3.2),gr('r',-1.4,1.2)],dome=(-.9,-.5,1.35)); H(-3.4,-29.5,.85,5.4,5,4.8,ops=[gr('f',-1.2,2.9),gr('f',1.2,2.9),dr('f',0),gr('r',0,2.9)])
    H(15.8,-24.5,-.55,5.6,5.4,5.6,ops=[m(-1.2,3.3),gr('f',1.3,3.4),dr('f',.9),gr('l',0,3.4),gr('l',1.5,1.2)]); H(2.8,-35.5,.82,5.6,5,5.4,ops=[m(-1.2,3.2),gr('f',1.2,3.2),dr('f',.2),gr('r',0,3.1)],dome=(.8,-.4,1.3)); H(10.8,-27.6,-.75,5.4,4.8,5.0,ops=[gr('f',-1.2,3.0),gr('f',1.2,3.0),gr('l',0,3.0)])
    H(20.4,-31,-.4,6.2,5.2,5.4,ops=[m(-1.4,3.1),m(1.4,3.1),dr('f',0),gr('l',0,3.1)],dome=(1.2,-.6,1.4)); H(9.4,-39.5,.35,5.6,5,5.2,ops=[gr('f',-1.2,3.0),gr('f',1.3,3.0),dr('f',0),gr('r',0,3)]); H(22.0,-39.5,-.5,5.8,5,5.6,ops=[gr('f',-1.3,3.2),m(1.3,3.1),gr('l',0,3.2)]); H(28.5,-27,-.3,6.4,5.4,5.0,ops=[dr('f',0),gr('f',-2,1.1),gr('f',2,1.1),gr('f',-1.6,3.1),gr('f',1.6,3.1)]); H(29,-38,-.3,6,5,5.6,ops=[gr('f',-1.4,3),gr('f',1.4,3)],dome=(0,-.4,1.35)); H(4.8,-46,.3,5.2,4.6,4.8,ops=[gr('f',-1,2.8),gr('f',1.1,2.8)]); H(27,-48,-.3,6,5,5.4,ops=[gr('f',-1.4,3),gr('f',1.4,3)]); H(36,-32,-.25,7,5.4,6.2,ops=[m(-1.6,3.4),m(1.6,3.4),dr('f',0)])
    # the cafe and the mosque crown the hill
    with w.at(15.6,TT(15.6,-49.5)-.3,-50.5,-.12):
        def st(p,d):
            for i in range(9): d=smin(d,rbox(p,[0,.18+i*.13-.5,3.9+(8-i)*.38],[4.6,.36+i*.26+1,.42],.03),.02)
            return d
        house(w,8.4,5.6,6.4,ops=[('f',0,2.5,1.5,2.8,'door'),('f',-2.7,3.0,1.0,1.5,'mash'),('f',2.7,3.0,1.0,1.5,'mash')],extra=st,tris=4200,h=.10)
        for s in(-1,1):
            for i in range(7): w.lathe([[.17,0],[.18,.05],[.18,.32],[.17,.36]],s*1.35,2.4+i*.36,3.25,['#c23a34','#fbf6ea','#3a8a5a'][i%3],PLAIN,10,0)
        w.light(0,4.2,4.6,5.5,power=170)
    with w.at(21.6,TT(21.6,-50)-.8,-51,.25,.84):
        f=lambda p:smin(smin(cut(rbox(p,[0,5.5,0],[2.9,12,2.9],.14),arch(np.c_[p[:,0],p[:,1],p[:,2]-1.45],0,7.6,1.1,2.3,-.3,.5),.05),rbox(p,[0,11.6,0],[3.5,.42,3.5],.1),.05),smin(cyl(p,[0,11.8,0],.95,2.0,.08),ell(p,[0,13.9,0],[.92,1.0,.92]),.05),.05)+.03*fbm(p,.7); V,F,N=sculpt(f,[-2.2,-.8,-2.2],[2.2,15.4,2.2],.10,3000); w.add(V,F,N,np.where((V[:,1]>13.75)[:,None],lin('#3f9a66'),lin('#fbf5e8'))); w.lathe([[.04,0],[.12,.2],[.05,.38],[.09,.5],[.015,1.1]],0,14.8,0,'#d8a83e',PLAIN,8)
        with w.at(0,7.6,1.45): archface(w,1.1,2.3,-.25,BLUE,LATTICE)
    # left: a terrace over the water with a pergola of bougainvillea and blue umbrellas
    with w.at(-14.9,TT(-9,-17.5),-19.4,.22):
        f=lambda p:cut(rbox(p,[0,-2.2,0],[9.5,5.4,5.2],.14),rbox(p,[0,.95,0],[8.9,1.1,4.6],.08),.05)+.04*fbm(p,.6); V,F,N=sculpt(f,[-5.4,-5,-3.2],[5.4,1.2,3.2],.10,2600); w.add(V,F,N,'#fbf5e8')
        umbrella(w,-2.7,.35,-.6,BLUE,'#3d8fd6',2.3,1.5); umbrella(w,.6,.35,.1,BLUE,'#3d8fd6',2.3,1.5); table(w,-2.3,.40,-.4); table(w,.9,.40,.3); w.light(-1,2.2,1,4,power=80)
        for x in(2.6,4.3): w.lathe([[.2,0],[.17,.1],[.15,2.4],[.2,2.5]],x,.4,2.1,'#fbf5e8',PLAIN,12); w.lathe([[.2,0],[.17,.1],[.15,2.4],[.2,2.5]],x,.4,-1.8,'#fbf5e8',PLAIN,12)
        for z in(2.1,-1.8): w.box(3.45,2.9,z,2.7,.14,.14,BLUE)
        for i in range(6): w.box(2.4+i*.42,3.04,.15,.09,.09,4.7,BLUE)
        bougain(w,[[2.3+w.u(0,2.4),3.2+w.u(-.1,.35),w.u(-1.9,2.2),w.u(.28,.46)] for _ in range(20)],'#e0488f')
    # frame: a big leaning pine on the left, orange tree right
    pine(w,-15.6,TT(-15.6,-13.6),-13.6,1.12,(2.0,-.4)); round_tree(w,20.6,TT(20.6,-14.6),-14.8,1.25,'#6c9d2c','#f39a2a'); cypress(w,-.4,TT(-.4,-25),-25,6.2); cypress(w,18.2,TT(18.2,-28.5),-28.4,6.6); cypress(w,25.4,TT(25.4,-34),-34,7.0); round_tree(w,-14.5,TT(-14.5,-24)+.2,-23.2,.8,'#6c9d2c')
    lamp(w,-3.9,TT(-3.9,-14.4),-14.4,3.4,'#1d5a94'); lamp(w,3.9,TT(3.9,-19),-18.8,3.4,'#1d5a94'); lamp(w,14.9,TT(14.9,-17),-17,3.4,'#1d5a94')
    for x,z,s in[(-6.5,-13.4,1.0),(4.6,-13.6,1.1),(12.4,-14.6,1.0),(-10.8,-13.8,.9),(26,-15,1.2),(-20.5,-14.5,1.1)]: bush(w,x,TT(x,z),z,s,w.pick(['#6a9634','#7fa53c']),w.pick(['#e2518f','#f6eedd','#e2518f']))
    for x,z in((4.8,-17.6),(7.4,-16.8),(-3.4,-17.2)): pot(w,x,TT(x,z),z,1.25,'#1f6fbe')
    rocks(w,-19,TT(-19,-20),-19.5,1.4,'#d8c49a',4); rocks(w,-8.5,TT(-8.5,-24)-.3,-24.5,1.2,'#d8c49a',3)
    verge(w,T,-34,40,['#8fae34','#a9bd3e','#6f9a2c'],skip=lambda x,z:abs(x+1.4)<1.9 or abs(x+14.9)<5 and z<-15.6); kerb(w,['#fffaf0','#fffaf0','#2f86d2']); bench(w,-9.6,-10.75); bench(w,3.6,-10.75,0,1.9)
    bougain(w,[[-8.6+w.u(-.3,.3)+i*.05,1.2+i*.22,-18.35+w.u(-.2,.2)-i*.01,w.u(.26,.44)] for i in range(15)])
    v=World(3); boat(v,1.0,'#fffaf0','#1f6fbe','#fff6e2'); w.movers['sail']=v; return w
