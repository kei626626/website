export function district({T,scene,box:b,rod:r,mat,glow,solid:s,light,animate,rnd:R}){
 const wall=(x,y,z,w,h,d,m)=>{b(x,y,z,w,h,d,m);s(x,y,z,w,h,d)}
 b(0,-.11,2,10,.22,33,'floor')
 b(2.5,-.11,-15.85,13,.22,2.7,'floor')
 b(7,-.11,-14,4,.22,1,'floor')
 wall(-1.69,1.5,-15.32,.2,3,2.84,'brick')
 wall(8.54,1.5,-15.36,.18,3,2.9,'jade')
 b(3.48,2.72,-15.35,10.48,.32,3.18,'concrete')
 for(let j=0;j<13;j++){
  let z=-14.32-.15*j,y=2.32+.082*Math.cos(j)
  r(-1.62,y,z,8.5,y,z,j%2?.022:.07,j%3?'rust':'steel')
  for(let i=0;i<5;i++)r(i*2-.7,y,z,i*2-.62,y,z,j%2?.031:.081,'rust')
 }
 for(let x of [-.71,2,5.6,7.21])b(x,2.15,-15.34,.05,.045,2.73,'rust')
 for(let x of [.42,6.16]){
  b(x,2.17,-15.3,1.23,.07,.17,'steel')
  r(x-.57,2.1,-15.3,x+.57,2.1,-15.3,.024,glow(0xafffee,4))
  light(x,1.99,-15.3,0x9bffe9,3.05,4.6)
 }
 for(let j=0;j<15;j++)r(8.38,0,-16.55+j*.17,8.38,2.48,-16.55+j*.17,.019,'rust')
 for(let h of [.26,1.12,1.79,2.04])b(8.35,h,-15.36,.05,.058,2.72,'rust')
 
 for(let sign of [-1,1]){
 let Z=sign>0?18:-14,mid=(Z+sign*6)/2,len=Math.abs(Z)-6
 if(sign>0){wall(0,1.55,Z,4,3.1,.28,'brick');b(0,1.15,Z-sign*.16,1.65,2.3,.08,'shutter')}
 for(let i of [-1,1]){
 wall(i*2.8,1.53,6.1*sign,2.4,3.06,.2,'jade')
 s(i*4.23,1.5,0,.52,3,12);s(i*1.91,1.5,mid,.63,3,len)
 b(i*2.78,1.05,sign*5.96,1.7,2.1,.08,'wood')
 for(let u=-4;u<=4;u++)r(i*2.78+u*.19,0,sign*5.89,i*2.78+u*.19,2.13,sign*5.89,.017,'rust')
 for(let h of [.1,.91,1.68,2.12])b(i*2.78,h,sign*5.88,1.74,.047,.036,'steel')
 for(let j=0;j<3;j++){
 let x=i*(1.24+.11*j)
 r(x,0,mid-len/2,x,.0,mid+len/2,.049,'rust')
 }
 }
 for(let z=6.3;z<Math.abs(Z);z+=2.7){
 b(0,2.96,sign*z,3.24,.28,.24,'concrete')
 for(let x of [-1.4,1.4]){r(x,2.36,z*sign,x,2.94,z*sign,.017,'rust')}
 b(0,2.43,z*sign,2.87,.045,.048,'rust')
 if(R()<.8)b(0,3.06,sign*(z+.95),3.2,.12,1.92,'concrete')
 }
 for(let j=0;j<16;j++){
 let x=(j%2?1:-1)*(1.38-Math.floor(j/2)*.122),y=2.53+R()*.18,rad=.025+R()*.068,m=['rust','steel',0x302e29,0x53645e,0x695744][j%5]
 r(x,y,6*sign,x,y,Z,rad,m,12)
 for(let z=6.1;z<Math.abs(Z);z+=1.5+R())r(x,y,z*sign,x,y,(z+.085)*sign,rad*1.21,'rust',12)
 }
 for(let j=0;j<41;j++){
 let z=6+R()*(len-1),a=-1.52+R()*.33,k=R()*2-1,drop=.14+R()*.49,t=2.76+R()*.12,rad=.005+R()*.013
 for(let i=0;i<10;i++){
 let f=u=>[a+(1.51-a)*u,t-Math.sin(u*3.14)*drop,sign*(z+u*k)]
 r(...f(i/10),...f((i+1)/10),rad,j%6?0x211f1c:0x574538,5)
 }}
 for(let z=7.6;z<Math.abs(Z);z+=4.8){
 let x=Math.sin(z)*.29,h=2.36
 b(x,h+.05,z*sign,.2,.075,1.27,'steel')
 let g=glow(0xc9fff0,4.7+z*.01)
 for(let offset of [-.048,.048])r(x+offset,h,z*sign-.58,x+offset,h,z*sign+.58,.022,g,12)
 let l=light(x,h-.1,z*sign,0xa2ffeb,4.4,5.3)
 if(z>11)animate(t=>{let v=Math.sin(t*1.23)>.983&&Math.sin(t*101)>.1?.31:1;l.intensity=4.4*v;g.color.set(0xc9fff0).multiplyScalar(5*v)})
 }
 for(let i=0;i<20;i++){
 let x=(R()>.5?1:-1)*(.76+R()*.53),z=sign*(6+R()*len)
 b(x,.004+R()*.005,z,.04+R()*.13,.004,.06+R()*.13,[0x847665,0x5c5146,0xb4a887][i%3],0,R()*3)
 }
 }
 // Two flights and two opposing galleries.
 for(let j=0;j<2;j++){
 let k=j?1:-1,x=k*2.72,H=j*3.05,end=k*3.82
 for(let i=0;i<18;i++){
 let y=H+(i+1)*3.05/18,z=k*(-3+(i+.5)/3)
 wall(x,y-.098,z,1.48,.196,.335,'steps');b(x,y-.021,z-k*.155,1.47,.04,.03,'rust')
 }
 for(let u of [-.7,.7]){
 let X=x+u
 b(X,H+1.32,0,.1,.18,6.74,'concrete',-k*Math.atan(3.05/6))
 for(let h of [.5,.97])r(X,H+h,-3*k,X,H+3.05+h,k*3,.03,'rust')
 for(let i=0;i<=18;i+=2){let z=k*(-3+i/3),y=H+i*3.05/18;r(X,y-.09,z,X,y+.98,z,.024,'steel')}
 for(let i=0;i<24;i++){let z=k*(-3+(i+.5)/4),y=H+(i+.5)*3.05/24;s(X,y+.39,z,.078,1.08,.26)}
 }
 let y=H+3.05
 wall(0,y-.115,end,6.94,.23,1.64,'concrete')
 for(let z of [k*4.6,k*3.04]){
 let W=Math.abs(z)>4?6.86:3.96
 for(let h of [.46,.99])r(-W/2,y+h,z,W/2,y+h,z,.032,'rust')
 for(let i=0;i<=14;i++){let X=W*(i/14-.5);r(X,y,z,X,y+.99,z,.018,'steel')}
 s(0,y+.48,z,W,1,.08)
 }
 for(let X of [-3.43,3.43]){
 wall(X,y+.45,end,.075,.93,1.64,'rust')
 if(j)wall(-2.72,y+.47,3.025,1.43,.96,.075,'steel')
 }
 for(let X of [-2,2]){
 wall(X,4.55,k*4.56,.17,9.1,.17,'concrete')
 for(let h of [1,2,3,4,5,6,7,8])r(X+.16,h,k*4.53,X+.16,h+1,k*4.53,.067,'rust')
 }
 b(0,y-.27,end,1.4,.09,.18,'steel');r(-.61,y-.34,end,.61,y-.34,end,.025,glow(0xb7fff2,4))
 light(0,y-.44,end,0x9debe3,5,6)
 }
 light(-2.1,4,-4.6,0xffbb78,4.4,5);light(2.2,7,4,0xffc884,5,5)
 for(let z of [-5.6,5.6])for(let j=0;j<8;j++)r(-4,2.78+j*.088,z,4,2.78+j*.088,z,.033+R()*.039,j%2?'steel':'rust')
}
