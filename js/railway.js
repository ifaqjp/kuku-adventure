// A fold-out railway along the book's lower margin. Batch the cut pieces
// by moving part so the ties, roof seams and trim cost no extra draw calls.
import * as T from '../vendor/three.module.min.js';
import { paperMaterial } from '../lib/paperkit-3d.js';

const red = '#c33931', wood = '#774232', milk = '#fff1c8', teal = '#206557';
const brass = '#ffbf49', coal = '#32414b', ink = '#25353d';

function batch(material, build) {
  const buffers = {position: [], normal: [], color: [], uv: []};
  function cut(shape, color, x, y, z, tilt = 0, roll = 0) {
    shape.rotateX(tilt).rotateZ(roll).translate(x, y, z);
    const {position, normal, uv} = shape.attributes;
    const c = new T.Color(color);
    for (const i of shape.index.array) {
      buffers.position.push(position.getX(i), position.getY(i), position.getZ(i));
      buffers.normal.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      buffers.uv.push(uv.getX(i), uv.getY(i));
      buffers.color.push(c.r, c.g, c.b);
    }
    shape.dispose();
  }
  build(
    (color,x,y,z,w,h,d,roll) => cut(new T.BoxGeometry(w,h,d),color,x,y,z,0,roll),
    (color,x,y,z,r,h,tilt,roll,top=r,n=16) =>
      cut(new T.CylinderGeometry(top,r,h,n),color,x,y,z,tilt,roll)
  );
  const geo = new T.BufferGeometry();
  for (const [name, values] of Object.entries(buffers)) {
    geo.setAttribute(name, new T.Float32BufferAttribute(values, name === 'uv' ? 2 : 3));
  }
  const mesh = new T.Mesh(geo,material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function makeRailway(paper) {
  const root = new T.Group(), train = new T.Group();
  root.position.set(0,.82,8.33);
  root.scale.y=0;
  const stock = paperMaterial({vertexColors:true, normalMap:paper.normalMap, normalScale:.4});
  const side = Math.PI/2;
  const stop = batch(stock,(box, round)=>{
    box('#b29a78',0,.026,0,24,.05,1.18);
    for(let i=-31;i<=31;i++) box(wood,.375*i,.068,0,.15,.072,1.08);
    for(const s of [-1,1]) box(coal,0,.13,s*.344,23.95,.065,.08);
    // Timber station and a folded, ribbed roof with a little clock.
    const x=-4.7;
    box(wood,x,.12,-1.83,4.55,.24,2.08);
    box('#dba872',x,.26,-1.83,4.65,.09,2.12);
    box(milk,x,1.05,-2.02,2.65,1.5,1.3);
    for(let i=0;i<6;i++) box(milk,x,1.85+i*.124,-2.02,2.54-i*.41,.13,1.29);
    for(const s of [-1,1]){
      box(wood,x+1.27*s,1.05,-1.35,.127,1.5,.11);
      box(teal,x+.85*s,1.08,-1.33,.58,.83,.1);
      box(milk,x+.85*s,1.08,-1.236,.055,.69,.04);
      box(milk,x+.85*s,1.12,-1.236,.48,.052,.04);
      box(red,x+.79*s,2.14,-1.96,1.93,.125,1.91,-s*.56);
      for(let i=0;i<8;i++) box('#a5312a',x+.805*s,2.196,-1.08-i*.25,1.91,.04,.036,-s*.56);
      box(milk,x+.79*s,2.126,-.984,1.94,.115,.06,-s*.56);
    }
    box(teal,x,.916,-1.31,.77,1.24,.13);
    box(wood,x,1.717,-1.29,2.76,.134,.178);
    round(wood,x,2.083,-1.31,.311,.12,side);
    round(milk,x,2.083,-1.23,.252,.05,side);
    box(coal,x,2.15,-1.188,.036,.174,.03);
    box(coal,x+.065,2.02,-1.188,.035,.181,.03,.84);
    // Layered paper firs and a platform signal.
    for(const [tx,z,h] of [[-6.65,-2.4,2.18],[-6.4,-1.79,1.36],[-2.94,-2.13,1.66],[6.33,-1.63,1.93],[5.68,-1.41,1.24]]){
      const y=tx<0?.3:0;
      round(wood,tx,y+h*.17,z,.078,h*.34);
      for(let i=0;i<3;i++) round([teal,'#54844f','#8bb446'][i],tx,y+h*(.392+.195*i),z,h*(.295-.047*i),h*.444,0,0,0,7);
    }
    box(coal,4.95,.98,-1.06,.09,1.96,.10);
    box(milk,4.95,.12,-1.06,.38,.24,.37);
    box(ink,4.95,1.87,-1.06,.43,.79,.31);
    round('#9b4434',4.95,2.04,-.895,.128,.07,side);
    round('#a1ee62',4.95,1.71,-.895,.128,.07,side);
  });
  const light = stock.clone();
  light.emissive.set('#ffaf3b');
  const windows = batch(light,(box)=>{
    for (const s of [-1,1]) box(brass,-4.7+.85*s,1.08,-1.264,.45,.66,.04);
    box('#ffc65c',-4.7,1.17,-1.23,.55,.54,.055);
  });
  const headlamp = batch(light,(_,round)=>round(milk,4.618,1.039,0,.181,.131,0,side));
  root.add(windows);
  train.add(headlamp);
  const engine = batch(stock,(box,round)=>{
    // Coach, coupling, cab, boiler and flared smokestack.
    box(coal,1.23,.49,0,6.12,.14,.56);
    box(teal,0,.996,0,3.57,1.08,.92);
    box(milk,0,1.533,0,3.75,.092,1.01);
    box('#29474a',0,1.638,0,3.82,.123,1.11);
    box(red,3.31,.584,0,2.77,.238,.96);
    box(red,2.58,1.16,0,1.13,1.15,.916);
    box(ink,2.58,1.2,0,.768,.704,.948);
    box(brass,2.58,1.2,0,.086,.719,.977);
    box(milk,2.58,1.7,0,1.25,.072,1.04);
    box(teal,2.58,1.821,0,1.427,.17,1.16);
    round(coal,3.83,1.038,0,.423,1.494,0,side);
    for(const x of [3.19,3.76,4.51]) round(brass,x,1.038,0,.443,.074,0,side);
    round(brass,3.54,1.483,0,.164,.25);
    round(ink,4.22,1.644,0,.157,.543,0,0,.244);
    round(red,4.22,1.931,0,.263,.096);
    box(wood,4.81,.478,0,.17,.17,1.06);
  });
  train.add(engine);
  const wheel = batch(stock,(box,round)=>{
    round(ink,0,0,0,.27,.104,side);
    round(red,0,0,.058,.213,.052,side);
    for(let j=0;j<4;j++) box(brass,0,0,.09,.033,.388,.021,j*Math.PI/4);
    round(milk,0,0,.115,.08,.06,side);
  });
  const axles=[];
  for(const x of [-1.42,-.848,.848,1.42,2.38,3.08,3.78,4.41]) {
    for(const s of [-1,1]) {
      const axle=new T.Object3D();
      axle.position.set(x,.431,s*.355);
      axle.rotation.y=s<0?Math.PI:0;
      axles.push(axle);
    }
  }
  const wheels=new T.InstancedMesh(wheel.geometry,stock,axles.length);
  wheels.frustumCulled=false;
  train.add(wheels);
  // Three small puffs drift away as the engine brakes.
  const steam=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshLambertMaterial({color:milk,flatShading:true}),3);
  steam.frustumCulled=false;
  train.add(steam);
  const puff=new T.Object3D();
  const board=document.createElement('canvas');
  board.width=768; board.height=206;
  const ctx=board.getContext('2d');
  const tex=new T.CanvasTexture(board);
  tex.colorSpace=T.SRGBColorSpace;
  const plaque=new T.Mesh(new T.PlaneGeometry(3.34,.897),new T.MeshBasicMaterial({map:tex}));
  plaque.position.set(0,1.015,.47);
  train.add(plaque);
  root.add(stop,train);
  let trip=null, progress=0, label='';
  function letter(text){
    if(text===label)return;
    label=text;
    ctx.fillStyle=milk;ctx.fillRect(0,0,768,206);
    ctx.strokeStyle='#c98936';ctx.lineWidth=8;ctx.strokeRect(12,12,744,182);
    ctx.font='900 128px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#183d39';ctx.fillText(label,384,112,697);
    tex.needsUpdate=true;
  }
  return {
    root, train,
    arrive(fact){
      trip=fact;
      letter(fact.a+' × '+fact.b+' = '+fact.ans);
      progress=0;
    },
    update(dt,open,dan,arriving){
      if(!arriving)trip=null;
      root.scale.y=T.MathUtils.damp(root.scale.y,open?1:0,14,dt);
      root.visible=root.scale.y>.008;
      if(!root.visible)return;
      if(!trip)letter(dan+' のだん');
      progress=Math.min(1,progress+dt/1.72);
      const u=progress*progress*(3-2*progress);
      const x=trip ? -7+7*u : .24;
      train.position.x=x;
      light.emissiveIntensity=dan===9?1.35:.16;
      axles.forEach((axle,i)=>{
        axle.rotation.z=-Math.sign(axle.position.z)*x/.27;
        axle.updateMatrix();
        wheels.setMatrixAt(i,axle.matrix);
      });
      wheels.instanceMatrix.needsUpdate=true;
      steam.visible=!!trip && progress<1;
      if(steam.visible){
        for(let i=0;i<3;i++){
          const age=(progress*2+i/3)%1;
          puff.position.set(4.22-.76*age,2.03+1.21*age,0);
          puff.scale.setScalar((.1+.19*age)*Math.sin(age*Math.PI)*Math.min(1,6*(1-progress)));
          puff.updateMatrix();
          steam.setMatrixAt(i,puff.matrix);
        }
        steam.instanceMatrix.needsUpdate=true;
      }
    },
  };
}
