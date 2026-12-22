import textwrap
s=open('../kid/build.py').read()
cut=lambda a,b: s[s.index(a):s.index(b)]
helpers=cut('"""Builds','# ---------- skeleton').replace("Builds kid.glb: an original kid footballer, sculpted","Builds the park squad: four original kids, sculpted").replace("kid-lite.glb","*-lite.glb")
rigfn=cut("BI={b[0]","def w_arm")
adders=cut("P={}\n","# ---------- decals"); decals=cut("# ---------- decals","# ---------- head\n")
lock=cut("def lock(","# back + sides"); hand=None
pose=cut("I3=np.eye(3)","def idle(")
glb=s[s.index("bin_=bytearray()"):]
glb=glb.replace("open('kid-lite.glb' if LITE else 'kid.glb','wb')","open(fname,'wb')").replace("kid footballer build.py","park squad build.py").replace("; print(m,len(V),len(F))","").replace("print('tris',tot","print(fname,'tris',tot").replace("for i,(n,q,p) in enumerate(B):","nodes[0]['scale']=[size]*3\nfor i,(n,q,p) in enumerate(B):",1)
lin="lin=lambda h:[((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(0,2,4)]\n"
body=open('body.py').read(); a,b,c=body.split('#@@')
out=(helpers+a+rigfn+adders+decals+b.replace('#LOCK',lock)+pose+c.split('#GLB')[0]+lin+"def export(COL,fname,size):\n"+textwrap.indent(glb.rstrip(),'    ')+"\n"+c.split('#GLB')[1])
out=out.replace("LITE='lite' in sys.argv","GAME='game' in sys.argv   # game: light meshes in players/, clips only in the first file\nLITE=GAME or 'lite' in sys.argv")
out=out.replace('for nme,(fn,T) in CL.items():','for nme,(fn,T) in (CL.items() if not GAME or fname.endswith("striker.glb") else []):').replace('g=dict(asset','g=dict(**(dict(animations=anims) if anims else {}),asset').replace(',animations=anims,accessors',',accessors')
out=out.replace('int(round(T*30))+1','int(round(T*(48 if nme in GAIT else 30)))+1')

open('build.py','w').write(out)
