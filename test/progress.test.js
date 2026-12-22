import test from 'node:test';
import assert from 'node:assert/strict';
import { KUKU_TABLE, makeChoices, getFact } from '../js/kuku-data.js';
import { resetProgress, recordResult, markCorrected, getFactStat, getSummary,
  collectSticker, stickerCount, getProgress, getMastery, pickQuizFact } from '../js/storage.js';

test('81 unique facts and four distinct answer cards', () => {
  assert.equal(new Set(KUKU_TABLE.map(f=>f.id)).size,81);
  for (const f of KUKU_TABLE) {
    assert.equal(f.a*f.b,f.ans);
    assert(f.front && f.back);
    for (let i=0;i<100;i++) {
      const options=makeChoices(f);
      assert.equal(options.length,4);
      assert.equal(new Set(options).size,4);
      assert(options.every(n=>n>=1 && n<=81) && options.includes(f.ans));
    }
  }
});

test('one mistake, then a correction, never counts as two mistakes', () => {
  resetProgress();
  recordResult('7x8','wrong');
  markCorrected('7x8');
  const {attempts,wrong,corrected}=getFactStat('7x8');
  assert.deepEqual([attempts,wrong,corrected],[1,1,1]);
  assert.equal(pickQuizFact({scope:'weak'}).id,'7x8');
  assert.equal(getSummary().weak,1);
});

test('assistance and stickers do not grant mastery or add errors', () => {
  resetProgress();
  recordResult('7x4','assisted');
  collectSticker(getFact(7,4));
  collectSticker(getFact(7,4));
  assert.deepEqual(getProgress().stickers,['7x4']);
  assert.equal(getFactStat('7x4').wrong,0);
  assert.equal(getFactStat('7x4').assisted,1);
  assert.equal(getSummary().stars,0);
  assert.equal(getMastery('7x4'),'learning');
  for (let i=0;i<3;i++) recordResult('7x4','independent');
  assert.equal(getMastery('7x4'),'mastered');
  assert.equal(getSummary().stars,3);
  resetProgress();
  assert.equal(getProgress().stickers.length,0);
});

test('defer recently corrected facts while other cards are available',()=>{
  for(let i=0;i<200;i++){
    const f=pickQuizFact({dan:7,skip:['7x8'],lastId:'7x7'});
    assert.equal(f.a,7);
    assert(![7,8].includes(f.b));
  }
});

test('each story gives one sticker per fact, independently of quiz progress', () => {
  resetProgress();
  for (const fact of KUKU_TABLE) {
    collectSticker(fact);
    collectSticker(fact);
    assert.equal(getMastery(fact.id),'unseen');
  }
  assert.equal(getProgress().stickers.length,81);
  for (let d=1; d<=9; d++) assert.equal(stickerCount(d),9);
  assert.equal(getSummary().stars,0);
});

test('migrate the first edition and persist the new collection across reloads', async () => {
  const facts = { '7x4': { attempts:1, wrong:1, corrected:1, streak:0 } };
  let stored = JSON.stringify({ baskets:[4,8], stars:3, facts });
  const original = Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{ configurable:true, value:{
    getItem: () => stored,
    setItem: (_, value) => { stored=value; },
  }});
  try {
    const old = await import('../js/storage.js?legacy');
    assert.equal(old.collectSticker(getFact(7,8)),2);
    assert.equal(old.collectSticker(getFact(4,8)),1);
    const fresh = await import('../js/storage.js?reload');
    const progress = fresh.getProgress();
    assert.deepEqual(progress.stickers,['7x4','7x8','4x8']);
    assert.deepEqual(progress.facts,facts);
    assert.equal(progress.stars,3);
    assert.equal('baskets' in progress,false);
  } finally {
    if (original) Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  }
});
