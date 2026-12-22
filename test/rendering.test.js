import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from '../vendor/three.module.min.js';
import { KukuPopupBookScene } from '../js/book-scene.js';

test('only sustained slow frames in the open mobile book lower resolution', () => {
  let resizes = 0;
  const scene = Object.assign(Object.create(KukuPopupBookScene.prototype), {
    isOpen:false, isMobile:true, slowFrames:0, pixelBudget:1_000_000,
    _sizeCanvas() { resizes++; },
  });
  const frames = (n, ms) => { for (let i=0; i<n; i++) scene._sampleFrame(ms); };
  frames(40, 48);
  scene.isOpen = true;
  scene.isMobile = false;
  frames(40, 48);
  scene.isMobile = true;
  for (let i=0; i<10; i++) {
    frames(3, 45);
    frames(10, 17);
  }
  assert.equal(resizes,0);
  frames(30, 40);
  assert.equal(scene.pixelBudget,640_000);
  frames(90, 17);
  frames(90, 40);
  assert.equal(resizes,1);
});

test('revisiting a page reuses its props without hiding the guide', () => {
  const scene = Object.create(KukuPopupBookScene.prototype);
  scene.dioramaRoot = new Group();
  scene.hinges = [];
  const guide = scene._addPopup(new Group());
  scene.curPageDan = 7;
  const tree = scene._addPopup(new Group(), {pageDan:7});
  const moon = scene._addPopup(new Group(), {pageDan:9});
  for (const dan of [7,9,7,7]) {
    scene._showPageProps(dan);
    assert.equal(scene.dioramaRoot.children.length,2);
    assert.equal(guide.group.parent,scene.dioramaRoot);
    assert.equal(tree.group.parent,dan===7 ? scene.dioramaRoot : null);
    assert.equal(moon.group.parent,dan===9 ? scene.dioramaRoot : null);
  }
});
