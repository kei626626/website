// Grilled service balconies, patch repairs and drainage.
export function details({box:b,rod:r,rnd:R,solid,ball}){
 for(let s of [-1,1])for(let j=0;j<3;j++){
  let y=[3.13,6.19,9.31][j],x=(j===1?-1:1)*s*1.72,z=s*5.19,w=3.62,m=j===1?0x385a51:'rust'
  b(x,y,s*5.56,w+.22,.122,1.02,'concrete')
  b(x,y+2.37,s*5.56,w+.23,.044,1.09,'steel',s*.105)
  for(let k=0;k<=18;k++){
   let xx=x+(k-9)*w/18
   b(xx,y+1.2,z,.022,2.32,.019,m)
   if(k===18)break
   for(let h of [.29,1.92]){
    r(xx,y+h,z,xx+.101,y+h+.163,z,.009,m)
    r(xx+.101,y+h+.163,z,xx+.202,y+h,z,.009,m)
   }
  }
  for(let h of [.14,.29,.79,.95,1.91,2.17,2.28])b(x,y+h,z,w,.026,.031,m)
  for(let a of [-1,1]){
   let xx=x+a*w/2
   for(let i=0;i<4;i++)b(xx,y+1.16,z+s*i*.2,.024,2.29,.024,m)
   r(xx,y-.49,s*5.96,xx,y-.05,z,.035,'rust')
  }
  for(let k=0;k<4;k++){
   let u=x-1.34+k*.76
   if(R()<.52){
    b(u,y+.31,s*5.56,.59,.51,.43,'wood')
    b(u,y+.57,s*5.56,.078,.012,.44,0xb6a576)
   }else{
    r(u,y+.08,s*5.54,u,y+.4,s*5.54,.174,k%2?0x873e29:0x55756a,14)
    for(let l=0;l<10;l++){
     let v=u+R()*.39-.195,h=y+.46+R()*.39,Z=s*(5.43+R()*.2)
     r(u,y+.39,s*5.54,v,h,Z,.008,0x324425);ball(v,h,Z,.052,.106,.041,l%2?0x405733:0x657046)
    }
   }
  }
 }
 for(let [x,z] of [[-.51,13.7],[.53,8.63],[-.45,-10.71],[.76,2.14],[3.4,-15.56]]){
  b(x,.006,z,.414,.016,.665,'rust')
  b(x,.015,z,.367,.005,.617,0x121514)
  for(let i=-6;i<=6;i++)b(x,.019,z+i*.045,.375,.016,.018,'steel')
  b(x,.02,z,.028,.014,.618,'rust')
 }
 for(let z of [6.52,9.26,12.18,15.61,-6.39,-9.39,-12.61]){
  let x=R()*.35-.175
  for(let i=0;i<3;i++){
   let dx=R()*.16-.08
   r(x-1.23+.82*i,.001,z+dx,x-.41+.82*i,.001,z,.008,0x2b2a25,5)
  }
 }
 // Box duct with rolled seams and independent looms below the mains.
 for(let s of [-1,1]){
  let length=s>0?11.9:7.97
  b(-1.04,2.44,s*(6+length/2),.42,.25,length,'steel')
  for(let i=0;i<length;i+=1.34)b(-1.04,2.44,s*(6+i),.45,.282,.037,'rust')
  for(let i=0;i<12;i++){
   let X=R()*.91+.29,h=R()*.22+2.38,o=R()*.2
   let point=u=>[X+Math.sin(u*5.9+o)*.21,h-Math.abs(Math.sin(u*11.5))*(.11+o),s*(6+u*length)]
   for(let j=0;j<55;j++)r(...point(j/55),...point((j+1)/55),i%3?.011:.018,i%4?0x1b1c1a:0x4a3830,5)
  }
 }
}
