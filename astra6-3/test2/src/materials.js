import a0 from './tex/concrete.jpg';import p0 from './tex/concreteP.jpg';
import a1 from './tex/plaster.jpg';import p1 from './tex/plasterP.jpg';
import a2 from './tex/jade.jpg';import p2 from './tex/jadeP.jpg';
import a3 from './tex/tile.jpg';import p3 from './tex/tileP.jpg';
import a4 from './tex/rust.jpg';import p4 from './tex/rustP.jpg';
import a5 from './tex/steel.jpg';import p5 from './tex/steelP.jpg';
import a6 from './tex/wood.jpg';import p6 from './tex/woodP.jpg';
import a7 from './tex/floor.jpg';import p7 from './tex/floorP.jpg';
import a8 from './tex/brick.jpg';import p8 from './tex/brickP.jpg';
import a9 from './tex/shutter.jpg';import p9 from './tex/shutterP.jpg';
import a10 from './tex/steps.jpg';import p10 from './tex/stepsP.jpg';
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
    concrete: make(a0,p0,3.8,0.0,1.1),
    plaster: make(a1,p1,3.1,0,0.85),
    jade: make(a2,p2,2.9,0.02,1),
    tile: make(a3,p3,1.8,0.04,1.15),
    rust: make(a4,p4,1.55,0.45,0.68),
    steel: make(a5,p5,1.6,0.69,0.44),
    wood: make(a6,p6,2.1,0,0.67),
    floor: make(a7,p7,4.8,0.03,1.2),
    brick: make(a8,p8,2.1,0.0,1.55),
    shutter: make(a9,p9,1.95,0.38,0.85),
    steps: make(a10,p10,2.1,0.0,1.3),
  };
}
