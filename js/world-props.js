// Dense storybook prop & landmark library for all 9 pop-up book worlds!
// Uses papercraft/lib/paperkit-3d makeCard & crossCard with material sharing for ultra-fast load on mobile/iPad.
import * as THREE from '../vendor/three.module.min.js';
import * as P2 from '../lib/paperkit-2d.js';
import { makeCard, crossCard, paperMaterial } from '../lib/paperkit-3d.js';

const { shape, rng, shade, mix } = P2;

/** Helper: print a card once, return factory () => Mesh reusing its geometry & materials (zero extra canvas cost!). */
export function makeStamp(outline, opts) {
  const base = makeCard(outline, opts);
  const geo = base.geometry, mats = base.material;
  return (scale = 1) => {
    const m = new THREE.Mesh(geo, mats);
    m.scale.setScalar(scale);
    m.castShadow = true;
    m.receiveShadow = true;
    if (base.userData?.setGlow) m.userData.setGlow = base.userData.setGlow;
    return m;
  };
}

// ===========================================================================
// PAGE 1 (Morning Pond): Wooden Tea Gazebo + Mossy Rocks + Water-Lily Buds
// ===========================================================================
export function buildTeaGazebo(paper) {
  const g = new THREE.Group();
  const wood = paperMaterial({ color: '#8f552e', normalMap: paper.normalMap, normalScale: 0.25 });
  const roofMat = paperMaterial({ color: '#c44b3a', normalMap: paper.normalMap, normalScale: 0.3 });
  const floorMat = paperMaterial({ color: '#dcc49a', normalMap: paper.normalMap, normalScale: 0.2 });

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.24, 6), floorMat);
  deck.position.y = 0.12; deck.castShadow = deck.receiveShadow = true; g.add(deck);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 2.2, 8), wood);
    post.position.set(Math.cos(a) * 1.4, 1.25, Math.sin(a) * 1.4); post.castShadow = true; g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.45, 6), roofMat);
  roof.position.y = 3.0; roof.castShadow = true; g.add(roof);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), paperMaterial({ color: '#f2c852' }));
  finial.position.y = 3.78; g.add(finial);
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), paperMaterial({ color: '#f6d268', emissive: '#ffc848', emissiveIntensity: 0.8 }));
  lantern.position.y = 2.05; g.add(lantern);
  return g;
}

export function createRockStamp(paper, col = '#8c9488', seed = 101) {
  return makeStamp(shape.mound(rng(seed), { w: 2.1, h: 1.05, lobes: 4, depth: 0.15, n: 48 }), {
    paint: (P) => {
      P.gradient(shade(col, -0.22), col, 0);
      P.layer((g) => { g.beginPath(); g.ellipse(-0.2, 0.55, 0.65, 0.32, -0.15, 0, Math.PI * 2); g.fill(); }, shade(col, 0.18), { depth: 0.5 });
      P.felt(0.5);
    },
    paper, thickness: 0.08, pxPerUnit: 26, seed,
  });
}

// ===========================================================================
// PAGE 2 (Coral Ocean): Treasure Chest + Octopus + Sunken Ship + Starfish
// ===========================================================================
export function buildTreasureChest(paper) {
  const card = makeCard([[-1.25, 0], [1.25, 0], [1.3, 1.05], [1.1, 1.85], [-1.1, 1.85], [-1.3, 1.05]], {
    paint: (P) => {
      P.gradient('#784522', '#a86534', 0);
      // Gold bands & glowing pile of coins!
      P.layer((g) => { g.fillRect(-1.25, 0.92, 2.5, 0.28); g.fillRect(-0.85, 0, 0.24, 1.82); g.fillRect(0.61, 0, 0.24, 1.82); }, '#e8b63a', { depth: 0.55 });
      P.layer((g) => {
        for (const [cx, cy] of [[-0.5, 1.18], [0, 1.28], [0.48, 1.18], [-0.24, 1.38], [0.25, 1.36]]) {
          g.beginPath(); g.arc(cx, cy, 0.26, 0, Math.PI * 2); g.fill();
        }
      }, '#ffe066', { depth: 0.65 });
      P.glow((gc) => { gc.beginPath(); gc.ellipse(0, 1.25, 0.9, 0.35, 0, 0, Math.PI * 2); gc.fill(); });
      P.felt(0.45);
    },
    paper, thickness: 0.35, pxPerUnit: 32, glow: 1.1, glowColor: '#ffe066', seed: 241,
  });
  return card;
}

export function buildOctopusCard(paper) {
  const pts = [[-1.35, 0], [1.35, 0], [1.45, 0.6], [0.95, 1.15], [1.05, 1.95], [0.65, 2.48], [0, 2.65], [-0.65, 2.48], [-1.05, 1.95], [-0.95, 1.15], [-1.45, 0.6]];
  return makeCard(pts, {
    paint: (P) => {
      P.gradient('#c44d6c', '#ec7894', 0);
      // Curled tentacles + spots
      P.layer((g) => {
        for (const x of [-1.0, -0.38, 0.38, 1.0]) { g.beginPath(); g.ellipse(x, 0.36, 0.32, 0.36, 0, 0, Math.PI * 2); g.fill(); }
      }, '#f49ab0', { depth: 0.5 });
      P.draw((g) => {
        for (const d of [-1, 1]) {
          g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(d * 0.36, 1.75, 0.24, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#241812'; g.beginPath(); g.arc(d * 0.36, 1.75, 0.13, 0, Math.PI * 2); g.fill();
        }
        g.strokeStyle = '#3a1a18'; g.lineWidth = 0.08; g.lineCap = 'round';
        g.beginPath(); g.arc(0, 1.45, 0.22, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      });
      P.felt(0.45);
    },
    paper, thickness: 0.12, pxPerUnit: 34, seed: 242,
  });
}

export function buildSunkenShipCard(paper) {
  const pts = [[-2.6, 0], [2.6, 0], [3.1, 1.3], [1.8, 1.5], [1.5, 3.6], [0.2, 3.8], [0.1, 1.6], [-0.4, 1.6], [-0.5, 4.3], [-1.7, 3.9], [-1.8, 1.5], [-3.0, 1.4]];
  return makeCard(pts, {
    paint: (P) => {
      P.gradient('#5b4738', '#846952', 0);
      P.layer((g) => { g.beginPath(); g.moveTo(-1.6, 1.7); g.lineTo(-0.55, 4.1); g.lineTo(-0.55, 1.7); g.closePath(); g.moveTo(0.25, 1.7); g.lineTo(1.4, 3.5); g.lineTo(0.25, 3.5); g.closePath(); g.fill(); }, '#e6dcc4', { depth: 0.55 });
      P.draw((g) => {
        g.fillStyle = '#f2c858';
        for (const px of [-1.4, -0.4, 0.6, 1.6]) { g.beginPath(); g.arc(px, 0.72, 0.2, 0, Math.PI * 2); g.fill(); }
      });
      P.felt(0.5);
    },
    paper, thickness: 0.1, pxPerUnit: 26, seed: 243,
  });
}

// ===========================================================================
// PAGE 3 (Sakura Hill): Japanese Pagoda + Red Umbrella Bench + Stone Lanterns
// ===========================================================================
export function buildPagodaCard(paper) {
  const pts = [[-1.6, 0], [1.6, 0], [1.3, 1.2], [2.1, 1.35], [1.1, 2.2], [1.8, 2.35], [0.9, 3.2], [1.45, 3.35], [0, 4.75], [-1.45, 3.35], [-0.9, 3.2], [-1.8, 2.35], [-1.1, 2.2], [-2.1, 1.35], [-1.3, 1.2]];
  return makeCard(pts, {
    paint: (P) => {
      P.gradient('#b83c2e', '#d95444', 0);
      // Dark curved tiled eaves
      P.layer((g) => {
        for (const [hw, y] of [[2.1, 1.35], [1.8, 2.35], [1.45, 3.35]]) {
          g.beginPath(); g.moveTo(-hw, y); g.lineTo(hw, y); g.lineTo(hw * 0.7, y + 0.45); g.lineTo(-hw * 0.7, y + 0.45); g.closePath(); g.fill();
        }
      }, '#354552', { depth: 0.65 });
      P.layer((g) => { g.fillRect(-0.55, 0.1, 1.1, 0.9); }, '#f7e6c4', { depth: 0.45 });
      P.felt(0.45);
    },
    paper, thickness: 0.25, pxPerUnit: 30, seed: 345,
  });
}

export function buildJapaneseUmbrella(paper) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8), paperMaterial({ color: '#6b4226' }));
  pole.position.y = 1.3; pole.castShadow = true; g.add(pole);
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.65, 0.65, 12), paperMaterial({ color: '#d43f3a', normalMap: paper.normalMap, normalScale: 0.25 }));
  canopy.position.y = 2.65; canopy.castShadow = true; g.add(canopy);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.45, 0.85), paperMaterial({ color: '#c43a32' }));
  bench.position.set(0.35, 0.24, 0.35); bench.castShadow = true; g.add(bench);
  return g;
}

export function createStoneLanternStamp(paper) {
  const pts = [[-0.48, 0], [0.48, 0], [0.28, 1.05], [0.58, 1.15], [0.52, 1.75], [0.72, 1.85], [0, 2.38], [-0.72, 1.85], [-0.52, 1.75], [-0.58, 1.15], [-0.28, 1.05]];
  return makeStamp(pts, {
    paint: (P) => {
      P.gradient('#9e9c94', '#c9c6bc', 0);
      P.layer((g) => { g.fillRect(-0.28, 1.24, 0.56, 0.46); }, '#ffe072', { depth: 0.4 });
      P.glow((gc) => { gc.fillRect(-0.26, 1.26, 0.52, 0.42); });
      P.felt(0.5);
    },
    paper, thickness: 0.14, pxPerUnit: 32, glow: 0.8, glowColor: '#ffd45e', seed: 348,
  });
}

// ===========================================================================
// PAGE 4 (Green Farm): Red Tractor + Fluffy Sheep + Haystacks + Sunflowers
// ===========================================================================
export function buildTractorCard(paper) {
  const pts = [[-1.4, 0.25], [1.45, 0.25], [1.45, 1.35], [0.55, 1.45], [0.4, 2.35], [-1.05, 2.35], [-1.2, 1.4], [-1.4, 1.2]];
  return makeCard(pts, {
    paint: (P) => {
      P.gradient('#c83b2d', '#e45242', 0);
      P.layer((g) => { g.fillRect(-0.88, 1.48, 1.1, 0.72); }, '#d4eef6', { depth: 0.45 });
      P.layer((g) => { g.beginPath(); g.arc(-0.72, 0.62, 0.62, 0, Math.PI * 2); g.arc(0.95, 0.44, 0.44, 0, Math.PI * 2); g.fill(); }, '#322b28', { depth: 0.6 });
      P.layer((g) => { g.beginPath(); g.arc(-0.72, 0.62, 0.3, 0, Math.PI * 2); g.arc(0.95, 0.44, 0.2, 0, Math.PI * 2); g.fill(); }, '#f2c84c', { depth: 0.45 });
      P.felt(0.45);
    },
    paper, thickness: 0.24, pxPerUnit: 34, seed: 441,
  });
}

export function createSheepStamp(paper) {
  const pts = shape.radial(rng(442), { cx: 0, cy: 0.82, rx: 0.92, ry: 0.68, lobes: 8, depth: 0.16, n: 64, stalk: { w: 0.9, base: 0 } });
  return makeStamp(pts, {
    paint: (P) => {
      P.gradient('#ebe4d4', '#fffdf6', 0);
      P.layer((g) => { g.beginPath(); g.ellipse(0.68, 0.95, 0.34, 0.28, 0.15, 0, Math.PI * 2); g.fill(); }, '#4a3d35', { depth: 0.55 });
      P.draw((g) => {
        g.fillStyle = '#fff'; g.beginPath(); g.arc(0.76, 1.0, 0.06, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#4a3d35'; g.fillRect(-0.48, 0, 0.16, 0.34); g.fillRect(0.28, 0, 0.16, 0.34);
      });
      P.felt(0.5);
    },
    paper, thickness: 0.12, pxPerUnit: 34, seed: 442,
  });
}

export function createHaystackStamp(paper) {
  return makeStamp(shape.mound(rng(443), { w: 1.9, h: 1.15, lobes: 5, depth: 0.12, n: 48 }), {
    paint: (P) => {
      P.gradient('#cfa03e', '#ebd06a', 0);
      P.marks('tick', { color: '#9c6e20', alpha: 0.45, size: 0.09, density: 1.2 });
      P.felt(0.5);
    },
    paper, thickness: 0.14, pxPerUnit: 28, seed: 443,
  });
}

export function createSunflowerStamp(paper) {
  const pts = shape.radial(rng(444), { cx: 0, cy: 1.55, rx: 0.62, ry: 0.62, lobes: 10, depth: 0.24, n: 64, stalk: { w: 0.22, base: 0 } });
  return makeStamp(pts, {
    paint: (P) => {
      P.fill('#64a042');
      P.layer((g) => { g.beginPath(); g.arc(0, 1.55, 0.58, 0, Math.PI * 2); g.fill(); }, '#f6c83e', { depth: 0.55 });
      P.layer((g) => { g.beginPath(); g.arc(0, 1.55, 0.28, 0, Math.PI * 2); g.fill(); }, '#6b3e1c', { depth: 0.5 });
      P.felt(0.45);
    },
    paper, thickness: 0.07, pxPerUnit: 32, seed: 444,
  });
}

// ===========================================================================
// PAGE 5 (Candy Kingdom): Ice-Cream Tower + Gingerbread House + Candy Canes + Cupcakes
// ===========================================================================
export function buildIceCreamTower(paper) {
  const pts = [[-0.45, 0], [0.45, 0], [0.95, 1.95], [1.15, 2.55], [0.82, 3.25], [0.95, 3.75], [0, 4.45], [-0.95, 3.75], [-0.82, 3.25], [-1.15, 2.55], [-0.95, 1.95]];
  return makeCard(pts, {
    paint: (P) => {
      P.gradient('#d49654', '#ebb97a', 0);
      P.marks('hatch', { color: '#9c642c', alpha: 0.35, size: 0.09, angle: 0.7 });
      P.layer((g) => { g.beginPath(); g.arc(0, 2.38, 1.05, 0, Math.PI * 2); g.fill(); }, '#f7a6be', { depth: 0.65 });
      P.layer((g) => { g.beginPath(); g.arc(0, 3.35, 0.9, 0, Math.PI * 2); g.fill(); }, '#98dec6', { depth: 0.65 });
      P.layer((g) => { g.beginPath(); g.arc(0, 4.02, 0.52, 0, Math.PI * 2); g.fill(); }, '#fff4c8', { depth: 0.55 });
      P.layer((g) => { g.beginPath(); g.arc(0, 4.35, 0.22, 0, Math.PI * 2); g.fill(); }, '#e24452', { depth: 0.45 });
      P.felt(0.4);
    },
    paper, thickness: 0.2, pxPerUnit: 32, seed: 541,
  });
}

export function buildGingerbreadHouse(paper) {
  const pts = [[-1.65, 0], [1.65, 0], [1.65, 1.85], [1.95, 1.85], [0, 3.45], [-1.95, 1.85], [-1.65, 1.85]];
  return makeCard(pts, {
    paint: (P) => {
      P.gradient('#a86434', '#c9804a', 0);
      // White frosting roof scallops
      P.layer((g) => { g.beginPath(); g.moveTo(-1.95, 1.85); g.lineTo(0, 3.45); g.lineTo(1.95, 1.85); g.closePath(); g.fill(); }, '#fff4e6', { depth: 0.65 });
      P.layer((g) => { g.beginPath(); g.rect(-0.42, 0, 0.84, 0.92); g.arc(0, 0.92, 0.42, 0, Math.PI); g.fill(); }, '#f49cb8', { depth: 0.55 });
      P.layer((g) => {
        for (const [cx, cy, c] of [[-0.95, 1.2, '#78d4b4'], [0.95, 1.2, '#f6d458'], [0, 2.45, '#ec6a7e']]) {
          g.fillStyle = c; g.beginPath(); g.arc(cx, cy, 0.24, 0, Math.PI * 2); g.fill();
        }
      }, '#f6d458', { depth: 0.45 });
      P.felt(0.45);
    },
    paper, thickness: 0.35, pxPerUnit: 32, seed: 542,
  });
}

export function createCupcakeStamp(paper, frostCol = '#f498b8', seed = 543) {
  const pts = [[-0.65, 0], [0.65, 0], [0.85, 0.72], [0.95, 1.15], [0.48, 1.52], [0, 1.72], [-0.48, 1.52], [-0.95, 1.15], [-0.85, 0.72]];
  return makeStamp(pts, {
    paint: (P) => {
      P.fill('#e5b47c');
      P.layer((g) => { g.beginPath(); g.ellipse(0, 1.08, 0.9, 0.48, 0, 0, Math.PI * 2); g.fill(); }, frostCol, { depth: 0.6 });
      P.layer((g) => { g.beginPath(); g.arc(0, 1.56, 0.2, 0, Math.PI * 2); g.fill(); }, '#e24652', { depth: 0.45 });
      P.felt(0.4);
    },
    paper, thickness: 0.12, pxPerUnit: 32, seed,
  });
}

export function createCandyCaneStamp(paper) {
  const pts = [[-0.22, 0], [0.22, 0], [0.22, 2.0], [0.75, 2.0], [0.88, 2.45], [0.35, 2.9], [-0.25, 2.75], [-0.22, 2.0]];
  return makeStamp(pts, {
    paint: (P) => {
      P.fill('#fffaf2');
      P.marks('stripe', { color: '#e64c56', alpha: 0.9, size: 0.14 });
      P.felt(0.4);
    },
    paper, thickness: 0.08, pxPerUnit: 30, seed: 546,
  });
}

// ===========================================================================
// PAGE 6 (Rainbow Sky): Cloud Lighthouse + Paper Airplane + Sky Castle Tower
// ===========================================================================
export function buildCloudLighthouse(paper) {
  const pts = [[-1.05, 0], [1.05, 0], [0.72, 3.2], [0.95, 3.3], [0.65, 3.95], [0, 4.55], [-0.65, 3.95], [-0.95, 3.3], [-0.72, 3.2]];
  return makeCard(pts, {
    paint: (P) => {
      P.fill('#fff8ec');
      P.layer((g) => { g.fillRect(-0.98, 0.8, 1.96, 0.62); g.fillRect(-0.86, 2.1, 1.72, 0.56); }, '#ea6254', { depth: 0.5 });
      P.layer((g) => { g.fillRect(-0.55, 3.32, 1.1, 0.6); }, '#ffe26a', { depth: 0.45 });
      P.glow((gc) => { gc.fillRect(-0.52, 3.35, 1.04, 0.55); });
      P.felt(0.4);
    },
    paper, thickness: 0.25, pxPerUnit: 32, glow: 1.3, glowColor: '#ffe066', seed: 641,
  });
}

export function buildPaperAirplane(paper) {
  const g = new THREE.Group();
  const mat = paperMaterial({ color: '#fffdf6', normalMap: paper.normalMap, normalScale: 0.2, side: THREE.DoubleSide });
  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    0, 0, 1.1,  -1.15, 0.15, -0.8,  0, 0.05, -0.5,
    0, 0, 1.1,   0, 0.05, -0.5,     1.15, 0.15, -0.8,
    0, 0, 1.1,   0, -0.32, -0.65,   0, 0.05, -0.5,
  ]), 3));
  wingGeo.computeVertexNormals();
  const m = new THREE.Mesh(wingGeo, mat);
  m.castShadow = true;
  g.add(m);
  return g;
}

// ===========================================================================
// PAGE 7 (Mushroom Village): Mini Toadstool Clusters + Pumpkins + Lantern Posts
// ===========================================================================
export function createMiniToadstoolStamp(paper, capCol = '#d44834', seed = 741) {
  const pts = [[-0.65, 0], [0.65, 0], [0.85, 0.72], [0.5, 1.25], [0, 1.35], [-0.55, 1.18], [-0.85, 0.68]];
  return makeStamp(pts, {
    paint: (P) => {
      P.fill('#f2e2c0');
      P.layer((g) => { g.beginPath(); g.ellipse(-0.22, 0.85, 0.55, 0.34, 0, 0, Math.PI * 2); g.ellipse(0.32, 0.62, 0.42, 0.26, 0, 0, Math.PI * 2); g.fill(); }, capCol, { depth: 0.6 });
      P.layer((g) => { g.beginPath(); g.arc(-0.32, 0.92, 0.09, 0, Math.PI * 2); g.arc(-0.08, 0.98, 0.08, 0, Math.PI * 2); g.arc(0.35, 0.68, 0.07, 0, Math.PI * 2); g.fill(); }, '#fff7e4', { depth: 0.35 });
      P.felt(0.45);
    },
    paper, thickness: 0.1, pxPerUnit: 32, seed,
  });
}

export function createPumpkinStamp(paper) {
  return makeStamp(shape.mound(rng(745), { w: 1.5, h: 1.1, lobes: 3, depth: 0.12, n: 48 }), {
    paint: (P) => {
      P.gradient('#d46622', '#f29034', 0);
      P.layer((g) => { g.beginPath(); g.ellipse(0, 0.5, 0.36, 0.48, 0, 0, Math.PI * 2); g.fill(); }, '#f7aa46', { depth: 0.5 });
      P.layer((g) => { g.fillRect(-0.1, 0.95, 0.2, 0.24); }, '#4d7c36', { depth: 0.45 });
      P.felt(0.45);
    },
    paper, thickness: 0.12, pxPerUnit: 30, seed: 745,
  });
}

// ===========================================================================
// PAGE 8 (Snowy Winter): Glowing Igloo + Cute Penguins + Decorated Winter Tree + Snowdrifts
// ===========================================================================
export function buildIglooCard(paper) {
  const pts = shape.mound(rng(841), { w: 3.4, h: 2.35, lobes: 1, depth: 0.02, n: 64 });
  return makeCard(pts, {
    paint: (P) => {
      P.gradient('#c6dcf0', '#f4faff', 0);
      P.marks('brick', { color: '#7ea4c6', alpha: 0.38, size: 0.12 });
      // Cozy glowing igloo doorway!
      P.layer((g) => { g.beginPath(); g.rect(-0.55, 0, 1.1, 0.62); g.arc(0, 0.62, 0.55, 0, Math.PI); g.fill(); }, '#ffcf66', { depth: 0.6 });
      P.glow((gc) => { gc.beginPath(); gc.rect(-0.5, 0.05, 1.0, 0.55); gc.arc(0, 0.6, 0.5, 0, Math.PI); gc.fill(); });
      P.felt(0.45);
    },
    paper, thickness: 0.45, pxPerUnit: 32, glow: 1.4, glowColor: '#ffcb5e', seed: 841,
  });
}

export function createPenguinStamp(paper) {
  const pts = [[-0.48, 0], [0.48, 0], [0.65, 0.65], [0.55, 1.35], [0.35, 1.72], [0, 1.82], [-0.35, 1.72], [-0.55, 1.35], [-0.65, 0.65]];
  return makeStamp(pts, {
    paint: (P) => {
      P.gradient('#25344a', '#3a4e6b', 0);
      P.layer((g) => { g.beginPath(); g.ellipse(0, 0.72, 0.36, 0.56, 0, 0, Math.PI * 2); g.fill(); }, '#fffdf8', { depth: 0.55 });
      P.draw((g) => {
        g.fillStyle = '#fff'; g.beginPath(); g.arc(-0.18, 1.42, 0.08, 0, Math.PI * 2); g.arc(0.18, 1.42, 0.08, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#141a24'; g.beginPath(); g.arc(-0.18, 1.42, 0.045, 0, Math.PI * 2); g.arc(0.18, 1.42, 0.045, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#f29032'; g.beginPath(); g.moveTo(-0.12, 1.28); g.lineTo(0.12, 1.28); g.lineTo(0, 1.15); g.closePath(); g.fill();
      });
      P.felt(0.45);
    },
    paper, thickness: 0.1, pxPerUnit: 34, seed: 842,
  });
}

export function buildFestiveTree(paper) {
  const pts = [[-0.4, 0], [0.4, 0], [0.4, 0.7], [1.85, 0.8], [0.95, 2.05], [1.5, 2.15], [0.7, 3.25], [1.08, 3.32], [0, 4.7], [-1.08, 3.32], [-0.7, 3.25], [-1.5, 2.15], [-0.95, 2.05], [-1.85, 0.8], [-0.4, 0.7]];
  return makeCard(pts, {
    paint: (P) => {
      P.gradient('#245c48', '#3c8568', 0);
      const orbs = [[-0.7, 1.2, '#ef5e5e'], [0.65, 1.35, '#ffd858'], [0, 1.85, '#68c8ee'], [-0.5, 2.55, '#ffd858'], [0.48, 2.65, '#f490b0'], [0, 4.55, '#ffe46c']];
      P.layer((g) => { for (const [ox, oy, c] of orbs) { g.fillStyle = c; g.beginPath(); g.arc(ox, oy, 0.2, 0, Math.PI * 2); g.fill(); } }, '#ffd858', { depth: 0.5 });
      P.glow((gc) => { for (const [ox, oy] of orbs) { gc.beginPath(); gc.arc(ox, oy, 0.18, 0, Math.PI * 2); gc.fill(); } });
      P.felt(0.45);
    },
    paper, thickness: 0.1, pxPerUnit: 32, glow: 1.5, glowColor: '#ffe066', seed: 845,
  });
}

export function createSnowdriftStamp(paper) {
  return makeStamp(shape.mound(rng(848), { w: 3.4, h: 1.25, lobes: 4, depth: 0.12, n: 54 }), {
    paint: (P) => { P.gradient('#cce0f2', '#ffffff', 0); P.felt(0.4); },
    paper, thickness: 0.08, pxPerUnit: 24, seed: 848,
  });
}

// ===========================================================================
// PAGE 9 (Starlit Night): Glowing Magic Crystals + Lantern Tree + Moon Arch
// ===========================================================================
export function createMagicCrystalStamp(paper, col = '#7ee0f2', seed = 941) {
  const pts = [[-0.65, 0], [0.65, 0], [0.92, 1.35], [0.5, 1.95], [0.15, 1.4], [0, 2.55], [-0.42, 1.55], [-0.88, 1.2]];
  return makeStamp(pts, {
    paint: (P) => {
      P.gradient(shade(col, -0.3), col, 0);
      P.layer((g) => { g.beginPath(); g.moveTo(-0.25, 0.1); g.lineTo(0, 2.45); g.lineTo(0.28, 0.1); g.closePath(); g.fill(); }, mix(col, '#ffffff', 0.45), { depth: 0.55 });
      P.glow((gc) => { gc.beginPath(); gc.moveTo(-0.35, 0.2); gc.lineTo(0, 2.4); gc.lineTo(0.35, 0.2); gc.closePath(); gc.fill(); });
      P.felt(0.35);
    },
    paper, thickness: 0.12, pxPerUnit: 30, glow: 1.6, glowColor: col, seed,
  });
}

export function buildLanternTree(paper) {
  const card = crossCard(shape.radial(rng(945), { cx: 0, cy: 3.2, rx: 2.25, ry: 1.85, lobes: 7, depth: 0.18, n: 88, stalk: { w: 0.7, base: 0 } }), {
    paint: (P) => {
      P.gradient('#1f3858', '#335882', 0);
      P.layer((g) => { P2.fillLimb(g, 0, 0, 0, 1.5, 0, 3.0, 0.48, 0.22); }, '#3c2e48', { depth: 0.7 });
      const orbs = [[-1.1, 2.6], [1.15, 2.75], [-0.4, 3.85], [0.55, 3.7], [0, 2.95]];
      P.layer((g) => { for (const [x, y] of orbs) { g.beginPath(); g.arc(x, y, 0.24, 0, Math.PI * 2); g.fill(); } }, '#ffe474', { depth: 0.55 });
      P.glow((gc) => { for (const [x, y] of orbs) { gc.beginPath(); gc.arc(x, y, 0.25, 0, Math.PI * 2); gc.fill(); } });
      P.felt(0.45);
    },
    paper, thickness: 0.08, pxPerUnit: 30, glow: 1.8, glowColor: '#ffe066', seed: 945,
  });
  return card;
}
