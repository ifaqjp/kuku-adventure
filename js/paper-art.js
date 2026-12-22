// Procedural Canvas 2D artwork for ALL 9 COMPLETELY DISTINCT pop-up book worlds!
// World 1: Morning Pond | 2: Coral Ocean | 3: Sakura Hill | 4: Green Windmill Farm
// 5: Candy Kingdom | 6: Rainbow Sky | 7: Mushroom Village | 8: Snowy Winter | 9: Starlit Night
import * as P2 from '../lib/paperkit-2d.js';

const { shape, rng, mix, shade, rgba } = P2;

export function paintBookCoverCanvas(w = 1024, h = 1360) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const r = rng(101);

  const bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#226550'); bg.addColorStop(0.55, '#1b5341'); bg.addColorStop(1, '#143f32');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);

  for (let i = 0; i < 140; i++) {
    const x = r() * w, y = r() * h, rad = 18 + r() * 70;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() > 0.5 ? 'rgba(255,244,210,0.035)' : 'rgba(10,25,18,0.05)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  const sp = g.createLinearGradient(0, 0, w * 0.09, 0);
  sp.addColorStop(0, 'rgba(8,22,16,0.52)'); sp.addColorStop(0.55, 'rgba(255,235,190,0.12)'); sp.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sp; g.fillRect(0, 0, w * 0.09, h);

  const pad = 44;
  g.strokeStyle = '#e5be6a'; g.lineWidth = 5;
  roundRectPath(g, pad + 26, pad, w - pad * 2 - 26, h - pad * 2, 22); g.stroke();
  g.lineWidth = 2.5; g.strokeStyle = 'rgba(244,217,150,0.75)';
  roundRectPath(g, pad + 38, pad + 12, w - pad * 2 - 50, h - pad * 2 - 24, 16); g.stroke();

  g.fillStyle = '#f2cf7e';
  [[pad + 58, pad + 32], [w - pad - 32, pad + 32], [pad + 58, h - pad - 32], [w - pad - 32, h - pad - 32]].forEach(([cx, cy]) => drawStar4(g, cx, cy, 11));

  g.save();
  g.shadowColor = 'rgba(16,38,28,0.45)'; g.shadowBlur = 14; g.shadowOffsetY = 6;
  g.fillStyle = '#f2c350';
  roundRectPath(g, w * 0.16, 86, w * 0.72, 62, 16); g.fill();
  g.restore();
  g.strokeStyle = '#fff1c4'; g.lineWidth = 2.5;
  roundRectPath(g, w * 0.165, 90, w * 0.71, 54, 13); g.stroke();

  g.fillStyle = '#5c2d12';
  g.font = 'bold 30px "Hiragino Maru Gothic ProN", "YuGothic", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('9つの せかいを たびする しかけえほん', w * 0.52, 118);

  g.save();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 14; g.strokeStyle = '#113a2d'; g.lineJoin = 'round';
  g.font = '900 72px "Hiragino Maru Gothic ProN", "YuGothic", sans-serif';
  g.strokeText('ケロちゃんの', w * 0.52, 230); g.fillStyle = '#fff2c2'; g.fillText('ケロちゃんの', w * 0.52, 230);
  g.font = '900 88px "Hiragino Maru Gothic ProN", "YuGothic", sans-serif';
  g.strokeText('くくの ぼうけん', w * 0.52, 334); g.fillStyle = '#ffd562'; g.fillText('くくの ぼうけん', w * 0.52, 334);
  g.restore();

  g.fillStyle = '#ffeaa4';
  [[195, 210, 8], [845, 220, 9], [175, 345, 6], [860, 340, 7], [530, 178, 6]].forEach(([sx, sy, sr]) => drawStar4(g, sx, sy, sr));

  const ix = 116, iy = 425, iw = w - 196, ih = 640;
  g.save();
  g.shadowColor = 'rgba(10,30,22,0.5)'; g.shadowBlur = 22; g.shadowOffsetY = 10;
  roundRectPath(g, ix, iy, iw, ih, 36); g.fillStyle = '#d9ecd8'; g.fill();
  g.restore();

  g.save();
  roundRectPath(g, ix, iy, iw, ih, 36); g.clip();
  const sky = g.createLinearGradient(0, iy, 0, iy + ih);
  sky.addColorStop(0, '#c8e5d8'); sky.addColorStop(0.52, '#e6f2d8'); sky.addColorStop(0.55, '#68bec4'); sky.addColorStop(1, '#3d95a0');
  g.fillStyle = sky; g.fillRect(ix, iy, iw, ih);

  g.fillStyle = '#f8cc58'; g.beginPath(); g.arc(ix + iw * 0.8, iy + 106, 56, 0, Math.PI * 2); g.fill();
  drawCoverHill(g, ix, iy + 365, iw, 165, '#3b7f6b', 0.2);
  drawCoverHill(g, ix, iy + 390, iw, 125, '#599d7e', 0.65);

  g.fillStyle = '#6eb149'; g.strokeStyle = '#3c6825'; g.lineWidth = 5;
  g.beginPath(); g.ellipse(ix + iw * 0.5, iy + 515, 220, 74, 0, 0.25, Math.PI * 2 - 0.15);
  g.lineTo(ix + iw * 0.5, iy + 515); g.closePath(); g.fill(); g.stroke();
  drawCoverLotus(g, ix + 150, iy + 495, 0.95);
  drawCoverLotus(g, ix + iw - 145, iy + 485, 0.92);
  drawCoverFrog(g, ix + iw * 0.5, iy + 501, 1.48);
  g.restore();

  g.strokeStyle = '#e7c372'; g.lineWidth = 6;
  roundRectPath(g, ix, iy, iw, ih, 36); g.stroke();

  const bx = w * 0.21, by = 1126, bw = w * 0.62, bh = 114;
  g.save();
  g.shadowColor = 'rgba(12,32,22,0.55)'; g.shadowBlur = 18; g.shadowOffsetY = 9;
  const btnG = g.createLinearGradient(0, by, 0, by + bh);
  btnG.addColorStop(0, '#f07c3e'); btnG.addColorStop(1, '#cf5126');
  g.fillStyle = btnG; roundRectPath(g, bx, by, bw, bh, 26); g.fill();
  g.restore();
  g.strokeStyle = '#ffe5ad'; g.lineWidth = 5;
  roundRectPath(g, bx + 6, by + 6, bw - 12, bh - 12, 21); g.stroke();

  g.fillStyle = '#fff9ec';
  g.font = '900 48px "Hiragino Maru Gothic ProN", "YuGothic", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('えほんを ひらく  ▶', bx + bw * 0.5, by + bh * 0.52);

  return c;
}

function drawCoverHill(g, x, baseY, w, h, color, phase) {
  g.save(); g.fillStyle = color; g.beginPath(); g.moveTo(x - 10, baseY + 60);
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const py = baseY - h * (0.35 + 0.55 * Math.sin(u * Math.PI * 2.1 + phase) ** 2) * (0.65 + 0.35 * Math.sin(u * Math.PI));
    g.lineTo(x + u * w, py);
  }
  g.lineTo(x + w + 10, baseY + 60); g.closePath(); g.fill(); g.restore();
}

function drawCoverLotus(g, cx, cy, s) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  for (const [px, py, rot, col] of [[-68, -14, -0.58, '#e38ca6'], [68, -14, 0.58, '#e38ca6'], [-38, -28, -0.32, '#f3aac0'], [38, -28, 0.32, '#f3aac0'], [0, -36, 0, '#fbd0dc']]) {
    g.save(); g.translate(px, py); g.rotate(rot); g.fillStyle = col; g.strokeStyle = '#8b4358'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(0, 0, 26, 56, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  }
  g.fillStyle = '#f7cf54'; g.beginPath(); g.arc(0, -14, 18, 0, Math.PI * 2); g.fill(); g.restore();
}

function drawCoverFrog(g, cx, cy, s) {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = '#5da038'; g.strokeStyle = '#31581c'; g.lineWidth = 5;
  for (const dir of [-1, 1]) { g.beginPath(); g.ellipse(dir * 96, -12, 46, 32, dir * 0.35, 0, Math.PI * 2); g.fill(); g.stroke(); }
  g.fillStyle = '#75b847'; g.beginPath(); g.ellipse(0, -56, 94, 78, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#f6ecc8'; g.beginPath(); g.ellipse(0, -40, 62, 52, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#75b847';
  g.beginPath(); g.ellipse(106, -96, 26, 46, 0.72, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(-82, -32, 24, 40, -0.35, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#277581'; g.lineWidth = 22; g.beginPath(); g.arc(0, -138, 86, 0.92, Math.PI - 0.92); g.stroke();
  g.fillStyle = '#f6cc4c'; g.strokeStyle = '#7a4d12'; g.lineWidth = 4; g.beginPath(); g.arc(0, -56, 15, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#7fc24f'; g.strokeStyle = '#31581c'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -156, 118, 84, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#f4eccd'; g.beginPath(); g.ellipse(0, -132, 96, 52, 0, 0, Math.PI * 2); g.fill();
  for (const dir of [-1, 1]) {
    g.fillStyle = '#7fc24f'; g.beginPath(); g.arc(dir * 60, -216, 44, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(dir * 60, -216, 33, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#251a12'; g.beginPath(); g.arc(dir * 58, -215, 21, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(dir * 58 - 7, -222, 7.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(235, 118, 98, 0.65)'; g.beginPath(); g.ellipse(dir * 72, -142, 20, 12, 0, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = '#382214'; g.lineWidth = 6; g.beginPath(); g.arc(0, -146, 44, 0.22 * Math.PI, 0.78 * Math.PI); g.stroke();
  g.restore();
}

// ---------------------------------------------------------------------------
// 9 COMPLETELY DISTINCT OPEN-BOOK PAGE SPREADS!
// ---------------------------------------------------------------------------
export function paintBookPageCanvas(side = 'left', w = 768, h = 1024, worldId = 'pond', targetCanvas = null) {
  const c = targetCanvas || document.createElement('canvas');
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext('2d');
  const r = rng((side === 'left' ? 201 : 202) + worldId.charCodeAt(0) * 19 + worldId.length * 7);
  const X = (wx) => (side === 'left' ? (wx + 14) / 14 : wx / 14) * w;
  const Z = (wz) => ((wz + 9.5) / 19) * h;

  // Base cream/themed page stock + margin
  const stocks = {
    pond: '#f5ebd4', ocean: '#e8f4f5', sakura: '#faf0e6', farm: '#f6eed8',
    candy: '#fdf0ee', rainbow: '#edf5fc', mushroom: '#f7e9cf', winter: '#eef4fa', night: '#2d3a57',
  };
  g.fillStyle = stocks[worldId] || '#f5ebd4';
  g.fillRect(0, 0, w, h);

  const m = 28;
  g.strokeStyle = worldId === 'night' ? 'rgba(220,230,255,0.22)' : 'rgba(130,102,66,0.2)';
  g.lineWidth = 3;
  g.strokeRect(side === 'left' ? m : 0, m, w - m, h - m * 2);

  g.save();
  roundRectPath(g, X(-13.3), Z(-8.8), X(13.3) - X(-13.3), Z(8.8) - Z(-8.8), 28);
  g.clip();

  if (worldId === 'pond') {
    // 1. Morning Magic Pond: lush grass bank + turquoise pond + ripples
    fillWashes(g, w, h, r, '#b4cb8e', ['#9ec076', '#c8d8a2', '#89af66']);
    drawOrganicPool(g, X, Z, r, '#e7ddc0', '#84d0d2', '#5cbcc6', '#3d99a8', 'rgba(248,252,245,0.52)');
    drawScatteredGrass(g, X, Z, r, side, '#658f45', ['#f5e8a6', '#f2b0be']);
  } else if (worldId === 'ocean') {
    // 2. Coral Sea Lagoon: full turquoise seabed + golden sand reef border + swirling sea currents & shells!
    const og = g.createRadialGradient(X(0), Z(1.5), 40, X(0), Z(1.5), w * 1.1);
    og.addColorStop(0, '#2a8da8'); og.addColorStop(0.58, '#4cb8cc'); og.addColorStop(0.86, '#90d9dc'); og.addColorStop(1, '#ecdab0');
    g.fillStyle = og; g.fillRect(0, 0, w, h);
    // Warm golden sand rim along top & bottom edges
    g.fillStyle = '#ecd8a8';
    g.beginPath(); g.ellipse(X(-10.5), Z(-6.5), 260, 140, 0.3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(X(10.5), Z(-6.2), 260, 140, -0.3, 0, Math.PI * 2); g.fill();
    // Rippling water caustics & tiny starfish/shells
    g.strokeStyle = 'rgba(230,252,255,0.38)'; g.lineWidth = 4; g.lineCap = 'round';
    for (let i = 0; i < 65; i++) {
      const rx = -12 + r() * 24, rz = -7 + r() * 15, len = 0.7 + r() * 1.4;
      g.beginPath(); g.moveTo(X(rx - len * 0.5), Z(rz)); g.quadraticCurveTo(X(rx), Z(rz - 0.25), X(rx + len * 0.5), Z(rz)); g.stroke();
    }
    for (let i = 0; i < 24; i++) {
      const sx = -11 + r() * 22, sz = -7.5 + r() * 15;
      g.fillStyle = r() > 0.5 ? '#f49b82' : '#f7e5b4';
      drawStar4(g, X(sx), Z(sz), 7 + r() * 6);
    }
  } else if (worldId === 'sakura') {
    // 3. Cherry Blossom Hill: soft spring meadow + blush petal stream + stone torii path!
    fillWashes(g, w, h, r, '#c6dca0', ['#b3d08b', '#dce8b4', '#f6cad6']);
    // Winding soft sky-blue stream through sakura park
    g.strokeStyle = '#e8dfc2'; g.lineWidth = 175; g.lineCap = 'round';
    g.beginPath(); g.moveTo(X(-13), Z(4.8)); g.bezierCurveTo(X(-4), Z(1.2), X(4), Z(5.2), X(13), Z(0.8)); g.stroke();
    g.strokeStyle = '#7cc9d4'; g.lineWidth = 148; g.stroke();
    g.strokeStyle = 'rgba(255,244,248,0.6)'; g.lineWidth = 5;
    for (let i = 0; i < 48; i++) {
      const px = -12 + r() * 24, pz = -8 + r() * 16;
      g.fillStyle = r() > 0.3 ? '#f6a8be' : '#ffe8ef';
      g.beginPath(); g.ellipse(X(px), Z(pz), 7, 4, r() * 3, 0, Math.PI * 2); g.fill();
    }
  } else if (worldId === 'farm') {
    // 4. Green Windmill Farm: sunlit patchwork fields + winding warm dirt road!
    fillWashes(g, w, h, r, '#bfd684', ['#a8c66c', '#d4e29a', '#e3db98']);
    // Patchwork crop stripes on back field
    g.fillStyle = 'rgba(130, 172, 74, 0.25)';
    for (let row = 0; row < 6; row++) {
      g.fillRect(0, Z(-8.2 + row * 1.15), w, (0.52 / 19) * h);
    }
    // Warm winding dirt road
    g.strokeStyle = '#e5cf9f'; g.lineWidth = 120; g.lineCap = 'round';
    g.beginPath(); g.moveTo(X(-13), Z(-1.2)); g.bezierCurveTo(X(-4), Z(2.8), X(5), Z(-2.2), X(13), Z(2.5)); g.stroke();
    drawScatteredGrass(g, X, Z, r, side, '#658f45', ['#fff4b4', '#ffffff']);
  } else if (worldId === 'candy') {
    // 5. Candy Kingdom: pastel cream-strawberry checkerboard + pink cream river + colorful sprinkles!
    g.fillStyle = '#fdeee9'; g.fillRect(0, 0, w, h);
    const tile = 68;
    for (let y = 0; y < h; y += tile) {
      for (let x = 0; x < w; x += tile) {
        if (((Math.floor(x / tile) + Math.floor(y / tile)) % 2) === 0) {
          g.fillStyle = 'rgba(247, 198, 210, 0.42)';
          g.fillRect(x, y, tile, tile);
        }
      }
    }
    // Strawberry milkshake pond in middle
    drawOrganicPool(g, X, Z, r, '#fff5e4', '#f7b2c6', '#ee93b0', '#e3779a', 'rgba(255,250,248,0.65)');
    // Rainbow candy sprinkles scattered around!
    const sprCols = ['#f26b6b', '#f7c948', '#68c982', '#64b8e8', '#b882e8'];
    for (let i = 0; i < 75; i++) {
      g.save();
      g.translate(r() * w, r() * h); g.rotate(r() * Math.PI);
      g.fillStyle = sprCols[i % sprCols.length];
      roundRectPath(g, -7, -2.5, 14, 5, 2.5); g.fill();
      g.restore();
    }
  } else if (worldId === 'rainbow') {
    // 6. Rainbow Sky Island: bright sky-blue expanse + puffy white painted cloud sea!
    const sg = g.createLinearGradient(0, 0, 0, h);
    sg.addColorStop(0, '#7cc0eb'); sg.addColorStop(0.5, '#a8daf6'); sg.addColorStop(1, '#d8effc');
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    // Layered soft cloud puffs across the sky-page
    for (let i = 0; i < 42; i++) {
      const cx = r() * w, cy = r() * h, rad = 38 + r() * 75;
      g.fillStyle = r() > 0.35 ? 'rgba(255,253,246,0.72)' : 'rgba(235,244,252,0.6)';
      g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
    }
    // Soft sunbeams & little stars
    g.fillStyle = 'rgba(255,240,165,0.65)';
    for (let i = 0; i < 20; i++) drawStar4(g, r() * w, r() * h, 6 + r() * 5);
  } else if (worldId === 'mushroom') {
    // 7. Mushroom Village: warm golden-autumn forest floor + stone cobblestone village plaza!
    fillWashes(g, w, h, r, '#92ac72', ['#86ac6f', '#b3bf76', '#c2ac62']);
    // Big cozy central stone plaza circle
    g.fillStyle = '#e9d8b6';
    g.beginPath(); g.ellipse(X(0.4), Z(1.6), w*.465, h*.253, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff5e0'; g.lineWidth = 6; g.stroke();
    // Cobblestones in plaza
    for (let i = 0; i < 95; i++) {
      const sx = -8 + r() * 17, sz = -3.8 + r() * 10.5;
      g.fillStyle = r() > 0.4 ? '#efe2c4' : '#dcc9a2';
      g.strokeStyle = 'rgba(110,82,48,0.22)'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(X(sx), Z(sz), 18 + r() * 12, 12 + r() * 7, r() * 2, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    for (let i=0;i<620;i++) {
      const x=(side==='left'?-1:1)*r()*13.5, z=r()*17.8-8.9;
      if(Math.hypot(x*.86,z-1.6)<5.7)continue;
      g.fillStyle=['#799047','#97602f','#fbdb79','#b45632','#e3ab50','#516e48'][i%6];
      g.beginPath();g.ellipse(X(x),Z(z),w*(.004+r()*.011),w*.004,r()*Math.PI,0,Math.PI*2);g.fill();
    }
    drawScatteredGrass(g, X, Z, r, side, '#8a7a38', ['#e37c46', '#f2b844']);
  } else if (worldId === 'winter') {
    // 8. Snowy Winter Island: soft cream-snow banks + crisp glacial skating lake + snowflakes!
    fillWashes(g, w, h, r, '#edf3fa', ['#dce8f5', '#ffffff', '#cfe0f0']);
    drawOrganicPool(g, X, Z, r, '#ffffff', '#b8ddf2', '#95c9ea', '#74b3de', 'rgba(255,255,255,0.82)');
    // Printed snowflakes on banks
    g.strokeStyle = 'rgba(130, 175, 220, 0.52)'; g.lineWidth = 2.5;
    for (let i = 0; i < 32; i++) {
      const fx = r() * w, fy = r() * h, fr = 7 + r() * 7;
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        g.beginPath(); g.moveTo(fx - Math.cos(a) * fr, fy - Math.sin(a) * fr); g.lineTo(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr); g.stroke();
      }
    }
  } else {
    // 9. Starlit Fairy Night: midnight indigo enchanted lake + golden constellation reflections!
    fillWashes(g, w, h, r, '#3d585e', ['#2d4550', '#48666a', '#24364a']);
    drawOrganicPool(g, X, Z, r, '#607894', '#335d8a', '#234672', '#173156', 'rgba(255,240,170,0.42)');
    g.fillStyle = 'rgba(255, 242, 165, 0.72)';
    for (let i = 0; i < 34; i++) drawStar4(g, r() * w, r() * h, 5 + r() * 6);
  }

  // Soft center book-gutter shadow along spine edge
  const gutter = side === 'left'
    ? g.createLinearGradient(w - 64, 0, w, 0)
    : g.createLinearGradient(0, 0, 64, 0);
  if (side === 'left') {
    gutter.addColorStop(0, 'rgba(42,26,14,0)'); gutter.addColorStop(1, 'rgba(42,26,14,0.22)');
    g.fillStyle = gutter; g.fillRect(w - 64, 0, 64, h);
  } else {
    gutter.addColorStop(0, 'rgba(42,26,14,0.24)'); gutter.addColorStop(1, 'rgba(42,26,14,0)');
    g.fillStyle = gutter; g.fillRect(0, 0, 64, h);
  }
  g.restore();
  return c;
}

function fillWashes(g, w, h, r, base, cols) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    const px = r() * w, py = r() * h, rad = 36 + r() * 100;
    const gr = g.createRadialGradient(px, py, 0, px, py, rad);
    const col = cols[Math.floor(r() * cols.length)];
    gr.addColorStop(0, rgba(col, 0.25)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }
}

function drawOrganicPool(g, X, Z, r, rimCol, cOuter, cMid, cDeep, rippleCol) {
  const pondPts = [
    [-9.8, 0.2], [-9.4, -2.5], [-6.8, -4.1], [-2.5, -4.6], [2.4, -4.4],
    [5.8, -3.2], [7.3, -0.8], [7.5, 2.4], [6.4, 5.6], [3.5, 7.2],
    [-1.5, 7.6], [-6.4, 7.0], [-9.2, 5.2], [-10.0, 2.8],
  ];
  traceSmoothPoly(g, pondPts.map(([x, z]) => [X(x * 1.06), Z(z * 1.06 + 0.12)]));
  g.fillStyle = rimCol; g.fill();
  g.strokeStyle = 'rgba(255,250,238,0.65)'; g.lineWidth = 5; g.stroke();

  traceSmoothPoly(g, pondPts.map(([x, z]) => [X(x), Z(z)]));
  const wg = g.createRadialGradient(X(-1.0), Z(1.8), 30, X(-1.0), Z(1.8), 640);
  wg.addColorStop(0, cDeep); wg.addColorStop(0.65, cMid); wg.addColorStop(1, cOuter);
  g.fillStyle = wg; g.fill();

  g.save();
  traceSmoothPoly(g, pondPts.map(([x, z]) => [X(x * 0.94), Z(z * 0.94)])); g.clip();
  g.strokeStyle = rippleCol; g.lineCap = 'round';
  for (let i = 0; i < 95; i++) {
    const rx = -9.4 + r() * 17, rz = -4.2 + r() * 11, len = 0.45 + r() * 1.1;
    g.lineWidth = 2.5 + r() * 2;
    g.beginPath(); g.moveTo(X(rx - len * 0.5), Z(rz)); g.quadraticCurveTo(X(rx), Z(rz - 0.12), X(rx + len * 0.5), Z(rz)); g.stroke();
  }
  g.restore();
}

function drawScatteredGrass(g, X, Z, r, side, grassCol, flowerCols) {
  for (let i = 0; i < 75; i++) {
    const gx = (side === 'left' ? -13 + r() * 12.8 : 0.2 + r() * 12.8);
    const gz = -8.2 + r() * 16.4;
    if (gx > -9.6 && gx < 7.2 && gz > -4.2 && gz < 7.3) continue;
    g.strokeStyle = grassCol; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(X(gx), Z(gz)); g.lineTo(X(gx - 0.14), Z(gz - 0.34));
    g.moveTo(X(gx), Z(gz)); g.lineTo(X(gx + 0.16), Z(gz - 0.3)); g.stroke();
    if (r() < 0.28) {
      g.fillStyle = flowerCols[Math.floor(r() * flowerCols.length)];
      g.beginPath(); g.arc(X(gx), Z(gz - 0.38), 5.5, 0, Math.PI * 2); g.fill();
    }
  }
}

export function paintDeskCanvas(w = 768, h = 768, worldId = 'pond', targetCanvas = null) {
  const c = targetCanvas || document.createElement('canvas');
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext('2d');
  const r = rng(303 + worldId.charCodeAt(0) * 11);

  const palettes = {
    pond: ['#eee2c8', '#e6d8bc'],
    ocean: ['#d9ecef', '#c5dfe6'],
    sakura: ['#f6e6df', '#ebd5cf'],
    farm: ['#eee6cd', '#e2d7b6'],
    candy: ['#f9e7e0', '#f1d6d0'],
    rainbow: ['#e2eef8', '#cfe3f4'],
    mushroom: ['#dfdfbd', '#6ba49e'],
    winter: ['#e3ecf5', '#d0dfee'],
    night: ['#28355b', '#1b2442'],
  };
  const [c0, c1] = palettes[worldId] || palettes.pond;
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(.32, c0); gr.addColorStop(.68, c1);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);

  if (worldId === 'mushroom') {
    g.save();
    g.filter='blur(5px)';
    for (let i=0;i<15;i++) {
      const dx=i%2?1:-1;
      g.fillStyle='rgba(32,77,42,.13)';
      g.beginPath();g.ellipse(w*(.56+dx*(.12+.07*r())),h*(.33+r()*.33),12,40,dx*(.55+r()),0,2*Math.PI);g.fill();
    }
    g.restore();
  }
  if (worldId === 'night') {
    g.fillStyle = 'rgba(255, 244, 180, 0.28)';
    for (let i = 0; i < 42; i++) drawStar4(g, r() * w, r() * h, 2.5 + r() * 4.5);
  } else {
    g.fillStyle = 'rgba(130, 114, 88, 0.06)';
    for (let i = 0; i < 18; i++) {
      g.beginPath(); g.ellipse(r() * w, r() * h, 40 + r() * 80, 20 + r() * 34, -0.5, 0, Math.PI * 2); g.fill();
    }
  }
  return c;
}

// ---------------------------------------------------------------------------
// 9 CUSTOM MULTIPLICATION PAD STYLES (Lily, Shell, Blossom, Clover, Biscuit, Cloud, Stump, Ice, Moon)
// ---------------------------------------------------------------------------
export function paintThemedPadCanvas(style = 'lily', w = 256, h = 256, seed = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const r = rng(seed);
  const cx = w / 2, cy = h / 2, rad = w * 0.45;
  g.clearRect(0, 0, w, h);

  if (style === 'shell') {
    const gr = g.createRadialGradient(cx, cy - 20, 10, cx, cy, rad);
    gr.addColorStop(0, '#fff7e8'); gr.addColorStop(0.7, '#f2d5b2'); gr.addColorStop(1, '#d9ab82');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#9c6e46'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = 'rgba(166,114,72,0.45)'; g.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * rad * 0.9, cy + Math.sin(a) * rad * 0.9); g.stroke();
    }
  } else if (style === 'blossom') {
    g.fillStyle = '#f8c3d2'; g.strokeStyle = '#b45a74'; g.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      g.beginPath(); g.arc(cx + Math.cos(a) * rad * 0.45, cy + Math.sin(a) * rad * 0.45, rad * 0.52, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.fillStyle = '#fce8ee'; g.beginPath(); g.arc(cx, cy, rad * 0.52, 0, Math.PI * 2); g.fill();
  } else if (style === 'clover') {
    g.fillStyle = '#82bf56'; g.strokeStyle = '#3f6e24'; g.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      g.beginPath(); g.arc(cx + Math.cos(a) * rad * 0.4, cy + Math.sin(a) * rad * 0.4, rad * 0.54, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.fillStyle = '#9ed46e'; g.beginPath(); g.arc(cx, cy, rad * 0.45, 0, Math.PI * 2); g.fill();
  } else if (style === 'biscuit') {
    g.fillStyle = '#e7b576'; g.strokeStyle = '#9a6530'; g.lineWidth = 6;
    g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#fff3df'; g.beginPath(); g.arc(cx, cy, rad * 0.8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f29eb4'; g.lineWidth = 4; g.setLineDash([8, 6]);
    g.beginPath(); g.arc(cx, cy, rad * 0.72, 0, Math.PI * 2); g.stroke();
  } else if (style === 'cloud') {
    g.fillStyle = '#fffdf8'; g.strokeStyle = '#9bc2df'; g.lineWidth = 5;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      g.beginPath(); g.arc(cx + Math.cos(a) * rad * 0.42, cy + Math.sin(a) * rad * 0.42, rad * 0.48, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, rad * 0.65, 0, Math.PI * 2); g.fill();
  } else if (style === 'stump') {
    g.fillStyle = '#8b5732'; g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8cfa0'; g.beginPath(); g.arc(cx, cy, rad * 0.84, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#b98f58'; g.lineWidth = 3;
    for (const f of [0.64, 0.42, 0.22]) { g.beginPath(); g.arc(cx, cy, rad * f, 0, Math.PI * 2); g.stroke(); }
  } else if (style === 'ice') {
    const gr = g.createRadialGradient(cx - 18, cy - 18, 10, cx, cy, rad);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#cfeafa'); gr.addColorStop(1, '#8cc4e4');
    g.fillStyle = gr; g.strokeStyle = '#5a94bc'; g.lineWidth = 5;
    g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (style === 'moon') {
    const gr = g.createRadialGradient(cx, cy, 10, cx, cy, rad);
    gr.addColorStop(0, '#fff4b0'); gr.addColorStop(0.75, '#e8b948'); gr.addColorStop(1, '#a87824');
    g.fillStyle = gr; g.strokeStyle = '#fff3b8'; g.lineWidth = 5;
    g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill(); g.stroke();
  } else {
    // Classic green lily pad
    g.beginPath(); g.arc(cx, cy, rad, 0.22, Math.PI * 2 - 0.16); g.lineTo(cx, cy); g.closePath();
    const gr = g.createRadialGradient(cx - rad * 0.2, cy - rad * 0.2, 8, cx, cy, rad);
    gr.addColorStop(0, '#8ec856'); gr.addColorStop(0.75, '#68a642'); gr.addColorStop(1, '#4f8531');
    g.fillStyle = gr; g.fill(); g.strokeStyle = '#385d22'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = 'rgba(235, 248, 200, 0.48)'; g.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const a = 0.45 + (i / 8.5) * (Math.PI * 2 - 0.75) + (r() - 0.5) * 0.06;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * rad * 0.84, cy + Math.sin(a) * rad * 0.84); g.stroke();
    }
  }
  return c;
}
export const paintLilyPadCanvas = (w = 256, h = 256, seed = 1) => paintThemedPadCanvas('lily', w, h, seed);

// ---------------------------------------------------------------------------
// WORLD-SPECIFIC PAPERCRAFT LANDMARKS (Pages 1 through 9!)
// ---------------------------------------------------------------------------
export function mountainOutline(w, h, bumps, seed) {
  return shape.hill(rng(seed), { w, h, bumps, n: 80 });
}

export function paintMountain(baseColor, crestColor, snowCap = false) {
  return (P) => {
    const { box, r } = P;
    P.gradient(shade(baseColor, -0.14), baseColor, 0);
    P.layer((g) => {
      g.beginPath(); g.moveTo(box.x0 - 0.5, box.y0);
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        g.lineTo(box.x0 + u * box.w, box.h * (0.48 + 0.16 * Math.sin(u * Math.PI * 3.2 + r() * 0.2)));
      }
      g.lineTo(box.x1 + 0.5, box.y0); g.closePath(); g.fill();
    }, shade(baseColor, -0.1), { depth: 0.85, lip: 0.85 });
    P.layer((g) => {
      g.fillRect(box.x0, box.h * (snowCap ? 0.56 : 0.68), box.w, box.h * 0.5);
    }, snowCap ? '#f7fbff' : crestColor, { alpha: snowCap ? 0.92 : 0.35, shadow: 0, lip: 0 });
    P.felt(0.5);
  };
}

export function paintCloud(tint = '#fff8e8') {
  return (P) => {
    P.gradient(shade(tint, -0.09), tint, 0);
    P.layer((g) => {
      const { x0, y0, w, h } = P.box;
      g.beginPath(); g.ellipse(x0 + w * 0.5, y0 + h * 0.58, w * 0.36, h * 0.34, 0, 0, Math.PI * 2); g.fill();
    }, '#fffdf6', { depth: 0.7, alpha: 0.85, shadow: 0.45 });
    P.felt(0.4);
  };
}

export function sunOutline(rVal = 1.65) {
  return shape.radial(rng(55), { cx: 0, cy: rVal * 1.1, rx: rVal, ry: rVal, lobes: 12, depth: 0.2, n: 100 });
}
export function paintSun() {
  return (P) => {
    const cx = (P.box.x0 + P.box.x1) / 2, cy = (P.box.y0 + P.box.y1) / 2, rad = P.U * 0.34;
    P.fill('#f2ae32');
    P.layer((g) => { g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill(); }, '#fbd456', { depth: 1.0, rim: 0.6 });
    P.draw((g) => {
      g.fillStyle = '#4a2b12';
      g.beginPath(); g.arc(cx - rad * 0.32, cy + rad * 0.14, rad * 0.1, 0, Math.PI * 2); g.arc(cx + rad * 0.32, cy + rad * 0.14, rad * 0.1, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(235,105,78,0.6)';
      g.beginPath(); g.ellipse(cx - rad * 0.46, cy - rad * 0.05, rad * 0.13, rad * 0.08, 0, 0, Math.PI * 2); g.ellipse(cx + rad * 0.46, cy - rad * 0.05, rad * 0.13, rad * 0.08, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#4a2b12'; g.lineWidth = rad * 0.09; g.lineCap = 'round';
      g.beginPath(); g.arc(cx, cy - rad * 0.02, rad * 0.24, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
    });
    P.felt(0.45);
  };
}

// Page 2 (Ocean): Coral Reefs, Kelp & Giant Pearl Clam!
export function coralOutline(seed = 211) {
  return shape.radial(rng(seed), { cx: 0, cy: 1.65, rx: 1.55, ry: 1.55, lobes: 7, depth: 0.32, wobble: 0.05, n: 90, stalk: { w: 0.85, base: 0 } });
}
export function paintCoral(col = '#ee7b6e', accent = '#ffd4a2') {
  return (P) => {
    const { r } = P;
    P.gradient(shade(col, -0.18), col, 0);
    P.layer((g) => {
      for (let i = 0; i < 14; i++) {
        g.beginPath(); g.arc((r() - 0.5) * 2.2, 0.7 + r() * 2.1, 0.14 + r() * 0.12, 0, Math.PI * 2); g.fill();
      }
    }, accent, { depth: 0.55 });
    P.felt(0.45);
  };
}
export function kelpOutline() {
  return [[-0.55, 0], [0.55, 0], [0.75, 1.3], [0.35, 2.5], [0.62, 3.8], [0, 4.4], [-0.55, 3.6], [-0.28, 2.3], [-0.68, 1.1]];
}
export function paintKelp() {
  return (P) => {
    P.gradient('#2d7c60', '#58b482', 0);
    P.layer((g) => {
      P2.fillLeaf(g, -0.25, 1.2, 0.9, 0.7, 0.35);
      P2.fillLeaf(g, 0.25, 2.2, 0.95, 2.4, 0.35);
      P2.fillLeaf(g, -0.18, 3.3, 0.85, 0.8, 0.35);
    }, '#7cd098', { depth: 0.55 });
    P.felt(0.45);
  };
}
export function clamOutline() {
  return shape.mound(rng(230), { w: 3.1, h: 2.35, lobes: 7, depth: 0.12, n: 80 });
}
export function paintClam() {
  return (P) => {
    P.gradient('#cf7c9c', '#f5b8cc', 0);
    P.draw((g) => {
      g.strokeStyle = 'rgba(130,52,82,0.35)'; g.lineWidth = 0.06;
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(0, 0.08); g.lineTo(i * 0.42, 2.15); g.stroke(); }
    });
    P.layer((g) => { g.beginPath(); g.arc(0, 0.95, 0.54, 0, Math.PI * 2); g.fill(); }, '#fff9eb', { depth: 0.85 });
    P.glow((gc) => { gc.beginPath(); gc.arc(0, 0.95, 0.46, 0, Math.PI * 2); gc.fill(); });
    P.felt(0.4);
  };
}

// Page 3 (Sakura Hill): Sakura Trees + Red Torii Gate!
export function sakuraTreeOutline(seed = 12) {
  return shape.radial(rng(seed), { cx: 0, cy: 3.3, rx: 2.35, ry: 1.95, lobes: 7, depth: 0.16, wobble: 0.04, n: 100, stalk: { w: 0.72, base: 0 } });
}
export function paintSakuraTree(leafTint = null) {
  return (P) => {
    const { r } = P;
    const c1 = leafTint ? shade(leafTint, -0.15) : '#d47590';
    const c2 = leafTint || '#f1a5b9';
    P.gradient(c1, c2, 0);
    P.layer((g) => {
      P2.fillLimb(g, 0, 0, 0.05, 1.4, 0, 3.0, 0.52, 0.26);
      P2.fillLimb(g, -0.04, 1.9, -0.6, 2.5, -1.25, 3.45, 0.22, 0.08);
      P2.fillLimb(g, 0.04, 2.0, 0.65, 2.6, 1.3, 3.5, 0.22, 0.08);
    }, '#7a4b32', { depth: 0.85 });
    const puffs = [[-1.1, 3.35, 0.7, mix(c2, '#fff', 0.1)], [1.1, 3.45, 0.68, mix(c2, '#fff', 0.1)], [0, 4.15, 0.76, mix(c2, '#fff', 0.25)], [0, 3.25, 0.8, mix(c2, '#fff', 0.32)]];
    for (const [px, py, rad, col] of puffs) {
      P.layer((g) => { g.beginPath(); g.arc(px, py, rad, 0, Math.PI * 2); g.fill(); }, col, { depth: 0.7 });
    }
    P.layer((g) => {
      for (let i = 0; i < 14; i++) {
        const fx = -1.5 + r() * 3.0, fy = 2.1 + r() * 2.4;
        if (Math.hypot(fx / 2.0, (fy - 3.3) / 1.65) > 0.95) continue;
        g.beginPath(); g.arc(fx, fy, 0.14, 0, Math.PI * 2); g.fill();
      }
    }, '#fff4e6', { depth: 0.4 });
    P.felt(0.5);
  };
}

// Page 4 (Green Farm): Red Farm Barn + Windmill!
export function barnOutline() {
  return [[-2.1, 0], [2.1, 0], [2.1, 2.25], [1.45, 3.45], [0, 4.05], [-1.45, 3.45], [-2.1, 2.25]];
}
export function paintBarn() {
  return (P) => {
    P.gradient('#b8392d', '#d64c3e', 0);
    // White roof trim
    P.layer((g) => {
      g.beginPath(); g.moveTo(-2.15, 2.25); g.lineTo(-1.45, 3.48); g.lineTo(0, 4.08); g.lineTo(1.45, 3.48); g.lineTo(2.15, 2.25);
      g.lineTo(1.8, 2.25); g.lineTo(1.22, 3.2); g.lineTo(0, 3.72); g.lineTo(-1.22, 3.2); g.lineTo(-1.8, 2.25); g.closePath(); g.fill();
    }, '#fbf3e0', { depth: 0.65 });
    // Big cross-braced barn door + loft window
    P.layer((g) => { g.fillRect(-0.92, 0.05, 1.84, 1.75); }, '#8f2920', { depth: 0.55 });
    P.draw((g) => {
      g.strokeStyle = '#fbf3e0'; g.lineWidth = 0.14;
      g.strokeRect(-0.92, 0.08, 1.84, 1.72);
      g.beginPath(); g.moveTo(-0.9, 0.1); g.lineTo(0.9, 1.78); g.moveTo(0.9, 0.1); g.lineTo(-0.9, 1.78); g.stroke();
      g.fillStyle = '#f8d262'; g.beginPath(); g.arc(0, 2.75, 0.42, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fbf3e0'; g.lineWidth = 0.1; g.stroke();
    });
    P.felt(0.45);
  };
}

// Page 5 (Candy Kingdom): 3D Layered Cake Castle + Giant Spiral Lollipops!
export function cakeCastleOutline() {
  return [[-2.35, 0], [2.35, 0], [2.35, 1.65], [1.72, 1.65], [1.72, 3.05], [1.02, 3.05], [1.02, 4.1], [0.22, 4.1], [0, 4.85], [-0.22, 4.1], [-1.02, 4.1], [-1.02, 3.05], [-1.72, 3.05], [-1.72, 1.65], [-2.35, 1.65]];
}
export function paintCakeCastle() {
  return (P) => {
    P.gradient('#f5d8b8', '#fff4e2', 0);
    // Pink frosting drips on each tier
    const tiers = [[2.35, 1.65, '#f49cb8'], [1.72, 3.05, '#f7b4c9'], [1.02, 4.1, '#f484a6']];
    for (const [hw, ty, col] of tiers) {
      P.layer((g) => {
        g.beginPath(); g.moveTo(-hw, ty); g.lineTo(hw, ty); g.lineTo(hw, ty - 0.35);
        for (let x = hw; x >= -hw; x -= 0.45) g.quadraticCurveTo(x - 0.11, ty - 0.62, x - 0.22, ty - 0.35);
        g.closePath(); g.fill();
      }, col, { depth: 0.65 });
    }
    // Strawberries & golden candle flame on top!
    P.layer((g) => {
      for (const [sx, sy] of [[-1.6, 1.82], [0, 1.82], [1.6, 1.82], [-0.9, 3.22], [0.9, 3.22]]) {
        g.beginPath(); g.arc(sx, sy, 0.24, 0, Math.PI * 2); g.fill();
      }
    }, '#e64758', { depth: 0.55 });
    P.layer((g) => { g.beginPath(); g.ellipse(0, 4.55, 0.22, 0.35, 0, 0, Math.PI * 2); g.fill(); }, '#ffd44c', { depth: 0.5 });
    P.glow((gc) => { gc.beginPath(); gc.arc(0, 4.55, 0.28, 0, Math.PI * 2); gc.fill(); });
    // Cute wafer door
    P.layer((g) => { g.beginPath(); g.rect(-0.48, 0, 0.96, 0.85); g.arc(0, 0.85, 0.48, 0, Math.PI); g.fill(); }, '#a6623a', { depth: 0.55 });
    P.felt(0.4);
  };
}
export function lollipopOutline() {
  return shape.radial(rng(550), { cx: 0, cy: 3.1, rx: 1.38, ry: 1.38, lobes: 1, depth: 0.02, n: 72, stalk: { w: 0.28, base: 0 } });
}
export function paintLollipop(col = '#f2789b') {
  return (P) => {
    P.fill('#fff4df');
    P.layer((g) => { g.beginPath(); g.arc(0, 3.1, 1.32, 0, Math.PI * 2); g.fill(); }, col, { depth: 0.65 });
    // Spiral candy swirl
    P.draw((g) => {
      g.strokeStyle = '#fff9f0'; g.lineWidth = 0.2; g.lineCap = 'round';
      g.beginPath();
      for (let i = 0; i <= 54; i++) {
        const a = i * 0.32, rad = (i / 54) * 1.12;
        const x = Math.cos(a) * rad, y = 3.1 + Math.sin(a) * rad;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    });
    P.felt(0.35);
  };
}

// Page 6 (Rainbow Sky): Hot-Air Balloons + 7-Band Rainbow!
export function balloonOutline() {
  return [[-0.55, 0], [0.55, 0], [0.55, 0.72], [0.35, 1.15], [1.25, 2.35], [1.45, 3.35], [1.02, 4.25], [0, 4.6], [-1.02, 4.25], [-1.45, 3.35], [-1.25, 2.35], [-0.35, 1.15], [-0.55, 0.72]];
}
export function paintBalloon(c1 = '#ec6a5e', c2 = '#f7cf54') {
  return (P) => {
    P.fill(c1);
    P.layer((g) => {
      g.beginPath(); g.ellipse(0, 3.1, 0.85, 1.48, 0, 0, Math.PI * 2); g.fill();
    }, c2, { depth: 0.5 });
    P.layer((g) => {
      g.beginPath(); g.ellipse(0, 3.1, 0.38, 1.5, 0, 0, Math.PI * 2); g.fill();
    }, '#fff7e6', { depth: 0.45 });
    P.layer((g) => { g.fillRect(-0.55, 0, 1.1, 0.75); }, '#b87c42', { depth: 0.65 });
    P.felt(0.4);
  };
}

// Page 8 (Snowy Winter): Snow-Capped Pine Trees + Smiling Snowman!
export function pineOutline() {
  return [
    [-0.4, 0], [0.4, 0], [0.4, 0.75], [1.75, 0.85], [0.95, 2.05], [1.45, 2.15],
    [0.72, 3.25], [1.05, 3.32], [0, 4.55], [-1.05, 3.32], [-0.72, 3.25],
    [-1.45, 2.15], [-0.95, 2.05], [-1.75, 0.85], [-0.4, 0.75],
  ];
}
export function paintSnowPine() {
  return (P) => {
    P.gradient('#2d6454', '#43846e', 0);
    P.layer((g) => { g.fillRect(-0.36, 0, 0.72, 0.85); }, '#754b2c', { depth: 0.5 });
    // Snow dusted tiers
    P.layer((g) => {
      g.beginPath(); g.moveTo(-1.05, 3.35); g.lineTo(0, 4.55); g.lineTo(1.05, 3.35); g.closePath();
      g.moveTo(-1.35, 2.18); g.lineTo(-0.5, 2.95); g.lineTo(0.5, 2.95); g.lineTo(1.35, 2.18); g.closePath();
      g.fill();
    }, '#f6fbff', { depth: 0.55, alpha: 0.92 });
    P.felt(0.45);
  };
}
export function snowmanOutline() {
  return [[-1.05, 0], [1.05, 0], [1.22, 0.75], [0.9, 1.55], [0.96, 2.25], [0.65, 2.85], [0.85, 2.92], [0.55, 3.72], [-0.55, 3.72], [-0.85, 2.92], [-0.65, 2.85], [-0.96, 2.25], [-0.9, 1.55], [-1.22, 0.75]];
}
export function paintSnowman() {
  return (P) => {
    P.gradient('#dbe8f4', '#ffffff', 0);
    // Red cozy scarf
    P.layer((g) => { g.fillRect(-0.95, 1.48, 1.9, 0.34); g.fillRect(0.42, 0.92, 0.32, 0.7); }, '#d9453c', { depth: 0.65 });
    // Top hat
    P.layer((g) => { g.fillRect(-0.85, 2.84, 1.7, 0.22); g.fillRect(-0.55, 3.0, 1.1, 0.72); }, '#2c3d58', { depth: 0.65 });
    // Carrot nose & smiling eyes
    P.draw((g) => {
      g.fillStyle = '#241b16';
      g.beginPath(); g.arc(-0.32, 2.42, 0.1, 0, Math.PI * 2); g.arc(0.32, 2.42, 0.1, 0, Math.PI * 2);
      g.arc(0, 1.05, 0.09, 0, Math.PI * 2); g.arc(0, 0.62, 0.09, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ee7b2e';
      g.beginPath(); g.moveTo(0, 2.28); g.lineTo(0.45, 2.15); g.lineTo(0, 2.08); g.closePath(); g.fill();
    });
    P.felt(0.4);
  };
}

// Page 9 (Starlit Fairy Night): Fairytale Glowing Star-Castle!
export function starCastleOutline() {
  return [[-2.4, 0], [2.4, 0], [2.4, 2.9], [2.75, 2.9], [1.95, 4.35], [1.25, 2.9], [0.9, 2.9], [0.9, 3.9], [1.25, 3.9], [0, 5.6], [-1.25, 3.9], [-0.9, 3.9], [-0.9, 2.9], [-1.25, 2.9], [-1.95, 4.35], [-2.75, 2.9], [-2.4, 2.9]];
}
export function paintStarCastle() {
  return (P) => {
    P.gradient('#2d3f6b', '#47619c', 0);
    P.layer((g) => {
      g.beginPath(); g.moveTo(-1.25, 3.9); g.lineTo(0, 5.6); g.lineTo(1.25, 3.9); g.closePath();
      g.moveTo(-2.75, 2.9); g.lineTo(-1.95, 4.35); g.lineTo(-1.2, 2.9); g.closePath();
      g.moveTo(1.2, 2.9); g.lineTo(1.95, 4.35); g.lineTo(2.75, 2.9); g.closePath(); g.fill();
    }, '#6a58a8', { depth: 0.7 });
    // Glowing golden arched windows & gate
    const wins = [[0, 1.0, 0.52, 0.95], [0, 2.7, 0.35, 0.55], [-1.85, 1.9, 0.26, 0.48], [1.85, 1.9, 0.26, 0.48]];
    P.layer((g) => {
      for (const [wx, wy, ww, wh] of wins) { g.beginPath(); g.rect(wx - ww / 2, wy - wh / 2, ww, wh); g.arc(wx, wy + wh / 2, ww / 2, 0, Math.PI); g.fill(); }
    }, '#ffd966', { depth: 0.45 });
    P.glow((gc) => {
      for (const [wx, wy, ww, wh] of wins) { gc.beginPath(); gc.rect(wx - ww / 2, wy - wh / 2, ww, wh); gc.arc(wx, wy + wh / 2, ww / 2, 0, Math.PI); gc.fill(); }
    });
    P.felt(0.45);
  };
}

// Existing beloved props (kept crisp!)
export function bushOutline(w = 2.8, h = 1.35, seed = 41) { return shape.mound(rng(seed), { w, h, lobes: 6, depth: 0.18, n: 64 }); }
export function paintBush(base = '#558e44', berry = '#e9899e') {
  return (P) => {
    const { r, box } = P;
    P.gradient(shade(base, -0.2), base, 0);
    P.layer((g) => { g.beginPath(); g.ellipse(0, box.h * 0.44, box.w * 0.36, box.h * 0.36, 0, 0, Math.PI * 2); g.fill(); }, shade(base, 0.14), { depth: 0.7 });
    P.layer((g) => { for (let i = 0; i < 6; i++) { g.beginPath(); g.arc((r() - 0.5) * box.w * 0.58, box.h * (0.28 + r() * 0.46), P.U * 0.065, 0, Math.PI * 2); g.fill(); } }, berry, { depth: 0.4 });
    P.felt(0.5);
  };
}
export function cattailOutline() { return [[-0.75, 0], [0.75, 0], [0.95, 1.4], [0.45, 2.35], [0.05, 1.9], [-0.18, 2.55], [-0.62, 2.1], [-0.92, 1.2]]; }
export function paintCattails() {
  return (P) => {
    P.fill('#629848');
    P.layer((g) => { P2.fillLimb(g, -0.35, 0, -0.55, 1.0, -0.68, 1.95, 0.22, 0.08); P2.fillLimb(g, 0.35, 0, 0.58, 1.0, 0.72, 1.75, 0.22, 0.08); }, '#7eb45a', { depth: 0.55 });
    P.layer((g) => { g.beginPath(); g.ellipse(-0.2, 2.05, 0.16, 0.36, 0.08, 0, Math.PI * 2); g.ellipse(0.42, 1.88, 0.15, 0.32, -0.1, 0, Math.PI * 2); g.fill(); }, '#7a3f22', { depth: 0.7 });
    P.felt(0.5);
  };
}
export function bambooOutline() { return shape.mound(rng(51), { w: 2.3, h: 3.1, lobes: 5, depth: 0.24, n: 64 }); }
export function paintBamboo() {
  return (P) => {
    const { r } = P;
    P.gradient('#3c7238', '#5c974c', 0);
    P.layer((g) => { for (const [sx, sh, sw] of [[-0.48, 2.75, 0.16], [0.02, 3.05, 0.18], [0.46, 2.65, 0.15]]) g.fillRect(sx - sw / 2, 0, sw, sh); }, '#88be60', { depth: 0.55 });
    P.layer((g) => { for (const [lx, ly, a] of [[-0.6, 1.5, -0.8], [-0.4, 2.4, -0.5], [0.35, 2.4, 0.45], [0.6, 1.5, 0.8]]) P2.fillLeaf(g, lx, ly, 0.72 + r() * 0.12, a, 0.32); }, '#9ed172', { depth: 0.5 });
    P.felt(0.5);
  };
}
export function paintMushroomWall(hasWindow = true) {
  return (P) => {
    const { box } = P;
    P.gradient('#e6d4b0', '#f6ead0', 0);
    P.layer((g) => { g.fillRect(box.x0, 0, box.w, box.h * 0.18); }, '#bfa982', { depth: 0.5 });
    if (hasWindow) {
      const cx = (box.x0 + box.x1) / 2, cy = box.h * 0.56, rad = Math.min(box.w, box.h) * 0.26;
      P.layer((g) => { g.beginPath(); g.arc(cx, cy, rad * 1.15, 0, Math.PI * 2); g.fill(); }, '#215948', { depth: 0.7 });
      P.layer((g) => { g.beginPath(); g.arc(cx, cy, rad * 0.94, 0, Math.PI * 2); g.fill(); }, '#f6c858', { depth: 0.4 });
      P.draw((g) => { g.strokeStyle = '#215948'; g.lineWidth = rad * 0.16; g.beginPath(); g.moveTo(cx - rad, cy); g.lineTo(cx + rad, cy); g.moveTo(cx, cy - rad); g.lineTo(cx, cy + rad); g.stroke(); });
      P.glow((gc) => { gc.beginPath(); gc.arc(cx, cy, rad * 0.92, 0, Math.PI * 2); gc.fill(); });
    }
    P.felt(0.45);
  };
}
export function paintMushroomDoor(side = 'left') {
  return (P) => {
    const { box } = P;
    P.gradient('#1b4f3e', '#266853', 0);
    P.layer((g) => { g.fillRect(box.x0 + 0.08, 0.12, box.w - 0.16, box.h - 0.22); }, '#2f7b62', { depth: 0.5 });
    P.draw((g) => {
      const kx = side === 'left' ? box.x1 - 0.22 : box.x0 + 0.22;
      g.fillStyle = '#f2c652'; g.beginPath(); g.arc(kx, box.h * 0.45, 0.09, 0, Math.PI * 2); g.fill();
    });
    P.felt(0.45);
  };
}
export function paintMushroomCapCanvas(w = 512, h = 512, baseHex = '#c83d2b') {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); const r = rng(707 + baseHex.charCodeAt(1));
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, shade(baseHex, 0.12)); gr.addColorStop(0.6, baseHex); gr.addColorStop(1, shade(baseHex, -0.25));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i=0;i<16;i++) {
    g.fillStyle='rgba(94,31,16,.16)'; g.fillRect(w*i/16,0,2,h);
    g.fillStyle='rgba(255,220,160,.21)'; g.fillRect(w*i/16+2,0,2,h);
  }
  for (let i=0;i<128;i++){
    g.fillStyle='rgba(255,222,157,.69)';g.fillRect(i*w/128,h-19,2,12);
  }
  const rows = [{ y: 0.2, n: 5, rx: 14, ry: 20 }, { y: 0.47, n: 8, rx: 15, ry: 22 }, { y: 0.75, n: 10, rx: 14, ry: 20 }];
  for (let ri = 0; ri < rows.length; ri++) {
    const row = rows[ri];
    for (let i = 0; i < row.n; i++) {
      const cx = ((i + (ri % 2) * 0.5 + 0.25) / row.n) * w, cy = row.y * h + (r() - 0.5) * 14;
      const sc = 0.88 + r() * 0.22, rx = row.rx * sc, ry = row.ry * sc;
      g.fillStyle = 'rgba(80,22,12,0.28)'; g.beginPath(); g.ellipse(cx + 2.5, cy + 3.5, rx * 1.03, ry * 1.02, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f6ecd4'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff9eb'; g.beginPath(); g.ellipse(cx - rx * 0.16, cy - ry * 0.14, rx * 0.58, ry * 0.56, 0, 0, Math.PI * 2); g.fill();
    }
  }
  return c;
}
export function lotusPetalOutline(w = 0.65, h = 1.15) {
  return [[-w * 0.28, 0], [w * 0.28, 0], [w * 0.5, h * 0.42], [w * 0.36, h * 0.82], [0, h], [-w * 0.36, h * 0.82], [-w * 0.5, h * 0.42]];
}
export function paintLotusPetal(tint = '#ec98b0') {
  return (P) => {
    P.gradient(shade(tint, -0.15), mix(tint, '#fff3e8', 0.45), 0);
    P.layer((g) => { g.beginPath(); g.ellipse(0, P.box.h * 0.52, P.box.w * 0.28, P.box.h * 0.38, 0, 0, Math.PI * 2); g.fill(); }, mix(tint, '#fff5ec', 0.55), { depth: 0.45, alpha: 0.75 });
    P.felt(0.4);
  };
}
export function getTokenSpec(kind) {
  switch (kind) {
    case 'sun':
      return {
        outline: shape.radial(rng(801), { cx: 0, cy: 0.42, rx: 0.36, ry: 0.36, lobes: 10, depth: 0.22, n: 56 }),
        paint: (P) => { P.fill('#f2aa2c'); P.layer((g) => { g.beginPath(); g.arc(0, 0.42, 0.22, 0, Math.PI * 2); g.fill(); }, '#fde06c', { depth: 0.6 }); P.felt(0.4); },
      };
    case 'koi':
      return {
        outline: [[-0.42, 0.36], [-0.22, 0.56], [0.16, 0.6], [0.42, 0.42], [0.18, 0.18], [-0.2, 0.2], [-0.42, 0.08], [-0.3, 0.34]],
        paint: (P) => { P.fill('#f8efe0'); P.layer((g) => { g.beginPath(); g.arc(0.14, 0.42, 0.16, 0, Math.PI * 2); g.arc(-0.14, 0.36, 0.13, 0, Math.PI * 2); g.fill(); }, '#e65c32', { depth: 0.5 }); P.felt(0.4); },
      };
    case 'dragonfly':
      return {
        outline: [[-0.44, 0.48], [-0.12, 0.66], [0.12, 0.66], [0.44, 0.48], [0.16, 0.34], [0.08, 0.04], [-0.08, 0.04], [-0.16, 0.34]],
        paint: (P) => { P.fill('#b8dfe6'); P.layer((g) => { g.beginPath(); g.ellipse(0, 0.34, 0.1, 0.26, 0, 0, Math.PI * 2); g.fill(); }, '#e47c32', { depth: 0.5 }); P.felt(0.35); },
      };
    case 'frog':
      return {
        outline: shape.mound(rng(804), { w: 0.72, h: 0.66, lobes: 3, depth: 0.14, n: 48 }),
        paint: (P) => { P.gradient('#5b9d36', '#84c552', 0); P.layer((g) => { g.beginPath(); g.ellipse(0, 0.24, 0.22, 0.16, 0, 0, Math.PI * 2); g.fill(); }, '#f5edc8', { depth: 0.4 }); P.felt(0.45); },
      };
    case 'lotus':
      return {
        outline: [[-0.38, 0.05], [0.38, 0.05], [0.42, 0.48], [0.16, 0.72], [-0.16, 0.72], [-0.42, 0.48]],
        paint: (P) => { P.fill('#fff4df'); P.layer((g) => { g.beginPath(); g.ellipse(0, 0.46, 0.38, 0.24, 0, 0, Math.PI * 2); g.fill(); }, '#f49cb8', { depth: 0.55 }); P.layer((g) => { g.beginPath(); g.arc(0, 0.64, 0.12, 0, Math.PI * 2); g.fill(); }, '#e64758', { depth: 0.45 }); P.felt(0.4); },
      };
    case 'petal':
      return {
        outline: shape.radial(rng(806), { cx: 0, cy: 0.4, rx: 0.36, ry: 0.36, lobes: 5, depth: 0.25, n: 54 }),
        paint: (P) => { P.fill('#f29cb5'); P.layer((g) => { g.beginPath(); g.arc(0, 0.4, 0.16, 0, Math.PI * 2); g.fill(); }, '#fde2ea', { depth: 0.45 }); P.felt(0.4); },
      };
    case 'mushroom':
      return {
        outline: [[-0.18, 0], [0.18, 0], [0.2, 0.34], [0.42, 0.36], [0.36, 0.64], [0, 0.76], [-0.36, 0.64], [-0.42, 0.36], [-0.2, 0.34]],
        paint: (P) => { P.fill('#f3e5c6'); P.layer((g) => { g.beginPath(); g.ellipse(0, 0.5, 0.42, 0.26, 0, 0, Math.PI * 2); g.fill(); }, '#cc3f2e', { depth: 0.6 }); P.layer((g) => { g.beginPath(); g.arc(-0.14, 0.56, 0.065, 0, Math.PI * 2); g.arc(0.14, 0.54, 0.055, 0, Math.PI * 2); g.fill(); }, '#fbf2dd', { depth: 0.35 }); P.felt(0.45); },
      };
    case 'star':
      return {
        outline: shape.radial(rng(808), { cx: 0, cy: 0.42, rx: 0.38, ry: 0.38, lobes: 6, depth: 0.34, n: 54 }),
        paint: (P) => { P.gradient('#8ac8ee', '#eef8ff', 0); P.layer((g) => { g.beginPath(); g.arc(0, 0.42, 0.16, 0, Math.PI * 2); g.fill(); }, '#ffffff', { depth: 0.5 }); P.felt(0.4); },
      };
    case 'firefly':
    default:
      return {
        outline: shape.radial(rng(809), { cx: 0, cy: 0.42, rx: 0.34, ry: 0.34, lobes: 6, depth: 0.14, n: 50 }),
        paint: (P) => { P.fill('#f2b638'); P.layer((g) => { g.beginPath(); g.arc(0, 0.42, 0.22, 0, Math.PI * 2); g.fill(); }, '#fff29c', { depth: 0.5 }); P.glow((gc) => { gc.beginPath(); gc.arc(0, 0.42, 0.24, 0, Math.PI * 2); gc.fill(); }); P.felt(0.35); },
      };
  }
}
export function rabbitOutline() { const right=[[.36,0],[.45,.14],[.32,.58],[.53,.83],[.6,1.19],[.45,1.48],[.43,2.06],[.32,2.21],[.19,2.14],[.1,1.61]];
  return [...right,...right.slice().reverse().map(([x,y])=>[-x,y])]; }
export function paintRabbit() {
  return (P) => {
    P.fill('#faf3e2');
    P.draw(g=>{
      g.fillStyle='#db8376';
      for(const d of [-1,1]){g.beginPath();g.ellipse(.36*d,1.03,.1,.064,0,0,Math.PI*2);g.fill();}
      g.beginPath();g.arc(0,1.04,.05,0,Math.PI*2);g.fill();
      g.strokeStyle='#815940';g.lineWidth=.026;g.beginPath();g.arc(0,1.04,.112,3.62,5.8);g.stroke();
    });
    P.layer((g) => { g.beginPath(); g.ellipse(-0.24, 1.76, 0.065, 0.26, 0.08, 0, Math.PI * 2); g.ellipse(0.24, 1.76, 0.065, 0.26, -0.08, 0, Math.PI * 2); g.fill(); }, '#f2a5b3', { depth: 0.4 });
    P.layer((g) => { g.fillRect(-0.42, 0.06, 0.84, 0.68); }, '#457da8', { depth: 0.6 });
    P.draw((g) => { g.fillStyle = '#2b1e14'; g.beginPath(); g.arc(-0.18, 1.15, 0.06, 0, Math.PI * 2); g.arc(0.18, 1.15, 0.06, 0, Math.PI * 2); g.fill(); });
    P.felt(0.45);
  };
}
export function fairyOutline() { return [[-0.25, 0], [0.25, 0], [0.95, 0.85], [0.82, 1.48], [0.35, 1.95], [0, 2.15], [-0.35, 1.95], [-0.82, 1.48], [-0.95, 0.85]]; }
export function paintFairy() {
  return (P) => {
    P.fill('#f7d572');
    P.layer((g) => { g.beginPath(); g.arc(0, 1.08, 0.58, 0, Math.PI * 2); g.fill(); }, '#f8c34c', { depth: 0.8 });
    P.layer((g) => { P2.fillLeaf(g, 0, 1.65, 0.55, Math.PI / 2, 0.36); P2.fillLeaf(g, -0.34, 1.56, 0.45, Math.PI * 0.72, 0.35); P2.fillLeaf(g, 0.34, 1.56, 0.45, Math.PI * 0.28, 0.35); P2.fillLeaf(g, 0, 0.52, 0.54, -Math.PI / 2, 0.38); }, '#8bc062', { depth: 0.6 });
    P.glow((gc) => { gc.beginPath(); gc.arc(0, 1.08, 0.56, 0, Math.PI * 2); gc.fill(); });
    P.felt(0.35);
  };
}
export function rainbowOutline(outerR = 7.8, innerR = 5.2) {
  const pts = [];
  for (let i = 0; i <= 36; i++) { const a = Math.PI - (i / 36) * Math.PI; pts.push([Math.cos(a) * outerR, Math.max(0, Math.sin(a) * outerR * 0.78)]); }
  for (let i = 36; i >= 0; i--) { const a = Math.PI - (i / 36) * Math.PI; pts.push([Math.cos(a) * innerR, Math.max(0, Math.sin(a) * innerR * 0.78)]); }
  return pts;
}
export function paintRainbow() {
  return (P) => {
    const bands = ['#e76356', '#f29e44', '#f7d454', '#7bc25d', '#58b7d4', '#7e76c8'];
    P.fill(bands[0]);
    const outerR = 7.8, innerR = 5.2, step = (outerR - innerR) / bands.length;
    bands.forEach((col, i) => {
      const r1 = outerR - i * step, r0 = r1 - step - 0.04;
      P.layer((g) => {
        g.beginPath();
        for (let k = 0; k <= 36; k++) { const a = Math.PI - (k / 36) * Math.PI; const x = Math.cos(a) * r1, y = Math.sin(a) * r1 * 0.78; if (k === 0) g.moveTo(x, y); else g.lineTo(x, y); }
        for (let k = 36; k >= 0; k--) { const a = Math.PI - (k / 36) * Math.PI; g.lineTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.78); }
        g.closePath(); g.fill();
      }, col, { depth: 0.45, shadow: 0.4 });
    });
    P.felt(0.4);
  };
}
export function moonOutline(r = 1.6) { return shape.radial(rng(909), { cx: 0, cy: r, rx: r, ry: r, lobes: 1, depth: 0.02, wobble: 0.01, n: 64 }); }
export function paintMoon() {
  return (P) => {
    const cy = 1.6; P.fill('#f7d86c');
    P.layer((g) => { g.beginPath(); g.arc(0.45, cy + 0.12, 1.18, 0, Math.PI * 2); g.fill(); }, '#2c3d68', { depth: 0.5, shadow: 0.6, lip: 0.3 });
    P.glow((gc) => { gc.beginPath(); gc.arc(-0.4, cy, 1.1, 0, Math.PI * 2); gc.fill(); });
    P.felt(0.35);
  };
}
export function windmillTowerOutline() { return [[-1.15, 0], [1.15, 0], [0.85, 3.6], [0, 4.45], [-0.85, 3.6]]; }
export function paintWindmillTower() {
  return (P) => {
    P.gradient('#e6d5b2', '#f7ecd4', 0);
    P.layer((g) => { g.beginPath(); g.moveTo(-1.05, 3.35); g.lineTo(1.05, 3.35); g.lineTo(0, 4.48); g.closePath(); g.fill(); }, '#cc543d', { depth: 0.7 });
    P.layer((g) => { g.beginPath(); g.rect(-0.36, 0.05, 0.72, 0.72); g.arc(0, 0.77, 0.36, 0, Math.PI); g.fill(); }, '#6b4228', { depth: 0.5 });
    P.layer((g) => { g.beginPath(); g.arc(0, 2.25, 0.34, 0, Math.PI * 2); g.fill(); }, '#f5cb5c', { depth: 0.45 });
    P.glow((gc) => { gc.beginPath(); gc.arc(0, 2.25, 0.3, 0, Math.PI * 2); gc.fill(); });
    P.felt(0.45);
  };
}
export function paintRainCloud() {
  return (P) => {
    P.gradient('#8fa1b4', '#b8c8d8', 0);
    P.layer((g) => { const { x0, y0, w, h } = P.box; g.beginPath(); g.ellipse(x0 + w * 0.5, y0 + h * 0.58, w * 0.34, h * 0.32, 0, 0, Math.PI * 2); g.fill(); }, '#d2dfe8', { depth: 0.6, alpha: 0.75 });
    P.felt(0.45);
  };
}

function roundRectPath(g, x, y, w, h, r) {
  g.beginPath();
  if (typeof g.roundRect === 'function') { g.roundRect(x, y, w, h, r); return; }
  const rad = Math.min(r, w / 2, h / 2);
  g.moveTo(x + rad, y); g.lineTo(x + w - rad, y); g.quadraticCurveTo(x + w, y, x + w, y + rad);
  g.lineTo(x + w, y + h - rad); g.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  g.lineTo(x + rad, y + h); g.quadraticCurveTo(x, y + h, x, y + h - rad);
  g.lineTo(x, y + rad); g.quadraticCurveTo(x, y, x + rad, y); g.closePath();
}
function drawStar4(g, cx, cy, rad) {
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, d = i % 2 === 0 ? rad : rad * 0.36;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath(); g.fill();
}
function traceSmoothPoly(g, pts) {
  g.beginPath();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
    const mx1 = (p0[0] + p1[0]) * 0.5, my1 = (p0[1] + p1[1]) * 0.5;
    const mx2 = (p1[0] + p2[0]) * 0.5, my2 = (p1[1] + p2[1]) * 0.5;
    if (i === 0) g.moveTo(mx1, my1);
    g.quadraticCurveTo(p1[0], p1[1], mx2, my2);
  }
  g.closePath();
}
