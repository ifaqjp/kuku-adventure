// Authentic Japanese elementary-school 九九 (kuku) curriculum + 9 COMPLETELY DISTINCT pop-up book worlds!

export const DAN_THEMES = {
  1: {
    dan: 1, world: 'pond', title: 'あさの まほういけ', name: 'おひさま', label: '1のだん',
    color: '#e6942a', softBg: '#fff3db', token: 'sun', padStyle: 'lily',
    mood: 'day', deskBg: '#ede0c6',
    desc: 'にこにこ おひさまと あさの いけ！',
  },
  2: {
    dan: 2, world: 'ocean', title: 'さんごの うみ', name: 'うみ', label: '2のだん',
    color: '#238ca8', softBg: '#dff4fa', token: 'koi', padStyle: 'shell',
    mood: 'ocean', deskBg: '#d4e8ec',
    desc: 'キラキラ さんごの うみで さかなが およぐよ！',
  },
  3: {
    dan: 3, world: 'sakura', title: 'さくらの おか', name: 'さくら', label: '3のだん',
    color: '#de6b8c', softBg: '#fdebf1', token: 'dragonfly', padStyle: 'blossom',
    mood: 'day', deskBg: '#f3e2dc',
    desc: 'とりいと さくらの おかに とんぼが とぶよ！',
  },
  4: {
    dan: 4, world: 'farm', title: 'みどりの まきば', name: 'まきば', label: '4のだん',
    color: '#5a9e3b', softBg: '#eaf6e2', token: 'frog', padStyle: 'clover',
    mood: 'day', deskBg: '#eae2c8',
    desc: 'ふうしゃが まわる まきばで かえる コーラス！',
  },
  5: {
    dan: 5, world: 'candy', title: 'おかしの くに', name: 'おかし', label: '5のだん',
    color: '#d95b8a', softBg: '#fdebf2', token: 'lotus', padStyle: 'biscuit',
    mood: 'day', deskBg: '#f6e4dc',
    desc: 'いちごケーキの おしろと キャンディの もり！',
  },
  6: {
    dan: 6, world: 'rainbow', title: 'にじの そらじま', name: 'にじそら', label: '6のだん',
    color: '#4e8ed4', softBg: '#e4f0fc', token: 'petal', padStyle: 'cloud',
    mood: 'day', deskBg: '#dfe9f4',
    desc: 'おおきな にじと ききゅうが うかぶ くもの うえ！',
  },
  7: {
    dan: 7, world: 'mushroom', title: 'きのこの もりむら', name: 'きのこ', label: '7のだん',
    color: '#c84434', softBg: '#fceae7', token: 'mushroom', padStyle: 'stump',
    mood: 'golden', deskBg: '#ebd5b8',
    desc: 'おまつりの きのこむらに うさぎさんが きたよ！',
  },
  8: {
    dan: 8, world: 'winter', title: 'ゆきの しま', name: 'ゆき', label: '8のだん',
    color: '#4e7eb8', softBg: '#e6f0fa', token: 'star', padStyle: 'ice',
    mood: 'winter', deskBg: '#dce6f0',
    desc: 'ゆきだるまと こおりの いけに ゆきが ふるよ！',
  },
  9: {
    dan: 9, world: 'night', title: 'ほしぞらの ようせい', name: 'ほしぞら', label: '9のだん',
    color: '#d49a24', softBg: '#fdf5dd', token: 'firefly', padStyle: 'moon',
    mood: 'night', deskBg: '#222d4e',
    desc: 'おつきさまと ようせいの まほうの よる！',
  },
};

const RAW_READINGS = {
  1: [
    ['いんいちが', 'いち'], ['いんにが', 'に'], ['いんさんが', 'さん'],
    ['いんしが', 'し'], ['いんごが', 'ご'], ['いんろくが', 'ろく'],
    ['いんしちが', 'しち'], ['いんはちが', 'はち'], ['いんくが', 'く'],
  ],
  2: [
    ['にいちが', 'に'], ['ににんが', 'し'], ['にさんが', 'ろく'],
    ['にしが', 'はち'], ['にご', 'じゅう'], ['にろく', 'じゅうに'],
    ['にしち', 'じゅうし'], ['にはち', 'じゅうろく'], ['にく', 'じゅうはち'],
  ],
  3: [
    ['さんいちが', 'さん'], ['さんにが', 'ろく'], ['さざんが', 'く'],
    ['さんし', 'じゅうに'], ['さんご', 'じゅうご'], ['さぶろく', 'じゅうはち'],
    ['さんしち', 'にじゅういち'], ['さんぱ', 'にじゅうし'], ['さんく', 'にじゅうしち'],
  ],
  4: [
    ['しいちが', 'し'], ['しにが', 'はち'], ['しさん', 'じゅうに'],
    ['しし', 'じゅうろく'], ['しご', 'にじゅう'], ['しろく', 'にじゅうし'],
    ['ししち', 'にじゅうはち'], ['しは', 'さんじゅうに'], ['しく', 'さんじゅうろく'],
  ],
  5: [
    ['ごいちが', 'ご'], ['ごに', 'じゅう'], ['ごさん', 'じゅうご'],
    ['ごし', 'にじゅう'], ['ごご', 'にじゅうご'], ['ごろく', 'さんじゅう'],
    ['ごしち', 'さんじゅうご'], ['ごは', 'しじゅう'], ['ごく', 'しじゅうご'],
  ],
  6: [
    ['ろくいちが', 'ろく'], ['ろくに', 'じゅうに'], ['ろくさん', 'じゅうはち'],
    ['ろくし', 'にじゅうし'], ['ろくご', 'さんじゅう'], ['ろくろく', 'さんじゅうろく'],
    ['ろくしち', 'しじゅうに'], ['ろくは', 'しじゅうはち'], ['ろっく', 'ごじゅうし'],
  ],
  7: [
    ['しちいちが', 'しち'], ['しちに', 'じゅうし'], ['しちさん', 'にじゅういち'],
    ['しちし', 'にじゅうはち'], ['しちご', 'さんじゅうご'], ['しちろく', 'しじゅうに'],
    ['しちしち', 'しじゅうく'], ['しちは', 'ごじゅうろく'], ['しちく', 'ろくじゅうさん'],
  ],
  8: [
    ['はちいちが', 'はち'], ['はちに', 'じゅうろく'], ['はちさん', 'にじゅうし'],
    ['はちし', 'さんじゅうに'], ['はちご', 'しじゅう'], ['はちろく', 'しじゅうはち'],
    ['はちしち', 'ごじゅうろく'], ['はっぱ', 'ろくじゅうし'], ['はっく', 'しちじゅうに'],
  ],
  9: [
    ['くいちが', 'く'], ['くに', 'じゅうはち'], ['くさん', 'にじゅうしち'],
    ['くし', 'さんじゅうろく'], ['くご', 'しじゅうご'], ['くろく', 'ごじゅうし'],
    ['くしち', 'ろくじゅうさん'], ['くは', 'しちじゅうに'], ['くく', 'はちじゅういち'],
  ],
};

export const KUKU_TABLE = [];
export const KUKU_MAP = new Map();

for (let a = 1; a <= 9; a++) {
  for (let b = 1; b <= 9; b++) {
    const [front, back] = RAW_READINGS[a][b - 1];
    const fact = {
      id: `${a}x${b}`,
      a, b, ans: a * b,
      front, back,
      full: `${front} ${back}`,
      speechFull: `${front}、${back}`,
    };
    KUKU_TABLE.push(fact);
    KUKU_MAP.set(fact.id, fact);
  }
}

export function getFact(a, b) {
  return KUKU_MAP.get(`${a}x${b}`);
}

export function makeChoices(fact) {
  const { a, b, ans } = fact;
  const pool = new Set();
  const candidates = [
    a * Math.max(1, b - 1), a * Math.min(9, b + 1),
    Math.max(1, a - 1) * b, Math.min(9, a + 1) * b,
    ans + a, ans - a, ans + 2, ans - 2, ans + 10, ans - 10,
  ].filter((v) => v > 0 && v <= 81 && v !== ans);

  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  for (const c of candidates) {
    if (pool.size >= 3) break;
    pool.add(c);
  }
  while (pool.size < 3) {
    const r = Math.max(1, Math.min(81, ans + Math.floor((Math.random() - 0.5) * 16)));
    if (r !== ans) pool.add(r);
  }
  const list = [ans, ...pool];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export const PRAISE_LINES = [
  'すごいね！', 'やったね！', 'ばっちり！', 'せいかい！', 'てんさい！', 'ぴんぽーん！',
];

export const ENCOURAGE_LINES = [
  'おしい！ はっぱを かぞえて みよう！',
  'だいじょうぶ、いっしょに たしかめよう！',
  'もう いちど みてみよう！',
];

export const FROG_TAP_LINES = [
  'けろけろ！ いっしょに がんばろう！',
  'くすぐったいよ〜！ えへへ！',
  'いろんな せかいを タップして みてね！',
  'わーい！ どんどん おぼえよう！',
  'つぎの ページは どんな せかいかな？',
];
