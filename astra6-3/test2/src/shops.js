// Shop-front bays use local metres, positive z faces the lane.
export function shops(a) {
 const {T,scene,box,rod,ball,solid,rnd,glow,light}=a, pi=Math.PI
 const dark=0x241f1a,iron='rust',tin='steel',wood='wood',red=0x9d2b19,green=0x295b51,wht=0xbfb49a
 const pick=s=>s[Math.floor(rnd()*s.length)], cache=new Map()
 // Letterpress/enamel signs, handbills and pasted price lists.
 function print(msg,w,h,bg,fg,lit,vert){
  const key=[msg,bg,fg,lit,vert,w/h].join(':')
  if(cache.has(key))return cache.get(key)
  const c=document.createElement('canvas'),g=c.getContext('2d'),W=c.width=Math.round(768*w/Math.max(w,h)),H=c.height=Math.round(768*h/Math.max(w,h))
  g.fillStyle=bg;g.fillRect(0,0,W,H)
  const m=Math.min(W,H);g.strokeStyle=fg;g.lineWidth=m*.019;g.strokeRect(m*.046,m*.046,W-m*.092,H-m*.092)
  g.textAlign='center';g.textBaseline='middle'
  const lines=vert?[...msg]:msg.split('|')
  lines.forEach((line,j)=>{
   const fs=Math.min(H*.84/lines.length,W*.91/line.length)
   g.font='900 '+fs+'px "Kaiti TC","STKaiti","Songti TC","Noto Serif CJK TC",serif'
   g.fillStyle=fg
   ;[...line].forEach((ch,i)=>{g.save();g.translate(W*(.06+.88*(i+.5)/line.length),H*(.07+.86*(j+.5)/lines.length));g.rotate(.04*(rnd()-.5));g.fillText(ch,0,fs*.04);g.restore()})
  })
  const shade=g.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#180d0277');shade.addColorStop(.17,'#6d4b1807');shade.addColorStop(.8,'#fed7900b');shade.addColorStop(1,'#2e1b0259');g.fillStyle=shade;g.fillRect(0,0,W,H)
  for(let j=0;j<6500;j++){g.fillStyle=pick(['#20100022','#e8d6a633','#4018020c']);g.fillRect(rnd()*W,rnd()*H,rnd()*3,rnd()**8*H*.12+1)}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mat=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:lit,roughness:.69,side:T.DoubleSide})
  cache.set(key,mat);return mat
 }
 const quad=new T.PlaneGeometry()
 const sh=document.createElement('canvas');sh.width=sh.height=128
 const ctx=sh.getContext('2d'),gr=ctx.createRadialGradient(64,64,1,64,64,64)
 gr.addColorStop(0,'rgba(0,0,0,.86)');gr.addColorStop(.48,'rgba(0,0,0,.62)');gr.addColorStop(1,'rgba(0,0,0,0)')
 ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
 const occlusion=new T.MeshBasicMaterial({map:new T.CanvasTexture(sh),transparent:true,depthWrite:false})
 const stock=[['香|港|麥|粉','#997538'],['牛乳|全脂|鮮奶','#b39969'],['金龍|食油|一斤','#a23818'],['南洋|咖啡|特級','#48322a'],['龍井|茶葉|上品','#374e39'],['福|米|粉','#99421e'],['五香|肉丁|淨重','#823626']].map(([text,c])=>print(text,.13,.23,c,'#f0d1a0',.023,false))

 function bay(s,z0,L,kind,id,head){
  const turn=id>=21,court=Math.abs(z0)<6,X=turn?1.35:court?4:1.6,theta=turn?pi/2-s*pi/2:-s*pi/2
  const P=(u,y,v)=>turn?[z0+s*u,y,-15.35-s*(X-v)]:[s*(X-v),y,z0+s*u]
  const b=(u,y,v,w,h,d,m,angle=0)=>box(...P(u,y,v),w,h,d,m,0,theta,angle)
  const r=(u,y,v,U,Y,V,R,m,n)=>rod(...P(u,y,v),...P(U,Y,V),R,m,n)
  const e=(u,y,v,w,h,d,m)=>ball(...P(u,y,v),turn?w:d,h,turn?d:w,m)
  const coll=(u,y,v,w,h,d)=>solid(...P(u,y,v),turn?w:d,h,turn?d:w)
  function ao(u,y,v,w,d){
    const shadow=new T.Mesh(quad,occlusion);shadow.rotation.x=-pi/2;shadow.scale.set(turn?w:d,turn?d:w,1);shadow.position.set(...P(u,y+.003,v));scene.add(shadow)
  }
  function sign(u,y,v,w,h,msg,bg='#dfd1a6',fg='#8e1f12',lit=.08,angle=0,vert=false,roll=0){
   const mesh=new T.Mesh(quad,print(msg,w,h,bg,fg,lit,vert));mesh.scale.set(w,h,1);mesh.position.set(...P(u,y,v));mesh.rotation.set(0,theta+angle,roll);scene.add(mesh)
  }
  let W=L-.22,A=W/2,wall=pick(['plaster','jade','tile','concrete'])
  b(0,2.69,-.15,L,.72,.36,wall)
  for(let t of [-1,1]){b(t*(L/2-.063),1.52,-.12,.13,3.04,.42,'concrete');b(t*(L/2-.063),.38,.052,.14,.76,.1,'tile')}
  coll(0,1.51,-.24,L,3.02,.49)
  b(0,.05,-.07,L,.1,.36,'steps')
  if(head){
   let c=kind=='tooth',g=kind=='food',h=g?.46:.38,dh=pick([2.54,2.61])
   b(0,dh,.106,W+.04,h+.055,.14,iron)
   sign(0,dh,.181,W,h,head,c?'#e6e3cd':g?'#8f2215':'#e5d8ad',g?'#ffe5a8':c?'#19423c':'#a62a19',g?.58:c?.43:.18)
   if(g||c||kind=='grocery'){
    let u=(A-.12)*s,yy=c?1.92:2.1,q=c?.32:.28,hh=c?1.32:1.08
    for(let dy of [-1,1])r(u,yy+dy*hh*.4,0,u,yy+dy*hh*.4,.56,.021,iron)
    b(u,yy,.395,.117,hh+.034,q+.03,iron)
    for(let t of [-1,1])sign(u+.06*t,yy,.395,q,hh,c?'鑲牙補牙':g?(id===2?'雲吞麵':'手打魚蛋'):'士多','#ede8cd',c?'#185a54':'#bc2616',g?1.7:.9,t*pi/2,true)
    coll(u,1.2,.32,.15,2.4,.51)
   }
  }
  // Conduit riser, collars, cutout and service wiring.
  let U=.5*L-.087
  r(U,.03,.132,U,3.09,.132,.043,iron,12)
  for(let j=0;j<4;j++)r(U,j*.91+.17,.132,U,j*.91+.239,.132,.055,tin,12)
  b(U,1.73,.164,.158,.24,.12,0x50504a)
  b(U,1.78,.23,.087,.074,.02,dark)
  coll(U,1.5,.11,.18,3,.22)
  const paper=(x,y,z,j=0)=>sign(x,y,z,.205,.292,['通告|請勿堆放|雜物於此|多謝合作','出租|雅房一間|有意者洽|樓上二樓','招聘|熟手車衣|女工多名|面議','恭賀|新禧|出入平安'][j],'#d8c79f',j===3?'#9c1d14':'#332c20',.055,0,false,rnd()*.17-.085)
  function bucket(u,y,v,c){ao(u,y,v,.58,.55)
   r(u,y,v,u,y+.273,v,.123,c,16);r(u,y+.257,v,u,y+.286,v,.138,c,16);r(u,y+.284,v,u,y+.288,v,.122,dark,16)
   for(let t of [-1,1])r(u+t*.128,y+.24,v,u,y+.107,v+.122,.006,tin)
   coll(u,y+.15,v,.275,.3,.275)
  }
  function carton(u,y,v){ao(u,y,v,.81,.59)
   b(u,y+.144,v,.395,.288,.29,0x967247);b(u,y+.29,v,.39,.004,.052,0x795330);b(u,y+.153,v+.146,.052,.275,.003,0xb69767)
   b(u-.095,y+.176,v+.149,.102,.073,.006,0xdbcca5)
   for(let i=0;i<6;i++)b(u-.132+i*.012,y+.178,v+.154,.005,.034,.003,dark)
   coll(u,y+.144,v,.4,.295,.29)
  }
  function stool(u,v){ao(u,0,v,.58,.57)
   for(let t of [-1,1])for(let n of [-1,1])r(u+t*.142,.014,v+n*.14,u+t*.102,.41,v+n*.1,.022,red)
   b(u,.425,v,.29,.041,.29,red);b(u,.392,v,.252,.038,.25,red)
   for(let t of [-1,1])b(u,.135,v+t*.13,.256,.027,.017,red)
   coll(u,.22,v,.32,.44,.32)
  }
  function bike(){
   const c=0x1e302c,v=.205
   for(let t of [-1,1]){
    const x=.54*t
    for(let k=0;k<28;k++){
      let a=k*pi/14,f=(a,R)=>[x+Math.cos(a)*R,.325+Math.sin(a)*R,v]
      r(...f(a,.303),...f(a+pi/14,.303),.021,dark)
      r(...f(a,.276),...f(a+pi/14,.276),.008,tin)
      r(...f(a,.276),x,.325,v+(.014*(k%2)-.007),.0026,tin)
    }
    r(x,.325,v,x,v+.12,v+.05,.04,tin)
    r(x,.325,v,t*.35,.8,v,.018,c)
   }
   function tube(a,b,h,j,m=c){r(a,b,v,h,j,v,.021,m)}
   tube(-.54,.325,-.07,.29);tube(-.07,.29,.35,.74);tube(-.07,.29,-.164,.85);tube(-.164,.75,.35,.74);tube(-.53,.325,-.164,.75);tube(.35,.77,.31,.961,tin);tube(-.54,.64,-.18,.64,tin)
   e(-.17,.868,v,.128,.038,.072,dark);r(.31,.96,.05,.31,.96,.356,.018,tin)
   r(-.07,.29,v,-.07,.29,v+.06,.084,tin);r(-.07,.29,v+.059,-.14,.166,v+.059,.012,tin);b(-.14,.166,v+.114,.055,.027,.111,dark)
   coll(0,.5,v,1.74,1,.36)
  }
  if(['home','tooth','shut'].includes(kind)){
   b(0,1.19,-.148,W,2.38,.24,wall)
   if(kind==='shut'){
    b(0,1.165,-.017,W-.12,2.31,.065,'shutter')
    for(let j=1;j<28;j++)b(0,.08*j,.019,W-.115,.011,.016,iron)
    b(0,.09,.038,W-.115,.09,.05,tin);b(.05,.182,.067,.082,.14,.044,iron)
    paper(-A+.24,1.48,.033,2)
    if(id===12||id===25)bike();else{carton(-.48,.008,.24);carton(-.47,.305,.247);bucket(.35,0,.236,green)}
    return
   }
   const u=-.32,door=kind==='tooth'
   b(u,1.125,-.01,1.14,2.24,.13,iron)
   b(u,1.119,.03,1.015,2.152,.069,door?'jade':wood)
   b(u,1.54,.069,.89,1.095,.024,door?glow(0xf7dfb2,.71):dark)
   if(door){sign(u,1.63,.085,.77,.32,'牙科診所','#d6dec9','#ad1d10',.56);light(...P(.2,2.04,.48),0xacecde,2.2,3.6)}
   for(let j=0;j<10;j++)b(u-.466+j*.104,1.12,.093,.017,2.147,.023,tin)
   for(let j=0;j<5;j++)b(u,.184+j*.462,.094,.98,.022,.03,tin)
   b(u+.367,1.04,.118,.101,.19,.056,iron);e(u+.36,1.03,.155,.029,.029,.029,0xb79955)
   sign(u,2.25,.076,.243,.096,String(14+id)+' 號','#173f49','#f4ead0')
   if(!door){for(let t of [-1,1])sign(u+t*.59,1.453,.031,.125,1.02,t===1?'迎春接福':'萬事如意','#992319','#e0b155',.12,0,true)}
   const p=.696
   for(let j=0;j<4;j++){let y=1.13+j*.174;b(p,y,.079,.358,.162,.185,pick([iron,green,tin]));b(p,y+.035,.174,.272,.024,.01,dark);b(p+.072,y-.029,.175,.1,.048,.01,wht);e(p-.106,y-.03,.183,.013,.013,.01,dark)}
   coll(p,1.25,.103,.38,1.1,.195);paper(-A+.19,1.53,.024,id%3)
   if(id%2) bucket(p,.004,.22,red);else carton(p,.004,.205)
   return
  }
  // Recessed working interiors with shelving, tools and stock.
  let food=kind==='food',groc=kind==='grocery'
  b(0,1.22,-1.97,W,2.46,.12,food?'tile':'plaster')
  b(0,.028,-.98,W,.057,2,'floor');b(0,2.37,-.98,W,.09,2,'concrete')
  for(let t of [-1,1]){b(t*A,1.21,-1,.11,2.42,2,'jade');b(t*(A-.047),1.18,.033,.073,2.36,.115,tin)}
  light(...P(0,1.877,-.39),food?0xffad5e:groc?0xffddaa:0xbce1d9,food?7.4:6.4,4.65)
  const tubeLight=glow(food?0xffda95:0xfbffe9,3.3)
  b(0,2.283,-.51,1.31,.08,.157,tin)
  r(-.587,2.208,-.496,.587,2.208,-.496,.029,tubeLight,12)
  b(0,.46,-.155,W-.08,.84,.595,food?'tile':wood)
  b(0,.89,-.14,W-.046,.066,.688,tin);ao(0,0,.135,W*1.4,.52);b(0,.128,.147,W-.076,.143,.031,iron)
  coll(0,.48,.101,W,.96,.214)
  const goods=[0xb47728,0x707849,0xae3825,0x93412a,0xd2b675,0xcdbf95,0x386660]
  function bottle(u,y,v,h,m){
   const R=h*.17
   r(u,y,v,u,y+h*.72,v,R,m);e(u,y+h*.7,v,R,h*.136,R,m)
   r(u,y+h*.71,v,u,y+h,v,R*.459,m);r(u,y+h*.94,v,u,y+h*1.014,v,R*.552,red)
   r(u,y+h*.19,v,u,y+h*.502,v,R*1.016,pick(goods))
  }
  function shelf(u,y,v,width,num,ht){
   b(u,y-.022,v,width,.044,.291,wood)
   let n=Math.floor(width/num)
   for(let i=0;i<n;i++){
    let x=u+(i+.5-n/2)*num,z=v+rnd()*.054,h=ht*(.57+rnd()*.4)
    if(rnd()<.127)continue
    if(rnd()<.31)bottle(x,y,z,h,pick([green,dark,0x6a3b1d]))
    else{
     const m=pick(goods)
     b(x,y+h*.5,z,num*.85,h,.119,m);b(x,y+h*.54,z+.06,num*.79,h*.74,.008,stock[(i+Math.floor(y*27))%stock.length])
     b(x,y+h*.11,z+.065,num*.79,h*.075,.005,pick([green,red,dark]))
     b(x,y+h*.85,z+.061,num*.79,.012,.006,red)
    }
   }
  }
  b(0,.483,-1.615,W-.12,.9,.559,'jade');b(0,.949,-1.615,W-.14,.048,.595,tin)
  if(groc||food){
   for(let j=0;j<3;j++)shelf(groc?0:-A*.56,1.065+j*.39,-1.69,groc?W-.24:A*.71,.136,.341)
   for(let i=0;i<4;i++)bottle(-A+.195+i*.1,.923,.009,.21+rnd()*.072,pick([green,dark,0x632510]))
  }
  if(groc){
   for(let j=0;j<3;j++)shelf(.448,.935+j*.354,-.073,W*.52,.132,.298)
   for(let t of [-1,1]){b(.448+t*W*.265,1.422,-.074,.038,1.061,.313,tin);r(.448+t*W*.26,.903,.089,.448+t*W*.26,2.31,.089,.014,tin)}
   b(.448,1.964,-.07,W*.55,.045,.346,tin)
   for(let k=0;k<3;k++){
    let x=-A+.34+k*.34
    r(x,1.882,-.179,x,2.356,-.179,.008,dark)
    for(let j=0;j<4;j++){b(x+.033*(j%2),1.584+j*.157,-.164,.166,.211,.057,goods[k*2],.062*(j%2));b(x+.033*(j%2),1.601+j*.157,-.131,.154,.149,.019,stock[k+1])}
   }
   for(let n=0;n<3;n++){
    const x=-A+.42+n*.63,y=.303+n*.025
    b(x,y*.5,.352,.565,y,.354,wood)
    for(let k=0;k<3;k++)b(x,.064+k*.092,.533,.573,.063,.018,0x8b5428)
    for(let j=0;j<22;j++)e(x+(j%5-2)*.103+rnd()*.031,y+.052+Math.floor(j/15)*.066,.244+(Math.floor(j/5)%3)*.099,.061,.056,.055,[0xad5d1e,0x6b823f,0x9d3019][n])
    coll(x,.23,.34,.62,.46,.404)
   }
   sign(-.69,.695,.155,.63,.221,'新鮮生果','#d9bf8f','#931e15',.11)
   carton(A-.247,.003,.347);carton(A-.254,.303,.337)
  }else if(food){
   // Cooker hood, blackened vent, hanging spoons and ladles.
   b(.43,2.054,-1.38,1.32,.2,.88,tin);b(.43,1.937,-1.38,1.35,.056,.896,iron)
   for(let j=0;j<12;j++)b(j*.093-.074,2.05,-.93,.057,.091,.014,dark)
   r(-.36,1.838,-1.757,1.25,1.838,-1.757,.021,iron)
   for(let j=0;j<7;j++){
    let x=-.253+j*.193,y=1.42+rnd()*.174
    r(x,y,-1.672,x,1.843,-1.743,.014,tin);e(x,y,-1.649,.074,.092,.032,j%3?tin:iron)
   }
   for(let i=0;i<2;i++){
    let u=i?.21:-.51,v=i?-.066:.09,H=i?.208:.315,R=i?.202:.234;ao(u,.923,v,R*3.47,R*3.19)
    r(u,.919,v,u,.919+H,v,R,tin,24)
    r(u,.895+H,v,u,.939+H,v,R+.015,tin,24)
    r(u,.939+H,v,u,.944+H,v,R-.012,i?dark:0x634122,24)
    for(let t of [-1,1])b(u+t*(R+.031),.859+H,v,.104,.035,.075,dark)
    if(i){e(u,1.152,v,.21,.061,.203,tin);b(u,1.219,v,.067,.049,.067,dark)}
    else r(u,1.193,v,u+.161,1.513,v-.103,.013,wood)
   }
   b(-.51,.902,.257,.65,.052,.242,tin)
   for(let t of [-1,1])r(-.51+t*.258,.879,.344,-.51+t*.258,.686,.148,.014,iron)
   coll(-.51,1.123,.269,.557,.423,.331)
   for(let j=0;j<3;j++)for(let k=0;k<3+j;k++){
    let x=.61+j*.206,y=.969+k*.043;if(!k)ao(x,.923,-.03,.41,.38)
    e(x,y,-.03,.099,.056,.099,wht);r(x,y+.018,-.03,x,y+.027,-.03,.101,0x364053,16)
   }
   b(.49,1.601,-.207,.036,1.376,.036,tin);b(.491,1.995,-.19,1.83,.043,.048,tin)
   const menu=id===2?'馳名雲吞麵|牛腩河　六元|魚蛋粉　五元|淨雲吞　六元|凍奶茶　三元':'手打魚蛋|鮮蝦水餃|潮州魚片|即製即賣'
   sign(A-.39,1.61,-.101,.561,.768,menu,'#eedeb3','#8f2717',.26)
   sign(.39,.55,.161,.293,.371,'歡迎|光臨','#9a2112','#f3d5a5',.134)
   stool(A-.364,.385);bucket(-A+.224,.004,.36,green)
  }else{
   for(let j=0;j<3;j++){
    const x=-.9+.88*j
    b(x,1.041,-.097,.72,.189,.358,iron)
    b(x-.292,1.258,-.11,.135,.472,.24,green)
    r(x-.34,1.41,-.097,x+.11,1.41,-.097,.109,tin,16)
    r(x,1.41,-.097,x+.171,1.41,-.097,.049,iron)
    b(x+.24,1.2,-.113,.148,.2,.201,tin)
    r(x+.23,1.178,-.054,x+.23,1.178,.12,.072,dark)
    for(let j=0;j<6;j++)b(x+j*.096-.24,1.58,-1.864,.048,rnd()*.354+.176,.053,tin)
    b(x,1.814,-1.806,.743,.038,.126,wood)
   }
   stool(-A+.31,.373);carton(.14,.002,.368);paper(.68,.496,.16,2)
  }
 }
 bay(1,16.075,3.85,'home',1)
 bay(1,12.15,4,'food',2,'德 記 粥 麵')
 bay(1,8.075,4.15,'shut',3)
 bay(-1,16.45,3.1,'shut',4)
 bay(-1,13.35,3.1,'tooth',5,'陳氏牙科醫務所')
 bay(-1,9.8,4,'grocery',6,'永 興 士 多')
 bay(-1,6.9,1.8,'shut',7)
 for(let s of [-1,1])for(let j=0;j<4;j++){
  let id=(s===1?8:12)+j
  bay(s,-4.5+3*j,3,[9,11,12,14].includes(id)?'shut':'home',id)
 }
 bay(-1,-8,4,'food',16,'順 記 魚 蛋')
 bay(-1,-12,4,'shut',17)
 bay(1,-7.5,3,'home',18)
 bay(1,-10.75,3.5,'factory',19,'聯昌五金工程')
 bay(1,-13.25,1.5,'shut',20)

 bay(1,-.11,2.98,'home',21)
 bay(1,2.88,3,'shut',22)
 bay(1,6.43,4.1,'grocery',23,'合 利 辦 館')
 bay(-1,2.97,2.74,'home',24)
 bay(-1,5.39,2.1,'shut',25)
 bay(-1,7.46,2.04,'home',26)
}
