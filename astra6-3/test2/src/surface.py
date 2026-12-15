"""Produce seamless 1:1 metric material sets. Requires Python, Pillow and NumPy."""
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from pathlib import Path
rng=np.random.default_rng(1990)
def clip(x):return np.clip(x,0,1)
def s(x):x=clip(x);return x*x*(3-2*x)
def noise(nx,ny=None):
 ny=ny or nx
 # Periodic Catmull-Rom interpolation
 z=rng.normal(size=(ny,nx)).astype('f')
 for m in [nx,ny]:
  t=np.arange(N,dtype='f')*m/N
  j=t.astype(int);t=t-j.astype('f')
  a,b,c,d=[z[:,(j+i)%m] for i in (-1,0,1,2)]
  z=(b+t*.5*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))).T
 return z
def vec(c):return np.array(c,dtype='f')[:,None,None]
def mix(a,b,m):return a+(b-a)*m
def fissure(count):
 im=Image.new('L',(N,N));d=ImageDraw.Draw(im)
 def stroke(x,y,ang,n,w):
  for i in range(n):
   ang+=rng.normal()*.25
   step=rng.uniform(1,8)
   a,b=x+step*np.cos(ang),y+step*np.sin(ang)
   for dx in [-N,0,N]:
    for dy in [-N,0,N]:
     d.line((x+dx,y+dy,a+dx,b+dy),rng.integers(120,240).item(),max(1,round(w*(1-i/n))))
   if w>1.4 and rng.random()<.045:stroke(x,y,ang+rng.choice([-1,1])*.87,16,w*.5)
   x,y=a%N,b%N
 for _ in range(count):stroke(*rng.uniform(0,N,2),rng.uniform(0,6.28),int(rng.integers(22,110)),rng.uniform(1,3))
 return np.asarray(im,dtype='f')/255
def rgb(a):return Image.fromarray(np.clip(a.transpose(1,2,0),0,255).astype('uint8'))
sets=[
 ('concrete',3.8,1024,.0,1.1),('plaster',3.1,768,0,.85),('jade',2.9,1024,.02,1),('tile',1.8,768,.04,1.15),('rust',1.55,768,.45,.68),('steel',1.6,512,.69,.44),('wood',2.1,768,0,.67),('floor',4.8,1024,.03,1.2),('brick',2.1,768,.0,1.55),('shutter',1.95,768,.38,.85),('steps',2.1,768,.0,1.3)]
imports=[];items=[];thumb=Image.new('RGB',(4*300,3*300))
for i,(name,scale,N,metal,bump) in enumerate(sets):
 print(name,flush=True)
 y,x=np.indices((N,N),dtype='f')/N
 coarse=noise(4);mid=noise(13);small=noise(42);sand=noise(170);grain=rng.standard_normal((N,N),dtype='f')
 f=coarse*.48+mid*.29+small*.23+sand*.17+grain*.105
 p=noise(8)*.56+noise(27)*.32+noise(110)*.22+grain*.11
 streak=noise(35,4)*.52+noise(130,7)*.35+noise(340,13)*.2
 stain=s((streak*.7+p*.6+coarse*.3-.36)*1.4)
 speck=s((sand*.5+grain*.52-1)*2.8)
 pit=s((p*.28+small*.17+grain*.32-.62)*5)
 cra=fissure(8 if name in ['floor','concrete','jade','plaster','steps'] else 2)
 moss=s((p+f*.4+streak*.18-.43)*1.8)
 cement=vec((158,152,137))+f*31+p*11+grain*10+sand*9-stain*35-vec((36,32,30))*moss-pit*44+speck*17-cra*75
 H=.56+small*.039+sand*.055+grain*.043+f*.078-pit*.25-cra*.35
 R=.79+f*.1+grain*.04
 B=0*x
 C=cement
 if name in ['plaster','jade']:
  base=vec((209,197,165) if name=='plaster' else (89,143,130))
  paint=base+f*19+streak*9+grain*6-stain*45-moss*vec((39,36,35))-cra*70
  decay=p*.7+noise(6)*.4+small*.14+streak*.18+grain*.12+pit*.13+cra*.45
  peel=s((decay-(.87 if name=='plaster' else .64))*16)
  primer=s((decay-(.78 if name=='plaster' else .54))*18)
  C=mix(mix(paint,cement+37,primer),cement-22,peel)
  H=H*.65+.31-peel*.24-primer*.075;R=.63+peel*.21+f*.09
 if name in ['brick','tile']:
  brick=name=='brick'
  nx,ny=(9,26) if brick else (12,12)
  u=x*nx+small*.007+grain*.003;v=y*ny+sand*.003+grain*.004
  if brick:u+=np.floor(v)%2*.5
  idx=rng.normal(size=(ny,nx)).astype('f')[np.floor(v).astype(int)%ny,np.floor(u).astype(int)%nx]
  d=np.minimum((.5-abs(u%1-.5))*(ny/nx),.5-abs(v%1-.5))
  d-=s((f*.4+sand*.3+grain*.2-.45)*3)*.085
  face=s((d-(.053 if brick else .009))/(.047 if brick else .018))
  enamel=vec((157,92,59) if brick else (195,199,176))+idx*13+streak*5-moss*31-stain*32+f*14+grain*(8 if brick else 3)-cra*80
  C=mix(cement-(28 if brick else 59),enamel,face)
  H=mix(H*.51,.64+idx*.044+np.minimum(d,.11)+f*.04-cra*.27+grain*(.05 if brick else .009),face)
  R=mix(R,(.74 if brick else .26)+idx*.038+stain*.17+moss*.12+f*.065,face)
 if name in ['steel','rust','shutter']:
  raw=name=='rust';sh=name=='shutter'
  loss=f+p*.4+streak*.28+grain*.12+pit*.22
  oxide=s((loss-(.01 if raw else .95 if sh else 1.25))*8)
  tarnish=s((loss-( -.29 if raw else .59 if sh else .89))*3)
  mat=vec((118,136,127) if sh else (152,154,148))+f*23+streak*8+noise(4,390)*5+grain*6
  C=mix(mix(mat,vec((149,101,62))+p*22+grain*10,tarnish),vec((115,61,35))+p*31+small*17+grain*17-pit*39,oxide)-stain*27
  H=H*.46+.27+oxide*(.1+sand*.08+grain*.09)
  R=.34+f*.07+tarnish*.2+oxide*.26+grain*.04
  if sh:
   t=(y*25+noise(4)*.014)%1
   lip=s((t-.73)*9)-s((t-.86)*8)
   seam=s((t-.91)*20)-s((t-.966)*30)
   C=C*(.81+.21*np.sin(t*3.14)+lip*.32-seam*.59)
   H=H*.65+.32*np.sin(t*3.14)+lip*.16-seam*.17
 if name=='wood':
  warp=x*8+noise(4,7)*.088+noise(20,8)*.013+small*.003
  lines=np.sin(warp*45+noise(65,6)*2)+noise(210,8)*.9
  join=s((abs(x*8%1-.5)-.48)*63)
  C=vec((139,93,55))+lines*10+streak*17+f*20+grain*7-join*68-moss*19
  H=.61+lines*.043+grain*.038-join*.37+f*.1
  R=.59+streak*.08+lines*.04
 if name in ['floor','steps']:
  C=vec((145,144,132))+f*22+grain*11+sand*8+speck*31-pit*35-p*13-cra*59
  if name=='floor':
   water=noise(5)*.53+noise(11)*.24+noise(36)*.11+sand*.058+grain*.03
   B=s((water+.07)*8);damp=s((water+.62)*2.3)
   C*=1-damp*.27-B*.155
   H=mix(H,.52+noise(35)*.002,B)
   R=mix(.86-damp*.43+grain*.06+p*.09,.064+small*.01,B)
  else:
   C-=s((f-.14)*3)*20
   R=.65+f*.12
 pic=rgb(C);pic.save('tex/'+name+'.jpg',quality=88,subsampling=0)
 rgb(np.array([H,R,B])*255).save('tex/'+name+'P.jpg',quality=89,subsampling=0)
 thumb.paste(pic.resize((300,300)),(i%4*300,i//4*300))
 imports.append(f"import a{i} from './tex/{name}.jpg';import p{i} from './tex/{name}P.jpg';")
 items.append(f"    {name}: make(a{i},p{i},{scale},{metal},{bump}),")
thumb.save('surfaces.jpg',quality=92)
Path('materials.js').write_text('\n'.join(imports)+"""
// UV coordinates are in metres. Packed channels: relief, roughness, puddle mask.
export function materials(T){
  const loader=new T.TextureLoader();
  function make(albedo,packed,metres,metalness,bumpScale){
    const map=loader.load(albedo), relief=loader.load(packed);
    map.colorSpace=T.SRGBColorSpace;
    for(const t of [map,relief]){
      t.wrapS=t.wrapT=T.RepeatWrapping;
      t.repeat.set(1/metres,1/metres);
      t.anisotropy=4;
    }
    return new T.MeshStandardMaterial({map,bumpMap:relief,roughnessMap:relief,metalness,roughness:1,bumpScale});
  }
  return {
"""+'\n'.join(items)+"""
  };
}
""")
