from PIL import Image,ImageDraw,ImageFilter
# Dibujos del juego para plantilla.html: deja art.json, que sustituye a /*ART*/.
import json,base64,io,sys
P='/home/user/super-noa/public/assets/'
out={}
def put(k,i,q=80,ll=False):
    b=io.BytesIO(); i.save(b,'WEBP',quality=q,lossless=ll,method=6); out[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(); print(k,i.size,len(out[k])//1024)
m=Image.open(P+'worlds/noa-adventure-map-v2.webp').convert('RGB'); put('mapa',m,72)
k=m.width/1100
def isla(box,key):
    i=m.crop([int(v*k) for v in box]).convert('RGBA'); w,h=i.size
    i=i.resize((int(w*1.5),int(h*1.5)),Image.LANCZOS); put(key,i.convert('RGB'),82)
isla((455,172,675,345),'volcan'); isla((205,225,445,345),'flores'); isla((20,178,215,335),'hielo')
c=Image.open(P+'sprites/taller-calderos-v1.webp').convert('RGBA'); w=c.width//4
for n,f in enumerate(['raton','abeja','pinguina','dragona']):
    put('c_'+f,c.crop((n*w,0,(n+1)*w,c.height//2)),ll=True)
    s=Image.open(P+f'sprites/taller-{f}-v1.webp').convert('RGBA'); ww=s.width//6
    put('f_'+f,s.crop((4*ww,0,5*ww,s.height)),ll=True)
s=Image.open(P+'sprites/noa-sprite-sheet.webp').convert('RGBA'); ww=s.width//4; put('noa',s.crop((0,0,ww,int(ww*342/295))).resize((148,172)),ll=True)
t=Image.open(P+'sprites/mapa-taller-v1.webp').convert('RGBA'); t.thumbnail((260,260)); put('torre',t,ll=True)
json.dump(out,open('art.json','w'))
