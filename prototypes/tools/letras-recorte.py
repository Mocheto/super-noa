"""Recorta las seis láminas de los libros de letras (fondo magenta, 5 x 3) en `libros-de-letras-v1.webp`, con Noa de su hoja.

Desde la raíz: python3 prototypes/tools/letras-recorte.py <carpeta con bosque.png, mar.png, jardin.png, cielo.png, dinos.png y juegos.png>
Imprime el orden de las celdas, que va en `src/game/letras/arte.ts`. Necesita numpy, scipy, pillow y cwebp.
"""
from PIL import Image
import numpy as np, subprocess, sys
from scipy import ndimage as nd
L=[('bosque','abeja erizo iguana oso uva seta lobo arbol ardilla hoja zorro hormiga caracol gafas campana'),
('mar','mar pez pulpo lancha sirena tiburon tortuga barco ballena bandera isla loro llave joya caja'),
('jardin','naranja tomate rana rosa flor fresa girasol gato perro pato jarra lupa nariz patata melon'),
('cielo','cometa cohete dragon dado globo gota luna nube lluvia sol corazon bombilla helicoptero pelota peluche'),
('dinos','dino volcan vaca huevo hueso pollito chocolate cebra hipopotamo jirafa leon raton oveja caballo gallo'),
('juegos','zapato oreja princesa rey bruja camion mapa lapiz cartas puzle libro fantasma pergamino bloques manzana')]
C=160; out=Image.new('RGBA',(C*10,C*10)); names=[]
def pon(im,n):
    a=np.array(im)[...,3]>40; ys,xs=np.where(a); im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    s=(C-8)/max(im.size); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    k=len(names); out.paste(im,(k%10*C+(C-im.width)//2,k//10*C+(C-im.height)//2)); names.append(n)
for t,ws in L:
    a=np.array(Image.open(f'{sys.argv[1]}/{t}.png').convert('RGB')).astype(float)
    key=np.minimum(a[...,0],a[...,2])-a[...,1]
    al=np.clip((175-key)/95,0,1)
    fondo=al<.05; borde=nd.binary_dilation(fondo,iterations=4)
    ex=np.where(borde,np.maximum(0,key-12),0)
    a[...,0]-=ex; a[...,2]-=ex
    im=np.dstack([np.clip(a,0,255),al*255]).astype('uint8')
    lab,n=nd.label(nd.binary_dilation(al>.3,iterations=3)); W,H=a.shape[1]/5,a.shape[0]/3
    cell={}
    for i,(s) in enumerate(nd.find_objects(lab),1):
        if (al[s]>.3).sum()<15: continue
        cy,cx=(s[0].start+s[0].stop)/2,(s[1].start+s[1].stop)/2; cell.setdefault((int(cy//H),int(cx//W)),[]).append(i)
    assert len(cell)==15,(t,sorted(cell))
    for j,w in enumerate(ws.split()):
        m=np.isin(lab,cell[divmod(j,5)]); q=im.copy(); q[~m]=0; pon(Image.fromarray(q),w)
n=Image.open('public/assets/sprites/noa-sprite-sheet.webp').convert('RGBA').crop((585,8,860,350)); q=np.array(n); lab,_=nd.label(q[...,3]>40); g=np.bincount(lab.ravel()); g[0]=0; q[nd.binary_dilation(lab!=g.argmax(),iterations=1)&(lab!=g.argmax())]=0; pon(Image.fromarray(q),'noa')
out.save('/tmp/libros-de-letras-v1.png'); print(len(names),' '.join(names))
subprocess.run(['cwebp','-quiet','-q','90','-alpha_q','100','-m','6','/tmp/libros-de-letras-v1.png','-o','public/assets/sprites/libros-de-letras-v1.webp'],check=True)
