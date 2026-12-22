// Mastery tracking & spaced-repetition fact picker persisted in localStorage.
import { KUKU_TABLE } from './kuku-data.js';

const KEY = 'kero_kuku_popup_v1';

function defaultState() {
  return {
    stickers: [],
    stars: 0,
    streak: 0,
    bestStreak: 0,
    facts: {}, // id -> { attempts, correct, wrong, streak, lastSeen }
  };
}

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    // The first edition stored multipliers only for the mushroom story.
    const { baskets = [], ...progress } = parsed;
    const stickers = new Set(progress.stickers || []);
    for (const b of baskets) stickers.add('7x' + b);
    return { ...defaultState(), ...progress, facts: progress.facts || {}, stickers: [...stickers] };
  } catch {
    return defaultState();
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Safari private mode fallback
  }
}

export function getProgress() {
  return state;
}

export function getFactStat(id) {
  return state.facts[id] || { attempts: 0, correct: 0, wrong: 0, streak: 0, lastSeen: 0 };
}

/** Mastery level: 'unseen' | 'weak' | 'learning' | 'mastered' */
export function getMastery(id) {
  const s = state.facts[id];
  if (!s || s.attempts === 0) return 'unseen';
  if (s.streak >= 3) return 'mastered';
  if (s.wrong > 0 && s.streak < 2) return 'weak';
  return 'learning';
}

export function collectSticker(fact) {
  if (!state.stickers.includes(fact.id)) {
    state.stickers.push(fact.id);
    save();
  }
  return stickerCount(fact.a);
}

export function stickerCount(dan) {
  return state.stickers.filter(id => id.startsWith(dan + 'x')).length;
}

export function recordResult(id, outcome) {
  const isCorrect = outcome === 'independent';
  const missed = outcome === 'wrong';
  const prev = getFactStat(id);
  const next = {
    attempts: prev.attempts + 1,
    correct: prev.correct + (isCorrect ? 1 : 0),
    wrong: prev.wrong + (missed ? 1 : 0),
    assisted: (prev.assisted || 0) + (outcome === 'assisted' ? 1 : 0),
    corrected: prev.corrected || 0,
    streak: isCorrect ? prev.streak + 1 : 0,
    lastSeen: Date.now(),
  };
  state.facts[id] = next;
  if (isCorrect) {
    state.stars += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
  } else {
    state.streak = 0;
  }
  save();
  return { stat: next, mastery: getMastery(id), stars: state.stars, streak: state.streak };
}

export function markCorrected(id) {
  const fact = state.facts[id];
  if (!fact) return;
  fact.corrected = (fact.corrected || 0) + 1;
  save();
}

export function getSummary() {
  let mastered = 0, learning = 0, weak = 0, unseen = 0;
  for (const f of KUKU_TABLE) {
    const m = getMastery(f.id);
    if (m === 'mastered') mastered++;
    else if (m === 'weak') weak++;
    else if (m === 'learning') learning++;
    else unseen++;
  }
  return { mastered, learning, weak, unseen, total: 81, stars: state.stars, streak: state.streak, bestStreak: state.bestStreak };
}

/**
 * Pick next quiz fact using gentle spaced-repetition weights.
 * scope: 'dan' (single dan), 'hard' (6-9), 'weak' (weakest facts across 1-9), or 'all'
 */
export function pickQuizFact({ scope = 'dan', dan = 7, lastId = null, skip = [] } = {}) {
  let pool = KUKU_TABLE;
  if (scope === 'dan') pool = KUKU_TABLE.filter((f) => f.a === dan);
  else if (scope === 'hard') pool = KUKU_TABLE.filter((f) => f.a >= 6);
  else if (scope === 'weak') {
    const weakOnly = KUKU_TABLE.filter((f) => getMastery(f.id) === 'weak');
    pool = weakOnly.length > 0 ? weakOnly : KUKU_TABLE.filter((f) => getMastery(f.id) !== 'mastered');
    if (pool.length === 0) pool = KUKU_TABLE.filter((f) => f.a >= 6);
  }

  const fresh = pool.filter(f => !skip.includes(f.id) && f.id!==lastId);
  if (fresh.length) pool = fresh;
  const now = Date.now();
  const weights = pool.map((f) => {
    if (f.id === lastId && pool.length > 1) return 0.05;
    const m = getMastery(f.id);
    const s = getFactStat(f.id);
    let w = m === 'weak' ? 6.5 : m === 'unseen' ? 3.4 : m === 'learning' ? 2.4 : 0.7;
    if (f.a >= 6 && f.b >= 6 && m !== 'mastered') w *= 1.35; // gently boost classic hard facts
    const ageMin = (now - (s.lastSeen || 0)) / 60000;
    if (ageMin > 2) w *= 1.25;
    return w;
  });

  const sum = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * sum;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export function resetProgress() {
  state = defaultState();
  save();
}
