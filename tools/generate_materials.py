"""Reproducible high-resolution procedural color and surface atlases. Offline authoring only."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, random, io, base64
from pathlib import Path
N=512; RNG=np.random.default_rng(72193); R=random.Random(72193)
def field(k):
    # periodic interpolated noise: consistent borders at every spatial frequency
    g=RNG.random((k,k)); t=np.arange(N)*k/N; i=t.astype(int); f=t-i; f=f*f*(3-2*f)
    a=g[i[:,None],i[None,:]]; b=g[i[:,None],(i[None,:]+1)%k]; c=g[(i[:,None]+1)%k,i[None,:]]; d=g[(i[:,None]+1)%k,(i[None,:]+1)%k]
    return ((a*(1-f)+b*f)*(1-f[:,None])+(c*(1-f)+d*f)*f[:,None])-.5
def rgb(base,variation,rough):
    f=field(5)*.8+field(17)*.55+field(49)*.30+field(117)*.13
    h=f+RNG.normal(0,.085,(N,N))
    a=np.clip(np.array(base)[None,None,:]+h[:,:,None]*variation,0,255).astype('uint8')
    return Image.fromarray(a),rough
def specks(im,count,palette,radii=(1,2,3)):
    d=ImageDraw.Draw(im)
    for _ in range(count):
        x,y=R.randrange(N),R.randrange(N); s=R.choice(radii);d.ellipse((x,y,x+s,y+s),fill=R.choice(palette))
def cracks(im,count,ink):
    d=ImageDraw.Draw(im)
    for _ in range(count):
        x,y=R.randrange(N),R.randrange(N)
        for _ in range(R.randint(6,25)):
            nx,ny=x+R.randint(-14,14),y+R.randint(3,12);d.line((x,y,nx,ny),fill=ink,width=R.choice([1,1,2]));x,y=nx,ny
def stain(im,n,color):
    overlay=Image.new('RGBA',(N,N));d=ImageDraw.Draw(overlay)
    for _ in range(n):
        x,y=R.randrange(N),R.randrange(N);w,h=R.randint(10,100),R.randint(12,105)
        d.ellipse((x-w,y-h,x+w,y+h),fill=(*color,R.randint(15,75)))
    return Image.alpha_composite(im.convert('RGBA'),overlay.filter(ImageFilter.GaussianBlur(17))).convert('RGB')
tiles=[]
# 0 Road – bitumen, mineral aggregate, repairs, oil drips, narrow tar cracks.
im,r=rgb((140,137,131),95,.88); d=ImageDraw.Draw(im)
for _ in range(13):
    x,y=R.randrange(N),R.randrange(N); w,h=R.randint(22,100),R.randint(12,70)
    d.polygon([(x,y),(x+w,y-6),(x+w+8,y+h),(x-5,y+h+3)],fill=(103,103,101))
specks(im,23000,[(89,88,85),(165,163,155),(118,116,112),(190,185,174)],(1,1,2,3))
im=stain(im,18,(69,64,58));cracks(im,13,(67,65,63))
# irregular potholes, broken bitumen rims and faint parallel rubber deposits
d=ImageDraw.Draw(im)
for _ in range(9):
    x,y=R.randrange(25,N-25),R.randrange(25,N-25);w,h=R.randint(9,25),R.randint(5,15)
    pts=[(x+int(np.cos(i*np.pi/5)*w*R.uniform(.7,1.2)),y+int(np.sin(i*np.pi/5)*h*R.uniform(.75,1.2))) for i in range(10)]
    d.polygon(pts,fill=(91,88,83),outline=(147,141,131),width=2)
    d.ellipse((x-w//2,y-h//2,x+w//2,y+h//2),fill=(68,67,64))
    for _ in range(24):
        px,py=x+R.randint(-w,w),y+R.randint(-h,h);d.point((px,py),fill=R.choice([(116,111,104),(92,90,87),(154,148,137)]))
rubber=Image.new('RGBA',(N,N));rd=ImageDraw.Draw(rubber)
for _ in range(4):
    x,y=R.randrange(N),R.randrange(N)
    for off in (0,28):rd.line((x+off,y,x+off+R.randint(-9,9),y+R.randint(50,160)),fill=(43,43,41,48),width=R.randint(5,10))
im=Image.alpha_composite(im.convert('RGBA'),rubber.filter(ImageFilter.GaussianBlur(3.0))).convert('RGB')
tiles.append((im,r,.9))
# 1 Plaster – chalk, patches, dampness, hairline cracks and exposed mortar.
im,r=rgb((183,181,174),65,.94);im=stain(im,30,(87,77,61));d=ImageDraw.Draw(im)
for _ in range(85):
    x,y=R.randrange(N),R.randrange(N);d.line((x,y,x+R.randint(-2,2),y+R.randint(7,58)),fill=(135,127,113),width=1)
specks(im,3200,[(145,139,127),(203,198,187),(114,108,97)],(1,2,3));cracks(im,12,(103,96,86));tiles.append((im,r,.57))
# 2 Concrete paving – stone joints and grain.
im,r=rgb((169,167,159),65,.87);d=ImageDraw.Draw(im)
for y in range(0,N,128):
    d.line((0,y,N,y),fill=(82,81,76),width=3)
    for x in range(-128+(64 if y%256 else 0),N,128):
        d.line((x,y,x,y+128),fill=(94,91,81),width=3);d.line((x+3,y,x+3,y+128),fill=(184,181,170),width=1)
specks(im,7100,[(122,118,110),(187,181,172),(100,97,90)]);cracks(im,5,(84,82,77));tiles.append((im,r,.62))
# 3 Grass – dry soil, blades, shade flecks, original colors tuned to existing green mesh.
im,r=rgb((141,149,119),88,.96);d=ImageDraw.Draw(im)
for _ in range(26000):
    x,y=R.randrange(N),R.randrange(N);d.line((x,y,x+R.randint(-3,5),y-R.randint(2,10)),fill=R.choice([(92,108,73),(148,161,105),(175,169,116),(75,92,57),(123,139,81)]))
tiles.append((im,r,.55))
# 4 Metal – rolled shutter ridges, scratches and corrosion.
im,r=rgb((159,159,151),55,.49);d=ImageDraw.Draw(im)
for y in range(0,N,32):
    d.line((0,y,N,y),fill=(77,76,72),width=3);d.line((0,y+4,N,y+4),fill=(210,207,195),width=3)
im=stain(im,14,(121,80,45));d=ImageDraw.Draw(im)
for _ in range(850):
    x,y=R.randrange(N),R.randrange(N);d.line((x,y,x+R.randint(2,17),y+R.randint(-1,2)),fill=R.choice([(117,85,61),(172,126,80),(115,103,92)]))
tiles.append((im,r,.53))
# 5 Brick – rough faces, chipped mortar and individual variation.
im,r=rgb((120,116,105),52,.95);d=ImageDraw.Draw(im)
for j,y in enumerate(range(-4,N,64)):
    for x in range(-128+(j%2)*64,N,128):
        h=R.randint(135,186);d.rectangle((x+3,y+3,x+124,y+58),fill=(h,h-28,h-46));d.line((x+3,y+3,x+124,y+3),fill=(h+23,h-3,h-18),width=2);d.line((x+3,y+58,x+124,y+58),fill=(89,72,62),width=3)
specks(im,10000,[(137,111,92),(173,147,124),(100,84,72),(193,165,141)]);tiles.append((im,r,.61))
# 6 Window – neutral reflections/smudges, no painted-on buildings.
im,r=rgb((161,173,181),40,.18);im=stain(im,15,(121,130,137));tiles.append((im,r,.10))
# 7 General rough surfaces, roof, dirt and cloth.
im,r=rgb((166,161,150),79,.78);specks(im,10000,[(116,109,97),(192,186,173),(137,129,117)]);tiles.append((im,r,.47))
albedo=Image.new('RGB',(N*4,N*2)); normal=Image.new('RGB',albedo.size)
for i,(im,rough,strength) in enumerate(tiles):
    a=np.asarray(im.convert('L'),dtype=np.float32)/255
    h=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(.85)),dtype=np.float32)/255
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*strength*3.0;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*strength*3.0
    nr=np.clip(.5-gx,.02,.98);ng=np.clip(.5-gy,.02,.98);ro=np.clip(rough+(a-.5)*.23,.06,.98)
    nm=Image.fromarray((np.stack([nr,ng,ro],axis=2)*255).astype('uint8'))
    # Duplicate edge texels into 8px guard bands, avoiding seam bleed in mip maps.
    def guard(p):
        ar=np.array(p);ar[:8]=ar[8:9];ar[-8:]=ar[-9:-8];ar[:,:8]=ar[:,8:9];ar[:,-8:]=ar[:,-9:-8];return Image.fromarray(ar)
    pos=(i%4*N,i//4*N);albedo.paste(guard(im),pos);normal.paste(guard(nm),pos)
def uri(a,q):
    b=io.BytesIO();a.save(b,'JPEG',quality=q,optimize=True,subsampling=0);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
out=Path(__file__).resolve().parents[1]/'assets'/'materials.js'
out.write_text('// Original deterministic albedo and packed normal/roughness atlas, 2048x1024 each.\nconst materialAtlasURL='+repr(uri(albedo,89))+';\nconst surfaceAtlasURL='+repr(uri(normal,87))+';\n')
print(out.stat().st_size,albedo.size)
