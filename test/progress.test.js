import test from 'node:test';
import assert from 'node:assert/strict';
import { KUKU_TABLE, makeChoices } from '../js/kuku-data.js';
import { resetProgress, recordResult, markCorrected, getFactStat, getSummary,
  collectBasket, getProgress, getMastery, pickQuizFact } from '../js/storage.js';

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
  collectBasket(4);
  collectBasket(4);
  assert.deepEqual(getProgress().baskets,[4]);
  assert.equal(getFactStat('7x4').wrong,0);
  assert.equal(getFactStat('7x4').assisted,1);
  assert.equal(getSummary().stars,0);
  assert.equal(getMastery('7x4'),'learning');
  for (let i=0;i<3;i++) recordResult('7x4','independent');
  assert.equal(getMastery('7x4'),'mastered');
  assert.equal(getSummary().stars,3);
  resetProgress();
  assert.equal(getProgress().baskets.length,0);
});

test('defer recently corrected facts while other cards are available',()=>{
  for(let i=0;i<200;i++){
    const f=pickQuizFact({dan:7,skip:['7x8'],lastId:'7x7'});
    assert.equal(f.a,7);
    assert(![7,8].includes(f.b));
  }
});
