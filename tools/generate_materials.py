from PIL import Image, ImageDraw, ImageFilter
import random, numpy as np, base64, io
from pathlib import Path
rng=np.random.default_rng(8317); r=random.Random(8317); N=256
def noise(k):
 a=rng.normal(128,32,(k,k)).clip(0,255).astype('uint8')
 return np.asarray(Image.fromarray(a).resize((N,N),Image.Resampling.BICUBIC),float)-128
def base(level,grain=12):
 a=np.clip(level+noise(5)*.8+noise(19)*.45+rng.normal(0,grain,(N,N)),35,245).astype('uint8')
 return Image.fromarray(a).convert('RGB')
def crack(d,x,y,steps=14,ink=(60,55,48)):
 for _ in range(steps):
  nx=x+r.randint(-9,10); ny=y+r.randint(2,10); d.line((x,y,nx,ny),fill=ink,width=r.choice([1,1,2])); x,y=nx,ny
def speck(d,count,colors):
 for _ in range(count):
  x,y=r.randrange(N),r.randrange(N); s=r.choice([1,1,2,3]);d.ellipse((x,y,x+s,y+s),fill=r.choice(colors))
tiles=[]
# Asphalt: aggregate, asphalt repairs, tar snakes
im=base(122,15);d=ImageDraw.Draw(im)
for _ in range(9):
 x,y=r.randrange(N),r.randrange(N); w,h=r.randint(15,54),r.randint(8,36); d.polygon([(x,y),(x+w,y-3),(x+w+3,y+h),(x-3,y+h+2)],fill=(88,85,80)); 
speck(d,3900,[(74,73,68),(142,139,130),(116,115,108),(172,168,151)])
for _ in range(11):crack(d,r.randrange(N),r.randrange(N),r.randint(4,12),(57,55,52))
tiles.append(im)
# Plaster: damp blotches, cracks, chipped paint and drips
im=base(177,6); stain=Image.new('RGBA',(N,N));d=ImageDraw.Draw(stain)
for _ in range(24):
 x,y=r.randrange(N),r.randrange(N); w,h=r.randint(10,50),r.randint(8,49);d.ellipse((x-w,y-h,x+w,y+h),fill=(80,65,44,r.randint(22,63)))
im=Image.alpha_composite(im.convert('RGBA'),stain.filter(ImageFilter.GaussianBlur(8))).convert('RGB');d=ImageDraw.Draw(im)
for _ in range(13):crack(d,r.randrange(N),r.randrange(N),r.randint(4,17),(91,84,72))
for _ in range(55):
 x,y=r.randrange(N),r.randrange(N);d.line((x,y,x+r.randint(-1,1),y+r.randint(4,26)),fill=(124,115,96),width=1)
speck(d,700,[(143,135,119),(198,189,172),(106,99,83)])
tiles.append(im)
# concrete & pavers
im=base(158,9);d=ImageDraw.Draw(im)
for y in range(0,N,64):
 d.line((0,y,N,y),fill=(75,74,68),width=2)
 for x in range(-64+(32 if y%128 else 0),N,64):d.line((x,y,x,y+64),fill=(89,85,77),width=2)
speck(d,1100,[(118,114,104),(181,175,160),(89,86,79)])
for _ in range(4):crack(d,r.randrange(N),r.randrange(N),7,(82,80,73))
tiles.append(im)
im=base(135,17);d=ImageDraw.Draw(im)
for _ in range(3900):
 x,y=r.randrange(N),r.randrange(N);d.line((x,y,x+r.randint(-2,3),y-r.randint(1,6)),fill=r.choice([(92,105,63),(136,141,81),(175,166,100),(75,86,57)]))
tiles.append(im)
# Corrugated shutter, rust on joins and bottom
im=base(145,7);d=ImageDraw.Draw(im)
for y in range(0,N,16):
 d.line((0,y,N,y),fill=(63,61,57),width=2);d.line((0,y+3,N,y+3),fill=(199,198,185),width=2)
for _ in range(260):
 x,y=r.randrange(N),r.randrange(N);d.line((x,y,x+r.randint(1,8),y+r.randint(0,3)),fill=r.choice([(113,79,51),(154,99,57),(91,67,51)]))
tiles.append(im)
# brick: irregular brick faces, recessed mortar 
im=base(112,8);d=ImageDraw.Draw(im)
for j,y in enumerate(range(-4,N,32)):
 for x in range(-48+(j%2)*32,N,64):
  h=r.randint(131,184);d.rectangle((x+2,y+2,x+61,y+28),fill=(h,max(0,h-21),max(0,h-36)));d.line((x+2,y+2,x+61,y+2),fill=(h+20,h,h-14),width=2);d.line((x+2,y+28,x+61,y+28),fill=(92,73,61),width=2)
speck(d,2200,[(127,107,88),(167,141,118),(97,83,73),(192,166,136)])
tiles.append(im)
im=base(140,3);d=ImageDraw.Draw(im)
for k in range(-256,256,90):d.polygon([(k,256),(k+18,256),(k+150,0),(k+137,0)],fill=(173,183,188))
tiles.append(im.filter(ImageFilter.GaussianBlur(2)))
im=base(163,10);d=ImageDraw.Draw(im);speck(d,1900,[(113,107,94),(192,183,161),(138,130,119)]);tiles.append(im)
atlas=Image.new('RGB',(1024,512))
for i,t in enumerate(tiles):atlas.paste(t,((i%4)*N,(i//4)*N))
b=io.BytesIO();atlas.save(b,'JPEG',quality=88,optimize=True);open(Path(__file__).resolve().parents[1]/'assets'/'materials.js','w').write('// Deterministic 1024x512 original procedural material atlas. No external assets.\nconst materialAtlasURL="data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()+'";\n')
print(atlas.size,len(b.getvalue()))
