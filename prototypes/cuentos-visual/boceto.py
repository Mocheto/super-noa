# Boceto fijo de las cinco mejoras visuales: python3 boceto.py <repo super-noa> > boceto.html
import sys,re
R=sys.argv[1]; A='file://'+R+'/public/assets'
arte=re.findall(r'"([a-z]+)"',open(R+'/src/game/letras/arte.ts').read().split('= [')[1])
def d(n,px,x=None,y=None,ex=''):
    i=arte.index(n); pos='' if x is None else f'position:absolute;left:{x}px;top:{y}px;'
    return f'<i class=a style="{pos}width:{px}px;height:{px}px;background-position:{i%10/9*100}% {i//10/9*100}%;{ex}"></i>'
def panta(fondo,cont,pos='center'):
    return f'<section style="background-image:url({A}/worlds/{fondo}.webp);background-position:{pos}">{cont}</section>'
cab='<b class="c" style="left:20px">↶</b><b class="c" style="right:20px;background:#3f9c46;color:#fff">♪</b><span class=av>●●○○○</span>'
tit=lambda t:f'<h2>{t}</h2>'
def sil(t,con=None,c=''): # silabas en dos colores
    return ''.join(f'<span class="s{n%2}{" on" if con==n else ""}">{x}</span>' for n,x in enumerate(t.split('-')))
# 1 paisaje
p1=panta('cofres-aleta-fondo-v1',cab+tit('LEE Y TOCA')+'<div class="caja" style="top:400px;font-size:110px;padding:40px 46px 30px">PEZ</div>'
 +''.join(f'<div class=op style="left:{40+250*n}px;top:850px">{d(x,170)}</div>' for n,x in enumerate(['pulpo','oso','pez'])))
# 2 cuento como libro
p2=panta('world-1-hd-v1',cab+tit('LEE EL CUENTO')
 +f'<div class=libro><div class=esc style="background-image:url({A}/worlds/casa-bosque-claro-v2.webp)">{d("noa",250,70,190)}{d("oso",290,370,155,"transform:scaleX(-1);")}</div>'
 +'<p class=fr><span>NOA</span> <span>VE</span> <span class=on>UN</span> <span>OSO.</span></p><em>1</em></div><div class=bt style="top:1120px">✓ LEIDO</div>','30% center')
# 3 letra viva
pts=lambda q:f'<polyline points="{q}" fill=none stroke-linecap=round stroke-linejoin=round '
svg=('<svg viewBox="-8 -4 116 128">'+''.join(pts(q)+'stroke="#e9cfa0" stroke-width=15 />' for q in ['50,8 12,104','50,8 88,104','26,70 74,70'])
 +pts('50,8 12,104')+'stroke="#2f8f3a" stroke-width=10 />'+pts('50,8 66,48')+'stroke="#b0457c" stroke-width=10 />'
 +''.join(f'<circle cx={x} cy={y} r=7 fill="{c}" stroke="#3d1430" stroke-width=1.6 /><text x={x} y={y+3.4} text-anchor=middle font-size=7.5 fill="#3d1430">{n}</text>' for x,y,n,c in [(12,104,'✓','#c9efb0'),(56,24,2,'#ffd35c'),(26,70,3,'#fff')])+'</svg>')
p3=panta('world-1-hd-v1',cab+tit('DIBUJA LA LETRA')+f'<div class=lz>{svg}</div><div class=caja style="top:1010px;left:110px;transform:none;display:flex;align-items:center;gap:24px;padding:14px 30px;font-size:54px"><span class=s1 style="font-size:90px">A</span>→{d("abeja",190)}</div>','70% center')
# 4 camino
js=['lapiz','oreja','lupa','cartas','puzle','rana','libro','A','fantasma','bloques']
P=[(90,1000),(330,1020),(570,1000),(600,800),(360,760),(120,700),(150,500),(390,540),(620,480),(540,280)]
cam='M'+' L'.join(f'{x+75} {y+75}' for x,y in P+[(230,180)])
c=f'<svg style="position:absolute;inset:0" viewBox="0 0 800 1280"><path d="{cam}" fill=none stroke="#3d1430" stroke-width=46 stroke-linejoin=round stroke-linecap=round /><path d="{cam}" fill=none stroke="#f4dcab" stroke-width=34 stroke-linejoin=round stroke-linecap=round /></svg>'
for n,(j,(x,y)) in enumerate(zip(js,P)):
    c+=f'<div class="pz{" h" if n<3 else " sg" if n==3 else ""}" style="left:{x}px;top:{y}px">{j if j=="A" else d(j,96)}{"<u>★</u>" if n<3 else ""}</div>'
c+=f'<div class=pz style="left:190px;top:130px;width:200px;height:170px;border-radius:24px;background:#d9efff">{d("pergamino",130)}</div>'+d('noa',190,625,660)
p4=panta('world-11',f'<h2 style="top:20px">{d("flor",50)} JARDIN</h2>'+c+'<div class=bt style="top:1190px">↶ VUELVE</div>','40% center')
# 5 silabas
p5=panta('rueda-fondo-v1',cab+tit('JUNTA LA PALABRA')+f'<div style="position:absolute;left:280px;top:250px">{d("cometa",240)}</div><div class=caja style="top:530px;font-size:84px;padding:34px 30px 24px;white-space:nowrap">{sil("CO-ME-TA",1)}</div>'
 +''.join(f'<div class=op style="left:{40+250*n}px;top:850px;font-size:76px">{x}</div>' for n,(x,k) in enumerate([('ME',1),('TA',0),('CO',0)])))
T=['1. Un paisaje en cada libro','2. El cuento, un libro abierto','3. La letra te guía y cobra vida','4. El libro, un camino','5. Sílabas que se ven y se encienden']
print(f'''<meta charset=utf-8><style>@font-face{{font-family:P;src:url(file://{R}/node_modules/@fontsource/press-start-2p/files/press-start-2p-latin-400-normal.woff2)}}
body{{margin:0;padding:40px;width:2560px;background:#fff6e0;color:#3d1430;font-family:P;display:grid;grid-template-columns:repeat(3,800px);gap:50px 40px}}figure{{margin:0}}figcaption{{font-size:22px;line-height:1.5;height:60px}}
section{{position:relative;width:800px;height:1280px;background-size:cover;overflow:hidden;border-radius:24px}}section:before{{content:"";position:absolute;inset:0;background:#fff6}}
section>*{{position:absolute}}.a{{display:inline-block;background:url({A}/sprites/libros-de-letras-v1.webp) 0 0/1000% 1000%;vertical-align:middle;flex:none}}
.c{{top:16px;width:72px;height:72px;border-radius:50%;display:grid;place-items:center;font:bold 36px sans-serif;background:#fff6e0;border:4px solid;box-sizing:border-box}}.av{{top:30px;left:50%;transform:translateX(-50%);background:#fff6e0;padding:8px 18px;border-radius:99px;font:28px sans-serif}}
h2{{top:120px;left:50%;transform:translateX(-50%);margin:0;white-space:nowrap;font-size:28px;font-weight:400;padding:20px 26px;background:#fff6e0;border:4px solid;border-radius:12px;box-shadow:0 5px 0}}
.caja{{left:50%;transform:translateX(-50%);background:#fff6e0;border:5px solid;border-radius:20px;line-height:1.1}}.op{{width:220px;height:220px;box-sizing:border-box;display:grid;place-items:center;background:#fff;border:5px solid;border-radius:22px;box-shadow:0 8px 0}}
.bt{{left:50%;transform:translateX(-50%);background:#fff6e0;border:4px solid;border-radius:8px;padding:20px 26px;font-size:26px;box-shadow:0 5px 0;white-space:nowrap}}
.s0{{color:#b0457c}}.s1{{color:#1f6fb5}}.on{{background:#ffd35c;border-radius:12px;box-shadow:0 0 0 8px #ffd35c}}
.libro{{left:40px;top:240px;width:720px;height:830px;box-sizing:border-box;background:#fffaf0;border:6px solid;border-radius:14px 26px 26px 14px;box-shadow:10px 10px 0 -2px #e9cfa0,14px 14px 0 0 #3d1430}}.esc{{position:relative;margin:24px;height:500px;background-size:cover;background-position:62% center;border:4px solid;border-radius:12px;overflow:hidden}}
.fr{{display:flex;justify-content:center;gap:34px;margin:70px 0 0;font-size:46px}}.libro em{{position:absolute;right:26px;bottom:20px;font-style:normal;font-size:22px}}
.lz{{left:70px;top:230px;width:660px;height:730px;background:#fff6e0;border:5px solid;border-radius:22px;box-sizing:border-box}}.lz svg{{width:100%;height:100%}}
.pz{{width:150px;height:150px;box-sizing:border-box;border-radius:50%;background:#fff6e0;border:5px solid;box-shadow:0 7px 0;display:grid;place-items:center;font-size:64px}}.h{{background:#c9efb0}}.sg{{background:#ffd35c;outline:8px solid #fff}}.pz u{{position:absolute;right:-8px;top:-16px;font:54px sans-serif;color:#ffc21a;text-decoration:none;-webkit-text-stroke:3px #3d1430}}
</style>'''+''.join(f'<figure><figcaption>{t}</figcaption>{p}</figure>' for t,p in zip(T,[p1,p2,p3,p4,p5])))
