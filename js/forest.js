// Stacked watercolour stock, 0.055-unit cut edges. Warm side light, sage
// undergrowth, persimmon roofs and indigo details on the two friends.
import * as THREE from '../vendor/three.module.min.js';
import { makeCard } from '../lib/paperkit-3d.js';
import { rng } from '../lib/paperkit-2d.js';

const tau = Math.PI * 2;
function oval(g, x, y, w, h, color, angle = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, w, h, angle, 0, tau);
  g.fill();
}
function ellipse(rx, ry, cy = ry) {
  return Array.from({ length: 48 }, (_, i) => [rx * Math.cos(i * tau / 48), cy + ry * Math.sin(i * tau / 48)]);
}
function piece(paper, shape, paint, seed) {
  return makeCard(shape, { paper, paint, thickness: 0.055, edgeWidth: 0.027, folds: [], seed, pxPerUnit: 94, contact: null });
}
function add(parent, part, x, y, z) {
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

export function makeKero(paper, scale) {
  const root = new THREE.Group();
  const bodyGroup = add(root, new THREE.Group(), 0, 0, 0);
  const puppet = add(bodyGroup, new THREE.Group(), 0, 0.055, 0.16);
  puppet.scale.setScalar(scale);
  puppet.rotation.x = -0.18;
  const yellow = '#f9cd55', green = '#79ad48', dark = '#29231c', cream = '#fff2c9';
  const plain = color => P => P.fill(color);
  const torso = piece(paper, ellipse(.92,.9), P => {
    P.gradient('#568732', green, 0);
    P.layer(g => oval(g,0,.69,.64,.64,cream),cream);
    P.layer(g => oval(g,0,1.12,.9,.22,'#277581'),'#277581');
    P.draw(g => {
      for (let i=-3;i<=3;i++) oval(g,i*.22,1.09,.035,.036,cream);
      oval(g,0,.91,.17,.17,'#a65a2f');
      oval(g,0,.94,.15,.15,yellow);
      oval(g,-.04,.98,.045,.04,cream);
    });
  }, 21);
  add(puppet,torso,0,0,0);
  const head = add(puppet,new THREE.Group(),0,1.19,.12);
  const face = piece(paper,ellipse(1.37,.87), P => {
    P.gradient('#72a13d','#a2c65c',0);
    P.layer(g => oval(g,0,.51,1.22,.51,cream),cream);
    P.draw(g => {
      for (const d of [-1,1]) {
        oval(g,d*.89,.66,.205,.116,'#ed8b62');
        oval(g,d*.13,.96,.036,.046,'#4d6436');
        for (let i=0;i<3;i++) oval(g,d*(1.11+i*.076),.95+i%2*.09,.031,.038,'#538645');
      }
    });
  },22);
  add(head,face,0,0,0);
  const normalEyesGroup = add(head,new THREE.Group(),0,0,0);
  const happyEyesGroup = add(head,new THREE.Group(),0,0,0);
  happyEyesGroup.visible = false;
  const pupils = [], arms = [];
  for (const d of [-1,1]) {
    const x = .716*d;
    const eye = piece(paper,ellipse(.54,.57),P=>{
      P.fill('#86b54b');
      P.layer(g=>oval(g,0,.55,.437,.47,cream),cream);
    },23);
    add(head,eye,x,.81,.079);
    const pupil = piece(paper,ellipse(.308,.344),P=>{
      P.fill(dark);
      P.draw(g=>{
        oval(g,-.09,.48,.098,.104,'#fffefa');
        oval(g,.097,.25,.048,.047,cream);
      });
    },24);
    add(normalEyesGroup,pupil,x,1.04,.16);
    pupils.push({group:pupil,baseX:x,baseY:1.04,maxShift:.088});
    const line = new THREE.Mesh(new THREE.TorusGeometry(.23,.043,6,22,Math.PI),new THREE.MeshBasicMaterial({color:dark}));
    add(happyEyesGroup,line,x,1.30,.16);
    const foot = piece(paper,ellipse(.53,.226),P=>{
      P.fill('#518337');
      P.draw(g=>{for(let i=-1;i<2;i++)oval(g,i*.25,.18,.117,.18,'#aaca57',i*.16);});
    },26);
    add(puppet,foot,d*.78,.01,.154);
    const joint=add(puppet,new THREE.Group(),d*.8,.89,.095);
    const arm=piece(paper,[[-.15,0],[.15,0],[.19,.46],[.31,.68],[.26,.79],[.14,.78],[.08,.94],[-.06,.97],[-.13,.8],[-.25,.86],[-.32,.74],[-.19,.43]],P=>{
      P.gradient('#659937','#a4c954',0);
      P.draw(g=>oval(g,0,.68,.12,.13,'#c1d978'));
    },27);
    arm.rotation.z=-d*2.42;
    joint.add(arm);
    arms.push(joint);
  }
  const smileMesh=add(head,new THREE.Mesh(new THREE.TorusGeometry(.48,.035,6,28,Math.PI*.56),new THREE.MeshBasicMaterial({color:dark})),0,.942,.067);
  smileMesh.rotation.z=Math.PI*1.22;
  const openMouth=piece(paper,[[-.4,.32],[.4,.32],[.34,.14],[.2,.032],[0,0],[-.2,.032],[-.34,.14]],P=>{
    P.fill('#632f2c');
    P.draw(g=>oval(g,0,.02,.26,.13,'#f38b72'));
  },28);
  add(head,openMouth,0,.36,.08);
  openMouth.visible=false;
  return {root,bodyGroup,head,pupils,normalEyesGroup,happyEyesGroup,smileMesh,openMouth,leftArm:arms[0],rightArm:arms[1],waveTime:0,scale};
}

// A basket is read from the front. Each mushroom is an independent hinged cutout.
export function basketParts(paper) {
  const basket = piece(paper,[[-1.08,.44],[-1.04,.57],[1.04,.57],[1.08,.44],[.79,.035],[.63,0],[-.63,0],[-.79,.035]],P=>{
    P.gradient('#90512f','#d69a55',0);
    P.draw(g=>{
      for (let i=-7;i<=7;i++) {
        for (let j=0;j<3;j++) {
          g.fillStyle=(i+j)%2 ? '#d59854':'#f0bb70';
          g.fillRect(i*.148,.055+j*.119,.125,.09);
        }
      }
      g.fillStyle='#835030'; g.fillRect(-1.09,.4,2.18,.178);
      g.fillStyle='#f6d596'; g.fillRect(-1.07,.48,2.14,.07);
      oval(g,0,.26,.24,.204,'#326d66');
      oval(g,0,.26,.1,.095,'#ffdb83');
    });
  },32);
  const shroom = piece(paper,[[-.115,0],[.115,0],[.094,.225],[.249,.245],[.23,.39],[.136,.514],[0,.554],[-.136,.514],[-.23,.39],[-.249,.245],[-.094,.225]],P=>{
    P.fill('#fff3cb');
    P.draw(g=>{
      g.fillStyle='#c6452d';g.fillRect(-.26,.225,.52,.34);
      oval(g,-.095,.38,.052,.052,creamInk);
      oval(g,.067,.452,.039,.039,creamInk);
      oval(g,.11,.312,.048,.04,creamInk);
    });
  },34);
  return {basket,shroom};
}
const creamInk='#fff1cf';

export function grove(paper, seed) {
  const rand=rng(seed);
  const group=new THREE.Group();
  const tones=['#315d4a','#588044','#90a64f','#37765c','#b1b952'];
  for(let i=-2;i<=2;i++){
    const height=.58+rand()*.62;
    const leaf=piece(paper,ellipse(.26,height/2),P=>{
      P.fill(tones[(i+seed)%tones.length]);
      P.draw(g=>{
        g.strokeStyle='#dddb83';g.lineWidth=.022;g.beginPath();g.moveTo(0,0);g.lineTo(0,height*.9);g.stroke();
        for(let j=1;j<=3;j++){
          for(const d of [-1,1])oval(g,.096*d,height*(.2+j*.16),.094,.031,'#cbd582',d*.52);
        }
      });
    },seed+i);
    add(group,leaf,i*.09,0,.08*(2-Math.abs(i))).rotation.z=-i*.45;
  }
  const bloom=piece(paper,ellipse(.205,.21),P=>{
    P.fill('#f5ae3f');
    P.draw(g=>{
      for(let i=0;i<5;i++)oval(g,.12*Math.cos(tau*i/5),.21+.12*Math.sin(tau*i/5),.087,.086,seed%2?'#ffedb8':'#f38250');
      oval(g,0,.21,.066,.065,'#954d2c');
    });
  },seed);
  add(group,bloom,.15,.29,.25);
  return group;
}
