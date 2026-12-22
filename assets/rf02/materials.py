from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy.ndimage import gaussian_filter
from pathlib import Path

OUT = Path(__file__).parent
rng = np.random.default_rng(1974)

def clip(a):
    return np.clip(a,0,255).astype(np.uint8)

def silver(v):
    return np.stack([
        v*1.012,
        v*1.007,
        v*.988
    ],axis=-1)

def save(name,rgb,alpha=None):
    if alpha is not None:
        rgb=np.dstack((rgb,alpha))
    im=Image.fromarray(clip(rgb))
    im.save(OUT/name)
    print("Created",name)

# --------------------------------
# Brushed aluminium
# --------------------------------

w,h=2400,600
y,x=np.mgrid[0:h,0:w]

base=np.full((h,w),187.0)

base+=29*np.exp(-((x-w*.25)/(w*.25))**2)
base+=13*np.exp(-((x-w*.78)/(w*.18))**2)
base-=17*(y/h)
base-=9*(x/w)

for length,strength in [
    (3,5),
    (12,8),
    (42,12),
    (110,17)
]:
    grain=gaussian_filter(
        rng.normal(size=(h,w)),
        sigma=(.28,length)
    )
    base+=grain*strength

base+=rng.normal(0,2.1,(h,1))
base+=rng.normal(0,1.3,(h,w))

base+=gaussian_filter(
    rng.normal(size=(h,w)),35
)*90

for j in range(160):
    sy=int(rng.integers(0,h))
    sx=int(rng.integers(0,w-100))
    size=int(rng.integers(15,260))
    end=min(w,sx+size)
    base[sy,sx:end]+=(
        np.hanning(end-sx)*rng.uniform(-13,10)
    )

base[:3]+=23
base[3:5]+=7
base[-3:]-=25
base[:,:3]+=12
base[:,-3:]-=16

save("aluminium.png",silver(base))

# --------------------------------
# Machined controls
# --------------------------------

def machined(name,pressed=False):

    n=512
    y,x=np.mgrid[0:n,0:n]

    x=(x-n/2)/(n/2)
    y=(y-n/2)/(n/2)

    r=np.sqrt(x*x+y*y)
    a=np.arctan2(y,x)

    # Radial machining reflections
    v=157+35*np.cos(2*a+.95)
    v+=19*np.cos(4*a+1.4)
    v+=9*np.cos(6*a-.25)

    v+=14*np.exp(
        -((np.cos(a+.55))/.24)**2
    )

    # Concentric machining marks
    v+=4.2*np.sin(r*530)
    v+=2.8*np.sin(r*910+.4)
    v+=1.3*np.sin(r*1220)
    v+=rng.normal(0,1.4,r.shape)

    # Shallow dish
    v+=8*(1-r)
    v-=10*r*r

    # Directional illumination
    v-=10*x+14*y

    if pressed:
        v-=13
        v-=21*np.exp(-((r-.78)/.12)**2)

    # Polished bevel
    bevel=170+70*np.cos(a+2.35)
    bevel+=19*np.cos(3*a+.3)

    v=np.where(
        (r>.805)&(r<=.846),
        bevel,v
    )

    v=np.where(
        (r>.846)&(r<=.857),
        232+15*np.cos(a),v
    )

    # Cylindrical edge
    edge=78+42*np.cos(a+2.2)
    edge+=6*np.sin(a*98)

    v=np.where(
        (r>.857)&(r<=.908),
        edge,v
    )

    # Recessed mounting ring
    v=np.where(
        (r>.908)&(r<=.953),
        31+11*np.cos(a+1.8),v
    )

    v=np.where(
        (r>.953)&(r<=.977),
        102+54*np.cos(a-.9),v
    )

    alpha=np.clip((.982-r)*450,0,1)*255

    save(name,silver(v),alpha)

machined("button.png")
machined("button-down.png",True)

# --------------------------------
# Stainless steel mounting screw
# --------------------------------

n=256
y,x=np.mgrid[0:n,0:n]

x=(x-n/2)/(n/2)
y=(y-n/2)/(n/2)

r=np.sqrt(x*x+y*y)
a=np.arctan2(y,x)

v=163+31*np.cos(2*a+.5)
v-=22*y+12*x
v+=3*np.sin(r*195)
v+=rng.normal(0,2.5,r.shape)

v=np.where(
    (r>.67)&(r<.79),
    150+73*np.cos(a+2.4),v
)

v=np.where(
    (r>=.79)&(r<.87),
    46+20*np.cos(a),v
)

v=np.where(
    r>=.87,
    155+46*np.cos(a-.8),v
)

theta=.26

u=x*np.cos(theta)-y*np.sin(theta)
z=x*np.sin(theta)+y*np.cos(theta)

cross=(
    ((np.abs(u)<.095)&(np.abs(z)<.43))|
    ((np.abs(z)<.095)&(np.abs(u)<.43))
)

v=np.where(cross,31+14*z+10*u,v)

alpha=np.clip((.96-r)*150,0,1)*255

save("screw.png",silver(v),alpha)

# --------------------------------
# Black moulded plastic keys
# --------------------------------

def selector(name,pressed=False):

    w,h=800,180
    y,x=np.mgrid[0:h,0:w]

    t=y/h

    if pressed:
        v=29+10*t
        v-=15*np.exp(-((t-.97)/.15)**2)
        v+=6*np.exp(-((t-.12)/.12)**2)
    else:
        v=42-10*t
        v+=10*np.exp(-((t-.08)/.12)**2)

    v+=rng.normal(0,1.65,(h,w))

    v+=gaussian_filter(
        rng.normal(size=(h,w)),2
    )*3

    v+=3*np.cos(x/w*np.pi)

    v[:3]+=25
    v[3:6]+=10

    v[-8:]-=8
    v[-3:]-=8

    v[:,:4]+=12
    v[:,-4:]-=12

    rgb=np.stack([
        v*1.025,
        v,
        v*.95
    ],axis=-1)

    save(name,rgb)

selector("key.png")
selector("key-down.png",True)

# --------------------------------
# Incandescent amber indicator
# --------------------------------

n=128
y,x=np.mgrid[0:n,0:n]

x=(x-n/2)/(n/2)
y=(y-n/2)/(n/2)

r=np.sqrt(x*x+y*y)

core=np.exp(-(r/.36)**2)
glow=np.exp(-(r/.72)**2)

red=255*glow+160*core
green=122*glow+180*core
blue=15*glow+130*core

highlight=np.exp(
    -((x+.15)**2+(y+.2)**2)/.012
)

rgb=np.stack([
    red+highlight*120,
    green+highlight*120,
    blue+highlight*120
],axis=-1)

alpha=np.clip((1-r)*1.6,0,1)*255

save("amber.png",rgb,alpha)

# --------------------------------
# Material inspection sheet
# --------------------------------

sheet=Image.new("RGB",(1600,1050),(32,33,32))
draw=ImageDraw.Draw(sheet)

try:
    font=ImageFont.truetype(
        "/System/Library/Fonts/Helvetica.ttc",28
    )
    small=ImageFont.truetype(
        "/System/Library/Fonts/Helvetica.ttc",21
    )
except:
    font=ImageFont.load_default()
    small=font

draw.text(
    (60,35),
    "Reeperfunk   /   RF 02",
    fill=(235,235,227),
    font=font
)

draw.text(
    (60,80),
    "Material studies     01",
    fill=(155,156,150),
    font=small
)

def paste(name,box):
    im=Image.open(OUT/name).convert("RGBA")
    x,y,w,h=box
    im=im.resize((w,h),Image.Resampling.LANCZOS
        if hasattr(Image,"Resampling")
        else Image.LANCZOS)
    sheet.paste(im,(x,y),im)

paste("aluminium.png",(60,145,1480,340))

for x in [85,1480]:
    paste("screw.png",(x,168,34,34))

paste("button.png",(170,228,160,160))
paste("button.png",(650,252,116,116))
paste("button.png",(832,225,172,172))
paste("button.png",(1070,252,116,116))
paste("button.png",(1325,245,130,130))
paste("amber.png",(226,284,48,48))

draw.text(
    (370,270),
    "Reeperfunk",
    fill=(32,32,31),
    font=font
)

draw.text(
    (372,312),
    "RF 02",
    fill=(45,45,43),
    font=small
)

draw.text(
    (60,525),
    "Machined aluminium",
    fill=(220,220,212),
    font=font
)

paste("button.png",(70,590,260,260))
paste("button-down.png",(380,590,260,260))
paste("screw.png",(710,640,150,150))
paste("amber.png",(930,650,128,128))

draw.text((150,860),"Raised",font=small,fill="white")
draw.text((445,860),"Pressed",font=small,fill="white")
draw.text((755,860),"Screw",font=small,fill="white")
draw.text((965,860),"Lamp",font=small,fill="white")

paste("key-down.png",(60,930,368,76))
paste("key.png",(431,930,368,76))
paste("key.png",(802,930,368,76))
paste("key.png",(1173,930,368,76))

for j,label in enumerate([
    "Player","On Air","Stations","Crate"
]):
    draw.text(
        (244+j*371,968),
        label,
        anchor="mm",
        font=small,
        fill=(225,223,213)
    )

sheet.save(OUT/"RF02-preview.png")

print()
print("RF 02 MATERIAL WORKSHOP COMPLETE")
print("Seven material assets generated")
print("Preview ready")
