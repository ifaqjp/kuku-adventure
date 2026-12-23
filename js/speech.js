// The spaces on the page help beginning readers. They are not speech pauses.
import { KUKU_TABLE } from './kuku-data.js';

const readings = KUKU_TABLE.map(f => f.speechFull);
const prompts = new Set(KUKU_TABLE.map(f => f.front));
const answers = new Set(KUKU_TABLE.map(f => f.back));

export function japaneseVoice(voices, preferred) {
  const ja = voices.filter(v => /^ja(?:[-_]|$)/i.test(v.lang));
  return ja.find(v => preferred && v.voiceURI === preferred)
    || ja.find(v => /premium|プレミアム/i.test(v.name + v.voiceURI))
    || ja.find(v => /enhanced|拡張|高品質|siri/i.test(v.name + v.voiceURI))
    || ja.find(v => v.default)
    || ja.find(v => /kyoko|kyōko|きょうこ/i.test(v.name))
    || ja[0] || null;
}

export function spokenLine(text) {
  const prompt = prompts.has(text);
  const answer = answers.has(text);
  const full = readings.some(line => text.endsWith(line));
  // The last sound of しちは (7×8) is 'ha', not the topic particle 'wa'.
  let words = text.replace(/\s+/g, '').replace(/(しち|し|ご|く)は(?=、|$)/g, '$1ハ');
  if (prompt) words += '？';
  if (answer || full) words += '。';
  return { words, rate: prompt ? .91 : answer ? .98 : full ? .94 : 1 };
}
