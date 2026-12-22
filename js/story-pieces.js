// One little paper model per group. Only the individually countable pieces
// are marked countable. Each model is printed once, then cloned for the other groups.
import { Group } from '../vendor/three.module.min.js';
import { makeCard } from '../lib/paperkit-3d.js';
import { basketParts } from './forest.js';
import { createSheepStamp } from './world-props.js';

const tau = 2 * Math.PI;
const cream = '#fff3ce';
const ink = '#352936';

function dot(g, x, y, radius, color, ry = radius, angle = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, radius, ry, angle, 0, tau);
  g.fill();
}

function radial(n, radius, cy = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = tau * i / n;
    const r = typeof radius === 'number' ? radius : radius(a, i);
    return [Math.sin(a) * r, cy + Math.cos(a) * r];
  });
}

function stroke(g, color, width, ...points) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  for (const p of points) g.lineTo(...p);
  g.stroke();
}

export function makeStoryModel(paper, dan) {
  const root = new Group();
  let seed = 1200 + dan * 30;
  function print(points, base, draw, glow = 0) {
    return makeCard(points, {
      paper, seed: seed++, thickness: .034, edgeWidth: .016, pxPerUnit: 128,
      folds: [], contact: null, glow, glowColor: '#ffdf70',
      paint(P) {
        P.fill(base);
        P.draw(draw);
        if (glow) P.glow(g => dot(g, 0, -.025, .128, '#ffffff'));
      },
    });
  }
  function place(mesh, x, y, z, count = false) {
    const copy = mesh.clone();
    copy.position.set(x, y, z);
    copy.userData.countable = count;
    root.add(copy);
    return copy;
  }

  if (dan === 1) {
    const frog = print([[-.56,0],[-.73,.1],[-.64,.26],[-.51,.29],[-.65,.58],[-.56,.79],[-.54,1.04],[-.43,1.17],[-.22,1.2],[-.1,1.03],[.1,1.03],[.22,1.2],[.43,1.17],[.54,1.04],[.56,.79],[.65,.58],[.51,.29],[.64,.26],[.73,.1],[.56,0]],'#85bc42',g=>{
      dot(g,0,.27,.33,cream,.25);
      dot(g,0,.43,.46,'#2b8071',.095);
      dot(g,0,.58,.51,cream,.20);
      for (const d of [-1,1]) {
        dot(g,d*.34,.93,.177,cream);
        dot(g,d*.34,.93,.12,ink);
        dot(g,d*.34-.03,.98,.037,'#ffffff');
        dot(g,d*.42,.61,.087,'#f08d6e',.052);
        for (let i=0;i<3;i++) dot(g,d*(.35+.1*i),.103,.043,'#d3dc62',.077);
      }
      stroke(g,ink,.031,[-.15,.63],[0,.565],[.15,.63]);
    });
    place(frog,0,0,0,true);
  } else if (dan === 2) {
    for (const d of [-1,1]) {
      const fish = print([[-.47,-.23],[-.25,-.09],[-.15,-.205],[.11,-.265],[.32,-.18],[.47,0],[.32,.17],[.09,.235],[-.14,.22],[-.27,.09],[-.47,.23],[-.43,0]],d===1?'#ed6239':'#368fb4',g=>{
        dot(g,-.07,0,.118,cream,.28,-.14);
        dot(g,-.06,.02,.046,'#f5b942',.22,-.14);
        dot(g,.24,.04,.094,cream);
        dot(g,.26,.048,.054,ink);
        dot(g,.272,.067,.017,'#fff');
        stroke(g,cream,.025,[-.42,.088],[-.33,0],[-.42,-.088]);
      });
      place(fish,-d*.5,.53,.04,true).scale.x = d;
    }
  } else if (dan === 3) {
    const twig = print([[-.16,0],[-.09,.48],[-.76,.9],[-.66,.96],[-.08,.73],[-.05,1.32],[.06,1.31],[.095,.68],[.69,1.01],[.77,.91],[.123,.44],[.17,0]],'#82432c',g=>{
      stroke(g,'#cf9051',.041,[-.05,.08],[0,.61],[.55,.88]);
    });
    place(twig,0,0,-.045);
    const flower = print(radial(50,a=>.347+.053*Math.cos(5*a)),'#ce436f',g=>{
      for(let i=0;i<5;i++) {
        const a=i*tau/5;
        dot(g,.184*Math.sin(a),.184*Math.cos(a),.131,'#ffcedb',.164,-a);
      }
      dot(g,0,0,.109,'#ffc944');
      dot(g,-.023,.022,.049,cream);
    });
    for(const d of [-1,0,1]) place(flower,d*.621,d===0?1.296:.838,.043,true);
  } else if (dan === 4) {
    place(createSheepStamp(paper)(.61),0,.738,-.04);
    const hoof = print(radial(28,.216),'#f3db96',g=>{
      for(const d of [-1,1]) dot(g,.073*d,.012,.06,'#6f3922',.137,d*.17);
    });
    for (const x of [-.34,.34]) for (const y of [.23,.696]) place(hoof,x,y,.058,true);
  } else if (dan === 5) {
    const box = print([[-.85,0],[-1,.45],[1,.45],[.85,0]],'#df4265',g=>{
      for(let i=-4;i<=4;i++) stroke(g,'#ff9a94',.063,[.205*i,.055],[.21*i,.398]);
      stroke(g,cream,.052,[-.96,.358],[.96,.358]);
      dot(g,0,.214,.158,'#f6c441');
      dot(g,0,.214,.074,cream);
    });
    place(box,0,.015,.21);
    for(let i=0;i<5;i++) {
      const sweet = print([[-.31,-.15],[-.14,-.08],[-.09,-.173],[.07,-.18],[.147,-.083],[.31,-.15],[.28,0],[.31,.15],[.147,.083],[.07,.18],[-.09,.173],[-.14,.08],[-.31,.15],[-.28,0]],'#efbf5a',g=>{
        dot(g,0,0,.183,['#348980','#da5058','#8851a6','#df7529','#4279b3'][i]);
        stroke(g,cream,.052,[-.092,-.124],[.048,.137]);
        dot(g,.084,-.061,.035,cream);
      });
      place(sweet,i<3?(i-1)*.646:(i-3.5)*.667,i<3?.611:1.022,.067,true);
    }
  } else if (dan === 6) {
    const balloon = print([[-.24,0],[.24,0],[.31,.35],[.73,.64],[.89,1.07],[.78,1.40],[.53,1.65],[.22,1.75],[-.22,1.75],[-.53,1.65],[-.78,1.40],[-.89,1.07],[-.73,.64],[-.31,.35]],'#316e98',g=>{
      for(const d of [-1,1]) dot(g,d*.84,1.068,.17,'#cf5963',.72,-d*.065);
      stroke(g,'#efad51',.27,[-.25,.12],[.25,.12]);
      stroke(g,cream,.038,[-.27,.308],[.27,.308]);
      stroke(g,cream,.05,[-.52,1.56],[0,1.68],[.52,1.56]);
    });
    place(balloon,0,0,0);
    const star = print(radial(10,(_,i)=>i%2?.111:.211),'#ffe266',g=>dot(g,0,.013,.056,cream));
    for(const x of [-.473,0,.473]) for(const y of [.845,1.292]) place(star,x,y,.053,true);
  } else if (dan === 7) {
    const {basket,shroom} = basketParts(paper);
    place(basket,0,0,.06);
    for(let i=0;i<7;i++) {
      const back = i<3;
      const part = place(shroom,(back?i-1:i-4.5)*.505,back?.818:.455,back?-.07:0,true);
      part.scale.setScalar(.93);
    }
  } else if (dan === 8) {
    const wreath = print(radial(56,.973,.976),'#467fa2',g=>{
      dot(g,0,.976,.897,'#296490');
      dot(g,0,.976,.539,'#65b3d3');
      dot(g,0,.796,.275,'#edf6ff');
      dot(g,0,1.154,.234,'#fff8ee');
      for (const d of [-1,1]) dot(g,.088*d,1.171,.029,ink);
      stroke(g,'#dc4555',.072,[-.22,1],[.187,1],[.26,.819]);
      stroke(g,'#f1852b',.049,[0,1.104],[.119,1.086]);
      for (const y of [.694,.81]) dot(g,0,y,.036,ink);
    });
    place(wreath,0,0,0);
    const flake = print(radial(12,(_,i)=>i%2?.087:.211),'#fffdf5',g=>dot(g,0,0,.045,'#93d9f5'));
    for(let i=0;i<8;i++) place(flake,.714*Math.cos(i*tau/8),.976+.714*Math.sin(i*tau/8),.052,true);
  } else if (dan === 9) {
    const lantern = print([[-.566,0],[.566,0],[.627,.167],[.804,.307],[.824,1.485],[.64,1.69],[.423,1.81],[-.423,1.81],[-.64,1.69],[-.824,1.485],[-.804,.307],[-.627,.167]],'#672e46',g=>{
      stroke(g,'#eead51',.094,[-.64,.155],[.64,.155]);
      stroke(g,'#f38544',.065,[-.67,1.596],[.67,1.596]);
      for(const d of [-1,1])stroke(g,'#bf5a46',.072,[d*.731,.199],[d*.731,1.535]);
    });
    place(lantern,0,0,0);
    const bug = print(radial(24,.172),'#ffcf54',g=>{
      dot(g,0,-.032,.125,'#fff7a3');
      dot(g,0,.094,.056,ink);
    },1.16);
    for(const x of [-.464,0,.464]) for(const y of [.446,.892,1.338]) place(bug,x,y,.059,true);
  }
  return root;
}
