// 9-World 3D Papercraft Pop-Up Book Engine for《ケロちゃんの くくの ぼうけん》
// Every single dan (1〜9) is its own completely distinct 3D pop-up world with custom terrain,
// custom 3D landmarks, custom wildlife/weather, custom multiplication pads, & curved 3D page-turns!
import * as THREE from '../vendor/three.module.min.js';
import { makeRailway } from './railway.js';
import { makeStoryModel } from './story-pieces.js';
import { makeKero, grove } from './forest.js';
import * as P2 from '../lib/paperkit-2d.js';
import {
  paperTextures, paperMaterial, makeCard, crossCard, hinge,
  paperLights, enableSoftShadows, PaperPost, PAPER_LIGHT,
  FlapSpring, Spring, windSway,
} from '../lib/paperkit-3d.js';
import {
  paintBookCoverCanvas, paintBookPageCanvas, paintDeskCanvas, paintThemedPadCanvas,
  mountainOutline, paintMountain, paintCloud, sunOutline, paintSun,
  coralOutline, paintCoral, kelpOutline, paintKelp, clamOutline, paintClam,
  sakuraTreeOutline, paintSakuraTree, bushOutline, paintBush,
  cattailOutline, paintCattails, bambooOutline, paintBamboo,
  barnOutline, paintBarn, cakeCastleOutline, paintCakeCastle,
  lollipopOutline, paintLollipop, balloonOutline, paintBalloon,
  paintMushroomWall, paintMushroomDoor, paintMushroomCapCanvas,
  pineOutline, paintSnowPine, snowmanOutline, paintSnowman,
  starCastleOutline, paintStarCastle,
  lotusPetalOutline, paintLotusPetal,
  getTokenSpec,
  rabbitOutline, paintRabbit, fairyOutline, paintFairy,
  rainbowOutline, paintRainbow, moonOutline, paintMoon,
  windmillTowerOutline, paintWindmillTower, paintRainCloud,
} from './paper-art.js';
import {
  makeStamp, buildTeaGazebo, createRockStamp,
  buildTreasureChest, buildOctopusCard, buildSunkenShipCard,
  buildPagodaCard, buildJapaneseUmbrella, createStoneLanternStamp,
  buildTractorCard, createSheepStamp, createHaystackStamp, createSunflowerStamp,
  buildIceCreamTower, buildGingerbreadHouse, createCupcakeStamp, createCandyCaneStamp,
  buildCloudLighthouse, buildPaperAirplane,
  createMiniToadstoolStamp, createPumpkinStamp,
  buildIglooCard, createPenguinStamp, buildFestiveTree, createSnowdriftStamp,
  createMagicCrystalStamp, buildLanternTree,
} from './world-props.js';
import { DAN_THEMES } from './kuku-data.js';

// Draw repeated paper prints together. Keep the hidden originals in their
// hinges for animation and direct ray tests. Both batch parents have identity
// transforms, so the source world matrices can be used without inversion.
function batchPrints(parent, roots) {
  const copies = new Map();
  for (const root of roots) root.traverse(part => {
    if (!part.isMesh || part.material.length !== 1 || part.scale.x < 0) return;
    const key = part.geometry.id + '/' + part.material[0].id;
    if (!copies.has(key)) copies.set(key, []);
    copies.get(key).push({ root, part });
  });
  const batches = [];
  for (const sources of copies.values()) {
    if (sources.length < 2) continue;
    const { part } = sources[0];
    const mesh = new THREE.InstancedMesh(part.geometry, part.material[0], sources.length);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (const source of sources) source.part.visible = false;
    parent.add(mesh);
    batches.push({ mesh, sources });
  }
  return batches;
}

function syncPrints(batches) {
  for (const { mesh, sources } of batches) {
    let count = 0;
    for (const { root, part } of sources) {
      if (root.visible) mesh.setMatrixAt(count++, part.matrixWorld);
    }
    mesh.count = count;
    mesh.visible = count > 0;
    if (count) mesh.instanceMatrix.needsUpdate = true;
  }
}

function padPositionsFor(b) {
  const cx = 0.7, cz = 1.75;
  if (b === 1) return [[cx, cz, 1.32]];
  if (b === 2) return [[cx - 2.3, cz, 1.24], [cx + 2.3, cz, 1.24]];
  if (b === 3) return [[cx - 3.3, cz, 1.15], [cx, cz, 1.15], [cx + 3.3, cz, 1.15]];
  if (b === 4) return [[cx - 2.1, cz - 1.55, 1.12], [cx + 2.1, cz - 1.55, 1.12], [cx - 2.1, cz + 1.55, 1.12], [cx + 2.1, cz + 1.55, 1.12]];
  if (b === 5) return [[cx - 3.1, cz - 1.55, 1.05], [cx, cz - 1.55, 1.05], [cx + 3.1, cz - 1.55, 1.05], [cx - 1.65, cz + 1.6, 1.05], [cx + 1.65, cz + 1.6, 1.05]];
  if (b === 6) return [[cx - 3.1, cz - 1.55, 1.03], [cx, cz - 1.55, 1.03], [cx + 3.1, cz - 1.55, 1.03], [cx - 3.1, cz + 1.6, 1.03], [cx, cz + 1.6, 1.03], [cx + 3.1, cz + 1.6, 1.03]];
  if (b === 7) return [[cx - 3.7, cz - 1.65, 0.94], [cx - 1.25, cz - 1.65, 0.94], [cx + 1.25, cz - 1.65, 0.94], [cx + 3.7, cz - 1.65, 0.94], [cx - 2.55, cz + 1.65, 0.96], [cx, cz + 1.65, 0.96], [cx + 2.55, cz + 1.65, 0.96]];
  if (b === 8) return [[cx - 3.7, cz - 1.65, 0.92], [cx - 1.25, cz - 1.65, 0.92], [cx + 1.25, cz - 1.65, 0.92], [cx + 3.7, cz - 1.65, 0.92], [cx - 3.7, cz + 1.65, 0.92], [cx - 1.25, cz + 1.65, 0.92], [cx + 1.25, cz + 1.65, 0.92], [cx + 3.7, cz + 1.65, 0.92]];
  return [[cx - 3.15, cz - 3.05, 0.88], [cx, cz - 3.05, 0.88], [cx + 3.15, cz - 3.05, 0.88], [cx - 3.15, cz + 0.1, 0.88], [cx, cz + 0.1, 0.88], [cx + 3.15, cz + 0.1, 0.88], [cx - 3.15, cz + 3.25, 0.88], [cx, cz + 3.25, 0.88], [cx + 3.15, cz + 3.25, 0.88]];
}

const MOOD_PRESETS = {
  day: { key: new THREE.Color('#ffdcb2'), ki: 2.75, fill: new THREE.Color('#f4e2c8'), fi: 0.96, sky: new THREE.Color('#fff2dc'), skyG: new THREE.Color('#b7a07d'), si: 0.62, leak: new THREE.Color('#a46630'), glow: 0.2, lamp: 0, bg: new THREE.Color('#e8dcc4'), exposure: 0.96, sat: 1.04 },
  ocean: { key: new THREE.Color('#d2f4ff'), ki: 2.65, fill: new THREE.Color('#b8e6f2'), fi: 1.02, sky: new THREE.Color('#d8f7ff'), skyG: new THREE.Color('#5a9ea8'), si: 0.72, leak: new THREE.Color('#2c7a8e'), glow: 0.8, lamp: 1.0, bg: new THREE.Color('#cbe2e8'), exposure: 0.84, sat: 0.94 },
  golden: { key: new THREE.Color('#ffdfb6'), ki: 2.43, fill: new THREE.Color('#d7ebff'), fi: 0.91, sky: new THREE.Color('#ffe0be'), skyG: new THREE.Color('#9c7f6c'), si: 0.62, leak: new THREE.Color('#925036'), glow: 0.9, lamp: 2.6, bg: new THREE.Color('#e6d1b5'), exposure: 0.84, sat: 0.94 },
  winter: { key: new THREE.Color('#e8f2ff'), ki: 2.65, fill: new THREE.Color('#d8e6f8'), fi: 1.05, sky: new THREE.Color('#f0f7ff'), skyG: new THREE.Color('#9ab4cc'), si: 0.75, leak: new THREE.Color('#5c7ca8'), glow: 0.3, lamp: 0, bg: new THREE.Color('#d6e3f0'), exposure: 0.98, sat: 0.96 },
  night: { key: new THREE.Color('#b6ccff'), ki: 1.48, fill: new THREE.Color('#7792d6'), fi: 0.86, sky: new THREE.Color('#3b58ad'), skyG: new THREE.Color('#222845'), si: 0.92, leak: new THREE.Color('#253882'), glow: 2.2, lamp: 6.2, bg: new THREE.Color('#212c4d'), exposure: 1.04, sat: 1.15 },
};

export class KukuPopupBookScene {
  constructor(container, { audio, onCoverClick, onPadClick, onWorldInteract } = {}) {
    this.container = container;
    this.audio = audio;
    this.onCoverClick = onCoverClick;
    this.onPadClick = onPadClick;
    this.onWorldInteract = onWorldInteract;

    this.isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    this.isMobile = this.isTouch || window.innerWidth <= 1024;
    this.canvasTextures = [];
    this.time = 0;
    this.isOpen = false;
    this.bookTargetAngle = -Math.PI;
    this.coverSpring = new Spring({ value: -Math.PI, hz: 1.05, zeta: 0.78 });

    // Page-turn state machine (9 completely distinct pages!)
    this.curPageDan = 7;
    this.pageFlip = { active: false, phase: 'idle', t: 0, foldDur: 0.15, turnDur: 0.54, pendingDan: null, queuedDan: null, dir: 1, speed: 1 };

    // Camera
    this.camPreset = 'cover';
    this.camYaw = -10; this.camPitch = 54; this.camDist = 33;
    this.camTarget = new THREE.Vector3(6.8, 1.2, 0.2);
    this.camCurTarget = this.camTarget.clone();
    this.camCurYaw = this.camYaw; this.camCurPitch = this.camPitch; this.camCurDist = this.camDist;
    this.peekYaw = 0;

    // Mood
    this.curMood = 'day';
    this.moodBlend = {
      key: MOOD_PRESETS.day.key.clone(), ki: MOOD_PRESETS.day.ki,
      fill: MOOD_PRESETS.day.fill.clone(), fi: MOOD_PRESETS.day.fi,
      sky: MOOD_PRESETS.day.sky.clone(), skyG: MOOD_PRESETS.day.skyG.clone(), si: MOOD_PRESETS.day.si,
      leak: MOOD_PRESETS.day.leak.clone(), glow: MOOD_PRESETS.day.glow, lamp: MOOD_PRESETS.day.lamp,
      bg: MOOD_PRESETS.day.bg.clone(), exposure: MOOD_PRESETS.day.exposure, sat: MOOD_PRESETS.day.sat,
    };

    // Scene collections keyed by page 1..9!
    this.hinges = [];
    this.builtPages = new Set();
    this._stampCache = {};
    this.glowCards = [];
    this.lamps = new Map();
    this.interactiveTargets = [];
    this.pointerNDC = new THREE.Vector2(0, 0);
    this.activeDan = 7;
    this.celebrateTimer = 0;
    this.rainTimer = 0;
    this.arrayVisible = false;
    this.arrayFact = null;
    this.padGroups = [];
    this.padMeshes = [];
    this.storyModels = new Map();
    this.plantBatches = [];
    this.arrayBatches = [];
    this.padMaterials = new Map();

    // Animated rigs across all 9 pages
    this.frogRig = null;
    this.miniFrogs = [];
    this.sunRig = null;
    this.moonRig = null;
    this.hangingStars = [];
    this.windmillRig = null;
    this.balloons = [];
    this.snowmanHinge = null;
    this.snowmanBounce = 0;
    this.paperPlaneRig = null;
    this.octopusRig = null;
    this.cakeHinge = null;
    this.clamHinge = null;
    this.sakuraHinges = [];
    this.sakuraShake = 0;
    this.clouds = [];
    this.dragonflies = [];
    this.koiRigs = [];
    this.rabbitRig = null;
    this.fairyRig = null;
    this.rainCloudRig = null;
    this.doorLeft = null;
    this.doorRight = null;
    this.petals = [];
    this.fireflies = [];
    this.bubbles = [];
    this.snowflakes = [];
    this.sparkles = [];
    this.ripples = [];
    this.shootingStars = [];
    this.raindrops = [];
    this.butterflies = [];
    this.coverHitMesh = null;
    this.pondHitMesh = null;

    this._initRenderer();
    this._initWorld();
    this._initInput();
    this._startLoop();
  }

  _trackTex(canvas, { srgb = true } = {}) {
    const tex = new THREE.CanvasTexture(canvas);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    this.canvasTextures.push(tex);
    return tex;
  }

  _registerInteractive(obj, kind, data = {}) {
    obj.traverse((ch) => {
      if (ch.isMesh) {
        ch.userData.interactKind = kind;
        ch.userData.interactData = data;
        this.interactiveTargets.push(ch);
      }
    });
  }

  // The controls are DOM elements and stay sharp at the native screen scale.
  _sizeCanvas() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const cap = this.isMobile ? Math.min(1.2, Math.sqrt(this.pixelBudget / (w*h))) : 2;
    const ratio = Math.min(window.devicePixelRatio || 1, cap);
    this.renderer.setDrawingBufferSize(w, h, ratio);
    this.nextShadowAt = 0;
  }

  _sampleFrame(ms) {
    // Ignore isolated stalls (first print, resize, returning from the background).
    // Stay at the lower resolution until reload to avoid reallocating on each turn.
    if (!this.isMobile || this.pixelBudget <= 640_000 || !this.isOpen) return;
    this.slowFrames = Math.max(0, this.slowFrames + (ms > 29 ? 1 : -1));
    if (this.slowFrames >= 24) {
      this.pixelBudget = 640_000;
      this._sizeCanvas();
    }
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: this.isMobile, powerPreference: 'high-performance' });
    this.pixelBudget = 1_000_000;
    this.slowFrames = 0;
    this.nextShadowAt = 0;
    this._sizeCanvas();
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.autoUpdate = !this.isMobile;
    this.renderer.shadowMap.type = THREE.BasicShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault());
    const refreshTextures = () => {
      this.needsFrame = true;
      this.nextShadowAt = 0;
      for (const tex of this.canvasTextures) tex.needsUpdate = true;
      if (this.paper?.map) this.paper.map.needsUpdate = true;
      if (this.paper?.normalMap) this.paper.normalMap.needsUpdate = true;
    };
    this.renderer.domElement.addEventListener('webglcontextrestored', refreshTextures);
    // A normal tab switch preserves WebGL resources. Only a lost context needs re-uploads.
    document.addEventListener('visibilitychange', () => { this.needsFrame = true; });

    this.scene = new THREE.Scene();
    // Update once before syncing instances on touch devices.
    if (this.isMobile) this.scene.matrixWorldAutoUpdate = false;
    this.scene.background = new THREE.Color('#e8dcc4');
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(28, w / h, 2, 240);

    this.paper = paperTextures(this.renderer, { color: '#f8f1e3', seed: 7, size: 512, unitsPerTile: 5, fibres: 1.4, mottle: 0.06, normalStrength: 2.4 });
    if (this.isMobile) {
      this.paper.compact = true;
      this.paper.map.anisotropy = this.paper.normalMap.anisotropy = 2;
    }
    this.lights = paperLights(this.scene, {
      key: '#ffdcb2', keyIntensity: 2.75, keyDir: [-0.76, 0.96, 0.56],
      fill: '#f4e2c8', fillIntensity: 0.96, fillDir: [0.42, 0.52, 1.0],
      sky: '#fff2dc', ground: '#b7a07d', skyIntensity: 0.62,
      target: new THREE.Vector3(0, 0.8, 0), shadowExtent: this.isMobile ? 18 : 23, mapSize: this.isMobile ? 768 : 2048, distance: 46,
    });
    PAPER_LIGHT.leak.value.set('#a46630');
    if (this.isMobile) {
      this.lights.key.shadow.intensity = .42;
      this.lights.key.shadow.normalBias = .045;
    } else enableSoftShadows(this.lights.key, {
      softness: 0.24, maxPenumbra: 1.15, minPenumbra: 0.02,
      blockerSamples: 14, filterSamples: 22,
    });

    this.post = null;
    if (!this.isMobile) {
      try {
        this.post = new PaperPost(this.renderer, this.scene, this.camera, {
          focusBand: 0.56, ramp: 0.34, maxBlur: 7, taps: 28, nearGain: 1.35, farGain: 0.85, depthWeight: 0.72,
          falloff: 0.1, falloffTint: 0.06, ao: 0.85, aoRadius: 1.1, aoBias: 0.06, aoTint: '#6a3c1a',
          edgeLine: 0.22, edgeLineColor: '#bda58d', edgeLinePx: 1.0, exposure: 0.88, tint: [1.02, 0.99, 0.98],
          saturation: 1.04, contrast: 1.12, greenDesat: 0.08, shadowTint: '#3a2210', shadowLift: 0.025,
          haze: '#e5d5b6', hazeStart: 42, hazeEnd: 115, hazeAmount: 0.2, vignette: 0.04, vignetteColor: '#2a1a0d', grain: 0.008, chroma: 0.3, sharpen: 0.24,
        });
      } catch { this.post = null; this.renderer.toneMapping = THREE.ACESFilmicToneMapping; }
    }

    this._onResize = () => {
      const cw = this.container.clientWidth || window.innerWidth, ch = this.container.clientHeight || window.innerHeight;
      this.needsFrame = true;
      this._sizeCanvas();
      this.camera.aspect = cw / ch; this.camera.updateProjectionMatrix();
      if (this.post) this.post.setSize(cw, ch);
      this._applyPresetCamera(this.camPreset, false);
    };
    window.addEventListener('resize', this._onResize);
    if (window.ResizeObserver) new ResizeObserver(this._onResize).observe(this.container);
  }

  _initWorld() {
    this._buildDesk();
    this._buildPhysicalBook();
    this.dioramaRoot = new THREE.Group();
    this.dioramaRoot.visible = false;
    this.scene.add(this.dioramaRoot);

    this._ensurePageBuilt(this.curPageDan);
    this._buildActors();
    this._buildFXPools();
    this._buildPadCache();
    this._buildArrayStage();
    this.railway = makeRailway(this.paper);
    this.dioramaRoot.add(this.railway.root);

    for (const h of this.hinges) h.reset(0);
    this._applyPresetCamera('cover', true);
  }

  _buildDesk() {
    this.deskSize = this.isMobile ? 768 : 1024;
    this.deskCanvas = paintDeskCanvas(this.deskSize, this.deskSize, 'mushroom');
    this.deskTex = this._trackTex(this.deskCanvas);
    const desk = new THREE.Mesh(
      new THREE.PlaneGeometry(155, 152),
      paperMaterial({ map: this.deskTex, normalMap: this.paper.normalMap, normalScale: 0.22 })
    );
    desk.rotation.x = -Math.PI / 2; desk.receiveShadow = true;
    this.scene.add(desk);
  }

  _buildPhysicalBook() {
    this.bookRoot = new THREE.Group();
    this.bookRoot.position.y = 0.02;
    this.scene.add(this.bookRoot);

    const coverGreenMat = paperMaterial({ color: '#1d5845', normalMap: this.paper.normalMap, normalScale: 0.3 });
    const pageEdgeMat = paperMaterial({ color: '#ede1c6', normalMap: this.paper.normalMap, normalScale: 0.2 });
    const spineMat = paperMaterial({ color: '#164536', normalMap: this.paper.normalMap, normalScale: 0.35 });
    const ribbonMat = paperMaterial({ color: '#c83f32', normalMap: this.paper.normalMap, normalScale: 0.22 });

    const backBoard = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.22, 20.1), coverGreenMat);
    backBoard.position.set(7.28, 0.11, 0); backBoard.castShadow = true; backBoard.receiveShadow = true;
    this.bookRoot.add(backBoard);

    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.58, 20.12), spineMat);
    spine.position.set(0, 0.29, 0); spine.castShadow = true; spine.receiveShadow = true;
    this.bookRoot.add(spine);

    const rightBlock = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.56, 19.0), pageEdgeMat);
    rightBlock.position.set(7.0, 0.5, 0); rightBlock.castShadow = true; rightBlock.receiveShadow = true;
    this.bookRoot.add(rightBlock);

    this.pageW = this.isMobile ? 768 : 1024;
    this.pageH = this.isMobile ? 1024 : 1380;
    this.rightCanvas = paintBookPageCanvas('right', this.pageW, this.pageH, 'mushroom');
    this.rightTex = this._trackTex(this.rightCanvas);
    const rightPage = new THREE.Mesh(
      new THREE.PlaneGeometry(14.02, 19.0),
      paperMaterial({ map: this.rightTex, normalMap: this.paper.normalMap, normalScale: 0.24 })
    );
    rightPage.rotation.x = -Math.PI / 2; rightPage.position.set(7.0, 0.795, 0); rightPage.receiveShadow = true;
    this.bookRoot.add(rightPage);

    const pondHit = new THREE.Mesh(new THREE.CircleGeometry(8.5, 24), new THREE.MeshBasicMaterial({ visible: false }));
    pondHit.rotation.x = -Math.PI / 2; pondHit.position.set(-0.8, 0.805, 1.8);
    this.bookRoot.add(pondHit);
    this.pondHitMesh = pondHit;

    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 2.4), ribbonMat);
    ribbon.position.set(3.2, 0.16, 10.35); ribbon.rotation.y = 0.06; ribbon.castShadow = true;
    this.bookRoot.add(ribbon);

    this.coverPivot = new THREE.Group();
    this.coverPivot.position.set(0, 0.80, 0);
    this.coverPivot.rotation.z = -Math.PI;
    this.bookRoot.add(this.coverPivot);

    const frontBoard = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.22, 20.1), coverGreenMat);
    frontBoard.position.set(-7.28, -0.69, 0); frontBoard.castShadow = true; frontBoard.receiveShadow = true;
    this.coverPivot.add(frontBoard);

    const coverTex = this._trackTex(paintBookCoverCanvas(1024, 1380));
    const coverArt = new THREE.Mesh(
      new THREE.PlaneGeometry(14.4, 19.9),
      paperMaterial({ map: coverTex, normalMap: this.paper.normalMap, normalScale: 0.2 })
    );
    coverArt.rotation.x = Math.PI / 2; coverArt.rotation.z = Math.PI; coverArt.position.set(-7.28, -0.805, 0); coverArt.receiveShadow = true;
    this.coverPivot.add(coverArt);
    this.coverHitMesh = coverArt;

    const leftBlock = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.56, 19.0), pageEdgeMat);
    leftBlock.position.set(-7.0, -0.30, 0); leftBlock.castShadow = true; leftBlock.receiveShadow = true;
    this.coverPivot.add(leftBlock);

    this.leftCanvas = paintBookPageCanvas('left', this.pageW, this.pageH, 'mushroom');
    this.leftTex = this._trackTex(this.leftCanvas);
    const leftPage = new THREE.Mesh(
      new THREE.PlaneGeometry(14.02, 19.0),
      paperMaterial({ map: this.leftTex, normalMap: this.paper.normalMap, normalScale: 0.24 })
    );
    leftPage.rotation.x = -Math.PI / 2; leftPage.position.set(-7.0, -0.005, 0); leftPage.receiveShadow = true;
    this.coverPivot.add(leftPage);

    // True 3D curved flexible turning page leaf
    this.flipSegsX = 22; this.flipSegsZ = 6; this.flipW = 13.94; this.flipH = 18.92;
    this.pageFlipGroup = new THREE.Group();
    this.pageFlipGroup.position.set(0, 0.818, 0);
    this.pageFlipGroup.visible = false;
    this.bookRoot.add(this.pageFlipGroup);

    this.flipFrontCanvas = document.createElement('canvas');
    this.flipFrontCanvas.width = this.pageW; this.flipFrontCanvas.height = this.pageH;
    this.flipBackCanvas = document.createElement('canvas');
    this.flipBackCanvas.width = this.pageW; this.flipBackCanvas.height = this.pageH;
    this.flipFrontTex = this._trackTex(this.flipFrontCanvas);
    this.flipBackTex = this._trackTex(this.flipBackCanvas);

    this.flipFrontGeo = new THREE.PlaneGeometry(this.flipW, this.flipH, this.flipSegsX, this.flipSegsZ);
    this.flipBackGeo = new THREE.PlaneGeometry(this.flipW, this.flipH, this.flipSegsX, this.flipSegsZ);
    this.flipFrontMesh = new THREE.Mesh(this.flipFrontGeo, paperMaterial({ map: this.flipFrontTex, normalMap: this.paper.normalMap, normalScale: 0.22, side: THREE.FrontSide }));
    this.flipBackMesh = new THREE.Mesh(this.flipBackGeo, paperMaterial({ map: this.flipBackTex, normalMap: this.paper.normalMap, normalScale: 0.22, side: THREE.BackSide }));
    this.flipFrontMesh.castShadow = this.flipFrontMesh.receiveShadow = true;
    this.flipBackMesh.castShadow = this.flipBackMesh.receiveShadow = true;
    this.pageFlipGroup.add(this.flipFrontMesh, this.flipBackMesh);
    this._deformFlipPage(0, 1);
  }

  _deformFlipPage(p, dir = 1) {
    const nx = this.flipSegsX, nz = this.flipSegsZ, ds = this.flipW / nx, halfH = this.flipH * 0.5;
    const posF = this.flipFrontGeo.attributes.position, posB = this.flipBackGeo.attributes.position;
    if (!this._flipBackUvFixed) {
      this._flipBackUvFixed = true;
      const uvB = this.flipBackGeo.attributes.uv;
      for (let i = 0; i < uvB.count; i++) uvB.setX(i, 1 - uvB.getX(i));
      uvB.needsUpdate = true;
    }
    const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const baseTheta = ease * Math.PI, bell = Math.sin(ease * Math.PI);
    for (let iz = 0; iz <= nz; iz++) {
      const v = iz / nz, z = -halfH + v * this.flipH;
      const cornerLead = (v - 0.5) * 0.24 * bell * dir;
      let cx = 0, cy = 0;
      for (let ix = 0; ix <= nx; ix++) {
        const s = ix / nx, idx = iz * (nx + 1) + ix;
        if (ix > 0) {
          const lag = dir * (0.62 * s * s + 0.16 * s) * bell;
          const ang = THREE.MathUtils.clamp(baseTheta - lag + cornerLead * s, 0.002, Math.PI - 0.002);
          cx += Math.cos(ang) * ds; cy += Math.sin(ang) * ds;
        }
        const nxOff = -Math.sin(baseTheta) * 0.008, nyOff = Math.cos(baseTheta) * 0.008;
        posF.setXYZ(idx, cx + nxOff, cy + nyOff, z);
        posB.setXYZ(idx, cx - nxOff, cy - nyOff, z);
      }
    }
    posF.needsUpdate = true; posB.needsUpdate = true;
    this.flipFrontGeo.computeVertexNormals(); this.flipBackGeo.computeVertexNormals();
  }

  /** Register a pop-up piece either as global (pageDan = null, e.g. Kero-chan) or exclusive to a specific page (1..9)! */
  _addPopup(node, { x = 0, z = 0, y = 0.815, yaw = 0, size = 0.45, order = 0, rest = 0, sway = 0.55, pageDan = null, squash = false } = {}) {
    const h = hinge(node, { at: new THREE.Vector3(x, y + order * 0.004, z), yaw, open: 0, size, rest });
    h.order = order; h.swayGain = sway; h.pageDan = pageDan; h.squash = squash;
    h.onStart = (hg) => {
      if (this.audio && Math.random() < 0.28) this.audio.flap(size * 0.7, hg.open > 0.5, THREE.MathUtils.clamp(x / 14, -0.8, 0.8));
    };
    this.hinges.push(h);
    h.group.visible = pageDan == null || pageDan === this.curPageDan;
    if (h.group.visible) this.dioramaRoot.add(h.group);
    return h;
  }

  _showPageProps(dan) {
    // Invisible Three.js subtrees still update all their world matrices.
    // Keep visited pages cached but detached until they are needed again.
    for (const h of this.hinges) {
      if (h.pageDan == null) continue;
      const show = h.pageDan === dan;
      if (show === h.group.visible) continue;
      h.group.visible = show;
      if (show) this.dioramaRoot.add(h.group);
      else h.group.removeFromParent();
    }
    this.nextShadowAt = 0;
  }

  _stamp(key, factory) {
    if (!this._stampCache[key]) this._stampCache[key] = factory();
    return this._stampCache[key];
  }

  // ---------------------------------------------------------------------------
  // LAZY ON-DEMAND BUILDER FOR ALL 9 DENSE 3-TIER STORYBOOK POP-UP WORLDS
  // Builds Page 1 at startup for instant mobile load; builds Pages 2..9 on first visit!
  // ---------------------------------------------------------------------------
  _ensurePageBuilt(dan) {
    if (this.builtPages.has(dan)) return;
    this.builtPages.add(dan);
    const Y = 0.815;

    const addHills = (pageDan, c1, c2, c3, snow = false, seedBase = 10) => {
      const m1 = makeCard(mountainOutline(20.5, 6.4, 3, seedBase), { paint: paintMountain(c1, shadeHex(c1, 0.24), snow), paper: this.paper, thickness: 0.09, pxPerUnit: 22, seed: seedBase });
      const m2 = makeCard(mountainOutline(15.5, 4.7, 3, seedBase + 1), { paint: paintMountain(c2, shadeHex(c2, 0.24), snow), paper: this.paper, thickness: 0.09, pxPerUnit: 22, seed: seedBase + 1 });
      const m3 = makeCard(mountainOutline(12.5, 3.6, 2, seedBase + 2), { paint: paintMountain(c3, shadeHex(c3, 0.24), snow), paper: this.paper, thickness: 0.09, pxPerUnit: 22, seed: seedBase + 2 });
      this._addPopup(m1, { x: -0.2, z: -8.5, y: Y, size: 0.85, order: 6.2, sway: 0.12, pageDan });
      this._addPopup(m2, { x: -3.2, z: -7.7, y: Y, size: 0.75, order: 5.4, sway: 0.14, pageDan });
      this._addPopup(m3, { x: 4.5, z: -7.3, y: Y, size: 0.7, order: 4.9, sway: 0.14, pageDan });
    };
    const addClouds = (pageDan, tint = '#fff8e8', seedBase = 60) => {
      for (const [cx, cy, w, h, s] of [[-7.4, 5.2, 4.4, 1.85, seedBase], [0.4, 6.2, 3.6, 1.5, seedBase + 1], [6.6, 5.4, 4.0, 1.7, seedBase + 2]]) {
        const card = makeCard(P2.shape.cloud(P2.rng(s), { w, h, puffs: 4 }), { paint: paintCloud(tint), paper: this.paper, thickness: 0.07, pxPerUnit: 22, folds: [], seed: s });
        const hg = this._addPopup(card, { x: cx, z: -8.0, y: Y + cy, size: 0.45, order: 7, sway: 0.24, pageDan, squash: true });
        this.clouds.push({ hinge: hg, baseX: cx, phase: s });
      }
    };

    const getGreenBush = () => this._stamp('greenBush', () => makeStamp(bushOutline(2.6, 1.25, 141), { paint: paintBush('#528e42', '#f4d662'), paper: this.paper, thickness: 0.07, pxPerUnit: 26, seed: 141 }));
    const getPinkBush = () => this._stamp('pinkBush', () => makeStamp(bushOutline(2.6, 1.25, 142), { paint: paintBush('#5c9a49', '#f6a2bc'), paper: this.paper, thickness: 0.07, pxPerUnit: 26, seed: 142 }));
    const getBamboo = () => this._stamp('bamboo', () => makeStamp(bambooOutline(), { paint: paintBamboo(), paper: this.paper, thickness: 0.07, pxPerUnit: 26, seed: 146 }));
    const getStoneLantern = () => this._stamp('stoneLantern', () => createStoneLanternStamp(this.paper));

    // ===== PAGE 1: ☀️ あさの まほういけ (Lush Morning Pond + Tea Gazebo + Sakura + Bridge) =====
    if (dan === 1) {
      const rockGreen = this._stamp('rockGreen', () => createRockStamp(this.paper, '#8a9684', 101));
      const cattailStamp = this._stamp('cattail', () => makeStamp(cattailOutline(), { paint: paintCattails(), paper: this.paper, thickness: 0.06, pxPerUnit: 28, seed: 145 }));
      const greenBush = getGreenBush(), pinkBush = getPinkBush(), bambooStamp = getBamboo();
      addHills(1, '#266355', '#3b826c', '#58a082', false, 11);
      addClouds(1, '#fff8e8', 61);
      const sunCard = makeCard(sunOutline(1.75), { paint: paintSun(), paper: this.paper, thickness: 0.09, pxPerUnit: 38, folds: [], seed: 55 });
      const sunWrap = new THREE.Group(); sunWrap.add(sunCard);
      sunCard.position.y = -1.75 * 1.1;
      const sunHinge = this._addPopup(sunWrap, { x: -1.8, z: -6.5, y: Y + 5.2, size: 0.55, order: 6.5, sway: 0.2, pageDan: 1, squash: true });
      this._registerInteractive(sunWrap, 'sun');
      this.sunRig = { wrap: sunWrap, hinge: sunHinge, spinBoost: 0 };

      this._buildBridge(0.2, -4.3, Y, 1);
      const p1Tree = crossCard(sakuraTreeOutline(12), { paint: paintSakuraTree(), paper: this.paper, thickness: 0.08, pxPerUnit: 30, seed: 12 });
      const p1TreeH = this._addPopup(p1Tree, { x: -10.2, z: -3.2, y: Y, yaw: 0.3, size: 0.72, order: 3.6, sway: 0.55, pageDan: 1 });
      this._registerInteractive(p1Tree, 'tree'); this.sakuraHinges.push(p1TreeH);
      const gazebo = buildTeaGazebo(this.paper);
      this._addPopup(gazebo, { x: 9.4, z: -2.8, y: Y, yaw: -0.35, size: 0.75, order: 3.7, sway: 0.08, pageDan: 1, squash: true });
      this._registerInteractive(gazebo, 'gazebo');

      for (const [x, z, sc, yw] of [[-5.8, -5.2, 1.0, 0.1], [5.8, -5.1, 1.05, -0.15], [11.6, -4.8, 0.9, -0.2], [-11.5, -5.0, 0.9, 0.2]]) {
        this._addPopup(bambooStamp(sc), { x, z, y: Y, yaw: yw, size: 0.45, order: 4.1, sway: 0.75, pageDan: 1 });
      }
      for (const [x, z, sc, yw] of [[-11.2, -0.4, 1.05, 0.3], [-10.8, 5.2, 1.0, 0.25], [11.2, 1.2, 1.0, -0.3], [10.4, 5.8, 0.95, -0.35], [-6.8, -5.8, 0.85, 0.1]]) {
        this._addPopup((x < 0 ? pinkBush : greenBush)(sc), { x, z, y: Y, yaw: yw, size: 0.35, order: 2.2, sway: 0.5, pageDan: 1 });
      }
      for (const [x, z, sc, yw] of [[-11.0, 2.2, 1.0, 0.2], [-9.2, 6.4, 0.85, 0.3], [9.6, 3.8, 1.0, -0.25], [7.8, 6.4, 0.85, -0.3]]) {
        this._addPopup(cattailStamp(sc), { x, z, y: Y, yaw: yw, size: 0.32, order: 1.6, sway: 0.9, pageDan: 1 });
      }
      for (const [x, z, sc] of [[-8.6, -1.6, 0.9], [8.2, 1.4, 0.85], [-10.4, 6.8, 1.1], [10.8, 6.8, 1.05]]) {
        this._addPopup(rockGreen(sc), { x, z, y: Y, size: 0.3, order: 1.2, sway: 0.08, pageDan: 1 });
      }
      this._buildLotus(-6.8, -0.4, Y, 1.05, 110, false, 1);
      this._buildLotus(6.8, -0.2, Y, 1.12, 111, false, 1);
    }

    // ===== PAGE 2: 🐠 さんごの うみ (Sunken Ship + Treasure Chest + Octopus + Giant Clam + Dense Reef) =====
    if (dan === 2) {
      const rockSea = this._stamp('rockSea', () => createRockStamp(this.paper, '#6a8e94', 102));
      addHills(2, '#1c5a72', '#2f7c94', '#4aa0b5', false, 21);
      const ship = buildSunkenShipCard(this.paper);
      this._addPopup(ship, { x: -1.4, z: -6.1, y: Y, yaw: 0.1, size: 0.78, order: 4.8, sway: 0.1, pageDan: 2 });
      const chest = buildTreasureChest(this.paper);
      this.glowCards.push(chest);
      this._addPopup(chest, { x: -8.6, z: -2.8, y: Y, yaw: 0.34, size: 0.55, order: 3.4, sway: 0.08, pageDan: 2, squash: true });
      this._registerInteractive(chest, 'chest');
      const clamCard = makeCard(clamOutline(), { paint: paintClam(), paper: this.paper, thickness: 0.14, pxPerUnit: 34, glow: 0.85, glowColor: '#fff4c4', seed: 230 });
      this.glowCards.push(clamCard);
      this.clamHinge = this._addPopup(clamCard, { x: 8.8, z: -3.6, y: Y, yaw: -0.32, size: 0.55, order: 3.8, sway: 0.12, pageDan: 2, squash: true });
      this._registerInteractive(clamCard, 'clam');
      const octoCard = buildOctopusCard(this.paper);
      const octoWrap = new THREE.Group(); octoWrap.add(octoCard);
      this.octopusRig = { wrap: octoWrap, bounce: 0 };
      this._addPopup(octoWrap, { x: 8.4, z: 1.8, y: Y, yaw: -0.35, size: 0.45, order: 2.1, sway: 0.3, pageDan: 2, squash: true });
      this._registerInteractive(octoWrap, 'octopus');

      const coralPink = makeStamp(coralOutline(211), { paint: paintCoral('#ee7268', '#ffd6a8'), paper: this.paper, thickness: 0.07, pxPerUnit: 28, seed: 211 });
      const coralOrg = makeStamp(coralOutline(212), { paint: paintCoral('#e68c48', '#fff0b8'), paper: this.paper, thickness: 0.07, pxPerUnit: 28, seed: 212 });
      const coralPurp = makeStamp(coralOutline(213), { paint: paintCoral('#a468c8', '#f4c8f8'), paper: this.paper, thickness: 0.07, pxPerUnit: 28, seed: 213 });
      const kelpStamp = makeStamp(kelpOutline(), { paint: paintKelp(), paper: this.paper, thickness: 0.06, pxPerUnit: 26, seed: 221 });
      for (const [fn, x, z, sc, yw] of [
        [coralPink, -10.4, -0.4, 1.1, 0.3], [coralOrg, -6.2, -5.2, 1.0, 0.15], [coralPurp, -10.8, 4.8, 0.95, 0.35],
        [coralOrg, 10.6, -0.6, 1.1, -0.3], [coralPink, 5.4, -5.2, 0.95, -0.15], [coralPurp, 10.5, 4.9, 1.0, -0.35],
        [coralPink, -8.8, 6.6, 0.85, 0.25], [coralOrg, 8.6, 6.6, 0.85, -0.25],
      ]) this._addPopup(fn(sc), { x, z, y: Y, yaw: yw, size: 0.48, order: 2.5, sway: 0.5, pageDan: 2 });
      for (const [x, z, sc] of [[-11.6, -3.5, 1.05], [-11.2, 2.2, 0.95], [11.4, -3.2, 1.0], [11.2, 2.4, 0.9], [-4.2, -5.8, 0.85], [3.8, -5.8, 0.85]]) {
        this._addPopup(kelpStamp(sc), { x, z, y: Y, size: 0.45, order: 3.0, sway: 1.15, pageDan: 2 });
      }
      for (const [x, z, sc] of [[-9.8, 6.8, 1.1], [9.8, 6.8, 1.1], [-7.4, -4.4, 0.9], [7.2, -4.4, 0.9]]) {
        this._addPopup(rockSea(sc), { x, z, y: Y, size: 0.3, order: 1.3, sway: 0.08, pageDan: 2 });
      }
    }

    // ===== PAGE 3: 🌸 さくらの おか (Pagoda + Torii Gate + Red Umbrella + 4 Sakura Trees + Lanterns) =====
    if (dan === 3) {
      const stoneLantern = getStoneLantern(), pinkBush = getPinkBush(), bambooStamp = getBamboo();
      addHills(3, '#4c7e68', '#6ea388', '#98c4a6', false, 31);
      addClouds(3, '#fff0f4', 63);
      const pagoda = buildPagodaCard(this.paper);
      this._addPopup(pagoda, { x: 5.4, z: -6.0, y: Y, yaw: -0.15, size: 0.8, order: 4.8, sway: 0.08, pageDan: 3, squash: true });
      this._registerInteractive(pagoda, 'torii');
      this._buildToriiGate(-0.2, -4.5, Y, 3);
      const umbrella = buildJapaneseUmbrella(this.paper);
      this._addPopup(umbrella, { x: -8.6, z: 0.6, y: Y, yaw: 0.25, size: 0.5, order: 2.4, sway: 0.14, pageDan: 3, squash: true });
      this._registerInteractive(umbrella, 'tree');
      for (const [tx, tz, sc, s] of [[-10.2, -2.8, 1.15, 312], [9.8, -2.6, 1.12, 313], [-5.8, -5.5, 0.92, 314], [10.4, 2.2, 0.92, 315]]) {
        const tr = crossCard(sakuraTreeOutline(s), { paint: paintSakuraTree(), paper: this.paper, thickness: 0.08, pxPerUnit: 28, seed: s });
        tr.scale.setScalar(sc);
        const hg = this._addPopup(tr, { x: tx, z: tz, y: Y, yaw: (tx < 0 ? 0.3 : -0.3), size: 0.68, order: 3.6, sway: 0.6, pageDan: 3 });
        this._registerInteractive(tr, 'tree'); this.sakuraHinges.push(hg);
      }
      for (const [x, z, sc] of [[-4.2, -3.8, 0.9], [3.8, -3.8, 0.9], [-9.4, 4.6, 0.85], [8.8, 4.8, 0.85]]) {
        const sl = stoneLantern(sc); this.glowCards.push(sl);
        this._addPopup(sl, { x, z, y: Y, size: 0.35, order: 2.2, sway: 0.1, pageDan: 3 });
      }
      for (const [x, z, sc, yw] of [[-11.2, 2.8, 1.1, 0.3], [-10.2, 6.4, 1.15, 0.2], [11.0, -0.2, 1.0, -0.3], [10.2, 6.4, 1.15, -0.2], [-7.5, -5.4, 0.9, 0.15]]) {
        this._addPopup(pinkBush(sc), { x, z, y: Y, yaw: yw, size: 0.36, order: 1.6, sway: 0.5, pageDan: 3 });
      }
      for (const [x, z, sc] of [[-11.6, -5.2, 0.95], [11.6, -5.0, 0.95]]) {
        this._addPopup(bambooStamp(sc), { x, z, y: Y, size: 0.45, order: 4.1, sway: 0.7, pageDan: 3 });
      }
    }

    // ===== PAGE 4: 🚜 みどりの まきば (Windmill + Red Barn + Tractor + Sheep + Haystacks + Sunflowers!) =====
    if (dan === 4) {
      const greenBush = getGreenBush();
      const sheepStamp = this._stamp('sheep', () => createSheepStamp(this.paper));
      const hayStamp = this._stamp('hay', () => createHaystackStamp(this.paper));
      const sunflowerStamp = this._stamp('sunflower', () => createSunflowerStamp(this.paper));
      addHills(4, '#447c38', '#66a04e', '#8ec26c', false, 41);
      addClouds(4, '#fffdf4', 64);
      this._buildWindmill(-8.6, -3.5, Y, 4);
      const barnCard = makeCard(barnOutline(), { paint: paintBarn(), paper: this.paper, thickness: 0.45, pxPerUnit: 32, seed: 415 });
      this._addPopup(barnCard, { x: 8.8, z: -3.5, y: Y, yaw: -0.28, size: 0.72, order: 3.8, sway: 0.08, pageDan: 4, squash: true });
      this._registerInteractive(barnCard, 'barn');
      this._buildFarmFence(0.0, -5.1, Y, 4);
      const tractor = buildTractorCard(this.paper);
      this._addPopup(tractor, { x: 8.4, z: 1.6, y: Y, yaw: -0.35, size: 0.45, order: 2.1, sway: 0.12, pageDan: 4, squash: true });
      this._registerInteractive(tractor, 'tractor');
      for (const [x, z, sc, yw] of [[-10.2, 0.4, 1.0, 0.3], [-8.8, 2.2, 0.85, 0.2], [5.8, -3.6, 0.9, -0.25], [-5.2, -3.8, 0.92, 0.2]]) {
        const sh = sheepStamp(sc);
        this._addPopup(sh, { x, z, y: Y, yaw: yw, size: 0.35, order: 2.3, sway: 0.2, pageDan: 4 });
        this._registerInteractive(sh, 'sheep');
      }
      for (const [x, z, sc] of [[-11.2, -1.8, 1.0], [-10.8, 5.8, 1.05], [10.8, -0.4, 0.95], [10.4, 5.8, 1.05]]) {
        this._addPopup(hayStamp(sc), { x, z, y: Y, size: 0.35, order: 1.7, sway: 0.1, pageDan: 4 });
      }
      for (const [x, z, sc] of [[-11.4, 2.6, 1.0], [-10.6, 3.6, 0.88], [11.2, 2.4, 1.0], [10.6, 3.6, 0.9], [-3.8, -5.4, 0.9], [3.8, -5.4, 0.9]]) {
        this._addPopup(sunflowerStamp(sc), { x, z, y: Y, size: 0.32, order: 2.0, sway: 0.85, pageDan: 4 });
      }
      for (const [x, z, sc] of [[-11.4, -5.2, 1.05], [11.4, -5.2, 1.05], [-9.4, 6.8, 1.0], [9.4, 6.8, 1.0]]) {
        this._addPopup(greenBush(sc), { x, z, y: Y, size: 0.35, order: 1.4, sway: 0.45, pageDan: 4 });
      }
    }

    // ===== PAGE 5: 🍰 おかしの くに (Cake Castle + Ice-Cream Tower + Gingerbread House + Lollipops + Cupcakes!) =====
    if (dan === 5) {
      const cupcakePink = this._stamp('cupcakePink', () => createCupcakeStamp(this.paper, '#f498b8', 543));
      const cupcakeMint = this._stamp('cupcakeMint', () => createCupcakeStamp(this.paper, '#88d8c0', 544));
      const candyCane = this._stamp('candyCane', () => createCandyCaneStamp(this.paper));
      addHills(5, '#de8aa6', '#edaec4', '#f7ccd9', false, 51);
      addClouds(5, '#fff0f6', 65);
      const cakeCard = makeCard(cakeCastleOutline(), { paint: paintCakeCastle(), paper: this.paper, thickness: 0.55, pxPerUnit: 34, glow: 1.2, glowColor: '#ffda66', seed: 515 });
      this.glowCards.push(cakeCard);
      this.cakeHinge = this._addPopup(cakeCard, { x: 0.4, z: -4.9, y: Y, size: 0.78, order: 4.4, sway: 0.08, pageDan: 5, squash: true });
      this._registerInteractive(cakeCard, 'cake');
      const ginger = buildGingerbreadHouse(this.paper);
      this._addPopup(ginger, { x: -8.8, z: -3.2, y: Y, yaw: 0.3, size: 0.65, order: 3.7, sway: 0.08, pageDan: 5, squash: true });
      this._registerInteractive(ginger, 'cake');
      const iceCream = buildIceCreamTower(this.paper);
      this._addPopup(iceCream, { x: 9.0, z: -2.8, y: Y, yaw: -0.3, size: 0.65, order: 3.7, sway: 0.14, pageDan: 5, squash: true });
      this._registerInteractive(iceCream, 'lollipop');
      for (const [lx, lz, col, s] of [[-11.2, -0.4, '#f2789b', 521], [11.0, 0.2, '#6ec9b0', 522], [-5.6, -5.5, '#f5c24c', 523], [6.0, -5.5, '#b082e4', 524]]) {
        const lol = makeCard(lollipopOutline(), { paint: paintLollipop(col), paper: this.paper, thickness: 0.1, pxPerUnit: 30, seed: s });
        this._addPopup(lol, { x: lx, z: lz, y: Y, yaw: (lx < 0 ? 0.25 : -0.25), size: 0.52, order: 3.3, sway: 0.65, pageDan: 5 });
        this._registerInteractive(lol, 'lollipop');
      }
      for (const [x, z, yw] of [[-10.6, 2.5, 0.3], [10.6, 2.6, -0.3], [-4.2, -4.6, 0.15], [4.6, -4.6, -0.15]]) {
        const cc = candyCane(0.95);
        this._addPopup(cc, { x, z, y: Y, yaw: yw, size: 0.38, order: 2.3, sway: 0.5, pageDan: 5 });
        this._registerInteractive(cc, 'lollipop');
      }
      for (const [i, [x, z, sc]] of [[-10.4, 5.4, 1.05], [-8.4, 6.6, 0.95], [10.2, 5.4, 1.05], [8.2, 6.6, 0.95], [-7.4, 0.6, 0.9], [7.6, 1.0, 0.9]].entries()) {
        const cup = (i % 2 === 0 ? cupcakePink : cupcakeMint)(sc);
        this._addPopup(cup, { x, z, y: Y, size: 0.32, order: 1.5, sway: 0.25, pageDan: 5 });
        this._registerInteractive(cup, 'cake');
      }
    }

    // ===== PAGE 6: 🌈 にじの そらじま (Giant Rainbow + 3 Hot-Air Balloons + Cloud Lighthouse + Paper Airplane!) =====
    if (dan === 6) {
      const rainbowCard = makeCard(rainbowOutline(8.4, 5.4), { paint: paintRainbow(), paper: this.paper, thickness: 0.09, pxPerUnit: 26, folds: [], seed: 611 });
      this._addPopup(rainbowCard, { x: 0.2, z: -6.6, y: Y + 0.1, size: 0.88, order: 5.5, sway: 0.1, pageDan: 6 });
      const lighthouse = buildCloudLighthouse(this.paper);
      this.glowCards.push(lighthouse);
      this._addPopup(lighthouse, { x: -9.0, z: -3.2, y: Y, yaw: 0.28, size: 0.68, order: 3.9, sway: 0.08, pageDan: 6, squash: true });
      this._registerInteractive(lighthouse, 'balloon', { idx: 0 });
      const skyTower = buildCloudLighthouse(this.paper);
      skyTower.scale.setScalar(0.84);
      this._addPopup(skyTower, { x: 9.2, z: -3.0, y: Y, yaw: -0.28, size: 0.62, order: 3.8, sway: 0.08, pageDan: 6, squash: true });
      this._registerInteractive(skyTower, 'balloon', { idx: 1 });
      for (const [bx, by, bz, c1, c2, s] of [[-5.6, 2.5, -5.2, '#ec6a5e', '#f7cf54', 631], [5.8, 2.8, -4.8, '#58aad4', '#f4a2bc', 632], [0.2, 4.4, -6.0, '#78c982', '#f7cf54', 633]]) {
        const bCard = crossCard(balloonOutline(), { paint: paintBalloon(c1, c2), paper: this.paper, thickness: 0.07, pxPerUnit: 30, folds: [], seed: s });
        const bWrap = new THREE.Group(); bWrap.add(bCard);
        const hg = this._addPopup(bWrap, { x: bx, z: bz, y: Y + by, size: 0.52, order: 6.2, sway: 0.35, pageDan: 6, squash: true });
        this._registerInteractive(bWrap, 'balloon', { idx: this.balloons.length });
        this.balloons.push({ wrap: bWrap, hinge: hg, ph: s, boost: 0 });
      }
      const plane = buildPaperAirplane(this.paper);
      plane.visible = false;
      this.dioramaRoot.add(plane);
      this.paperPlaneRig = { group: plane, active: false };
      const skyCloudStamp = makeStamp(P2.shape.cloud(P2.rng(621), { w: 4.8, h: 2.2, puffs: 5 }), { paint: paintCloud('#ffffff'), paper: this.paper, thickness: 0.08, pxPerUnit: 22, seed: 621 });
      for (const [x, z, sc, yw] of [
        [-9.8, -0.4, 1.15, 0.25], [9.8, -0.4, 1.15, -0.25], [-10.6, 3.2, 1.0, 0.3], [10.6, 3.2, 1.0, -0.3],
        [-9.6, 6.4, 1.1, 0.15], [9.6, 6.4, 1.1, -0.15], [-4.8, -5.6, 0.9, 0.05], [4.8, -5.6, 0.9, -0.05],
      ]) this._addPopup(skyCloudStamp(sc), { x, z, y: Y, yaw: yw, size: 0.45, order: 2.0, sway: 0.25, pageDan: 6 });
    }

    // ===== PAGE 7: 🍄 きのこの もりむら (Red + Amber Mushroom Cottages + Bunting + Autumn Maple + Toadstools + Pumpkins!) =====
    if (dan === 7) {
      const stoneLantern = getStoneLantern();
      const autumnBush = this._stamp('autumnBush', () => makeStamp(bushOutline(2.6, 1.25, 143), { paint: paintBush('#9a8438', '#e6723c'), paper: this.paper, thickness: 0.07, pxPerUnit: 26, seed: 143 }));
      const toadRed = this._stamp('toadRed', () => createMiniToadstoolStamp(this.paper, '#d44834', 741));
      const toadGold = this._stamp('toadGold', () => createMiniToadstoolStamp(this.paper, '#e69438', 742));
      const pumpkinStamp = this._stamp('pumpkin', () => createPumpkinStamp(this.paper));
      addHills(7, '#407473', '#548571', '#84a261', false, 71);
      const plants = [25, 46, 63, 78].map(seed => grove(this.paper, seed));
      const rand = P2.rng(771);
      const clusters = [];
      for (const side of [-1,1]) {
        for (const [cx,cz,sz] of [[3.6,-5.9,1.6],[6.8,-6.1,1.9],[10.7,-5.8,1.7],[11.8,.9,1.24],[10.3,4.9,1.1],[8.55,5.91,1.18],[8.05,3.27,.94],[5.55,-2.15,.86]]) {
          for (let n=0;n<3;n++) {
            const plant = plants[Math.floor(rand()*4)].clone();
            plant.scale.setScalar(sz*(.64+rand()*.52));
            const cluster = this._addPopup(plant,{x:side*(cx+(n-1)*1.1),z:cz+rand()*.87,yaw:rand()*.35-.18,size:.32,order:cz<0?4:1,sway:.3,pageDan:7});
            clusters.push(cluster.group);
          }
        }
      }
      if (this.isMobile) this.plantBatches = batchPrints(this.dioramaRoot, clusters);
      this._buildMushroomHouse(8.1, -3.5, Y, 7, '#b8382b', true);
      this._buildMushroomHouse(-8.8, -3.7, Y, 7, '#dc863a', false);
      this._buildBridge(0.0, -4.3, Y, 7);
      this._buildFestivalBunting(0.0, -4.2, Y, 7);
      for (const [tx, tz, col, sc, s] of [[-5.6, -5.5, '#e6943c', 0.95, 720], [5.8, -5.5, '#d96838', 0.92, 721], [-11.2, 1.6, '#eeb444', 0.88, 722]]) {
        const tr = crossCard(sakuraTreeOutline(s), { paint: paintSakuraTree(col), paper: this.paper, thickness: 0.08, pxPerUnit: 26, seed: s });
        tr.scale.setScalar(sc);
        this._addPopup(tr, { x: tx, z: tz, y: Y, yaw: (tx < 0 ? 0.25 : -0.25), size: 0.62, order: 4.2, sway: 0.55, pageDan: 7 });
      }
      for (const [i, [x, z, sc, yw]] of [[-10.4, 4.4, 1.05, 0.25], [-8.6, 6.4, 0.95, 0.2], [10.4, 2.4, 1.0, -0.3], [8.8, 6.4, 1.0, -0.2], [-6.6, -0.8, 0.85, 0.2], [6.6, 0.8, 0.85, -0.2]].entries()) {
        this._addPopup((i % 2 === 0 ? toadRed : toadGold)(sc), { x, z, y: Y, yaw: yw, size: 0.34, order: 1.7, sway: 0.3, pageDan: 7 });
      }
      for (const [x, z, sc] of [[-10.8, -0.4, 0.95], [10.8, 4.6, 1.0], [-8.96, 4.35, 0.78], [7.4, 4.8, 0.9]]) {
        this._addPopup(pumpkinStamp(sc), { x, z, y: Y, size: 0.3, order: 1.5, sway: 0.1, pageDan: 7 });
      }
      for (const [x, z, sc] of [[-4.0, -3.5, 0.85], [4.0, -3.5, 0.85]]) {
        const sl = stoneLantern(sc); this.glowCards.push(sl);
        this._addPopup(sl, { x, z, y: Y, size: 0.35, order: 2.8, sway: 0.1, pageDan: 7 });
      }
      for (const [x, z, sc] of [[-11.2, 6.4, 1.05], [11.2, 6.4, 1.05], [-11.4, -5.0, 0.95], [11.4, -5.0, 0.95]]) {
        this._addPopup(autumnBush(sc), { x, z, y: Y, size: 0.35, order: 1.4, sway: 0.45, pageDan: 7 });
      }
    }

    // ===== PAGE 8: ☃️ ゆきの しま (Glowing Igloo + Snowman + Festive Tree + 6 Snow Pines + 4 Penguins + Snowdrifts!) =====
    if (dan === 8) {
      const penguinStamp = this._stamp('penguin', () => createPenguinStamp(this.paper));
      const snowdrift = this._stamp('snowdrift', () => createSnowdriftStamp(this.paper));
      addHills(8, '#5a7ea4', '#7e9ec0', '#a4bed8', true, 81);
      addClouds(8, '#f0f7ff', 68);
      const igloo = buildIglooCard(this.paper);
      this.glowCards.push(igloo);
      this._addPopup(igloo, { x: -8.6, z: -2.8, y: Y, yaw: 0.3, size: 0.65, order: 3.7, sway: 0.08, pageDan: 8, squash: true });
      this._registerInteractive(igloo, 'igloo');
      const festive = buildFestiveTree(this.paper);
      this.glowCards.push(festive);
      this._addPopup(festive, { x: 0.4, z: -5.2, y: Y, size: 0.72, order: 4.5, sway: 0.3, pageDan: 8 });
      this._registerInteractive(festive, 'snowman');
      const smCard = makeCard(snowmanOutline(), { paint: paintSnowman(), paper: this.paper, thickness: 0.14, pxPerUnit: 36, seed: 820 });
      const smWrap = new THREE.Group(); smWrap.add(smCard);
      this.snowmanHinge = this._addPopup(smWrap, { x: 8.6, z: -2.4, y: Y, yaw: -0.28, size: 0.5, order: 3.6, sway: 0.14, pageDan: 8, squash: true });
      this._registerInteractive(smWrap, 'snowman');
      for (const [i, [px, pz, sc]] of [[-11.0, -0.4, 1.08], [-5.8, -5.4, 0.95], [5.8, -5.4, 0.95], [10.8, -0.4, 1.05], [-10.8, 3.8, 0.9], [10.8, 3.8, 0.9]].entries()) {
        const pine = crossCard(pineOutline(), { paint: paintSnowPine(), paper: this.paper, thickness: 0.08, pxPerUnit: 24, seed: 811 + i });
        pine.scale.setScalar(sc);
        this._addPopup(pine, { x: px, z: pz, y: Y, yaw: (px < 0 ? 0.2 : -0.2), size: 0.55, order: 3.2, sway: 0.35, pageDan: 8 });
      }
      for (const [x, z, sc, yw] of [[-7.2, 0.8, 0.95, 0.3], [-9.2, 5.2, 0.9, 0.25], [7.8, 2.2, 0.95, -0.3], [9.2, 5.4, 0.9, -0.25]]) {
        const pg = penguinStamp(sc);
        this._addPopup(pg, { x, z, y: Y, yaw: yw, size: 0.35, order: 2.0, sway: 0.25, pageDan: 8 });
        this._registerInteractive(pg, 'penguin');
      }
      for (const [x, z, sc] of [[-10.2, 6.6, 1.1], [10.2, 6.6, 1.1], [-4.4, -4.4, 0.85], [4.4, -4.4, 0.85]]) {
        this._addPopup(snowdrift(sc), { x, z, y: Y, size: 0.35, order: 1.4, sway: 0.08, pageDan: 8 });
      }
    }

    // ===== PAGE 9: 🌙 ほしぞらの ようせい (Star-Castle + Moon + 7 Stars + Lantern Trees + Magic Crystals + Glowing Lotus!) =====
    if (dan === 9) {
      const nightBush = this._stamp('nightBush', () => makeStamp(bushOutline(2.6, 1.25, 144), { paint: paintBush('#284c5e', '#ffe474'), paper: this.paper, thickness: 0.07, pxPerUnit: 26, seed: 144 }));
      const crystalCyan = this._stamp('crystalCyan', () => createMagicCrystalStamp(this.paper, '#7ee0f2', 941));
      const crystalGold = this._stamp('crystalGold', () => createMagicCrystalStamp(this.paper, '#f7d466', 942));
      addHills(9, '#1b3052', '#29446e', '#3a5d8a', false, 91);
      const castleCard = makeCard(starCastleOutline(), { paint: paintStarCastle(), paper: this.paper, thickness: 0.32, pxPerUnit: 34, glow: 1.9, glowColor: '#ffdc68', seed: 915 });
      this.glowCards.push(castleCard);
      this._addPopup(castleCard, { x: -7.8, z: -3.8, y: Y, yaw: 0.25, size: 0.8, order: 4.5, sway: 0.08, pageDan: 9, squash: true });
      this._registerInteractive(castleCard, 'castle');

      const lt1 = buildLanternTree(this.paper); this.glowCards.push(lt1);
      this._addPopup(lt1, { x: 9.6, z: -3.2, y: Y, yaw: -0.3, size: 0.72, order: 3.9, sway: 0.5, pageDan: 9 });
      const lt2 = buildLanternTree(this.paper); lt2.scale.setScalar(0.88); this.glowCards.push(lt2);
      this._addPopup(lt2, { x: -11.0, z: -0.4, y: Y, yaw: 0.3, size: 0.65, order: 3.4, sway: 0.5, pageDan: 9 });

      const moonCard = makeCard(moonOutline(1.6), { paint: paintMoon(), paper: this.paper, thickness: 0.09, pxPerUnit: 38, glow: 1.7, glowColor: '#ffea80', folds: [], seed: 909 });
      this.glowCards.push(moonCard);
      const moonWrap = new THREE.Group(); moonWrap.add(moonCard);
      this.moonRig = { wrap: moonWrap, hinge: this._addPopup(moonWrap, { x: 2.2, z: -6.5, y: Y + 5.2, size: 0.55, order: 6.6, sway: 0.25, pageDan: 9, squash: true }) };
      this._registerInteractive(moonWrap, 'moon');

      const starMat = paperMaterial({ color: '#ffe574', emissive: '#ffde58', emissiveIntensity: 1.5 });
      for (const [i, [sx, sy, sz]] of [[-8.6, 5.8, -7.0], [-5.4, 6.8, -7.4], [-2.0, 6.4, -7.6], [0.4, 7.2, -7.6], [4.8, 6.8, -7.4], [7.6, 6.1, -7.0], [10.2, 5.4, -6.6]].entries()) {
        const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.3 + (i % 2) * 0.1, 0), starMat);
        st.scale.set(1, 1, 0.35);
        const hg = this._addPopup(st, { x: sx, z: sz, y: Y + sy, size: 0.25, order: 6.8, sway: 0.4, pageDan: 9, squash: true });
        this.hangingStars.push({ mesh: st, hinge: hg, ph: i * 1.3 });
      }
      this.nightLotus = this._buildLotus(6.6, -0.4, Y, 1.22, 911, true, 9);
      for (const [i, [x, z, sc, yw]] of [[-10.4, 3.8, 1.0, 0.3], [-8.8, 6.4, 0.9, 0.2], [10.4, 2.2, 1.05, -0.3], [9.2, 6.2, 0.95, -0.2], [-2.8, -5.2, 0.85, 0.1], [3.6, -5.2, 0.85, -0.1]].entries()) {
        const cr = (i % 2 === 0 ? crystalCyan : crystalGold)(sc); this.glowCards.push(cr);
        this._addPopup(cr, { x, z, y: Y, yaw: yw, size: 0.4, order: 2.0, sway: 0.12, pageDan: 9 });
        this._registerInteractive(cr, 'castle');
      }
      for (const [x, z, sc] of [[-11.2, 6.4, 1.1], [11.2, 6.4, 1.1], [11.0, -0.4, 0.95]]) {
        this._addPopup(nightBush(sc), { x, z, y: Y, size: 0.35, order: 1.5, sway: 0.45, pageDan: 9 });
      }
    }
  }

  _buildToriiGate(x, z, Y, pageDan) {
    const g = new THREE.Group();
    const redMat = paperMaterial({ color: '#cf3c2e', normalMap: this.paper.normalMap, normalScale: 0.25 });
    const darkMat = paperMaterial({ color: '#2b221e' });
    for (const px of [-2.2, 2.2]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.1, 10), redMat);
      pillar.position.set(px, 2.05, 0); pillar.castShadow = true; g.add(pillar);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.45, 10), darkMat);
      base.position.set(px, 0.22, 0); g.add(base);
    }
    const lowerBar = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.32, 0.3), redMat);
    lowerBar.position.set(0, 3.25, 0); lowerBar.castShadow = true; g.add(lowerBar);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.42, 0.45), redMat);
    topBar.position.set(0, 4.12, 0); topBar.castShadow = true; g.add(topBar);
    const capBar = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.2, 0.52), darkMat);
    capBar.position.set(0, 4.4, 0); g.add(capBar);
    this._addPopup(g, { x, z, y: Y, size: 0.65, order: 3.9, sway: 0.08, pageDan, squash: true });
    this._registerInteractive(g, 'torii');
  }

  _buildWindmill(x, z, Y, pageDan) {
    const wmGroup = new THREE.Group();
    const wmTower = makeCard(windmillTowerOutline(), { paint: paintWindmillTower(), paper: this.paper, thickness: 0.4, pxPerUnit: 32, glow: 0.5, glowColor: '#ffd060', seed: 412 });
    this.glowCards.push(wmTower);
    wmGroup.add(wmTower);

    const sailsPivot = new THREE.Group();
    sailsPivot.position.set(0, 3.25, 0.28);
    const sailMat = paperMaterial({ color: '#fbf1d8', normalMap: this.paper.normalMap, normalScale: 0.25 });
    const armWoodMat = paperMaterial({ color: '#8a522a' });
    for (let i = 0; i < 4; i++) {
      const armG = new THREE.Group(); armG.rotation.z = (i * Math.PI) / 2;
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.25, 0.06), armWoodMat); spar.position.y = 1.12; armG.add(spar);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.75, 0.04), sailMat); blade.position.set(0.28, 1.32, 0.02); blade.castShadow = true; armG.add(blade);
      sailsPivot.add(armG);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 12), armWoodMat); hub.rotation.x = Math.PI / 2; sailsPivot.add(hub);
    wmGroup.add(sailsPivot);

    const hg = this._addPopup(wmGroup, { x, z, y: Y, yaw: 0.26, size: 0.72, order: 4.2, sway: 0.08, pageDan, squash: true });
    this._registerInteractive(wmGroup, 'windmill');
    this.windmillRig = { group: wmGroup, sails: sailsPivot, hinge: hg, speedBoost: 0 };
  }

  _buildFarmFence(x, z, Y, pageDan) {
    const g = new THREE.Group();
    const mat = paperMaterial({ color: '#f4ebd4', normalMap: this.paper.normalMap, normalScale: 0.2 });
    for (let i = -3; i <= 3; i++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, 0.14), mat);
      post.position.set(i * 1.45, 0.52, 0); post.castShadow = true; g.add(post);
    }
    for (const ry of [0.35, 0.78]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.14, 0.08), mat);
      rail.position.set(0, ry, 0); rail.castShadow = true; g.add(rail);
    }
    this._addPopup(g, { x, z, y: Y, size: 0.4, order: 3.5, sway: 0.06, pageDan, squash: true });
  }

  _buildFestivalBunting(x, z, Y, pageDan) {
    const bunting = new THREE.Group();
    const flagCols = ['#ea6558', '#f5c24c', '#68b964', '#57b4d4', '#e588a8'];
    const cordPts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, fx = THREE.MathUtils.lerp(-6.6, 6.6, u), fy = 3.9 - Math.sin(u * Math.PI) * 1.05;
      cordPts.push(new THREE.Vector3(fx, fy, 0));
      if (i > 0 && i < 10) {
        const tri = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.56, 3), paperMaterial({ color: flagCols[i % flagCols.length] }));
        tri.position.set(fx, fy - 0.28, 0); tri.rotation.x = Math.PI; tri.castShadow = true; bunting.add(tri);
      }
    }
    bunting.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPts), 18, 0.03, 5, false), paperMaterial({ color: '#6b4728' })));
    this._addPopup(bunting, { x, z, y: Y, size: 0.5, order: 4.1, sway: 0.35, pageDan, squash: true });
  }

  _buildBridge(x, z, Y, pageDan) {
    const group = new THREE.Group();
    const woodMat = paperMaterial({ color: '#c4864f', normalMap: this.paper.normalMap, normalScale: 0.3 });
    const railMat = paperMaterial({ color: '#a86939', normalMap: this.paper.normalMap, normalScale: 0.35 });
    const postMat = paperMaterial({ color: '#8d532a', normalMap: this.paper.normalMap, normalScale: 0.35 });
    const span = 6.2, archH = 1.25;
    for (let i = 0; i < 11; i++) {
      const u = (i + 0.5) / 11, px = (u - 0.5) * span, py = Math.sin(u * Math.PI) * archH + 0.14;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 1.85), woodMat);
      plank.position.set(px, py, 0); plank.rotation.z = Math.atan(Math.cos(u * Math.PI) * (archH * Math.PI / span));
      plank.castShadow = plank.receiveShadow = true; group.add(plank);
    }
    for (const side of [-0.84, 0.84]) {
      const railPts = [];
      for (let i = 0; i < 6; i++) {
        const u = i / 5, px = (u - 0.5) * span, py = Math.sin(u * Math.PI) * archH + 0.14;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.92, 0.16), postMat);
        post.position.set(px, py + 0.42, side); post.castShadow = true; group.add(post);
        railPts.push(new THREE.Vector3(px, py + 0.82, side));
      }
      const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 18, 0.085, 6, false), railMat);
      rail.castShadow = true; group.add(rail);
    }
    this._addPopup(group, { x, z, y: Y, size: 0.6, order: 3.4, sway: 0.08, pageDan, squash: true });
  }

  _buildMushroomHouse(x, z, Y, pageDan, capHex = '#c83d2b', isMain = true) {
    const house = new THREE.Group();
    const scale = isMain ? 1.0 : 0.78;
    house.scale.setScalar(scale);

    const innerBox = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 2.35, 12), paperMaterial({ color: '#4a2b16', emissive: '#ffbe55', emissiveIntensity: 0.95 }));
    innerBox.position.y = 1.18; house.add(innerBox);

    if (isMain) {
      // One light moves between the house and the lotus. Adding a new
      // point light at page turn would recompile every lit shader.
      this.pageLamp = new THREE.PointLight('#ffbb55', 0, 13, 1.6);
      this.scene.add(this.pageLamp);
      this.lamps.set(pageDan, { position: new THREE.Vector3(x, Y+1.6, z+1.6), color: 0xffbb55, distance: 13, k: 1 });
    }

    const wallR = 2.05, wallH = 2.55;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      if (i === 0 && isMain) continue;
      const isSideWindow = i === 1 || i === 5 || (!isMain && i === 0);
      const wallCard = makeCard(P2.shape.rect(wallR * 1.14, wallH), {
        paint: paintMushroomWall(isSideWindow), paper: this.paper, thickness: 0.09, pxPerUnit: 30, glow: 0.3, glowColor: '#ffcb62', seed: 310 + i + (isMain ? 0 : 20),
      });
      if (isSideWindow) this.glowCards.push(wallCard);
      wallCard.position.set(Math.sin(a) * wallR, 0, Math.cos(a) * wallR); wallCard.rotation.y = a; house.add(wallCard);
    }

    if (isMain) {
      const lintel = makeCard(P2.shape.rect(2.35, 0.62), { paint: (P) => { P.fill('#ebdcb9'); P.felt(0.4); }, paper: this.paper, thickness: 0.09, pxPerUnit: 26, seed: 319 });
      lintel.position.set(0, 1.98, wallR); house.add(lintel);

      const doorW = 0.92, doorH = 1.98;
      const ld = makeCard(P2.shape.rect(doorW, doorH), { paint: paintMushroomDoor('left'), paper: this.paper, thickness: 0.08, pxPerUnit: 32, seed: 320 });
      ld.position.x = doorW / 2; this.doorLeft = new THREE.Group(); this.doorLeft.position.set(-doorW, 0, wallR + 0.03); this.doorLeft.add(ld); house.add(this.doorLeft);

      const rd = makeCard(P2.shape.rect(doorW, doorH), { paint: paintMushroomDoor('right'), paper: this.paper, thickness: 0.08, pxPerUnit: 32, seed: 321 });
      rd.position.x = -doorW / 2; this.doorRight = new THREE.Group(); this.doorRight.position.set(doorW, 0, wallR + 0.03); this.doorRight.add(rd); house.add(this.doorRight);
      this.doorSpring = new Spring({ value: 0, hz: 1.5, zeta: 0.72 }); this.doorTarget = 0;

      const lanternMat = paperMaterial({ color: '#de4532', emissive: '#ffaa38', emissiveIntensity: 0.4, normalMap: this.paper.normalMap, normalScale: 0.25 });
      this.lanternMat = lanternMat;
      for (const side of [-1, 1]) {
        const lMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), lanternMat);
        lMesh.scale.set(0.88, 1.15, 0.88); lMesh.position.set(side * 1.45, 2.02, wallR + 0.28); lMesh.castShadow = true; house.add(lMesh);
      }
    }

    const capTex = this._trackTex(paintMushroomCapCanvas(512, 512, capHex));
    const cap = new THREE.Mesh(new THREE.SphereGeometry(2.92, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.495), paperMaterial({ map: capTex, normalMap: this.paper.normalMap, normalScale: 0.28 }));
    cap.scale.set(1.05, 0.79, 0.96); cap.position.y = 2.61; cap.castShadow = cap.receiveShadow = true; house.add(cap);

    const gills = new THREE.Mesh(new THREE.CircleGeometry(2.88, 16), paperMaterial({ color: '#f2e3c2', normalMap: this.paper.normalMap, normalScale: 0.25 }));
    gills.rotation.x = Math.PI / 2; gills.position.y = 2.64; house.add(gills);

    house.rotation.y = x > 0 ? -0.26 : 0.26;
    this._addPopup(house, { x, z, y: Y, size: 0.8, order: 3.6, sway: 0.08, pageDan, squash: true });
    this._registerInteractive(house, 'mushroom');
  }

  _buildLotus(x, z, Y, scale = 1, seed = 110, isMagicLotus = false, pageDan = 1) {
    const group = new THREE.Group();
    const padTex = this._trackTex(paintThemedPadCanvas('lily', 256, 256, seed));
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.45 * scale, 1.45 * scale, 0.06, 22), paperMaterial({ map: padTex, normalMap: this.paper.normalMap, normalScale: 0.22 }));
    pad.position.y = 0.03; pad.receiveShadow = true; group.add(pad);

    const outerCard = makeCard(lotusPetalOutline(0.68 * scale, 1.15 * scale), { paint: paintLotusPetal('#e488a4'), paper: this.paper, thickness: 0.05, pxPerUnit: 30, seed });
    const innerCard = makeCard(lotusPetalOutline(0.56 * scale, 0.96 * scale), { paint: paintLotusPetal('#f5b4c7'), paper: this.paper, thickness: 0.05, pxPerUnit: 30, seed: seed + 1 });
    const petals = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, m = new THREE.Mesh(outerCard.geometry, outerCard.material);
      m.position.set(Math.sin(a) * 0.28 * scale, 0.08, Math.cos(a) * 0.28 * scale); m.rotation.order = 'YXZ'; m.rotation.y = a; m.rotation.x = 0.85; m.castShadow = true;
      group.add(m); petals.push({ mesh: m, baseTilt: 0.85 });
    }
    for (let i = 0; i < 6; i++) {
      const a = ((i + 0.5) / 6) * Math.PI * 2, m = new THREE.Mesh(innerCard.geometry, innerCard.material);
      m.position.set(Math.sin(a) * 0.16 * scale, 0.12, Math.cos(a) * 0.16 * scale); m.rotation.order = 'YXZ'; m.rotation.y = a; m.rotation.x = 0.48; m.castShadow = true;
      group.add(m); petals.push({ mesh: m, baseTilt: 0.48 });
    }
    const coreMat = paperMaterial({ color: '#f5c644', emissive: '#ffd55e', emissiveIntensity: isMagicLotus ? 1.6 : 0.15 });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.24 * scale, 0.28 * scale, 12), coreMat);
    core.position.y = 0.24 * scale; group.add(core);

    if (isMagicLotus) {
      this.lamps.set(pageDan, { position: new THREE.Vector3(x, Y+1.4, z), color: 0xffd464, distance: 11, k: .9 });
    }
    this._addPopup(group, { x, z, y: Y, size: 0.42, order: 1.6, sway: 0.22, pageDan, squash: true });
    return { group, petals, coreMat, bloomBoost: 0 };
  }

  _buildActors() {
    const Y = 0.815;
    // Traveler Kero-chan (present on EVERY page 1..9!)
    this.frogRig = this._createFrogPuppet(1.16, true);
    this.frogRig.homePos = new THREE.Vector3(-0.3, Y, 3.3);
    this.frogRig.hostPos = new THREE.Vector3(-6.42, Y, 3.95);
    this.frogRig.curPos = this.frogRig.homePos.clone();
    this.frogRig.targetPos = this.frogRig.homePos.clone();
    this.frogRig.hopT = 1; this.frogRig.hopStart = this.frogRig.homePos.clone(); this.frogRig.joyJump = 0; this.frogRig.mood = 'smile';
    this.frogRig.hinge = this._addPopup(this.frogRig.root, { x: this.frogRig.homePos.x, z: this.frogRig.homePos.z, y: Y, size: 0.48, order: 0.8, sway: 0.12, pageDan: null, squash: true });
    this._registerInteractive(this.frogRig.root, 'frog', { isHero: true });

    const rcCard = makeCard(P2.shape.cloud(P2.rng(66), { w: 2.8, h: 1.35, puffs: 4 }), { paint: paintRainCloud(), paper: this.paper, thickness: 0.06, pxPerUnit: 28, folds: [], seed: 66 });
    const rcWrap = new THREE.Group(); rcWrap.add(rcCard); rcWrap.position.set(0, 3.4, 0.2); rcWrap.visible = false;
    this.frogRig.root.add(rcWrap); this.rainCloudRig = rcWrap;

    // 4 Chorus Baby Frogs (Page 4 Farm Chorus!)
    for (const [i, [mx, mz, myaw]] of [[-8.6, 5.5, 0.25], [7.8, 4.9, -0.3], [-10.2, 3.9, 0.12], [9.6, 3.8, -0.15]].entries()) {
      const mf = this._createFrogPuppet(0.5, true);
      mf.joyJump = 0;
      mf.hinge = this._addPopup(mf.root, { x: mx, z: mz, y: Y, yaw: myaw, size: 0.28, order: 0.5, sway: 0.14, pageDan: 4, squash: true });
      this._registerInteractive(mf.root, 'frog', { isHero: false, idx: i });
      this.miniFrogs.push(mf);
    }

    // 5 Jumping Koi / Tropical Fish (Page 1 & Page 2 Ocean!)
    const koiSpec = getTokenSpec('koi');
    const koiCard = makeCard(koiSpec.outline, { paint: koiSpec.paint, paper: this.paper, thickness: 0.05, pxPerUnit: 38, folds: [], seed: 401 });
    for (let i = 0; i < 5; i++) {
      const kMesh = new THREE.Mesh(koiCard.geometry, koiCard.material);
      kMesh.rotation.x = -Math.PI / 2; kMesh.scale.setScalar(1.25 + (i % 3) * 0.18); kMesh.position.set(0, Y + 0.05, 1.5); kMesh.visible = false;
      this.dioramaRoot.add(kMesh);
      this.koiRigs.push({ mesh: kMesh, angle: i * 1.28, radiusX: 3.1 + i * 0.85, radiusZ: 2.1 + (i % 3) * 0.65, speed: 0.58 + i * 0.1, jumpT: 1, jumpCooldown: 1.4 + i * 1.3 });
    }

    // 3 Fluttering Dragonflies (Page 3 Sakura Hill!)
    for (const [i, hex] of ['#e67e30', '#48a4c4', '#de5e7c'].entries()) {
      const df = this._createDragonfly(hex);
      df.root.position.set(-9.5, Y + 3.8, -3.2); df.root.visible = false; df.phase = i * 2.1; df.root.scale.setScalar(i === 0 ? 1.0 : 0.78);
      this.dioramaRoot.add(df.root); this.dragonflies.push(df);
    }

    // White Rabbit (Page 7 Mushroom Village!)
    const rabCard = makeCard(rabbitOutline(), { paint: paintRabbit(), paper: this.paper, thickness: 0.07, pxPerUnit: 38, seed: 501 });
    const rabWrap = new THREE.Group(); rabWrap.add(rabCard); rabWrap.position.set(-2.8, Y, -4.3); rabWrap.visible = false;
    this.dioramaRoot.add(rabWrap); this.rabbitRig = { root: rabWrap, t: 0, active: false };

    // Golden Leaf-Fairy (Page 9 Starlit Night!)
    const fairyCard = makeCard(fairyOutline(), { paint: paintFairy(), paper: this.paper, thickness: 0.07, pxPerUnit: 40, glow: 1.5, glowColor: '#ffd45e', folds: [], seed: 601 });
    this.glowCards.push(fairyCard);
    const fairyWrap = new THREE.Group(); fairyWrap.add(fairyCard); fairyWrap.scale.setScalar(0.92); fairyWrap.position.set(6.4, Y + 1.0, 0.8); fairyWrap.visible = false;
    this.dioramaRoot.add(fairyWrap); this._registerInteractive(fairyWrap, 'fairy');
    this.fairyRig = { root: fairyWrap, active: false, t: 0, spinBoost: 0 };

    // 3 Butterflies (Pages 3, 4, 5, 6)
    for (const [i, col] of ['#f6d458', '#f4a2bc', '#98d4e8'].entries()) {
      const bf = new THREE.Group(), wm = paperMaterial({ color: col, side: THREE.DoubleSide });
      const lw = new THREE.Mesh(new THREE.CircleGeometry(0.26, 8), wm); lw.position.x = -0.22; lw.rotation.x = -Math.PI / 2;
      const rw = new THREE.Mesh(new THREE.CircleGeometry(0.26, 8), wm); rw.position.x = 0.22; rw.rotation.x = -Math.PI / 2;
      bf.add(lw, rw); bf.visible = false; this.dioramaRoot.add(bf);
      this.butterflies.push({ group: bf, lw, rw, ph: i * 2.2, rad: 4.5 + i * 1.4 });
    }
  }

  _createFrogPuppet(scale = 1, includeLilyPad = true) {
    const frog = makeKero(this.paper, scale);
    const { root } = frog;
    if (includeLilyPad) {
      const padTex = this._trackTex(paintThemedPadCanvas('lily', 256, 256, Math.round(99 * scale)));
      const pad = new THREE.Mesh(new THREE.CircleGeometry(1.68 * scale, 40), paperMaterial({ map: padTex, normalMap: this.paper.normalMap, normalScale: 0.22 }));
      pad.rotation.x = -Math.PI / 2; pad.material.alphaTest = 0.48; pad.position.y = 0.035; pad.receiveShadow = true; root.add(pad);
    }
    return frog;
  }

  _createDragonfly(bodyHex = '#e67e30') {
    const root = new THREE.Group();
    const bodyMat = paperMaterial({ color: bodyHex }), stripeMat = paperMaterial({ color: '#4c2512' }), eyeMat = paperMaterial({ color: '#221c18' });
    const wingMat = new THREE.MeshLambertMaterial({ color: '#d4f2f8', transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), bodyMat); head.position.set(0, 0, 0.42); root.add(head);
    for (const d of [-1, 1]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), eyeMat); eye.position.set(d * 0.17, 0.06, 0.52); root.add(eye); }
    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.13 - i * 0.014, 0.12 - i * 0.014, 0.22, 8), i % 2 === 0 ? bodyMat : stripeMat);
      seg.rotation.x = Math.PI / 2; seg.position.set(0, -i * 0.02, 0.16 - i * 0.21); root.add(seg);
    }
    const wings = [];
    for (const [dir, zOff, w, l] of [[-1, 0.15, 0.22, 1.38], [1, 0.15, 0.22, 1.38], [-1, -0.05, 0.16, 1.12], [1, -0.05, 0.16, 1.12]]) {
      const pivot = new THREE.Group(); pivot.position.set(dir * 0.08, 0.1, zOff);
      const wing = new THREE.Mesh(new THREE.PlaneGeometry(l, w), wingMat); wing.position.x = dir * l * 0.52; wing.rotation.x = -Math.PI / 2;
      pivot.add(wing); root.add(pivot); wings.push({ pivot, dir });
    }
    return { root, wings, t: 0, active: false };
  }

  _buildFXPools() {
    const poolSize = n => this.isMobile ? Math.ceil(n / 2) : n;
    // Petals (Page 3 Sakura & Page 5 Candy confetti!)
    const petalMat = paperMaterial({ color: '#f4a4ba', side: THREE.DoubleSide });
    const petalGeo = new THREE.CircleGeometry(0.18, 6);
    for (let i = 0; i < poolSize(30); i++) {
      const m = new THREE.Mesh(petalGeo, petalMat); m.visible = false; this.dioramaRoot.add(m);
      this.petals.push({ mesh: m, x: (Math.random() - 0.5) * 20, y: 2 + Math.random() * 6, z: (Math.random() - 0.5) * 12, ph: Math.random() * 6.28, burst: false });
    }
    // Sea Bubbles (Page 2 Ocean!)
    const bubMat = new THREE.MeshBasicMaterial({ color: '#d8fbff', transparent: true, opacity: 0.72 });
    const bubGeo = new THREE.SphereGeometry(0.16, 8, 8);
    for (let i = 0; i < poolSize(24); i++) {
      const m = new THREE.Mesh(bubGeo, bubMat); m.visible = false; this.dioramaRoot.add(m);
      this.bubbles.push({ mesh: m, x: (Math.random() - 0.5) * 20, y: 1 + Math.random() * 5, z: (Math.random() - 0.5) * 12, ph: Math.random() * 6.28, sp: 0.9 + Math.random() * 0.7 });
    }
    // Snowflakes (Page 8 Winter!)
    const snowMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const snowGeo = new THREE.OctahedronGeometry(0.13, 0);
    for (let i = 0; i < poolSize(32); i++) {
      const m = new THREE.Mesh(snowGeo, snowMat); m.visible = false; this.dioramaRoot.add(m);
      this.snowflakes.push({ mesh: m, x: (Math.random() - 0.5) * 22, y: 1.5 + Math.random() * 6.5, z: (Math.random() - 0.5) * 13, ph: Math.random() * 6.28 });
    }
    // Night Fireflies (Page 9 Night!)
    const ffMat = new THREE.MeshBasicMaterial({ color: '#ffea80' });
    const ffGeo = new THREE.SphereGeometry(0.12, 8, 8);
    for (let i = 0; i < poolSize(28); i++) {
      const m = new THREE.Mesh(ffGeo, ffMat); m.visible = false; this.dioramaRoot.add(m);
      this.fireflies.push({ mesh: m, bx: (Math.random() - 0.5) * 19, by: 1.6 + Math.random() * 4.2, bz: (Math.random() - 0.5) * 12, ph: Math.random() * 6.28 });
    }
    // Celebration Sparkles
    const spCols = ['#ffe062', '#ff9ab2', '#82e0f0', '#b8f082'];
    const spGeo = new THREE.OctahedronGeometry(0.15, 0);
    for (let i = 0; i < poolSize(34); i++) {
      const m = new THREE.Mesh(spGeo, new THREE.MeshBasicMaterial({ color: spCols[i % spCols.length] })); m.visible = false; this.dioramaRoot.add(m);
      this.sparkles.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0 });
    }
    // Water Ripples
    const ripGeo = new THREE.RingGeometry(0.32, 0.44, 22);
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: '#fff8e8', transparent: true, opacity: 0.75, side: THREE.DoubleSide });
      const m = new THREE.Mesh(ripGeo, mat); m.rotation.x = -Math.PI / 2; m.visible = false; this.dioramaRoot.add(m);
      this.ripples.push({ mesh: m, mat, age: 0, maxAge: 0.85, active: false });
    }
    // Shooting Stars
    const ssGeo = new THREE.ConeGeometry(0.12, 2.2, 6);
    const ssMat = new THREE.MeshBasicMaterial({ color: '#fff2a2', transparent: true, opacity: 0.9 });
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(ssGeo, ssMat); m.rotation.z = Math.PI * 0.65; m.visible = false; this.dioramaRoot.add(m);
      this.shootingStars.push({ mesh: m, x: 0, y: 0, z: -7.5, vx: 0, vy: 0, life: 0 });
    }
    // Raindrops under raincloud
    const rdGeo = new THREE.CapsuleGeometry(0.05, 0.18, 4, 6);
    const rdMat = new THREE.MeshBasicMaterial({ color: '#6ec4e8' });
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(rdGeo, rdMat); m.visible = false; this.frogRig.root.add(m);
      this.raindrops.push({ mesh: m, ox: (Math.random() - 0.5) * 1.9, y: 1 + Math.random() * 2.2 });
    }
  }

  _buildPadCache() {
    const styles = ['lily', 'shell', 'blossom', 'clover', 'biscuit', 'cloud', 'stump', 'ice', 'moon'];
    for (const st of styles) {
      const tex = this._trackTex(paintThemedPadCanvas(st, 256, 256, 700 + styles.indexOf(st)));
      this.padMaterials.set(st, {
        normal: paperMaterial({ map: tex, normalMap: this.paper.normalMap, normalScale: 0.2 }),
        highlight: paperMaterial({ map: tex, normalMap: this.paper.normalMap, normalScale: 0.2, emissive: '#ffe072', emissiveIntensity: 0.45 }),
      });
    }
  }

  _buildArrayStage() {
    this.arrayRoot = new THREE.Group();
    this.dioramaRoot.add(this.arrayRoot);
  }

  // FX Spawners
  spawnRipple(x, z, color = '#fff8e8') {
    const r = this.ripples.find((i) => !i.active) || this.ripples[0];
    r.active = true; r.age = 0; r.maxAge = 0.85; r.mat.color.set(color);
    r.mesh.position.set(x, 0.825, z); r.mesh.scale.setScalar(0.35); r.mesh.visible = true;
  }
  launchShootingStar() {
    const ss = this.shootingStars.find((s) => s.life <= 0) || this.shootingStars[0];
    ss.x = -8 + Math.random() * 10; ss.y = 7.8 + Math.random() * 2.4; ss.z = -7.4;
    ss.vx = 11 + Math.random() * 5; ss.vy = -4.2 - Math.random() * 2.2; ss.life = 1.1;
    ss.mesh.position.set(ss.x, ss.y, ss.z); ss.mesh.visible = true;
  }
  burstSparkles(cx = 0, cy = 2.0, cz = 1.5, count = 24) {
    let used = 0;
    for (const sp of this.sparkles) {
      if (used >= count) break;
      sp.mesh.visible = true;
      sp.mesh.position.set(cx + (Math.random() - 0.5) * 4.5, cy + Math.random() * 1.1, cz + (Math.random() - 0.5) * 3.5);
      sp.vx = (Math.random() - 0.5) * 4.6; sp.vy = 3.2 + Math.random() * 3.8; sp.vz = (Math.random() - 0.5) * 3.6; sp.life = 0.95 + Math.random() * 0.6; used++;
    }
  }
  showerPetals(fromX = 0) {
    this.sakuraShake = 1.2;
    for (const p of this.petals) {
      p.mesh.visible = true; p.x = fromX + (Math.random() - 0.5) * 14; p.y = 3.5 + Math.random() * 4.5; p.z = -2 + (Math.random() - 0.5) * 9; p.burst = true;
    }
  }
  showGentleRain(duration = 1.9) {
    this.rainTimer = duration;
    if (this.rainCloudRig) this.rainCloudRig.visible = true;
    for (const rd of this.raindrops) rd.mesh.visible = true;
  }

  // ---------------------------------------------------------------------------
  // 3D Physical Curved Page-Turn Across All 9 Unique Worlds!
  // ---------------------------------------------------------------------------
  _turnToDanPage(newDan) {
    const pf = this.pageFlip;
    const baseDan = pf.active ? (pf.queuedDan ?? pf.pendingDan ?? this.curPageDan) : this.curPageDan;
    if (newDan === baseDan) return;
    const dir = newDan > baseDan ? 1 : -1;

    if (pf.active) {
      if (pf.phase === 'fold') { pf.pendingDan = newDan; pf.dir = newDan > this.curPageDan ? 1 : -1; return; }
      if (pf.phase === 'turn') { pf.queuedDan = newDan; pf.speed = 2.5; return; }
    }

    pf.active = true; pf.phase = 'fold'; pf.t = 0; pf.pendingDan = newDan; pf.queuedDan = null; pf.dir = dir; pf.speed = 1;
    for (const h of this.hinges) { if (h.group.visible) h.set(0, 0); }
    if (this.arrayRoot) this.arrayRoot.visible = false;
    if (this.audio) this.audio.flap(0.65, false, 0);
  }

  _beginPageCurl(targetDan, dir) {
    const theme = DAN_THEMES[targetDan] || DAN_THEMES[1];
    const fCtx = this.flipFrontCanvas.getContext('2d'), bCtx = this.flipBackCanvas.getContext('2d');
    if (dir > 0) {
      fCtx.drawImage(this.rightCanvas, 0, 0);
      paintBookPageCanvas('left', this.pageW, this.pageH, theme.world, this.flipBackCanvas);
      paintBookPageCanvas('right', this.pageW, this.pageH, theme.world, this.rightCanvas);
      this.rightTex.needsUpdate = true;
    } else {
      bCtx.drawImage(this.leftCanvas, 0, 0);
      paintBookPageCanvas('right', this.pageW, this.pageH, theme.world, this.flipFrontCanvas);
      paintBookPageCanvas('left', this.pageW, this.pageH, theme.world, this.leftCanvas);
      this.leftTex.needsUpdate = true;
    }
    this.flipFrontTex.needsUpdate = true; this.flipBackTex.needsUpdate = true;

    this.dioramaRoot.visible = false;
    this._deformFlipPage(dir > 0 ? 0 : 1, dir);
    this.pageFlipGroup.visible = true;
    if (this.audio) this.audio.flap(0.92, true, dir * 0.25);
  }

  _finishPageTurn(targetDan) {
    this._ensurePageBuilt(targetDan);
    const theme = DAN_THEMES[targetDan] || DAN_THEMES[1];
    this.curPageDan = targetDan;
    this.curMood = theme.mood;
    if (this.audio) this.audio.setNightMode(theme.mood === 'night');

    // The exposed page is already in place. Copy the reverse of the turning
    // sheet into the other half instead of painting and uploading both again.
    if (this.pageFlip.dir > 0) {
      this.leftCanvas.getContext('2d').drawImage(this.flipBackCanvas, 0, 0);
      this.leftTex.needsUpdate = true;
    } else {
      this.rightCanvas.getContext('2d').drawImage(this.flipFrontCanvas, 0, 0);
      this.rightTex.needsUpdate = true;
    }
    paintDeskCanvas(this.deskSize, this.deskSize, theme.world, this.deskCanvas);
    this.deskTex.needsUpdate = true;

    if (this.pageFlip.queuedDan != null && this.pageFlip.queuedDan !== targetDan) {
      const nextDan = this.pageFlip.queuedDan, nextDir = nextDan > targetDan ? 1 : -1;
      this.pageFlip.pendingDan = nextDan; this.pageFlip.queuedDan = null; this.pageFlip.dir = nextDir;
      this.pageFlip.speed = 1.35; this.pageFlip.phase = 'turn'; this.pageFlip.t = 0;
      this._beginPageCurl(nextDan, nextDir);
      return;
    }

    this.pageFlipGroup.visible = false;
    this.pageFlip.active = false; this.pageFlip.phase = 'idle'; this.pageFlip.speed = 1;
    this.dioramaRoot.visible = true;

    this._showPageProps(targetDan);
    for (const h of this.hinges) {
      if (h.pageDan != null && h.pageDan !== targetDan) continue;
      h.reset(0);
      h.set(1, 0.03 + Math.max(0, 7 - h.order) * 0.036);
    }
    if (this.arrayRoot) {
      this.arrayRoot.visible = true;
      for (let i = 0; i < this.padGroups.length; i++) {
        const pg = this.padGroups[i]; pg.spring.reset(0); pg.started = false; pg.delay = 0.14 + i * 0.05;
      }
    }
    this._applyDanActors(targetDan, true);
    if (this.audio) this.audio.flap(0.58, true, 0);
  }

  // Multiplication Array Stage (using each page's themed platform discs!)
  showMultiplicationArray(a, b, { animate = true, manual = false } = {}) {
    this.clearArray();
    this.arrayFact = { a, b }; this.arrayVisible = true;
    const theme = DAN_THEMES[a] || DAN_THEMES[1];
    if (!this.storyModels.has(a)) this.storyModels.set(a, makeStoryModel(this.paper, a));
    const template = this.storyModels.get(a);
    const padMats = this.padMaterials.get(theme.padStyle) || this.padMaterials.get('lily');
    const pads = padPositionsFor(b), Y = 0.82;

    this._moveFrogToHost(true);
    pads.forEach(([px, pz, padScale], idx) => {
      const group = new THREE.Group(); group.position.set(px, Y, pz);
      const padMesh = new THREE.Mesh(new THREE.CircleGeometry(1.16 * padScale, 36), padMats.normal);
      padMesh.rotation.x = -Math.PI/2;
      padMats.normal.alphaTest = padMats.highlight.alphaTest = .48;
      padMesh.position.y = 0.032; padMesh.receiveShadow = true; padMesh.userData.padIndex = idx;
      group.add(padMesh); this.padMeshes.push(padMesh);

      const model = template.clone();
      model.position.set(0, .075, .54*padScale);
      model.scale.setScalar(padScale * (b === 9 ? .925 : 1));
      group.add(model);
      const tokens = model.children.filter(child => child.userData.countable);
      for (const part of model.children) part.userData.padIndex = idx;
      const spring = new FlapSpring({ size: 0.25, p: animate ? 0 : 1 });
      group.visible = !animate && !manual;
      this.arrayRoot.add(group);
      this.padGroups.push({
        group, padMesh, padMats, model, tokens, spring, delay: manual ? Infinity : idx * 0.06, started: !animate && !manual,
        bounce: new Spring({ value: 0, hz: 3.4, zeta: 0.42 }), baseY: Y, highlighted: false,
      });
    });
    if (this.isMobile) this.arrayBatches = batchPrints(this.arrayRoot, this.padGroups.map(pg => pg.group));
    if (animate && this.audio) this.audio.flap(0.4, true, 0);
  }

  clearArray() {
    for (const { mesh } of this.arrayBatches) mesh.dispose();
    this.arrayBatches = [];
    for (const mesh of this.padMeshes) mesh.geometry.dispose();
    while (this.arrayRoot.children.length > 0) this.arrayRoot.remove(this.arrayRoot.children[0]);
    this.padGroups = []; this.padMeshes = []; this.arrayVisible = false; this.arrayFact = null;
  }

  presentGroup(index) {
    this.padGroups[index].delay = 0;
    this.highlightPad(index);
    this.frogRig.waveTime = .36;
    if (this.arrayFact.a === 1) this.frogRig.joyJump = .94;
    if (this.arrayFact.a === 4 && this.windmillRig) this.windmillRig.speedBoost = 2;
    if (this.arrayFact.a === 6) this.balloons[index % 3].boost = 1.1;
  }

  highlightPad(index) {
    this.padGroups.forEach((pg, i) => {
      const active = i <= index; pg.highlighted = active;
      pg.padMesh.material = active ? pg.padMats.highlight : pg.padMats.normal;
      if (i === index) { pg.bounce.v = 11.0; this.spawnRipple(pg.group.position.x, pg.group.position.z, '#fff3b0'); }
    });
  }
  resetPadHighlights() { for (const pg of this.padGroups) { pg.highlighted = false; pg.padMesh.material = pg.padMats.normal; } }

  _moveFrogToHost(toHost) {
    if (!this.frogRig) return;
    const dest = toHost ? this.frogRig.hostPos : this.frogRig.homePos;
    if (this.frogRig.targetPos.distanceTo(dest) < 0.05) return;
    this.frogRig.hopStart.copy(this.frogRig.curPos); this.frogRig.targetPos.copy(dest); this.frogRig.hopT = 0;
  }

  setDanTheme(dan, { triggerMagic = true, turnPage = true } = {}) {
    this.activeDan = dan;
    this._ensurePageBuilt(dan);
    const effectiveCur = this.pageFlip.active ? (this.pageFlip.queuedDan ?? this.pageFlip.pendingDan ?? this.curPageDan) : this.curPageDan;
    if (turnPage && this.isOpen && dan !== effectiveCur) {
      this._turnToDanPage(dan);
      return;
    }
    this._applyDanActors(dan, triggerMagic);
  }

  _applyDanActors(dan, triggerMagic = true) {
    const theme = DAN_THEMES[dan] || DAN_THEMES[1];
    this.curMood = theme.mood;
    if (this.audio) this.audio.setNightMode(theme.mood === 'night');

    // Page 1: Sun & Pond Koi
    if (triggerMagic && dan === 1 && this.sunRig) { this.sunRig.spinBoost = 2.6; this.burstSparkles(-1.6, 5.2, -7.2, 16); }
    // Page 2: Ocean Koi + Rising Bubbles!
    const showKoi = dan === 1 || dan === 2;
    this.koiRigs.forEach((k, i) => {
      k.mesh.visible = showKoi && (dan === 2 ? true : i < 2);
      if (triggerMagic && dan === 2) { k.jumpT = 0; k.jumpCooldown = 0.6 + i * 0.65; }
    });
    for (const b of this.bubbles) b.mesh.visible = dan === 2;

    // Page 3: Sakura Dragonflies + Petals!
    this.dragonflies.forEach((df) => { df.active = dan === 3; df.root.visible = dan === 3; if (triggerMagic) df.t = 0; });
    for (const p of this.petals) { if (!p.burst) p.mesh.visible = dan === 3 || dan === 5; }

    // Page 4: Farm Windmill + Chorus Frogs!
    if (triggerMagic && dan === 4) {
      if (this.windmillRig) this.windmillRig.speedBoost = 4.0;
      this.miniFrogs.forEach((mf, i) => setTimeout(() => { mf.joyJump = 1.0; this.spawnRipple(mf.hinge.group.position.x, mf.hinge.group.position.z); }, i * 160));
    }

    // Pages 3, 4, 5, 6: Butterflies
    const showBf = dan === 3 || dan === 4 || dan === 5 || dan === 6;
    for (const bf of this.butterflies) bf.group.visible = showBf;

    // Page 5: Cake Sparkle Burst
    if (triggerMagic && dan === 5) this.burstSparkles(0.4, 4.8, -4.6, 20);
    // Page 6: Balloons Lift Boost & Soaring Paper Airplane!
    if (this.paperPlaneRig) {
      this.paperPlaneRig.active = dan === 6;
      this.paperPlaneRig.group.visible = dan === 6;
    }
    if (triggerMagic && dan === 6) for (const bl of this.balloons) bl.boost = 1.8;

    // Page 7: Mushroom House Doors + Hopping Rabbit!
    this.doorTarget = 0;
    this.rabbitRig.active = dan === 7; this.rabbitRig.root.visible = dan === 7;
    if (triggerMagic && dan === 7) this.rabbitRig.t = 0;

    // Page 8: Falling Snowflakes!
    for (const sf of this.snowflakes) sf.mesh.visible = dan === 8;
    if (triggerMagic && dan === 8) this.snowmanBounce = 1.0;

    // Page 9: Night Fireflies + Shooting Stars + Golden Fairy!
    for (const ff of this.fireflies) ff.mesh.visible = dan === 9;
    this.fairyRig.active = dan === 9; this.fairyRig.root.visible = dan === 9;
    if (triggerMagic && dan === 9) { this.fairyRig.t = 0; this.launchShootingStar(); this.burstSparkles(6.4, 2.2, 0.8, 22); }

    if (triggerMagic) this.setFrogMood('smile');
  }

  setFrogMood(mood = 'smile') {
    if (!this.frogRig) return;
    this.frogRig.mood = mood;
    const isHappy = mood === 'happy' || mood === 'cheer';
    this.frogRig.normalEyesGroup.visible = !isHappy; this.frogRig.happyEyesGroup.visible = isHappy;
    this.frogRig.smileMesh.visible = !isHappy; this.frogRig.openMouth.visible = isHappy;
    if (isHappy) this.frogRig.waveTime = 1.8;
  }

  finishStory(dan) {
    this.celebrate();
    // Frame the landmark that reacts to the child's answer.
    const views = {
      1: [-1.8, 5.8, -6.5, 21, 23],
      2: [8.35, 2.1, 1.35, 23, 19],
      3: [-7.6, 2.6, -2.7, 22, 23],
      4: [-8.2, 3.4, -3.1, 24, 23],
      5: [.4, 3.8, -4.3, 22, 23],
      6: [.2, 5.8, -5.4, 18, 27],
      7: [7.25, 2.3, -1.3, 22, 20],
      8: [8.2, 2.7, -2.15, 23, 21],
      9: [4.3, 3.4, -.1, 23, 21],
    };
    this.rewardView = views[dan];
    this.setCameraPreset('reward');
    const [x,y,z] = this.rewardView;
    this.burstSparkles(x,y,z,16);
    if (dan === 1) this.sunRig.spinBoost = 4.5;
    if (dan === 2) this.octopusRig.bounce = 3.0;
    if (dan === 3 || dan === 5) this.showerPetals(x);
    if (dan === 9) this.fairyRig.spinBoost = 2.3;
  }

  celebrate() {
    this.celebrateTimer = 2.0; this.rainTimer = 0;
    if (this.rainCloudRig) this.rainCloudRig.visible = false;
    this.setFrogMood('happy'); this.frogRig.joyJump = 1.0;
    this.burstSparkles(0, 2.4, 1.5, 32);
    this.spawnRipple(this.frogRig.curPos.x, this.frogRig.curPos.z, '#ffe47a');
    if (this.curPageDan === 7) {
      this.doorTarget = 1;
      this.rabbitRig.t = 0;
      this.burstSparkles(7.65, 2.4, -1, 12);
    }
    if (this.curPageDan === 9) this.launchShootingStar();
    if (this.curPageDan === 4 && this.windmillRig) this.windmillRig.speedBoost = 5.0;
    if (this.curPageDan === 6) for (const bl of this.balloons) bl.boost = 2.4;
    if (this.curPageDan === 8) this.snowmanBounce = 3.0;
    if (this.curPageDan === 4) for (const mf of this.miniFrogs) mf.joyJump = 0.85;
  }

  openBook() {
    if (this.isOpen) return;
    this.isOpen = true; clearTimeout(this._bookTimer);
    this.bookTargetAngle = 0; this.setCameraPreset('opening');
    if (this.audio) this.audio.flap(0.95, true, 0);

    this.openPhase = 'cover';
  }

  _raisePage() {
      this.dioramaRoot.visible = true;
      this._showPageProps(this.curPageDan);
      for (const h of this.hinges) {
        if (h.pageDan != null && h.pageDan !== this.curPageDan) continue;
        h.reset(0);
        h.set(1, 0.04 + Math.max(0, 7 - h.order) * 0.042);
      }
      this.arrayRoot.visible = true;
      this._applyDanActors(this.curPageDan, true);
      this.openPhase = 'rise';
      this.phaseTime = this.time;
      this.setFrogMood('smile');
  }

  closeBook() {
    if (!this.isOpen) return;
    this.isOpen = false; this.openPhase = 'closed'; clearTimeout(this._bookTimer);
    this.pageFlip.active = false; this.pageFlip.phase = 'idle'; this.pageFlip.queuedDan = null; this.pageFlipGroup.visible = false;
    this.clearArray(); this.arrayRoot.visible = true; this._moveFrogToHost(false);
    this.curMood = 'day'; this.rainTimer = 0;
    if (this.rainCloudRig) this.rainCloudRig.visible = false;
    this.doorTarget = 0;
    for (const df of this.dragonflies) { df.active = false; df.root.visible = false; }
    this.rabbitRig.active = false; this.rabbitRig.root.visible = false;
    this.fairyRig.active = false; this.fairyRig.root.visible = false;
    for (const list of [this.koiRigs.map((k) => k.mesh), this.petals.map((p) => p.mesh), this.bubbles.map((b) => b.mesh), this.snowflakes.map((s) => s.mesh), this.fireflies.map((f) => f.mesh), this.butterflies.map((b) => b.group)]) {
      for (const m of list) m.visible = false;
    }
    for (const r of this.ripples) { r.active = false; r.mesh.visible = false; }
    for (const ss of this.shootingStars) { ss.life = 0; ss.mesh.visible = false; }
    if (this.audio) { this.audio.setNightMode(false); this.audio.flap(0.85, false, 0); }

    for (const h of this.hinges) h.set(0, 0);
    this._bookTimer = setTimeout(() => {
      if (!this.isOpen) {
        this.dioramaRoot.visible = false;
        for (const h of this.hinges) h.reset(0);
        this.bookTargetAngle = -Math.PI;
        this.setCameraPreset('cover');
      }
    }, 360);
  }

  setCameraPreset(preset) { this.camPreset = preset; this._applyPresetCamera(preset, false); }

  _applyPresetCamera(preset, instant = false) {
    const aspect = this.camera.aspect || 1.33, isPortrait = aspect < 0.95;
    const tanHalfH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2) * aspect;
    const distForWidth = (worldW) => (worldW * 0.5) / Math.max(0.05, tanHalfH);

    const short = window.innerHeight < 510 && !isPortrait;
    const tablet = window.innerWidth>=600 && window.innerHeight>=520;
    const pageWidth = isPortrait ? (tablet ? 31.6 : 24.8) : 35;
    this.camYaw = 0;
    if (preset === 'cover') {
      this.camYaw = -9; this.camPitch = 58; this.camDist = Math.max(52, distForWidth(22)); this.camTarget.set(7.2, 1.1, 1.05);
    } else if (preset === 'opening') {
      this.camPitch = 38; this.camDist = Math.max(51, distForWidth(36)); this.camTarget.set(0, 2, 0);
    } else if (preset === 'greet') {
      this.camPitch = isPortrait ? 26 : 18; this.camDist = Math.max(17, distForWidth(8)); this.camTarget.set(-.3, 2.64, 3.0);
    } else if (preset === 'group') {
      this.camPitch = 28; this.camDist = Math.max(12, distForWidth(6.5)); this.camTarget.set(.7, 1.32, 2.35);
    } else if (preset === 'train') {
      this.camYaw = 9;
      this.camPitch = 16;
      this.camDist = distForWidth(isPortrait ? 11.1 : 13.2);
      this.camTarget.set(-.35, 2.24, 8.2);
    } else if (preset === 'reward') {
      const [x,y,z,pitch,distance] = this.rewardView;
      this.camPitch = pitch;
      this.camDist = Math.max(distance, distForWidth(isPortrait ? 10.6 : 15));
      this.camTarget.set(x,y,z);
    } else if (preset === 'pond') {
      this.camPitch = 36; this.camDist = Math.max(short ? 40 : 34, distForWidth(isPortrait ? (tablet ? 23.6 : 18) : 27)); this.camTarget.set(0, 1.25, isPortrait ? 5.4 : short ? 4.25 : 2.42);
    } else {
      this.camPitch = isPortrait ? 38 : 31; this.camDist = Math.max(short ? 52 : 44, distForWidth(pageWidth)); this.camTarget.set(0, 1.8, isPortrait ? 5.55 : short ? 4.3 : 2.2);
    }
    if (instant) { this.camCurYaw = this.camYaw; this.camCurPitch = this.camPitch; this.camCurDist = this.camDist; this.camCurTarget.copy(this.camTarget); this._updateCameraTransform(); }
  }

  _updateCameraTransform() {
    const breathe = this.isOpen ? Math.sin(this.time * 0.55) * 0.9 : 0;
    const yaw = THREE.MathUtils.degToRad(this.camCurYaw + this.peekYaw + breathe), pitch = THREE.MathUtils.degToRad(this.camCurPitch), d = this.camCurDist;
    this.camera.position.set(this.camCurTarget.x + Math.sin(yaw) * Math.cos(pitch) * d, this.camCurTarget.y + Math.sin(pitch) * d, this.camCurTarget.z + Math.cos(yaw) * Math.cos(pitch) * d);
    this.camera.lookAt(this.camCurTarget);
    if (this.post) this.post.focus.copy(this.camCurTarget);
  }

  _handleWorldTap(kind, data, hitPoint) {
    if (kind === 'frog') {
      if (data.isHero) {
        this.frogRig.joyJump = 1.0; this.setFrogMood('happy');
        this.burstSparkles(this.frogRig.curPos.x, 2.5, this.frogRig.curPos.z, 14);
        this.spawnRipple(this.frogRig.curPos.x, this.frogRig.curPos.z, '#ffe47a');
        setTimeout(() => { if (this.isOpen) this.setFrogMood('smile'); }, 1500);
      } else {
        const mf = this.miniFrogs[data.idx];
        if (mf) { mf.joyJump = 1.0; this.spawnRipple(mf.hinge.group.position.x, mf.hinge.group.position.z); }
      }
    } else if (kind === 'mushroom') {
      this.doorTarget = this.doorTarget > 0.5 ? 0 : 1;
      if (this.doorTarget > 0.5) { this.rabbitRig.active = true; this.rabbitRig.root.visible = true; this.rabbitRig.t = 0; this.burstSparkles(8.8, 3.0, -1.8, 16); }
    } else if (kind === 'sun') {
      if (this.sunRig) this.sunRig.spinBoost = 3.2; this.burstSparkles(-1.6, 5.5, -7.2, 18);
    } else if (kind === 'clam' || kind === 'chest') {
      this.burstSparkles(hitPoint ? hitPoint.x : 0, 2.5, hitPoint ? hitPoint.z : -3, 24);
    } else if (kind === 'octopus') {
      if (this.octopusRig) this.octopusRig.bounce = 1.2;
      this.burstSparkles(8.4, 2.4, 1.8, 16);
    } else if (kind === 'gazebo') {
      this.burstSparkles(9.4, 3.2, -2.6, 16);
    } else if (kind === 'tractor' || kind === 'sheep') {
      this.burstSparkles(hitPoint ? hitPoint.x : 0, 2.2, hitPoint ? hitPoint.z : 1, 14);
      for (const mf of this.miniFrogs) mf.joyJump = 0.9;
    } else if (kind === 'igloo' || kind === 'penguin') {
      this.snowmanBounce = 1.2;
      this.burstSparkles(hitPoint ? hitPoint.x : 0, 2.6, hitPoint ? hitPoint.z : 0, 20);
    } else if (kind === 'torii' || kind === 'tree') {
      this.showerPetals(0);
    } else if (kind === 'windmill') {
      if (this.windmillRig) this.windmillRig.speedBoost = 6.5; this.burstSparkles(-8.2, 4.2, -3.5, 14);
    } else if (kind === 'barn') {
      this.burstSparkles(8.6, 3.2, -3.2, 18);
      for (const mf of this.miniFrogs) mf.joyJump = 1.0;
    } else if (kind === 'cake') {
      this.burstSparkles(0.4, 5.2, -4.6, 26); this.showerPetals(0);
    } else if (kind === 'lollipop') {
      this.burstSparkles(hitPoint ? hitPoint.x : 0, 3.5, hitPoint ? hitPoint.z : -2, 16);
    } else if (kind === 'balloon') {
      const bl = this.balloons[data.idx]; if (bl) bl.boost = 2.8;
      this.burstSparkles(hitPoint ? hitPoint.x : 0, 4.5, -4.8, 16);
    } else if (kind === 'snowman') {
      this.snowmanBounce = 1.4; this.burstSparkles(8.2, 3.6, -3.0, 20);
    } else if (kind === 'moon' || kind === 'castle') {
      this.launchShootingStar(); setTimeout(() => this.launchShootingStar(), 320);
      this.burstSparkles(hitPoint ? hitPoint.x : 0, 4.5, -5.5, 20);
    } else if (kind === 'fairy') {
      if (this.fairyRig) this.fairyRig.spinBoost = 3.2;
      this.burstSparkles(this.fairyRig.root.position.x, this.fairyRig.root.position.y + 0.8, this.fairyRig.root.position.z, 24);
    } else if (kind === 'pond' && hitPoint) {
      this.spawnRipple(hitPoint.x, hitPoint.z, '#e8fbff');
      setTimeout(() => this.spawnRipple(hitPoint.x, hitPoint.z, '#fff7d6'), 180);
      if (this.curPageDan === 1 || this.curPageDan === 2) {
        const k = this.koiRigs[0];
        if (k) { k.mesh.visible = true; k.jumpT = 0; k.mesh.position.x = hitPoint.x; k.mesh.position.z = hitPoint.z; }
      } else {
        this.burstSparkles(hitPoint.x, 1.5, hitPoint.z, 10);
      }
    }
    if (this.onWorldInteract) this.onWorldInteract(kind, { ...data, open: this.doorTarget > 0.5, dan: this.curPageDan });
  }

  _initInput() {
    const el = this.renderer.domElement, ray = new THREE.Raycaster();
    let dragging = false, startX = 0, moved = 0;
    const toNDC = (ev) => { const r = el.getBoundingClientRect(); return { x: ((ev.clientX - r.left) / r.width) * 2 - 1, y: -((ev.clientY - r.top) / r.height) * 2 + 1 }; };

    el.addEventListener('pointerdown', (ev) => { const p = toNDC(ev); this.pointerNDC.set(p.x, p.y); dragging = true; startX = ev.clientX; moved = 0; });
    el.addEventListener('pointermove', (ev) => {
      const p = toNDC(ev); this.pointerNDC.set(p.x, p.y);
      if (dragging && this.isOpen) { const dx = ev.clientX - startX; moved = Math.max(moved, Math.abs(dx)); this.peekYaw = THREE.MathUtils.clamp(-dx * 0.065, -20, 20); }
    });
    const endDrag = (ev) => {
      if (!dragging) return; dragging = false; if (moved >= 14) return;
      const p = toNDC(ev); ray.setFromCamera(p, this.camera);
      if (!this.isOpen && this.coverHitMesh) { if (ray.intersectObject(this.coverHitMesh, false).length > 0 && this.onCoverClick) this.onCoverClick(); return; }
      if (!this.isOpen || this.openPhase !== 'ready' || this.pageFlip.active) return;
      if (this.railway.root.visible && ray.intersectObject(this.railway.train, true).length) {
        this.onWorldInteract?.('train');
        return;
      }
      if (this.padMeshes.length > 0) {
        const ph = ray.intersectObjects(this.padGroups.filter(pg => pg.group.visible)
          .flatMap(pg => [pg.padMesh, ...pg.model.children]), false);
        if (ph.length > 0 && this.onPadClick) { this.onPadClick(ph[0].object.userData.padIndex); return; }
      }
      const vis = this.interactiveTargets.filter((m) => { let c = m; while (c) { if (!c.visible) return false; c = c.parent; } return true; });
      const hits = ray.intersectObjects(vis, false);
      if (hits.length > 0) { const m = hits[0].object; this._handleWorldTap(m.userData.interactKind, m.userData.interactData, hits[0].point); return; }
      if (this.pondHitMesh) {
        const pondHits = ray.intersectObject(this.pondHitMesh, false);
        if (pondHits.length > 0) this._handleWorldTap('pond', {}, pondHits[0].point);
      }
    };
    el.addEventListener('pointerup', endDrag); el.addEventListener('pointercancel', () => { dragging = false; });
  }

  _step(dt) {
    this.time += dt; const t = this.time;

    this.coverSpring.target = this.bookTargetAngle; this.coverSpring.step(dt);
    this.coverPivot.rotation.z = this.coverSpring.x;
    if (this.isOpen) {
      if (this.openPhase === 'cover' && Math.abs(this.coverSpring.x)<.14) this._raisePage();
      if (this.openPhase === 'rise' && t-this.phaseTime>.92) {
        this.openPhase='hello';
        this.phaseTime=t;
        this.setCameraPreset('greet');
        this.frogRig.waveTime=1.85;
        this.onGreet?.();
      }
      if (this.openPhase === 'hello' && t-this.phaseTime>2.1 &&
          (!this.audio?.narration?.current || t-this.phaseTime>3.2)) {
        this.openPhase='ready';
        this.onReady?.();
      }
    }

    // Curved Page-Turn state machine
    if (this.pageFlip.active) {
      this.pageFlip.t += dt * (this.pageFlip.speed || 1);
      if (this.pageFlip.phase === 'fold') {
        if (this.pageFlip.t >= this.pageFlip.foldDur) {
          this.pageFlip.phase = 'turn'; this.pageFlip.t = 0;
          this._beginPageCurl(this.pageFlip.pendingDan, this.pageFlip.dir);
        }
      } else if (this.pageFlip.phase === 'turn') {
        const u = Math.min(1, this.pageFlip.t / this.pageFlip.turnDur);
        this._deformFlipPage(this.pageFlip.dir > 0 ? u : (1 - u), this.pageFlip.dir);
        if (u >= 1) this._finishPageTurn(this.pageFlip.pendingDan);
      }
    }

    // Pop-up hinges + squash-flatten
    this.sakuraShake = Math.max(0, this.sakuraShake - dt * 2.2);
    for (const h of this.hinges) {
      if (!h.group.visible) continue;
      const extra = this.sakuraHinges.includes(h) && this.sakuraShake > 0 ? Math.sin(t * 28) * 0.12 * this.sakuraShake : 0;
      h.sway = this.isOpen ? windSway(t, h.group.position.x, h.group.position.z, { amp: 0.75 * h.swayGain, hz: 0.48 }) + extra : 0;
      h.update(dt);
      if (h.squash) { const s = Math.max(0.001, Math.min(1.15, h.p)); h.pivot.scale.set(s, s, s); }
    }

    const arriving = this.camPreset === 'train';
    const stationOpen = this.isOpen && !this.pageFlip.active &&
      (arriving || this.camPreset === 'overview');
    this.railway.update(dt, stationOpen, this.curPageDan, arriving);

    // Camera glide
    const camEase = 1 - Math.exp(-4.0 * dt);
    this.camCurYaw += (this.camYaw - this.camCurYaw) * camEase;
    this.camCurPitch += (this.camPitch - this.camCurPitch) * camEase;
    this.camCurDist += (this.camDist - this.camCurDist) * camEase;
    this.camCurTarget.lerp(this.camTarget, camEase);
    this.peekYaw *= Math.exp(-2.8 * dt);
    this._updateCameraTransform();

    // Lighting / mood smooth lerp
    const targetM = MOOD_PRESETS[this.curMood] || MOOD_PRESETS.day, mEase = 1 - Math.exp(-2.8 * dt), mb = this.moodBlend;
    mb.key.lerp(targetM.key, mEase); mb.ki += (targetM.ki - mb.ki) * mEase;
    mb.fill.lerp(targetM.fill, mEase); mb.fi += (targetM.fi - mb.fi) * mEase;
    mb.sky.lerp(targetM.sky, mEase); mb.skyG.lerp(targetM.skyG, mEase); mb.si += (targetM.si - mb.si) * mEase;
    mb.leak.lerp(targetM.leak, mEase); mb.glow += (targetM.glow - mb.glow) * mEase; mb.lamp += (targetM.lamp - mb.lamp) * mEase;
    mb.bg.lerp(targetM.bg, mEase); mb.exposure += (targetM.exposure - mb.exposure) * mEase; mb.sat += (targetM.sat - mb.sat) * mEase;

    this.lights.key.color.copy(mb.key); this.lights.key.intensity = mb.ki;
    this.lights.fill.color.copy(mb.fill); this.lights.fill.intensity = mb.fi;
    this.lights.sky.color.copy(mb.sky); this.lights.sky.groundColor.copy(mb.skyG); this.lights.sky.intensity = mb.si;
    PAPER_LIGHT.leak.value.copy(mb.leak); this.scene.background.copy(mb.bg);
    for (const c of this.glowCards) { if (c.userData?.setGlow) c.userData.setGlow(mb.glow); }
    if (this.lanternMat) this.lanternMat.emissiveIntensity = mb.glow * 0.95;
    const lamp = this.lamps.get(this.curPageDan);
    if (lamp) {
      this.pageLamp.position.copy(lamp.position);
      this.pageLamp.color.setHex(lamp.color);
      this.pageLamp.distance = lamp.distance;
    }
    this.pageLamp.intensity = lamp ? mb.lamp * lamp.k + (this.doorTarget > .5 && this.curPageDan === 7 ? 2.4 : 0) : 0;
    if (this.post) { this.post.o.exposure = mb.exposure; this.post.o.saturation = mb.sat; this.post.apply(); }
    else this.renderer.toneMappingExposure = mb.exposure * 1.08;

    // World Landmark Animations
    for (const cl of this.clouds) cl.hinge.group.position.x = cl.baseX + Math.sin(t * 0.35 + cl.phase) * 0.55;
    if (this.sunRig) {
      this.sunRig.spinBoost = Math.max(0, this.sunRig.spinBoost - dt * 1.4);
      this.sunRig.wrap.rotation.z = Math.sin(t * 1.1) * .08 + Math.sin(t * 6) * this.sunRig.spinBoost * .09;
      this.sunRig.wrap.position.y = (.5 + .5 * Math.sin(t * 4)) * this.sunRig.spinBoost * .13;
    }
    if (this.windmillRig) {
      this.windmillRig.speedBoost = Math.max(0, this.windmillRig.speedBoost - dt * 1.5);
      this.windmillRig.sails.rotation.z -= dt * (1.35 + this.windmillRig.speedBoost * 1.4);
    }
    for (const bl of this.balloons) {
      bl.boost = Math.max(0, bl.boost - dt * 1.2);
      bl.wrap.position.y = Math.sin(t * 1.4 + bl.ph) * 0.55 + bl.boost * 1.1;
      bl.wrap.rotation.z = Math.sin(t * 0.9 + bl.ph) * 0.06;
    }
    if (this.snowmanHinge) {
      this.snowmanBounce = Math.max(0, this.snowmanBounce - dt * 1.8);
      this.snowmanHinge.pivot.position.y = Math.abs(Math.sin(this.snowmanBounce * Math.PI)) * 1.1;
    }
    if (this.octopusRig) {
      this.octopusRig.bounce = Math.max(0, this.octopusRig.bounce - dt * 1.8);
      this.octopusRig.wrap.position.y = Math.abs(Math.sin(this.octopusRig.bounce * Math.PI)) * 1.1;
    }
    if (this.paperPlaneRig && this.paperPlaneRig.active) {
      const pa = t * 0.95;
      const px = Math.cos(pa) * 7.8, pz = -1.2 + Math.sin(pa * 1.5) * 4.2, py = 4.2 + Math.sin(pa * 2) * 0.9;
      this.paperPlaneRig.group.position.set(px, py, pz);
      this.paperPlaneRig.group.rotation.y = Math.atan2(-Math.sin(pa) * 7.8, Math.cos(pa * 1.5) * 4.2 * 1.5);
      this.paperPlaneRig.group.rotation.z = Math.sin(pa) * 0.25;
    }
    for (const hs of this.hangingStars) {
      hs.mesh.rotation.y = t * 1.2 + hs.ph;
      const pulse = 0.85 + 0.25 * Math.sin(t * 3.8 + hs.ph); hs.mesh.scale.set(pulse, pulse, 0.35);
    }
    if (this.doorSpring && this.doorLeft && this.doorRight) {
      this.doorSpring.target = this.doorTarget; this.doorSpring.step(dt);
      const da = this.doorSpring.x * 1.48; this.doorLeft.rotation.y = -da; this.doorRight.rotation.y = da;
    }

    // Kero-chan & Chorus Frogs
    if (this.frogRig) {
      const f = this.frogRig; let jumpY = 0;
      if (f.hopT < 1) {
        f.hopT = Math.min(1, f.hopT + dt * 1.8); const u = f.hopT, e = u * u * (3 - 2 * u);
        f.curPos.lerpVectors(f.hopStart, f.targetPos, e);
        f.hinge.group.position.x = f.curPos.x; f.hinge.group.position.z = f.curPos.z; jumpY = Math.sin(u * Math.PI) * 1.9;
      } else if (f.joyJump > 0) {
        f.joyJump = Math.max(0, f.joyJump - dt * 1.7); jumpY = Math.sin(f.joyJump * Math.PI) * 2.1;
        f.bodyGroup.rotation.z = Math.sin(f.joyJump * Math.PI * 2) * 0.16;
      } else {
        jumpY = this.celebrateTimer > 0 ? Math.abs(Math.sin(t * 9.5)) * 0.72 : Math.sin(t * 2.5) * 0.06;
        f.bodyGroup.rotation.z *= Math.exp(-8 * dt);
      }
      f.bodyGroup.position.y = jumpY;
      const ty = f.targetPos.equals(f.hostPos) ? 0.30 : 0;
      const blinking = t%4.5 < .14;
      const happy = f.mood === 'happy';
      f.normalEyesGroup.visible = !happy && !blinking;
      f.happyEyesGroup.visible = !f.normalEyesGroup.visible;
      const talking = this.audio?.voiceOn && this.audio.speaking && Math.sin(t*19) > -.18;
      f.openMouth.visible = happy || talking;
      f.smileMesh.visible = !f.openMouth.visible;
      f.head.rotation.z = .043*Math.sin(t*1.7) + (happy ? .09 : 0);
      f.hinge.group.rotation.y += (ty - f.hinge.group.rotation.y) * Math.min(1, dt * 6);
      if (f.waveTime > 0) { f.waveTime = Math.max(0, f.waveTime - dt); f.rightArm.rotation.z = 1.95 + Math.sin(t * 14) * 0.39; f.leftArm.rotation.z = -0.35 - Math.sin(t * 11) * 0.22; }
      else { f.rightArm.rotation.z = Math.sin(t * 2.2) * 0.14; f.leftArm.rotation.z = -Math.sin(t * 2.2) * 0.14; }
      this._updateFrogPupils(f, t);
    }
    for (const mf of this.miniFrogs) {
      if (mf.joyJump > 0) { mf.joyJump = Math.max(0, mf.joyJump - dt * 1.9); mf.bodyGroup.position.y = Math.sin(mf.joyJump * Math.PI) * 1.45; }
      else mf.bodyGroup.position.y = Math.sin(t * 2.8 + mf.hinge.group.position.x) * 0.05;
      this._updateFrogPupils(mf, t + 1.1);
    }
    if (this.rainTimer > 0) {
      this.rainTimer -= dt;
      for (const rd of this.raindrops) { rd.y -= dt * 3.8; if (rd.y < 0.6) rd.y = 3.1; rd.mesh.position.set(rd.ox, rd.y, 0.3); }
      if (this.rainTimer <= 0) { this.rainCloudRig.visible = false; for (const rd of this.raindrops) rd.mesh.visible = false; }
    }

    // Multiplication Array Pads
    for (const pg of this.padGroups) {
      if (!pg.started) { pg.delay -= dt; if (pg.delay <= 0) { pg.started = true; pg.spring.set(1); this.spawnRipple(pg.group.position.x, pg.group.position.z); } }
      pg.spring.step(dt); pg.bounce.step(dt);
      pg.group.visible = pg.started;
      const a = this.arrayFact.a;
      pg.model.rotation.x = -Math.PI/2 + pg.spring.p * (Math.PI/2 - .52);
      const wave = Math.sin(t*2.4 + pg.group.position.x);
      pg.group.position.y = pg.baseY + Math.max(0, pg.bounce.x * .10);
      pg.model.position.y = .075 + (a === 6 ? .075*(1+wave) : 0);
      if (a === 2) {
        pg.tokens[0].position.y = .53 + .12*wave;
        pg.tokens[1].position.y = .53 - .12*wave;
      }
      for (let ti = 0; ti < pg.tokens.length; ti++) {
        const card = pg.tokens[ti];
        const flutter = Math.sin(t * 2.6 + ti + pg.group.position.x);
        card.rotation.z = flutter * (a === 8 ? .24 : .045);
        if (a === 9) card.position.z = .076 + .027*flutter;
      }
    }

    // Wildlife & Weather Pools
    for (const k of this.koiRigs) {
      if (!k.mesh.visible) continue;
      // Extra fish passing through a counted pair look like another answer.
      if (this.arrayVisible && this.curPageDan === 2) { k.mesh.position.y = -2; continue; }
      k.angle += dt * k.speed; k.jumpCooldown -= dt;
      if (k.jumpCooldown <= 0 && k.jumpT >= 1) { k.jumpT = 0; k.jumpCooldown = 2.4 + Math.random() * 2.4; this.spawnRipple(k.mesh.position.x, k.mesh.position.z, '#e4fbff'); }
      if (k.jumpT < 1) {
        k.jumpT = Math.min(1, k.jumpT + dt * 1.45);
        k.mesh.position.y = 0.85 + Math.sin(k.jumpT * Math.PI) * 1.65; k.mesh.rotation.x = -Math.PI / 2 + Math.cos(k.jumpT * Math.PI) * 0.75;
        if (k.jumpT >= 1) this.spawnRipple(k.mesh.position.x, k.mesh.position.z, '#ffffff');
      } else {
        const nx = -0.5 + Math.cos(k.angle) * k.radiusX, nz = 1.6 + Math.sin(k.angle * 1.2) * k.radiusZ;
        k.mesh.position.set(nx, 0.85, nz); k.mesh.rotation.x = -Math.PI / 2;
        k.mesh.rotation.z = -Math.atan2(Math.cos(k.angle * 1.2) * k.radiusZ * 1.2, -Math.sin(k.angle) * k.radiusX) + Math.sin(t * 11 + k.angle) * 0.14;
      }
    }
    for (const df of this.dragonflies) {
      df.root.visible = df.active && (!this.arrayVisible || this.camPreset === 'reward');
      if (!df.active) continue;
      df.t += dt; const a = df.t * 0.75 + df.phase;
      df.root.position.set(Math.sin(a) * 6.8 + Math.cos(a * 2) * 1.4, 2.6 + Math.sin(a * 2.1) * 1.15, -0.6 + Math.cos(a * 1.3) * 3.8);
      df.root.rotation.y = Math.atan2(Math.cos(a) * 6.8, -Math.sin(a * 1.3) * 3.8);
      for (const w of df.wings) w.pivot.rotation.z = w.dir * (0.25 + Math.sin(t * 48 + df.phase) * 0.48);
    }
    for (const bf of this.butterflies) {
      if (!bf.group.visible) continue;
      const a = t * 0.9 + bf.ph;
      bf.group.position.set(Math.cos(a) * bf.rad, 2.2 + Math.sin(a * 2.6) * 0.75, -0.5 + Math.sin(a * 1.4) * 3.5);
      if (this.arrayVisible) bf.group.position.z -= 5.6;
      bf.group.rotation.y = -a; const fl = Math.sin(t * 18 + bf.ph) * 0.75; bf.lw.rotation.y = fl; bf.rw.rotation.y = -fl;
    }
    if (this.rabbitRig.active) {
      const rb = this.rabbitRig;
      rb.t += dt;
      const p = Math.min(1,rb.t/1.35);
      const walk = this.doorTarget ? p : 0;
      rb.root.position.set(5.87 + 1.65*walk, .86 + Math.abs(Math.sin(walk * Math.PI * 3))*.55 + .035*Math.sin(t*3), -1.85+.92*walk);
      rb.root.rotation.y = -.22 + walk*.28;
      rb.root.rotation.z = .055*Math.sin(t*2);
      rb.root.visible = this.frogRig.hinge.p > .5;
    }
    if (this.fairyRig.active) {
      const fy = this.fairyRig; fy.t += dt; fy.spinBoost = Math.max(0, fy.spinBoost - dt * 1.2);
      const p = Math.min(1, fy.t / 1.8), sw = t * (1.2 + fy.spinBoost * 2.0);
      fy.root.position.set(4.5 + Math.cos(sw) * 2.6, 1.1 + p * 2.2 + Math.sin(t * 3.2) * 0.35, 0.9 + Math.sin(sw) * 1.8);
      fy.root.visible = !this.arrayVisible || this.camPreset === 'reward';
      fy.root.rotation.z = Math.sin(t * 2.4) * 0.12;
    }
    for (const b of this.bubbles) {
      if (!b.mesh.visible) continue;
      b.y += dt * b.sp; if (b.y > 6.6) { b.y = 0.9; b.x = (Math.random() - 0.5) * 20; }
      b.mesh.position.set(b.x + Math.sin(t * 2 + b.ph) * 0.4, b.y, b.z);
    }
    for (const sf of this.snowflakes) {
      if (!sf.mesh.visible) continue;
      sf.y -= dt * 1.1; if (sf.y < 0.85) { sf.y = 7.4; sf.x = (Math.random() - 0.5) * 22; }
      sf.mesh.position.set(sf.x + Math.sin(t * 1.4 + sf.ph) * 0.65, sf.y, sf.z); sf.mesh.rotation.y += dt * 2.2;
    }
    for (const r of this.ripples) {
      if (!r.active) continue;
      r.age += dt; const u = r.age / r.maxAge; if (u >= 1) { r.active = false; r.mesh.visible = false; continue; }
      r.mesh.scale.setScalar(0.35 + u * 3.4); r.mat.opacity = (1 - u) * 0.72;
    }
    for (const ss of this.shootingStars) {
      if (ss.life <= 0) continue; ss.life -= dt; if (ss.life <= 0) { ss.mesh.visible = false; continue; }
      ss.x += ss.vx * dt; ss.y += ss.vy * dt; ss.mesh.position.set(ss.x, ss.y, ss.z);
    }
    if (this.curPageDan === 9 && this.isOpen && Math.random() < dt * 0.25) this.launchShootingStar();
    for (const p of this.petals) {
      if (!p.mesh.visible) continue;
      p.y -= dt * 0.95; p.x += Math.sin(t * 1.9 + p.ph) * dt * 1.1;
      if (p.y < 0.9) { if (p.burst && this.curPageDan !== 3 && this.curPageDan !== 5) { p.mesh.visible = false; p.burst = false; continue; } p.y = 6.8; p.x = (Math.random() - 0.5) * 20; }
      p.mesh.position.set(p.x, p.y, p.z); p.mesh.rotation.set(t * 2.1 + p.ph, t * 1.3, p.ph);
    }
    for (const ff of this.fireflies) {
      ff.mesh.visible = this.curPageDan === 9 && (!this.arrayVisible || this.camPreset === 'reward');
      if (!ff.mesh.visible) continue;
      ff.mesh.position.set(ff.bx + Math.sin(t * 0.95 + ff.ph) * 0.9, ff.by + Math.sin(t * 1.8 + ff.ph * 2) * 0.5, ff.bz + Math.cos(t * 0.85 + ff.ph) * 0.8);
      ff.mesh.scale.setScalar(0.55 + 0.5 * Math.sin(t * 4.8 + ff.ph * 3));
    }
    if (this.celebrateTimer > 0) this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
    for (const sp of this.sparkles) {
      if (sp.life <= 0) continue; sp.life -= dt; if (sp.life <= 0) { sp.mesh.visible = false; continue; }
      sp.vy -= dt * 5.2; sp.mesh.position.x += sp.vx * dt; sp.mesh.position.y += sp.vy * dt; sp.mesh.position.z += sp.vz * dt;
      sp.mesh.rotation.y += dt * 7; sp.mesh.scale.setScalar(Math.min(1, sp.life * 1.4));
    }
  }

  _updateFrogPupils(frog, t) {
    const px = THREE.MathUtils.clamp(this.pointerNDC.x + Math.sin(t * 0.9) * 0.14, -1, 1);
    const py = THREE.MathUtils.clamp(this.pointerNDC.y + Math.cos(t * 0.7) * 0.1, -1, 1);
    for (const p of frog.pupils) { p.group.position.x = p.baseX + px * p.maxShift; p.group.position.y = p.baseY + py * p.maxShift * 0.85; }
  }

  _render() {
    if (this.isMobile) {
      // Shadows move very little between frames while the child counts.
      // Keep the full update cadence for the actual book and page motion.
      if (this.time >= this.nextShadowAt || this.pageFlip.active || this.openPhase !== 'ready') {
        this.renderer.shadowMap.needsUpdate = true;
        this.nextShadowAt = this.time + (this.pixelBudget < 1_000_000 ? .095 : .06);
      }
      this.scene.updateMatrixWorld();
      if (this.dioramaRoot.visible) {
        syncPrints(this.plantBatches);
        syncPrints(this.arrayBatches);
      }
    }
    if (this.post) { try { this.post.render(this.time); return; } catch { this.post = null; this.renderer.toneMapping = THREE.ACESFilmicToneMapping; } }
    this.renderer.render(this.scene, this.camera);
  }

  _startLoop() {
    this.needsFrame = true;
    let last = performance.now();
    this.renderer.setAnimationLoop((now) => {
      if (document.hidden) { last = now; return; }
      if (!this.needsFrame && !this.isOpen && !this.dioramaRoot.visible &&
          Math.abs(this.coverSpring.x - this.bookTargetAngle) < .001 &&
          Math.abs(this.camCurDist - this.camDist) < .01 && this.camPreset === 'cover') {
        last = now;
        return;
      }
      this.needsFrame = false;
      this._sampleFrame(now - last);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      this._step(dt); this._render();
    });
  }
}

function shadeHex(hex, k) { return P2.shade(hex, k); }
