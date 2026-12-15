import * as T from 'three';

// A shared fabric mesh, with wind strength tapering to zero at the clothesline.
function washing(scene,R) {
  const p=[],c=[],wind=[],idx=[];
  const picks=[0xbdc0ae,0x8c4740,0xb99071,0x425c72,0xbcb9b4,0x5f807c,0x394951,0x7b716c,0x8e9ba8];
  function hang(origin,axis,scale) {
    const color=new T.Color(picks[Math.floor(R()*picks.length)]),style=R(),phase=R()*6.28,stripe=R()<.21;
    function sheet(x0,y0,w,h,arm=0) {
      let start=p.length/3;
      for(let j=0;j<=8;j++) for(let i=0;i<=12;i++) {
        const u=i/12,v=j/8,a=x0+u*w+arm*.06*v,b=y0+v*h;
        const x=(a+.022*Math.sin(b*7+phase)*b)*scale,y=(-b-.02*Math.sin(u*Math.PI)-v*.013*Math.sin(10*u+phase))*scale;
        const z=(.023*Math.cos(33*a+phase+b*2)+.018*Math.sin(17*a+phase+b*3)+b*b*.06)*scale;
        p.push(origin[0]+x*axis[0]-z*axis[2],origin[1]+y,origin[2]+x*axis[2]+z*axis[0]);
        let shade=(.73+.13*Math.sin(a*33+phase+b*2)+.14*v)*(stripe&&j%3===1?.53:1)*(i===0||i===12||j===8?.79:1);
        c.push(color.r*shade,color.g*shade,color.b*shade);
        wind.push(b*b,phase,axis[0],axis[2]);
        let k=start+j*13+i;
        if(i&&j)idx.push(k-14,k-13,k,k,k-1,k-14);
      }
    }
    if(style<.47){sheet(-.225,0,.45,.635);sheet(-.355,.008,.14,.24,-1);sheet(.215,.008,.14,.24,1)}
    else if(style<.71){sheet(-.19,0,.38,.24);sheet(-.19,.22,.173,.62,-.25);sheet(.017,.22,.173,.61,.25)}
    else sheet(-.24,0,.48,.49+R()*.46);
  }
  function finish() {
    const g=new T.BufferGeometry(), m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1});
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.setAttribute('sway',new T.Float32BufferAttribute(wind,4));g.setIndex(idx);g.computeVertexNormals();
    const clock={value:0};
    m.onBeforeCompile=s=>{s.uniforms.waTime=clock;s.vertexShader='uniform float waTime; attribute vec4 sway;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      transformed.xz+=vec2(-sway.w,sway.z)*sway.x*(.075*sin(waTime*1.7+sway.y+position.y)+.025*sin(waTime*3.1+position.y*8.));`)};
    const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;mesh.onBeforeRender=()=>clock.value=performance.now()*.001;scene.add(mesh);
  }
  return {hang,finish};
}

// Backlit wired glass, fabric curtains, silhouettes, dirt and failing putty.
function glazing(R) {
  return [0xffc183,0xffdb9b,0x9ed2bd,0xeea962,0x547176,0x243438,0x465055,0x37403f].map((t,k)=>{
    const f=document.createElement('canvas');f.width=384;f.height=256;
    const ctx=f.getContext('2d');
    let grad=ctx.createRadialGradient(190+R()*115,58,5,175,70,240);
    grad.addColorStop(0,'#fff');grad.addColorStop(.55,'#c8c9c5');grad.addColorStop(1,'#656566');
    ctx.fillStyle=grad;ctx.fillRect(0,0,384,256);
    for(let j=0;j<8;j++){
      ctx.fillStyle='rgba(16,22,26,'+(.15+R()*.3)+')';ctx.fillRect(R()*365,140+R()*100,8+R()*66,140)
    }
    for(let x=0;x<384;x++){
      if((x>100&&x<297)&&k%3)continue;
      ctx.fillStyle='rgba(28,25,22,'+(.39+.12*Math.sin(x*.19)+.12*Math.sin(x*.28)+R()*.08)+')';ctx.fillRect(x,0,1,240)
    }
    for(let i=0;i<7600;i++){
      ctx.fillStyle=R()<.6?'#1c23241b':'#fefee717';ctx.fillRect(R()*385,R()*256,1+2*R(),1+5*R())
    }
    for(let i=0;i<23;i++){
      ctx.fillStyle='#1a211c16';ctx.fillRect(R()*380,0,1+3*R(),R()*218)
    }
    ctx.fillStyle='#292b2a';ctx.fillRect(0,51,384,6);
    for(let x=0;x<385;x+=k%2?96:128)ctx.fillRect(x-4,0,8,256);
    const tex=new T.CanvasTexture(f);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return new T.MeshStandardMaterial({color:t,map:tex,emissive:t,emissiveMap:tex,emissiveIntensity:k<4?1.58:.13,roughness:.36,metalness:.17});
  })
}
export function facades(a) {
  const {scene,box,rod,rnd:R}=a,cloth=washing(scene,R),windows=glazing(R);
  const pick=l=>l[Math.floor(R()*l.length)],metal=0x364041,black=0x161d1c,cream=0xaaa694,wire=0x202325;
  const fans=[], blade=new T.BoxGeometry(.038,.272,.018), rotorMat=new T.MeshStandardMaterial({color:0x75776c});
  function face(x,z,dx,dz,width,n,alley=false) {
    const P=(u,v,d)=>[x+dx*u-dz*d,v,z+dz*u+dx*d];
    const B=(u,y,d,w,h,t,m)=>box(...P(u,y,d),dx?w:t,h,dx?t:w,m);
    const L=(u,y,d,U,Y,D,r,m)=>rod(...P(u,y,d),...P(U,Y,D),r,m,6);
    let left=0;
    for(let s=0;s<n;s++){
      const span=s===n-1?width-left:(width-left)/(n-s)+R()*.55-.275,
        mid=left+span/2,level=2.58+R()*.4,top=alley?Math.floor(7+R()*5):Math.floor(10+R()*3),height=3.05+level*top,
        finish=pick(['plaster','concrete','jade','plaster','brick','concrete']),out=R()*(alley?.32:.69),join=left+.088,
        pipe=pick(['rust','steel',0x78776a]),jamb=pick([cream,metal,'rust',0x819088]),base=R()*.03;
      let prev;
      for(let floor=0;floor<top;floor++){
        const y=3.05+level*floor,high=y>9.2,d=high?out+R()*.13:base,h=level,windowWidth=span*(.52+R()*.31),
        u=mid+(R()-.5)*(span-windowWidth-.42),v=y+.79+R()*.21,wh=1.14+R()*.45,
        balcony=high&&!alley&&R()<.41,reach=balcony?.66+R()*.53:.14,
        wall=R()<.8?finish:pick(['concrete','tile','plaster']),frame=R()<.7?jamb:metal;
        B(mid,y+h/2,d-.52,span+.006,h,1.04,wall);
        B(mid,y+.077,d+reach/2-.04,span+.015,.154,reach+.08,'concrete');
        B(mid,y+.18,d+.012,span,.056,.034,metal);
        B(join,y+h/2,d+.023,.154,h,.067,'concrete');
        if(R()<.085&&floor>0){
          for(let j=0;j<3;j++)B(mid,y+1.35+j*.073,d+.03,span*.36,.05,.07,black)
        }else{
          B(u,v+wh/2,d+.022,windowWidth+.13,wh+.12,.062,black);
          const glass=R()<.38?pick(windows.slice(0,4)):pick(windows.slice(4));
          B(u,v+wh/2,d+.058,windowWidth,wh,.035,glass);
          if(!alley && floor<3 && glass.emissiveIntensity>1)
            a.light?.(...P(u,v+wh*.57,d+.39),glass.color.getHex(),1.62,3.25);
          B(u,v-.06,d+.085,windowWidth+.2,.095,.15,'concrete');
          for(let edge of [-1,1])B(u+edge*windowWidth/2,v+wh/2,d+.077,.054,wh+.04,.064,frame);
          B(u,v+wh,d+.082,windowWidth+.13,.059,.083,frame);
          if(R()<.68||floor<3) {
            const bars=Math.floor(windowWidth/(high?.179:.128)),depth=balcony&&R()<.45?reach:.127;
            for(let j=0;j<=bars;j++)B(u-windowWidth/2+j*windowWidth/bars,v+wh/2,d+depth,.015,wh+.045,.017,frame);
            for(let j of [.18,.82])B(u,v+wh*j,d+depth,windowWidth+.055,.027,.03,frame);
          }
        }
        if(balcony){
          B(mid,y+1.013,d+reach-.037,span,.049,.047,'rust');
          B(mid,y+.33,d+reach-.037,span,.042,.04,metal);
          for(let j=0;j<15;j++) B(left+span*j/14,y+.55,d+reach-.037,.027,.91,.025,metal);
          for(let j of [-1,1]){
            B(mid+j*(span/2-.027),y+1.013,d+reach*.5,.04,.045,reach,'rust');
            L(mid+j*span*.39,y-.49,d,mid+j*span*.39,y-.03,d+reach*.82,.032,metal);
          }
          if(R()<.54)B(mid-.25,y+.49,d+reach-.064,span*.68,.62,.026,pick(['jade','shutter','rust']));
          B(mid-.43,y+.372,d+.38,.47,.46,.39,'wood');
        }
        if(high&&R()<.39){
          const canopy=alley?.43:.49+R()*.58;
          B(u,v+wh+.14,d+canopy/2,windowWidth+.28,.058,canopy,pick(['jade','rust','steel']));
          for(let sign of [-1,1])L(u+sign*windowWidth*.41,v+wh-.24,d,u+sign*windowWidth*.41,v+wh+.11,d+canopy*.91,.017,'rust')
        }
        if(high&&R()<.46){
          const r=d+reach+.43,yy=y+1.94;
          for(let e of [-1,1])L(mid+e*span*.41,yy,d,mid+e*span*.41,yy,r+.075,.018,'steel');
          L(mid-span*.42,yy,r,mid+span*.42,yy,r,.013,'wood');
          const count=2+Math.floor(R()*3);
          for(let i=0;i<count;i++)cloth.hang(P(mid+(i-(count-1)/2)*.62,yy,r),[dx,0,dz],.74+R()*.25);
        }
        if((high||alley)&&R()<.52){
          const ac=mid+(R()<.5?-1:1)*(span*.5-.58),acY=y+.51,acD=d+.26;
          B(ac,acY,acD,.79,.48,.46,pick([cream,0x819088,0x948976]));
          B(ac,acY,acD+.24,.707,.395,.032,metal);
          L(ac-.125,acY,acD+.25,ac-.125,acY,acD+.27,.185,black);
          if(floor<6) {
            fans.push([...P(ac-.125,acY,acD+.284),Math.atan2(-dz,dx),6+R()*8]);
          }
          for(let j=0;j<8;j++)B(ac,acY-.17+j*.049,acD+.296,.69,.013,.017,cream);
          B(ac+.103,acY,acD+.295,.035,.38,.02,cream);
          for(let j of [-1,1])B(ac+j*.303,acY-.27,acD,.043,.059,.55,'rust');
        }
        // Pipe collars and offset elbows follow the irregular wall steps.
        const drain=left+.17,dd=d+.104;
        L(drain,y,dd,drain,y+h,dd,.053,pipe);
        if(floor)L(drain,y,dd,drain,y,prev,.052,pipe);
        prev=dd;
        for(let j of [.27,1.83])L(drain,y+j,dd,drain,y+j+.066,dd,.068,'rust');
        L(drain+.105,y,dd-.01,drain+.105,y+h,dd-.01,.019,wire);
        if(R()<.58)L(drain,y+.53,dd,mid,y+.53,dd,.022,pipe);
      }
      B(mid,height+.19,out-.1,span,.38,.23,'concrete');
      L(mid,height,out,mid,height+1.5+R()*2.6,out,.019,metal);
      left+=span;
    }
  }
  face(-4,-6,1,0,8,2);face(4,6,-1,0,8,3);
  face(-4,6,0,-1,12,4);face(4,-6,0,1,12,4);
  for(const [lo,hi] of [[6,18],[-14,-6]]){
    face(-1.6,hi,0,-1,hi-lo,Math.round((hi-lo)/3),true);
    face(1.6,lo,0,1,hi-lo,Math.round((hi-lo)/3),true);
  }
  // Domestic drying lines hung from neighbouring flats, below the high crossings.
  for(const [y,z,offset,positions] of [[5.88,-1.39,.91,[-2.65,-1.95,-1.21,-.5,1.53,2.18]],[8.83,2.36,-1.21,[-2.96,-2.27,.23,.94,1.81,2.5]],[10.04,-3.4,1.6,[-2,-1.3,-.62,1.34,2.1,2.86]]]){
    let point=x=>[x,y-.315*(1-x*x/16),z+x*offset/8]
    for(let i=-8;i<8;i++)rod(...point(i*.5),...point((i+1)*.5),.012,wire)
    for(let x of positions){
      cloth.hang(point(x),[1,0,offset/8],.78+R()*.24)
      for(let j of [-.12,.12]){let [a,b,c]=point(x+j);box(a,b,c,.026,.089,.023,'wood')}
    }
  }
  for(let side of [-1,1])for(let i=0;i<4;i++){
    let z=side*(i*2.69-4.2),y=8.91-(i%2)*2.8,x=side*3.71
    box(x,y,z,.56,.5,.84,0x948e78);box(x-side*.281,y,z,.025,.415,.756,metal)
    fans.push([x-side*.31,y,z+.074,-side*Math.PI/2,8+R()*5])
    for(let h=-4;h<=4;h++)box(x-side*.34,y+h*.045,z,.024,.012,.78,0xa49f8e)
    for(let j of [-.28,.28]){box(x,y-.284,z+j,.68,.054,.05,'rust');rod(x-side*.25,y-.3,z+j,side*4,y-.62,z+j,.026,'rust')}
    rod(x,y+.26,z-.34,x,y+.69,z-.34,.029,'steel');rod(x,y+.69,z-.34,side*4,y+.69,z-.34,.031,'steel')
  }
  for(let i=0;i<16;i++){
    let z=R()*6-3,h=6.72+R()*4.2,sag=.46+R()*1.24,end=R()*3-1.5
    let at=u=>[-4+u*8,h-sag*4*u*(1-u),z+u*end]
    for(let j=0;j<14;j++)rod(...at(j/14),...at((j+1)/14),i%3?.009:.019,wire,5)
  }
  cloth.finish();
  const rotors=new T.InstancedMesh(blade,rotorMat,3*fans.length),dummy=new T.Object3D();
  rotors.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(rotors);
  function spin(t){
    let id=0;
    for(const [x,y,z,yaw,speed] of fans){
      dummy.position.set(x,y+Math.sin(t*42+speed)*.002,z);
      for(let k=0;k<3;k++) {
        dummy.rotation.set(0,yaw,t*speed+k*Math.PI/3,'YXZ');
        dummy.updateMatrix();
        rotors.setMatrixAt(id++,dummy.matrix);
      }
    }
    rotors.instanceMatrix.needsUpdate=true;
  }
  spin(0);
  a.animate(spin);
  // Suspended services and narrow steel crossings between later additions.
  for(const [y,z] of [[13.55,-3.85],[21.47,2.34],[28.1,-1.26]]){
    box(0,y,z,8.04,.121,1.04,'concrete');
    for(let e of [-1,1]){
      box(0,y-.095,z+.483*e,8,.178,.076,'rust');
      for(let i=0;i<17;i++)box(i*.5-4,y+.57,z+.483*e,.025,1.1,.025,'steel');
      for(let j of [.54,1.08])box(0,y+j,z+.483*e,8,.033,.033,'rust');
      rod(-4,y-.22,z+.52*e,4,y-.22,z+.52*e,.068,'steel');
      rod(e*3.92,y-1.29,z+.43,e*2.44,y-.11,z+.43,.057,'rust');
    }
  }
  for(let j=0;j<15;j++){
    const start=10.71+R()*18,end=start+R()*2-1,l=-5+R()*10,r=-5+R()*10;
    for(let k=0;k<2+R()*3;k++) {
      const sag=.29+R()*1.17;
      const point=f=>[8*f-4,start+f*(end-start)-4*sag*f*(1-f),l+f*(r-l)+k*.058];
      for(let i=0;i<12;i++)rod(...point(i/12),...point((i+1)/12),.009+(.005*(k%2)),wire,5)
    }
  }
}
