import test from 'node:test';
import assert from 'node:assert/strict';
import { KUKU_TABLE } from '../js/kuku-data.js';
import { japaneseVoice, spokenLine } from '../js/speech.js';
import { KukuAudio } from '../js/audio.js';

test('prefer a selected Japanese voice and recover if the device no longer has it', () => {
  const voices = [
    {lang:'en-US',name:'Enhanced',voiceURI:'en'},
    {lang:'ja-JP',name:'Kyoko',voiceURI:'basic'},
    {lang:'ja-JP',name:'Kyoko (拡張)',voiceURI:'plus'},
  ];
  assert.equal(japaneseVoice(voices).voiceURI,'plus');
  assert.equal(japaneseVoice(voices,'basic').voiceURI,'basic');
  assert.equal(japaneseVoice(voices,'missing').voiceURI,'plus');
  assert.equal(japaneseVoice(voices.slice(0,1)),null);
});

test('question, answer and full reading stay distinct for all 81 facts', () => {
  for (const f of KUKU_TABLE) {
    const front = spokenLine(f.front);
    const back = spokenLine(f.back);
    const both = spokenLine(f.speechFull);
    assert.equal(front.words.replace('ハ','は'),f.front+'？');
    assert.equal(back.words,f.back+'。');
    assert.equal(both.words.replace('ハ','は'),f.speechFull+'。');
    assert(front.rate < back.rate);
  }
  assert.equal(spokenLine('しちは').words,'しちハ？');
  assert.equal(spokenLine('こんにちは！ ケロちゃんだよ！').words,'こんにちは！ケロちゃんだよ！');
});

test('switching questions cancels a queued reading and restores the mix on mute', async t => {
  let utterance;
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text=text; } };
  globalThis.window = { speechSynthesis:{
    getVoices:()=>[], cancel(){}, speak(u){ utterance=u; u.onstart(); },
  }};
  t.after(()=>{ delete globalThis.SpeechSynthesisUtterance; delete globalThis.window; });
  const voice = new KukuAudio();
  const levels=[];
  voice.ctx={currentTime:0};
  voice.bgmGain={gain:{setTargetAtTime(level){levels.push(level);}}};
  const first = voice.speak('くく');
  const second = voice.speak('しちは');
  await first;
  await new Promise(resolve=>setTimeout(resolve,80));
  assert.equal(utterance.text,'しちハ？');
  assert.equal(utterance.pitch,1);
  assert.equal(levels.at(-1),.1);
  voice.setVoice(false);
  await second;
  assert.equal(levels.at(-1),.34);
  assert.equal(voice.speaking,false);
});
