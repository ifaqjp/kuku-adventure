// Main interactive controller for《ケロちゃんの くくの いけ》(iPad Safari 3D Papercraft Pop-Up Book)
import { DAN_THEMES, getFact, makeChoices, PRAISE_LINES, ENCOURAGE_LINES, FROG_TAP_LINES } from './kuku-data.js';
import { getProgress, collectSticker, stickerCount, markCorrected, getMastery, recordResult, getSummary, pickQuizFact, resetProgress } from './storage.js';
import { KukuAudio } from './audio.js';
import { KukuPopupBookScene } from './book-scene.js';

const $ = (id) => document.getElementById(id);

const audio = new KukuAudio();
const scene = new KukuPopupBookScene($('stage'), {
  audio,
  onCoverClick: () => openExperience(),
  onPadClick: (padIdx) => handlePadTap(padIdx),
  onWorldInteract: (kind, data) => handleWorldInteract(kind, data),
});

// App state
const state = {
  open: false,
  mode: 'explore', // 'explore' | 'rhythm' | 'quiz'
  dan: 7,
  b: null,
  // Rhythm mode
  rhythmPlaying: false,
  rhythmHideAns: true,
  rhythmStep: 1,
  rhythmToken: 0,
  // Quiz mode
  quizScope: 'dan', // 'dan' | 'hard' | 'weak'
  quizFact: null,
  quizLocked: false,
  quizHintShown: false,
  missed: false,
  waiting: false,
  quizRound: 0,
  reviews: [],
  // Skip-count animation guard
  countingToken: 0,
};

// ---------------------------------------------------------------------------
// Initialization & Event Wiring
// ---------------------------------------------------------------------------
function menu(id, toggle, visible) {
  $(id).classList.toggle('hidden', !visible);
  $(toggle).setAttribute('aria-expanded', String(visible));
}
function hideMenus() {
  menu('danStrip','btnDan',false);
  menu('options','settings',false);
}
function cancelActivity() {
  state.countingToken++;
  state.waiting = false;
  $('reveal').classList.add('hidden');
  $('eqActions').classList.remove('hidden');
  $('countToast').classList.add('hidden');
  audio.stopSpeech();
}
function init() {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopRhythm();
      audio.ctx?.suspend().catch(()=>{});
    } else if (audio.unlocked) {
      audio.ctx?.resume().catch(()=>{});
    }
  });
  $('btnOpenBook').textContent = 'えほんを ひらく';
  $('btnOpenBook').disabled = false;
  for (const [id, toggle] of [['danStrip','btnDan'],['options','settings']]) {
    $(toggle).onclick = () => {
      const show = $(id).classList.contains('hidden');
      hideMenus();
      menu(id,toggle,show);
    };
  }
  document.addEventListener('pointerdown',e=>{
    if (!e.target.closest('#btnDan, #settings, #options, #danStrip')) hideMenus();
  });
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape') { hideMenus(); closeMapModal(); }
  });
  $('reveal').onclick = revealStory;
  scene.onGreet = () => {
    $('topChrome').classList.remove('hidden');
    $('topBar').classList.add('hidden');
    showSpeech('こんにちは！ ケロちゃんだよ！');
    audio.speak('こんにちは！ ケロちゃんだよ！');
    audio.preload('dan' + scene.curPageDan);
  };
  scene.onReady = () => {
    $('topBar').classList.remove('hidden');
    $('bottomHud').classList.remove('hidden');
    setMode('explore');
  };
  renderDanStrip();
  updateStarCounter();

  $('btnOpenBook').addEventListener('click', () => openExperience());
  $('btnCloseBook').addEventListener('click', () => closeExperience());

  document.querySelectorAll('.mode-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.unlock();
      audio.flap(0.25, true);
      setMode(btn.dataset.mode);
    });
  });

  const voiceList = $('voiceList');
  audio.onVoicesChanged = () => {
    voiceList.replaceChildren(new Option('えほんのこえ（AI）', 'book'), new Option('端末のこえ', 'device'));
    for (const v of audio.voices) voiceList.add(new Option(v.name, v.voiceURI));
    voiceList.value = audio.useBookVoice ? 'book'
      : audio._jaVoice?.voiceURI === audio.preferredVoice ? audio.preferredVoice : 'device';
    $('voiceChoice').hidden = false;
  };
  audio.onVoicesChanged();
  voiceList.onchange = () => {
    audio.unlock();
    audio.selectVoice(voiceList.value);
    audio.speak('こんにちは！ ケロちゃんだよ！');
  };

  $('btnVoice').addEventListener('click', () => {
    audio.unlock();
    const next = !audio.voiceOn;
    audio.setVoice(next);
    $('btnVoice').classList.toggle('active', next);
    $('btnVoice').textContent = next ? '🔊' : '🔇';
  });

  $('btnBgm').addEventListener('click', () => {
    audio.unlock();
    const next = !audio.bgmOn;
    audio.setBgm(next);
    $('btnBgm').classList.toggle('active', next);
    $('btnBgm').textContent = next ? '🎵' : '🔕';
  });

  $('btnRepeat').addEventListener('click', () => {
    audio.unlock();
    if (state.mode === 'explore' && state.b) {
      const f = getFact(state.dan, state.b);
      audio.speak(f.speechFull);
    } else if (state.mode === 'quiz' && state.quizFact) {
      audio.speak(state.quizFact.front);
    } else if (state.mode === 'rhythm') {
      const f = getFact(state.dan, state.rhythmStep);
      audio.speak(f.speechFull);
    }
  });

  $('btnCount').addEventListener('click', () => {
    audio.unlock();
    if (state.mode === 'quiz' && state.quizFact) {
      showQuizHint();
      return;
    }
    const f = state.mode === 'explore' ? (state.b ? getFact(state.dan, state.b) : null) : getFact(state.dan, state.rhythmStep);
    if (f) runSkipCount(f);
  });

  // Mastery Map modal
  $('btnMap').addEventListener('click', () => {
    audio.unlock();
    audio.flap(0.3, true);
    openMapModal();
  });
  $('btnCloseMap').addEventListener('click', () => closeMapModal());
  $('mapModal').addEventListener('click', (e) => {
    if (e.target === $('mapModal')) closeMapModal();
  });
  $('btnWeakPractice').addEventListener('click', () => {
    closeMapModal();
    state.quizScope = 'weak';
    setMode('quiz');
  });
  $('btnResetProgress').addEventListener('click', () => {
    if (confirm('これまでの きろくを ぜんぶ リセット しますか？')) {
      resetProgress();
      updateStarCounter();
      renderMapGrid();
      state.reviews = [];
      setMode('explore');
    }
  });
}

// ---------------------------------------------------------------------------
// Open / Close Book Experience
// ---------------------------------------------------------------------------
function openExperience() {
  if (state.open) return;
  audio.unlock();
  state.open = true;

  state.dan=scene.curPageDan;
  $('coverOverlay').classList.add('hidden');
  scene.openBook();
}

function closeExperience() {
  if (!state.open) return;
  stopRhythm();
  state.countingToken++;
  audio.stopSpeech();
  state.open = false;
  hideMenus();
  cancelActivity();

  $('topChrome').classList.add('hidden');
  $('bottomHud').classList.add('hidden');
  $('speechBubble').classList.add('hidden');
  $('countToast').classList.add('hidden');
  scene.closeBook();

  setTimeout(() => {
    if (!state.open) $('coverOverlay').classList.remove('hidden');
  }, 950);
}

// ---------------------------------------------------------------------------
// Dan Theme Selection (1〜9のだん)
// ---------------------------------------------------------------------------
function applyThemeCss(dan) {
  const theme = DAN_THEMES[dan] || DAN_THEMES[1];
  document.documentElement.style.setProperty('--accent', theme.color);
  document.documentElement.style.setProperty('--accent-soft', theme.softBg);
}

function renderDanStrip() {
  const strip = $('danStrip');
  hideMenus();
  $('btnDan').textContent = (state.mode==='quiz' && state.quizScope!=='dan'
    ? state.quizScope==='weak'?'にがて':'6〜9' : state.dan+'のだん')+' ▾';
  strip.innerHTML = '';

  // In Quiz mode, also offer '6〜9のだん' & 'にがて とっくん' quick scope pills!
  if (state.mode === 'quiz') {
    const special = [
      { id: 'hard', label: '🌟 6〜9のだん', color: '#8a58b8' },
      { id: 'weak', label: '🔥 にがて', color: '#cf4c38' },
    ];
    for (const sp of special) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dan-chip' + (state.quizScope === sp.id ? ' active' : '');
      btn.style.setProperty('--chip-color', sp.color);
      btn.textContent = sp.label;
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.flap(0.22, true);
        state.quizScope = sp.id;
        renderDanStrip();
        nextQuizQuestion();
      });
      strip.appendChild(btn);
    }
  }


  for (let d = 1; d <= 9; d++) {
    const t = DAN_THEMES[d];
    const isActive = state.mode === 'quiz' ? (state.quizScope === 'dan' && state.dan === d) : state.dan === d;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dan-chip' + (isActive ? ' active' : '');
    btn.style.setProperty('--chip-color', t.color);
    btn.innerHTML = `<span>${d}のだん</span><span class="chip-sub">${t.sticker} ${stickerCount(d)} / 9</span>`;
    btn.addEventListener('click', () => {
      audio.unlock();
      audio.flap(0.22, true);
      if (state.mode === 'quiz') state.quizScope = 'dan';
      selectDan(d, { announce: true });
    });
    strip.appendChild(btn);

  }
}

function selectDan(dan, { announce = true } = {}) {
  stopRhythm();
  cancelActivity();
  state.dan = dan;
  audio.preload('dan' + dan);
  state.b = null;
  applyThemeCss(dan);
  renderDanStrip();

  const theme = DAN_THEMES[dan];
  scene.setDanTheme(dan, { triggerMagic: true, turnPage: true });

  if (state.mode === 'explore') {
    scene.clearArray();
    scene.setFrogMood('smile');
    scene._moveFrogToHost(false);
    scene.setCameraPreset('overview');
    renderExploreTray();
    updateEquationCard({ a: dan, b: null, ans: null, front: `${dan}のだん・カードを えらんでね`, back: '' });
    showSpeech(theme.intro);
    if (announce) audio.speak(`${dan}のだん。${theme.intro}`);
  } else if (state.mode === 'rhythm') {
    state.rhythmStep = 1;
    renderRhythmTray();
    showRhythmCard(1, !state.rhythmHideAns);
    showSpeech(`【${theme.title}】${dan}のだん リズムで おぼえよう！`);
    if (announce) audio.speak(`${dan}のだん、リズムで おぼえよう！`);
  } else if (state.mode === 'quiz') {
    nextQuizQuestion();
  }
}

// ---------------------------------------------------------------------------
// Playful Full-World Touch Reactions across all 9 distinct storybook pages!
// ---------------------------------------------------------------------------
function handleWorldInteract(kind, data = {}) {
  audio.unlock();
  if (kind === 'train') {
    if (scene.camPreset === 'train' && state.b) {
      audio.speak(getFact(state.dan, state.b).speechFull);
    } else {
      audio.chimeMagic();
    }
  } else if (kind === 'frog') {
    audio.chimeRibbit();
    const line = FROG_TAP_LINES[Math.floor(Math.random() * FROG_TAP_LINES.length)];
    showSpeech(line);
    if (data.isHero) audio.speak(line);
  } else if (kind === 'mushroom') {
    audio.flap(0.5, true, 0.4);
    audio.chimeMagic();
    showSpeech(data.open ? 'きのこの おうちが ひらいたよ！ うさぎさん こんにちは！' : 'きのこの ドアが ぱたんと しまったよ！');
  } else if (kind === 'sun') {
    audio.chimeMagic();
    showSpeech('おひさま ぴかぴか！ げんき いっぱい！');
  } else if (kind === 'clam') {
    audio.chimeMagic();
    showSpeech('おおきな かいがらから キラキラ しんじゅの まほう！');
  } else if (kind === 'chest') {
    audio.chimeSuccess();
    showSpeech('たからばこ はっけん！ キンピカ コインが ザクザク！');
  } else if (kind === 'octopus') {
    audio.chimeSplash();
    showSpeech('たこさんが ぴょーん！ うみは たのしいね！');
  } else if (kind === 'gazebo') {
    audio.chimeMagic();
    showSpeech('いけの あずまやで ちょっと ひとやすみ♪');
  } else if (kind === 'tractor' || kind === 'sheep') {
    audio.chimeRibbit();
    showSpeech(kind === 'tractor' ? 'ぶるるん！ あかい トラクターが げんきに はしるよ！' : 'めぇ〜♪ ふわふわ ひつじさんだよ！');
  } else if (kind === 'igloo' || kind === 'penguin') {
    audio.chimeMagic();
    showSpeech(kind === 'igloo' ? 'あったかい かまくらの おうちだよ！' : 'ペンギンさんが ぺたぺた よろこんでるよ！');
  } else if (kind === 'torii' || kind === 'tree') {
    audio.flap(0.45, true, -0.4);
    showSpeech('さくらの はなびらが ひらひら まいあがったよ！');
  } else if (kind === 'windmill') {
    audio.flap(0.55, true, -0.35);
    audio.chimeBeat(true);
    showSpeech('ふうしゃが くるくる げんきに まわるよ！');
  } else if (kind === 'barn') {
    audio.chimeRibbit();
    showSpeech('まきばの みんなが ぴょんぴょん コーラス！');
  } else if (kind === 'cake') {
    audio.chimeSuccess();
    showSpeech('いちごケーキの おしろ！ おいしそうだね！');
  } else if (kind === 'lollipop') {
    audio.chimeBeat(true);
    showSpeech('あまーい ぐるぐる キャンディ！');
  } else if (kind === 'balloon') {
    audio.chimeMagic();
    showSpeech('ふわふわ ききゅうが そらへ まいあがるよ！');
  } else if (kind === 'snowman') {
    audio.chimeMagic();
    showSpeech('ゆきだるまが ぴょんっ！ ゆきが キラキラ！');
  } else if (kind === 'moon' || kind === 'castle') {
    audio.chimeMagic();
    showSpeech('ほしぞらに ながれぼしが びゅーん！ ねがいごとを しよう！');
  } else if (kind === 'fairy') {
    audio.chimeMagic();
    showSpeech('きらきら ようせいの まほう！ すてきだね！');
  } else if (kind === 'pond') {
    audio.chimeSplash();
    showSpeech(data.dan === 2 ? 'ぶくぶく！ おさかなが ぴょんっと はねたよ！' : 'ちゃぷん！ きれいな はもんが ひろがったよ！');
  }
}

// ---------------------------------------------------------------------------
// Mode Switching
// ---------------------------------------------------------------------------
function setMode(mode) {
  stopRhythm();
  cancelActivity();
  state.mode = mode;
  if (mode!=='quiz') state.quizScope='dan';

  document.querySelectorAll('.mode-tab').forEach((el) => {
    const active = el.dataset.mode === mode;
    el.classList.toggle('active', active);
    el.setAttribute('aria-selected', String(active));
  });

  renderDanStrip();

  if (mode === 'explore') {
    $('btnRepeat').innerHTML = '🔊<span class="act-txt"> きく</span>';
    $('btnCount').innerHTML = '👆<span class="act-txt"> かぞえる</span>';
    $('btnCount').classList.remove('hidden');
    selectDan(state.dan, { announce: false });
  } else if (mode === 'rhythm') {
    $('btnRepeat').innerHTML = '🔊<span class="act-txt"> よむ</span>';
    $('btnCount').innerHTML = '👆<span class="act-txt"> かぞえる</span>';
    $('btnCount').classList.remove('hidden');
    state.rhythmStep = 1;
    scene.setDanTheme(state.dan, { triggerMagic: false });
    renderRhythmTray();
    showRhythmCard(1, !state.rhythmHideAns);
    showSpeech(`「はじめる」で ${state.dan}のだんを リズムよく となえるよ！`);
  } else if (mode === 'quiz') {
    $('btnRepeat').innerHTML = '🔊<span class="act-txt"> きく</span>';
    $('btnCount').innerHTML = '💡<span class="act-txt"> ヒント</span>';
    $('btnCount').classList.remove('hidden');
    nextQuizQuestion();
  }
}

// ---------------------------------------------------------------------------
// MODE 1: あそぶ (Explore — Tap OR Drag-and-Drop Card to [ ? ]!)
// ---------------------------------------------------------------------------
function renderExploreTray() {
  const tray = $('cardTray');
  $('eqActions').classList.toggle('hidden', !state.b);
  tray.className = 'card-tray tray-explore';
  tray.innerHTML = '';

  for (let b = 1; b <= 9; b++) {
    const fact = getFact(state.dan, b);
    const mastered = getMastery(fact.id) === 'mastered';
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'num-card' + (state.b === b ? ' selected' : '') + (mastered ? ' mastered-badge' : '');
    if (getProgress().stickers.includes(fact.id)) {
      card.dataset.sticker = DAN_THEMES[state.dan].sticker;
      card.setAttribute('aria-label', b + '、シール あり');
    }
    card.innerHTML = `<span>${b}</span><span class="card-tiny">×${b}</span>`;
    wireCardDragAndTap(card, b);
    tray.appendChild(card);
  }

  // 10th balanced slot: random multiplier dice button!
  const randBtn = document.createElement('button');
  randBtn.type = 'button';
  randBtn.className = 'num-card random-card';
  randBtn.setAttribute('aria-label', 'ランダムにえらぶ');
  randBtn.innerHTML = '<span>🎲</span><span class="card-tiny">ランダム</span>';
  randBtn.addEventListener('click', () => {
    audio.unlock();
    let pick = 1 + Math.floor(Math.random() * 9);
    if (pick === state.b) pick = (pick % 9) + 1;
    triggerExploreFact(state.dan, pick);
  });
  tray.appendChild(randBtn);
}

function wireCardDragAndTap(cardEl, num) {
  let startX = 0, startY = 0, dragging = false;
  const ghost = $('dragGhost');
  const eqCard = $('equationCard');

  const isOverDrop = (cx, cy) => {
    const r = eqCard.getBoundingClientRect();
    return cx >= r.left - 24 && cx <= r.right + 24 && cy >= r.top - 24 && cy <= r.bottom + 24;
  };

  cardEl.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;
    audio.unlock();
    startX = e.clientX;
    startY = e.clientY;
    dragging = false;
    cardEl.setPointerCapture(e.pointerId);
  });

  cardEl.addEventListener('pointermove', (e) => {
    if (!cardEl.hasPointerCapture(e.pointerId)) return;
    const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
    if (!dragging && dist > 14) {
      dragging = true;
      ghost.textContent = String(num);
      ghost.classList.remove('hidden');
    }
    if (dragging) {
      scene.pointerNDC.set(2*e.clientX/window.innerWidth-1,1-2*e.clientY/window.innerHeight);
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY}px`;
      eqCard.classList.toggle('drop-hover', isOverDrop(e.clientX, e.clientY));
    }
  });

  const finish = (e) => {
    if (!cardEl.hasPointerCapture(e.pointerId)) return;
    cardEl.releasePointerCapture(e.pointerId);
    ghost.classList.add('hidden');
    eqCard.classList.remove('drop-hover');
    if (!dragging || isOverDrop(e.clientX, e.clientY)) {
      triggerExploreFact(state.dan, num);
    }
    dragging = false;
  };

  cardEl.addEventListener('pointerup', finish);
  cardEl.addEventListener('pointercancel', () => {
    ghost.classList.add('hidden');
    eqCard.classList.remove('drop-hover');
    dragging = false;
  });
  cardEl.addEventListener('click', e => {
    if (e.detail === 0) { audio.unlock(); triggerExploreFact(state.dan,num); }
  });
}

function triggerExploreFact(a, b) {
  cancelActivity();
  state.dan = a;
  state.b = b;
  const fact = getFact(a, b);
  audio.cardSnap();
  renderExploreTray();
  tellStory(fact);
}

// Let the child count one group, then the whole collection. Leave time
// for spoken recall and never advance automatically through the answer.
async function tellStory(f) {
  const token = state.countingToken;
  const live = () => token === state.countingToken && state.open && state.mode === 'explore';
  const theme = DAN_THEMES[f.a];
  scene.setDanTheme(f.a, {triggerMagic: false});
  scene.setFrogMood('smile');
  updateEquationCard({...f, ans:'?', back:'……？', mystery:true});
  scene.clearArray();
  $('eqActions').classList.add('hidden');
  while (live() && scene.pageFlip.active) await wait(80);
  if (!live()) return;
  scene.showMultiplicationArray(f.a, 1);
  scene.setCameraPreset('group');
  showSpeech(theme.one + '！');
  await Promise.all([audio.speak(theme.speech), wait(1750)]);
  if (!live()) return;
  scene.setCameraPreset('pond');
  showSpeech(f.a + 'ずつ かぞえよう！');
  scene.showMultiplicationArray(f.a, f.b, {manual:true});
  await wait(480);
  for (let i = 1; i <= f.b; i++) {
    if (!live()) return;
    scene.presentGroup(i-1);
    audio.countNote(i-1);
    showSpeech(`${theme.group}　${i} / ${f.b}　（${f.a}ずつ）`);
    if (i < f.b) showCountToast(String(f.a * i));
    else $('countToast').classList.add('hidden');
    await wait(f.b >= 6 && i*2 === f.b ? 940 : 540);
  }
  if (!live()) return;
  scene.resetPadHighlights();
  state.waiting = true;
  showSpeech('ぜんぶで いくつ？ こえに だしてみよう！');
  audio.speak(f.front);
  $('reveal').classList.remove('hidden');
}

function revealStory() {
  if (!state.waiting) return;
  cancelActivity();
  const token = state.countingToken;
  const f = getFact(state.dan, state.b);
  const theme = DAN_THEMES[f.a];
  updateEquationCard(f);
  const earned = collectSticker(f);
  renderExploreTray();
  renderDanStrip();
  scene.finishStory(f.a);
  audio.chimeSuccess();
  audio.speak(f.speechFull);
  showSpeech(`${f.front} ${f.back}！　${theme.sticker} シール ${earned} / 9`);
  setTimeout(() => {
    if (state.countingToken !== token) return;
    scene.setCameraPreset('pond');
    scene.setFrogMood('smile');
    const halves = f.b >= 4 && f.b % 2 === 0 ? `${f.ans/2} ＋ ${f.ans/2} ＝ ${f.ans}　` : '';
    showSpeech(halves + theme.ending);
  }, 5800);
  setTimeout(() => {
    if (state.countingToken !== token) return;
    scene.railway.arrive(f);
    scene.setCameraPreset('train');
    showSpeech(theme.ending + '　れっしゃを タップして きこう！');
  }, 1850);
}

function handlePadTap(padIdx) {
  if ($('eqActions').classList.contains('hidden') && !state.waiting) return;
  if (!scene.arrayFact) return;
  audio.unlock();
  const { a } = scene.arrayFact;
  const total = a * (padIdx + 1);
  scene.highlightPad(padIdx);
  audio.countNote(padIdx);
  showCountToast(`${total}`);
  audio.speak(String(total), getFact(a, padIdx + 1).id + '-answer');
}

async function runSkipCount(fact) {
  if (state.mode==='rhythm') stopRhythm();
  scene.setCameraPreset('pond');
  const token = ++state.countingToken;
  scene.showMultiplicationArray(fact.a, fact.b, { animate: false });
  scene.resetPadHighlights();
  showSpeech(`${fact.a} ずつ かぞえて みよう！`);

  for (let i = 0; i < fact.b; i++) {
    if (token !== state.countingToken || !state.open) return;
    const sub = fact.a * (i + 1);
    scene.highlightPad(i);
    audio.countNote(i);
    showCountToast(`${sub}`);
    await wait(520);
  }
  if (token !== state.countingToken || !state.open) return;
  audio.chimeSuccess();
  scene.celebrate();
  showSpeech(`ぜんぶで ${fact.ans}！ ${fact.front} ${fact.back}！`);
  audio.speak(fact.speechFull);
}

// ---------------------------------------------------------------------------
// MODE 2: リズム (Rhythm Chant with Active-Recall Pause!)
// ---------------------------------------------------------------------------
function renderRhythmTray() {
  const tray = $('cardTray');
  tray.className = 'card-tray tray-rhythm';
  tray.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'rhythm-controls';

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'rhythm-btn primary';
  playBtn.textContent = state.rhythmPlaying ? '⏸ とめる' : '▶ はじめる';
  playBtn.addEventListener('click', () => {
    audio.unlock();
    if (state.rhythmPlaying) stopRhythm();
    else startRhythmLoop();
  });

  const hideBtn = document.createElement('button');
  hideBtn.type = 'button';
  hideBtn.className = 'rhythm-btn' + (state.rhythmHideAns ? ' active' : '');
  hideBtn.textContent = state.rhythmHideAns ? '🙈 こたえを かくす：ON' : '👀 こたえを みる';
  hideBtn.addEventListener('click', () => {
    audio.unlock();
    audio.flap(0.22, true);
    state.rhythmHideAns = !state.rhythmHideAns;
    stopRhythm();
    showRhythmCard(state.rhythmStep, !state.rhythmHideAns);
    renderRhythmTray();
  });

  const stepBtn = document.createElement('button');
  stepBtn.type = 'button';
  stepBtn.className = 'rhythm-btn';
  stepBtn.textContent = '⏭ つぎへ';
  stepBtn.addEventListener('click', () => {
    audio.unlock();
    stopRhythm();
    cancelActivity();
    state.rhythmStep = (state.rhythmStep % 9) + 1;
    showRhythmCard(state.rhythmStep, !state.rhythmHideAns);
    const f = getFact(state.dan, state.rhythmStep);
    audio.speak(state.rhythmHideAns ? f.front : f.speechFull);
  });

  wrap.append(playBtn, hideBtn, stepBtn);
  tray.appendChild(wrap);
}

function showRhythmCard(b, revealAnswer = true) {
  const f = getFact(state.dan, b);
  scene.showMultiplicationArray(f.a, f.b, { animate: true });
  scene.setCameraPreset('pond');
  updateEquationCard({
    a: f.a,
    b: f.b,
    ans: revealAnswer ? f.ans : '?',
    front: f.front,
    back: revealAnswer ? f.back : '……？',
    mystery: !revealAnswer,
  });
}

async function startRhythmLoop() {
  cancelActivity();
  state.rhythmPlaying = true;
  const token = ++state.rhythmToken;
  renderRhythmTray();

  for (let b = state.rhythmStep; b <= 9; b++) {
    if (!state.rhythmPlaying || token !== state.rhythmToken || !state.open) return;
    state.rhythmStep = b;
    const f = getFact(state.dan, b);

    // Beat 1: Show prompt & chant front half
    audio.chimeBeat(true);
    showRhythmCard(b, !state.rhythmHideAns);
    showSpeech(state.rhythmHideAns ? `${f.front}…… こたえは なあに？` : `${f.front} ${f.back}！`);

    if (state.rhythmHideAns) {
      await audio.speak(f.front);
      if (!state.rhythmPlaying || token !== state.rhythmToken) return;
      audio.chimeBeat(false);
      await wait(1250); // Golden active-recall pause for child to shout the answer!
      if (!state.rhythmPlaying || token !== state.rhythmToken) return;

      // Reveal answer!
      audio.cardSnap();
      showRhythmCard(b, true);
      scene.setFrogMood('happy');
      showSpeech(`${f.front} ${f.back}！`);
      await audio.speak(f.back, f.id + '-answer');
    } else {
      await audio.speak(f.speechFull);
    }

    if (!state.rhythmPlaying || token !== state.rhythmToken) return;
    scene.setFrogMood('smile');
    await wait(650);
  }

  if (token === state.rhythmToken && state.open) {
    state.rhythmPlaying = false;
    state.rhythmStep = 1;
    renderRhythmTray();
    audio.chimeSuccess();
    scene.celebrate();
    showSpeech(`やったね！ ${state.dan}のだん ぜんぶ いえたよ！`);
    audio.speak(`やったね！ ${state.dan}のだん、ぜんぶ いえたよ！`);
  }
}

function stopRhythm() {
  state.rhythmPlaying = false;
  state.rhythmToken++;
  audio.stopSpeech();
  if (state.mode === 'rhythm') renderRhythmTray();
}

// ---------------------------------------------------------------------------
// MODE 3: チャレンジ (Spaced-Repetition Quiz + Visual Hint + Weak-Spot Training!)
// ---------------------------------------------------------------------------
function nextQuizQuestion() {
  cancelActivity();
  state.missed=false;
  state.quizLocked = false;
  state.quizHintShown = false;

  const lastId = state.quizFact?.id;
  const review = state.reviews.findIndex(({fact,due}) => due <= state.quizRound &&
    (state.quizScope==='weak' || (state.quizScope==='dan' ? fact.a===state.dan : fact.a>=6)));
  const fact = review<0 ? pickQuizFact({ scope: state.quizScope, dan: state.dan, lastId, skip: state.reviews.map(item => item.fact.id) })
    : state.reviews.splice(review,1)[0].fact;
  state.quizFact = fact;
  applyThemeCss(fact.a);

  scene.setDanTheme(fact.a, { triggerMagic: false, turnPage: true });
  scene.clearArray();
  scene._moveFrogToHost(false);
  scene.setCameraPreset('overview');
  scene.setFrogMood('smile');

  updateEquationCard({
    a: fact.a,
    b: fact.b,
    ans: '?',
    front: fact.front,
    back: '……？',
    mystery: true,
  });

  const scopeTitle = state.quizScope === 'weak' ? 'にがて とっくん！' : state.quizScope === 'hard' ? '6〜9のだん チャレンジ！' : `${fact.a}のだん チャレンジ！`;
  showSpeech(`${scopeTitle} 「${fact.front} ……？」`);
  renderQuizChoices(fact);
  audio.speak(fact.front);
}

function renderQuizChoices(fact) {
  const tray = $('cardTray');
  tray.className = 'card-tray tray-quiz';
  tray.innerHTML = '';
  const choices = makeChoices(fact);

  for (const val of choices) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-card';
    btn.textContent = String(val);
    btn.addEventListener('click', () => handleQuizAnswer(btn, val));
    tray.appendChild(btn);
  }
}

function hintLine(a) {
  return DAN_THEMES[a].group + 'を タップして かぞえよう！';
}

function showQuizHint() {
  if (!state.quizFact || state.quizLocked) return;
  state.quizHintShown = true;
  const f = state.quizFact;
  scene.showMultiplicationArray(f.a, f.b, { animate: true });
  scene.setCameraPreset('pond');
  showSpeech(hintLine(f.a));
  audio.speak(`${f.a}が ${f.b}つぶん あるよ`, `${f.a}が`, `${f.b}つぶん あるよ`);
}

async function handleQuizAnswer(btnEl, picked) {
  if (state.quizLocked || !state.quizFact) return;
  audio.unlock();
  const f = state.quizFact;

  if (picked === f.ans) {
    state.quizLocked = true;
    btnEl.classList.add('correct');
    state.quizRound++;
    const token = state.countingToken;
    if (state.missed) markCorrected(f.id);
    else recordResult(f.id,state.quizHintShown?'assisted':'independent');
    const res = getSummary();
    state.reviews = state.reviews.filter(item=>item.fact.id!==f.id);
    if (state.quizHintShown) state.reviews.push({fact:f,due:state.quizRound+2});
    updateStarCounter();

    updateEquationCard({ a: f.a, b: f.b, ans: f.ans, front: f.front, back: f.back });
    scene.setDanTheme(f.a, { triggerMagic: true, turnPage: false });
    scene.showMultiplicationArray(f.a, f.b, { animate: !state.quizHintShown });
    scene.setCameraPreset('pond');
    scene.celebrate();
    audio.chimeSuccess();

    const praise = state.missed ? 'なおせたね！' : state.quizHintShown ? 'いっしょに できたね！' : PRAISE_LINES[Math.floor(Math.random() * PRAISE_LINES.length)];
    const streakTxt = res.streak >= 3 ? ` 🔥${res.streak}れんぞく！` : '';
    showSpeech(`${praise} ${f.front} ${f.back}！${streakTxt}`);
    await audio.speak(`${praise} ${f.speechFull}`, praise, f.speechFull);

    await wait(950);
    if (token===state.countingToken && state.open && state.mode === 'quiz') nextQuizQuestion();
  } else {
    // Gentle non-punishing feedback: show visual lily-pad array to help them SEE the answer!
    btnEl.classList.add('wrong');
    btnEl.disabled = true;
    if (!state.missed) {
      state.missed = true;
      recordResult(f.id, 'wrong');
      updateStarCounter();
    }
    state.quizHintShown = true;
    audio.chimeGentleTry();
    scene.showGentleRain(2.0);
    scene.showMultiplicationArray(f.a, f.b, { animate: true });
    scene.setCameraPreset('pond');

    const line = Math.random()<.5 ? hintLine(f.a) : ENCOURAGE_LINES[1];
    showSpeech(line);
    audio.speak(line);
  }
}

// ---------------------------------------------------------------------------
// 9x9 Mastery Heatmap Modal (くくマップ)
// ---------------------------------------------------------------------------
function openMapModal() {
  if (state.rhythmPlaying) stopRhythm();
  renderMapGrid();
  $('mapModal').classList.remove('hidden');
}

function closeMapModal() {
  $('mapModal').classList.add('hidden');
}

function renderMapGrid() {
  const s = getSummary();
  $('mapSummary').textContent = `マスター ${s.mastered} / 81・にがて ${s.weak}・タップすると れんしゅう できるよ！`;

  const { stickers } = getProgress();
  $('stickers').textContent = 'シール ' + stickers.length + ' / 81　' +
    Object.values(DAN_THEMES).map(t => t.sticker + stickerCount(t.dan)).join(' ');
  const grid = $('kukuGrid');
  grid.innerHTML = '';

  const corner = document.createElement('div');
  corner.className = 'grid-head-cell';
  corner.textContent = '×';
  grid.appendChild(corner);

  for (let b = 1; b <= 9; b++) {
    const h = document.createElement('div');
    h.className = 'grid-head-cell';
    h.textContent = String(b);
    grid.appendChild(h);
  }

  for (let a = 1; a <= 9; a++) {
    const rowH = document.createElement('div');
    rowH.className = 'grid-head-cell';
    rowH.textContent = String(a);
    grid.appendChild(rowH);

    for (let b = 1; b <= 9; b++) {
      const f = getFact(a, b);
      const m = getMastery(f.id);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = `grid-fact-cell ${m}`;
      if (stickers.includes(f.id)) cell.dataset.sticker = DAN_THEMES[a].sticker;
      cell.setAttribute('aria-label', f.full + (cell.dataset.sticker ? '、シール あり' : ''));
      cell.innerHTML = `<span>${f.ans}</span><small>${a}×${b}</small>`;
      cell.addEventListener('click', () => {
        closeMapModal();
        state.dan = a;
        setMode('explore');
        triggerExploreFact(a, b);
      });
      grid.appendChild(cell);
    }
  }
}

// ---------------------------------------------------------------------------
// UI Helpers
// ---------------------------------------------------------------------------
function updateEquationCard({ a, b, ans, front, back, mystery = false }) {
  $('eqA').textContent = String(a);
  const slot = $('eqSlot');
  slot.textContent = b == null ? '?' : String(b);
  slot.classList.toggle('filled', b != null);
  const ansEl = $('eqAns');
  ansEl.textContent = ans == null ? '?' : String(ans);
  ansEl.classList.toggle('mystery', mystery || ans == null || ans === '?');
  $('readFront').textContent = front || '';
  $('readBack').textContent = back || '';
}

function updateStarCounter() {
  const s = getSummary();
  $('starCount').textContent = String(s.stars);
}

let speechTimer = null;
function showSpeech(text) {
  const el = $('speechBubble');
  $('speechText').textContent = text;
  el.classList.remove('hidden');
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => {
    // keep visible while open so child can read calmly
  }, 5000);
}

let toastTimer = null;
function showCountToast(text) {
  const el = $('countToast');
  el.textContent = text;
  el.classList.remove('hidden');
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 900);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

init();
