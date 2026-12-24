import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { KUKU_TABLE, DAN_THEMES, FROG_TAP_LINES, PRAISE_LINES } from '../js/kuku-data.js';
import { KukuAudio } from '../js/audio.js';
import { Narration } from '../js/narration.js';
import { cues } from '../js/voice-cues.js';

test('all nine chapters have separate question, answer and combined recordings', () => {
  for (const name of new Set(Object.values(cues).map(c => c[0]))) {
    assert(statSync(new URL('../voice/' + name + '.mp3', import.meta.url)).size > 0);
  }
  for (const line of ['こんにちは！ ケロちゃんだよ！', ...FROG_TAP_LINES, ...PRAISE_LINES]) {
    assert.equal(cues[line][0], 'hello');
  }
  for (const t of Object.values(DAN_THEMES)) {
    const chapter = 'dan' + t.dan;
    assert.equal(cues[t.speech][0], chapter);
    assert.equal(cues[t.dan + 'のだん。' + t.intro][0], chapter);
    assert.equal(cues[t.group + 'を タップして かぞえよう！'][0], chapter);
    let previous = 0;
    for (const f of KUKU_TABLE.filter(f => f.a === t.dan)) {
      const [file, start, questionEnd] = cues[f.front];
      const [answerFile, answerStart, end] = cues[f.id + '-answer'];
      assert.equal(file, chapter);
      assert.equal(answerFile, chapter);
      assert(previous < start && start < questionEnd && questionEnd < answerStart && answerStart < end);
      assert.deepEqual(cues[f.speechFull], [chapter, start, end]);
      previous = end;
    }
  }
});

test('a late download cannot restart speech, and a missing clip uses the device', async t => {
  const oldFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = oldFetch; });
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  globalThis.fetch = async url => {
    if (url.pathname.endsWith('dan7.mp3')) await pending;
    if (url.pathname.endsWith('dan8.mp3')) return {ok:false};
    return {ok:true, arrayBuffer:async () => new ArrayBuffer(0)};
  };
  let plays = 0;
  const ctx = {
    state:'running', decodeAudioData:async () => ({duration:40}),
    createBufferSource:() => ({
      connect(){}, disconnect(){}, stop(){},
      start(){ plays++; queueMicrotask(() => this.onended?.()); },
    }),
  };
  const audio = new KukuAudio();
  audio.narration = new Narration(ctx, cues);
  const device = [];
  audio._deviceSpeech = text => device.push(text);
  const late = audio.speak('しちは');
  await audio.speak('なおせたね！ ごご、にじゅうご', 'なおせたね！', 'ごご、にじゅうご');
  release();
  await late;
  await audio.narration.load('dan7');
  assert.equal(plays, 2);
  assert.deepEqual(device, []);
  await audio.speak('はっぱ');
  assert.deepEqual(device, ['はっぱ']);
  await audio.speak('しちは');
  assert.equal(plays, 3);
  audio.setVoice(false);
  await audio.speak('しちは');
  assert.equal(plays, 3);
  for (let i = 1; i <= 9; i++) await audio.narration.load('dan' + i);
  assert.equal(audio.narration.tracks.size, 3);
});
